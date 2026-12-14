import { Lock, Palette, Printer, Shield, Unlock } from 'lucide-react';
import { useEffect, useState, type ChangeEvent } from 'react';
import { DEF_PR, TPL_DESIGNS } from '../data/letterheads';
import type { DesignKey, LabSettings, PrintSettings } from '../types/lab';
import type { SyncStatus } from '../utils/firebaseSync';
import { hashPassword } from '../utils/labLogic';
import { KEYS } from '../utils/storage';

type SubTab = 'rep' | 'pr' | 'ui' | 'data';

interface SettingsViewProps {
  settings: LabSettings;
  designKey: DesignKey;
  hasCustomDesign: boolean;
  soundOn: boolean;
  customAppFont: boolean;
  stockUnlocked: boolean;
  syncStatus: SyncStatus;
  patientCount: number;
  catalogCount: number;
  onSelectDesign: (key: DesignKey) => void;
  onUploadDesign: (dataUrl: string) => void;
  onSavePrint: (pr: Partial<PrintSettings>) => void;
  onPreviewSettings: () => void;
  onPrintSettings: () => void;
  onToggleSound: (on: boolean) => void;
  onChangeTheme: (theme: LabSettings['theme']) => void;
  onToggleAppFont: (custom: boolean) => void;
  onSetStockUnlocked: (unlocked: boolean) => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
  onClearRecords: () => void;
  onNotify: (msg: string) => void;
}

export function SettingsView({
  settings,
  designKey,
  hasCustomDesign,
  soundOn,
  customAppFont,
  stockUnlocked,
  syncStatus,
  patientCount,
  catalogCount,
  onSelectDesign,
  onUploadDesign,
  onSavePrint,
  onPreviewSettings,
  onPrintSettings,
  onToggleSound,
  onChangeTheme,
  onToggleAppFont,
  onSetStockUnlocked,
  onExportBackup,
  onImportBackup,
  onClearRecords,
  onNotify,
}: SettingsViewProps) {
  const [subTab, setSubTab] = useState<SubTab>('rep');
  const prMerged: PrintSettings = { ...DEF_PR, ...(settings.pr || {}) };

  const [minFs, setMinFs] = useState(String(prMerged.minFs));
  const [maxFs, setMaxFs] = useState(String(prMerged.maxFs));
  const [splitPages, setSplitPages] = useState(!!prMerged.splitPages);
  const [showPatient, setShowPatient] = useState(!!prMerged.showPatient);
  const [showRef, setShowRef] = useState(!!prMerged.showRef);
  const [showFlag, setShowFlag] = useState(!!prMerged.showFlag);
  const [showSig, setShowSig] = useState(!!prMerged.showSig);
  const [flagColors, setFlagColors] = useState(!!prMerged.flagColors);
  const [boldResults, setBoldResults] = useState(!!prMerged.boldResults);
  const [techName, setTechName] = useState(prMerged.techName || '');
  const [dirName, setDirName] = useState(prMerged.dirName || '');
  const [footerNote, setFooterNote] = useState(prMerged.footerNote || '');

  const [themeVal, setThemeVal] = useState<LabSettings['theme']>(settings.theme);
  const [pw1, setPw1] = useState('');
  const [pw2, setPw2] = useState('');
  const [hasPw, setHasPw] = useState(() => !!localStorage.getItem(KEYS.PW));

  useEffect(() => {
    const p: PrintSettings = { ...DEF_PR, ...(settings.pr || {}) };
    setMinFs(String(p.minFs));
    setMaxFs(String(p.maxFs));
    setSplitPages(!!p.splitPages);
    setShowPatient(!!p.showPatient);
    setShowRef(!!p.showRef);
    setShowFlag(!!p.showFlag);
    setShowSig(!!p.showSig);
    setFlagColors(!!p.flagColors);
    setBoldResults(!!p.boldResults);
    setTechName(p.techName || '');
    setDirName(p.dirName || '');
    setFooterNote(p.footerNote || '');
    setThemeVal(settings.theme);
  }, [settings]);

  const handleDesignUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => {
      const m = Math.min(1, 1400 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * m);
      c.height = Math.round(img.height * m);
      c.getContext('2d')?.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      onUploadDesign(c.toDataURL('image/jpeg', 0.88));
    };
    img.onerror = () => onNotify('تعذّر فتح الصورة');
    img.src = url;
    e.target.value = '';
  };

  const handleSavePrint = () => {
    const mn = Math.min(11, Math.max(5, parseFloat(minFs) || DEF_PR.minFs));
    const mx = Math.min(14, Math.max(mn, parseFloat(maxFs) || DEF_PR.maxFs));
    onSavePrint({
      minFs: mn,
      maxFs: mx,
      splitPages,
      showPatient,
      showRef,
      showFlag,
      showSig,
      flagColors,
      boldResults,
      wmOn: prMerged.wmOn,
      wmOp: prMerged.wmOp,
      wmSize: prMerged.wmSize,
      techName: techName.trim(),
      dirName: dirName.trim(),
      footerNote: footerNote.trim(),
    });
  };

  const handlePwAction = async () => {
    const storedHash = localStorage.getItem(KEYS.PW);
    if (!storedHash) {
      if (pw1.length < 4) {
        onNotify('الرقم السري يجب أن يكون 4 أحرف على الأقل');
        return;
      }
      if (pw1 !== pw2) {
        onNotify('الرقمان غير متطابقين');
        return;
      }
      localStorage.setItem(KEYS.PW, await hashPassword(pw1));
      setHasPw(true);
      setPw1('');
      setPw2('');
      onNotify('تم إنشاء الرقم السري');
      return;
    }

    if (stockUnlocked) {
      onSetStockUnlocked(false);
      return;
    }

    if ((await hashPassword(pw1)) !== storedHash) {
      onNotify('الرقم السري غير صحيح');
      return;
    }
    onSetStockUnlocked(true);
    setPw1('');
    setPw2('');
    onNotify('تم فتح سجل ترحيل المواد اليومي');
  };

  const handlePwChange = async () => {
    const storedHash = localStorage.getItem(KEYS.PW);
    if (!storedHash) return;
    if ((await hashPassword(pw1)) !== storedHash) {
      onNotify('الرقم الحالي غير صحيح. ضعه في الحقل الأول والجديد في الثاني');
      return;
    }
    if (pw2.length < 4) {
      onNotify('الرقم الجديد قصير (4 أحرف على الأقل)');
      return;
    }
    localStorage.setItem(KEYS.PW, await hashPassword(pw2));
    setPw1('');
    setPw2('');
    onNotify('تم تغيير الرقم السري');
  };

  const syncText =
    syncStatus === 'connected'
      ? 'متصل'
      : syncStatus === 'connecting'
      ? 'جارٍ الاتصال...'
      : 'غير متصل (يعمل محلياً)';

  return (
    <section id="t-settings" className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['rep', 'التصميم', <Palette key="i" className="w-4 h-4" />],
            ['pr', 'الطباعة', <Printer key="i" className="w-4 h-4" />],
            ['ui', 'المظهر', <Palette key="i" className="w-4 h-4" />],
            ['data', 'البيانات والأمان', <Shield key="i" className="w-4 h-4" />],
          ] as Array<[SubTab, string, React.ReactNode]>
        ).map(([k, label, icon]) => (
          <button
            key={k}
            type="button"
            onClick={() => setSubTab(k)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${
              subTab === k
                ? 'bg-teal-700 text-white border-teal-700'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {icon}
            <span>{label}</span>
          </button>
        ))}
      </div>

      {subTab === 'rep' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
          <h2 className="text-base font-bold">تصميم التقرير الرسمي (A4)</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="dz-sel"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                التصميم المستخدم
              </label>
              <select
                id="dz-sel"
                value={designKey}
                onChange={(e) => {
                  const k = e.target.value as DesignKey;
                  if (k === 'custom' && !hasCustomDesign) {
                    onNotify('ارفع تصميماً من الجهاز أولاً');
                    return;
                  }
                  onSelectDesign(k);
                }}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              >
                <option value="d1">{TPL_DESIGNS.d1.label}</option>
                <option value="d2">{TPL_DESIGNS.d2.label}</option>
                <option value="d3">{TPL_DESIGNS.d3.label}</option>
                <option value="custom">تصميم مرفوع من الجهاز</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="dz-file"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                رفع تصميم من الجهاز
              </label>
              <input
                id="dz-file"
                type="file"
                accept="image/*"
                onChange={handleDesignUpload}
                className="w-full px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2">
            {(['d1', 'd2', 'd3'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => onSelectDesign(k)}
                className={`rounded-xl border p-2 text-center transition-all ${
                  designKey === k
                    ? 'border-teal-600 ring-2 ring-teal-500/40 bg-teal-50/40 dark:bg-teal-950/30'
                    : 'border-slate-200 dark:border-slate-800 hover:border-teal-400'
                }`}
              >
                <img
                  src={TPL_DESIGNS[k].src}
                  alt={TPL_DESIGNS[k].label}
                  className="w-full aspect-[210/297] object-cover rounded-lg border border-slate-200 dark:border-slate-700 mb-1.5"
                />
                <span className="text-[11px] font-bold block">{TPL_DESIGNS[k].label}</span>
              </button>
            ))}
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            يُطبَّق التصميم المختار على كل التقارير. التصميم المرفوع يُفضَّل أن يكون بنسبة A4 عمودية.
          </p>
        </div>
      )}

      {subTab === 'pr' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-5">
          <div>
            <h2 className="text-base font-bold">إعدادات طباعة التقارير</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              تُحفظ هذه الإعدادات وتُطبَّق على كل التقارير عند المعاينة أو الطباعة.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pr-min" className="block text-xs font-semibold mb-1">
                أصغر حجم للخط (بكسل)
              </label>
              <input
                id="pr-min"
                type="number"
                min={5}
                max={11}
                step={0.5}
                value={minFs}
                onChange={(e) => setMinFs(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="pr-max" className="block text-xs font-semibold mb-1">
                أكبر حجم للخط (بكسل)
              </label>
              <input
                id="pr-max"
                type="number"
                min={7}
                max={14}
                step={0.5}
                value={maxFs}
                onChange={(e) => setMaxFs(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs font-semibold">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={splitPages}
                onChange={(e) => setSplitPages(e.target.checked)}
                className="w-4 h-4 accent-teal-700"
              />
              <span>تقسيم الصفحات تلقائياً عند الكثافة</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showPatient}
                onChange={(e) => setShowPatient(e.target.checked)}
                className="w-4 h-4 accent-teal-700"
              />
              <span>بيانات المريض</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showRef}
                onChange={(e) => setShowRef(e.target.checked)}
                className="w-4 h-4 accent-teal-700"
              />
              <span>عمود المرجع (المدى الطبيعي)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showFlag}
                onChange={(e) => setShowFlag(e.target.checked)}
                className="w-4 h-4 accent-teal-700"
              />
              <span>عمود الحالة (Normal / High / Low)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showSig}
                onChange={(e) => setShowSig(e.target.checked)}
                className="w-4 h-4 accent-teal-700"
              />
              <span>التوقيعات</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={flagColors}
                onChange={(e) => setFlagColors(e.target.checked)}
                className="w-4 h-4 accent-teal-700"
              />
              <span>تلوين الحالة (أخضر / أحمر / أزرق)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={boldResults}
                onChange={(e) => setBoldResults(e.target.checked)}
                className="w-4 h-4 accent-teal-700"
              />
              <span>نتيجة بخط عريض</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pr-tech" className="block text-xs font-semibold mb-1">
                اسم الفني المختص
              </label>
              <input
                id="pr-tech"
                value={techName}
                onChange={(e) => setTechName(e.target.value)}
                placeholder="Technologist"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              />
            </div>
            <div>
              <label htmlFor="pr-dir" className="block text-xs font-semibold mb-1">
                اسم مدير المختبر
              </label>
              <input
                id="pr-dir"
                value={dirName}
                onChange={(e) => setDirName(e.target.value)}
                placeholder="Laboratory Director"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="pr-note" className="block text-xs font-semibold mb-1">
              ملاحظة تظهر أسفل كل تقرير
            </label>
            <input
              id="pr-note"
              value={footerNote}
              onChange={(e) => setFooterNote(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleSavePrint}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-teal-700 text-white hover:bg-teal-800"
            >
              حفظ إعدادات الطباعة
            </button>
            <button
              type="button"
              onClick={onPreviewSettings}
              className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              معاينة
            </button>
            <button
              type="button"
              onClick={onPrintSettings}
              className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              طباعة
            </button>
            <button
              type="button"
              onClick={() => onSavePrint({})}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700"
            >
              استعادة الافتراضي
            </button>
          </div>
        </div>
      )}

      {subTab === 'ui' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-5">
          <h2 className="text-base font-bold">المظهر والأصوات</h2>

          <label className="flex items-center gap-2.5 text-sm font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={soundOn}
              onChange={(e) => onToggleSound(e.target.checked)}
              className="w-4 h-4 accent-teal-700"
            />
            <span>تفعيل أصوات القائمة والبطاقات</span>
          </label>

          <div className="max-w-xs space-y-2">
            <label htmlFor="s-theme" className="block text-xs font-semibold">
              وضع الواجهة
            </label>
            <div className="flex gap-2">
              <select
                id="s-theme"
                value={themeVal}
                onChange={(e) => {
                  const next = e.target.value as LabSettings['theme'];
                  setThemeVal(next);
                  onChangeTheme(next);
                }}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              >
                <option value="auto">تلقائي (حسب الجهاز)</option>
                <option value="light">فاتح</option>
                <option value="dark">داكن</option>
              </select>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <h3 className="text-sm font-bold">خط التطبيق</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {customAppFont
                ? 'التطبيق يعمل الآن بخط Madika Arabic.'
                : 'التطبيق يعمل بالخط الافتراضي (Cairo / Amiri).'}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={customAppFont}
                onClick={() => onToggleAppFont(true)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-teal-700 text-white hover:bg-teal-800 disabled:opacity-45"
              >
                استخدام الخط المدمج (Madika)
              </button>
              <button
                type="button"
                onClick={() => onToggleAppFont(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                التراجع إلى الخط الافتراضي
              </button>
            </div>
          </div>
        </div>
      )}

      {subTab === 'data' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-5">
          <div>
            <h2 className="text-base font-bold">النسخ الاحتياطية والبيانات والأمان</h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 tabular-nums">
              المراجعون: <b>{patientCount}</b> · التحاليل المسجلة: <b>{catalogCount}</b>
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              المزامنة السحابية: <b>{syncText}</b>
            </p>
          </div>

          {/* Hidden Daily Stock Ledger Lock */}
          <div className="rounded-xl p-4 border border-dashed border-sky-500 bg-sky-50/40 dark:bg-sky-950/20 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-sky-800 dark:text-sky-300">
              {stockUnlocked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
              <span>سجل ترحيل المواد اليومي</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {!hasPw
                ? 'لم يُحدّد رقم سري بعد. أدخل رقماً وأكده لإنشائه.'
                : stockUnlocked
                ? 'السجل ظاهر الآن. اضغط إخفاء لإخفائه.'
                : 'السجل مخفي. أدخل الرقم السري لإظهاره.'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="pw-in" className="block text-xs font-semibold mb-1">
                  الرقم السري
                </label>
                <input
                  id="pw-in"
                  type="password"
                  value={pw1}
                  onChange={(e) => setPw1(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                />
              </div>
              <div>
                <label htmlFor="pw-in2" className="block text-xs font-semibold mb-1">
                  تأكيد الرقم أو الرقم الجديد
                </label>
                <input
                  id="pw-in2"
                  type="password"
                  value={pw2}
                  onChange={(e) => setPw2(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                id="pw-btn"
                onClick={handlePwAction}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white"
              >
                {!hasPw ? 'إنشاء الرقم السري' : stockUnlocked ? 'إخفاء السجل' : 'إظهار السجل'}
              </button>
              {hasPw && (
                <button
                  type="button"
                  onClick={handlePwChange}
                  className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  تغيير الرقم السري
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={onExportBackup}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-teal-700 text-white hover:bg-teal-800"
            >
              تصدير نسخة احتياطية (JSON)
            </button>
            <label className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
              استيراد نسخة احتياطية
              <input
                type="file"
                accept="application/json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onImportBackup(file);
                  e.target.value = '';
                }}
              />
            </label>
            <button
              type="button"
              onClick={onClearRecords}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700"
            >
              حذف جميع السجلات
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
