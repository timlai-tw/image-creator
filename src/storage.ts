import type { AppSettings, GeneratedImageHistoryEntry, Secrets } from './types';

const SETTINGS_KEY = 'local-image.settings';
const SECRETS_KEY = 'local-image.secrets';
const DB_NAME = 'local-image.history';
const STORE_NAME = 'generated-images';
const DB_VERSION = 1;
export const HISTORY_LIMIT = 36;

export const defaultSettings: AppSettings = {
  provider: 'openai',
  openaiBaseUrl: 'https://api.openai.com/v1',
  openaiModel: 'gpt-image-2',
  azureEndpoint: '',
  azureAuthMode: 'api-key',
  geminiApiEndpoint: 'https://generativelanguage.googleapis.com/v1beta',
  geminiApiModel: 'gemini-3-pro-image-preview',
  geminiAspectRatio: '1:1',
  geminiImageSize: '1K',
  size: '1024x1024',
  quality: 'medium',
  count: 1,
  format: 'png',
  background: 'auto',
  compression: 100,
  moderation: 'auto',
  limitReferenceImageLongSide: true,
  selectedStyles: []
};

export const defaultSecrets: Secrets = {
  openaiApiKey: '',
  azureApiKey: '',
  geminiApiKey: ''
};

export function loadSettings(): AppSettings {
  return readJson<AppSettings>(SETTINGS_KEY, defaultSettings);
}

export function saveSettings(settings: AppSettings): void {
  writeJson(SETTINGS_KEY, settings);
}

export function loadSecrets(): Secrets {
  return readJson<Secrets>(SECRETS_KEY, defaultSecrets);
}

export function saveSecrets(secrets: Secrets): void {
  writeJson(SECRETS_KEY, secrets);
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : structuredClone(fallback);
  } catch (error) {
    throw new Error(`無法讀取本機設定：${getMessage(error)}`);
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    throw new Error(`無法保存本機設定：${getMessage(error)}`);
  }
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('createdAt', 'createdAt');
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new Error(`無法開啟歷史紀錄資料庫：${request.error?.message ?? '未知錯誤'}`));
  });
}

export async function getHistory(): Promise<GeneratedImageHistoryEntry[]> {
  const db = await openDb();
  return transaction<GeneratedImageHistoryEntry[]>(db, 'readonly', (store, resolve, reject) => {
    const request = store.getAll();
    request.onsuccess = () => {
      resolve((request.result as GeneratedImageHistoryEntry[]).sort((a, b) => b.createdAt - a.createdAt));
      db.close();
    };
    request.onerror = () => {
      reject(new Error(`無法讀取歷史紀錄：${request.error?.message ?? '未知錯誤'}`));
      db.close();
    };
  });
}

export async function addHistory(entries: GeneratedImageHistoryEntry[]): Promise<void> {
  const db = await openDb();
  await transaction<void>(db, 'readwrite', (store, resolve, reject) => {
    for (const entry of entries) {
      store.put(entry);
    }
    store.transaction.oncomplete = () => {
      resolve();
      db.close();
    };
    store.transaction.onerror = () => {
      reject(new Error(`無法寫入歷史紀錄：${store.transaction.error?.message ?? '未知錯誤'}`));
      db.close();
    };
  });
  await trimHistory();
}

export async function deleteHistory(id: string): Promise<void> {
  const db = await openDb();
  await transaction<void>(db, 'readwrite', (store, resolve, reject) => {
    const request = store.delete(id);
    request.onsuccess = () => {
      resolve();
      db.close();
    };
    request.onerror = () => {
      reject(new Error(`無法刪除歷史紀錄：${request.error?.message ?? '未知錯誤'}`));
      db.close();
    };
  });
}

export async function clearHistory(): Promise<void> {
  const db = await openDb();
  await transaction<void>(db, 'readwrite', (store, resolve, reject) => {
    const request = store.clear();
    request.onsuccess = () => {
      resolve();
      db.close();
    };
    request.onerror = () => {
      reject(new Error(`無法清除歷史紀錄：${request.error?.message ?? '未知錯誤'}`));
      db.close();
    };
  });
}

async function trimHistory(): Promise<void> {
  const all = await getHistory();
  const overflow = all.slice(HISTORY_LIMIT);
  if (overflow.length === 0) return;
  const db = await openDb();
  await transaction<void>(db, 'readwrite', (store, resolve, reject) => {
    for (const entry of overflow) {
      store.delete(entry.id);
    }
    store.transaction.oncomplete = () => {
      resolve();
      db.close();
    };
    store.transaction.onerror = () => {
      reject(new Error(`無法整理歷史紀錄：${store.transaction.error?.message ?? '未知錯誤'}`));
      db.close();
    };
  });
}

function transaction<T>(
  db: IDBDatabase,
  mode: IDBTransactionMode,
  executor: (store: IDBObjectStore, resolve: (value: T) => void, reject: (reason?: unknown) => void) => void
): Promise<T> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, mode);
    const store = tx.objectStore(STORE_NAME);
    executor(store, resolve, reject);
  });
}

export function getHistoryUsage(entries: GeneratedImageHistoryEntry[]): { count: number; bytes: number } {
  return {
    count: entries.length,
    bytes: entries.reduce((sum, entry) => sum + (entry.sizeBytes || entry.blob?.size || 0), 0)
  };
}

export function getMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
