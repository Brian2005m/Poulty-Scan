import React, { useMemo, useState } from 'react';
import { Trash2, CheckSquare, Square, ChevronRight, AlertTriangle } from 'lucide-react';
import { ScanRecord, SeverityLevel } from '../types/poultry';
import { TranslationBundle } from '../data/i18n';
import { SeverityIndicator } from './SeverityBadge';

interface HistoryViewProps {
  scans: ScanRecord[];
  t: TranslationBundle;
  onOpenScan: (record: ScanRecord) => void;
  onDeleteScans: (ids: string[]) => Promise<void>;
}

type ConditionFilter = 'all' | 'healthy' | 'diseased' | 'inconclusive';

export const HistoryView: React.FC<HistoryViewProps> = ({
  scans,
  t,
  onOpenScan,
  onDeleteScans,
}) => {
  const [conditionFilter, setConditionFilter] = useState<ConditionFilter>('all');
  const [severityFilter, setSeverityFilter] = useState<'all' | SeverityLevel>('all');
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [pendingDeleteIds, setPendingDeleteIds] = useState<string[] | null>(null);

  const filteredScans = useMemo(() => {
    return scans.filter((s) => {
      if (conditionFilter === 'healthy' && (s.isInconclusive || s.diseaseId !== 'normal')) {
        return false;
      }
      if (conditionFilter === 'diseased' && (s.isInconclusive || s.diseaseId === 'normal')) {
        return false;
      }
      if (conditionFilter === 'inconclusive' && !s.isInconclusive) {
        return false;
      }
      if (severityFilter !== 'all' && s.severity !== severityFilter) {
        return false;
      }
      return true;
    });
  }, [scans, conditionFilter, severityFilter]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const confirmDelete = async () => {
    if (!pendingDeleteIds || pendingDeleteIds.length === 0) return;
    await onDeleteScans(pendingDeleteIds);
    setPendingDeleteIds(null);
    setSelectedIds(new Set());
    setSelectMode(false);
  };

  const formatTime = (ts: number) => {
    try {
      return new Intl.DateTimeFormat(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(ts));
    } catch {
      return new Date(ts).toLocaleDateString();
    }
  };

  const conditionTabs: { id: ConditionFilter; label: string }[] = [
    { id: 'all', label: t.history.filterAll },
    { id: 'healthy', label: t.history.filterHealthy },
    { id: 'diseased', label: t.history.filterDiseased },
    { id: 'inconclusive', label: t.history.filterInconclusive },
  ];

  const severities: ('all' | SeverityLevel)[] = [
    'all',
    'Normal',
    'Mild',
    'Moderate',
    'Severe',
    'Critical',
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-[#14201A]">{t.history.title}</h1>
          <p className="mt-0.5 text-sm text-[#5A6860]">{t.history.subtitle}</p>
        </div>

        {scans.length > 0 && (
          <div className="flex items-center gap-2">
            {selectMode && selectedIds.size > 0 && (
              <button
                type="button"
                onClick={() => setPendingDeleteIds(Array.from(selectedIds))}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-red-700 text-white text-xs font-semibold hover:bg-red-800 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>
                  {t.history.deleteSelected} ({selectedIds.size})
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setSelectMode((v) => !v);
                setSelectedIds(new Set());
              }}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[#D4DBD5] bg-white text-xs font-semibold text-[#14201A] hover:bg-[#F7F8F6] whitespace-nowrap cursor-pointer"
            >
              {selectMode ? t.history.cancelSelect : t.history.selectMode}
            </button>
          </div>
        )}
      </div>

      {/* Interactive Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-[#ECEFE9] rounded-xl overflow-x-auto">
          {conditionTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setConditionFilter(tab.id)}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                conditionFilter === tab.id
                  ? 'bg-white text-[#14201A] shadow-xs'
                  : 'text-[#4A5951] hover:text-[#14201A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <select
          aria-label={t.result.severity}
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value as 'all' | SeverityLevel)}
          className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D4DBD5] bg-white text-xs font-semibold text-[#14201A] focus:outline-none focus:border-[#1B6B4A]"
        >
          {severities.map((sev) => (
            <option key={sev} value={sev}>
              {sev === 'all' ? t.history.severityFilterAll : t.severities[sev]}
            </option>
          ))}
        </select>
      </div>

      {/* Records List */}
      <div className="bg-white rounded-2xl border border-[#E2E6E0] overflow-hidden">
        {filteredScans.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-semibold text-[#14201A]">{t.history.emptyTitle}</p>
            <p className="mt-1 text-xs text-[#5A6860] max-w-sm mx-auto leading-relaxed">
              {t.history.emptyDesc}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#ECEFE9]">
            {filteredScans.map((record) => {
              const title = record.isInconclusive
                ? t.result.inconclusiveTitle
                : t.diseaseNames[record.diseaseId];
              const isSelected = selectedIds.has(record.id);

              return (
                <div
                  key={record.id}
                  className="px-4 sm:px-5 py-3.5 min-h-[68px] flex items-center gap-3 hover:bg-[#F7F8F6] transition-colors"
                >
                  {selectMode && (
                    <button
                      type="button"
                      onClick={() => toggleSelect(record.id)}
                      aria-label={`Select ${title}`}
                      className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center text-[#1B6B4A] cursor-pointer"
                    >
                      {isSelected ? (
                        <CheckSquare className="w-5 h-5" />
                      ) : (
                        <Square className="w-5 h-5 text-[#8C9891]" />
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => (selectMode ? toggleSelect(record.id) : onOpenScan(record))}
                    className="flex-1 min-w-0 flex items-center gap-3.5 text-left cursor-pointer"
                  >
                    <img
                      src={record.thumbnailDataUrl}
                      alt={title}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-xl object-cover border border-[#E2E6E0] shrink-0 bg-[#ECEFE9]"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-[#14201A] truncate">{title}</div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5A6860]">
                        <SeverityIndicator
                          severity={record.severity}
                          label={t.severities[record.severity]}
                          isInconclusive={record.isInconclusive}
                          inconclusiveLabel={t.history.filterInconclusive}
                        />
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{record.confidence}%</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{formatTime(record.timestamp)}</span>
                      </div>
                    </div>
                  </button>

                  {!selectMode && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setPendingDeleteIds([record.id])}
                        aria-label={t.result.deleteRecord}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#7A8780] hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenScan(record)}
                        aria-label={t.result.detailTitle}
                        className="min-h-[44px] min-w-[32px] flex items-center justify-center text-[#8C9891] cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      {pendingDeleteIds && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 border border-[#E2E6E0] shadow-xl space-y-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
              <p className="text-sm font-semibold text-[#14201A]">
                {pendingDeleteIds.length > 1
                  ? t.history.confirmDeleteBatch
                  : t.history.confirmDeleteSingle}
              </p>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setPendingDeleteIds(null)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#D4DBD5] bg-white text-xs font-semibold text-[#14201A] hover:bg-[#F7F8F6] cursor-pointer"
              >
                {t.history.cancel}
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-red-700 text-white text-xs font-semibold hover:bg-red-800 cursor-pointer"
              >
                {t.history.confirmDeleteBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
