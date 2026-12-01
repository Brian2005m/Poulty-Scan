import React, { useMemo, useState } from 'react';
import { Search, ChevronRight, ShieldAlert } from 'lucide-react';
import { DiseaseInfo } from '../types/poultry';
import { DISEASES } from '../data/diseases';
import { TranslationBundle } from '../data/i18n';
import { SeverityIndicator } from './SeverityBadge';

interface LibraryViewProps {
  t: TranslationBundle;
  onSelectDisease: (disease: DiseaseInfo) => void;
}

type CategoryFilter = 'All' | DiseaseInfo['category'];

export const LibraryView: React.FC<LibraryViewProps> = ({ t, onSelectDisease }) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('All');

  const categories: CategoryFilter[] = ['All', 'Healthy', 'Parasitic', 'Viral', 'Bacterial', 'Nutritional'];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DISEASES.filter((d) => {
      if (category !== 'All' && d.category !== category) return false;
      if (!q) return true;
      const localizedName = t.diseaseNames[d.id].toLowerCase();
      return (
        localizedName.includes(q) ||
        d.name.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.summary.toLowerCase().includes(q) ||
        d.fecalCharacteristics.toLowerCase().includes(q) ||
        d.watchlistSymptoms.some((s) => s.toLowerCase().includes(q)) ||
        d.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [query, category, t]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-[#14201A]">{t.library.title}</h1>
        <p className="mt-0.5 text-sm text-[#5A6860]">{t.library.subtitle}</p>
      </div>

      {/* Offline Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#5A6860] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.library.searchPlaceholder}
          className="w-full min-h-[48px] pl-11 pr-4 py-2.5 rounded-xl border border-[#D4DBD5] bg-white text-sm text-[#14201A] placeholder:text-[#7A8780] focus:outline-none focus:border-[#1B6B4A]"
        />
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              category === cat
                ? 'bg-[#14201A] text-white'
                : 'bg-white border border-[#E2E6E0] text-[#4A5951] hover:text-[#14201A]'
            }`}
          >
            {cat === 'All' ? t.library.allCategories : cat}
          </button>
        ))}
      </div>

      {/* Disease Directory Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E2E6E0] p-10 text-center text-sm text-[#5A6860]">
          {t.library.noMatches}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((disease) => (
            <button
              key={disease.id}
              type="button"
              onClick={() => onSelectDisease(disease)}
              className="bg-white rounded-2xl border border-[#E2E6E0] p-5 text-left hover:border-[#1B6B4A] transition-colors flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#5A6860]">{disease.category}</span>
                  <SeverityIndicator
                    severity={disease.severity}
                    label={t.severities[disease.severity]}
                  />
                </div>

                <h2 className="mt-2.5 text-base font-bold text-[#14201A]">
                  {t.diseaseNames[disease.id]}
                </h2>
                <p className="mt-1.5 text-xs text-[#4A5951] leading-relaxed line-clamp-3">
                  {disease.summary}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#ECEFE9] flex items-center justify-between">
                <div className="flex items-center gap-1.5" aria-label={t.library.visualSwatchLabel}>
                  {disease.swatchColors.map((hex) => (
                    <span
                      key={hex}
                      className="w-4 h-4 rounded-full border border-black/15"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
                <ChevronRight className="w-4 h-4 text-[#8C9891]" />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

interface DiseaseDetailViewProps {
  disease: DiseaseInfo;
  t: TranslationBundle;
}

export const DiseaseDetailView: React.FC<DiseaseDetailViewProps> = ({ disease, t }) => {
  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="bg-white rounded-2xl border border-[#E2E6E0] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-semibold text-[#5A6860]">{disease.category}</span>
          <SeverityIndicator
            severity={disease.severity}
            label={t.severities[disease.severity]}
          />
        </div>

        <h1 className="mt-2 text-2xl md:text-3xl font-bold text-[#14201A]">
          {t.diseaseNames[disease.id]}
        </h1>
        <p className="mt-2 text-sm text-[#35443C] leading-relaxed">{disease.description}</p>

        <div className="mt-5 pt-4 border-t border-[#ECEFE9] grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div className="text-xs font-semibold text-[#5A6860]">{t.library.causeLabel}</div>
            <div className="mt-1 text-sm font-medium text-[#14201A]">{disease.causativeAgent}</div>
          </div>
          <div>
            <div className="text-xs font-semibold text-[#5A6860]">{t.library.visualSwatchLabel}</div>
            <div className="mt-1.5 flex items-center gap-2">
              {disease.swatchColors.map((hex) => (
                <div key={hex} className="flex items-center gap-1.5">
                  <span
                    className="w-6 h-6 rounded-lg border border-black/15"
                    style={{ backgroundColor: hex }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {disease.quarantineRequired && (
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-[#E2E6E0] p-5 space-y-4">
          <div>
            <h2 className="text-sm font-bold text-[#14201A]">{t.library.fecalLabel}</h2>
            <p className="mt-1.5 text-sm text-[#4A5951] leading-relaxed">
              {disease.fecalCharacteristics}
            </p>
          </div>

          <div className="pt-3 border-t border-[#ECEFE9]">
            <h2 className="text-sm font-bold text-[#14201A]">{t.library.transmissionLabel}</h2>
            <ul className="mt-2 space-y-1.5 text-sm text-[#4A5951] list-disc pl-4">
              {disease.transmissionRoutes.map((route, i) => (
                <li key={i}>{route}</li>
              ))}
            </ul>
          </div>

          <div className="pt-3 border-t border-[#ECEFE9]">
            <h2 className="text-sm font-bold text-[#14201A]">{t.library.symptomsLabel}</h2>
            <ul className="mt-2 space-y-1.5 text-sm text-[#4A5951] list-disc pl-4">
              {disease.watchlistSymptoms.map((sym, i) => (
                <li key={i}>{sym}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E2E6E0] p-5 space-y-4">
          <div>
            <h2 className="text-sm font-bold text-[#14201A]">{t.library.treatmentLabel}</h2>
            <ul className="mt-2 space-y-2 text-sm text-[#35443C] list-disc pl-4">
              {disease.treatmentProtocols.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="pt-3 border-t border-[#ECEFE9]">
            <h2 className="text-sm font-bold text-[#14201A]">{t.library.preventionLabel}</h2>
            <ul className="mt-2 space-y-2 text-sm text-[#4A5951] list-disc pl-4">
              {disease.preventionMeasures.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
