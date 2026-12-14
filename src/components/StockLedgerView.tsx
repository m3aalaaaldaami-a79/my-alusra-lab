import { Package, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { RecipeItem, StatsRange, StockState, TestCatalogItem } from '../types/lab';
import {
  calculateMatStock,
  getPeriodBounds,
  isDateInBounds,
  uid,
} from '../utils/labLogic';

interface StockLedgerViewProps {
  stock: StockState;
  catalog: TestCatalogItem[];
  onUpdateStock: (next: StockState) => void;
  onNotify: (msg: string) => void;
}

export function StockLedgerView({
  stock,
  catalog,
  onUpdateStock,
  onNotify,
}: StockLedgerViewProps) {
  const [moveType, setMoveType] = useState<'in' | 'out'>('in');
  const [moveMatId, setMoveMatId] = useState(stock.mats[0]?.id || '');
  const [moveQty, setMoveQty] = useState('');
  const [moveNote, setMoveNote] = useState('');
  const [range, setRange] = useState<StatsRange>('month');

  const internalTests = catalog.filter((t) => t.type === 'int');
  const [selectedTestCode, setSelectedTestCode] = useState(internalTests[0]?.code || '');
  const [recipeRows, setRecipeRows] = useState<RecipeItem[]>([]);

  const [newMatName, setNewMatName] = useState('');
  const [newMatUnit, setNewMatUnit] = useState('piece');
  const [newMatOpen, setNewMatOpen] = useState('');

  useEffect(() => {
    if (!moveMatId && stock.mats[0]) {
      setMoveMatId(stock.mats[0].id);
    }
  }, [moveMatId, stock.mats]);

  useEffect(() => {
    if (!selectedTestCode && internalTests[0]) {
      setSelectedTestCode(internalTests[0].code);
    }
  }, [selectedTestCode, internalTests]);

  useEffect(() => {
    if (!selectedTestCode) return;
    setRecipeRows((stock.recipes[selectedTestCode] || []).map((r) => ({ ...r })));
  }, [selectedTestCode, stock.recipes]);

  const handleAddMove = () => {
    const q = Number(moveQty);
    if (!moveMatId || !(q > 0)) {
      onNotify('اختر المادة وأدخل كمية صحيحة');
      return;
    }
    const next: StockState = {
      ...stock,
      log: [
        ...stock.log,
        {
          type: moveType,
          mat: moveMatId,
          qty: q,
          date: new Date().toISOString(),
          ref: '',
          note: moveNote.trim(),
        },
      ],
    };
    onUpdateStock(next);
    setMoveQty('');
    setMoveNote('');
    onNotify('تم تسجيل الحركة');
  };

  const handleAddMaterial = () => {
    const nm = newMatName.trim();
    if (!nm) {
      onNotify('أدخل اسم المادة');
      return;
    }
    const nextMat = {
      id: uid(),
      name: nm,
      unit: newMatUnit.trim() || 'piece',
      open: Number(newMatOpen) || 0,
    };
    onUpdateStock({ ...stock, mats: [...stock.mats, nextMat] });
    setNewMatName('');
    setNewMatUnit('piece');
    setNewMatOpen('');
    onNotify('تمت إضافة المادة');
  };

  const handleSaveRecipe = () => {
    if (!selectedTestCode) return;
    onUpdateStock({
      ...stock,
      recipes: {
        ...stock.recipes,
        [selectedTestCode]: recipeRows.map((r) => ({ ...r })),
      },
    });
    onNotify('تم حفظ مواد التحليل');
  };

  const bounds = getPeriodBounds(range);
  const L = stock.log.filter((l) => isDateInBounds(l.date, bounds));
  const totIn = L.filter((l) => l.type === 'in').reduce((s, l) => s + l.qty, 0);
  const totOut = L.filter((l) => l.type === 'out').reduce((s, l) => s + l.qty, 0);
  const autoN = L.filter((l) => l.type === 'out' && l.ref).length;

  const matName = (id: string) => stock.mats.find((m) => m.id === id)?.name || id;

  return (
    <section id="t-stock" className="space-y-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="p-2 rounded-lg bg-sky-50 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400">
            <Package className="w-5 h-5" />
          </div>
          <h2 className="text-base font-bold">حركة يومية للمواد المختبرية</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label htmlFor="k-type" className="block text-xs font-semibold mb-1">
              نوع الحركة
            </label>
            <select
              id="k-type"
              value={moveType}
              onChange={(e) => setMoveType(e.target.value as 'in' | 'out')}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
            >
              <option value="in">وارد (استلام)</option>
              <option value="out">صرف يدوي</option>
            </select>
          </div>
          <div>
            <label htmlFor="k-mat" className="block text-xs font-semibold mb-1">
              المادة
            </label>
            <select
              id="k-mat"
              value={moveMatId}
              onChange={(e) => setMoveMatId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
            >
              {stock.mats.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="k-qty" className="block text-xs font-semibold mb-1">
              الكمية
            </label>
            <input
              id="k-qty"
              type="number"
              min={0}
              value={moveQty}
              onChange={(e) => setMoveQty(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="k-note" className="block text-xs font-semibold mb-1">
              ملاحظة
            </label>
            <input
              id="k-note"
              value={moveNote}
              onChange={(e) => setMoveNote(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={handleAddMove}
          className="px-5 py-2 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white"
        >
          تسجيل الحركة
        </button>
      </div>

      {/* Stock Overview */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-bold">الإحصائيات والمخزون</h3>
          <select
            aria-label="فترة المخزون"
            value={range}
            onChange={(e) => setRange(e.target.value as StatsRange)}
            className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
          >
            <option value="today">اليوم</option>
            <option value="week">آخر 7 أيام</option>
            <option value="month">هذا الشهر</option>
            <option value="all">الكل</option>
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="text-xs text-slate-500">إجمالي الوارد</div>
            <div className="text-xl font-extrabold tabular-nums">{totIn}</div>
          </div>
          <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="text-xs text-slate-500">إجمالي المصروف</div>
            <div className="text-xl font-extrabold tabular-nums">{totOut}</div>
          </div>
          <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="text-xs text-slate-500">تحاليل داخلية مخصومة تلقائياً</div>
            <div className="text-xl font-extrabold tabular-nums">{autoN}</div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2 px-2">المادة</th>
                <th className="py-2 px-2">الوحدة</th>
                <th className="py-2 px-2">الوارد</th>
                <th className="py-2 px-2">المصروف</th>
                <th className="py-2 px-2">المخزون الحالي</th>
                <th className="py-2 px-2">الحالة</th>
              </tr>
            </thead>
            <tbody>
              {stock.mats.map((m) => {
                const mLogs = L.filter((l) => l.mat === m.id);
                const ins = mLogs.filter((l) => l.type === 'in').reduce((s, l) => s + l.qty, 0);
                const outs = mLogs.filter((l) => l.type === 'out').reduce((s, l) => s + l.qty, 0);
                const st = calculateMatStock(stock, m.id);
                return (
                  <tr key={m.id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="py-2 px-2 font-semibold">{m.name}</td>
                    <td className="py-2 px-2">{m.unit}</td>
                    <td className="py-2 px-2 tabular-nums">{ins}</td>
                    <td className="py-2 px-2 tabular-nums">{outs}</td>
                    <td className="py-2 px-2 tabular-nums font-bold">{st}</td>
                    <td className="py-2 px-2 font-bold">
                      {st <= 0 ? (
                        <span className="text-rose-600">نفد</span>
                      ) : st <= 5 ? (
                        <span className="text-amber-600">منخفض</span>
                      ) : (
                        'جيد'
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Log */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
        <h3 className="text-sm font-bold mb-3">سجل الحركات</h3>
        <div className="max-h-80 overflow-y-auto">
          <table className="w-full text-right border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2 px-2">التاريخ</th>
                <th className="py-2 px-2">الحركة</th>
                <th className="py-2 px-2">المادة</th>
                <th className="py-2 px-2">الكمية</th>
                <th className="py-2 px-2">المرجع</th>
                <th className="py-2 px-2">ملاحظة</th>
              </tr>
            </thead>
            <tbody>
              {stock.log.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-4 text-center text-slate-500">
                    لا توجد حركات مسجلة
                  </td>
                </tr>
              ) : (
                stock.log
                  .slice()
                  .reverse()
                  .slice(0, 300)
                  .map((l, idx) => (
                    <tr key={`${l.date}-${idx}`} className="border-b border-slate-100 dark:border-slate-800">
                      <td className="py-1.5 px-2 tabular-nums font-mono">
                        {new Date(l.date).toLocaleString('en-GB')}
                      </td>
                      <td className="py-1.5 px-2">{l.type === 'in' ? 'وارد' : 'صرف'}</td>
                      <td className="py-1.5 px-2 font-semibold">{matName(l.mat)}</td>
                      <td className="py-1.5 px-2 tabular-nums">{l.qty}</td>
                      <td className="py-1.5 px-2 font-mono">{l.ref || ''}</td>
                      <td className="py-1.5 px-2">{l.note || ''}</td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recipes */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
        <h3 className="text-sm font-bold">مواد كل تحليل داخلي</h3>
        <select
          aria-label="التحليل"
          value={selectedTestCode}
          onChange={(e) => setSelectedTestCode(e.target.value)}
          className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
        >
          {internalTests.map((t) => (
            <option key={t.code} value={t.code}>
              {t.code} — {t.name}
            </option>
          ))}
        </select>

        <div className="space-y-2">
          {recipeRows.length === 0 ? (
            <p className="text-xs text-slate-500">لا توجد مواد مرتبطة بهذا التحليل</p>
          ) : (
            recipeRows.map((r, i) => (
              <div key={i} className="flex flex-wrap items-center gap-2">
                <select
                  value={r.m}
                  onChange={(e) =>
                    setRecipeRows((prev) =>
                      prev.map((row, idx) => (idx === i ? { ...row, m: e.target.value } : row))
                    )
                  }
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                >
                  {stock.mats.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={0}
                  step={0.5}
                  value={r.q}
                  onChange={(e) =>
                    setRecipeRows((prev) =>
                      prev.map((row, idx) =>
                        idx === i ? { ...row, q: Number(e.target.value) || 0 } : row
                      )
                    )
                  }
                  className="w-28 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm tabular-nums"
                />
                <button
                  type="button"
                  aria-label="حذف المادة من الوصفة"
                  onClick={() => setRecipeRows((prev) => prev.filter((_, idx) => idx !== i))}
                  className="p-2 rounded-xl bg-rose-600 text-white hover:bg-rose-700"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              if (!stock.mats[0]) {
                onNotify('أضف مواد أولاً');
                return;
              }
              setRecipeRows((prev) => [...prev, { m: stock.mats[0].id, q: 1 }]);
            }}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-700"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة مادة للتحليل</span>
          </button>
          <button
            type="button"
            onClick={handleSaveRecipe}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-teal-700 text-white hover:bg-teal-800"
          >
            حفظ مواد التحليل
          </button>
        </div>
      </div>

      {/* Add Material */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
        <h3 className="text-sm font-bold">إضافة مادة جديدة</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="k-nm" className="block text-xs font-semibold mb-1">
              اسم المادة
            </label>
            <input
              id="k-nm"
              value={newMatName}
              onChange={(e) => setNewMatName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
            />
          </div>
          <div>
            <label htmlFor="k-un" className="block text-xs font-semibold mb-1">
              الوحدة
            </label>
            <input
              id="k-un"
              value={newMatUnit}
              onChange={(e) => setNewMatUnit(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
            />
          </div>
          <div>
            <label htmlFor="k-op" className="block text-xs font-semibold mb-1">
              المخزون الافتتاحي
            </label>
            <input
              id="k-op"
              type="number"
              min={0}
              value={newMatOpen}
              onChange={(e) => setNewMatOpen(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm tabular-nums"
            />
          </div>
        </div>
        <button
          type="button"
          onClick={handleAddMaterial}
          className="px-4 py-2 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white"
        >
          إضافة المادة
        </button>
      </div>
    </section>
  );
}
