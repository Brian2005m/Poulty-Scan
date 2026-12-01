import React, { useState } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { Globe, Trash2, Info, ChevronRight, AlertTriangle, RefreshCw, FileArchive } from 'lucide-react';
import { AccountType, LanguageCode, UserProfile } from '../types/poultry';
import { LANGUAGE_OPTIONS, TranslationBundle } from '../data/i18n';
import { PWAInstallButton } from './PWAInstallButton';
import { AccountPanel } from './AccountModal';

interface SettingsViewProps {
  language: LanguageCode;
  scanCount: number;
  syncedCount: number;
  authUser: FirebaseUser | null;
  isEmailVerified: boolean;
  profile: UserProfile | null;
  authLoading: boolean;
  authError: string | null;
  authNotice: string | null;
  isSyncing: boolean;
  t: TranslationBundle;
  onChangeLanguage: (lang: LanguageCode) => void;
  onClearAllHistory: () => Promise<void>;
  onOpenAbout: () => void;
  onOpenApkPreview: () => void;
  onSignIn: () => Promise<void>;
  onEmailSignIn: (email: string, password: string) => Promise<void>;
  onEmailSignUp: (email: string, password: string) => Promise<void>;
  onSendPasswordReset: (email: string) => Promise<void>;
  onResendVerification: () => Promise<void>;
  onRefreshVerification: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSaveProfile: (input: {
    displayName: string;
    farmName: string;
    accountType: AccountType;
    specialty: string;
  }) => Promise<void>;
  onSyncNow: () => Promise<void>;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  language,
  scanCount,
  syncedCount,
  authUser,
  isEmailVerified,
  profile,
  authLoading,
  authError,
  authNotice,
  isSyncing,
  t,
  onChangeLanguage,
  onClearAllHistory,
  onOpenAbout,
  onOpenApkPreview,
  onSignIn,
  onEmailSignIn,
  onEmailSignUp,
  onSendPasswordReset,
  onResendVerification,
  onRefreshVerification,
  onSignOut,
  onSaveProfile,
  onSyncNow,
}) => {
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const handleConfirmClear = async () => {
    await onClearAllHistory();
    setConfirmClearOpen(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-[#14201A]">{t.settings.title}</h1>
        <p className="mt-0.5 text-sm text-[#5A6860]">{t.settings.subtitle}</p>
      </div>

      {/* Account Authentication & Registration */}
      <AccountPanel
        authUser={authUser}
        isEmailVerified={isEmailVerified}
        profile={profile}
        authLoading={authLoading}
        authError={authError}
        authNotice={authNotice}
        t={t}
        onSignIn={onSignIn}
        onEmailSignIn={onEmailSignIn}
        onEmailSignUp={onEmailSignUp}
        onSendPasswordReset={onSendPasswordReset}
        onResendVerification={onResendVerification}
        onRefreshVerification={onRefreshVerification}
        onSignOut={onSignOut}
        onSaveProfile={onSaveProfile}
      />

      {/* Cloud Sync Status */}
      <section className="bg-white rounded-2xl border border-[#E2E6E0] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-[#14201A]">{t.sync.title}</h2>
          <p className="mt-0.5 text-xs text-[#5A6860] leading-relaxed">
            {authUser && isEmailVerified
              ? `${syncedCount}/${scanCount} ${t.sync.syncedLabel} · ${t.sync.lastSyncedNote}`
              : t.sync.localOnlyNote}
          </p>
        </div>
        {authUser && isEmailVerified && (
          <button
            type="button"
            disabled={isSyncing}
            onClick={onSyncNow}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#D4DBD5] bg-[#F7F8F6] text-xs font-semibold text-[#14201A] hover:bg-[#ECEFE9] inline-flex items-center gap-2 shrink-0 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? t.sync.syncingBtn : t.sync.syncNowBtn}</span>
          </button>
        )}
      </section>

      {/* Language Selection */}
      <section className="bg-white rounded-2xl border border-[#E2E6E0] p-5 space-y-4">
        <div className="flex items-start gap-3">
          <Globe className="w-5 h-5 text-[#1B6B4A] shrink-0 mt-0.5" />
          <div>
            <h2 className="text-sm font-bold text-[#14201A]">{t.settings.languageSection}</h2>
            <p className="mt-0.5 text-xs text-[#5A6860]">{t.settings.languageDesc}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {LANGUAGE_OPTIONS.map((opt) => {
            const active = language === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => onChangeLanguage(opt.code)}
                className={`min-h-[48px] px-3 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-[#1B6B4A] bg-[#E8F2EC] text-[#14201A]'
                    : 'border-[#E2E6E0] bg-[#F7F8F6] text-[#4A5951] hover:text-[#14201A]'
                }`}
              >
                <div className="text-xs font-bold">{opt.native}</div>
                <div className="text-[11px] opacity-75">{opt.label}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Offline PWA Install Section */}
      <section className="bg-white rounded-2xl border border-[#E2E6E0] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-[#14201A]">{t.settings.installSection}</h2>
          <p className="mt-0.5 text-xs text-[#5A6860] leading-relaxed">{t.settings.installDesc}</p>
        </div>
        <div className="shrink-0">
          <PWAInstallButton t={t} variant="settings" />
        </div>
      </section>

      {/* Local Data Management */}
      <section className="bg-white rounded-2xl border border-[#E2E6E0] p-5 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold text-[#14201A]">{t.settings.dataSection}</h2>
            <p className="mt-0.5 text-xs text-[#5A6860]">{t.settings.dataDesc}</p>
          </div>
          <div className="text-right shrink-0">
            <div className="text-xs text-[#5A6860]">{t.settings.storedRecordsLabel}</div>
            <div className="text-base font-bold font-mono tabular-nums text-[#14201A]">
              {scanCount}
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={scanCount === 0}
          onClick={() => setConfirmClearOpen(true)}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-red-200 bg-red-50 text-xs font-semibold text-red-800 hover:bg-red-100 inline-flex items-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
        >
          <Trash2 className="w-4 h-4" />
          <span>{t.settings.clearHistoryBtn}</span>
        </button>
      </section>

      {/* About, APK Preview & Medical Disclaimer */}
      <section className="bg-white rounded-2xl border border-[#E2E6E0] divide-y divide-[#ECEFE9] overflow-hidden">
        <button
          type="button"
          onClick={onOpenApkPreview}
          className="w-full p-5 min-h-[64px] flex items-center justify-between text-left hover:bg-[#F7F8F6] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3 pr-3">
            <FileArchive className="w-5 h-5 text-[#1B6B4A] shrink-0" />
            <div>
              <div className="text-sm font-bold text-[#14201A]">{t.settings.apkPreviewBtn}</div>
              <div className="text-xs text-[#5A6860] mt-0.5 leading-relaxed">
                {t.settings.apkPreviewDesc}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#8C9891] shrink-0" />
        </button>

        <button
          type="button"
          onClick={onOpenAbout}
          className="w-full p-5 min-h-[64px] flex items-center justify-between text-left hover:bg-[#F7F8F6] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <Info className="w-5 h-5 text-[#1B6B4A] shrink-0" />
            <div>
              <div className="text-sm font-bold text-[#14201A]">{t.settings.aboutBtn}</div>
              <div className="text-xs text-[#5A6860] mt-0.5">{t.settings.versionLabel}</div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#8C9891] shrink-0" />
        </button>
      </section>

      {/* Clear History Confirmation Modal */}
      {confirmClearOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 border border-[#E2E6E0] shadow-xl space-y-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-base font-bold text-[#14201A]">
                  {t.settings.clearConfirmTitle}
                </h3>
                <p className="mt-1.5 text-xs text-[#4A5951] leading-relaxed">
                  {t.settings.clearConfirmBody}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmClearOpen(false)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#D4DBD5] bg-white text-xs font-semibold text-[#14201A] hover:bg-[#F7F8F6] cursor-pointer"
              >
                {t.history.cancel}
              </button>
              <button
                type="button"
                onClick={handleConfirmClear}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-red-700 text-white text-xs font-semibold hover:bg-red-800 cursor-pointer"
              >
                {t.settings.clearConfirmAction}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface AboutDisclaimerViewProps {
  t: TranslationBundle;
}

export const AboutDisclaimerView: React.FC<AboutDisclaimerViewProps> = ({ t }) => {
  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-[#14201A]">{t.about.title}</h1>
        <p className="mt-1 text-xs text-[#5A6860]">{t.settings.versionLabel}</p>
      </div>

      <div className="bg-white rounded-2xl border border-[#E2E6E0] p-6 space-y-5">
        <div>
          <h2 className="text-sm font-bold text-[#14201A]">{t.about.engineTitle}</h2>
          <p className="mt-1.5 text-sm text-[#4A5951] leading-relaxed">{t.about.engineBody}</p>
        </div>

        <div className="pt-4 border-t border-[#ECEFE9]">
          <h2 className="text-sm font-bold text-[#14201A]">{t.about.scopeTitle}</h2>
          <p className="mt-1.5 text-sm text-[#4A5951] leading-relaxed">{t.about.scopeBody}</p>
        </div>

        <div className="pt-4 border-t border-[#ECEFE9] rounded-xl bg-amber-50 border border-amber-200 p-4">
          <h2 className="text-sm font-bold text-amber-950">{t.about.disclaimerTitle}</h2>
          <p className="mt-1.5 text-sm text-amber-900 leading-relaxed">{t.about.disclaimerBody}</p>
        </div>
      </div>
    </div>
  );
};
