import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getDatabase, onValue, ref, set, type DatabaseReference } from 'firebase/database';
import { DEF_SET } from '../data/letterheads';
import type {
  DailyExpenseItem,
  DailyExpensesMap,
  LabSettings,
  MaterialItem,
  OrderItemDraft,
  OrderRecord,
  Patient,
  StockLogEntry,
  StockState,
  TestCatalogItem,
  TestSubItem,
} from '../types/lab';

export interface SyncedLabState {
  DB: Patient[];
  CATALOG: TestCatalogItem[];
  SET: LabSettings;
  ORDERS: OrderRecord[];
  STK: StockState;
  EXP: DailyExpensesMap;
}

export type SyncStatus = 'connecting' | 'connected' | 'offline';

const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyCrV7rP8ctdbFsYwvZ5ygYhWI6K_Hzv5tw',
  authDomain: 'alusra-lab-db.firebaseapp.com',
  databaseURL: 'https://alusra-lab-db-default-rtdb.firebaseio.com',
  projectId: 'alusra-lab-db',
  storageBucket: 'alusra-lab-db.firebasestorage.app',
  messagingSenderId: '412466350680',
  appId: '1:412466350680:web:2abc7f73214d5c4e16d82d',
};

let cachedApp: FirebaseApp | null = null;
let cachedRef: DatabaseReference | null = null;

function getLabRef(): DatabaseReference | null {
  try {
    if (!cachedApp) {
      cachedApp = initializeApp(FIREBASE_CONFIG);
    }
    if (!cachedRef) {
      const db = getDatabase(cachedApp);
      cachedRef = ref(db, 'lab/state');
    }
    return cachedRef;
  } catch {
    return null;
  }
}

function toArray<T>(val: unknown): T[] {
  if (Array.isArray(val)) return val.filter((x) => x !== undefined && x !== null) as T[];
  if (val && typeof val === 'object') {
    return Object.values(val).filter((x) => x !== undefined && x !== null) as T[];
  }
  return [];
}

export function normalizePatient(raw: Partial<Patient>): Patient {
  return {
    id: String(raw.id || ''),
    name: String(raw.name || ''),
    age: String(raw.age || ''),
    gender: raw.gender === 'أنثى' ? 'أنثى' : 'ذكر',
    phone: String(raw.phone || ''),
    doctor: String(raw.doctor || ''),
    date: String(raw.date || new Date().toISOString()),
    status:
      raw.status === 'waiting' || raw.status === 'results' || raw.status === 'done'
        ? raw.status
        : 'tests',
    tests: toArray<string>(raw.tests),
    discount: Number(raw.discount) || 0,
    total: Number(raw.total) || 0,
    color: raw.color || '#0f766e',
    endAt: raw.endAt,
    resultsAt: raw.resultsAt,
    consumed: raw.consumed,
    note: raw.note,
    res: raw.res,
    tp: raw.tp,
    tps: raw.tps,
    tpm: raw.tpm,
  };
}

export function normalizeRemotePayload(
  raw: Partial<SyncedLabState>,
  fallbackCatalog: TestCatalogItem[],
  fallbackStock: StockState
): SyncedLabState {
  const catalogArr = toArray<TestCatalogItem>(raw.CATALOG);
  const normalizedCatalog: TestCatalogItem[] =
    catalogArr.length > 0
      ? catalogArr.map((t) => ({
          ...t,
          items: Array.isArray(t.items) ? t.items : toArray<TestSubItem>(t.items),
          ...(t.panel ? { panel: toArray<string>(t.panel) } : {}),
        }))
      : fallbackCatalog;

  const rawOrders: OrderRecord[] = toArray<OrderRecord>(raw.ORDERS).map((o) => ({
    ...o,
    items: toArray<OrderItemDraft>(o.items),
  }));

  const rawStk = raw.STK;
  const parsedMats = rawStk
    ? Array.isArray(rawStk.mats)
      ? rawStk.mats
      : toArray<MaterialItem>(rawStk.mats)
    : [];
  const normalizedStock: StockState = rawStk
    ? {
        mats: parsedMats.length > 0 ? parsedMats : fallbackStock.mats,
        recipes: rawStk.recipes || fallbackStock.recipes,
        log: toArray<StockLogEntry>(rawStk.log),
      }
    : fallbackStock;

  const normalizedExp: DailyExpensesMap = {};
  if (raw.EXP && typeof raw.EXP === 'object') {
    for (const [k, v] of Object.entries(raw.EXP)) {
      normalizedExp[k] = toArray<DailyExpenseItem>(v);
    }
  }

  return {
    DB: toArray<Partial<Patient>>(raw.DB).map(normalizePatient),
    CATALOG: normalizedCatalog,
    SET: { ...DEF_SET, ...(raw.SET || {}), pr: { ...DEF_SET.pr, ...(raw.SET?.pr || {}) } },
    ORDERS: rawOrders,
    STK: normalizedStock,
    EXP: normalizedExp,
  };
}

export function subscribeLabSync(options: {
  getLocalSnapshot: () => string;
  getFallbacks: () => { catalog: TestCatalogItem[]; stock: StockState };
  onRemoteState: (remote: SyncedLabState, serialized: string) => void;
  onStatus: (status: SyncStatus) => void;
  setLastSent: (serialized: string) => void;
  markInitialized: () => void;
  isInitialized: () => boolean;
}): () => void {
  const labRef = getLabRef();
  if (!labRef) {
    options.onStatus('offline');
    return () => {};
  }

  let settled = false;
  const timeoutId = setTimeout(() => {
    if (!settled) {
      options.onStatus('offline');
    }
  }, 8000);

  const unsubscribe = onValue(
    labRef,
    (snap) => {
      settled = true;
      clearTimeout(timeoutId);
      const val = snap.val() as Partial<SyncedLabState> | null;
      const { catalog, stock } = options.getFallbacks();

      if (!options.isInitialized()) {
        options.markInitialized();
        if (val) {
          const normalized = normalizeRemotePayload(val, catalog, stock);
          const ser = JSON.stringify(normalized);
          options.setLastSent(ser);
          options.onRemoteState(normalized, ser);
        } else {
          const localSer = options.getLocalSnapshot();
          options.setLastSent(localSer);
          set(labRef, JSON.parse(localSer)).catch(() => {});
        }
        options.onStatus('connected');
        return;
      }

      if (!val) return;
      const localSer = options.getLocalSnapshot();
      const normalized = normalizeRemotePayload(val, catalog, stock);
      const remoteSer = JSON.stringify(normalized);
      if (remoteSer !== localSer) {
        options.setLastSent(remoteSer);
        options.onRemoteState(normalized, remoteSer);
      }
      options.onStatus('connected');
    },
    () => {
      settled = true;
      clearTimeout(timeoutId);
      options.onStatus('offline');
    }
  );

  return () => {
    clearTimeout(timeoutId);
    unsubscribe();
  };
}

export function pushLabSync(
  serialized: string,
  onStatus: (status: SyncStatus) => void
): void {
  const labRef = getLabRef();
  if (!labRef) {
    onStatus('offline');
    return;
  }
  set(labRef, JSON.parse(serialized))
    .then(() => onStatus('connected'))
    .catch(() => onStatus('offline'));
}
