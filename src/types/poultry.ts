export type DiseaseId =
  | 'normal'
  | 'coccidiosis'
  | 'newcastle'
  | 'gumboro'
  | 'salmonellosis'
  | 'ecoli'
  | 'avian_influenza'
  | 'parasites'
  | 'nutritional';

export type SeverityLevel = 'Normal' | 'Mild' | 'Moderate' | 'Severe' | 'Critical';

export type LanguageCode = 'en' | 'sw';

export type InconclusiveReason =
  | 'low_light'
  | 'overexposed'
  | 'blurry_or_flat'
  | 'unclear_subject'
  | 'low_confidence';

export type AccountType = 'farmer' | 'veterinarian';

export type ConsultationStatus = 'open' | 'active' | 'resolved';

export interface DiseaseInfo {
  id: DiseaseId;
  name: string;
  shortName: string;
  category: 'Healthy' | 'Parasitic' | 'Viral' | 'Bacterial' | 'Nutritional';
  severity: SeverityLevel;
  quarantineRequired: boolean;
  summary: string;
  description: string;
  causativeAgent: string;
  transmissionRoutes: string[];
  fecalCharacteristics: string;
  swatchColors: string[];
  watchlistSymptoms: string[];
  treatmentProtocols: string[];
  preventionMeasures: string[];
  keywords: string[];
}

export interface FecalVisualMetrics {
  brownRatio: number;
  whiteUrateRatio: number;
  redBloodRatio: number;
  brightGreenRatio: number;
  yellowSulfurRatio: number;
  darkNecroticRatio: number;
  moistureSheen: number;
  textureContrast: number;
  meanLuminance: number;
  organicCoverage: number;
}

export interface AnalysisOutcome {
  isInconclusive: boolean;
  inconclusiveReason?: InconclusiveReason;
  diseaseId: DiseaseId;
  confidence: number;
  severity: SeverityLevel;
  metrics: FecalVisualMetrics;
}

export interface ScanRecord {
  id: string;
  timestamp: number;
  imageDataUrl: string;
  thumbnailDataUrl: string;
  isInconclusive: boolean;
  inconclusiveReason?: InconclusiveReason;
  diseaseId: DiseaseId;
  confidence: number;
  severity: SeverityLevel;
  metrics: FecalVisualMetrics;
  syncStatus?: 'local' | 'synced';
}

export interface BatchQueueItem {
  id: string;
  fileName: string;
  previewUrl?: string;
  status: 'queued' | 'analyzing' | 'done' | 'error';
  record?: ScanRecord;
  errorMessage?: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  farmName: string;
  accountType: AccountType;
  specialty: string;
  email?: string;
}

export interface VetConsultation {
  id: string;
  farmerId: string;
  farmerName: string;
  vetId: string;
  vetName: string;
  subject: string;
  notes: string;
  diseaseId: DiseaseId;
  severity: SeverityLevel;
  confidence: number;
  thumbnailDataUrl: string;
  status: ConsultationStatus;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface ConsultationMessage {
  id: string;
  farmerId: string;
  vetId: string;
  senderId: string;
  senderName: string;
  senderRole: AccountType;
  text: string;
  createdAtMs: number;
}

export type AppScreen =
  | 'dashboard'
  | 'capture'
  | 'result'
  | 'history'
  | 'scan_detail'
  | 'library'
  | 'disease_detail'
  | 'biosecurity'
  | 'risk_assessment'
  | 'consultations'
  | 'consultation_chat'
  | 'settings'
  | 'apk_preview'
  | 'about';
