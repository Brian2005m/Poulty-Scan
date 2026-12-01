import { LanguageCode, ScanRecord } from '../types/poultry';

const DB_NAME = 'poultry_scan_offline_db';
const DB_VERSION = 1;
const STORE_NAME = 'scans';
const LANG_KEY = 'poultryscan_language';
const FALLBACK_SCANS_KEY = 'poultryscan_scans_fallback';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('timestamp', 'timestamp', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function readFallbackScans(): ScanRecord[] {
  try {
    const raw = localStorage.getItem(FALLBACK_SCANS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeFallbackScans(records: ScanRecord[]): void {
  try {
    localStorage.setItem(FALLBACK_SCANS_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors in fallback mode
  }
}

export async function getAllScans(): Promise<ScanRecord[]> {
  try {
    const db = await openDB();
    return await new Promise<ScanRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const rows = (req.result as ScanRecord[]) || [];
        rows.sort((a, b) => b.timestamp - a.timestamp);
        resolve(rows);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return readFallbackScans().sort((a, b) => b.timestamp - a.timestamp);
  }
}

export async function saveScanRecord(record: ScanRecord): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const existing = readFallbackScans().filter((r) => r.id !== record.id);
    writeFallbackScans([record, ...existing]);
  }
}

export async function deleteScanRecords(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      for (const id of ids) {
        store.delete(id);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const idSet = new Set(ids);
    writeFallbackScans(readFallbackScans().filter((r) => !idSet.has(r.id)));
  }
}

export async function clearAllScans(): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    writeFallbackScans([]);
  }
}

export function loadSavedLanguage(): LanguageCode {
  try {
    const v = localStorage.getItem(LANG_KEY);
    if (v === 'en' || v === 'sw') return v;
  } catch {
    // ignore
  }
  return 'en';
}

export function saveLanguage(lang: LanguageCode): void {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    // ignore
  }
}
