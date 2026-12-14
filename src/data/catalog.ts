import type { MaterialItem, RecipeItem, TestCatalogItem } from '../types/lab';

export const PATIENT_COLORS = [
  '#dc2626',
  '#2563eb',
  '#16a34a',
  '#d97706',
  '#7c3aed',
  '#db2777',
  '#0891b2',
  '#4d7c0f',
];

export const CAT_COLORS: Record<string, string> = {
  دم: '#b91c1c',
  كيمياء: '#1d4ed8',
  هرمونات: '#6d28d9',
  مناعة: '#b45309',
  'بول وبراز': '#0e7490',
};

export const CATEGORIES = ['دم', 'كيمياء', 'هرمونات', 'مناعة', 'بول وبراز'] as const;

export const EN_NAMES: Record<string, string> = {
  CBC: 'Complete Blood Count (CBC)',
  ESR: 'Erythrocyte Sedimentation Rate (ESR)',
  BG: 'Blood Group & Rh',
  RETIC: 'Reticulocyte Count',
  PT: 'Prothrombin Time (PT)',
  INR: 'INR',
  PTT: 'Partial Thromboplastin Time (PTT)',
  FBS: 'Fasting Blood Sugar',
  RBS: 'Random Blood Sugar',
  HBA1C: 'HbA1c',
  UREA: 'Urea',
  CREA: 'Creatinine',
  UA: 'Uric Acid',
  CHOL: 'Total Cholesterol',
  TG: 'Triglycerides',
  HDL: 'HDL Cholesterol',
  LDL: 'LDL Cholesterol',
  ALT: 'ALT',
  AST: 'AST',
  ALP: 'Alkaline Phosphatase (ALP)',
  BIL: 'Total Bilirubin',
  ALB: 'Albumin',
  NA: 'Sodium',
  K: 'Potassium',
  CA: 'Calcium',
  IRON: 'Serum Iron',
  AMY: 'Amylase',
  TSH: 'TSH',
  FT4: 'Free T4',
  FT3: 'Free T3',
  PRL: 'Prolactin',
  VITD: 'Vitamin D (25-OH)',
  VITB12: 'Vitamin B12',
  CRP: 'C-Reactive Protein (CRP)',
  RF: 'Rheumatoid Factor (RF)',
  HBSAG: 'HBsAg',
  HCV: 'Anti-HCV',
  HIV: 'HIV Screening',
  PREG: 'Pregnancy Test (beta-hCG)',
  URCULT: 'Urine Culture',
  STCULT: 'Stool Culture',
  VLDL: 'VLDL Cholesterol',
  DBIL: 'Direct Bilirubin',
  TP: 'Total Protein',
  GGT: 'Gamma GT (GGT)',
  CL: 'Chloride',
  PHOS: 'Phosphorus',
  FERR: 'Ferritin',
  TIBC: 'Total Iron Binding Capacity (TIBC)',
};

export const CAT_EN: Record<string, string> = {
  دم: 'Hematology',
  كيمياء: 'Clinical Chemistry',
  هرمونات: 'Hormones',
  مناعة: 'Immunology',
  'بول وبراز': 'Urine & Stool',
  أخرى: 'Other',
};

export const GENDER_EN: Record<string, string> = {
  ذكر: 'Male',
  أنثى: 'Female',
};

export const PANEL_EN: Record<string, string> = {
  LIPID: 'LIPID PROFILE',
  RFT: 'RENAL FUNCTION TEST (RFT)',
  LFT: 'LIVER FUNCTION TEST (LFT)',
  ELEC: 'ELECTROLYTES',
  IRON: 'IRON PROFILE',
  DIAB: 'DIABETES PROFILE',
  COAG: 'COAGULATION PROFILE',
  THY: 'THYROID PROFILE',
};

export const LIPID_AUTO = ['VLDL', 'LDL'];

export const DEFAULT_CATALOG: TestCatalogItem[] = [
  {
    code: 'CBC',
    name: 'صورة الدم الكاملة',
    cat: 'دم',
    price: 15000,
    type: 'int',
    tat: 60,
    items: [
      { n: 'Hemoglobin', u: 'g/dL', min: 12, max: 16 },
      { n: 'WBC', u: 'x10³/µL', min: 4, max: 11 },
      { n: 'Platelets', u: 'x10³/µL', min: 150, max: 400 },
    ],
    active: true,
  },
  {
    code: 'FBS',
    name: 'سكر صائم',
    cat: 'كيمياء',
    price: 5000,
    type: 'int',
    tat: 30,
    items: [{ n: 'Fasting Glucose', u: 'mg/dL', min: 70, max: 100 }],
    active: true,
  },
  {
    code: 'UREA',
    name: 'اليوريا',
    cat: 'كيمياء',
    price: 6000,
    type: 'int',
    tat: 45,
    items: [{ n: 'Urea', u: 'mg/dL', min: 15, max: 45 }],
    active: true,
  },
  {
    code: 'CREA',
    name: 'الكرياتينين',
    cat: 'كيمياء',
    price: 6000,
    type: 'int',
    tat: 45,
    items: [{ n: 'Creatinine', u: 'mg/dL', min: 0.6, max: 1.3 }],
    active: true,
  },
  {
    code: 'TSH',
    name: 'الغدة الدرقية TSH',
    cat: 'هرمونات',
    price: 35000,
    type: 'ext',
    tat: 1440,
    items: [{ n: 'TSH', u: 'mIU/L', min: 0.4, max: 4.0 }],
    active: true,
  },
  {
    code: 'CRP',
    name: 'بروتين C التفاعلي',
    cat: 'مناعة',
    price: 20000,
    type: 'ext',
    tat: 720,
    items: [{ n: 'CRP', u: 'mg/L', min: 0, max: 5 }],
    active: true,
  },
];

export const TESTS_TXT = `CBC|صورة الدم الكاملة|دم|15000|int|60|Hemoglobin,g/dL,12,16;WBC,x10³/µL,4,11;Platelets,x10³/µL,150,400;RBC,x10⁶/µL,4.5,5.9;Hematocrit,%,36,46
ESR|سرعة الترسيب ESR|دم|5000|int|30|ESR,mm/h,0,20
BG|فصيلة الدم وعامل Rh|دم|5000|int|30|Blood Group,,,
RETIC|الخلايا الشبكية|دم|8000|int|120|Reticulocytes,%,0.5,2.5
PT|زمن البروثرومبين PT|دم|8000|int|60|PT,sec,11,13.5
INR|INR|دم|8000|int|60|INR,ratio,0.8,1.2
PTT|زمن الثرومبوبلاستين PTT|دم|10000|int|60|PTT,sec,25,35
FBS|سكر صائم|كيمياء|5000|int|30|Fasting Glucose,mg/dL,70,100
RBS|سكر عشوائي|كيمياء|5000|int|30|Random Glucose,mg/dL,70,140
HBA1C|السكر التراكمي HbA1c|كيمياء|20000|ext|1440|HbA1c,%,4,5.6
UREA|اليوريا|كيمياء|6000|int|45|Urea,mg/dL,15,45
CREA|الكرياتينين|كيمياء|6000|int|45|Creatinine,mg/dL,0.6,1.3
UA|حامض البوليك|كيمياء|6000|int|45|Uric Acid,mg/dL,3.5,7.2
CHOL|الكوليسترول الكلي|كيمياء|6000|int|60|Total Cholesterol,mg/dL,0,200
TG|الدهون الثلاثية|كيمياء|6000|int|60|Triglycerides,mg/dL,0,150
HDL|الكوليسترول HDL|كيمياء|7000|int|60|HDL,mg/dL,40,100
LDL|الكوليسترول LDL|كيمياء|7000|int|60|LDL,mg/dL,0,130
ALT|إنزيم ALT|كيمياء|7000|int|60|ALT,U/L,0,40
AST|إنزيم AST|كيمياء|7000|int|60|AST,U/L,0,40
ALP|الفوسفاتيز القلوي ALP|كيمياء|7000|int|60|ALP,U/L,44,147
BIL|البيليروبين الكلي|كيمياء|6000|int|60|Total Bilirubin,mg/dL,0.1,1.2
ALB|الألبومين|كيمياء|6000|int|60|Albumin,g/dL,3.5,5
NA|الصوديوم|كيمياء|8000|int|60|Sodium,mmol/L,135,145
K|البوتاسيوم|كيمياء|8000|int|60|Potassium,mmol/L,3.5,5.1
CA|الكالسيوم|كيمياء|6000|int|60|Calcium,mg/dL,8.5,10.5
IRON|الحديد في الدم|كيمياء|8000|int|60|Iron,µg/dL,60,170
AMY|الأميليز|كيمياء|8000|int|60|Amylase,U/L,28,100
TSH|الغدة الدرقية TSH|هرمونات|35000|ext|1440|TSH,mIU/L,0.4,4
FT4|الثايروكسين الحر FT4|هرمونات|35000|ext|1440|Free T4,ng/dL,0.8,1.8
FT3|الثلاثي اليودي الحر FT3|هرمونات|35000|ext|1440|Free T3,pg/mL,2.3,4.2
PRL|البرولاكتين|هرمونات|35000|ext|1440|Prolactin,ng/mL,4,23
VITD|فيتامين D 25-OH|هرمونات|45000|ext|1440|Vitamin D,ng/mL,30,100
VITB12|فيتامين B12|هرمونات|35000|ext|1440|Vitamin B12,pg/mL,200,900
CRP|بروتين C التفاعلي|مناعة|20000|ext|720|CRP,mg/L,0,5
RF|عامل الروماتويد RF|مناعة|20000|ext|1440|RF,IU/mL,0,14
HBSAG|فيروس الكبد B HBsAg|مناعة|15000|ext|1440|HBsAg,,,
HCV|فيروس الكبد C Anti-HCV|مناعة|15000|ext|1440|Anti-HCV,,,
HIV|فحص HIV|مناعة|15000|ext|1440|HIV,,,
PREG|فحص الحمل β-hCG|مناعة|10000|int|60|β-hCG,mIU/mL,0,5
GUE|تحليل البول العام|بول وبراز|7000|int|60|pH,,4.5,8;Appearance,,,;Protein,,,;Glucose,,,
GSE|فحص البراز العام|بول وبراز|7000|int|60|Consistency,,,;Parasites,,,
URCULT|زرع البول|بول وبراز|20000|ext|2880|Culture,,,
STCULT|زرع البراز|بول وبراز|20000|ext|2880|Culture,,,
VLDL|الكوليسترول VLDL|كيمياء|3000|int|60|VLDL,mg/dL,0,30
DBIL|البيليروبين المباشر|كيمياء|6000|int|60|Direct Bilirubin,mg/dL,0,0.3
TP|البروتين الكلي|كيمياء|6000|int|60|Total Protein,g/dL,6,8.3
GGT|إنزيم GGT|كيمياء|7000|int|60|GGT,U/L,0,55
CL|الكلوريد|كيمياء|8000|int|60|Chloride,mmol/L,98,107
PHOS|الفوسفور|كيمياء|6000|int|60|Phosphorus,mg/dL,2.5,4.5
FERR|الفيريتين|كيمياء|12000|ext|720|Ferritin,ng/mL,30,400
TIBC|السعة الكلية لربط الحديد|كيمياء|8000|int|60|TIBC,µg/dL,250,450`;

export const PANELS: TestCatalogItem[] = [
  { code: 'LIPID', name: 'Lipid Profile (ملف الدهون)', cat: 'كيمياء', price: 15000, type: 'int', tat: 120, panel: ['CHOL', 'TG', 'HDL', 'LDL', 'VLDL'], items: [], active: true },
  { code: 'RFT', name: 'وظائف الكلى RFT', cat: 'كيمياء', price: 30000, type: 'int', tat: 120, panel: ['UREA', 'CREA', 'UA', 'NA', 'K', 'CL', 'CA', 'PHOS'], items: [], active: true },
  { code: 'LFT', name: 'وظائف الكبد LFT', cat: 'كيمياء', price: 35000, type: 'int', tat: 120, panel: ['ALT', 'AST', 'ALP', 'GGT', 'BIL', 'DBIL', 'ALB', 'TP'], items: [], active: true },
  { code: 'ELEC', name: 'الأملاح (Electrolytes)', cat: 'كيمياء', price: 20000, type: 'int', tat: 60, panel: ['NA', 'K', 'CL', 'CA'], items: [], active: true },
  { code: 'IRON', name: 'ملف الحديد', cat: 'كيمياء', price: 25000, type: 'int', tat: 120, panel: ['IRON', 'TIBC', 'FERR'], items: [], active: true },
  { code: 'DIAB', name: 'ملف السكري', cat: 'كيمياء', price: 20000, type: 'int', tat: 60, panel: ['FBS', 'HBA1C'], items: [], active: true },
  { code: 'COAG', name: 'ملف التخثر', cat: 'دم', price: 20000, type: 'int', tat: 60, panel: ['PT', 'INR', 'PTT'], items: [], active: true },
  { code: 'THY', name: 'ملف الغدة الدرقية', cat: 'هرمونات', price: 60000, type: 'ext', tat: 1440, panel: ['TSH', 'FT3', 'FT4'], items: [], active: true },
];

export const SEED_MATS: MaterialItem[] = [
  { id: 'm_syr', name: 'Syringe 5 ml', unit: 'piece', open: 0 },
  { id: 'm_glv', name: 'Gloves (pair)', unit: 'pair', open: 0 },
  { id: 'm_swb', name: 'Alcohol swab', unit: 'piece', open: 0 },
  { id: 'm_edta', name: 'EDTA tube', unit: 'piece', open: 0 },
  { id: 'm_cit', name: 'Citrate tube', unit: 'piece', open: 0 },
  { id: 'm_ser', name: 'Plain serum tube', unit: 'piece', open: 0 },
  { id: 'm_uc', name: 'Urine container', unit: 'piece', open: 0 },
  { id: 'm_sc', name: 'Stool container', unit: 'piece', open: 0 },
  { id: 'm_slide', name: 'Glass slide', unit: 'piece', open: 0 },
];

export function createSeedRecipes(): Record<string, RecipeItem[]> {
  const R: Record<string, RecipeItem[]> = {};
  const assign = (codes: string[], mats: RecipeItem[]) => {
    codes.forEach((c) => {
      R[c] = mats.map((x) => ({ ...x }));
    });
  };
  assign(['CBC', 'ESR', 'RETIC', 'BG'], [{ m: 'm_edta', q: 1 }, { m: 'm_swb', q: 1 }]);
  assign(['PT', 'INR', 'PTT'], [{ m: 'm_cit', q: 1 }, { m: 'm_swb', q: 1 }]);
  assign(
    [
      'FBS',
      'RBS',
      'UREA',
      'CREA',
      'UA',
      'CHOL',
      'TG',
      'HDL',
      'LDL',
      'ALT',
      'AST',
      'ALP',
      'BIL',
      'ALB',
      'NA',
      'K',
      'CA',
      'IRON',
      'AMY',
      'PREG',
      'VLDL',
      'DBIL',
      'TP',
      'GGT',
      'CL',
      'PHOS',
      'FERR',
      'TIBC',
    ],
    [{ m: 'm_ser', q: 1 }, { m: 'm_swb', q: 1 }]
  );
  R.GUE = [{ m: 'm_uc', q: 1 }];
  R.GSE = [{ m: 'm_sc', q: 1 }, { m: 'm_slide', q: 1 }];
  return R;
}

export function buildFullCatalog(initial?: TestCatalogItem[] | null): TestCatalogItem[] {
  const list: TestCatalogItem[] = Array.isArray(initial)
    ? initial.map((x) => ({ ...x, items: (x.items || []).map((it) => ({ ...it })) }))
    : DEFAULT_CATALOG.map((x) => ({ ...x, items: x.items.map((it) => ({ ...it })) }));

  TESTS_TXT.split('\n').forEach((line) => {
    const parts = line.split('|');
    if (parts.length < 7 || list.some((t) => t.code === parts[0])) return;
    list.push({
      code: parts[0],
      name: parts[1],
      cat: parts[2],
      price: Number(parts[3]) || 0,
      type: parts[4] === 'ext' ? 'ext' : 'int',
      tat: Number(parts[5]) || 60,
      items: parts[6].split(';').map((s) => {
        const f = s.split(',');
        return { n: f[0], u: f[1] || '', min: f[2] || '', max: f[3] || '' };
      }),
      active: true,
    });
  });

  PANELS.forEach((panel) => {
    if (!list.some((t) => t.code === panel.code)) {
      list.push({ ...panel, items: [], active: true });
    }
  });

  return list;
}
