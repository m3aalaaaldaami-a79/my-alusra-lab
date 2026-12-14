import type { DesignKey, LabSettings, PrintSettings } from '../types/lab';

export const LAB_AR = 'مختبر الأسرة الجانبي للتحليلات المرضية';
export const LAB_EN_NAME = 'AL-USRA AL-JANIBI LABORATORY';
export const LAB_TAG = 'Laboratory for Pathological Analyses';

export const TPL_DESIGNS: Record<'d1' | 'd2' | 'd3', { src: string; top: number; bot: number; cap: number; label: string }> = {
  d1: { src: '/letterheads/d1.jpg', top: 23, bot: 21, cap: 162, label: 'التصميم 1 (أزرق)' },
  d2: { src: '/letterheads/d2.jpg', top: 23, bot: 21, cap: 162, label: 'التصميم 2 (أخضر مع الأم والطفل)' },
  d3: { src: '/letterheads/d3.jpg', top: 23, bot: 21, cap: 162, label: 'التصميم 3 (أخضر بشريط سفلي)' },
};

export const DEF_PR: PrintSettings = {
  minFs: 7,
  maxFs: 11,
  splitPages: true,
  showPatient: true,
  showRef: true,
  showFlag: true,
  flagColors: true,
  boldResults: true,
  wmOn: true,
  wmOp: 8,
  wmSize: 52,
  showSig: true,
  techName: '',
  dirName: '',
  footerNote: '',
};

export const DEF_SET: LabSettings = {
  labAr: LAB_AR,
  labEn: LAB_EN_NAME,
  labTag: LAB_TAG,
  phone: '',
  address: '',
  bgImg: '',
  bgFit: 'fill',
  bgOp: 35,
  wmOn: true,
  wmOp: 7,
  showLogo: true,
  theme: 'auto',
  fontAr: 'Amiri',
  fontEn: 'Playfair Display',
  logoImg: '',
};

export function resolveDesign(
  key: DesignKey,
  customSrc?: string | null
): { src: string; top: number; bot: number; cap: number } {
  if (key === 'custom' && customSrc) {
    return { src: customSrc, top: 23, bot: 21, cap: 162 };
  }
  if (key === 'd2' || key === 'd3') {
    return TPL_DESIGNS[key];
  }
  return TPL_DESIGNS.d1;
}
