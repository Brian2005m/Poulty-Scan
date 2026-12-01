export type ApkEntryCategory =
  | 'manifest'
  | 'web_assets'
  | 'dex'
  | 'resources'
  | 'signature'
  | 'native_libs'
  | 'other';

export interface ApkEntry {
  name: string;
  compressedSize: number;
  uncompressedSize: number;
  compressionMethod: number;
  localHeaderOffset: number;
  crc32: number;
  category: ApkEntryCategory;
}

export interface ApkInspectionResult {
  fileName: string;
  fileSize: number;
  sha256: string;
  totalEntries: number;
  totalUncompressedBytes: number;
  hasAndroidManifest: boolean;
  hasResourcesArsc: boolean;
  dexFiles: string[];
  signatureFiles: string[];
  nativeAbis: string[];
  webAssetsCount: number;
  entries: ApkEntry[];
}

const EOCD_SIGNATURE = 0x06054b50;
const CENTRAL_DIR_SIGNATURE = 0x02014b50;
const LOCAL_FILE_SIGNATURE = 0x04034b50;

function classifyEntry(name: string): ApkEntryCategory {
  if (name === 'AndroidManifest.xml') return 'manifest';
  if (name.startsWith('assets/')) return 'web_assets';
  if (/^classes\d*\.dex$/i.test(name)) return 'dex';
  if (name.startsWith('META-INF/')) return 'signature';
  if (name.startsWith('lib/')) return 'native_libs';
  if (name === 'resources.arsc' || name.startsWith('res/')) return 'resources';
  return 'other';
}

function findEndOfCentralDirectory(view: DataView, byteLength: number): number {
  const minOffset = Math.max(0, byteLength - 65557);
  for (let offset = byteLength - 22; offset >= minOffset; offset--) {
    if (view.getUint32(offset, true) === EOCD_SIGNATURE) {
      return offset;
    }
  }
  return -1;
}

async function computeSha256Hex(buffer: ArrayBuffer): Promise<string> {
  try {
    if (typeof crypto === 'undefined' || !crypto.subtle) return '';
    const digest = await crypto.subtle.digest('SHA-256', buffer);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return '';
  }
}

export async function inspectApkBuffer(
  buffer: ArrayBuffer,
  fileName: string
): Promise<ApkInspectionResult> {
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  const eocdOffset = findEndOfCentralDirectory(view, buffer.byteLength);

  if (eocdOffset < 0) {
    throw new Error('Invalid APK/ZIP archive: End of Central Directory not found.');
  }

  const totalEntries = view.getUint16(eocdOffset + 10, true);
  const centralDirSize = view.getUint32(eocdOffset + 12, true);
  const centralDirOffset = view.getUint32(eocdOffset + 16, true);

  if (centralDirOffset + centralDirSize > buffer.byteLength) {
    throw new Error('Invalid APK/ZIP archive: Central Directory bounds exceed file size.');
  }

  const decoder = new TextDecoder('utf-8');
  const entries: ApkEntry[] = [];
  const dexFiles: string[] = [];
  const signatureFiles: string[] = [];
  const abiSet = new Set<string>();
  let totalUncompressedBytes = 0;
  let hasAndroidManifest = false;
  let hasResourcesArsc = false;
  let webAssetsCount = 0;

  let cursor = centralDirOffset;
  for (let i = 0; i < totalEntries && cursor + 46 <= buffer.byteLength; i++) {
    const sig = view.getUint32(cursor, true);
    if (sig !== CENTRAL_DIR_SIGNATURE) {
      break;
    }

    const compressionMethod = view.getUint16(cursor + 10, true);
    const crc32 = view.getUint32(cursor + 16, true);
    const compressedSize = view.getUint32(cursor + 20, true);
    const uncompressedSize = view.getUint32(cursor + 24, true);
    const fileNameLen = view.getUint16(cursor + 28, true);
    const extraLen = view.getUint16(cursor + 30, true);
    const commentLen = view.getUint16(cursor + 32, true);
    const localHeaderOffset = view.getUint32(cursor + 42, true);

    const nameStart = cursor + 46;
    const nameEnd = nameStart + fileNameLen;
    if (nameEnd > buffer.byteLength) break;

    const name = decoder.decode(bytes.subarray(nameStart, nameEnd));
    cursor = nameEnd + extraLen + commentLen;

    if (name.endsWith('/')) continue;

    const category = classifyEntry(name);
    totalUncompressedBytes += uncompressedSize;

    if (name === 'AndroidManifest.xml') hasAndroidManifest = true;
    if (name === 'resources.arsc') hasResourcesArsc = true;
    if (category === 'dex') dexFiles.push(name);
    if (category === 'signature' && /\.(SF|RSA|DSA|EC)$/i.test(name)) {
      signatureFiles.push(name);
    }
    if (category === 'native_libs') {
      const parts = name.split('/');
      if (parts.length >= 2 && parts[1]) abiSet.add(parts[1]);
    }
    if (name.startsWith('assets/public/')) {
      webAssetsCount += 1;
    }

    entries.push({
      name,
      compressedSize,
      uncompressedSize,
      compressionMethod,
      localHeaderOffset,
      crc32,
      category,
    });
  }

  const sha256 = await computeSha256Hex(buffer);

  return {
    fileName,
    fileSize: buffer.byteLength,
    sha256,
    totalEntries: entries.length,
    totalUncompressedBytes,
    hasAndroidManifest,
    hasResourcesArsc,
    dexFiles,
    signatureFiles,
    nativeAbis: Array.from(abiSet).sort(),
    webAssetsCount,
    entries,
  };
}

export async function readApkEntryBytes(
  buffer: ArrayBuffer,
  entry: ApkEntry
): Promise<Uint8Array> {
  const view = new DataView(buffer);
  const off = entry.localHeaderOffset;

  if (off + 30 > buffer.byteLength || view.getUint32(off, true) !== LOCAL_FILE_SIGNATURE) {
    throw new Error('Could not locate entry local header inside APK.');
  }

  const fileNameLen = view.getUint16(off + 26, true);
  const extraLen = view.getUint16(off + 28, true);
  const dataStart = off + 30 + fileNameLen + extraLen;
  const dataEnd = dataStart + entry.compressedSize;

  if (dataEnd > buffer.byteLength) {
    throw new Error('APK entry payload extends beyond end of archive.');
  }

  const compressed = new Uint8Array(buffer, dataStart, entry.compressedSize);

  if (entry.compressionMethod === 0) {
    return compressed;
  }

  if (entry.compressionMethod === 8) {
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('This browser version does not support in-browser deflate decompression.');
    }
    const stream = new Blob([compressed])
      .stream()
      .pipeThrough(new DecompressionStream('deflate-raw'));
    const decompressedBuffer = await new Response(stream).arrayBuffer();
    return new Uint8Array(decompressedBuffer);
  }

  throw new Error(`Unsupported ZIP compression method (${entry.compressionMethod}).`);
}

export function extractPrintableStrings(bytes: Uint8Array, limit = 160): string[] {
  const results: string[] = [];
  let current = '';
  for (let i = 0; i < bytes.length && results.length < limit; i++) {
    const b = bytes[i];
    if (b >= 32 && b <= 126) {
      current += String.fromCharCode(b);
    } else if (b === 0 && current.length >= 3) {
      // UTF-16LE strings inside compiled Android binary XML
      continue;
    } else {
      if (current.length >= 4) {
        results.push(current);
      }
      current = '';
    }
  }
  if (current.length >= 4 && results.length < limit) {
    results.push(current);
  }
  return Array.from(new Set(results));
}
