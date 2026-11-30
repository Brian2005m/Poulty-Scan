import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Image as ImageIcon,
  RefreshCw,
  Check,
  AlertTriangle,
  FlaskConical,
  SwitchCamera,
  Layers,
  Trash2,
  ChevronRight,
} from 'lucide-react';
import { BatchQueueItem, DiseaseId, ScanRecord } from '../types/poultry';
import { TranslationBundle } from '../data/i18n';
import {
  CorruptImageError,
  fileToDataUrl,
  generateOfflineSpecimenImage,
} from '../utils/fecalAnalyzer';
import { SeverityIndicator } from './SeverityBadge';

interface CaptureViewProps {
  t: TranslationBundle;
  isAnalyzing: boolean;
  onAnalyzeImage: (imageDataUrl: string) => Promise<void>;
  onBatchAnalyzeFiles: (
    items: { id: string; fileName: string; file?: File; dataUrl?: string }[],
    onProgress: (id: string, patch: Partial<BatchQueueItem>) => void
  ) => Promise<void>;
  onOpenScan: (record: ScanRecord) => void;
}

const SAMPLE_IDS: DiseaseId[] = [
  'normal',
  'coccidiosis',
  'newcastle',
  'gumboro',
  'salmonellosis',
  'parasites',
];

export const CaptureView: React.FC<CaptureViewProps> = ({
  t,
  isAnalyzing,
  onAnalyzeImage,
  onBatchAnalyzeFiles,
  onOpenScan,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const batchInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [scanTab, setScanTab] = useState<'single' | 'batch'>('single');
  const [mode, setMode] = useState<'select' | 'camera' | 'preview'>('select');
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<'denied' | 'unavailable' | null>(null);
  const [corruptError, setCorruptError] = useState<string | null>(null);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [showSamples, setShowSamples] = useState(false);

  // Batch processing state
  const [batchQueue, setBatchQueue] = useState<BatchQueueItem[]>([]);
  const [batchSources, setBatchSources] = useState<
    Record<string, { file?: File; dataUrl?: string }>
  >({});
  const [isBatchRunning, setIsBatchRunning] = useState(false);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const startCamera = async (preferredFacing: 'environment' | 'user' = facingMode) => {
    setCorruptError(null);
    setCameraError(null);
    stopCamera();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('unavailable');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: preferredFacing } },
        audio: false,
      });
      streamRef.current = stream;
      setMode('camera');
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 40);
    } catch (err) {
      const name = err instanceof Error ? err.name : '';
      if (
        name === 'NotAllowedError' ||
        name === 'PermissionDeniedError' ||
        name === 'SecurityError'
      ) {
        setCameraError('denied');
      } else {
        setCameraError('unavailable');
      }
      setMode('select');
    }
  };

  const handleCaptureFrame = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    stopCamera();
    setPreviewDataUrl(dataUrl);
    setMode('preview');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setCorruptError(null);
    setCameraError(null);
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const dataUrl = await fileToDataUrl(file);
      stopCamera();
      setPreviewDataUrl(dataUrl);
      setMode('preview');
    } catch (err) {
      if (err instanceof CorruptImageError) {
        setCorruptError(t.capture.corruptErrorBody);
      } else {
        setCorruptError(t.capture.corruptErrorBody);
      }
    }
  };

  const handleBatchFilesSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 20);
    e.target.value = '';
    if (files.length === 0) return;

    const newItems: BatchQueueItem[] = [];
    const newSources: Record<string, { file?: File; dataUrl?: string }> = {};

    files.forEach((file, idx) => {
      const id = `batch_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`;
      newItems.push({
        id,
        fileName: file.name || `Image ${idx + 1}`,
        status: 'queued',
      });
      newSources[id] = { file };
    });

    setBatchQueue((prev) => [...prev, ...newItems].slice(0, 20));
    setBatchSources((prev) => ({ ...prev, ...newSources }));
  };

  const handleLoadSampleBatch = () => {
    const newItems: BatchQueueItem[] = [];
    const newSources: Record<string, { file?: File; dataUrl?: string }> = {};

    SAMPLE_IDS.forEach((diseaseId, idx) => {
      const id = `sample_batch_${Date.now()}_${idx}`;
      const dataUrl = generateOfflineSpecimenImage(diseaseId);
      newItems.push({
        id,
        fileName: `${t.diseaseNames[diseaseId]}.jpg`,
        previewUrl: dataUrl,
        status: 'queued',
      });
      newSources[id] = { dataUrl };
    });

    setBatchQueue(newItems);
    setBatchSources(newSources);
  };

  const handleRunBatch = async () => {
    const queued = batchQueue.filter((item) => item.status === 'queued');
    if (queued.length === 0 || isBatchRunning) return;

    setIsBatchRunning(true);
    try {
      const payload = queued.map((item) => ({
        id: item.id,
        fileName: item.fileName,
        file: batchSources[item.id]?.file,
        dataUrl: batchSources[item.id]?.dataUrl,
      }));

      await onBatchAnalyzeFiles(payload, (id, patch) => {
        setBatchQueue((prev) =>
          prev.map((row) => (row.id === id ? { ...row, ...patch } : row))
        );
      });
    } finally {
      setIsBatchRunning(false);
    }
  };

  const handleSampleSelect = (diseaseId: DiseaseId) => {
    setCorruptError(null);
    setCameraError(null);
    stopCamera();
    const specimen = generateOfflineSpecimenImage(diseaseId);
    setPreviewDataUrl(specimen);
    setMode('preview');
  };

  const handleRetake = () => {
    setPreviewDataUrl(null);
    setCorruptError(null);
    setMode('select');
  };

  const processedCount = batchQueue.filter((b) => b.status === 'done').length;
  const alertCount = batchQueue.filter(
    (b) => b.status === 'done' && b.record && !b.record.isInconclusive && b.record.diseaseId !== 'normal'
  ).length;
  const errorOrInconclusiveCount = batchQueue.filter(
    (b) => b.status === 'error' || (b.status === 'done' && b.record?.isInconclusive)
  ).length;

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-[#14201A]">{t.capture.title}</h1>
          <p className="mt-1 text-sm text-[#5A6860]">{t.capture.subtitle}</p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-[#ECEFE9] rounded-xl">
          <button
            type="button"
            onClick={() => {
              setScanTab('single');
            }}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              scanTab === 'single' ? 'bg-white text-[#14201A] shadow-xs' : 'text-[#4A5951]'
            }`}
          >
            {t.capture.singleMode}
          </button>
          <button
            type="button"
            onClick={() => {
              stopCamera();
              setScanTab('batch');
            }}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              scanTab === 'batch' ? 'bg-white text-[#14201A] shadow-xs' : 'text-[#4A5951]'
            }`}
          >
            {t.capture.batchMode}
          </button>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      <input
        ref={batchInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleBatchFilesSelected}
        className="hidden"
      />

      {scanTab === 'batch' ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <button
              type="button"
              disabled={isBatchRunning}
              onClick={() => batchInputRef.current?.click()}
              className="bg-white rounded-2xl border border-[#E2E6E0] p-5 text-left hover:border-[#1B6B4A] transition-colors flex items-center gap-4 cursor-pointer disabled:opacity-50"
            >
              <div className="w-11 h-11 rounded-xl bg-[#E8F2EC] text-[#1B6B4A] flex items-center justify-center shrink-0">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-[#14201A]">{t.capture.batchSelectBtn}</div>
                <div className="text-xs text-[#5A6860] mt-0.5">JPG, PNG, WEBP · Max 20</div>
              </div>
            </button>

            <button
              type="button"
              disabled={isBatchRunning}
              onClick={handleLoadSampleBatch}
              className="bg-white rounded-2xl border border-[#E2E6E0] p-5 text-left hover:border-[#1B6B4A] transition-colors flex items-center gap-4 cursor-pointer disabled:opacity-50"
            >
              <div className="w-11 h-11 rounded-xl bg-[#F0F3F0] text-[#14201A] flex items-center justify-center shrink-0">
                <FlaskConical className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-[#14201A]">{t.capture.batchSampleBtn}</div>
                <div className="text-xs text-[#5A6860] mt-0.5">6 reference specimens</div>
              </div>
            </button>
          </div>

          {batchQueue.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E2E6E0] p-8 text-center text-sm text-[#5A6860]">
              {t.capture.batchEmptyHint}
            </div>
          ) : (
            <>
              {(processedCount > 0 || errorOrInconclusiveCount > 0) && (
                <div className="bg-white rounded-2xl border border-[#E2E6E0] p-5">
                  <div className="text-xs font-bold text-[#14201A] mb-3">
                    {t.capture.batchSummaryTitle}
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <div className="text-xs text-[#5A6860]">{t.capture.batchProcessedLabel}</div>
                      <div className="mt-1 text-xl font-bold font-mono tabular-nums text-[#14201A]">
                        {processedCount}/{batchQueue.length}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-[#5A6860]">{t.capture.batchAlertsLabel}</div>
                      <div className="mt-1 text-xl font-bold font-mono tabular-nums text-amber-700">
                        {alertCount}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-[#5A6860]">{t.capture.batchErrorsLabel}</div>
                      <div className="mt-1 text-xl font-bold font-mono tabular-nums text-slate-600">
                        {errorOrInconclusiveCount}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="bg-white rounded-2xl border border-[#E2E6E0] overflow-hidden">
                <div className="px-5 py-3.5 border-b border-[#ECEFE9] flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#14201A]">
                    {t.capture.batchQueueTitle} ({batchQueue.length})
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isBatchRunning}
                      onClick={() => {
                        setBatchQueue([]);
                        setBatchSources({});
                      }}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#D4DBD5] text-xs font-semibold text-[#4A5951] hover:text-[#14201A] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{t.capture.batchClearBtn}</span>
                    </button>

                    {batchQueue.some((b) => b.status === 'queued') && (
                      <button
                        type="button"
                        disabled={isBatchRunning}
                        onClick={handleRunBatch}
                        className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#1B6B4A] text-white text-xs font-semibold hover:bg-[#15573B] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-55"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>
                          {isBatchRunning ? t.capture.batchRunning : t.capture.batchRunBtn}
                        </span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="divide-y divide-[#ECEFE9]">
                  {batchQueue.map((item) => (
                    <div
                      key={item.id}
                      className="px-5 py-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        {item.record?.thumbnailDataUrl || item.previewUrl ? (
                          <img
                            src={item.record?.thumbnailDataUrl || item.previewUrl}
                            alt={item.fileName}
                            referrerPolicy="no-referrer"
                            className="w-11 h-11 rounded-xl object-cover border border-[#E2E6E0] shrink-0"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-xl bg-[#F0F3F0] flex items-center justify-center shrink-0">
                            <ImageIcon className="w-5 h-5 text-[#7A8780]" />
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-semibold text-[#14201A] truncate">
                            {item.record
                              ? item.record.isInconclusive
                                ? t.result.inconclusiveTitle
                                : t.diseaseNames[item.record.diseaseId]
                              : item.fileName}
                          </div>
                          <div className="mt-0.5 text-xs text-[#5A6860] flex flex-wrap items-center gap-2">
                            {item.status === 'queued' && <span>Queued · {item.fileName}</span>}
                            {item.status === 'analyzing' && (
                              <span className="text-[#1B6B4A] font-medium">
                                {t.capture.analyzing}
                              </span>
                            )}
                            {item.status === 'error' && (
                              <span className="text-red-700 font-medium">
                                {item.errorMessage || t.capture.corruptErrorTitle}
                              </span>
                            )}
                            {item.status === 'done' && item.record && (
                              <>
                                <SeverityIndicator
                                  severity={item.record.severity}
                                  label={t.severities[item.record.severity]}
                                  isInconclusive={item.record.isInconclusive}
                                  inconclusiveLabel={t.history.filterInconclusive}
                                />
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">
                                  {item.record.confidence}%
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="truncate max-w-[140px]">{item.fileName}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {item.record && (
                        <button
                          type="button"
                          onClick={() => onOpenScan(item.record!)}
                          aria-label={t.result.detailTitle}
                          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#1B6B4A] hover:bg-[#E8F2EC] cursor-pointer"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      ) : (
        <>
          {corruptError && (
            <div
              role="alert"
              className="rounded-2xl border border-red-200 bg-red-50 p-4 flex items-start gap-3"
            >
              <AlertTriangle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
              <div className="text-sm">
                <div className="font-semibold text-red-900">{t.capture.corruptErrorTitle}</div>
                <p className="mt-1 text-red-800 leading-relaxed">{corruptError}</p>
              </div>
            </div>
          )}

          {cameraError && (
            <div
              role="alert"
              className="rounded-2xl border border-amber-200 bg-amber-50 p-5 space-y-3"
            >
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-bold text-amber-950">
                    {t.capture.permissionDeniedTitle}
                  </h2>
                  <p className="mt-1 text-sm text-amber-900 leading-relaxed">
                    {t.capture.permissionDeniedBody}
                  </p>
                  <p className="mt-2 text-xs text-amber-800 leading-relaxed">
                    {t.capture.permissionSettingsTip}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => startCamera(facingMode)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-900 text-white text-xs font-semibold hover:bg-amber-950 transition-colors cursor-pointer"
                >
                  {t.capture.permissionRetry}
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-amber-300 bg-white text-amber-950 text-xs font-semibold hover:bg-amber-100/60 transition-colors cursor-pointer"
                >
                  {t.capture.chooseGallery}
                </button>
              </div>
            </div>
          )}

          {mode === 'select' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => startCamera(facingMode)}
                  className="bg-white rounded-2xl border border-[#E2E6E0] p-6 text-left hover:border-[#1B6B4A] transition-colors flex flex-col justify-between min-h-[156px] cursor-pointer"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#E8F2EC] text-[#1B6B4A] flex items-center justify-center">
                    <Camera className="w-6 h-6" />
                  </div>
                  <div className="mt-4">
                    <div className="text-base font-bold text-[#14201A]">{t.capture.takePhoto}</div>
                    <div className="mt-1 text-xs text-[#5A6860]">{t.capture.cameraActiveTip}</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-white rounded-2xl border border-[#E2E6E0] p-6 text-left hover:border-[#1B6B4A] transition-colors flex flex-col justify-between min-h-[156px] cursor-pointer"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#F0F3F0] text-[#14201A] flex items-center justify-center">
                    <ImageIcon className="w-6 h-6" />
                  </div>
                  <div className="mt-4">
                    <div className="text-base font-bold text-[#14201A]">
                      {t.capture.chooseGallery}
                    </div>
                    <div className="mt-1 text-xs text-[#5A6860]">JPG, PNG, WEBP · 100% offline</div>
                  </div>
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-[#E2E6E0] p-5">
                <button
                  type="button"
                  onClick={() => setShowSamples((v) => !v)}
                  className="w-full min-h-[44px] flex items-center justify-between text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <FlaskConical className="w-4 h-4 text-[#1B6B4A] shrink-0" />
                    <span className="text-sm font-semibold text-[#14201A]">
                      {t.capture.trySample}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-[#1B6B4A]">
                    {showSamples ? 'Hide' : 'Open'}
                  </span>
                </button>

                {showSamples && (
                  <div className="mt-3 pt-3 border-t border-[#ECEFE9]">
                    <p className="text-xs text-[#5A6860] mb-3">{t.capture.sampleSubtitle}</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {SAMPLE_IDS.map((id) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => handleSampleSelect(id)}
                          className="min-h-[44px] px-3 py-2 rounded-xl border border-[#E2E6E0] bg-[#F7F8F6] text-xs font-medium text-[#14201A] hover:border-[#1B6B4A] text-left truncate transition-colors cursor-pointer"
                        >
                          {t.diseaseNames[id]}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {mode === 'camera' && (
            <div className="bg-[#14201A] rounded-2xl overflow-hidden border border-[#24362D]">
              <div className="relative aspect-[4/3] bg-black flex items-center justify-center">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div className="w-52 h-52 sm:w-64 sm:h-64 border-2 border-white/75 rounded-2xl shadow-[0_0_0_9999px_rgba(0,0,0,0.32)]" />
                </div>
                <div className="pointer-events-none absolute bottom-3 left-0 right-0 text-center">
                  <span className="px-3 py-1 rounded-lg bg-black/60 text-white text-xs font-medium">
                    {t.capture.cameraActiveTip}
                  </span>
                </div>
              </div>

              <div className="p-4 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    stopCamera();
                    setMode('select');
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-white/10 text-white text-xs font-medium hover:bg-white/15 cursor-pointer"
                >
                  {t.history.cancel}
                </button>

                <button
                  type="button"
                  onClick={handleCaptureFrame}
                  className="min-h-[48px] px-6 py-2.5 rounded-xl bg-[#278A61] text-white text-sm font-semibold hover:bg-[#1F7350] active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span>{t.capture.captureShutter}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const next = facingMode === 'environment' ? 'user' : 'environment';
                    setFacingMode(next);
                    startCamera(next);
                  }}
                  aria-label={t.capture.switchCamera}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/15 cursor-pointer"
                >
                  <SwitchCamera className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {mode === 'preview' && previewDataUrl && (
            <div className="bg-white rounded-2xl border border-[#E2E6E0] overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#ECEFE9]">
                <h2 className="text-sm font-bold text-[#14201A]">{t.capture.confirmTitle}</h2>
                <p className="text-xs text-[#5A6860] mt-0.5">{t.capture.confirmTips}</p>
              </div>

              <div className="bg-[#14201A] flex items-center justify-center p-4">
                <img
                  src={previewDataUrl}
                  alt={t.capture.confirmTitle}
                  referrerPolicy="no-referrer"
                  className="max-h-[380px] w-auto rounded-xl object-contain"
                />
              </div>

              <div className="p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={isAnalyzing}
                    onClick={handleRetake}
                    className="flex-1 sm:flex-none min-h-[44px] px-4 py-2 rounded-xl border border-[#D4DBD5] bg-white text-xs font-semibold text-[#14201A] hover:bg-[#F7F8F6] inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>{t.capture.retake}</span>
                  </button>
                  <button
                    type="button"
                    disabled={isAnalyzing}
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 sm:flex-none min-h-[44px] px-4 py-2 rounded-xl border border-[#D4DBD5] bg-white text-xs font-semibold text-[#14201A] hover:bg-[#F7F8F6] inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <ImageIcon className="w-4 h-4" />
                    <span>{t.capture.chooseAnother}</span>
                  </button>
                </div>

                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => onAnalyzeImage(previewDataUrl)}
                  className="min-h-[48px] px-6 py-2.5 rounded-xl bg-[#1B6B4A] text-white text-sm font-semibold hover:bg-[#15573B] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <Check className="w-4 h-4" />
                  <span>{isAnalyzing ? t.capture.analyzing : t.capture.analyzeBtn}</span>
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
