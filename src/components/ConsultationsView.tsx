import React, { useEffect, useRef, useState } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import {
  MessageSquare,
  Plus,
  Send,
  CheckCircle2,
  Clock,
  ChevronRight,
  UserPlus,
  WifiOff,
  Stethoscope,
} from 'lucide-react';
import {
  AccountType,
  ConsultationMessage,
  DiseaseId,
  ScanRecord,
  SeverityLevel,
  UserProfile,
  VetConsultation,
} from '../types/poultry';
import { TranslationBundle } from '../data/i18n';
import { SeverityIndicator } from './SeverityBadge';
import { AccountPanel } from './AccountModal';

interface ConsultationsViewProps {
  authUser: FirebaseUser | null;
  isEmailVerified: boolean;
  profile: UserProfile | null;
  isSignedIn: boolean;
  isOnline: boolean;
  authLoading: boolean;
  authError: string | null;
  authNotice: string | null;
  consultations: VetConsultation[];
  scans: ScanRecord[];
  preselectedScan: ScanRecord | null;
  activeConsultation: VetConsultation | null;
  messages: ConsultationMessage[];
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
  onGoToRegistration: () => void;
  onCreateConsultation: (payload: {
    subject: string;
    notes: string;
    diseaseId: DiseaseId;
    severity: SeverityLevel;
    confidence: number;
    thumbnailDataUrl: string;
  }) => Promise<void>;
  onSelectConsultation: (c: VetConsultation) => void;
  onAcceptConsultation: (id: string) => Promise<void>;
  onResolveConsultation: (id: string) => Promise<void>;
  onSendMessage: (consultation: VetConsultation, text: string) => Promise<void>;
}

export const ConsultationsView: React.FC<ConsultationsViewProps> = ({
  authUser,
  isEmailVerified,
  profile,
  isSignedIn,
  isOnline,
  authLoading,
  authError,
  authNotice,
  consultations,
  scans,
  preselectedScan,
  activeConsultation,
  messages,
  t,
  onSignIn,
  onEmailSignIn,
  onEmailSignUp,
  onSendPasswordReset,
  onResendVerification,
  onRefreshVerification,
  onSignOut,
  onSaveProfile,
  onGoToRegistration,
  onCreateConsultation,
  onSelectConsultation,
  onAcceptConsultation,
  onResolveConsultation,
  onSendMessage,
}) => {
  const [tab, setTab] = useState<'my' | 'open'>(
    profile?.accountType === 'veterinarian' ? 'open' : 'my'
  );
  const [showNewForm, setShowNewForm] = useState(Boolean(preselectedScan));
  const [selectedScanId, setSelectedScanId] = useState<string>(preselectedScan?.id || '');
  const [subject, setSubject] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [draftText, setDraftText] = useState('');
  const [sending, setSending] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (preselectedScan) {
      setSelectedScanId(preselectedScan.id);
      setSubject(
        `${t.diseaseNames[preselectedScan.diseaseId]} (${preselectedScan.confidence}%)`
      );
      setShowNewForm(true);
    }
  }, [preselectedScan, t.diseaseNames]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, activeConsultation?.id]);

  if (!isSignedIn) {
    return (
      <div className="max-w-xl mx-auto space-y-4">
        <div className="bg-white rounded-2xl border border-[#E2E6E0] p-6 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#E8F2EC] text-[#1B6B4A] flex items-center justify-center mx-auto">
            <Stethoscope className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-[#14201A]">{t.consults.signInRequiredTitle}</h1>
          <p className="text-sm text-[#5A6860] leading-relaxed">{t.consults.signInRequiredBody}</p>
        </div>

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
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-xl mx-auto bg-white rounded-2xl border border-[#E2E6E0] p-8 text-center space-y-4">
        <h1 className="text-lg font-bold text-[#14201A]">{t.auth.completeRegistration}</h1>
        <p className="text-sm text-[#5A6860]">{t.auth.subtitle}</p>
        <button
          type="button"
          onClick={onGoToRegistration}
          className="min-h-[48px] px-6 py-3 rounded-xl bg-[#1B6B4A] text-white text-sm font-semibold hover:bg-[#15573B] cursor-pointer"
        >
          {t.auth.completeRegistration}
        </button>
      </div>
    );
  }

  // Live Chat Room View
  if (activeConsultation) {
    const isFarmer = activeConsultation.farmerId === profile.uid;
    const isVet = activeConsultation.vetId === profile.uid;
    const canAccept =
      activeConsultation.status === 'open' && !isFarmer && isOnline;
    const canSend = activeConsultation.status === 'active' && (isFarmer || isVet) && isOnline;
    const canResolve =
      activeConsultation.status !== 'resolved' && (isFarmer || isVet) && isOnline;

    const handleSend = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!draftText.trim() || !canSend || sending) return;
      const text = draftText.trim();
      setDraftText('');
      setSending(true);
      try {
        await onSendMessage(activeConsultation, text);
      } finally {
        setSending(false);
      }
    };

    const statusText =
      activeConsultation.status === 'open'
        ? t.consults.statusOpen
        : activeConsultation.status === 'active'
          ? t.consults.statusActive
          : t.consults.statusResolved;

    return (
      <div className="max-w-4xl mx-auto space-y-4">
        {!isOnline && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 flex items-center gap-2 text-xs text-amber-900">
            <WifiOff className="w-4 h-4 shrink-0" />
            <span>{t.consults.offlineBlockedNote}</span>
          </div>
        )}

        {/* Case Header */}
        <div className="bg-white rounded-2xl border border-[#E2E6E0] p-5 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3.5 min-w-0">
              {activeConsultation.thumbnailDataUrl && (
                <img
                  src={activeConsultation.thumbnailDataUrl}
                  alt={activeConsultation.subject}
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-xl object-cover border border-[#E2E6E0] shrink-0"
                />
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A6860]">
                  <span className="font-semibold text-[#1B6B4A]">{statusText}</span>
                  <span aria-hidden="true">·</span>
                  <SeverityIndicator
                    severity={activeConsultation.severity}
                    label={t.severities[activeConsultation.severity]}
                  />
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{activeConsultation.confidence}%</span>
                </div>
                <h1 className="mt-1 text-lg font-bold text-[#14201A]">
                  {activeConsultation.subject}
                </h1>
                <p className="mt-0.5 text-xs text-[#5A6860]">
                  {t.consults.farmerTag}: {activeConsultation.farmerName} ·{' '}
                  {t.consults.vetTag}:{' '}
                  {activeConsultation.vetName || t.consults.unassignedVet}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {canAccept && (
                <button
                  type="button"
                  onClick={() => onAcceptConsultation(activeConsultation.id)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1B6B4A] text-white text-xs font-semibold hover:bg-[#15573B] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{t.consults.acceptCaseBtn}</span>
                </button>
              )}

              {canResolve && (
                <button
                  type="button"
                  onClick={() => onResolveConsultation(activeConsultation.id)}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D4DBD5] bg-white text-xs font-semibold text-[#14201A] hover:bg-[#F7F8F6] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  <span>{t.consults.resolveCaseBtn}</span>
                </button>
              )}
            </div>
          </div>

          {activeConsultation.notes && (
            <div className="pt-3 border-t border-[#ECEFE9] text-sm text-[#35443C] leading-relaxed">
              {activeConsultation.notes}
            </div>
          )}
        </div>

        {/* Status Banners */}
        {activeConsultation.status === 'open' && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
            <Clock className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{t.consults.waitingVetBanner}</span>
          </div>
        )}

        {activeConsultation.status === 'resolved' && (
          <div className="rounded-xl border border-[#D4DBD5] bg-white p-3.5 flex items-start gap-2.5 text-xs text-[#4A5951]">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <span>{t.consults.resolvedBanner}</span>
          </div>
        )}

        {/* Messages Feed */}
        <div className="bg-white rounded-2xl border border-[#E2E6E0] flex flex-col h-[420px]">
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[#7A8780] text-center px-6">
                {activeConsultation.status === 'open'
                  ? t.consults.waitingVetBanner
                  : t.consults.sendPlaceholder}
              </div>
            ) : (
              messages.map((msg) => {
                const isMine = msg.senderId === profile.uid;
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                  >
                    <div className="text-[11px] text-[#5A6860] mb-1 px-1">
                      {msg.senderName} ·{' '}
                      {msg.senderRole === 'veterinarian'
                        ? t.consults.vetTag
                        : t.consults.farmerTag}
                    </div>
                    <div
                      className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                        isMine
                          ? 'bg-[#1B6B4A] text-white'
                          : 'bg-[#F0F3F0] text-[#14201A]'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={chatBottomRef} />
          </div>

          <form
            onSubmit={handleSend}
            className="p-3 border-t border-[#ECEFE9] flex items-center gap-2"
          >
            <input
              type="text"
              disabled={!canSend || sending}
              maxLength={1500}
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              placeholder={t.consults.sendPlaceholder}
              className="flex-1 min-h-[44px] px-4 py-2 rounded-xl border border-[#D4DBD5] bg-[#F7F8F6] text-sm text-[#14201A] focus:outline-none focus:border-[#1B6B4A] disabled:opacity-55"
            />
            <button
              type="submit"
              disabled={!canSend || !draftText.trim() || sending}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1B6B4A] text-white text-xs font-semibold hover:bg-[#15573B] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45"
            >
              <Send className="w-4 h-4" />
              <span>{t.consults.sendBtn}</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Consultation Directory & New Case Form
  const myCases = consultations.filter(
    (c) => c.farmerId === profile.uid || c.vetId === profile.uid
  );
  const openQueue = consultations.filter(
    (c) => c.status === 'open' && c.farmerId !== profile.uid
  );

  const visibleList = tab === 'my' ? myCases : openQueue;

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || submitting) return;
    const attached = scans.find((s) => s.id === selectedScanId);
    setSubmitting(true);
    try {
      await onCreateConsultation({
        subject: subject.trim(),
        notes: notes.trim(),
        diseaseId: attached ? attached.diseaseId : 'normal',
        severity: attached ? attached.severity : 'Normal',
        confidence: attached ? attached.confidence : 0,
        thumbnailDataUrl: attached ? attached.thumbnailDataUrl : '',
      });
      setSubject('');
      setNotes('');
      setSelectedScanId('');
      setShowNewForm(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-[#14201A]">{t.consults.title}</h1>
          <p className="mt-0.5 text-sm text-[#5A6860]">{t.consults.subtitle}</p>
        </div>

        <button
          type="button"
          disabled={!isOnline}
          onClick={() => setShowNewForm((v) => !v)}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1B6B4A] text-white text-xs font-semibold hover:bg-[#15573B] inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <Plus className="w-4 h-4" />
          <span>{t.consults.newConsultBtn}</span>
        </button>
      </div>

      {!isOnline && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 flex items-center gap-2 text-xs text-amber-900">
          <WifiOff className="w-4 h-4 shrink-0" />
          <span>{t.consults.offlineBlockedNote}</span>
        </div>
      )}

      {/* New Consultation Form */}
      {showNewForm && (
        <form
          onSubmit={handleCreateSubmit}
          className="bg-white rounded-2xl border border-[#E2E6E0] p-5 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#14201A] mb-1">
                {t.consults.subjectLabel}
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={140}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder={t.consults.subjectPlaceholder}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D4DBD5] bg-[#F7F8F6] text-sm text-[#14201A] focus:outline-none focus:border-[#1B6B4A]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14201A] mb-1">
                {t.consults.attachScanLabel}
              </label>
              <select
                value={selectedScanId}
                onChange={(e) => setSelectedScanId(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D4DBD5] bg-[#F7F8F6] text-xs font-medium text-[#14201A] focus:outline-none focus:border-[#1B6B4A]"
              >
                <option value="">{t.consults.noScanOption}</option>
                {scans.slice(0, 20).map((s) => (
                  <option key={s.id} value={s.id}>
                    {t.diseaseNames[s.diseaseId]} · {s.confidence}% ·{' '}
                    {new Date(s.timestamp).toLocaleDateString()}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14201A] mb-1">
              {t.consults.notesLabel}
            </label>
            <textarea
              rows={3}
              maxLength={1000}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.consults.notesPlaceholder}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD5] bg-[#F7F8F6] text-sm text-[#14201A] focus:outline-none focus:border-[#1B6B4A]"
            />
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[#D4DBD5] bg-white text-xs font-semibold text-[#14201A] cursor-pointer"
            >
              {t.history.cancel}
            </button>
            <button
              type="submit"
              disabled={!isOnline || submitting || !subject.trim()}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#1B6B4A] text-white text-xs font-semibold hover:bg-[#15573B] cursor-pointer disabled:opacity-55"
            >
              {t.consults.submitConsultBtn}
            </button>
          </div>
        </form>
      )}

      {/* Tabs: My Consultations | Open Farmer Queue */}
      <div className="inline-flex items-center gap-1 p-1 bg-[#ECEFE9] rounded-xl">
        <button
          type="button"
          onClick={() => setTab('my')}
          className={`min-h-[38px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            tab === 'my' ? 'bg-white text-[#14201A] shadow-xs' : 'text-[#4A5951]'
          }`}
        >
          {t.consults.myCasesTab} ({myCases.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('open')}
          className={`min-h-[38px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            tab === 'open' ? 'bg-white text-[#14201A] shadow-xs' : 'text-[#4A5951]'
          }`}
        >
          {t.consults.openQueueTab} ({openQueue.length})
        </button>
      </div>

      {/* Consultation List */}
      <div className="bg-white rounded-2xl border border-[#E2E6E0] overflow-hidden">
        {visibleList.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#5A6860]">
            {tab === 'my' ? t.consults.emptyMyCases : t.consults.emptyOpenQueue}
          </div>
        ) : (
          <div className="divide-y divide-[#ECEFE9]">
            {visibleList.map((item) => {
              const statusLabel =
                item.status === 'open'
                  ? t.consults.statusOpen
                  : item.status === 'active'
                    ? t.consults.statusActive
                    : t.consults.statusResolved;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectConsultation(item)}
                  className="w-full px-5 py-4 min-h-[72px] flex items-center gap-4 text-left hover:bg-[#F7F8F6] transition-colors cursor-pointer"
                >
                  {item.thumbnailDataUrl ? (
                    <img
                      src={item.thumbnailDataUrl}
                      alt={item.subject}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-xl object-cover border border-[#E2E6E0] shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-[#E8F2EC] text-[#1B6B4A] flex items-center justify-center shrink-0">
                      <MessageSquare className="w-5 h-5" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold text-[#14201A] truncate">{item.subject}</div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5A6860]">
                      <span className="font-semibold text-[#1B6B4A]">{statusLabel}</span>
                      <span aria-hidden="true">·</span>
                      <SeverityIndicator
                        severity={item.severity}
                        label={t.severities[item.severity]}
                      />
                      <span aria-hidden="true">·</span>
                      <span>
                        {item.farmerName}
                        {item.vetName ? ` → Dr. ${item.vetName}` : ''}
                      </span>
                    </div>
                  </div>

                  <ChevronRight className="w-4 h-4 text-[#8C9891] shrink-0" />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
