import { Check, ShoppingBasket, X } from 'lucide-react';
import { useState, type DragEvent } from 'react';
import { CATEGORIES, CAT_COLORS } from '../data/catalog';
import type { Patient, SortMode, TestCatalogItem } from '../types/lab';
import { findCatalogTest, fmtIqd, sortCatalogTests, vid } from '../utils/labLogic';
import { playCardSound, playFxAdd, playFxDrop, playFxRemove } from '../utils/sound';

const SORT_OPTS: Array<[SortMode, string]> = [
  ['custom', 'ترتيبي اليدوي (بالسحب)'],
  ['def', 'الترتيب الافتراضي'],
  ['name', 'الاسم (أ - ي)'],
  ['pAsc', 'السعر: الأقل أولاً'],
  ['pDesc', 'السعر: الأعلى أولاً'],
  ['cat', 'التصنيف'],
  ['type', 'النوع (داخلي أولاً)'],
  ['most', 'الأكثر طلباً'],
  ['sel', 'المختارة أولاً'],
];

interface TestsSelectionViewProps {
  patients: Patient[];
  catalog: TestCatalogItem[];
  currentPatientId: string | null;
  sortMode: SortMode;
  customOrder: string[];
  onSelectPatient: (id: string) => void;
  onChangeSort: (mode: SortMode) => void;
  onUpdateCustomOrder: (nextOrder: string[]) => void;
  onToggleTest: (code: string) => void;
  onSendToWaiting: (discount: number) => void;
  onGoReception: () => void;
}

export function TestsSelectionView({
  patients,
  catalog,
  currentPatientId,
  sortMode,
  customOrder,
  onSelectPatient,
  onChangeSort,
  onUpdateCustomOrder,
  onToggleTest,
  onSendToWaiting,
  onGoReception,
}: TestsSelectionViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [discount, setDiscount] = useState(0);
  const [dockOpen, setDockOpen] = useState(false);
  const [dockOver, setDockOver] = useState(false);
  const [dragCode, setDragCode] = useState<string | null>(null);
  const [dragSource, setDragSource] = useState<'grid' | 'chip' | null>(null);
  const [dropHint, setDropHint] = useState<{ code: string; pos: 'before' | 'after' } | null>(null);

  const pendingPatients = patients.filter((p) => p.status === 'tests');
  const activePatient =
    patients.find((p) => p.id === currentPatientId && p.status === 'tests') ||
    pendingPatients[0] ||
    null;

  const selectedCodes = Array.isArray(activePatient?.tests) ? activePatient.tests : [];
  const filtered = catalog.filter((t) => {
    if (t.active === false) return false;
    if (category && t.cat !== category) return false;
    const q = query.trim().toLowerCase();
    if (q && !t.name.toLowerCase().includes(q) && !t.code.toLowerCase().includes(q)) {
      return false;
    }
    return true;
  });

  const sortedTests = sortCatalogTests(filtered, sortMode, selectedCodes, patients, customOrder);
  const subtotal = selectedCodes.reduce(
    (sum, code) => sum + (findCatalogTest(catalog, code)?.price || 0),
    0
  );
  const netTotal = Math.max(0, subtotal - (Number(discount) || 0));

  const handleCardClick = (code: string) => {
    const wasSelected = selectedCodes.includes(code);
    playCardSound(wasSelected ? 'deselect' : 'select');
    onToggleTest(code);
  };

  const handleGridDragStart = (e: DragEvent<HTMLButtonElement>, code: string) => {
    setDragCode(code);
    setDragSource('grid');
    setDockOpen(true);
    try {
      e.dataTransfer.setData('text/plain', code);
      e.dataTransfer.effectAllowed = 'move';
    } catch {
      // ignore
    }
  };

  const handleCardDrop = (e: DragEvent<HTMLButtonElement>, targetCode: string) => {
    e.preventDefault();
    if (dragSource === 'chip' && dragCode) {
      if (selectedCodes.includes(dragCode)) {
        onToggleTest(dragCode);
        playFxRemove();
      }
      setDragCode(null);
      setDragSource(null);
      setDropHint(null);
      return;
    }
    if (!dragCode || dragSource !== 'grid' || dragCode === targetCode) {
      setDropHint(null);
      return;
    }
    const base = sortCatalogTests(
      catalog.filter((t) => t.active !== false),
      sortMode,
      selectedCodes,
      patients,
      customOrder
    ).map((t) => t.code);

    const fromIdx = base.indexOf(dragCode);
    if (fromIdx < 0) return;
    base.splice(fromIdx, 1);
    let toIdx = base.indexOf(targetCode);
    if (toIdx < 0) return;
    if (dropHint?.pos === 'after') toIdx++;
    base.splice(toIdx, 0, dragCode);
    onUpdateCustomOrder(base);
    setDragCode(null);
    setDragSource(null);
    setDropHint(null);
  };

  const handleDockDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDockOver(false);
    if (dragSource !== 'grid' || !dragCode) return;
    if (activePatient && !selectedCodes.includes(dragCode)) {
      onToggleTest(dragCode);
      playFxAdd();
      playFxDrop();
    }
    setDragCode(null);
    setDragSource(null);
  };

  return (
    <section id="t-tests" className={`space-y-4 ${dockOpen ? 'pb-56' : 'pb-24'}`}>
      {/* Patient & Filters Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div>
            <label
              htmlFor="t-pick"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1"
            >
              المراجع
            </label>
            <select
              id="t-pick"
              value={activePatient?.id || ''}
              onChange={(e) => onSelectPatient(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
            >
              {pendingPatients.length === 0 ? (
                <option value="">لا يوجد مراجعون بانتظار اختيار التحاليل</option>
              ) : (
                pendingPatients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {vid(p)}
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label
              htmlFor="t-q"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1"
            >
              بحث عن تحليل
            </label>
            <input
              id="t-q"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="اسم التحليل أو الرمز..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="t-cat"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1"
            >
              التصنيف
            </label>
            <select
              id="t-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
            >
              <option value="">الكل</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="t-sort"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1"
            >
              ترتيب البطاقات
            </label>
            <select
              id="t-sort"
              value={sortMode}
              onChange={(e) => onChangeSort(e.target.value as SortMode)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
            >
              {SORT_OPTS.map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {!activePatient && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
            لا يوجد مراجع محدد بانتظار اختيار التحاليل. أضف مراجعاً أولاً من الاستقبال.
          </p>
          <button
            type="button"
            onClick={onGoReception}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-teal-700 text-white hover:bg-teal-800"
          >
            الانتقال للاستقبال
          </button>
        </div>
      )}

      {/* High-density Clinical Catalog Cards Grid */}
      <div
        id="t-grid"
        onDragOver={(e) => {
          if (dragSource === 'chip') e.preventDefault();
        }}
        onDrop={(e) => {
          if (dragSource === 'chip' && dragCode) {
            e.preventDefault();
            if (selectedCodes.includes(dragCode)) {
              onToggleTest(dragCode);
              playFxRemove();
            }
            setDragCode(null);
            setDragSource(null);
          }
        }}
        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 xl:grid-cols-6 gap-2.5"
      >
        {sortedTests.map((t) => {
          const isSelected = selectedCodes.includes(t.code);
          const color = CAT_COLORS[t.cat] || '#334155';
          const tatText = t.tat >= 1440 ? `${Math.round(t.tat / 1440)} يوم` : `${t.tat} د`;

          return (
            <button
              key={t.code}
              type="button"
              draggable
              data-code={t.code}
              onClick={() => handleCardClick(t.code)}
              onMouseEnter={() => playCardSound('hover')}
              onDragStart={(e) => handleGridDragStart(e, t.code)}
              onDragOver={(e) => {
                if (!dragCode) return;
                e.preventDefault();
                const rect = e.currentTarget.getBoundingClientRect();
                const before = e.clientX - rect.left < rect.width / 2;
                setDropHint({ code: t.code, pos: before ? 'before' : 'after' });
              }}
              onDragLeave={() => setDropHint((h) => (h?.code === t.code ? null : h))}
              onDrop={(e) => handleCardDrop(e, t.code)}
              onDragEnd={() => {
                setDragCode(null);
                setDragSource(null);
                setDropHint(null);
              }}
              style={{ borderTopColor: color, borderTopWidth: '3px' }}
              className={`group relative flex flex-col justify-between text-right rounded-xl p-2.5 min-h-[92px] border transition-all select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                isSelected
                  ? 'bg-teal-700 text-white border-teal-800 shadow-md ring-2 ring-teal-500/70'
                  : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border-slate-200 dark:border-slate-800 hover:border-teal-400 hover:-translate-y-0.5 hover:shadow-sm'
              } ${
                dropHint?.code === t.code
                  ? dropHint.pos === 'before'
                    ? 'ring-2 ring-amber-500'
                    : 'ring-2 ring-sky-500'
                  : ''
              }`}
            >
              <div className="flex items-center justify-between gap-1 w-full text-[11px] font-mono">
                <span
                  className={`font-bold ${
                    isSelected ? 'text-teal-100' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {t.code} · {t.type === 'int' ? 'داخلي' : 'خارجي'}
                </span>
                {isSelected && <Check className="w-4 h-4 text-white shrink-0" />}
              </div>

              <div className="text-xs font-bold leading-snug my-1.5 line-clamp-2">{t.name}</div>

              <div className="flex items-center justify-between gap-1 w-full text-[11px] tabular-nums pt-1 border-t border-black/10 dark:border-white/10">
                <span className="font-extrabold">{fmtIqd(t.price)}</span>
                <span className={isSelected ? 'text-teal-100' : 'text-slate-500 dark:text-slate-400'}>
                  {tatText}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Cashier Totals & Send to Waiting */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">المجموع قبل الخصم</div>
            <div className="text-xl font-extrabold tabular-nums text-slate-900 dark:text-white">
              {fmtIqd(subtotal)}
            </div>
          </div>

          <div>
            <label
              htmlFor="t-disc"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1"
            >
              الخصم (د.ع)
            </label>
            <input
              id="t-disc"
              type="number"
              min={0}
              value={discount}
              onChange={(e) => setDiscount(Math.max(0, Number(e.target.value) || 0))}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm tabular-nums text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">الصافي المستحق</div>
            <div className="text-2xl font-extrabold tabular-nums text-teal-700 dark:text-teal-400">
              {fmtIqd(netTotal)}
            </div>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            عدد التحاليل المختارة: <b className="text-slate-900 dark:text-white">{selectedCodes.length}</b>
          </span>
          <button
            type="button"
            onClick={() => onSendToWaiting(discount)}
            className="px-6 py-2.5 rounded-xl text-sm font-bold text-white bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 shadow-sm transition-colors"
          >
            حفظ في السجل وإرسال للانتظار
          </button>
        </div>
      </div>

      {/* Interactive Test Basket Dock */}
      {dockOpen && (
        <div
          id="t-dock"
          onDragOver={(e) => {
            if (dragSource === 'grid') {
              e.preventDefault();
              setDockOver(true);
            }
          }}
          onDragLeave={() => setDockOver(false)}
          onDrop={handleDockDrop}
          className={`fixed bottom-20 left-4 right-4 lg:right-68 z-30 rounded-2xl p-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-2 shadow-2xl transition-all ${
            dockOver
              ? 'border-teal-600 scale-[1.01]'
              : 'border-dashed border-teal-400 dark:border-teal-700'
          }`}
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
              <ShoppingBasket className="w-4 h-4 text-teal-600" />
              <span>سلة التحاليل للمراجع</span>
              {selectedCodes.length > 0 && (
                <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  ({selectedCodes.length} تحليل)
                </span>
              )}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-extrabold text-teal-700 dark:text-teal-400 tabular-nums">
                {fmtIqd(subtotal)}
              </span>
              <button
                type="button"
                aria-label="إغلاق سلة التحاليل"
                onClick={() => setDockOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 py-3 min-h-[48px]">
            {selectedCodes.length === 0 ? (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                لم تُختر تحاليل بعد. اسحب بطاقة إلى هنا أو اضغط عليها لاختيارها.
              </span>
            ) : (
              selectedCodes.map((code) => {
                const t = findCatalogTest(catalog, code);
                return (
                  <span
                    key={code}
                    draggable
                    onDragStart={(e) => {
                      setDragCode(code);
                      setDragSource('chip');
                      try {
                        e.dataTransfer.setData('text/plain', code);
                      } catch {
                        // ignore
                      }
                    }}
                    onDragEnd={() => {
                      setDragCode(null);
                      setDragSource(null);
                    }}
                    style={{ backgroundColor: (t && CAT_COLORS[t.cat]) || '#0f766e' }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold text-white shadow-xs cursor-grab"
                  >
                    <span>{t?.name || code}</span>
                    <span className="opacity-85 tabular-nums">{fmtIqd(t?.price || 0)}</span>
                    <button
                      type="button"
                      aria-label={`إزالة ${t?.name || code}`}
                      onClick={() => {
                        onToggleTest(code);
                        playFxRemove();
                      }}
                      className="p-0.5 rounded hover:bg-black/20"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                );
              })
            )}
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            اسحب البطاقة إلى السلة لاختيارها، أو اضغط × لإزالتها.
          </p>
        </div>
      )}

      {/* Floating Basket Button */}
      <button
        type="button"
        id="basket-fab"
        aria-label="سلة التحاليل"
        onClick={() => setDockOpen((v) => !v)}
        className={`fixed bottom-5 left-5 z-40 w-14 h-14 rounded-full bg-amber-500 hover:bg-amber-600 text-white shadow-xl flex items-center justify-center transition-transform hover:scale-105 ${
          dockOpen ? 'ring-4 ring-white dark:ring-slate-900' : ''
        }`}
      >
        <ShoppingBasket className="w-6 h-6" />
        <span className="absolute -top-1 -right-1 min-w-[22px] h-[22px] px-1.5 rounded-full bg-rose-600 text-white text-xs font-extrabold flex items-center justify-center border-2 border-white tabular-nums">
          {selectedCodes.length}
        </span>
      </button>
    </section>
  );
}
