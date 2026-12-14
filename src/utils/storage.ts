import { buildFullCatalog, createSeedRecipes, SEED_MATS } from '../data/catalog';
import { DEF_SET } from '../data/letterheads';
import type {
  DailyExpensesMap,
  DesignKey,
  LabSettings,
  OrderRecord,
  Patient,
  SortMode,
  StockState,
  TestCatalogItem,
} from '../types/lab';

export const KEYS = {
  DB: 'lab_v2',
  CATALOG: 'lab_catalog_v1',
  SETTINGS: 'lab_settings_v1',
  ORDERS: 'lab_orders_v1',
  STOCK: 'lab_stock_v1',
  EXP: 'lab_daily_v1',
  PW: 'lab_pw_v1',
  SORT: 'lab_sort_v1',
  CARD_ORDER: 'lab_card_order_v1',
  DESIGN: 'lab_design_v1',
  DESIGN_CUSTOM: 'lab_design_custom_v1',
  APP_FONT: 'lab_appfont_v1',
};

export function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJson(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadInitialCatalog(): TestCatalogItem[] {
  const saved = readJson<TestCatalogItem[] | null>(KEYS.CATALOG, null);
  const full = buildFullCatalog(saved);
  writeJson(KEYS.CATALOG, full);
  return full;
}

export function loadInitialPatients(): Patient[] {
  const list = readJson<Patient[]>(KEYS.DB, []);
  if (!Array.isArray(list)) return [];
  return list.map((p) => ({
    ...p,
    tests: Array.isArray(p.tests) ? p.tests : [],
  }));
}

export function loadInitialSettings(): LabSettings {
  const saved = readJson<Partial<LabSettings>>(KEYS.SETTINGS, {});
  const merged = { ...DEF_SET, ...saved };
  if (merged.fontAr === 'Cairo') merged.fontAr = 'Amiri';
  return merged;
}

export function loadInitialOrders(): OrderRecord[] {
  const list = readJson<OrderRecord[]>(KEYS.ORDERS, []);
  return Array.isArray(list) ? list : [];
}

export function loadInitialStock(): StockState {
  const saved = readJson<StockState | null>(KEYS.STOCK, null);
  const base: StockState = saved && Array.isArray(saved.mats)
    ? {
        mats: saved.mats,
        recipes: saved.recipes || createSeedRecipes(),
        log: Array.isArray(saved.log) ? saved.log : [],
      }
    : {
        mats: SEED_MATS.map((m) => ({ ...m })),
        recipes: createSeedRecipes(),
        log: [],
      };

  ['VLDL', 'DBIL', 'TP', 'GGT', 'CL', 'PHOS', 'FERR', 'TIBC'].forEach((c) => {
    if (!base.recipes[c]) {
      base.recipes[c] = [
        { m: 'm_ser', q: 1 },
        { m: 'm_swb', q: 1 },
      ];
    }
  });
  writeJson(KEYS.STOCK, base);
  return base;
}

export function loadInitialExpenses(): DailyExpensesMap {
  const map = readJson<DailyExpensesMap>(KEYS.EXP, {});
  return map && typeof map === 'object' ? map : {};
}

export function loadInitialSort(): SortMode {
  return (localStorage.getItem(KEYS.SORT) as SortMode) || 'def';
}

export function loadCustomCardOrder(): string[] {
  const list = readJson<string[]>(KEYS.CARD_ORDER, []);
  return Array.isArray(list) ? list : [];
}

export function loadInitialDesignKey(): DesignKey {
  return (localStorage.getItem(KEYS.DESIGN) as DesignKey) || 'd1';
}

export function loadCustomDesignSrc(): string | null {
  return localStorage.getItem(KEYS.DESIGN_CUSTOM);
}

export function applyDomTheme(theme: LabSettings['theme']): void {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
    root.setAttribute('data-theme', 'dark');
  } else if (theme === 'light') {
    root.classList.remove('dark');
    root.setAttribute('data-theme', 'light');
  } else {
    const prefersDark =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    root.classList.toggle('dark', prefersDark);
    root.removeAttribute('data-theme');
  }
}

export function applyCustomAppFont(enabled: boolean): void {
  document.body.classList.toggle('custom-font', enabled);
}
