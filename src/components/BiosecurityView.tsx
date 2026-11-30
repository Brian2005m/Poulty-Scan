import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckSquare,
  RotateCcw,
  Search,
  ShieldCheck,
  Square,
  X,
} from 'lucide-react';
import { LanguageCode } from '../types/poultry';
import {
  BIOSECURITY_CATEGORIES,
  BIOSECURITY_CATEGORY_LABELS,
  BIOSECURITY_FREQUENCY_LABELS,
  BIOSECURITY_ITEMS,
  BIOSECURITY_STORAGE_KEY,
  BiosecurityCategory,
  loadCheckedBiosecurityIds,
} from '../data/biosecurity';
import { TranslationBundle } from '../data/i18n';

interface BiosecurityViewProps {
  t: TranslationBundle;
  language: LanguageCode;
}

type CategoryFilter = 'All' | BiosecurityCategory;

export const BiosecurityView: React.FC<BiosecurityViewProps> = ({ t, language }) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [checkedIds, setCheckedIds] = useState<string[]>(() => loadCheckedBiosecurityIds());

  useEffect(() => {
    try {
      localStorage.setItem(BIOSECURITY_STORAGE_KEY, JSON.stringify(checkedIds));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }, [checkedIds]);

  const checkedSet = useMemo(() => new Set(checkedIds), [checkedIds]);

  const toggleItem = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const resetChecklist = () => {
    setCheckedIds([]);
  };

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BIOSECURITY_ITEMS.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (!q) return true;

      const localizedTitle = item.title[language].toLowerCase();
      const englishTitle = item.title.en.toLowerCase();
      const localizedTip = item.tip[language].toLowerCase();
      const englishTip = item.tip.en.toLowerCase();
      const localizedCategory = BIOSECURITY_CATEGORY_LABELS[item.category][language].toLowerCase();
      const englishCategory = item.category.toLowerCase();
      const localizedFrequency = BIOSECURITY_FREQUENCY_LABELS[item.frequency][language].toLowerCase();
      const englishFrequency = item.frequency.toLowerCase();

      return (
        localizedTitle.includes(q) ||
        englishTitle.includes(q) ||
        localizedTip.includes(q) ||
        englishTip.includes(q) ||
        localizedCategory.includes(q) ||
        englishCategory.includes(q) ||
        localizedFrequency.includes(q) ||
        englishFrequency.includes(q) ||
        item.keywords.some((kw) => kw.toLowerCase().includes(q))
      );
    });
  }, [query, category, language]);

  const totalCount = BIOSECURITY_ITEMS.length;
  const completedCount = BIOSECURITY_ITEMS.filter((item) => checkedSet.has(item.id)).length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-5">
      {/* Header + Progress Overview */}
      <div className="bg-white rounded-2xl border border-[#E2E6E0] p-5 md:p-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B6B4A]">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{t.biosecurity.sectionTag}</span>
            </div>
            <h1 className="mt-1.5 text-xl md:text-2xl font-bold text-[#14201A]">
              {t.biosecurity.title}
            </h1>
            <p className="mt-1 text-sm text-[#5A6860] leading-relaxed">
              {t.biosecurity.subtitle}
            </p>
          </div>

          {completedCount > 0 && (
            <button
              type="button"
              onClick={resetChecklist}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D4DBD5] bg-[#F7F8F6] text-xs font-semibold text-[#35443C] hover:bg-[#ECEFE9] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 self-start cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.biosecurity.resetChecklistBtn}</span>
            </button>
          )}
        </div>

        <div className="mt-5 pt-4 border-t border-[#ECEFE9]">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#5A6860]">{t.biosecurity.completedLabel}</span>
            <span className="font-mono tabular-nums font-bold text-[#14201A]">
              {completedCount} / {totalCount} ({progressPct}%)
            </span>
          </div>
          <div
            className="mt-2 h-2 w-full rounded-full bg-[#ECEFE9] overflow-hidden"
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full bg-[#1B6B4A] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#5A6860] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.biosecurity.searchPlaceholder}
          aria-label={t.biosecurity.searchPlaceholder}
          className="w-full min-h-[48px] pl-11 pr-11 py-2.5 rounded-xl border border-[#D4DBD5] bg-white text-sm text-[#14201A] placeholder:text-[#7A8780] focus:outline-none focus:border-[#1B6B4A]"
        />
        {query.length > 0 && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label={t.biosecurity.clearSearchBtn}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[#5A6860] hover:text-[#14201A] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setCategory('All')}
          className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            category === 'All'
              ? 'bg-[#14201A] text-white'
              : 'bg-white border border-[#E2E6E0] text-[#4A5951] hover:text-[#14201A]'
          }`}
        >
          {t.biosecurity.allCategories}
        </button>
        {BIOSECURITY_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              category === cat
                ? 'bg-[#14201A] text-white'
                : 'bg-white border border-[#E2E6E0] text-[#4A5951] hover:text-[#14201A]'
            }`}
          >
            {BIOSECURITY_CATEGORY_LABELS[cat][language]}
          </button>
        ))}
      </div>

      {/* Checklist Items */}
      {filteredItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E2E6E0] p-10 text-center">
          <p className="text-sm font-semibold text-[#14201A]">{t.biosecurity.emptySearchTitle}</p>
          <p className="mt-1 text-xs text-[#5A6860]">{t.biosecurity.emptySearchDesc}</p>
          {(query.trim().length > 0 || category !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('All');
              }}
              className="mt-4 min-h-[44px] px-4 py-2 rounded-xl border border-[#D4DBD5] bg-[#F7F8F6] text-xs font-semibold text-[#14201A] hover:bg-[#ECEFE9] transition-colors cursor-pointer"
            >
              {t.biosecurity.clearFiltersBtn}
            </button>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#E2E6E0] divide-y divide-[#ECEFE9] overflow-hidden">
          {filteredItems.map((item) => {
            const isChecked = checkedSet.has(item.id);
            const categoryLabel = BIOSECURITY_CATEGORY_LABELS[item.category][language];
            const frequencyLabel = BIOSECURITY_FREQUENCY_LABELS[item.frequency][language];

            return (
              <button
                key={item.id}
                type="button"
                role="checkbox"
                aria-checked={isChecked}
                onClick={() => toggleItem(item.id)}
                className={`w-full px-5 py-4 min-h-[56px] flex items-start gap-3.5 text-left transition-colors cursor-pointer ${
                  isChecked ? 'bg-[#F7FAF8]' : 'hover:bg-[#F7F8F6]'
                }`}
              >
                <span className="mt-0.5 shrink-0 text-[#1B6B4A]">
                  {isChecked ? (
                    <CheckSquare className="w-5 h-5" />
                  ) : (
                    <Square className="w-5 h-5 text-[#7A8780]" />
                  )}
                </span>

                <div className="min-w-0 flex-1">
                  <div
                    className={`text-sm font-semibold leading-snug ${
                      isChecked ? 'text-[#5A6860] line-through' : 'text-[#14201A]'
                    }`}
                  >
                    {item.title[language]}
                  </div>

                  <p className="mt-1 text-xs text-[#4A5951] leading-relaxed">
                    {item.tip[language]}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5A6860]">
                    <span className="font-medium text-[#1B6B4A]">{categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{frequencyLabel}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
