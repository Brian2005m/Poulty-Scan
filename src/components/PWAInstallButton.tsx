import React, { useState } from 'react';
import { Download, Check } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { TranslationBundle } from '../data/i18n';

interface PWAInstallButtonProps {
  t: TranslationBundle;
  variant?: 'settings' | 'compact';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ t, variant = 'settings' }) => {
  const { isInstallable, isInstalled, isIOS, isMac, isSafari, install } = usePWAInstall();
  const [guideMode, setGuideMode] = useState<'ios' | 'mac' | null>(null);

  if (isInstalled) {
    if (variant === 'compact') return null;
    return (
      <div className="inline-flex items-center gap-2 text-sm font-medium text-emerald-800">
        <Check className="w-4 h-4 text-emerald-700 shrink-0" />
        <span>{t.settings.installedLabel}</span>
      </div>
    );
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#1B6B4A] text-white text-sm font-semibold hover:bg-[#15573B] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{isMac ? t.settings.macInstallBtn : t.settings.installBtn}</span>
      </button>
    );
  }

  if (isIOS || (isMac && isSafari)) {
    const activeTarget: 'ios' | 'mac' = isIOS ? 'ios' : 'mac';
    return (
      <>
        <button
          type="button"
          onClick={() => setGuideMode(activeTarget)}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-[#D4DBD5] bg-white text-[#14201A] text-sm font-semibold hover:bg-[#F0F3F0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>{activeTarget === 'mac' ? t.settings.macInstallBtn : t.settings.installBtn}</span>
        </button>

        {guideMode && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 border border-[#E2E6E0] shadow-xl">
              <h3 className="text-lg font-bold text-[#14201A]">{t.settings.installSection}</h3>
              <p className="mt-2 text-sm text-[#4A5951] leading-relaxed">
                {guideMode === 'mac' ? t.settings.macInstallHint : t.settings.iosInstallHint}
              </p>
              <button
                type="button"
                onClick={() => setGuideMode(null)}
                className="mt-5 w-full min-h-[44px] rounded-xl bg-[#14201A] text-white text-sm font-semibold hover:bg-[#24362D] transition-colors cursor-pointer"
              >
                OK
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  if (variant === 'compact') return null;

  return (
    <p className="text-xs text-[#5A6860] leading-relaxed">
      {isMac ? t.settings.macInstallHint : t.settings.iosInstallHint}
    </p>
  );
};
