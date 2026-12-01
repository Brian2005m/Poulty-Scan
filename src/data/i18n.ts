import { LanguageCode, SeverityLevel, DiseaseId, InconclusiveReason } from '../types/poultry';

export interface TranslationBundle {
  appTitle: string;
  appShortTitle: string;
  offlineReady: string;
  offlineModeNote: string;
  nav: {
    home: string;
    scan: string;
    history: string;
    consults: string;
    library: string;
    settings: string;
  };
  auth: {
    title: string;
    subtitle: string;
    signInGoogle: string;
    signingIn: string;
    signOut: string;
    signedInAs: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    signInTab: string;
    createAccountTab: string;
    resetPasswordLink: string;
    backToSignIn: string;
    signInEmailBtn: string;
    createAccountBtn: string;
    sendResetBtn: string;
    resetSentNotice: string;
    orDivider: string;
    verifyTitle: string;
    verifyDesc: string;
    checkVerifiedBtn: string;
    resendVerifyBtn: string;
    verifySentNotice: string;
    verifyStillPending: string;
    nativeGoogleUnavailableNote: string;
    emailProviderDisabledNote: string;
    invalidCredentialNote: string;
    emailInUseNote: string;
    weakPasswordNote: string;
    tooManyRequestsNote: string;
    networkErrorNote: string;
    unauthorizedDomainNote: string;
    completeRegistration: string;
    editProfile: string;
    displayNameLabel: string;
    farmNameLabel: string;
    accountRoleLabel: string;
    farmerRole: string;
    vetRole: string;
    specialtyLabel: string;
    saveProfileBtn: string;
    savingProfile: string;
    signInPromptBanner: string;
    authErrorNote: string;
  };
  sync: {
    title: string;
    localOnlyNote: string;
    syncedLabel: string;
    localPendingLabel: string;
    syncNowBtn: string;
    syncingBtn: string;
    lastSyncedNote: string;
  };
  dashboard: {
    flockOverview: string;
    totalScans: string;
    healthyScans: string;
    abnormalScans: string;
    lastScan: string;
    neverScanned: string;
    quickScanTitle: string;
    quickScanDesc: string;
    startScanCta: string;
    browseLibraryCta: string;
    biosecurityCta: string;
    riskAssessmentCta: string;
    recentScans: string;
    viewAll: string;
    noScansTitle: string;
    noScansDesc: string;
  };
  capture: {
    title: string;
    subtitle: string;
    singleMode: string;
    batchMode: string;
    takePhoto: string;
    chooseGallery: string;
    trySample: string;
    sampleSubtitle: string;
    retake: string;
    chooseAnother: string;
    analyzeBtn: string;
    analyzing: string;
    confirmTitle: string;
    confirmTips: string;
    cameraActiveTip: string;
    captureShutter: string;
    switchCamera: string;
    permissionDeniedTitle: string;
    permissionDeniedBody: string;
    permissionRetry: string;
    permissionSettingsTip: string;
    corruptErrorTitle: string;
    corruptErrorBody: string;
    batchSelectBtn: string;
    batchSampleBtn: string;
    batchQueueTitle: string;
    batchRunBtn: string;
    batchRunning: string;
    batchClearBtn: string;
    batchSummaryTitle: string;
    batchProcessedLabel: string;
    batchAlertsLabel: string;
    batchErrorsLabel: string;
    batchEmptyHint: string;
  };
  result: {
    title: string;
    detailTitle: string;
    confidence: string;
    severity: string;
    inconclusiveTitle: string;
    inconclusiveDesc: string;
    inconclusiveTipsTitle: string;
    inconclusiveTips: string[];
    openLibraryBtn: string;
    visualMetricsTitle: string;
    urateLabel: string;
    bloodLabel: string;
    bileGreenLabel: string;
    yellowMucusLabel: string;
    moistureLabel: string;
    conditionDetails: string;
    fecalTraits: string;
    watchlistSymptoms: string;
    treatmentActions: string;
    preventionMeasures: string;
    quarantineAlert: string;
    disclaimerTitle: string;
    disclaimerText: string;
    saveDone: string;
    savedLocallyBadge: string;
    syncedCloudBadge: string;
    viewDiseaseGuide: string;
    consultVetBtn: string;
    deleteRecord: string;
  };
  consults: {
    title: string;
    subtitle: string;
    signInRequiredTitle: string;
    signInRequiredBody: string;
    myCasesTab: string;
    openQueueTab: string;
    newConsultBtn: string;
    emptyMyCases: string;
    emptyOpenQueue: string;
    statusOpen: string;
    statusActive: string;
    statusResolved: string;
    acceptCaseBtn: string;
    resolveCaseBtn: string;
    waitingVetBanner: string;
    resolvedBanner: string;
    subjectLabel: string;
    subjectPlaceholder: string;
    notesLabel: string;
    notesPlaceholder: string;
    attachScanLabel: string;
    noScanOption: string;
    submitConsultBtn: string;
    sendPlaceholder: string;
    sendBtn: string;
    farmerTag: string;
    vetTag: string;
    unassignedVet: string;
    offlineBlockedNote: string;
  };
  history: {
    title: string;
    subtitle: string;
    filterAll: string;
    filterHealthy: string;
    filterDiseased: string;
    filterInconclusive: string;
    severityFilterAll: string;
    selectMode: string;
    cancelSelect: string;
    deleteSelected: string;
    selectedCount: string;
    emptyTitle: string;
    emptyDesc: string;
    confirmDeleteSingle: string;
    confirmDeleteBatch: string;
    cancel: string;
    confirmDeleteBtn: string;
  };
  library: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allCategories: string;
    noMatches: string;
    causeLabel: string;
    transmissionLabel: string;
    fecalLabel: string;
    symptomsLabel: string;
    treatmentLabel: string;
    preventionLabel: string;
    visualSwatchLabel: string;
  };
  biosecurity: {
    sectionTag: string;
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    clearSearchBtn: string;
    allCategories: string;
    completedLabel: string;
    resetChecklistBtn: string;
    emptySearchTitle: string;
    emptySearchDesc: string;
    clearFiltersBtn: string;
  };
  risk: {
    sectionTag: string;
    title: string;
    subtitle: string;
    overallScoreLabel: string;
    levelLow: string;
    levelModerate: string;
    levelHigh: string;
    levelCritical: string;
    summaryLow: string;
    summaryModerate: string;
    summaryHigh: string;
    summaryCritical: string;
    breakdownTitle: string;
    breakdownSubtitle: string;
    factorHygiene: string;
    factorFarmSize: string;
    factorClimate: string;
    updateChecklistBtn: string;
    farmSizeTitle: string;
    farmSizeDesc: string;
    sizeSmall: string;
    sizeMedium: string;
    sizeLarge: string;
    sizeEnterprise: string;
    birdsUnit: string;
    exactBirdCountLabel: string;
    climateTitle: string;
    climateDesc: string;
    climateArid: string;
    climateAridDesc: string;
    climateTemperate: string;
    climateTemperateDesc: string;
    climateHumid: string;
    climateHumidDesc: string;
    climateRainy: string;
    climateRainyDesc: string;
    hygieneStatusTitle: string;
    hygieneStatusDesc: string;
    priorityActionsTitle: string;
    hygieneCoveredLabel: string;
    allPracticesMetTitle: string;
    allPracticesMetDesc: string;
  };
  settings: {
    title: string;
    subtitle: string;
    accountSection: string;
    languageSection: string;
    languageDesc: string;
    installSection: string;
    installDesc: string;
    installBtn: string;
    installedLabel: string;
    iosInstallHint: string;
    macInstallBtn: string;
    macInstallHint: string;
    dataSection: string;
    dataDesc: string;
    storedRecordsLabel: string;
    clearHistoryBtn: string;
    clearConfirmTitle: string;
    clearConfirmBody: string;
    clearConfirmAction: string;
    aboutSection: string;
    aboutBtn: string;
    apkPreviewBtn: string;
    apkPreviewDesc: string;
    versionLabel: string;
  };
  apk: {
    sectionTag: string;
    title: string;
    subtitle: string;
    chooseApkBtn: string;
    loadingBtn: string;
    specAndroidRange: string;
    specPackageId: string;
    specSigning: string;
    specAppleNoteLabel: string;
    specAppleNoteValue: string;
    emptyTitle: string;
    emptyDesc: string;
    filesCountLabel: string;
    uncompressedLabel: string;
    webAssetsLabel: string;
    dexLabel: string;
    sigFilesLabel: string;
    manifestCheckLabel: string;
    verifiedPresent: string;
    missingLabel: string;
    searchPlaceholder: string;
    catAll: string;
    catWeb: string;
    catManifest: string;
    catDex: string;
    catResources: string;
    catSignature: string;
    catNative: string;
    noEntriesMatch: string;
    selectFileHint: string;
    decompressing: string;
    previewError: string;
    invalidArchive: string;
    binaryStringsNote: string;
  };
  about: {
    title: string;
    engineTitle: string;
    engineBody: string;
    disclaimerTitle: string;
    disclaimerBody: string;
    scopeTitle: string;
    scopeBody: string;
  };
  severities: Record<SeverityLevel, string>;
  inconclusiveReasons: Record<InconclusiveReason, string>;
  diseaseNames: Record<DiseaseId, string>;
}

export const LANGUAGE_OPTIONS: { code: LanguageCode; label: string; native: string }[] = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'sw', label: 'Swahili', native: 'Kiswahili' },
];

export const TRANSLATIONS: Record<LanguageCode, TranslationBundle> = {
  en: {
    appTitle: 'Offline Poultry Disease Detector',
    appShortTitle: 'PoultryScan',
    offlineReady: 'On-Device Screening · Cloud Backup Ready',
    offlineModeNote: 'Offline Mode — Screening locally; cloud sync resumes when connected.',
    nav: {
      home: 'Home',
      scan: 'Scan',
      history: 'History',
      consults: 'Tele-Vet',
      library: 'Library',
      settings: 'Settings',
    },
    auth: {
      title: 'Account & Cloud Backup',
      subtitle: 'Sign in with your email (or Google on web) to sync scan logs across devices and chat live with poultry veterinarians.',
      signInGoogle: 'Sign in with Google',
      signingIn: 'Signing in...',
      signOut: 'Sign Out',
      signedInAs: 'Signed in as',
      emailLabel: 'Email Address',
      emailPlaceholder: 'farmer@example.com',
      passwordLabel: 'Password',
      passwordPlaceholder: 'At least 6 characters',
      signInTab: 'Sign In',
      createAccountTab: 'Create Account',
      resetPasswordLink: 'Forgot password?',
      backToSignIn: 'Back to Sign In',
      signInEmailBtn: 'Sign In with Email',
      createAccountBtn: 'Create Email Account',
      sendResetBtn: 'Send Reset Link',
      resetSentNotice: 'Password reset link sent. Check your inbox and spam folder.',
      orDivider: 'or',
      verifyTitle: 'Verify Your Email Address',
      verifyDesc: 'We sent a verification link to your inbox. Open that link first, then tap below to activate cloud backup and Tele-Vet.',
      checkVerifiedBtn: 'I Have Verified My Email',
      resendVerifyBtn: 'Resend Verification Email',
      verifySentNotice: 'Verification email sent. Check your inbox and spam folder.',
      verifyStillPending: 'Your email is not verified yet. Please tap the verification link sent to your inbox first.',
      nativeGoogleUnavailableNote: 'Google popup login is unavailable inside the native iOS/Android/Mac app shell. Please sign in or create an account with your Email and Password above.',
      emailProviderDisabledNote: 'Email/Password sign-in is not enabled yet in Firebase Console (project gen-lang-client-0847838115). Open Authentication -> Sign-in method -> Email/Password and enable it.',
      invalidCredentialNote: 'Incorrect email or password, or account not found.',
      emailInUseNote: 'An account with this email already exists. Switch to Sign In instead.',
      weakPasswordNote: 'Password must be at least 6 characters long.',
      tooManyRequestsNote: 'Too many sign-in attempts. Please wait a moment and try again.',
      networkErrorNote: 'Cannot reach Firebase Authentication servers. Check your mobile data or Wi-Fi connection and try again.',
      unauthorizedDomainNote: 'This app origin is not authorized in Firebase Authentication settings.',
      completeRegistration: 'Complete Account Registration',
      editProfile: 'Edit Profile',
      displayNameLabel: 'Full Name',
      farmNameLabel: 'Farm or Clinic Name',
      accountRoleLabel: 'Account Role',
      farmerRole: 'Poultry Farmer',
      vetRole: 'Veterinarian',
      specialtyLabel: 'Flock Type or Veterinary Specialty',
      saveProfileBtn: 'Save Account Profile',
      savingProfile: 'Saving...',
      signInPromptBanner: 'Sign in to back up scans across devices and consult veterinarians live.',
      authErrorNote: 'Sign-in could not be completed. Check your connection and try again.',
    },
    sync: {
      title: 'Cloud Data Synchronization',
      localOnlyNote: 'Saved on this device only. Sign in to enable multi-device cloud backup.',
      syncedLabel: 'Synced to cloud',
      localPendingLabel: 'Local only',
      syncNowBtn: 'Sync Now',
      syncingBtn: 'Syncing...',
      lastSyncedNote: 'Multi-device backup active',
    },
    dashboard: {
      flockOverview: 'Flock Screening Overview',
      totalScans: 'Total Scans',
      healthyScans: 'Normal',
      abnormalScans: 'Alerts',
      lastScan: 'Last Scan',
      neverScanned: 'No scans yet',
      quickScanTitle: 'Screen Chicken Droppings',
      quickScanDesc: 'Analyze single photos or batch-process multiple samples offline, with optional cloud sync and live tele-vet support.',
      startScanCta: 'New Fecal Scan',
      browseLibraryCta: 'Disease Library',
      biosecurityCta: 'Biosecurity Checklist',
      riskAssessmentCta: 'Outbreak Risk Score',
      recentScans: 'Recent Scans',
      viewAll: 'View All',
      noScansTitle: 'No scan records yet',
      noScansDesc: 'Start your first fecal scan to track flock health patterns locally.',
    },
    capture: {
      title: 'Capture or Batch Scan',
      subtitle: 'Position fresh droppings in natural daylight for highest accuracy.',
      singleMode: 'Single Scan',
      batchMode: 'Batch Scan',
      takePhoto: 'Open Camera',
      chooseGallery: 'Choose from Gallery',
      trySample: 'Test with Offline Specimen',
      sampleSubtitle: 'Preview how the on-device analyzer classifies reference visual patterns:',
      retake: 'Retake / Reselect',
      chooseAnother: 'Choose Another',
      analyzeBtn: 'Run Offline Analysis',
      analyzing: 'Analyzing image locally...',
      confirmTitle: 'Confirm Specimen Photo',
      confirmTips: 'Ensure the dropping fills the center frame with clear focus and no heavy shadow.',
      cameraActiveTip: 'Center the dropping inside the frame',
      captureShutter: 'Capture Photo',
      switchCamera: 'Switch Lens',
      permissionDeniedTitle: 'Camera Access Required',
      permissionDeniedBody: 'Camera or photo library permission was denied. PoultryScan needs camera access to capture droppings in the coop without uploading anything online.',
      permissionRetry: 'Retry Camera Access',
      permissionSettingsTip: 'Enable Camera permissions in your browser or device System Settings, or choose an existing photo from your gallery below.',
      corruptErrorTitle: 'Unreadable Image File',
      corruptErrorBody: 'This image file appears corrupted or uses an unsupported format. Please capture a new photo or select another image.',
      batchSelectBtn: 'Select Multiple Photos',
      batchSampleBtn: 'Load 6-Sample Coop Batch',
      batchQueueTitle: 'Batch Processing Queue',
      batchRunBtn: 'Analyze All Simultaneously',
      batchRunning: 'Processing batch on-device...',
      batchClearBtn: 'Clear Queue',
      batchSummaryTitle: 'Batch Screening Summary',
      batchProcessedLabel: 'Processed',
      batchAlertsLabel: 'Alerts',
      batchErrorsLabel: 'Unclear / Failed',
      batchEmptyHint: 'Select up to 20 photos at once or load an offline coop batch to analyze multiple samples simultaneously.',
    },
    result: {
      title: 'Analysis Result',
      detailTitle: 'Saved Scan Record',
      confidence: 'Confidence',
      severity: 'Severity',
      inconclusiveTitle: 'Inconclusive Image Analysis',
      inconclusiveDesc: 'On-device image confidence fell below the recognition threshold. Avoid guessing from unclear photos.',
      inconclusiveTipsTitle: 'Tips for a Clearer Fecal Scan',
      inconclusiveTips: [
        'Move to bright, diffused natural daylight and avoid harsh shadows.',
        'Hold the camera 15–25 cm directly above the fresh dropping and tap to focus.',
        'Ensure the dropping contrasts cleanly against litter, soil, or paper.',
        'Compare the dropping visually against the local Disease Library.',
      ],
      openLibraryBtn: 'Compare in Disease Library',
      visualMetricsTitle: 'On-Device Visual Feature Signals',
      urateLabel: 'White Urate',
      bloodLabel: 'Blood / Red',
      bileGreenLabel: 'Bile Green',
      yellowMucusLabel: 'Sulfur / Yellow',
      moistureLabel: 'Wet Sheen',
      conditionDetails: 'Condition Overview',
      fecalTraits: 'Typical Fecal Characteristics',
      watchlistSymptoms: 'Watchlist Flock Symptoms',
      treatmentActions: 'Action & Treatment Guidance',
      preventionMeasures: 'Prevention & Biosecurity',
      quarantineAlert: 'Immediate Biosecurity Alert: Isolate affected birds and contact a licensed poultry veterinarian.',
      disclaimerTitle: 'Advisory Veterinary Disclaimer',
      disclaimerText: 'This screening result is generated locally for educational and preliminary flock monitoring only. It does not replace physical examination or laboratory diagnosis by a licensed veterinarian.',
      saveDone: 'Done · Return Home',
      savedLocallyBadge: 'Saved locally',
      syncedCloudBadge: 'Synced to cloud',
      viewDiseaseGuide: 'Open Full Disease Entry',
      consultVetBtn: 'Consult a Veterinarian',
      deleteRecord: 'Delete Scan',
    },
    consults: {
      title: 'Veterinary Tele-Consultation',
      subtitle: 'Live chat with licensed poultry veterinarians using attached fecal scan findings.',
      signInRequiredTitle: 'Sign In for Live Tele-Vet Chat',
      signInRequiredBody: 'Sign in with your account to open a veterinary consultation room, attach fecal scans, and chat in real time.',
      myCasesTab: 'My Consultations',
      openQueueTab: 'Open Farmer Queue',
      newConsultBtn: 'New Consultation',
      emptyMyCases: 'You have no active or past consultations yet.',
      emptyOpenQueue: 'No open farmer cases waiting right now.',
      statusOpen: 'Waiting for Vet',
      statusActive: 'Live Chat Active',
      statusResolved: 'Resolved',
      acceptCaseBtn: 'Accept & Join Chat',
      resolveCaseBtn: 'Mark Resolved',
      waitingVetBanner: 'Waiting for a veterinarian to accept this case. Live messaging opens automatically once a veterinarian joins.',
      resolvedBanner: 'This consultation is marked resolved. Chat history remains available in read-only mode.',
      subjectLabel: 'Consultation Subject',
      subjectPlaceholder: 'e.g., Bloody droppings in 4-week-old broilers',
      notesLabel: 'Flock Symptoms & Housing Notes',
      notesPlaceholder: 'Describe flock age, count, appetite, water intake, and onset time...',
      attachScanLabel: 'Attach Recent Scan Result',
      noScanOption: 'General Inquiry (No scan attached)',
      submitConsultBtn: 'Open Consultation Room',
      sendPlaceholder: 'Write a message...',
      sendBtn: 'Send',
      farmerTag: 'Farmer',
      vetTag: 'Veterinarian',
      unassignedVet: 'Awaiting Veterinarian',
      offlineBlockedNote: 'You are currently offline. Live chat messages require an internet connection.',
    },
    history: {
      title: 'Scan History',
      subtitle: 'All diagnostic screenings stored locally and synced when signed in.',
      filterAll: 'All',
      filterHealthy: 'Healthy',
      filterDiseased: 'Diseased',
      filterInconclusive: 'Inconclusive',
      severityFilterAll: 'All Severities',
      selectMode: 'Select',
      cancelSelect: 'Cancel',
      deleteSelected: 'Delete Selected',
      selectedCount: 'selected',
      emptyTitle: 'No matching scan records',
      emptyDesc: 'Adjust your filter or perform a new fecal scan to record flock observations.',
      confirmDeleteSingle: 'Delete this scan record permanently?',
      confirmDeleteBatch: 'Permanently delete the selected scan records?',
      cancel: 'Cancel',
      confirmDeleteBtn: 'Delete Permanently',
    },
    library: {
      title: 'Offline Disease Library',
      subtitle: 'Pre-packaged poultry health reference stored locally on device.',
      searchPlaceholder: 'Search disease, symptom, or fecal color...',
      allCategories: 'All',
      noMatches: 'No conditions match your search query.',
      causeLabel: 'Causative Agent',
      transmissionLabel: 'Transmission Routes',
      fecalLabel: 'Fecal Visual Characteristics',
      symptomsLabel: 'Clinical Watchlist Symptoms',
      treatmentLabel: 'Recommended Management & Treatment',
      preventionLabel: 'Prevention & Biosecurity Measures',
      visualSwatchLabel: 'Typical Visual Hue Spectrum',
    },
    biosecurity: {
      sectionTag: 'Disease Prevention Protocol',
      title: 'Farm Biosecurity Checklist',
      subtitle: 'Practical daily, weekly, and batch hygiene standards to keep infectious poultry diseases out of your flock.',
      searchPlaceholder: 'Search hygiene tips, footbaths, water, litter, quarantine...',
      clearSearchBtn: 'Clear search',
      allCategories: 'All',
      completedLabel: 'Checklist Progress',
      resetChecklistBtn: 'Reset Checklist',
      emptySearchTitle: 'No matching hygiene practices',
      emptySearchDesc: 'Try a different keyword or switch back to all categories.',
      clearFiltersBtn: 'Clear Search & Filters',
    },
    risk: {
      sectionTag: 'Flock Outbreak Modeling',
      title: 'Disease Outbreak Risk Assessment',
      subtitle: 'Calculates current outbreak exposure from your flock scale, local climate moisture, and completed Biosecurity Checklist practices.',
      overallScoreLabel: 'Estimated Outbreak Risk Score',
      levelLow: 'Low Outbreak Risk',
      levelModerate: 'Moderate Outbreak Risk',
      levelHigh: 'High Outbreak Risk',
      levelCritical: 'Critical Outbreak Risk',
      summaryLow: 'Strong biosecurity compliance is keeping pathogen introduction pressure low. Continue daily litter, water, and entry protocols.',
      summaryModerate: 'Targeted hygiene gaps combined with flock or climate exposure leave moderate vulnerability. Address top missing practices below.',
      summaryHigh: 'Elevated transmission probability across your flock. Prioritize missing hygiene controls, strict isolation, and wet-litter prevention today.',
      summaryCritical: 'Severe outbreak vulnerability detected. Close biosecurity gaps immediately, restrict coop access, and monitor droppings daily.',
      breakdownTitle: 'Risk Score Contributors',
      breakdownSubtitle: 'Weighted out of 100 points across hygiene, scale, and climate.',
      factorHygiene: 'Unchecked Biosecurity Gaps',
      factorFarmSize: 'Flock Scale & Density',
      factorClimate: 'Climate Moisture & Heat',
      updateChecklistBtn: 'Update Practices in Biosecurity Checklist',
      farmSizeTitle: 'Farm Size & Flock Count',
      farmSizeDesc: 'Larger flocks increase bird-to-bird contact rate and pathogen amplification once introduced.',
      sizeSmall: 'Backyard / Small',
      sizeMedium: 'Smallholder',
      sizeLarge: 'Commercial',
      sizeEnterprise: 'Intensive Large',
      birdsUnit: 'birds',
      exactBirdCountLabel: 'Estimated Total Birds on Farm',
      climateTitle: 'Local Climate Conditions',
      climateDesc: 'Warmth and high moisture accelerate coccidia sporulation, bacterial biofilms, and mycotoxin mold.',
      climateArid: 'Hot & Dry',
      climateAridDesc: 'Low humidity; watch heat stress & dust.',
      climateTemperate: 'Cool / Moderate',
      climateTemperateDesc: 'Balanced moisture; watch cold drafts.',
      climateHumid: 'Warm & Humid',
      climateHumidDesc: 'High coccidiosis, mold & bacterial growth.',
      climateRainy: 'Heavy Rain / Damp',
      climateRainyDesc: 'Wet litter, mud tracking & waterfowl risk.',
      hygieneStatusTitle: 'Tracked Biosecurity Coverage',
      hygieneStatusDesc: 'Synced automatically with practices checked in BiosecurityView.',
      priorityActionsTitle: 'Top Risk-Reducing Actions',
      hygieneCoveredLabel: 'hygiene complete',
      allPracticesMetTitle: 'All 14 Biosecurity Practices Active',
      allPracticesMetDesc: 'Your farm has achieved 0 hygiene gap points. Maintain daily checks and screen any unusual droppings immediately.',
    },
    settings: {
      title: 'Settings',
      subtitle: 'Manage account, cloud backup, language, and local records.',
      accountSection: 'Account & Cloud Backup',
      languageSection: 'Display Language',
      languageDesc: 'Switch interface language offline without internet access.',
      installSection: 'Offline App Installation',
      installDesc: 'Install PoultryScan to your home screen for full-screen field use without a browser bar.',
      installBtn: 'Install App',
      installedLabel: 'Installed as standalone app',
      iosInstallHint: 'On iPhone/iPad Safari: tap Share, then select "Add to Home Screen".',
      macInstallBtn: 'Install on Mac',
      macInstallHint: 'On Mac Safari: click File -> "Add to Dock..." (or Share -> "Add to Dock"). In Chrome or Edge on Mac, click the Install icon in the address bar.',
      dataSection: 'Local Data Management',
      dataDesc: 'Scan thumbnails and diagnostic logs are stored locally and backed up when signed in.',
      storedRecordsLabel: 'Saved Scan Records',
      clearHistoryBtn: 'Clear All Scan History',
      clearConfirmTitle: 'Clear All Scan History?',
      clearConfirmBody: 'All saved scan photos and diagnostic records will be permanently removed from this device and your cloud backup. This action cannot be undone.',
      clearConfirmAction: 'Yes, Clear Everything',
      aboutSection: 'Application & Legal',
      aboutBtn: 'About & Veterinary Disclaimer',
      apkPreviewBtn: 'Preview Android APK & Contents (Mac / Apple / Web)',
      apkPreviewDesc: 'Inspect the PoultryScan .apk package, manifest, web bundle, and Android compatibility specs directly in Safari or any browser.',
      versionLabel: 'PoultryScan v2.0 · Offline + Cloud Sync',
    },
    apk: {
      sectionTag: 'Mac, Apple & Web Package Inspector',
      title: 'Android APK & Contents Preview',
      subtitle: 'On Mac, iPhone, or iPad, PoultryScan runs natively as a standalone app/PWA. Load any .apk build (such as PoultryScan-v1.0.4.apk) here to inspect its package manifest, signatures, web bundle, and files.',
      chooseApkBtn: 'Open .apk File to Preview',
      loadingBtn: 'Reading APK...',
      specAndroidRange: 'Supported Android',
      specPackageId: 'Package ID',
      specSigning: 'APK Signatures',
      specAppleNoteLabel: 'Mac / Apple Support',
      specAppleNoteValue: 'iOS/iPadOS App + Mac (PWA / Apple Silicon) + APK Preview',
      emptyTitle: 'Drop or Choose an Android .apk File',
      emptyDesc: 'Select PoultryScan-v1.0.4.apk on your Mac or Apple device to inspect every file, icon, web asset, certificate, and Android version spec offline.',
      filesCountLabel: 'files inside',
      uncompressedLabel: 'Uncompressed Size',
      webAssetsLabel: 'Bundled Web Files',
      dexLabel: 'DEX & Signatures',
      sigFilesLabel: 'cert files',
      manifestCheckLabel: 'AndroidManifest.xml',
      verifiedPresent: 'Present',
      missingLabel: 'Not found',
      searchPlaceholder: 'Filter files inside APK (e.g., index.html, manifest, icon)...',
      catAll: 'All',
      catWeb: 'Web Assets',
      catManifest: 'Manifest',
      catDex: 'DEX',
      catResources: 'Resources',
      catSignature: 'Signatures',
      catNative: 'Native Libs',
      noEntriesMatch: 'No files inside this APK match your filter.',
      selectFileHint: 'Select any file on the left to preview its contents.',
      decompressing: 'Decompressing entry...',
      previewError: 'Could not preview this APK entry.',
      invalidArchive: 'Please choose a valid Android .apk (ZIP) file.',
      binaryStringsNote: 'Compiled Android binary entry — readable strings extracted below:',
    },
    about: {
      title: 'About & Medical Disclaimer',
      engineTitle: 'How On-Device Screening & Cloud Sync Work',
      engineBody: 'PoultryScan evaluates fecal color spectra, moisture sheen, and texture directly in device memory—even with zero internet. When signed in, scan summaries synchronize across your devices and can be shared inside live tele-veterinary consultations.',
      disclaimerTitle: 'Full Veterinary Advisory Statement',
      disclaimerBody: 'Findings produced by this application are advisory field-screening indicators based on visual fecal characteristics. Many poultry illnesses share overlapping fecal appearances or require necropsy, PCR, or microscopic fecal flotation for definitive diagnosis. Always consult a qualified poultry veterinarian before administering prescription antibiotics, anticoccidials, or culling decisions, and report suspected notifiable diseases (such as Avian Influenza or Newcastle Disease) to local agricultural authorities immediately.',
      scopeTitle: 'Offline Coverage',
      scopeBody: 'Includes 9 baseline diagnostic categories: Normal / Healthy, Coccidiosis, Newcastle Disease, Infectious Bursal Disease (Gumboro), Salmonellosis, E. coli Infection, Avian Influenza, Internal Parasites / Worms, and Nutritional Deficiency.',
    },
    severities: {
      Normal: 'Normal',
      Mild: 'Mild',
      Moderate: 'Moderate',
      Severe: 'Severe',
      Critical: 'Critical',
    },
    inconclusiveReasons: {
      low_light: 'Image is too dark for reliable chromatic analysis.',
      overexposed: 'Image is overexposed or washed out by glare.',
      blurry_or_flat: 'Insufficient detail or contrast detected in the frame.',
      unclear_subject: 'Dropping colors were not clearly distinguished in the frame.',
      low_confidence: 'Visual pattern overlapped multiple conditions below threshold.',
    },
    diseaseNames: {
      normal: 'Normal / Healthy',
      coccidiosis: 'Coccidiosis',
      newcastle: 'Newcastle Disease',
      gumboro: 'Infectious Bursal Disease (Gumboro)',
      salmonellosis: 'Salmonellosis',
      ecoli: 'E. coli Infection',
      avian_influenza: 'Avian Influenza',
      parasites: 'Internal Parasites / Worms',
      nutritional: 'Nutritional Deficiency',
    },
  },
  sw: {
    appTitle: 'Kigunduzi cha Magonjwa ya Kuku',
    appShortTitle: 'PoultryScan',
    offlineReady: 'Uchunguzi wa Kwenye Kifaa · Hifadhi ya Wingu',
    offlineModeNote: 'Hali ya Nje ya Mtandao — Inafanya kazi kwenye kifaa; usawazishaji utaendelea mtandao ukirejea.',
    nav: {
      home: 'Nyumbani',
      scan: 'Pima',
      history: 'Historia',
      consults: 'Daktari',
      library: 'Maktaba',
      settings: 'Mipangilio',
    },
    auth: {
      title: 'Akaunti na Hifadhi ya Wingu',
      subtitle: 'Ingia na barua pepe yako (au Google kwenye kivinjari) ili kusawazisha kumbukumbu na kuzungumza na madaktari.',
      signInGoogle: 'Ingia na Google',
      signingIn: 'Inaingia...',
      signOut: 'Toka',
      signedInAs: 'Umeingia kama',
      emailLabel: 'Barua Pepe',
      emailPlaceholder: 'mfugaji@mfano.com',
      passwordLabel: 'Nenosiri',
      passwordPlaceholder: 'Angalau herufi 6',
      signInTab: 'Ingia',
      createAccountTab: 'Fungua Akaunti',
      resetPasswordLink: 'Umesahau nenosiri?',
      backToSignIn: 'Rudi Kuingia',
      signInEmailBtn: 'Ingia kwa Barua Pepe',
      createAccountBtn: 'Fungua Akaunti Mpya',
      sendResetBtn: 'Tuma Kiungo cha Nenosiri',
      resetSentNotice: 'Kiungo cha kubadili nenosiri kimetumwa kwenye barua pepe yako.',
      orDivider: 'au',
      verifyTitle: 'Thibitisha Barua Pepe Yako',
      verifyDesc: 'Tumetuma kiungo cha uthibitisho kwenye barua pepe yako. Bofya kiungo hicho kwanza kisha bonyeza hapa chini.',
      checkVerifiedBtn: 'Nimethibitisha Barua Pepe',
      resendVerifyBtn: 'Tuma Tena Kiungo',
      verifySentNotice: 'Barua pepe ya uthibitisho imetumwa. Angalia kikasha chako.',
      verifyStillPending: 'Barua pepe bado haijathibitishwa. Tafadhali bofya kiungo kilichotumwa kwanza.',
      nativeGoogleUnavailableNote: 'Dirisha la Google halipatikani ndani ya programu ya simu/Mac. Tumia Barua Pepe na Nenosiri hapo juu.',
      emailProviderDisabledNote: 'Huduma ya Barua Pepe na Nenosiri bado haijawashwa kwenye Firebase Console (gen-lang-client-0847838115). Fungua Authentication -> Sign-in method -> Email/Password kisha iwashe.',
      invalidCredentialNote: 'Barua pepe au nenosiri si sahihi.',
      emailInUseNote: 'Akaunti ya barua pepe hii tayari ipo. Chagua Ingia.',
      weakPasswordNote: 'Nenosiri lazima liwe na angalau herufi 6.',
      tooManyRequestsNote: 'Majaribio mengi sana. Subiri kidogo kisha jaribu tena.',
      networkErrorNote: 'Imeshindwa kuunganisha na seva za Firebase. Angalia intaneti yako kisha jaribu tena.',
      unauthorizedDomainNote: 'Kikoa hiki hakijaidhinishwa kwenye mipangilio ya Firebase Authentication.',
      completeRegistration: 'Kamilisha Usajili wa Akaunti',
      editProfile: 'Hariri Wasifu',
      displayNameLabel: 'Jina Kamili',
      farmNameLabel: 'Jina la Shamba au Kliniki',
      accountRoleLabel: 'Aina ya Akaunti',
      farmerRole: 'Mfugaji wa Kuku',
      vetRole: 'Daktari wa Mifugo',
      specialtyLabel: 'Aina ya Kuku au Utaalamu',
      saveProfileBtn: 'Hifadhi Wasifu',
      savingProfile: 'Inahifadhi...',
      signInPromptBanner: 'Ingia ili kuhifadhi vipimo kwenye wingu na kushauriana na madaktari.',
      authErrorNote: 'Kuingia kumeshindikana. Angalia mtandao kisha jaribu tena.',
    },
    sync: {
      title: 'Usawazishaji wa Data Mtandaoni',
      localOnlyNote: 'Imehifadhiwa kwenye kifaa hiki pekee. Ingia ili kuhifadhi kwenye wingu.',
      syncedLabel: 'Imesawazishwa',
      localPendingLabel: 'Kwenye kifaa tu',
      syncNowBtn: 'Sawazisha Sasa',
      syncingBtn: 'Inasawazisha...',
      lastSyncedNote: 'Hifadhi ya vifaa vingi ipo hai',
    },
    dashboard: {
      flockOverview: 'Muhtasari wa Afya ya Kundi',
      totalScans: 'Jumla ya Vipimo',
      healthyScans: 'Kawaida',
      abnormalScans: 'Tahadhari',
      lastScan: 'Kipimo cha Mwisho',
      neverScanned: 'Hakuna vipimo bado',
      quickScanTitle: 'Chunguza Kinyesi cha Kuku',
      quickScanDesc: 'Chambua picha moja au picha nyingi kwa pamoja bila intaneti, na usawazishe au uwasiliane na daktari wa mifugo.',
      startScanCta: 'Anza Kipimo Kipya',
      browseLibraryCta: 'Maktaba ya Magonjwa',
      biosecurityCta: 'Orodha ya Usalama wa Banda',
      riskAssessmentCta: 'Tathmini ya Hatari',
      recentScans: 'Vipimo vya Hivi Karibuni',
      viewAll: 'Tazama Vyote',
      noScansTitle: 'Bado hakuna kumbukumbu',
      noScansDesc: 'Anza kipimo chako cha kwanza kufuatilia afya ya kuku wako.',
    },
    capture: {
      title: 'Piga Picha au Pima kwa Wingi',
      subtitle: 'Weka kinyesi kwenye mwanga wa asili wa mchana kwa usahihi bora.',
      singleMode: 'Picha Moja',
      batchMode: 'Picha Nyingi',
      takePhoto: 'Fungua Kamera',
      chooseGallery: 'Chagua Kutoka Galari',
      trySample: 'Jaribu na Sampuli ya Ndani',
      sampleSubtitle: 'Angalia jinsi mfumo unavyotambua mifano ya rangi za kinyesi:',
      retake: 'Piga Tena / Badili',
      chooseAnother: 'Chagua Nyingine',
      analyzeBtn: 'Chambua Bila Mtandao',
      analyzing: 'Inachambua picha kwenye kifaa...',
      confirmTitle: 'Thibitisha Picha ya Sampuli',
      confirmTips: 'Hakikisha kinyesi kiko katikati, kina mwonekano mzuri, na hakina kivuli kikali.',
      cameraActiveTip: 'Weka kinyesi katikati ya fremu',
      captureShutter: 'Piga Picha',
      switchCamera: 'Badili Kamera',
      permissionDeniedTitle: 'Ruhusa ya Kamera Inahitajika',
      permissionDeniedBody: 'Ruhusa ya kamera imekataliwa. PoultryScan inahitaji kamera kupiga picha bandani.',
      permissionRetry: 'Jaribu Tena Kamera',
      permissionSettingsTip: 'Washa ruhusa ya kamera kwenye Mipangilio au chagua picha kutoka galari.',
      corruptErrorTitle: 'Faili ya Picha Haisomeki',
      corruptErrorBody: 'Picha hii ina hitilafu au muundo usiofaa. Tafadhali chagua nyingine.',
      batchSelectBtn: 'Chagua Picha Nyingi',
      batchSampleBtn: 'Pakia Sampuli 6 za Majaribio',
      batchQueueTitle: 'Foleni ya Uchambuzi wa Wingi',
      batchRunBtn: 'Chambua Zote Kwa Pamoja',
      batchRunning: 'Inachambua picha nyingi...',
      batchClearBtn: 'Futa Foleni',
      batchSummaryTitle: 'Muhtasari wa Uchambuzi wa Wingi',
      batchProcessedLabel: 'Zimechambuliwa',
      batchAlertsLabel: 'Tahadhari',
      batchErrorsLabel: 'Hazieleweki',
      batchEmptyHint: 'Chagua hadi picha 20 kwa mpigo mmoja kuchambua sampuli nyingi kwa wakati mmoja.',
    },
    result: {
      title: 'Matokeo ya Uchambuzi',
      detailTitle: 'Kumbukumbu ya Kipimo',
      confidence: 'Uhakika',
      severity: 'Ukali',
      inconclusiveTitle: 'Matokeo Hayana Uhakika',
      inconclusiveDesc: 'Kiwango cha uhakika kiko chini ya kizingiti.',
      inconclusiveTipsTitle: 'Vidokezo vya Picha Bora',
      inconclusiveTips: [
        'Tumia mwanga wa mchana ulio wazi bila vivuli vizito.',
        'Shikilia kamera umbali wa sm 15–25 juu ya kinyesi.',
        'Hakikisha kinyesi kinatofautiana vyema na maranda.',
        'Linganisha picha na Maktaba ya Magonjwa.',
      ],
      openLibraryBtn: 'Linganisha Kwenye Maktaba',
      visualMetricsTitle: 'Viashiria vya Rangi na Umbile',
      urateLabel: 'Weupe (Urate)',
      bloodLabel: 'Damu / Nyekundu',
      bileGreenLabel: 'Kijani cha Nyongo',
      yellowMucusLabel: 'Njano / Ute',
      moistureLabel: 'Unyevu',
      conditionDetails: 'Maelezo ya Hali',
      fecalTraits: 'Sifa za Kinyesi',
      watchlistSymptoms: 'Dalili za Kufuatilia Kundini',
      treatmentActions: 'Hatua na Matibabu',
      preventionMeasures: 'Kinga na Usafi wa Banda',
      quarantineAlert: 'Tahadhari ya Haraka: Tenga kuku wagonjwa mara moja na wasiliana na daktari wa mifugo.',
      disclaimerTitle: 'Ilani ya Ushauri wa Mifugo',
      disclaimerText: 'Matokeo haya ni ya uchunguzi wa awali pekee. Hayachukui nafasi ya uchunguzi wa daktari wa mifugo.',
      saveDone: 'Maliza · Rudi Nyumbani',
      savedLocallyBadge: 'Imehifadhiwa kwenye kifaa',
      syncedCloudBadge: 'Imesawazishwa mtandaoni',
      viewDiseaseGuide: 'Fungua Maelezo Kamili',
      consultVetBtn: 'Uliza Daktari wa Mifugo',
      deleteRecord: 'Futa Kipimo',
    },
    consults: {
      title: 'Ushauri wa Moja kwa Moja na Daktari',
      subtitle: 'Mazungumzo ya moja kwa moja na madaktari wa mifugo pamoja na vipimo vyako.',
      signInRequiredTitle: 'Ingia kwa Huduma ya Daktari',
      signInRequiredBody: 'Ingia na akaunti yako kufungua mazungumzo ya moja kwa moja na daktari wa mifugo.',
      myCasesTab: 'Mashauri Yangu',
      openQueueTab: 'Kesi Zinazosubiri',
      newConsultBtn: 'Omba Ushauri Mpya',
      emptyMyCases: 'Huna mashauri yoyote bado.',
      emptyOpenQueue: 'Hakuna kesi zinazosubiri daktari kwa sasa.',
      statusOpen: 'Inasubiri Daktari',
      statusActive: 'Mazungumzo Hai',
      statusResolved: 'Imekamilika',
      acceptCaseBtn: 'Kubali na Jiunge',
      resolveCaseBtn: 'Weka Imekamilika',
      waitingVetBanner: 'Inasubiri daktari akubali kesi hii kabla ya mazungumzo kuanza.',
      resolvedBanner: 'Shauri hili limefungwa. Unaweza kusoma historia tu.',
      subjectLabel: 'Mada ya Shauri',
      subjectPlaceholder: 'mf., Kinyesi chenye damu kwa vifaranga',
      notesLabel: 'Dalili za Kundi na Maelezo',
      notesPlaceholder: 'Eleza umri wa kuku, idadi, ulaji, na muda wa dalili...',
      attachScanLabel: 'Ambatisha Kipimo cha Hivi Karibuni',
      noScanOption: 'Swali la Kawaida (Bila picha)',
      submitConsultBtn: 'Fungua Chumba cha Ushauri',
      sendPlaceholder: 'Andika ujumbe...',
      sendBtn: 'Tuma',
      farmerTag: 'Mfugaji',
      vetTag: 'Daktari',
      unassignedVet: 'Anasubiri Daktari',
      offlineBlockedNote: 'Uko nje ya mtandao. Mazungumzo ya moja kwa moja yanahitaji intaneti.',
    },
    history: {
      title: 'Historia ya Vipimo',
      subtitle: 'Kumbukumbu zote kwenye kifaa na wingu.',
      filterAll: 'Vyote',
      filterHealthy: 'Afya Njema',
      filterDiseased: 'Ugonjwa',
      filterInconclusive: 'Haijulikani',
      severityFilterAll: 'Viwango Vyote',
      selectMode: 'Chagua',
      cancelSelect: 'Ghairi',
      deleteSelected: 'Futa Vilivyochaguliwa',
      selectedCount: 'vimechaguliwa',
      emptyTitle: 'Hakuna kumbukumbu',
      emptyDesc: 'Badili kichujio au fanya kipimo kipya.',
      confirmDeleteSingle: 'Futa kumbukumbu hii kabisa?',
      confirmDeleteBatch: 'Futa kumbukumbu zilizochaguliwa kabisa?',
      cancel: 'Ghairi',
      confirmDeleteBtn: 'Futa Kabisa',
    },
    library: {
      title: 'Maktaba ya Magonjwa',
      subtitle: 'Mwongozo wa afya ya kuku unaopatikana bila mtandao.',
      searchPlaceholder: 'Tafuta ugonjwa, dalili, au rangi...',
      allCategories: 'Zote',
      noMatches: 'Hakuna ugonjwa unaolingana.',
      causeLabel: 'Kisababishi',
      transmissionLabel: 'Njia za Maambukizi',
      fecalLabel: 'Mwonekano wa Kinyesi',
      symptomsLabel: 'Dalili za Kufuatilia',
      treatmentLabel: 'Matibabu na Huduma',
      preventionLabel: 'Hatua za Kinga',
      visualSwatchLabel: 'Wigo wa Rangi za Kinyesi',
    },
    biosecurity: {
      sectionTag: 'Mwongozo wa Kuzuia Magonjwa',
      title: 'Orodha ya Usalama wa Banda',
      subtitle: 'Mbinu bora za usafi wa kila siku, wiki, na kila kundi ili kuzuia maambukizi bandani.',
      searchPlaceholder: 'Tafuta ushauri wa usafi, maji, matandiko, karantini...',
      clearSearchBtn: 'Futa utafutaji',
      allCategories: 'Zote',
      completedLabel: 'Maendeleo ya Orodha',
      resetChecklistBtn: 'Anza Upya Orodha',
      emptySearchTitle: 'Hakuna kipengele kinacholingana',
      emptySearchDesc: 'Jaribu neno lingine au chagua makundi yote.',
      clearFiltersBtn: 'Ondoa Vichujio',
    },
    risk: {
      sectionTag: 'Uchambuzi wa Hatari ya Mlipuko',
      title: 'Tathmini ya Hatari ya Magonjwa',
      subtitle: 'Hukokotoa kiwango cha hatari ya mlipuko kulingana na ukubwa wa shamba, hali ya hewa, na usafi uliorekodiwa kwenye Orodha ya Usalama.',
      overallScoreLabel: 'Alama ya Hatari ya Mlipuko',
      levelLow: 'Hatari Ndogo',
      levelModerate: 'Hatari ya Wastani',
      levelHigh: 'Hatari Kubwa',
      levelCritical: 'Hatari Kali Sana',
      summaryLow: 'Uzingatiaji mzuri wa usalama wa banda unapunguza hatari ya maambukizi. Endelea na ukaguzi wa kila siku.',
      summaryModerate: 'Mapengo machache ya usafi pamoja na hali ya hewa yanaleta hatari ya wastani. Kamilisha hatua zilizobaki.',
      summaryHigh: 'Uwezekano wa maambukizi ni mkubwa. Kaza udhibiti wa wageni, maji safi, na kuzuia unyevu bandani leo.',
      summaryCritical: 'Hatari kubwa sana ya mlipuko. Ziba mapengo ya usafi mara moja, zuia wageni, na chunguza kinyesi kila siku.',
      breakdownTitle: 'Mgawanyo wa Alama za Hatari',
      breakdownSubtitle: 'Kiwango cha jumla kati ya alama 100.',
      factorHygiene: 'Mapengo ya Usalama wa Banda',
      factorFarmSize: 'Ukubwa na Msongamano wa Kuku',
      factorClimate: 'Hali ya Hewa na Unyevu',
      updateChecklistBtn: 'Sasisha Orodha ya Usalama wa Banda',
      farmSizeTitle: 'Ukubwa wa Shamba na Idadi ya Kuku',
      farmSizeDesc: 'Makundi makubwa huongeza kasi ya maambukizi iwapo ugonjwa utaingia bandani.',
      sizeSmall: 'Mdogo / Nyumbani',
      sizeMedium: 'Shamba la Kati',
      sizeLarge: 'Shamba la Biashara',
      sizeEnterprise: 'Shamba Kubwa Sana',
      birdsUnit: 'kuku',
      exactBirdCountLabel: 'Kadirio la Jumla ya Kuku Shambani',
      climateTitle: 'Hali ya Hewa ya Eneo',
      climateDesc: 'Joto na unyevu mwingi huharakisha vimelea vya Coccidiosis, bakteria, na ukungu wa chakula.',
      climateArid: 'Joto na Ukavu',
      climateAridDesc: 'Unyevu mdogo; fuatilia joto kali na vumbi.',
      climateTemperate: 'Baridi / Wastani',
      climateTemperateDesc: 'Unyevu wa wastani; zuia upepo baridi.',
      climateHumid: 'Joto na Unyevu',
      climateHumidDesc: 'Hatari kubwa ya Coccidiosis na bakteria.',
      climateRainy: 'Mvua Nyingi / Unyevu',
      climateRainyDesc: 'Matandiko mabichi, tope, na ndege pori.',
      hygieneStatusTitle: 'Hali ya Usafi Kutoka Biosecurity',
      hygieneStatusDesc: 'Inasomwa moja kwa moja kutoka Orodha ya Usalama wa Banda.',
      priorityActionsTitle: 'Hatua za Haraka za Kupunguza Hatari',
      hygieneCoveredLabel: 'usafi umekamilika',
      allPracticesMetTitle: 'Hatua Zote 14 za Usalama Zinatekelezwa',
      allPracticesMetDesc: 'Shamba lako halina pengo la usafi. Endelea kufuatilia kundi na kupima kinyesi kisicho cha kawaida.',
    },
    settings: {
      title: 'Mipangilio',
      subtitle: 'Dhibiti akaunti, usawazishaji, lugha, na kumbukumbu.',
      accountSection: 'Akaunti na Hifadhi ya Wingu',
      languageSection: 'Lugha ya Programu',
      languageDesc: 'Badili lugha ya kiolesura moja kwa moja.',
      installSection: 'Usakinishaji wa Kifaa',
      installDesc: 'Sakinisha PoultryScan kwenye skrini ya kwanza.',
      installBtn: 'Sakinisha App',
      installedLabel: 'Imesakinishwa',
      iosInstallHint: 'Kwenye iPhone/iPad Safari: bonyeza Share kisha "Add to Home Screen".',
      macInstallBtn: 'Sakinisha kwenye Mac',
      macInstallHint: 'Kwenye Mac Safari: bofya File -> "Add to Dock..." (au Share -> "Add to Dock"). Kwenye Chrome/Edge ya Mac, bofya aikoni ya Install kwenye upau wa anwani.',
      dataSection: 'Usimamizi wa Data',
      dataDesc: 'Vipimo huhifadhiwa ndani ya kifaa na kusawazishwa ukiingia.',
      storedRecordsLabel: 'Vipimo Vilivyohifadhiwa',
      clearHistoryBtn: 'Futa Historia Yote',
      clearConfirmTitle: 'Futa Historia Yote?',
      clearConfirmBody: 'Picha na kumbukumbu zote zitaondolewa kabisa kwenye kifaa na hifadhi ya wingu.',
      clearConfirmAction: 'Ndio, Futa Zote',
      aboutSection: 'Kuhusu Programu',
      aboutBtn: 'Kuhusu & Ilani ya Mifugo',
      apkPreviewBtn: 'Kagua Faili la Android APK na Yaliyomo (Mac / Apple / Web)',
      apkPreviewDesc: 'Tazama na uhakiki faili la PoultryScan .apk, ruhusa, na faili zake za ndani moja kwa moja kwenye kivinjari cha Mac au iPhone.',
      versionLabel: 'PoultryScan v2.0',
    },
    apk: {
      sectionTag: 'Ukaguzi wa APK kwa Mac, Apple & Web',
      title: 'Muonekano wa Android APK na Yaliyomo',
      subtitle: 'Kwenye Mac, iPhone, au iPad, PoultryScan hufanya kazi moja kwa moja kwenye kivinjari. Pakia faili lolote la .apk hapa ili kukagua yaliyomo, picha, na maelezo ya matoleo ya Android.',
      chooseApkBtn: 'Chagua Faili la .apk',
      loadingBtn: 'Inasoma APK...',
      specAndroidRange: 'Matoleo ya Android',
      specPackageId: 'Kitambulisho (Package ID)',
      specSigning: 'Sahihi za APK',
      specAppleNoteLabel: 'Mac / Apple',
      specAppleNoteValue: 'App ya iOS/iPadOS + Mac (PWA / Apple Silicon) + APK Preview',
      emptyTitle: 'Pakia au Buruta Faili la Android .apk',
      emptyDesc: 'Chagua PoultryScan-v1.0.4.apk kwenye Mac au kifaa cha Apple ili kukagua faili zote za ndani bila kuhitaji Android Studio.',
      filesCountLabel: 'faili ndani',
      uncompressedLabel: 'Ukubwa Halisi',
      webAssetsLabel: 'Faili za Wavuti',
      dexLabel: 'DEX na Sahihi',
      sigFilesLabel: 'faili za cheti',
      manifestCheckLabel: 'AndroidManifest.xml',
      verifiedPresent: 'Ipo',
      missingLabel: 'Haipo',
      searchPlaceholder: 'Tafuta faili ndani ya APK...',
      catAll: 'Zote',
      catWeb: 'Wavuti',
      catManifest: 'Manifest',
      catDex: 'DEX',
      catResources: 'Rasilimali',
      catSignature: 'Sahihi',
      catNative: 'Maktaba',
      noEntriesMatch: 'Hakuna faili inayolingana ndani ya APK hii.',
      selectFileHint: 'Chagua faili upande wa kushoto ili kuona yaliyomo.',
      decompressing: 'Inafungua faili...',
      previewError: 'Imeshindwa kufungua faili hili la APK.',
      invalidArchive: 'Tafadhali chagua faili sahihi la Android .apk.',
      binaryStringsNote: 'Faili la mfumo wa Android — maandishi yanayosomeka yameonyeshwa hapa chini:',
    },
    about: {
      title: 'Kuhusu & Ilani ya Mifugo',
      engineTitle: 'Uchunguzi wa Kwenye Kifaa na Wingu',
      engineBody: 'PoultryScan huchambua rangi za kinyesi moja kwa moja kwenye kifaa bila intaneti, na kusawazisha ukishaingia.',
      disclaimerTitle: 'Tamko Kamili la Ushauri wa Mifugo',
      disclaimerBody: 'Matokeo haya ni ya uchunguzi wa awali pekee. Wasiliana na daktari wa mifugo aliyesajiliwa.',
      scopeTitle: 'Aina Zinazotambuliwa',
      scopeBody: 'Makundi 9 ya msingi: Kawaida, Coccidiosis, Newcastle, Gumboro, Salmonellosis, E. coli, Homa ya Ndege, Minyoo, na Upungufu wa Lishe.',
    },
    severities: {
      Normal: 'Kawaida',
      Mild: 'Nafuu',
      Moderate: 'Wastani',
      Severe: 'Kali',
      Critical: 'Hatari Kubwa',
    },
    inconclusiveReasons: {
      low_light: 'Picha ina giza sana.',
      overexposed: 'Mwanga ni mkali kupita kiasi.',
      blurry_or_flat: 'Picha haina ukali wa kutosha.',
      unclear_subject: 'Kinyesi hakijaonekana wazi.',
      low_confidence: 'Mfano wa rangi unaingiliana na hali nyingi.',
    },
    diseaseNames: {
      normal: 'Kawaida / Afya Njema',
      coccidiosis: 'Coccidiosis (Kuhara Damu)',
      newcastle: 'Ugonjwa wa Newcastle (Mdondo)',
      gumboro: 'Gumboro (IBD)',
      salmonellosis: 'Salmonellosis',
      ecoli: 'Maambukizi ya E. coli',
      avian_influenza: 'Homa Kali ya Ndege',
      parasites: 'Minyoo / Vimelea',
      nutritional: 'Upungufu wa Lishe',
    },
  },
};
