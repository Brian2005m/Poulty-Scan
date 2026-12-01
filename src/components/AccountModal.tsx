import React, { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { User as FirebaseUser } from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  KeyRound,
  LogIn,
  LogOut,
  Mail,
  RefreshCw,
  UserCheck,
} from 'lucide-react';
import { AccountType, UserProfile } from '../types/poultry';
import { TranslationBundle } from '../data/i18n';

interface AccountPanelProps {
  authUser: FirebaseUser | null;
  isEmailVerified: boolean;
  profile: UserProfile | null;
  authLoading: boolean;
  authError: string | null;
  authNotice: string | null;
  t: TranslationBundle;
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
}

type AuthFormMode = 'signin' | 'signup' | 'reset';

export const AccountPanel: React.FC<AccountPanelProps> = ({
  authUser,
  isEmailVerified,
  profile,
  authLoading,
  authError,
  authNotice,
  t,
  onSignIn,
  onEmailSignIn,
  onEmailSignUp,
  onSendPasswordReset,
  onResendVerification,
  onRefreshVerification,
  onSignOut,
  onSaveProfile,
}) => {
  const [authMode, setAuthMode] = useState<AuthFormMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [farmName, setFarmName] = useState('');
  const [accountType, setAccountType] = useState<AccountType>('farmer');
  const [specialty, setSpecialty] = useState('');

  const isNative = Capacitor.isNativePlatform();

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName);
      setFarmName(profile.farmName);
      setAccountType(profile.accountType);
      setSpecialty(profile.specialty);
      setEditing(false);
    } else if (authUser && isEmailVerified) {
      setDisplayName(authUser.displayName || authUser.email?.split('@')[0] || '');
      setFarmName('');
      setAccountType('farmer');
      setSpecialty('');
      setEditing(true);
    }
  }, [profile, authUser, isEmailVerified]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    if (authMode === 'reset') {
      await onSendPasswordReset(email);
      return;
    }
    if (password.length < 6) return;
    if (authMode === 'signin') {
      await onEmailSignIn(email, password);
    } else {
      await onEmailSignUp(email, password);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    setSaving(true);
    try {
      await onSaveProfile({
        displayName: displayName.trim(),
        farmName: farmName.trim(),
        accountType,
        specialty: specialty.trim(),
      });
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  if (!authUser) {
    return (
      <div className="bg-white rounded-2xl border border-[#E2E6E0] p-5 space-y-4 text-left">
        <div className="flex items-start gap-3">
          <Cloud className="w-5 h-5 text-[#1B6B4A] shrink-0 mt-0.5" />
          <div>
            <h2 className="text-sm font-bold text-[#14201A]">{t.auth.title}</h2>
            <p className="mt-1 text-xs text-[#5A6860] leading-relaxed">{t.auth.subtitle}</p>
          </div>
        </div>

        {/* Mode Switcher */}
        {authMode !== 'reset' && (
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#F0F3F0]">
            <button
              type="button"
              onClick={() => setAuthMode('signin')}
              className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                authMode === 'signin'
                  ? 'bg-white text-[#14201A] shadow-xs'
                  : 'text-[#5A6860] hover:text-[#14201A]'
              }`}
            >
              {t.auth.signInTab}
            </button>
            <button
              type="button"
              onClick={() => setAuthMode('signup')}
              className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                authMode === 'signup'
                  ? 'bg-white text-[#14201A] shadow-xs'
                  : 'text-[#5A6860] hover:text-[#14201A]'
              }`}
            >
              {t.auth.createAccountTab}
            </button>
          </div>
        )}

        {authError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 flex items-start gap-2 text-xs text-red-800">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{authError}</span>
          </div>
        )}

        {authNotice && (
          <div className="rounded-xl border border-[#CBE0D3] bg-[#F2F7F4] p-3 flex items-start gap-2 text-xs text-[#1B6B4A]">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{authNotice}</span>
          </div>
        )}

        <form onSubmit={handleAuthSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-[#14201A] mb-1">
              {t.auth.emailLabel}
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.auth.emailPlaceholder}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D4DBD5] bg-[#F7F8F6] text-sm text-[#14201A] placeholder:text-[#7A8780] focus:outline-none focus:border-[#1B6B4A] focus:bg-white"
            />
          </div>

          {authMode !== 'reset' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-[#14201A]">
                  {t.auth.passwordLabel}
                </label>
                {authMode === 'signin' && (
                  <button
                    type="button"
                    onClick={() => setAuthMode('reset')}
                    className="text-xs font-medium text-[#1B6B4A] hover:underline cursor-pointer"
                  >
                    {t.auth.resetPasswordLink}
                  </button>
                )}
              </div>
              <input
                type="password"
                required
                minLength={6}
                autoComplete={authMode === 'signin' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.auth.passwordPlaceholder}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D4DBD5] bg-[#F7F8F6] text-sm text-[#14201A] placeholder:text-[#7A8780] focus:outline-none focus:border-[#1B6B4A] focus:bg-white"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="submit"
              disabled={authLoading}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1B6B4A] text-white text-xs font-semibold hover:bg-[#15573B] active:scale-[0.98] transition-all inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {authMode === 'reset' ? (
                <KeyRound className="w-4 h-4" />
              ) : (
                <Mail className="w-4 h-4" />
              )}
              <span>
                {authLoading
                  ? t.auth.signingIn
                  : authMode === 'signin'
                    ? t.auth.signInEmailBtn
                    : authMode === 'signup'
                      ? t.auth.createAccountBtn
                      : t.auth.sendResetBtn}
              </span>
            </button>

            {authMode === 'reset' && (
              <button
                type="button"
                onClick={() => setAuthMode('signin')}
                className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#D4DBD5] bg-white text-xs font-semibold text-[#14201A] hover:bg-[#F7F8F6] cursor-pointer"
              >
                {t.auth.backToSignIn}
              </button>
            )}
          </div>
        </form>

        {!isNative && (
          <>
            <div className="flex items-center gap-3 pt-1">
              <div className="h-px flex-1 bg-[#ECEFE9]" />
              <span className="text-[11px] font-medium uppercase tracking-wider text-[#7A8780]">
                {t.auth.orDivider}
              </span>
              <div className="h-px flex-1 bg-[#ECEFE9]" />
            </div>

            <button
              type="button"
              disabled={authLoading}
              onClick={onSignIn}
              className="w-full min-h-[44px] px-5 py-2.5 rounded-xl border border-[#D4DBD5] bg-white text-xs font-semibold text-[#14201A] hover:bg-[#F7F8F6] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <LogIn className="w-4 h-4 text-[#1B6B4A]" />
              <span>{authLoading ? t.auth.signingIn : t.auth.signInGoogle}</span>
            </button>
          </>
        )}
      </div>
    );
  }

  if (!isEmailVerified) {
    return (
      <div className="bg-white rounded-2xl border border-amber-200 p-5 space-y-4 text-left">
        <div className="flex items-start gap-3">
          <Mail className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-[#14201A]">{t.auth.verifyTitle}</h2>
            <p className="mt-1 text-xs text-[#4A5951] leading-relaxed">
              {t.auth.verifyDesc}
            </p>
            {authUser.email && (
              <p className="mt-1.5 text-xs font-mono text-[#14201A] truncate">
                {authUser.email}
              </p>
            )}
          </div>
        </div>

        {authError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 flex items-start gap-2 text-xs text-red-800">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{authError}</span>
          </div>
        )}

        {authNotice && (
          <div className="rounded-xl border border-[#CBE0D3] bg-[#F2F7F4] p-3 flex items-start gap-2 text-xs text-[#1B6B4A]">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{authNotice}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={authLoading}
            onClick={onRefreshVerification}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1B6B4A] text-white text-xs font-semibold hover:bg-[#15573B] inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${authLoading ? 'animate-spin' : ''}`} />
            <span>{t.auth.checkVerifiedBtn}</span>
          </button>

          <button
            type="button"
            disabled={authLoading}
            onClick={onResendVerification}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#D4DBD5] bg-[#F7F8F6] text-xs font-semibold text-[#14201A] hover:bg-[#ECEFE9] cursor-pointer disabled:opacity-60"
          >
            {t.auth.resendVerifyBtn}
          </button>

          <button
            type="button"
            onClick={onSignOut}
            className="min-h-[44px] px-3 py-2 rounded-xl border border-[#D4DBD5] bg-white text-xs font-semibold text-[#4A5951] hover:text-[#14201A] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{t.auth.signOut}</span>
          </button>
        </div>
      </div>
    );
  }

  const needsRegistration = !profile || editing;

  return (
    <div className="bg-white rounded-2xl border border-[#E2E6E0] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#E8F2EC] text-[#1B6B4A] flex items-center justify-center shrink-0">
            <UserCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold text-[#14201A] truncate">
              {profile ? profile.displayName : t.auth.completeRegistration}
            </div>
            <div className="text-xs text-[#5A6860] truncate">
              {authUser.email}
              {profile
                ? ` · ${profile.accountType === 'veterinarian' ? t.auth.vetRole : t.auth.farmerRole}`
                : ''}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {profile && !editing && (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#D4DBD5] bg-[#F7F8F6] text-xs font-semibold text-[#14201A] hover:bg-[#ECEFE9] cursor-pointer"
            >
              {t.auth.editProfile}
            </button>
          )}
          <button
            type="button"
            onClick={onSignOut}
            className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#D4DBD5] bg-white text-xs font-semibold text-[#4A5951] hover:text-[#14201A] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{t.auth.signOut}</span>
          </button>
        </div>
      </div>

      {needsRegistration && (
        <form onSubmit={handleSubmit} className="pt-4 border-t border-[#ECEFE9] space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#14201A] mb-1">
                {t.auth.displayNameLabel}
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D4DBD5] bg-[#F7F8F6] text-sm text-[#14201A] focus:outline-none focus:border-[#1B6B4A]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14201A] mb-1">
                {t.auth.farmNameLabel}
              </label>
              <input
                type="text"
                maxLength={100}
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D4DBD5] bg-[#F7F8F6] text-sm text-[#14201A] focus:outline-none focus:border-[#1B6B4A]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#14201A] mb-1">
                {t.auth.accountRoleLabel}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['farmer', 'veterinarian'] as AccountType[]).map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setAccountType(role)}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                      accountType === role
                        ? 'border-[#1B6B4A] bg-[#E8F2EC] text-[#14201A]'
                        : 'border-[#E2E6E0] bg-white text-[#4A5951]'
                    }`}
                  >
                    {role === 'farmer' ? t.auth.farmerRole : t.auth.vetRole}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14201A] mb-1">
                {t.auth.specialtyLabel}
              </label>
              <input
                type="text"
                maxLength={100}
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D4DBD5] bg-[#F7F8F6] text-sm text-[#14201A] focus:outline-none focus:border-[#1B6B4A]"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            {profile && (
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#D4DBD5] bg-white text-xs font-semibold text-[#14201A] cursor-pointer"
              >
                {t.history.cancel}
              </button>
            )}
            <button
              type="submit"
              disabled={saving || !displayName.trim()}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#1B6B4A] text-white text-xs font-semibold hover:bg-[#15573B] cursor-pointer disabled:opacity-60"
            >
              {saving ? t.auth.savingProfile : t.auth.saveProfileBtn}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
