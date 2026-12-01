import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  CloudRain,
  Sun,
  Thermometer,
  Users,
  Wind,
} from 'lucide-react';
import { AppScreen, LanguageCode } from '../types/poultry';
import {
  BIOSECURITY_CATEGORIES,
  BIOSECURITY_CATEGORY_LABELS,
  BIOSECURITY_ITEMS,
  BiosecurityCategory,
  loadCheckedBiosecurityIds,
} from '../data/biosecurity';
import { TranslationBundle } from '../data/i18n';

export type FarmSizeTier = 'small' | 'medium' | 'large' | 'enterprise';
export type ClimateType = 'arid_dry' | 'temperate' | 'humid_tropical' | 'rainy_wet';

interface RiskInputs {
  farmSize: FarmSizeTier;
  birdCount: number;
  climate: ClimateType;
}

interface RiskAssessmentViewProps {
  t: TranslationBundle;
  language: LanguageCode;
  onNavigate: (screen: AppScreen) => void;
}

const RISK_INPUTS_STORAGE_KEY = 'poultryscan_risk_inputs';

const DEFAULT_INPUTS: RiskInputs = {
  farmSize: 'medium',
  birdCount: 250,
  climate: 'humid_tropical',
};

const FARM_SIZE_PRESETS: Record<
  FarmSizeTier,
  { defaultBirds: number; points: number; rangeLabel: string }
> = {
  small: { defaultBirds: 50, points: 6, rangeLabel: '1–100' },
  medium: { defaultBirds: 250, points: 12, rangeLabel: '101–500' },
  large: { defaultBirds: 1000, points: 19, rangeLabel: '501–2,000' },
  enterprise: { defaultBirds: 3500, points: 25, rangeLabel: '2,000+' },
};

const CLIMATE_POINTS: Record<ClimateType, number> = {
  arid_dry: 7,
  temperate: 10,
  humid_tropical: 16,
  rainy_wet: 20,
};

function inferTierFromBirdCount(count: number): FarmSizeTier {
  if (count <= 100) return 'small';
  if (count <= 500) return 'medium';
  if (count <= 2000) return 'large';
  return 'enterprise';
}

function loadRiskInputs(): RiskInputs {
  try {
    const raw = localStorage.getItem(RISK_INPUTS_STORAGE_KEY);
    if (!raw) return DEFAULT_INPUTS;
    const parsed = JSON.parse(raw);
    const farmSize: FarmSizeTier =
      parsed.farmSize && parsed.farmSize in FARM_SIZE_PRESETS
        ? parsed.farmSize
        : DEFAULT_INPUTS.farmSize;
    const climate: ClimateType =
      parsed.climate && parsed.climate in CLIMATE_POINTS
        ? parsed.climate
        : DEFAULT_INPUTS.climate;
    const birdCount =
      typeof parsed.birdCount === 'number' && Number.isFinite(parsed.birdCount) && parsed.birdCount > 0
        ? Math.min(100000, Math.round(parsed.birdCount))
        : FARM_SIZE_PRESETS[farmSize].defaultBirds;
    return { farmSize, birdCount, climate };
  } catch {
    return DEFAULT_INPUTS;
  }
}

export const RiskAssessmentView: React.FC<RiskAssessmentViewProps> = ({
  t,
  language,
  onNavigate,
}) => {
  const [inputs, setInputs] = useState<RiskInputs>(() => loadRiskInputs());
  const [checkedIds, setCheckedIds] = useState<string[]>(() => loadCheckedBiosecurityIds());

  // Refresh biosecurity checklist status when view mounts or window regains focus
  useEffect(() => {
    const refresh = () => setCheckedIds(loadCheckedBiosecurityIds());
    refresh();
    window.addEventListener('focus', refresh);
    return () => window.removeEventListener('focus', refresh);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(RISK_INPUTS_STORAGE_KEY, JSON.stringify(inputs));
    } catch {
      // Ignore storage quota errors
    }
  }, [inputs]);

  const checkedSet = useMemo(() => new Set(checkedIds), [checkedIds]);
  const totalPractices = BIOSECURITY_ITEMS.length;
  const completedPractices = useMemo(
    () => BIOSECURITY_ITEMS.filter((item) => checkedSet.has(item.id)).length,
    [checkedSet]
  );

  const categoryBreakdown = useMemo(() => {
    return BIOSECURITY_CATEGORIES.map((cat: BiosecurityCategory) => {
      const items = BIOSECURITY_ITEMS.filter((item) => item.category === cat);
      const done = items.filter((item) => checkedSet.has(item.id)).length;
      return {
        category: cat,
        label: BIOSECURITY_CATEGORY_LABELS[cat][language],
        done,
        total: items.length,
      };
    });
  }, [checkedSet, language]);

  const riskCalculation = useMemo(() => {
    const hygieneCompletionRatio =
      totalPractices > 0 ? completedPractices / totalPractices : 0;
    const hygieneRiskPoints = Math.round((1 - hygieneCompletionRatio) * 55);
    const farmSizeRiskPoints = FARM_SIZE_PRESETS[inputs.farmSize].points;
    const climateRiskPoints = CLIMATE_POINTS[inputs.climate];

    const totalScore = Math.max(
      0,
      Math.min(100, hygieneRiskPoints + farmSizeRiskPoints + climateRiskPoints)
    );

    let level: 'low' | 'moderate' | 'high' | 'critical' = 'low';
    if (totalScore >= 75) level = 'critical';
    else if (totalScore >= 50) level = 'high';
    else if (totalScore >= 25) level = 'moderate';

    return {
      totalScore,
      level,
      hygieneRiskPoints,
      farmSizeRiskPoints,
      climateRiskPoints,
      hygienePct: Math.round(hygieneCompletionRatio * 100),
    };
  }, [completedPractices, totalPractices, inputs]);

  const priorityActions = useMemo(() => {
    const unchecked = BIOSECURITY_ITEMS.filter((item) => !checkedSet.has(item.id));
    if (unchecked.length === 0) return [];

    // Prioritize items most relevant to current climate and farm size
    const scorePriority = (itemId: string, cat: BiosecurityCategory): number => {
      let score = 1;
      if (
        (inputs.climate === 'rainy_wet' || inputs.climate === 'humid_tropical') &&
        (itemId === 'dry-litter-management' ||
          itemId === 'drinker-sanitization' ||
          itemId === 'elevated-rodent-proof-feed')
      ) {
        score += 4;
      }
      if (
        inputs.climate === 'arid_dry' &&
        (itemId === 'ventilation-ammonia-control' || itemId === 'clean-water-source')
      ) {
        score += 4;
      }
      if (
        (inputs.farmSize === 'large' || inputs.farmSize === 'enterprise') &&
        (cat === 'Perimeter & Access' || itemId === 'quarantine-new-birds' || itemId === 'all-in-all-out-cleaning')
      ) {
        score += 3;
      }
      if (itemId === 'isolate-sick-birds' || itemId === 'vaccination-cold-chain') {
        score += 2;
      }
      return score;
    };

    return [...unchecked]
      .sort((a, b) => scorePriority(b.id, b.category) - scorePriority(a.id, a.category))
      .slice(0, 4);
  }, [checkedSet, inputs.climate, inputs.farmSize]);

  const levelMeta = {
    low: {
      label: t.risk.levelLow,
      summary: t.risk.summaryLow,
      textClass: 'text-[#1B6B4A]',
      barClass: 'bg-[#1B6B4A]',
      panelClass: 'bg-[#F2F7F4] border-[#CBE0D3]',
    },
    moderate: {
      label: t.risk.levelModerate,
      summary: t.risk.summaryModerate,
      textClass: 'text-amber-700',
      barClass: 'bg-amber-600',
      panelClass: 'bg-amber-50/70 border-amber-200',
    },
    high: {
      label: t.risk.levelHigh,
      summary: t.risk.summaryHigh,
      textClass: 'text-orange-700',
      barClass: 'bg-orange-600',
      panelClass: 'bg-orange-50/70 border-orange-200',
    },
    critical: {
      label: t.risk.levelCritical,
      summary: t.risk.summaryCritical,
      textClass: 'text-red-700',
      barClass: 'bg-red-600',
      panelClass: 'bg-red-50/70 border-red-200',
    },
  }[riskCalculation.level];

  const handleSelectSizeTier = (tier: FarmSizeTier) => {
    setInputs((prev) => ({
      ...prev,
      farmSize: tier,
      birdCount: FARM_SIZE_PRESETS[tier].defaultBirds,
    }));
  };

  const handleBirdCountChange = (val: string) => {
    const num = Number(val);
    if (!Number.isFinite(num) || num <= 0) {
      setInputs((prev) => ({ ...prev, birdCount: 1, farmSize: 'small' }));
      return;
    }
    const clamped = Math.min(100000, Math.round(num));
    setInputs((prev) => ({
      ...prev,
      birdCount: clamped,
      farmSize: inferTierFromBirdCount(clamped),
    }));
  };

  const climateOptions: {
    id: ClimateType;
    label: string;
    desc: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'arid_dry',
      label: t.risk.climateArid,
      desc: t.risk.climateAridDesc,
      icon: <Sun className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'temperate',
      label: t.risk.climateTemperate,
      desc: t.risk.climateTemperateDesc,
      icon: <Wind className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'humid_tropical',
      label: t.risk.climateHumid,
      desc: t.risk.climateHumidDesc,
      icon: <Thermometer className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'rainy_wet',
      label: t.risk.climateRainy,
      desc: t.risk.climateRainyDesc,
      icon: <CloudRain className="w-4 h-4 shrink-0" />,
    },
  ];

  const farmSizeOptions: { id: FarmSizeTier; label: string }[] = [
    { id: 'small', label: t.risk.sizeSmall },
    { id: 'medium', label: t.risk.sizeMedium },
    { id: 'large', label: t.risk.sizeLarge },
    { id: 'enterprise', label: t.risk.sizeEnterprise },
  ];

  return (
    <div className="space-y-6">
      {/* Header & Score Summary */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2E6E0] p-5 md:p-6 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B6B4A]">
              <Activity className="w-4 h-4 shrink-0" />
              <span>{t.risk.sectionTag}</span>
            </div>
            <h1 className="mt-1.5 text-xl md:text-2xl font-bold text-[#14201A]">
              {t.risk.title}
            </h1>
            <p className="mt-1 text-sm text-[#5A6860] leading-relaxed">
              {t.risk.subtitle}
            </p>
          </div>

          <div className={`mt-5 rounded-xl border p-4 ${levelMeta.panelClass}`}>
            <div className="flex items-baseline justify-between gap-3">
              <div>
                <div className="text-xs font-medium text-[#5A6860]">
                  {t.risk.overallScoreLabel}
                </div>
                <div className={`mt-1 text-lg font-bold ${levelMeta.textClass}`}>
                  {levelMeta.label}
                </div>
              </div>
              <div className="text-right">
                <span className={`text-3xl md:text-4xl font-bold font-mono tabular-nums ${levelMeta.textClass}`}>
                  {riskCalculation.totalScore}
                </span>
                <span className="text-sm font-mono tabular-nums text-[#5A6860]"> / 100</span>
              </div>
            </div>

            <div
              className="mt-3 h-2.5 w-full rounded-full bg-white/80 overflow-hidden border border-black/5"
              role="progressbar"
              aria-valuenow={riskCalculation.totalScore}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className={`h-full transition-all duration-300 ${levelMeta.barClass}`}
                style={{ width: `${riskCalculation.totalScore}%` }}
              />
            </div>

            <p className="mt-3 text-xs text-[#35443C] leading-relaxed">
              {levelMeta.summary}
            </p>
          </div>
        </div>

        {/* Score Breakdown Card */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E2E6E0] p-5 md:p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-[#14201A]">{t.risk.breakdownTitle}</h2>
            <p className="mt-0.5 text-xs text-[#5A6860]">{t.risk.breakdownSubtitle}</p>

            <div className="mt-4 space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#35443C]">
                    {t.risk.factorHygiene} ({completedPractices}/{totalPractices})
                  </span>
                  <span className="font-mono tabular-nums font-bold text-[#14201A]">
                    +{riskCalculation.hygieneRiskPoints} / 55
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#ECEFE9] overflow-hidden">
                  <div
                    className="h-full bg-[#14201A] transition-all duration-300"
                    style={{ width: `${(riskCalculation.hygieneRiskPoints / 55) * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#35443C]">{t.risk.factorFarmSize}</span>
                  <span className="font-mono tabular-nums font-bold text-[#14201A]">
                    +{riskCalculation.farmSizeRiskPoints} / 25
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#ECEFE9] overflow-hidden">
                  <div
                    className="h-full bg-[#1B6B4A] transition-all duration-300"
                    style={{ width: `${(riskCalculation.farmSizeRiskPoints / 25) * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#35443C]">{t.risk.factorClimate}</span>
                  <span className="font-mono tabular-nums font-bold text-[#14201A]">
                    +{riskCalculation.climateRiskPoints} / 20
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#ECEFE9] overflow-hidden">
                  <div
                    className="h-full bg-amber-600 transition-all duration-300"
                    style={{ width: `${(riskCalculation.climateRiskPoints / 20) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('biosecurity')}
            className="mt-5 w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#D4DBD5] bg-[#F7F8F6] text-xs font-semibold text-[#14201A] hover:bg-[#ECEFE9] inline-flex items-center justify-between transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4 text-[#1B6B4A]" />
              <span>{t.risk.updateChecklistBtn}</span>
            </span>
            <ArrowRight className="w-4 h-4 text-[#5A6860]" />
          </button>
        </div>
      </section>

      {/* Farm Size & Climate Controls */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Farm Size Panel */}
        <div className="bg-white rounded-2xl border border-[#E2E6E0] p-5 md:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#1B6B4A] shrink-0" />
            <h2 className="text-base font-bold text-[#14201A]">{t.risk.farmSizeTitle}</h2>
          </div>
          <p className="text-xs text-[#5A6860] leading-relaxed">{t.risk.farmSizeDesc}</p>

          <div className="grid grid-cols-2 gap-2.5">
            {farmSizeOptions.map((opt) => {
              const active = inputs.farmSize === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectSizeTier(opt.id)}
                  className={`min-h-[56px] p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-[#1B6B4A] bg-[#F2F7F4] text-[#14201A]'
                      : 'border-[#E2E6E0] bg-white text-[#4A5951] hover:border-[#C5CEC7]'
                  }`}
                >
                  <div className="text-xs font-bold">{opt.label}</div>
                  <div className="mt-0.5 text-xs font-mono tabular-nums text-[#5A6860]">
                    {FARM_SIZE_PRESETS[opt.id].rangeLabel} {t.risk.birdsUnit}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-[#ECEFE9]">
            <label
              htmlFor="risk-bird-count"
              className="block text-xs font-semibold text-[#35443C]"
            >
              {t.risk.exactBirdCountLabel}
            </label>
            <input
              id="risk-bird-count"
              type="number"
              min={1}
              max={100000}
              value={inputs.birdCount}
              onChange={(e) => handleBirdCountChange(e.target.value)}
              className="mt-1.5 w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D4DBD5] bg-[#F7F8F6] text-sm font-mono tabular-nums text-[#14201A] focus:outline-none focus:border-[#1B6B4A] focus:bg-white"
            />
          </div>
        </div>

        {/* Climate Panel */}
        <div className="bg-white rounded-2xl border border-[#E2E6E0] p-5 md:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <CloudRain className="w-4 h-4 text-[#1B6B4A] shrink-0" />
            <h2 className="text-base font-bold text-[#14201A]">{t.risk.climateTitle}</h2>
          </div>
          <p className="text-xs text-[#5A6860] leading-relaxed">{t.risk.climateDesc}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {climateOptions.map((opt) => {
              const active = inputs.climate === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setInputs((prev) => ({ ...prev, climate: opt.id }))}
                  className={`min-h-[68px] p-3 rounded-xl border text-left transition-colors cursor-pointer flex items-start gap-2.5 ${
                    active
                      ? 'border-[#1B6B4A] bg-[#F2F7F4] text-[#14201A]'
                      : 'border-[#E2E6E0] bg-white text-[#4A5951] hover:border-[#C5CEC7]'
                  }`}
                >
                  <span className={`mt-0.5 ${active ? 'text-[#1B6B4A]' : 'text-[#5A6860]'}`}>
                    {opt.icon}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold">{opt.label}</div>
                    <div className="mt-0.5 text-xs text-[#5A6860] leading-snug">{opt.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Biosecurity Category Coverage + Priority Mitigations */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E2E6E0] p-5 md:p-6">
          <h2 className="text-base font-bold text-[#14201A]">
            {t.risk.hygieneStatusTitle}
          </h2>
          <p className="mt-0.5 text-xs text-[#5A6860]">
            {t.risk.hygieneStatusDesc}
          </p>

          <div className="mt-4 divide-y divide-[#ECEFE9]">
            {categoryBreakdown.map((row) => (
              <div
                key={row.category}
                className="py-3 flex items-center justify-between gap-3 text-xs"
              >
                <span className="font-medium text-[#14201A]">{row.label}</span>
                <span className="font-mono tabular-nums font-bold text-[#1B6B4A]">
                  {row.done} / {row.total}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2E6E0] p-5 md:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-bold text-[#14201A]">
              {t.risk.priorityActionsTitle}
            </h2>
            <span className="text-xs font-mono tabular-nums text-[#5A6860]">
              {riskCalculation.hygienePct}% {t.risk.hygieneCoveredLabel}
            </span>
          </div>

          {priorityActions.length === 0 ? (
            <div className="mt-4 rounded-xl border border-[#CBE0D3] bg-[#F2F7F4] p-4 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#1B6B4A] shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-semibold text-[#14201A]">
                  {t.risk.allPracticesMetTitle}
                </div>
                <p className="mt-1 text-xs text-[#35443C] leading-relaxed">
                  {t.risk.allPracticesMetDesc}
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-[#ECEFE9]">
              {priorityActions.map((item) => (
                <div key={item.id} className="py-3 first:pt-1 last:pb-1 flex items-start gap-3">
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-[#14201A]">
                      {item.title[language]}
                    </div>
                    <div className="mt-0.5 text-xs text-[#5A6860]">
                      {BIOSECURITY_CATEGORY_LABELS[item.category][language]}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
