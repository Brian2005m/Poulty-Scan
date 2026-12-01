import React from 'react';
import { Camera, BookOpen, Settings, ChevronRight, ShieldCheck, Cloud, RefreshCw, ClipboardCheck, Activity } from 'lucide-react';
import { AppScreen, ScanRecord, UserProfile } from '../types/poultry';
import { TranslationBundle } from '../data/i18n';
import { SeverityIndicator } from './SeverityBadge';

interface DashboardViewProps {
  scans: ScanRecord[];
  profile: UserProfile | null;
  isSignedIn: boolean;
  isSyncing: boolean;
  t: TranslationBundle;
  onNavigate: (screen: AppScreen) => void;
  onOpenScan: (record: ScanRecord) => void;
  onSyncNow: () => Promise<void>;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  scans,
  profile,
  isSignedIn,
  isSyncing,
  t,
  onNavigate,
  onOpenScan,
  onSyncNow,
}) => {
  const totalScans = scans.length;
  const healthyCount = scans.filter((s) => !s.isInconclusive && s.diseaseId === 'normal').length;
  const alertCount = scans.filter((s) => !s.isInconclusive && s.diseaseId !== 'normal').length;
  const localPendingCount = scans.filter((s) => s.syncStatus !== 'synced').length;
  const lastScan = scans[0];
  const recentScans = scans.slice(0, 4);

  const formatTimestamp = (ts: number) => {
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

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Hero / Quick Scan Split Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 bg-[#14201A] text-[#F7F8F6] rounded-2xl p-6 md:p-8 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-[#A3C9B5] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{t.offlineReady}</span>
            </p>
            <h1 className="mt-3 text-2xl md:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
              {t.dashboard.quickScanTitle}
            </h1>
            <p className="mt-2.5 text-sm md:text-base text-[#CBD6CE] leading-relaxed max-w-xl">
              {t.dashboard.quickScanDesc}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('capture')}
              className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 py-3 rounded-xl bg-[#278A61] text-white text-sm font-semibold hover:bg-[#1F7350] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Camera className="w-5 h-5 shrink-0" />
              <span>{t.dashboard.startScanCta}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('library')}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-white/10 text-white text-sm font-medium hover:bg-white/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>{t.dashboard.browseLibraryCta}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('biosecurity')}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-white/10 text-white text-sm font-medium hover:bg-white/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ClipboardCheck className="w-4 h-4 shrink-0" />
              <span>{t.dashboard.biosecurityCta}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('risk_assessment')}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-white/10 text-white text-sm font-medium hover:bg-white/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Activity className="w-4 h-4 shrink-0" />
              <span>{t.dashboard.riskAssessmentCta}</span>
            </button>
          </div>
        </div>

        {/* Flock Overview Summary Grid */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E2E6E0] p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#14201A]">{t.dashboard.flockOverview}</h2>
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              aria-label={t.nav.settings}
              className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-[#4A5951] hover:bg-[#F0F3F0] transition-colors cursor-pointer"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-4 border-y border-[#ECEFE9] py-4">
            <div>
              <div className="text-xs text-[#5A6860]">{t.dashboard.totalScans}</div>
              <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#14201A]">
                {totalScans}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#5A6860]">{t.dashboard.healthyScans}</div>
              <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-emerald-700">
                {healthyCount}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#5A6860]">{t.dashboard.abnormalScans}</div>
              <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-amber-700">
                {alertCount}
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs text-[#5A6860]">
              <span>{t.dashboard.lastScan}</span>
              <span className="font-mono tabular-nums font-medium text-[#14201A]">
                {lastScan ? formatTimestamp(lastScan.timestamp) : t.dashboard.neverScanned}
              </span>
            </div>

            <div className="pt-2.5 border-t border-[#ECEFE9] flex items-center justify-between gap-2 text-xs">
              {isSignedIn ? (
                <>
                  <span className="inline-flex items-center gap-1.5 text-[#1B6B4A] font-medium truncate">
                    <Cloud className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      {profile?.displayName || t.sync.lastSyncedNote}
                      {localPendingCount > 0 ? ` · ${localPendingCount} ${t.sync.localPendingLabel}` : ''}
                    </span>
                  </span>
                  {localPendingCount > 0 && (
                    <button
                      type="button"
                      disabled={isSyncing}
                      onClick={onSyncNow}
                      className="min-h-[36px] px-2.5 py-1 rounded-lg bg-[#E8F2EC] text-[#1B6B4A] font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                      <span>{isSyncing ? t.sync.syncingBtn : t.sync.syncNowBtn}</span>
                    </button>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('settings')}
                  className="text-xs font-semibold text-[#1B6B4A] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Cloud className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.auth.signInPromptBanner}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Recent Scans Section */}
      <section className="bg-white rounded-2xl border border-[#E2E6E0] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#ECEFE9] flex items-center justify-between">
          <h2 className="text-base font-bold text-[#14201A]">{t.dashboard.recentScans}</h2>
          {scans.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="min-h-[44px] px-2 inline-flex items-center gap-1 text-xs font-semibold text-[#1B6B4A] hover:text-[#15573B] whitespace-nowrap cursor-pointer"
            >
              <span>{t.dashboard.viewAll}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {recentScans.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="text-sm font-semibold text-[#14201A]">{t.dashboard.noScansTitle}</p>
            <p className="mt-1 text-xs text-[#5A6860] max-w-sm mx-auto leading-relaxed">
              {t.dashboard.noScansDesc}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('capture')}
              className="mt-4 inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-[#D4DBD5] bg-[#F7F8F6] text-xs font-semibold text-[#14201A] hover:bg-[#ECEFE9] transition-colors cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              <span>{t.dashboard.startScanCta}</span>
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#ECEFE9]">
            {recentScans.map((record) => {
              const title = record.isInconclusive
                ? t.result.inconclusiveTitle
                : t.diseaseNames[record.diseaseId];

              return (
                <button
                  key={record.id}
                  type="button"
                  onClick={() => onOpenScan(record)}
                  className="w-full px-5 py-3.5 min-h-[68px] flex items-center gap-4 text-left hover:bg-[#F7F8F6] transition-colors cursor-pointer"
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
                      <span className="font-mono tabular-nums">{formatTimestamp(record.timestamp)}</span>
                    </div>
                  </div>

                  <ChevronRight className="w-4 h-4 text-[#8C9891] shrink-0" />
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
