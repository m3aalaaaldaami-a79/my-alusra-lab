export type TabId =
  | 'reception'
  | 'tests'
  | 'waiting'
  | 'results'
  | 'records'
  | 'catalog'
  | 'stats'
  | 'settings'
  | 'orders'
  | 'stock'
  | 'family';

export type PatientStatus = 'tests' | 'waiting' | 'results' | 'done';

export interface TestSubItem {
  n: string;
  u: string;
  min: string | number;
  max: string | number;
}

export interface TestCatalogItem {
  code: string;
  name: string;
  cat: string;
  price: number;
  type: 'int' | 'ext';
  tat: number;
  items: TestSubItem[];
  panel?: string[];
  active?: boolean;
}

export interface PatientResultEntry {
  val: string;
  min: string | number;
  max: string | number;
}

export interface Patient {
  id: string;
  name: string;
  age: string;
  gender: 'ذكر' | 'أنثى' | string;
  phone: string;
  doctor: string;
  date: string;
  status: PatientStatus;
  tests: string[];
  discount: number;
  total: number;
  color?: string;
  endAt?: number;
  resultsAt?: number;
  consumed?: boolean;
  note?: string;
  res?: Record<string, PatientResultEntry[]>;
  tp?: Record<string, Record<string, string>>;
  tps?: Record<string, Record<string, string>>;
  tpm?: Record<string, Record<string, string>>;
}

export interface PrintSettings {
  minFs: number;
  maxFs: number;
  splitPages: boolean;
  showPatient: boolean;
  showRef: boolean;
  showFlag: boolean;
  flagColors: boolean;
  boldResults: boolean;
  wmOn: boolean;
  wmOp: number;
  wmSize: number;
  showSig: boolean;
  techName: string;
  dirName: string;
  footerNote: string;
}

export interface LabSettings {
  labAr: string;
  labEn: string;
  labTag: string;
  phone: string;
  address: string;
  bgImg: string;
  bgFit: 'fill' | 'cover';
  bgOp: number;
  wmOn: boolean;
  wmOp: number;
  showLogo: boolean;
  theme: 'auto' | 'light' | 'dark';
  fontAr: string;
  fontEn: string;
  logoImg: string;
  pr?: Partial<PrintSettings>;
}

export interface OrderItemDraft {
  name: string;
  qty: string;
  unit: string;
  price: string;
}

export interface OrderRecord {
  id: string;
  supplier: string;
  items: OrderItemDraft[];
  total: number;
  date: string;
}

export interface MaterialItem {
  id: string;
  name: string;
  unit: string;
  open: number;
}

export interface RecipeItem {
  m: string;
  q: number;
}

export interface StockLogEntry {
  type: 'in' | 'out';
  mat: string;
  qty: number;
  date: string;
  ref?: string;
  note?: string;
}

export interface StockState {
  mats: MaterialItem[];
  recipes: Record<string, RecipeItem[]>;
  log: StockLogEntry[];
}

export interface DailyExpenseItem {
  name: string;
  amount: number;
}

export type DailyExpensesMap = Record<string, DailyExpenseItem[]>;

export type SortMode =
  | 'custom'
  | 'def'
  | 'name'
  | 'pAsc'
  | 'pDesc'
  | 'cat'
  | 'type'
  | 'most'
  | 'sel';

export type StatsSection = 'ov' | 'pt' | 'ts' | 'fi' | 'rs' | 'mt' | 'od';
export type StatsRange = 'today' | 'week' | 'month' | 'all' | 'custom';
export type DesignKey = 'd1' | 'd2' | 'd3' | 'custom';

export interface TemplateField {
  id: string;
  en: string;
  ar: string;
  options: string[];
  normalValues: string[];
  reference: string;
}

export interface TemplateSection {
  en: string;
  ar: string;
  tag: 'Macroscopic' | 'Microscopy' | 'Parasites' | 'Chemical';
  fields: TemplateField[];
}

export interface ExamTemplate {
  title: string;
  block: boolean;
  sections: TemplateSection[];
}
