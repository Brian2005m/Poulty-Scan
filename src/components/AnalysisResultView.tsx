import React from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  ShieldAlert,
  Trash2,
  Stethoscope,
} from 'lucide-react';
import { DiseaseId, ScanRecord } from '../types/poultry';
import { DISEASE_MAP } from '../data/diseases';
import { TranslationBundle } from '../data/i18n';
import { SeverityIndicator } from './SeverityBadge';

interface AnalysisResultViewProps {
  record: ScanRecord;
  isDetailView: boolean;
  t: TranslationBundle;
  onDone: () => void;
  onOpenLibrary: (diseaseId?: DiseaseId) => void;
  onConsultVet?: (record: ScanRecord) => void;
  onDeleteRecord?: (id: string) => void;
}

export const AnalysisResultView: React.FC<AnalysisResultViewProps> = ({
  record,
  isDetailView,
  t,
  onDone,
  onOpenLibrary,
  onConsultVet,
  onDeleteRecord,
}) => {
  const disease = DISEASE_MAP[record.diseaseId];
  const diseaseTitle = t.diseaseNames[record.diseaseId];

  const formatTime = (ts: number) => {
    try {
      return new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(ts));
    } catch {
      return new Date(ts).toLocaleString();
    }
  };

  const visualBars = [
    { label: t.result.urateLabel, val: Math.round(record.metrics.whiteUrateRatio * 100), color: '#64748B' },
    { label: t.result.bloodLabel, val: Math.round(record.metrics.redBloodRatio * 100), color: '#B91C1C' },
    { label: t.result.bileGreenLabel, val: Math.round(record.metrics.brightGreenRatio * 100), color: '#15803D' },
    { label: t.result.yellowMucusLabel, val: Math.round(record.metrics.yellowSulfurRatio * 100), color: '#B45309' },
    { label: t.result.moistureLabel, val: Math.round(record.metrics.moistureSheen * 100), color: '#0369A1' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-[#14201A]">
            {isDetailView ? t.result.detailTitle : t.result.title}
          </h1>
          <p className="mt-0.5 text-xs text-[#5A6860] font-mono tabular-nums">
            {formatTime(record.timestamp)} ·{' '}
            {record.syncStatus === 'synced'
              ? t.result.syncedCloudBadge
              : t.result.savedLocallyBadge}
          </p>
        </div>

        {isDetailView && onDeleteRecord && (
          <button
            type="button"
            onClick={() => onDeleteRecord(record.id)}
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-red-200 bg-red-50 text-xs font-semibold text-red-800 hover:bg-red-100 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>{t.result.deleteRecord}</span>
          </button>
        )}
      </div>

      {/* Top Split: Image + Diagnosis Summary */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
        <div className="md:col-span-5 bg-[#14201A] rounded-2xl overflow-hidden flex items-center justify-center min-h-[220px]">
          <img
            src={record.imageDataUrl}
            alt={record.isInconclusive ? t.result.inconclusiveTitle : diseaseTitle}
            referrerPolicy="no-referrer"
            className="w-full h-full max-h-[320px] object-cover"
          />
        </div>

        <div className="md:col-span-7 bg-white rounded-2xl border border-[#E2E6E0] p-6 flex flex-col justify-between">
          {record.isInconclusive ? (
            <div>
              <SeverityIndicator
                severity={record.severity}
                label={t.severities[record.severity]}
                isInconclusive
                inconclusiveLabel={t.history.filterInconclusive}
              />
              <h2 className="mt-2.5 text-xl md:text-2xl font-bold text-[#14201A]">
                {t.result.inconclusiveTitle}
              </h2>
              <p className="mt-2 text-sm text-[#4A5951] leading-relaxed">
                {record.inconclusiveReason
                  ? t.inconclusiveReasons[record.inconclusiveReason]
                  : t.result.inconclusiveDesc}
              </p>
              <div className="mt-4 pt-4 border-t border-[#ECEFE9]">
                <div className="text-xs font-semibold text-[#14201A]">
                  {t.result.inconclusiveTipsTitle}
                </div>
                <ul className="mt-2 space-y-1.5 text-xs text-[#4A5951] list-disc pl-4">
                  {t.result.inconclusiveTips.map((tip, i) => (
                    <li key={i}>{tip}</li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => onOpenLibrary()}
                className="mt-5 min-h-[44px] px-4 py-2 rounded-xl border border-[#D4DBD5] bg-[#F7F8F6] text-xs font-semibold text-[#14201A] hover:bg-[#ECEFE9] inline-flex items-center gap-2 cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-[#1B6B4A]" />
                <span>{t.result.openLibraryBtn}</span>
              </button>
            </div>
          ) : (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <SeverityIndicator
                  severity={record.severity}
                  label={`${t.result.severity}: ${t.severities[record.severity]}`}
                />
                <span className="text-xs text-[#5A6860] font-mono tabular-nums">
                  {t.result.confidence}: <strong className="text-[#14201A]">{record.confidence}%</strong>
                </span>
              </div>

              <h2 className="mt-3 text-xl md:text-2xl font-bold text-[#14201A] [text-wrap:balance]">
                {diseaseTitle}
              </h2>
              <p className="mt-1 text-xs text-[#5A6860]">
                {disease.category} · {disease.causativeAgent}
              </p>
              <p className="mt-3 text-sm text-[#35443C] leading-relaxed">{disease.summary}</p>

              {/* On-Device Visual Feature Signal Bars */}
              <div className="mt-5 pt-4 border-t border-[#ECEFE9]">
                <div className="text-xs font-semibold text-[#14201A] mb-2.5">
                  {t.result.visualMetricsTitle}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2">
                  {visualBars.map((bar) => (
                    <div key={bar.label} className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] text-[#5A6860]">
                        <span>{bar.label}</span>
                        <span className="font-mono tabular-nums">{bar.val}%</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#ECEFE9] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${Math.min(100, Math.max(4, bar.val))}%`, backgroundColor: bar.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quarantine Alert when Critical/Severe */}
      {!record.isInconclusive && disease.quarantineRequired && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-4 flex items-start gap-3"
        >
          <ShieldAlert className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
          <p className="text-sm font-medium text-red-900 leading-relaxed">
            {t.result.quarantineAlert}
          </p>
        </div>
      )}

      {/* Clinical Details & Recommendations */}
      {!record.isInconclusive && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-white rounded-2xl border border-[#E2E6E0] p-5 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-[#14201A]">{t.result.conditionDetails}</h3>
              <p className="mt-1.5 text-sm text-[#4A5951] leading-relaxed">{disease.description}</p>
            </div>

            <div className="pt-3 border-t border-[#ECEFE9]">
              <h3 className="text-sm font-bold text-[#14201A]">{t.result.fecalTraits}</h3>
              <p className="mt-1.5 text-sm text-[#4A5951] leading-relaxed">
                {disease.fecalCharacteristics}
              </p>
            </div>

            <div className="pt-3 border-t border-[#ECEFE9]">
              <h3 className="text-sm font-bold text-[#14201A]">{t.result.watchlistSymptoms}</h3>
              <ul className="mt-2 space-y-1.5 text-sm text-[#4A5951] list-disc pl-4">
                {disease.watchlistSymptoms.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E2E6E0] p-5 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-[#14201A]">{t.result.treatmentActions}</h3>
              <ul className="mt-2 space-y-2 text-sm text-[#35443C] list-disc pl-4">
                {disease.treatmentProtocols.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ul>
            </div>

            <div className="pt-3 border-t border-[#ECEFE9]">
              <h3 className="text-sm font-bold text-[#14201A]">{t.result.preventionMeasures}</h3>
              <ul className="mt-2 space-y-2 text-sm text-[#4A5951] list-disc pl-4">
                {disease.preventionMeasures.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ul>
            </div>

            <div className="pt-2 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onOpenLibrary(disease.id)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#D4DBD5] bg-[#F7F8F6] text-xs font-semibold text-[#14201A] hover:bg-[#ECEFE9] inline-flex items-center gap-2 cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-[#1B6B4A]" />
                <span>{t.result.viewDiseaseGuide}</span>
              </button>

              {onConsultVet && (
                <button
                  type="button"
                  onClick={() => onConsultVet(record)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1B6B4A] text-white text-xs font-semibold hover:bg-[#15573B] inline-flex items-center gap-2 cursor-pointer"
                >
                  <Stethoscope className="w-4 h-4" />
                  <span>{t.result.consultVetBtn}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Prominent Veterinary Disclaimer */}
      <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 flex items-start gap-3">
        <Stethoscope className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-950 leading-relaxed">
          <div className="font-bold flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
            <span>{t.result.disclaimerTitle}</span>
          </div>
          <p className="mt-1 text-amber-900">{t.result.disclaimerText}</p>
        </div>
      </div>

      {/* Primary Action */}
      <div className="flex justify-end pt-1">
        <button
          type="button"
          onClick={onDone}
          className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl bg-[#1B6B4A] text-white text-sm font-semibold hover:bg-[#15573B] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Check className="w-4 h-4" />
          <span>{t.result.saveDone}</span>
        </button>
      </div>
    </div>
  );
};
