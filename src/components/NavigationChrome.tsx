import React from 'react';
import {
  Home,
  Camera,
  History,
  BookOpen,
  Settings,
  ArrowLeft,
  Stethoscope,
} from 'lucide-react';
import { AppScreen } from '../types/poultry';
import { TranslationBundle } from '../data/i18n';

interface NavigationChromeProps {
  screen: AppScreen;
  canGoBack: boolean;
  pageTitle?: string;
  onNavigate: (screen: AppScreen) => void;
  onBack: () => void;
  t: TranslationBundle;
}

export const TopBar: React.FC<NavigationChromeProps> = ({
  screen,
  canGoBack,
  pageTitle,
  onNavigate,
  onBack,
  t,
}) => {
  const isNavActive = (target: AppScreen) => {
    if (target === 'history') return screen === 'history' || screen === 'scan_detail';
    if (target === 'consultations')
      return screen === 'consultations' || screen === 'consultation_chat';
    if (target === 'library') return screen === 'library' || screen === 'disease_detail';
    if (target === 'settings')
      return screen === 'settings' || screen === 'about' || screen === 'apk_preview';
    return screen === target;
  };

  return (
    <header className="sticky top-0 z-30 pt-safe bg-white/95 backdrop-blur-md border-b border-[#E2E6E0]">
      <div className="max-w-6xl mx-auto h-12 md:h-16 px-4 md:px-6 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Brand / Back on mobile subpages */}
        <div className="flex items-center gap-2 min-w-0 shrink-0">
          {canGoBack ? (
            <button
              type="button"
              onClick={onBack}
              aria-label="Back"
              className="md:hidden min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-xl text-[#14201A] hover:bg-[#F0F3F0] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="text-lg md:text-xl font-bold tracking-tight text-[#14201A] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {canGoBack && pageTitle ? (
              <>
                <span className="md:hidden truncate max-w-[200px] inline-block align-bottom">
                  {pageTitle}
                </span>
                <span className="hidden md:inline">{t.appShortTitle}</span>
              </>
            ) : (
              t.appShortTitle
            )}
          </button>
        </div>

        {/* Zone 2: Desktop Single-Line Navigation Links (5 links) */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#4A5951]">
          {(
            [
              { id: 'dashboard', label: t.nav.home },
              { id: 'history', label: t.nav.history },
              { id: 'consultations', label: t.nav.consults },
              { id: 'library', label: t.nav.library },
              { id: 'settings', label: t.nav.settings },
            ] as { id: AppScreen; label: string }[]
          ).map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => onNavigate(link.id)}
              className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isNavActive(link.id)
                  ? 'border-[#1B6B4A] text-[#14201A] font-semibold'
                  : 'border-transparent hover:text-[#14201A]'
              }`}
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: 1 Primary CTA Action (desktop) + Settings icon (mobile) */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('capture')}
            className="hidden md:inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-[#1B6B4A] text-white text-sm font-semibold hover:bg-[#15573B] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Camera className="w-4 h-4 shrink-0" />
            <span>{t.dashboard.startScanCta}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('settings')}
            aria-label={t.nav.settings}
            className={`md:hidden min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
              isNavActive('settings')
                ? 'text-[#1B6B4A]'
                : 'text-[#4A5951] hover:text-[#14201A]'
            }`}
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
};

interface BottomNavProps {
  screen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
  t: TranslationBundle;
}

export const BottomNav: React.FC<BottomNavProps> = ({ screen, onNavigate, t }) => {
  const items: {
    id: AppScreen;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'dashboard', label: t.nav.home, icon: Home },
    { id: 'capture', label: t.nav.scan, icon: Camera },
    { id: 'consultations', label: t.nav.consults, icon: Stethoscope },
    { id: 'history', label: t.nav.history, icon: History },
    { id: 'library', label: t.nav.library, icon: BookOpen },
  ];

  const isActive = (id: AppScreen) => {
    if (id === 'history') return screen === 'history' || screen === 'scan_detail';
    if (id === 'consultations')
      return screen === 'consultations' || screen === 'consultation_chat';
    if (id === 'library') return screen === 'library' || screen === 'disease_detail';
    if (id === 'capture') return screen === 'capture' || screen === 'result';
    return screen === id;
  };

  return (
    <nav
      aria-label="Primary mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 pb-safe bg-white/95 backdrop-blur-md border-t border-[#E2E6E0]"
    >
      <div className="grid grid-cols-5 h-14 items-center max-w-lg mx-auto">
        {items.map((item) => {
          const active = isActive(item.id);
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center justify-center min-h-[44px] w-full transition-colors cursor-pointer ${
                active ? 'text-[#1B6B4A]' : 'text-[#5A6860] hover:text-[#14201A]'
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? 'stroke-[2.25]' : 'stroke-[1.75]'}`} />
              <span
                className={`text-[11px] leading-tight mt-0.5 whitespace-nowrap ${
                  active ? 'font-semibold' : 'font-medium'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
