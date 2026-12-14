import { Archive, Eye, MessageCircle, Printer, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { Patient } from '../types/lab';
import { buildPatientWaUrl, fmtIqd } from '../utils/labLogic';

const STATUS_AR: Record<string, string> = {
  tests: 'اختيار التحاليل',
  waiting: 'قيد الانتظار',
  results: 'تم إدخال النتائج',
  done: 'مكتمل',
};

interface RecordsViewProps {
  patients: Patient[];
  labNameAr: string;
  onPreview: (patient: Patient) => void;
  onPrint: (patient: Patient) => void;
  onDelete: (patientId: string) => void;
}

export function RecordsView({
  patients,
  labNameAr,
  onPreview,
  onPrint,
  onDelete,
}: RecordsViewProps) {
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const list = patients
    .filter(
      (p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.phone || '').includes(q)
    )
    .slice()
    .reverse();

  return (
    <section id="t-records" className="space-y-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs">
        <label
          htmlFor="s-q"
          className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
        >
          بحث في سجل المراجعين
        </label>
        <input
          id="s-q"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث بالاسم أو رقم الهاتف..."
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
        />
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs overflow-x-auto">
        {list.length === 0 ? (
          <div className="py-10 text-center">
            <Archive className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-700 mb-3" />
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              لا توجد سجلات مطابقة.
            </p>
          </div>
        ) : (
          <table className="w-full text-right border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2.5 px-2">التاريخ</th>
                <th className="py-2.5 px-2">الاسم</th>
                <th className="py-2.5 px-2">الهاتف</th>
                <th className="py-2.5 px-2">التحاليل</th>
                <th className="py-2.5 px-2">المبلغ</th>
                <th className="py-2.5 px-2">الحالة</th>
                <th className="py-2.5 px-2">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {list.map((p) => (
                <tr
                  key={p.id}
                  className="border-b border-slate-100 dark:border-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                >
                  <td className="py-2.5 px-2 tabular-nums font-mono text-xs text-slate-600 dark:text-slate-400">
                    {new Date(p.date).toLocaleDateString('en-GB')}
                  </td>
                  <td className="py-2.5 px-2 font-bold text-slate-900 dark:text-white">
                    {p.name}
                  </td>
                  <td dir="ltr" className="py-2.5 px-2 tabular-nums font-mono text-xs text-right">
                    {p.phone || '—'}
                  </td>
                  <td className="py-2.5 px-2 tabular-nums font-bold">{(p.tests || []).length}</td>
                  <td className="py-2.5 px-2 tabular-nums font-bold text-teal-700 dark:text-teal-400">
                    {fmtIqd(p.total)}
                  </td>
                  <td className="py-2.5 px-2 text-xs">{STATUS_AR[p.status] || p.status}</td>
                  <td className="py-2.5 px-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onPreview(p)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>معاينة</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onPrint(p)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>طباعة</span>
                      </button>
                      {p.phone && (
                        <a
                          href={buildPatientWaUrl(p, labNameAr)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>واتساب</span>
                        </a>
                      )}
                      <button
                        type="button"
                        aria-label={`حذف سجل ${p.name}`}
                        onClick={() => onDelete(p.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>حذف</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
