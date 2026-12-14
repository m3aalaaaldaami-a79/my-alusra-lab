import { Plus, Trash2, Wallet } from 'lucide-react';
import { useState } from 'react';
import type { DailyExpensesMap, Patient, TestCatalogItem } from '../types/lab';
import { computeDailyFinance, dayKey, findCatalogTest, fmtIqd } from '../utils/labLogic';

interface DailyAccountViewProps {
  patients: Patient[];
  catalog: TestCatalogItem[];
  expensesMap: DailyExpensesMap;
  onUpdateExpenses: (next: DailyExpensesMap) => void;
  onNotify: (msg: string) => void;
}

export function DailyAccountView({
  patients,
  catalog,
  expensesMap,
  onUpdateExpenses,
  onNotify,
}: DailyAccountViewProps) {
  const [dateKeyStr, setDateKeyStr] = useState(() => dayKey(new Date()));
  const [itemName, setItemName] = useState('');
  const [itemAmt, setItemAmt] = useState('');

  const { completedPatients, income, expenses, totalExpenses, surplus } =
    computeDailyFinance(dateKeyStr, patients, expensesMap);

  const handleAddExp = () => {
    const cleanName = itemName.trim();
    const amt = Number(itemAmt);
    if (!cleanName) {
      onNotify('أدخل اسم البند');
      return;
    }
    if (!(amt > 0)) {
      onNotify('أدخل مبلغاً صحيحاً');
      return;
    }
    const list = expensesMap[dateKeyStr] || [];
    onUpdateExpenses({
      ...expensesMap,
      [dateKeyStr]: [...list, { name: cleanName, amount: amt }],
    });
    setItemName('');
    setItemAmt('');
  };

  const handleDeleteExp = (idx: number) => {
    const list = expensesMap[dateKeyStr] || [];
    onUpdateExpenses({
      ...expensesMap,
      [dateKeyStr]: list.filter((_, i) => i !== idx),
    });
  };

  return (
    <section id="t-family" className="space-y-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-teal-50 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <label htmlFor="dy-date" className="block text-xs font-semibold mb-1">
              اليوم المالي
            </label>
            <input
              id="dy-date"
              type="date"
              value={dateKeyStr}
              onChange={(e) => setDateKeyStr(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-mono"
            />
          </div>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          الدخل يُحسب تلقائياً من مبالغ التحاليل للمراجعين الذين أُنجزت نتائجهم في هذا اليوم.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <div className="text-xs text-slate-500">الدخل اليومي (تلقائي)</div>
          <div className="text-2xl font-extrabold text-teal-700 dark:text-teal-400 tabular-nums mt-1">
            {fmtIqd(income)}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">{completedPatients.length} مراجع</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <div className="text-xs text-slate-500">مجموع المصاريف</div>
          <div className="text-2xl font-extrabold text-rose-600 dark:text-rose-400 tabular-nums mt-1">
            {fmtIqd(totalExpenses)}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">{expenses.length} بند</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <div className="text-xs text-slate-500">الفائض اليومي</div>
          <div
            className={`text-2xl font-extrabold tabular-nums mt-1 ${
              surplus < 0 ? 'text-rose-600' : 'text-emerald-700 dark:text-emerald-400'
            }`}
          >
            {fmtIqd(surplus)}
          </div>
          {surplus < 0 && <div className="text-xs text-rose-600 mt-0.5">عجز في هذا اليوم</div>}
        </div>
      </div>

      {/* Income table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 overflow-x-auto">
        <h3 className="text-sm font-bold mb-3">الدخل اليومي: المراجعون المنجزة تحاليلهم</h3>
        <table className="w-full text-right border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
              <th className="py-2 px-2">المراجع</th>
              <th className="py-2 px-2">التحاليل المنجزة</th>
              <th className="py-2 px-2">المبلغ</th>
            </tr>
          </thead>
          <tbody>
            {completedPatients.length === 0 ? (
              <tr>
                <td colSpan={3} className="py-4 text-center text-slate-500">
                  لا توجد بيانات لهذا اليوم
                </td>
              </tr>
            ) : (
              completedPatients.map((p) => (
                <tr key={p.id} className="border-b border-slate-100 dark:border-slate-800">
                  <td className="py-2 px-2 font-bold">{p.name}</td>
                  <td className="py-2 px-2 text-xs text-slate-600 dark:text-slate-300">
                    {(p.tests || [])
                      .map((c) => findCatalogTest(catalog, c)?.name || c)
                      .join('، ')}
                  </td>
                  <td className="py-2 px-2 tabular-nums font-bold text-teal-700 dark:text-teal-400">
                    {fmtIqd(p.total)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Expenses */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <h3 className="text-sm font-bold">المصاريف اليومية</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div>
            <label htmlFor="dy-name" className="block text-xs font-semibold mb-1">
              البند
            </label>
            <input
              id="dy-name"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder="مثال: كهرباء، رواتب، مواد تنظيف"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
            />
          </div>
          <div>
            <label htmlFor="dy-amt" className="block text-xs font-semibold mb-1">
              المبلغ (د.ع)
            </label>
            <input
              id="dy-amt"
              type="number"
              min={0}
              value={itemAmt}
              onChange={(e) => setItemAmt(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm tabular-nums"
            />
          </div>
          <button
            type="button"
            onClick={handleAddExp}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-teal-700 hover:bg-teal-800 text-white"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة البند</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2 px-2">البند</th>
                <th className="py-2 px-2">المبلغ</th>
                <th className="py-2 px-2">حذف</th>
              </tr>
            </thead>
            <tbody>
              {expenses.length === 0 ? (
                <tr>
                  <td colSpan={3} className="py-4 text-center text-slate-500">
                    لا توجد مصاريف مسجلة لهذا اليوم
                  </td>
                </tr>
              ) : (
                expenses.map((ex, i) => (
                  <tr key={`${ex.name}-${i}`} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="py-2 px-2 font-semibold">{ex.name}</td>
                    <td className="py-2 px-2 tabular-nums font-bold">{fmtIqd(ex.amount)}</td>
                    <td className="py-2 px-2">
                      <button
                        type="button"
                        aria-label={`حذف مصروف ${ex.name}`}
                        onClick={() => handleDeleteExp(i)}
                        className="p-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
