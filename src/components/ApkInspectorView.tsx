import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  FileArchive,
  FileCode2,
  FolderOpen,
  Image as ImageIcon,
  Laptop,
  Search,
  ShieldCheck,
  Smartphone,
  Upload,
} from 'lucide-react';
import { TranslationBundle } from '../data/i18n';
import {
  ApkEntry,
  ApkEntryCategory,
  ApkInspectionResult,
  extractPrintableStrings,
  inspectApkBuffer,
  readApkEntryBytes,
} from '../utils/apkInspector';

interface ApkInspectorViewProps {
  t: TranslationBundle;
}

type CategoryTab = 'all' | ApkEntryCategory;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function isImagePath(name: string): boolean {
  return /\.(png|jpg|jpeg|webp|svg|gif)$/i.test(name);
}

function isTextPath(name: string): boolean {
  return /\.(html|htm|js|mjs|css|json|webmanifest|txt|svg|properties|pro|mf|sf)$/i.test(name);
}

function getMimeType(name: string): string {
  const lower = name.toLowerCase();
  if (lower.endsWith('.svg')) return 'image/svg+xml';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.webp')) return 'image/webp';
  return 'application/octet-stream';
}

export const ApkInspectorView: React.FC<ApkInspectorViewProps> = ({ t }) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apkBuffer, setApkBuffer] = useState<ArrayBuffer | null>(null);
  const [inspection, setInspection] = useState<ApkInspectionResult | null>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryTab>('all');

  const [selectedEntry, setSelectedEntry] = useState<ApkEntry | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [previewText, setPreviewText] = useState<string | null>(null);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
  const [previewStrings, setPreviewStrings] = useState<string[] | null>(null);

  useEffect(() => {
    return () => {
      if (previewImageUrl) URL.revokeObjectURL(previewImageUrl);
    };
  }, [previewImageUrl]);

  const handleLoadFile = async (file: File) => {
    setLoading(true);
    setError(null);
    setSelectedEntry(null);
    setPreviewText(null);
    setPreviewStrings(null);
    if (previewImageUrl) {
      URL.revokeObjectURL(previewImageUrl);
      setPreviewImageUrl(null);
    }

    try {
      const buffer = await file.arrayBuffer();
      const parsed = await inspectApkBuffer(buffer, file.name);
      setApkBuffer(buffer);
      setInspection(parsed);
      setCategory('all');
      setQuery('');

      // Auto-preview the app's packaged capacitor.config.json or index.html if present
      const defaultEntry =
        parsed.entries.find((e) => e.name === 'assets/capacitor.config.json') ||
        parsed.entries.find((e) => e.name === 'assets/public/index.html') ||
        parsed.entries[0] ||
        null;
      if (defaultEntry) {
        await handlePreviewEntry(buffer, defaultEntry);
      }
    } catch (err) {
      setInspection(null);
      setApkBuffer(null);
      setError(err instanceof Error ? err.message : t.apk.invalidArchive);
    } finally {
      setLoading(false);
    }
  };

  const handlePreviewEntry = async (bufferSource: ArrayBuffer, entry: ApkEntry) => {
    setSelectedEntry(entry);
    setPreviewLoading(true);
    setPreviewError(null);
    setPreviewText(null);
    setPreviewStrings(null);
    if (previewImageUrl) {
      URL.revokeObjectURL(previewImageUrl);
      setPreviewImageUrl(null);
    }

    try {
      const rawBytes = await readApkEntryBytes(bufferSource, entry);

      if (isImagePath(entry.name)) {
        const copy = new Uint8Array(rawBytes.byteLength);
        copy.set(rawBytes);
        const blob = new Blob([copy.buffer], { type: getMimeType(entry.name) });
        setPreviewImageUrl(URL.createObjectURL(blob));
      } else if (isTextPath(entry.name)) {
        const text = new TextDecoder('utf-8', { fatal: false }).decode(rawBytes);
        const MAX_CHARS = 32000;
        setPreviewText(
          text.length > MAX_CHARS
            ? `${text.slice(0, MAX_CHARS)}\n\n... (${formatBytes(text.length - MAX_CHARS)} truncated for preview)`
            : text
        );
      } else {
        setPreviewStrings(extractPrintableStrings(rawBytes.subarray(0, 128 * 1024), 120));
      }
    } catch (err) {
      setPreviewError(err instanceof Error ? err.message : t.apk.previewError);
    } finally {
      setPreviewLoading(false);
    }
  };

  const filteredEntries = useMemo(() => {
    if (!inspection) return [];
    const q = query.trim().toLowerCase();
    return inspection.entries.filter((entry) => {
      if (category !== 'all' && entry.category !== category) return false;
      if (!q) return true;
      return entry.name.toLowerCase().includes(q);
    });
  }, [inspection, category, query]);

  const categoryTabs: { id: CategoryTab; label: string }[] = [
    { id: 'all', label: t.apk.catAll },
    { id: 'web_assets', label: t.apk.catWeb },
    { id: 'manifest', label: t.apk.catManifest },
    { id: 'dex', label: t.apk.catDex },
    { id: 'resources', label: t.apk.catResources },
    { id: 'signature', label: t.apk.catSignature },
    { id: 'native_libs', label: t.apk.catNative },
  ];

  return (
    <div className="space-y-5">
      {/* Header + Apple/Mac Guidance */}
      <section className="bg-white rounded-2xl border border-[#E2E6E0] p-5 md:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B6B4A]">
              <Laptop className="w-4 h-4 shrink-0" />
              <span>{t.apk.sectionTag}</span>
            </div>
            <h1 className="mt-1.5 text-xl md:text-2xl font-bold text-[#14201A]">
              {t.apk.title}
            </h1>
            <p className="mt-1 text-sm text-[#5A6860] leading-relaxed max-w-2xl">
              {t.apk.subtitle}
            </p>
          </div>

          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".apk,.zip,application/vnd.android.package-archive,application/zip"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleLoadFile(file);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              disabled={loading}
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#1B6B4A] text-white text-xs font-semibold hover:bg-[#15573B] inline-flex items-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              <Upload className="w-4 h-4 shrink-0" />
              <span>{loading ? t.apk.loadingBtn : t.apk.chooseApkBtn}</span>
            </button>
          </div>
        </div>

        {/* Built-in Android Release Spec Matrix */}
        <div className="pt-4 border-t border-[#ECEFE9] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="rounded-xl border border-[#E2E6E0] bg-[#F7F8F6] p-3">
            <div className="text-[#5A6860] flex items-center gap-1.5">
              <Smartphone className="w-3.5 h-3.5 text-[#1B6B4A]" />
              <span>{t.apk.specAndroidRange}</span>
            </div>
            <div className="mt-1 font-bold font-mono tabular-nums text-[#14201A]">
              Android 7.0 – 17 (API 24–37)
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E6E0] bg-[#F7F8F6] p-3">
            <div className="text-[#5A6860]">{t.apk.specPackageId}</div>
            <div className="mt-1 font-bold font-mono text-[#14201A]">com.poultryscan.app</div>
          </div>

          <div className="rounded-xl border border-[#E2E6E0] bg-[#F7F8F6] p-3">
            <div className="text-[#5A6860]">{t.apk.specSigning}</div>
            <div className="mt-1 font-bold text-[#14201A]">APK v1 + v2 + v3 (Universal)</div>
          </div>

          <div className="rounded-xl border border-[#E2E6E0] bg-[#F7F8F6] p-3">
            <div className="text-[#5A6860]">{t.apk.specAppleNoteLabel}</div>
            <div className="mt-1 font-semibold text-[#1B6B4A]">{t.apk.specAppleNoteValue}</div>
          </div>
        </div>
      </section>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-800">
          {error}
        </div>
      )}

      {/* Drop Prompt Before APK Loaded */}
      {!inspection && (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files?.[0];
            if (file) handleLoadFile(file);
          }}
          className="bg-white rounded-2xl border-2 border-dashed border-[#CBD4CD] p-10 text-center space-y-3"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#E8F2EC] text-[#1B6B4A] flex items-center justify-center mx-auto">
            <FileArchive className="w-6 h-6" />
          </div>
          <h2 className="text-base font-bold text-[#14201A]">{t.apk.emptyTitle}</h2>
          <p className="text-xs text-[#5A6860] max-w-md mx-auto leading-relaxed">
            {t.apk.emptyDesc}
          </p>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[44px] px-5 py-2 rounded-xl border border-[#D4DBD5] bg-[#F7F8F6] text-xs font-semibold text-[#14201A] hover:bg-[#ECEFE9] inline-flex items-center gap-2 cursor-pointer"
          >
            <FolderOpen className="w-4 h-4 text-[#1B6B4A]" />
            <span>{t.apk.chooseApkBtn}</span>
          </button>
        </div>
      )}

      {/* Inspected APK Overview & Contents */}
      {inspection && apkBuffer && (
        <>
          <section className="bg-white rounded-2xl border border-[#E2E6E0] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#1B6B4A] shrink-0" />
                <h2 className="text-base font-bold text-[#14201A]">{inspection.fileName}</h2>
              </div>
              <span className="text-xs font-mono tabular-nums text-[#5A6860]">
                {formatBytes(inspection.fileSize)} · {inspection.totalEntries} {t.apk.filesCountLabel}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs border-y border-[#ECEFE9] py-3.5">
              <div>
                <div className="text-[#5A6860]">{t.apk.uncompressedLabel}</div>
                <div className="mt-0.5 font-mono tabular-nums font-bold text-[#14201A]">
                  {formatBytes(inspection.totalUncompressedBytes)}
                </div>
              </div>
              <div>
                <div className="text-[#5A6860]">{t.apk.webAssetsLabel}</div>
                <div className="mt-0.5 font-mono tabular-nums font-bold text-[#14201A]">
                  {inspection.webAssetsCount}
                </div>
              </div>
              <div>
                <div className="text-[#5A6860]">{t.apk.dexLabel}</div>
                <div className="mt-0.5 font-mono tabular-nums font-bold text-[#14201A]">
                  {inspection.dexFiles.length} ({inspection.signatureFiles.length} {t.apk.sigFilesLabel})
                </div>
              </div>
              <div>
                <div className="text-[#5A6860]">{t.apk.manifestCheckLabel}</div>
                <div className="mt-0.5 font-semibold text-[#1B6B4A] flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>
                    {inspection.hasAndroidManifest ? t.apk.verifiedPresent : t.apk.missingLabel}
                  </span>
                </div>
              </div>
            </div>

            {inspection.sha256 && (
              <div className="text-xs">
                <span className="text-[#5A6860]">SHA-256: </span>
                <span className="font-mono break-all text-[#14201A]">{inspection.sha256}</span>
              </div>
            )}
          </section>

          {/* File Explorer + Content Preview Split */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E2E6E0] overflow-hidden flex flex-col">
              <div className="p-3.5 border-b border-[#ECEFE9] space-y-2.5">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#5A6860] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t.apk.searchPlaceholder}
                    className="w-full min-h-[42px] pl-9 pr-3 py-1.5 rounded-xl border border-[#D4DBD5] bg-[#F7F8F6] text-xs text-[#14201A] focus:outline-none focus:border-[#1B6B4A] focus:bg-white"
                  />
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                  {categoryTabs.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setCategory(tab.id)}
                      className={`min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                        category === tab.id
                          ? 'bg-[#14201A] text-white'
                          : 'bg-[#F7F8F6] text-[#4A5951] hover:text-[#14201A]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="max-h-[460px] overflow-y-auto divide-y divide-[#ECEFE9]">
                {filteredEntries.length === 0 ? (
                  <div className="p-6 text-center text-xs text-[#5A6860]">
                    {t.apk.noEntriesMatch}
                  </div>
                ) : (
                  filteredEntries.map((entry) => {
                    const active = selectedEntry?.name === entry.name;
                    return (
                      <button
                        key={entry.name}
                        type="button"
                        onClick={() => handlePreviewEntry(apkBuffer, entry)}
                        className={`w-full px-4 py-2.5 text-left transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                          active ? 'bg-[#E8F2EC]' : 'hover:bg-[#F7F8F6]'
                        }`}
                      >
                        <div className="min-w-0 flex items-center gap-2">
                          {isImagePath(entry.name) ? (
                            <ImageIcon className="w-3.5 h-3.5 text-[#1B6B4A] shrink-0" />
                          ) : (
                            <FileCode2 className="w-3.5 h-3.5 text-[#5A6860] shrink-0" />
                          )}
                          <span className="text-xs font-mono text-[#14201A] truncate">
                            {entry.name}
                          </span>
                        </div>
                        <span className="text-[11px] font-mono tabular-nums text-[#5A6860] shrink-0">
                          {formatBytes(entry.uncompressedSize)}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Content Preview Panel */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2E6E0] p-5 flex flex-col">
              {!selectedEntry ? (
                <div className="flex-1 flex items-center justify-center text-xs text-[#5A6860] py-16">
                  {t.apk.selectFileHint}
                </div>
              ) : (
                <div className="space-y-3 flex-1 flex flex-col min-h-0">
                  <div className="pb-3 border-b border-[#ECEFE9] flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-mono font-bold text-[#14201A] break-all">
                      {selectedEntry.name}
                    </div>
                    <div className="text-[11px] font-mono tabular-nums text-[#5A6860]">
                      {formatBytes(selectedEntry.compressedSize)} /{' '}
                      {formatBytes(selectedEntry.uncompressedSize)}
                    </div>
                  </div>

                  {previewLoading && (
                    <div className="py-12 text-center text-xs text-[#5A6860]">
                      {t.apk.decompressing}
                    </div>
                  )}

                  {previewError && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                      {previewError}
                    </div>
                  )}

                  {previewImageUrl && (
                    <div className="flex-1 rounded-xl border border-[#ECEFE9] bg-[#F7F8F6] p-6 flex items-center justify-center">
                      <img
                        src={previewImageUrl}
                        alt={selectedEntry.name}
                        className="max-h-[340px] max-w-full object-contain"
                      />
                    </div>
                  )}

                  {previewText !== null && (
                    <pre className="flex-1 max-h-[380px] overflow-auto rounded-xl border border-[#E2E6E0] bg-[#14201A] text-[#E6EDE8] p-4 text-[11px] font-mono leading-relaxed whitespace-pre-wrap break-words">
                      {previewText}
                    </pre>
                  )}

                  {previewStrings !== null && (
                    <div className="space-y-2 flex-1 flex flex-col min-h-0">
                      <div className="text-xs font-semibold text-[#5A6860]">
                        {t.apk.binaryStringsNote}
                      </div>
                      <pre className="flex-1 max-h-[350px] overflow-auto rounded-xl border border-[#E2E6E0] bg-[#F7F8F6] text-[#14201A] p-4 text-[11px] font-mono leading-relaxed whitespace-pre-wrap break-words">
                        {previewStrings.join('\n')}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
};
