/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import {
  User as FirebaseUser,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { WifiOff } from 'lucide-react';
import {
  AccountType,
  AppScreen,
  BatchQueueItem,
  ConsultationMessage,
  DiseaseId,
  DiseaseInfo,
  LanguageCode,
  ScanRecord,
  SeverityLevel,
  UserProfile,
  VetConsultation,
} from './types/poultry';
import { DISEASE_MAP } from './data/diseases';
import { TRANSLATIONS } from './data/i18n';
import { auth, googleProvider, isOfflineFirestoreError } from './firebase';
import {
  clearAllScans,
  deleteScanRecords,
  getAllScans,
  loadSavedLanguage,
  saveLanguage,
  saveScanRecord,
} from './utils/storage';
import {
  analyzeFecalImageLocally,
  createCompactThumbnail,
  fileToDataUrl,
} from './utils/fecalAnalyzer';
import {
  createConsultation,
  deleteCloudScans,
  fetchUserProfile,
  joinConsultationAsVet,
  resolveConsultation,
  saveUserRegistration,
  sendConsultationMessage,
  subscribeCloudScans,
  subscribeConsultationMessages,
  subscribeConsultations,
  syncScanToCloud,
} from './services/firebaseSync';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { TopBar, BottomNav } from './components/NavigationChrome';
import { DashboardView } from './components/DashboardView';
import { CaptureView } from './components/CaptureView';
import { AnalysisResultView } from './components/AnalysisResultView';
import { HistoryView } from './components/HistoryView';
import { LibraryView, DiseaseDetailView } from './components/LibraryView';
import { BiosecurityView } from './components/BiosecurityView';
import { RiskAssessmentView } from './components/RiskAssessmentView';
import { SettingsView, AboutDisclaimerView } from './components/SettingsView';
import { ApkInspectorView } from './components/ApkInspectorView';
import { ConsultationsView } from './components/ConsultationsView';

export default function App() {
  const isOnline = useOnlineStatus();
  const [language, setLanguage] = useState<LanguageCode>(() => loadSavedLanguage());
  const [screen, setScreen] = useState<AppScreen>('dashboard');
  const [historyStack, setHistoryStack] = useState<AppScreen[]>([]);
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [activeScan, setActiveScan] = useState<ScanRecord | null>(null);
  const [activeDisease, setActiveDisease] = useState<DiseaseInfo | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Auth & Registration state
  const [authUser, setAuthUser] = useState<FirebaseUser | null>(null);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  // Tele-Vet state
  const [consultations, setConsultations] = useState<VetConsultation[]>([]);
  const [activeConsultationId, setActiveConsultationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ConsultationMessage[]>([]);
  const [preselectedConsultScan, setPreselectedConsultScan] = useState<ScanRecord | null>(null);

  const localScansRef = useRef<ScanRecord[]>([]);
  localScansRef.current = scans;

  const t = TRANSLATIONS[language];

  // Propagate async Firestore listener errors into ErrorBoundary
  if (fatalError) {
    throw fatalError;
  }

  // Load local offline scans on boot
  useEffect(() => {
    getAllScans().then(setScans).catch(() => setScans([]));
  }, []);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      const verified = Boolean(user?.emailVerified);
      setAuthUser(user);
      setIsEmailVerified(verified);
      setAuthError(null);
      if (user && verified) {
        try {
          const loaded = await fetchUserProfile(user.uid);
          setProfile(loaded);
        } catch (err) {
          if (!isOfflineFirestoreError(err)) {
            setFatalError(err as Error);
          }
        }
      } else {
        setProfile(null);
        setConsultations([]);
        setActiveConsultationId(null);
        setMessages([]);
      }
    });
    return () => unsub();
  }, []);

  // Subscribe to cloud scans & reconcile local scans when signed in & verified
  useEffect(() => {
    if (!authUser || !isEmailVerified) return;

    const uid = authUser.uid;
    const unsubScans = subscribeCloudScans(
      uid,
      async (cloudScans) => {
        const cloudMap = new Map(cloudScans.map((c) => [c.id, c]));
        const localCurrent = await getAllScans();
        const mergedMap = new Map<string, ScanRecord>();

        for (const item of localCurrent) {
          const matchedCloud = cloudMap.get(item.id);
          if (matchedCloud) {
            const updated: ScanRecord = {
              ...item,
              imageDataUrl: item.imageDataUrl || matchedCloud.imageDataUrl,
              thumbnailDataUrl: item.thumbnailDataUrl || matchedCloud.thumbnailDataUrl,
              syncStatus: 'synced',
            };
            mergedMap.set(item.id, updated);
          } else {
            mergedMap.set(item.id, item);
          }
        }

        for (const c of cloudScans) {
          if (!mergedMap.has(c.id)) {
            mergedMap.set(c.id, c);
            await saveScanRecord(c);
          }
        }

        const mergedList = Array.from(mergedMap.values()).sort(
          (a, b) => b.timestamp - a.timestamp
        );
        setScans(mergedList);
      },
      (err) => {
        if (!isOfflineFirestoreError(err)) {
          setFatalError(err);
        }
      }
    );

    const unsubConsults = subscribeConsultations(
      uid,
      (items) => setConsultations(items),
      (err) => {
        if (!isOfflineFirestoreError(err)) {
          setFatalError(err);
        }
      }
    );

    return () => {
      unsubScans();
      unsubConsults();
    };
  }, [authUser?.uid, isEmailVerified]);

  // Subscribe to messages for active consultation
  const activeConsultation =
    consultations.find((c) => c.id === activeConsultationId) || null;

  useEffect(() => {
    if (!authUser || !isEmailVerified || !activeConsultation) {
      setMessages([]);
      return;
    }
    const isParticipant =
      activeConsultation.farmerId === authUser.uid ||
      activeConsultation.vetId === authUser.uid;
    if (!isParticipant) {
      setMessages([]);
      return;
    }

    const unsub = subscribeConsultationMessages(
      activeConsultation,
      authUser.uid,
      setMessages,
      (err) => {
        if (!isOfflineFirestoreError(err)) {
          setFatalError(err);
        }
      }
    );
    return () => unsub();
  }, [authUser?.uid, isEmailVerified, activeConsultation?.id, activeConsultation?.vetId]);

  const navigateTo = (next: AppScreen) => {
    if (next === screen) return;
    if (
      next === 'dashboard' ||
      next === 'capture' ||
      next === 'history' ||
      next === 'consultations' ||
      next === 'library' ||
      next === 'settings'
    ) {
      setHistoryStack([]);
      if (next === 'consultations') {
        setActiveConsultationId(null);
      }
    } else {
      setHistoryStack((prev) => [...prev, screen]);
    }
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleBack = () => {
    if (screen === 'consultation_chat') {
      setActiveConsultationId(null);
      setScreen('consultations');
      return;
    }
    if (historyStack.length > 0) {
      const prev = historyStack[historyStack.length - 1];
      setHistoryStack((s) => s.slice(0, -1));
      setScreen(prev);
      return;
    }
    if (screen === 'scan_detail') setScreen('history');
    else if (screen === 'disease_detail') setScreen('library');
    else if (screen === 'about') setScreen('settings');
    else setScreen('dashboard');
  };

  const backStateRef = useRef({ screen, handleBack });
  backStateRef.current = { screen, handleBack };

  useEffect(() => {
    const win = window as Window & { __poultryHandleBack?: () => boolean };
    win.__poultryHandleBack = () => {
      if (backStateRef.current.screen === 'dashboard') {
        return false;
      }
      backStateRef.current.handleBack();
      return true;
    };
    return () => {
      delete win.__poultryHandleBack;
    };
  }, []);

  const mapAuthError = (err: unknown): string => {
    const code = (err as { code?: string })?.code || '';
    switch (code) {
      case 'auth/operation-not-allowed':
        return t.auth.emailProviderDisabledNote;
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
      case 'auth/invalid-email':
        return t.auth.invalidCredentialNote;
      case 'auth/email-already-in-use':
        return t.auth.emailInUseNote;
      case 'auth/weak-password':
        return t.auth.weakPasswordNote;
      case 'auth/too-many-requests':
        return t.auth.tooManyRequestsNote;
      case 'auth/network-request-failed':
        return t.auth.networkErrorNote;
      case 'auth/unauthorized-domain':
        return t.auth.unauthorizedDomainNote;
      default:
        return code ? `${t.auth.authErrorNote} (${code})` : t.auth.authErrorNote;
    }
  };

  const handleSignIn = async () => {
    setAuthError(null);
    setAuthNotice(null);
    if (Capacitor.isNativePlatform()) {
      setAuthError(t.auth.nativeGoogleUnavailableNote);
      return;
    }
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(mapAuthError(err));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleEmailSignIn = async (email: string, password: string) => {
    setAuthLoading(true);
    setAuthError(null);
    setAuthNotice(null);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      if (!cred.user.emailVerified) {
        setAuthNotice(t.auth.verifySentNotice);
      }
    } catch (err) {
      setAuthError(mapAuthError(err));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleEmailSignUp = async (email: string, password: string) => {
    setAuthLoading(true);
    setAuthError(null);
    setAuthNotice(null);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await sendEmailVerification(cred.user);
      setAuthNotice(t.auth.verifySentNotice);
    } catch (err) {
      setAuthError(mapAuthError(err));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSendPasswordReset = async (email: string) => {
    setAuthLoading(true);
    setAuthError(null);
    setAuthNotice(null);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setAuthNotice(t.auth.resetSentNotice);
    } catch (err) {
      setAuthError(mapAuthError(err));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!auth.currentUser) return;
    setAuthLoading(true);
    setAuthError(null);
    setAuthNotice(null);
    try {
      await sendEmailVerification(auth.currentUser);
      setAuthNotice(t.auth.verifySentNotice);
    } catch (err) {
      setAuthError(mapAuthError(err));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRefreshVerification = async () => {
    if (!auth.currentUser) return;
    setAuthLoading(true);
    setAuthError(null);
    setAuthNotice(null);
    try {
      await auth.currentUser.reload();
      await auth.currentUser.getIdToken(true);
      const verified = Boolean(auth.currentUser.emailVerified);
      setIsEmailVerified(verified);
      setAuthUser(auth.currentUser);
      if (verified) {
        const loaded = await fetchUserProfile(auth.currentUser.uid);
        setProfile(loaded);
      } else {
        setAuthError(t.auth.verifyStillPending);
      }
    } catch (err) {
      if (!isOfflineFirestoreError(err)) {
        setAuthError(mapAuthError(err));
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    setAuthError(null);
    setAuthNotice(null);
    await signOut(auth);
  };

  const handleSaveProfile = async (input: {
    displayName: string;
    farmName: string;
    accountType: AccountType;
    specialty: string;
  }) => {
    if (!authUser || !isEmailVerified) return;
    const saved = await saveUserRegistration(
      authUser.uid,
      authUser.email || '',
      input,
      profile === null
    );
    setProfile(saved);
  };

  const handleSyncNow = async () => {
    if (!authUser || !isEmailVerified || !isOnline || isSyncing) return;
    setIsSyncing(true);
    try {
      const pending = localScansRef.current.filter((s) => s.syncStatus !== 'synced');
      for (const rec of pending) {
        await syncScanToCloud(authUser.uid, rec);
        const syncedRec: ScanRecord = { ...rec, syncStatus: 'synced' };
        await saveScanRecord(syncedRec);
      }
      if (pending.length > 0) {
        const refreshed = await getAllScans();
        setScans(refreshed);
      }
    } finally {
      setIsSyncing(false);
    }
  };

  const persistNewRecord = async (imageDataUrl: string): Promise<ScanRecord> => {
    const outcome = await analyzeFecalImageLocally(imageDataUrl);
    const thumbnailDataUrl = await createCompactThumbnail(imageDataUrl, 320);

    let newRecord: ScanRecord = {
      id: `scan_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
      imageDataUrl: thumbnailDataUrl,
      thumbnailDataUrl,
      isInconclusive: outcome.isInconclusive,
      inconclusiveReason: outcome.inconclusiveReason,
      diseaseId: outcome.diseaseId,
      confidence: outcome.confidence,
      severity: outcome.severity,
      metrics: outcome.metrics,
      syncStatus: 'local',
    };

    await saveScanRecord(newRecord);

    if (authUser && isEmailVerified && isOnline) {
      try {
        await syncScanToCloud(authUser.uid, newRecord);
        newRecord = { ...newRecord, syncStatus: 'synced' };
        await saveScanRecord(newRecord);
      } catch {
        // Keep local record if transient network failure occurs
      }
    }

    setScans((prev) => [newRecord, ...prev]);
    return newRecord;
  };

  const handleAnalyzeImage = async (imageDataUrl: string) => {
    setIsAnalyzing(true);
    try {
      const newRecord = await persistNewRecord(imageDataUrl);
      setActiveScan(newRecord);
      setHistoryStack(['dashboard']);
      setScreen('result');
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleBatchAnalyzeFiles = async (
    items: { id: string; fileName: string; file?: File; dataUrl?: string }[],
    onProgress: (id: string, patch: Partial<BatchQueueItem>) => void
  ) => {
    const CONCURRENCY = 3;
    let cursor = 0;

    const worker = async () => {
      while (cursor < items.length) {
        const current = items[cursor++];
        onProgress(current.id, { status: 'analyzing' });
        try {
          const src = current.dataUrl
            ? current.dataUrl
            : current.file
              ? await fileToDataUrl(current.file)
              : '';
          if (!src) throw new Error('Missing image data');
          onProgress(current.id, { previewUrl: src });
          const record = await persistNewRecord(src);
          onProgress(current.id, { status: 'done', record });
        } catch {
          onProgress(current.id, {
            status: 'error',
            errorMessage: t.capture.corruptErrorTitle,
          });
        }
      }
    };

    await Promise.all(
      Array.from({ length: Math.min(CONCURRENCY, items.length) }, () => worker())
    );
  };

  const handleOpenScan = (record: ScanRecord) => {
    setActiveScan(record);
    navigateTo('scan_detail');
  };

  const handleDeleteScans = async (ids: string[]) => {
    await deleteScanRecords(ids);
    if (authUser && isEmailVerified && isOnline) {
      await deleteCloudScans(authUser.uid, ids);
    }
    const idSet = new Set(ids);
    setScans((prev) => prev.filter((s) => !idSet.has(s.id)));
    if (activeScan && idSet.has(activeScan.id)) {
      setActiveScan(null);
      setScreen('history');
    }
  };

  const handleClearAllHistory = async () => {
    const allIds = scans.map((s) => s.id);
    await clearAllScans();
    if (authUser && isEmailVerified && isOnline && allIds.length > 0) {
      await deleteCloudScans(authUser.uid, allIds);
    }
    setScans([]);
    setActiveScan(null);
  };

  const handleChangeLanguage = (lang: LanguageCode) => {
    setLanguage(lang);
    saveLanguage(lang);
  };

  const handleOpenLibrary = (diseaseId?: DiseaseId) => {
    if (diseaseId && DISEASE_MAP[diseaseId]) {
      setActiveDisease(DISEASE_MAP[diseaseId]);
      navigateTo('disease_detail');
    } else {
      navigateTo('library');
    }
  };

  const handleConsultVet = (record: ScanRecord) => {
    setPreselectedConsultScan(record);
    navigateTo('consultations');
  };

  const canGoBack =
    screen === 'result' ||
    screen === 'scan_detail' ||
    screen === 'disease_detail' ||
    screen === 'biosecurity' ||
    screen === 'risk_assessment' ||
    screen === 'consultation_chat' ||
    screen === 'apk_preview' ||
    screen === 'about';

  const getMobilePageTitle = () => {
    switch (screen) {
      case 'result':
        return t.result.title;
      case 'scan_detail':
        return t.result.detailTitle;
      case 'disease_detail':
        return activeDisease ? t.diseaseNames[activeDisease.id] : t.library.title;
      case 'biosecurity':
        return t.biosecurity.title;
      case 'risk_assessment':
        return t.risk.title;
      case 'consultation_chat':
        return activeConsultation?.subject || t.consults.title;
      case 'apk_preview':
        return t.apk.title;
      case 'about':
        return t.about.title;
      default:
        return undefined;
    }
  };

  const syncedCount = scans.filter((s) => s.syncStatus === 'synced').length;

  return (
    <div className="min-h-screen bg-[#F7F8F6] text-[#14201A] flex flex-col">
      <TopBar
        screen={screen}
        canGoBack={canGoBack}
        pageTitle={getMobilePageTitle()}
        onNavigate={navigateTo}
        onBack={handleBack}
        t={t}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 md:px-6 pt-5 pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] md:pb-12">
        {!isOnline && (
          <div className="mb-4 rounded-xl border border-[#D4DBD5] bg-white px-4 py-2.5 flex items-center gap-2 text-xs font-medium text-[#35443C]">
            <WifiOff className="w-4 h-4 text-[#1B6B4A] shrink-0" />
            <span>{t.offlineModeNote}</span>
          </div>
        )}

        {screen === 'dashboard' && (
          <DashboardView
            scans={scans}
            profile={profile}
            isSignedIn={Boolean(authUser && isEmailVerified)}
            isSyncing={isSyncing}
            t={t}
            onNavigate={navigateTo}
            onOpenScan={handleOpenScan}
            onSyncNow={handleSyncNow}
          />
        )}

        {screen === 'capture' && (
          <CaptureView
            t={t}
            isAnalyzing={isAnalyzing}
            onAnalyzeImage={handleAnalyzeImage}
            onBatchAnalyzeFiles={handleBatchAnalyzeFiles}
            onOpenScan={handleOpenScan}
          />
        )}

        {(screen === 'result' || screen === 'scan_detail') && activeScan && (
          <AnalysisResultView
            record={activeScan}
            isDetailView={screen === 'scan_detail'}
            t={t}
            onDone={() => navigateTo('dashboard')}
            onOpenLibrary={handleOpenLibrary}
            onConsultVet={handleConsultVet}
            onDeleteRecord={
              screen === 'scan_detail'
                ? async (id) => {
                    await handleDeleteScans([id]);
                  }
                : undefined
            }
          />
        )}

        {(screen === 'consultations' || screen === 'consultation_chat') && (
          <ConsultationsView
            authUser={authUser}
            isEmailVerified={isEmailVerified}
            profile={profile}
            isSignedIn={Boolean(authUser && isEmailVerified)}
            isOnline={isOnline}
            authLoading={authLoading}
            authError={authError}
            authNotice={authNotice}
            consultations={consultations}
            scans={scans}
            preselectedScan={preselectedConsultScan}
            activeConsultation={
              screen === 'consultation_chat' ? activeConsultation : null
            }
            messages={messages}
            t={t}
            onSignIn={handleSignIn}
            onEmailSignIn={handleEmailSignIn}
            onEmailSignUp={handleEmailSignUp}
            onSendPasswordReset={handleSendPasswordReset}
            onResendVerification={handleResendVerification}
            onRefreshVerification={handleRefreshVerification}
            onSignOut={handleSignOut}
            onSaveProfile={handleSaveProfile}
            onGoToRegistration={() => navigateTo('settings')}
            onCreateConsultation={async (payload: {
              subject: string;
              notes: string;
              diseaseId: DiseaseId;
              severity: SeverityLevel;
              confidence: number;
              thumbnailDataUrl: string;
            }) => {
              if (!profile) return;
              const newId = await createConsultation(profile, payload);
              setPreselectedConsultScan(null);
              setActiveConsultationId(newId);
              navigateTo('consultation_chat');
            }}
            onSelectConsultation={(c) => {
              setPreselectedConsultScan(null);
              setActiveConsultationId(c.id);
              navigateTo('consultation_chat');
            }}
            onAcceptConsultation={async (id) => {
              if (!profile) return;
              await joinConsultationAsVet(id, profile);
            }}
            onResolveConsultation={async (id) => {
              await resolveConsultation(id);
            }}
            onSendMessage={async (consultation, text) => {
              if (!profile) return;
              await sendConsultationMessage(consultation, profile, text);
            }}
          />
        )}

        {screen === 'history' && (
          <HistoryView
            scans={scans}
            t={t}
            onOpenScan={handleOpenScan}
            onDeleteScans={handleDeleteScans}
          />
        )}

        {screen === 'library' && (
          <LibraryView
            t={t}
            onSelectDisease={(disease) => {
              setActiveDisease(disease);
              navigateTo('disease_detail');
            }}
          />
        )}

        {screen === 'disease_detail' && activeDisease && (
          <DiseaseDetailView disease={activeDisease} t={t} />
        )}

        {screen === 'biosecurity' && (
          <BiosecurityView t={t} language={language} />
        )}

        {screen === 'risk_assessment' && (
          <RiskAssessmentView t={t} language={language} onNavigate={navigateTo} />
        )}

        {screen === 'settings' && (
          <SettingsView
            language={language}
            scanCount={scans.length}
            syncedCount={syncedCount}
            authUser={authUser}
            isEmailVerified={isEmailVerified}
            profile={profile}
            authLoading={authLoading}
            authError={authError}
            authNotice={authNotice}
            isSyncing={isSyncing}
            t={t}
            onChangeLanguage={handleChangeLanguage}
            onClearAllHistory={handleClearAllHistory}
            onOpenAbout={() => navigateTo('about')}
            onOpenApkPreview={() => navigateTo('apk_preview')}
            onSignIn={handleSignIn}
            onEmailSignIn={handleEmailSignIn}
            onEmailSignUp={handleEmailSignUp}
            onSendPasswordReset={handleSendPasswordReset}
            onResendVerification={handleResendVerification}
            onRefreshVerification={handleRefreshVerification}
            onSignOut={handleSignOut}
            onSaveProfile={handleSaveProfile}
            onSyncNow={handleSyncNow}
          />
        )}

        {screen === 'apk_preview' && <ApkInspectorView t={t} />}

        {screen === 'about' && <AboutDisclaimerView t={t} />}
      </main>

      <BottomNav screen={screen} onNavigate={navigateTo} t={t} />
    </div>
  );
}
