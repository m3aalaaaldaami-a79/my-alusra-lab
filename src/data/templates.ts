import type { ExamTemplate, TemplateField } from '../types/lab';

export const TPL_CNT = ['Nil', 'Rare', 'Few', 'Moderate', 'Many', 'Plenty', 'Full Field'];
export const TPL_CELL = ['Nil', '0-2', '2-4', '4-6', '5-10', '10-15', '15-20', '20-30', 'Plenty', 'Full Field'];
export const TPL_CHEM = ['Negative', 'Trace', 'Positive (+)', 'Positive (++)', 'Positive (+++)', 'Positive (++++)'];
export const TPL_CRYST = [
  'Nil',
  'Calcium Oxalate (+)',
  'Calcium Oxalate (++)',
  'Calcium Oxalate (+++)',
  'Uric Acid (+)',
  'Uric Acid (++)',
  'Uric Acid (+++)',
  'Triple Phosphate (+)',
  'Triple Phosphate (++)',
  'Ammonium Biurate',
  'Cystine',
  'Amorphous Urates (+)',
  'Amorphous Urates (++)',
  'Amorphous Urates (+++)',
  'Amorphous Phosphates (+)',
  'Amorphous Phosphates (++)',
  'Amorphous Phosphates (+++)',
  'Full Field',
];
export const TPL_CAST = [
  'Nil',
  'Hyaline Casts',
  'Granular Casts',
  'WBC Casts',
  'RBC Casts',
  'Waxy Casts',
  'Epithelial Casts',
];
export const TPL_NF = ['Not seen', 'Seen'];
export const TPL_PAR = ['Not seen', 'Cyst seen', 'Trophozoite seen', 'Cyst & Trophozoite seen'];
export const TPL_OVA = ['Not seen', 'Ova seen'];

const field = (
  id: string,
  en: string,
  ar: string,
  options: string[],
  normalValues: string[],
  reference: string
): TemplateField => ({ id, en, ar, options, normalValues, reference });

export const TEMPLATES: Record<'GUE' | 'GSE', ExamTemplate> = {
  GUE: {
    title: 'GENERAL URINE EXAMINATION (G.U.E) · فحص الإدرار العام',
    block: true,
    sections: [
      {
        en: 'Macroscopic Examination',
        ar: 'الفحص العياني',
        tag: 'Macroscopic',
        fields: [
          field('color', 'Colour', 'اللون', ['Yellow', 'Pale Yellow', 'Dark Yellow', 'Amber', 'Reddish', 'Red', 'Brownish', 'Greenish', 'Milky'], ['Yellow', 'Pale Yellow', 'Dark Yellow'], 'Pale Yellow - Yellow'),
          field('app', 'Appearance', 'المظهر / العكورة', ['Clear', 'Slightly Turbid', 'Turbid', 'Cloudy'], ['Clear'], 'Clear'),
          field('odor', 'Odor', 'الرائحة', ['Aromatic', 'Fruity', 'Ammoniacal', 'Foul'], ['Aromatic'], 'Aromatic'),
          field('sg', 'Specific Gravity', 'الكثافة النوعية', ['1.005', '1.010', '1.015', '1.020', '1.025', '1.030', '< 1.005', '> 1.030'], ['1.015', '1.005', '1.010', '1.020', '1.025', '1.030'], '1.005 - 1.030'),
          field('ph', 'Reaction (pH)', 'الأس الهيدروجيني', ['6.0 (Acidic)', '5.0 (Acidic)', '5.5 (Acidic)', '6.5 (Acidic)', '7.0 (Neutral)', '7.5 (Alkaline)', '8.0 (Alkaline)', '8.5 (Alkaline)'], ['6.0 (Acidic)', '5.0 (Acidic)', '5.5 (Acidic)', '6.5 (Acidic)', '7.0 (Neutral)', '7.5 (Alkaline)', '8.0 (Alkaline)'], '4.5 - 8.0 (Acidic)'),
          field('prot', 'Protein (Albumin)', 'البروتين (الزلال)', TPL_CHEM, ['Negative'], 'Negative'),
          field('gluc', 'Glucose (Sugar)', 'السكر (الكلوكوز)', TPL_CHEM, ['Negative'], 'Negative'),
          field('ket', 'Ketones (Acetone)', 'الأجسام الكيتونية', TPL_CHEM, ['Negative'], 'Negative'),
          field('bil', 'Bilirubin', 'البيليروبين', TPL_CHEM, ['Negative'], 'Negative'),
          field('uro', 'Urobilinogen', 'اليوروبيلينوجين', ['Normal', 'Increased', 'Positive (+)', 'Positive (++)', 'Positive (+++)'], ['Normal'], 'Normal'),
          field('bld', 'Blood / Hemoglobin', 'الدم / الهيموغلوبين', TPL_CHEM, ['Negative'], 'Negative'),
          field('nit', 'Nitrite', 'النتريت', ['Negative', 'Positive'], ['Negative'], 'Negative'),
          field('leu', 'Leukocyte Esterase', 'إستريز الكريات البيضاء', TPL_CHEM, ['Negative'], 'Negative'),
        ],
      },
      {
        en: 'Microscopic Examination',
        ar: 'الفحص المجهري',
        tag: 'Microscopy',
        fields: [
          field('pus', 'Pus Cells (WBCs)', 'خلايا القيح (الكريات البيض)', TPL_CELL, ['0-2', 'Nil'], '0-3 /HPF'),
          field('rbc', 'Red Blood Cells (RBCs)', 'كريات الدم الحمراء', TPL_CELL, ['Nil', '0-2'], '0-2 /HPF'),
          field('epi', 'Epithelial Cells', 'الخلايا الظهارية', TPL_CNT, ['Few', 'Nil', 'Rare'], 'Nil - Few /HPF'),
          field('cryst', 'Crystals', 'البلورات', TPL_CRYST, ['Nil'], 'Nil'),
          field('casts', 'Casts', 'الأسطوانات البولية', TPL_CAST, ['Nil'], 'Nil /LPF'),
          field('bact', 'Bacteria', 'البكتيريا', TPL_CNT, ['Nil', 'Rare'], 'Nil'),
          field('yeast', 'Yeast Cells', 'الخمائر / الفطريات', TPL_CNT, ['Nil'], 'Nil'),
          field('mucus', 'Mucus Threads', 'خيوط المخاط', TPL_CNT, ['Nil', 'Rare', 'Few'], 'Nil - Few /HPF'),
          field('para', 'Parasites / Ova', 'الطفيليات والبيوض', ['Not seen', 'Trichomonas vaginalis seen', 'Schistosoma haematobium ova seen'], ['Not seen'], 'Not seen'),
        ],
      },
    ],
  },
  GSE: {
    title: 'GENERAL STOOL EXAMINATION (G.S.E) · فحص البراز العام',
    block: false,
    sections: [
      {
        en: 'Macroscopic Examination',
        ar: 'الفحص العياني',
        tag: 'Macroscopic',
        fields: [
          field('color', 'Colour', 'اللون', ['Brown', 'Light Brown', 'Dark Brown', 'Yellow', 'Green', 'Black', 'Red', 'Clay (Pale)'], ['Brown', 'Light Brown', 'Dark Brown'], 'Brown'),
          field('cons', 'Consistency', 'القوام', ['Formed', 'Semi-formed', 'Soft', 'Loose', 'Watery', 'Hard', 'Mucoid'], ['Formed', 'Semi-formed'], 'Formed'),
          field('odor', 'Odor', 'الرائحة', ['Normal', 'Offensive', 'Foul'], ['Normal'], 'Normal'),
          field('ph', 'Reaction (pH)', 'التفاعل', ['Neutral', 'Alkaline', 'Acidic'], ['Neutral', 'Alkaline'], 'Neutral / Alkaline'),
          field('blood', 'Blood', 'دم', TPL_NF, ['Not seen'], 'Not seen'),
          field('mucus', 'Mucus', 'مخاط', TPL_NF, ['Not seen'], 'Not seen'),
          field('worms', 'Adult Worms', 'ديدان بالغة', TPL_NF, ['Not seen'], 'Not seen'),
        ],
      },
      {
        en: 'Microscopic Examination',
        ar: 'الفحص المجهري',
        tag: 'Microscopy',
        fields: [
          field('pus', 'Pus Cells (WBCs)', 'خلايا القيح', TPL_CELL, ['Nil', '0-2'], '0-2 /HPF'),
          field('rbc', 'Red Blood Cells (RBCs)', 'كريات الدم الحمراء', TPL_CELL, ['Nil', '0-2'], 'Nil /HPF'),
          field('food', 'Undigested Food', 'بقايا طعام غير مهضومة', TPL_CNT, ['Nil', 'Rare', 'Few'], 'Nil - Few'),
          field('fat', 'Fat Globules', 'كريات دهنية', TPL_CNT, ['Nil', 'Rare', 'Few'], 'Nil - Few'),
          field('starch', 'Starch Granules', 'حبيبات النشا', TPL_CNT, ['Nil', 'Rare', 'Few'], 'Nil - Few'),
          field('veg', 'Vegetable Cells', 'خلايا نباتية', TPL_CNT, ['Nil', 'Rare', 'Few', 'Moderate'], 'Nil - Moderate'),
          field('yeast', 'Yeast Cells', 'خمائر', TPL_CNT, ['Nil', 'Rare'], 'Nil'),
          field('bact', 'Bacteria', 'بكتيريا', ['Normal Flora', 'Increased', 'Markedly Increased', 'Full Field'], ['Normal Flora'], 'Normal Flora'),
          field('cryst', 'Crystals', 'بلورات', ['Nil', 'Charcot-Leyden', 'Calcium Oxalate', 'Triple Phosphate', 'Full Field'], ['Nil'], 'Nil'),
        ],
      },
      {
        en: 'Parasitological Examination',
        ar: 'الطفيليات',
        tag: 'Parasites',
        fields: [
          field('eh', 'Entamoeba histolytica', 'الأميبا الحالّة للنسج', TPL_PAR, ['Not seen'], 'Not seen'),
          field('ec', 'Entamoeba coli', 'أميبا القولون', ['Not seen', 'Cyst seen', 'Trophozoite seen'], ['Not seen'], 'Not seen'),
          field('gl', 'Giardia lamblia', 'الجيارديا', TPL_PAR, ['Not seen'], 'Not seen'),
          field('asc', 'Ascaris lumbricoides', 'الصفر الخراطيني', ['Not seen', 'Ova seen', 'Larvae seen'], ['Not seen'], 'Not seen'),
          field('ent', 'Enterobius vermicularis', 'الدودة الدبوسية', TPL_OVA, ['Not seen'], 'Not seen'),
          field('tri', 'Trichuris trichiura', 'الدودة السوطية', TPL_OVA, ['Not seen'], 'Not seen'),
          field('hn', 'Hymenolepis nana', 'الدودة القزمة', TPL_OVA, ['Not seen'], 'Not seen'),
          field('tae', 'Taenia species', 'الدودة الشريطية', ['Not seen', 'Ova seen', 'Proglottid seen'], ['Not seen'], 'Not seen'),
          field('str', 'Strongyloides stercoralis', 'الدودة الخيطية', ['Not seen', 'Larvae seen'], ['Not seen'], 'Not seen'),
          field('hook', 'Hookworm', 'الديدان الخطافية', TPL_OVA, ['Not seen'], 'Not seen'),
        ],
      },
      {
        en: 'Chemical Tests',
        ar: 'الفحوصات الكيميائية',
        tag: 'Chemical',
        fields: [
          field('ob', 'Occult Blood', 'الدم الخفي', ['Negative', 'Positive'], ['Negative'], 'Negative'),
          field('red', 'Reducing Substances', 'المواد المختزلة', ['Negative', 'Positive (+)', 'Positive (++)', 'Positive (+++)'], ['Negative'], 'Negative'),
        ],
      },
    ],
  },
};

export const TPL_RULES = {
  GUE: {
    cryst: {
      acid: [
        'Calcium Oxalate (+)',
        'Calcium Oxalate (++)',
        'Calcium Oxalate (+++)',
        'Uric Acid (+)',
        'Uric Acid (++)',
        'Uric Acid (+++)',
        'Cystine',
        'Amorphous Urates (+)',
        'Amorphous Urates (++)',
        'Amorphous Urates (+++)',
      ],
      alk: [
        'Triple Phosphate (+)',
        'Triple Phosphate (++)',
        'Ammonium Biurate',
        'Amorphous Phosphates (+)',
        'Amorphous Phosphates (++)',
        'Amorphous Phosphates (+++)',
      ],
    },
    casts: {
      alk: ['Waxy Casts', 'Epithelial Casts', 'RBC Casts', 'WBC Casts'],
    },
  },
};

export interface PairedOptionMeta {
  n: string;
  g: boolean;
  k: 'any' | 'acid' | 'alk' | 'hideAlk';
}

export const CRYST_NAMES: PairedOptionMeta[] = [
  { n: 'Nil', g: false, k: 'any' },
  { n: 'Calcium Oxalate', g: true, k: 'acid' },
  { n: 'Uric Acid', g: true, k: 'acid' },
  { n: 'Cystine', g: false, k: 'acid' },
  { n: 'Amorphous Urates', g: true, k: 'acid' },
  { n: 'Triple Phosphate', g: true, k: 'alk' },
  { n: 'Ammonium Biurate', g: false, k: 'alk' },
  { n: 'Amorphous Phosphates', g: true, k: 'alk' },
  { n: 'Full Field', g: false, k: 'any' },
];

export const CAST_NAMES: PairedOptionMeta[] = [
  { n: 'Nil', g: false, k: 'any' },
  { n: 'Hyaline Casts', g: true, k: 'any' },
  { n: 'Granular Casts', g: true, k: 'any' },
  { n: 'WBC Casts', g: true, k: 'hideAlk' },
  { n: 'RBC Casts', g: true, k: 'hideAlk' },
  { n: 'Waxy Casts', g: true, k: 'hideAlk' },
  { n: 'Epithelial Casts', g: true, k: 'hideAlk' },
];

export const PAIR_GRADES = ['—', '(+)', '(++)', '(+++)', 'Few', 'Full Field'];
