import React, { useEffect, useState } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { LogIn, LogOut, UserCheck, Cloud, AlertCircle } from 'lucide-react';
import { AccountType, UserProfile } from '../types/poultry';
import { TranslationBundle } from '../data/i18n';

interface AccountPanelProps {
  authUser: FirebaseUser | null;
  profile: UserProfile | null;
  authLoading: boolean;
  authError: string | null;
  t: TranslationBundle;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSaveProfile: (input: {
    displayName: string;
    farmName: string;
    accountType: AccountType;
    specialty: string;
  }) => Promise<void>;
}

export const AccountPanel: React.FC<AccountPanelProps> = ({
  authUser,
  profile,
  authLoading,
  authError,
  t,
  onSignIn,
  onSignOut,
  onSaveProfile,
}) => {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [farmName, setFarmName] = useState('');
  const [accountType, setAccountType] = useState<AccountType>('farmer');
  const [specialty, setSpecialty] = useState('');

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName);
      setFarmName(profile.farmName);
      setAccountType(profile.accountType);
      setSpecialty(profile.specialty);
      setEditing(false);
    } else if (authUser) {
      setDisplayName(authUser.displayName || authUser.email?.split('@')[0] || '');
      setFarmName('');
      setAccountType('farmer');
      setSpecialty('');
      setEditing(true);
    }
  }, [profile, authUser]);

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
      <div className="bg-white rounded-2xl border border-[#E2E6E0] p-5 space-y-4">
        <div className="flex items-start gap-3">
          <Cloud className="w-5 h-5 text-[#1B6B4A] shrink-0 mt-0.5" />
          <div>
            <h2 className="text-sm font-bold text-[#14201A]">{t.auth.title}</h2>
            <p className="mt-1 text-xs text-[#5A6860] leading-relaxed">{t.auth.subtitle}</p>
          </div>
        </div>

        {authError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 flex items-start gap-2 text-xs text-red-800">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{authError}</span>
          </div>
        )}

        <button
          type="button"
          disabled={authLoading}
          onClick={onSignIn}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1B6B4A] text-white text-xs font-semibold hover:bg-[#15573B] active:scale-[0.98] transition-all inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
        >
          <LogIn className="w-4 h-4" />
          <span>{authLoading ? t.auth.signingIn : t.auth.signInGoogle}</span>
        </button>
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
              {profile ? ` · ${profile.accountType === 'veterinarian' ? t.auth.vetRole : t.auth.farmerRole}` : ''}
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
