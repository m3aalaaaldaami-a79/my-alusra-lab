import { useState } from 'react';
import type {
  OrderRecord,
  Patient,
  StatsRange,
  StatsSection,
  StockState,
  TestCatalogItem,
} from '../types/lab';
import {
  calculateMatStock,
  expandTests,
  findCatalogTest,
  flagEn,
  fmtIqd,
  getPeriodBounds,
  isDateInBounds,
  rptVal,
} from '../utils/labLogic';
import { TEMPLATES } from '../data/templates';

const ST_SECS: Array<[StatsSection, string]> = [
  ['ov', 'نظرة عامة'],
  ['pt', 'المراجعون'],
  ['ts', 'التحاليل'],
  ['fi', 'المالية'],
  ['rs', 'النتائج'],
  ['mt', 'المواد والمخزون'],
  ['od', 'الطلبيات'],
];

interface StatsViewProps {
  patients: Patient[];
  catalog: TestCatalogItem[];
  stock: StockState;
  orders: OrderRecord[];
}

function KpiCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5">
      <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
      <div className="text-xl font-extrabold text-teal-700 dark:text-teal-400 tabular-nums mt-1">
        {value}
      </div>
      {sub && <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{sub}</div>}
    </div>
  );
}

function BarList({
  rows,
  color = '#0f766e',
}: {
  rows: Array<{ l: string; v: number; t?: string }>;
  color?: string;
}) {
  if (!rows.length) {
    return <p className="text-xs text-slate-500 dark:text-slate-400">لا توجد بيانات</p>;
  }
  const max = Math.max(1, ...rows.map((r) => r.v));
  return (
    <div className="space-y-2">
      {rows.map((r) => (
        <div key={r.l} className="flex items-center gap-3 text-xs">
          <div className="w-36 truncate text-slate-700 dark:text-slate-300 font-medium">
            {r.l}
          </div>
          <div className="flex-1 h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${Math.round((r.v / max) * 100)}%`, backgroundColor: color }}
            />
          </div>
          <div className="w-24 text-left font-bold tabular-nums text-slate-900 dark:text-white">
            {r.t !== undefined ? r.t : r.v}
          </div>
        </div>
      ))}
    </div>
  );
}

export function StatsView({ patients, catalog, stock, orders }: StatsViewProps) {
  const [range, setRange] = useState<StatsRange>('month');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [section, setSection] = useState<StatsSection>('ov');

  const bounds = getPeriodBounds(range, fromDate, toDate);
  const P = patients.filter((p) => isDateInBounds(p.date, bounds));

  const buildDays = () => {
    const end = new Date(Math.min(bounds.end.getTime(), Date.now()));
    const start = new Date(Math.max(bounds.start.getTime(), end.getTime() - 29 * 86400000));
    start.setHours(0, 0, 0, 0);
    const out: Array<{ label: string; n: number; rev: number }> = [];
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const a = new Date(d);
      a.setHours(0, 0, 0, 0);
      const b = new Date(a);
      b.setDate(b.getDate() + 1);
      const ps = patients.filter((p) => {
        const x = new Date(p.date);
        return x >= a && x < b;
      });
      out.push({
        label: a.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit' }),
        n: ps.length,
        rev: ps.reduce((s, p) => s + (p.total || 0), 0),
      });
    }
    return out;
  };

  return (
    <section id="t-stats" className="space-y-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label
              htmlFor="st-range"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1"
            >
              الفترة الزمنية
            </label>
            <select
              id="st-range"
              value={range}
              onChange={(e) => setRange(e.target.value as StatsRange)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
            >
              <option value="today">اليوم</option>
              <option value="week">آخر 7 أيام</option>
              <option value="month">هذا الشهر</option>
              <option value="all">كل الفترات</option>
              <option value="custom">فترة مخصصة</option>
            </select>
          </div>

          {range === 'custom' && (
            <>
              <div>
                <label
                  htmlFor="st-from"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1"
                >
                  من
                </label>
                <input
                  id="st-from"
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="st-to"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1"
                >
                  إلى
                </label>
                <input
                  id="st-to"
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                />
              </div>
            </>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-200 dark:border-slate-800">
          {ST_SECS.map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setSection(k)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                section === k
                  ? 'bg-teal-700 text-white border-teal-700'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-teal-50 dark:hover:bg-slate-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {section === 'ov' && (() => {
        const rev = P.reduce((s, p) => s + (p.total || 0), 0);
        const disc = P.reduce((s, p) => s + (p.discount || 0), 0);
        const testsCount = P.reduce((s, p) => s + (p.tests || []).length, 0);
        const uniq = new Set(P.map((p) => p.phone || p.name)).size;
        const waiting = patients.filter((p) => p.status === 'waiting');
        const overdue = waiting.filter((p) => (p.endAt || 0) < Date.now()).length;
        const stages = { tests: 0, waiting: 0, results: 0 };
        P.forEach((p) => {
          if (p.status === 'tests' || p.status === 'waiting' || p.status === 'results') {
            stages[p.status]++;
          }
        });
        const days = buildDays().map((d) => ({ l: d.label, v: d.n }));
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              <KpiCard label="المراجعون" value={P.length} />
              <KpiCard label="مرضى مختلفون" value={uniq} />
              <KpiCard label="الإيراد الصافي" value={fmtIqd(rev)} />
              <KpiCard
                label="متوسط الفاتورة"
                value={fmtIqd(P.length ? Math.round(rev / P.length) : 0)}
              />
              <KpiCard label="التحاليل المنفذة" value={testsCount} />
              <KpiCard label="إجمالي الخصومات" value={fmtIqd(disc)} />
              <KpiCard
                label="نسبة الخصم"
                value={rev + disc ? `${Math.round((disc / (rev + disc)) * 100)}%` : '0%'}
              />
              <KpiCard
                label="متوسط التحاليل للزيارة"
                value={P.length ? (testsCount / P.length).toFixed(1) : '0'}
              />
              <KpiCard
                label="في الانتظار الآن"
                value={waiting.length}
                sub={overdue ? `${overdue} تجاوز وقته` : undefined}
              />
              <KpiCard label="بانتظار النتائج" value={stages.tests + stages.waiting} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
                <h3 className="text-sm font-bold mb-3">الحالات حسب المرحلة</h3>
                <BarList
                  rows={[
                    { l: 'اختيار التحاليل', v: stages.tests },
                    { l: 'الانتظار', v: stages.waiting },
                    { l: 'النتائج', v: stages.results },
                  ]}
                />
              </div>
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
                <h3 className="text-sm font-bold mb-3">الزيارات اليومية (آخر 30 يوماً كحد أقصى)</h3>
                <BarList rows={days} color="#7c3aed" />
              </div>
            </div>
          </div>
        );
      })()}

      {section === 'pt' && (() => {
        const g: Record<string, number> = { ذكر: 0, أنثى: 0, 'غير محدد': 0 };
        P.forEach((p) => {
          const k = p.gender === 'ذكر' || p.gender === 'أنثى' ? p.gender : 'غير محدد';
          g[k]++;
        });
        const groups: Array<[string, number, number]> = [
          ['0-12', 0, 12],
          ['13-17', 13, 17],
          ['18-35', 18, 35],
          ['36-50', 36, 50],
          ['51-65', 51, 65],
          ['66 فأكثر', 66, 200],
        ];
        const ages = groups.map(([l, a, b]) => ({
          l: `${l} سنة`,
          v: P.filter((p) => {
            const n = parseInt(p.age, 10);
            return !Number.isNaN(n) && n >= a && n <= b;
          }).length,
        }));
        const ageVals = P.map((p) => parseInt(p.age, 10)).filter((n) => !Number.isNaN(n));
        const avgAge = ageVals.length
          ? Math.round(ageVals.reduce((s, n) => s + n, 0) / ageVals.length)
          : '—';
        const visits: Record<string, number> = {};
        patients.forEach((p) => {
          const k = p.phone || p.name;
          visits[k] = (visits[k] || 0) + 1;
        });
        const returning = new Set(
          P.map((p) => p.phone || p.name).filter((k) => visits[k] > 1)
        ).size;
        const docs: Record<string, number> = {};
        P.forEach((p) => {
          const d = (p.doctor || '').trim();
          if (d) docs[d] = (docs[d] || 0) + 1;
        });
        const docRows = Object.entries(docs)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 10)
          .map(([l, v]) => ({ l, v }));
        const wd = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
        const wdRows = wd.map((l, i) => ({
          l,
          v: P.filter((p) => new Date(p.date).getDay() === i).length,
        }));
        const bands: Array<[string, number, number]> = [
          ['صباحاً (قبل 12)', 0, 12],
          ['ظهراً (12 - 16)', 12, 16],
          ['مساءً (16 - 21)', 16, 21],
          ['ليلاً (بعد 21)', 21, 24],
        ];
        const hRows = bands.map(([l, a, b]) => ({
          l,
          v: P.filter((p) => {
            const h = new Date(p.date).getHours();
            return h >= a && h < b;
          }).length,
        }));

        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <KpiCard label="ذكور" value={g['ذكر']} />
              <KpiCard label="إناث" value={g['أنثى']} />
              <KpiCard label="متوسط العمر" value={avgAge} />
              <KpiCard label="مراجعون عائدون" value={returning} sub="زاروا أكثر من مرة" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
                <h3 className="text-sm font-bold mb-3">الفئات العمرية</h3>
                <BarList rows={ages} color="#0ea5e9" />
              </div>
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
                <h3 className="text-sm font-bold mb-3">الجنس</h3>
                <BarList
                  rows={Object.entries(g).map(([l, v]) => ({ l, v }))}
                  color="#db2777"
                />
              </div>
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
                <h3 className="text-sm font-bold mb-3">أيام الأسبوع</h3>
                <BarList rows={wdRows} color="#0f766e" />
              </div>
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
                <h3 className="text-sm font-bold mb-3">أوقات الزيارة</h3>
                <BarList rows={hRows} color="#f59e0b" />
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
              <h3 className="text-sm font-bold mb-3">الأطباء المحيلون (أعلى 10)</h3>
              <BarList rows={docRows} color="#1d4ed8" />
            </div>
          </div>
        );
      })()}

      {section === 'ts' && (() => {
        const rows: Record<string, { t: TestCatalogItem; n: number; rev: number }> = {};
        let ints = 0;
        let exts = 0;
        let intRev = 0;
        let extRev = 0;
        P.forEach((p) =>
          (p.tests || []).forEach((c) => {
            const t = findCatalogTest(catalog, c);
            if (!t) return;
            const r = (rows[c] = rows[c] || { t, n: 0, rev: 0 });
            r.n++;
            r.rev += Number(t.price) || 0;
            if (t.type === 'int') {
              ints++;
              intRev += Number(t.price) || 0;
            } else {
              exts++;
              extRev += Number(t.price) || 0;
            }
          })
        );
        const total = Object.values(rows).reduce((s, r) => s + r.n, 0);
        const list = Object.values(rows).sort((a, b) => b.n - a.n);
        const never = catalog.filter((t) => t.active !== false && !rows[t.code]).map((t) => t.name);
        const cats: Record<string, number> = {};
        list.forEach((r) => {
          cats[r.t.cat] = (cats[r.t.cat] || 0) + r.n;
        });

        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <KpiCard label="تحاليل داخلية" value={ints} sub={fmtIqd(intRev)} />
              <KpiCard label="تحاليل خارجية" value={exts} sub={fmtIqd(extRev)} />
              <KpiCard
                label="أنواع التحاليل المطلوبة"
                value={list.length}
                sub={`من ${catalog.filter((t) => t.active !== false).length} مفعّل`}
              />
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 overflow-x-auto">
              <h3 className="text-sm font-bold mb-3">التحاليل الأكثر طلباً</h3>
              <table className="w-full text-right border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2 px-2">التحليل</th>
                    <th className="py-2 px-2">الرمز</th>
                    <th className="py-2 px-2">النوع</th>
                    <th className="py-2 px-2">العدد</th>
                    <th className="py-2 px-2">النسبة</th>
                    <th className="py-2 px-2">الإيراد</th>
                  </tr>
                </thead>
                <tbody>
                  {list.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-4 text-center text-slate-500">
                        لا توجد بيانات
                      </td>
                    </tr>
                  ) : (
                    list.map((r) => (
                      <tr key={r.t.code} className="border-b border-slate-100 dark:border-slate-800">
                        <td className="py-2 px-2 font-semibold">{r.t.name}</td>
                        <td className="py-2 px-2 font-mono">{r.t.code}</td>
                        <td className="py-2 px-2">{r.t.type === 'int' ? 'داخلي' : 'خارجي'}</td>
                        <td className="py-2 px-2 tabular-nums">{r.n}</td>
                        <td className="py-2 px-2 tabular-nums">
                          {total ? `${Math.round((r.n / total) * 100)}%` : '0%'}
                        </td>
                        <td className="py-2 px-2 tabular-nums font-bold">{fmtIqd(r.rev)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
                <h3 className="text-sm font-bold mb-3">حسب التصنيف</h3>
                <BarList
                  rows={Object.entries(cats).map(([l, v]) => ({ l, v }))}
                  color="#7c3aed"
                />
              </div>
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
                <h3 className="text-sm font-bold mb-3">لم تُطلب بعد</h3>
                {never.length ? (
                  <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1 max-h-52 overflow-y-auto">
                    {never.map((n) => (
                      <div key={n}>{n}</div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-emerald-700 dark:text-emerald-400">
                    كل التحاليل المفعّلة طُلبت
                  </p>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {section === 'fi' && (() => {
        const rev = P.reduce((s, p) => s + (p.total || 0), 0);
        const disc = P.reduce((s, p) => s + (p.discount || 0), 0);
        const gross = rev + disc;
        const byCat: Record<string, number> = {};
        P.forEach((p) =>
          (p.tests || []).forEach((c) => {
            const t = findCatalogTest(catalog, c);
            if (!t) return;
            byCat[t.cat] = (byCat[t.cat] || 0) + (Number(t.price) || 0);
          })
        );
        const days = buildDays();
        const best = days.reduce<{ label: string; rev: number } | null>(
          (b, d) => (d.rev > (b ? b.rev : 0) ? d : b),
          null
        );
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <KpiCard label="الإيراد الإجمالي" value={fmtIqd(gross)} />
              <KpiCard label="الإيراد الصافي" value={fmtIqd(rev)} />
              <KpiCard label="الخصومات" value={fmtIqd(disc)} />
              <KpiCard
                label="أفضل يوم"
                value={best && best.rev ? best.label : '—'}
                sub={best && best.rev ? fmtIqd(best.rev) : undefined}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
                <h3 className="text-sm font-bold mb-3">القيمة حسب التصنيف (قبل الخصم)</h3>
                <BarList
                  rows={Object.entries(byCat).map(([l, v]) => ({ l, v, t: fmtIqd(v) }))}
                />
              </div>
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
                <h3 className="text-sm font-bold mb-3">الإيراد اليومي</h3>
                <BarList
                  rows={days.map((d) => ({ l: d.label, v: d.rev, t: fmtIqd(d.rev) }))}
                  color="#7c3aed"
                />
              </div>
            </div>
          </div>
        );
      })()}

      {section === 'rs' && (() => {
        const per: Record<
          string,
          { t: TestCatalogItem; n: number; ab: number; hi: number; lo: number }
        > = {};
        let abnP = 0;
        P.forEach((p) => {
          let any = false;
          expandTests(p.tests, catalog).forEach((code) => {
            const t = findCatalogTest(catalog, code);
            if (!t) return;
            const r = (per[code] = per[code] || { t, n: 0, ab: 0, hi: 0, lo: 0 });
            if (code === 'GUE' || code === 'GSE') {
              TEMPLATES[code].sections.forEach((sec) =>
                sec.fields.forEach((f) => {
                  const val = rptVal(p, code, f);
                  if (!val) return;
                  r.n++;
                  if (!f.normalValues.includes(val)) {
                    r.ab++;
                    any = true;
                  }
                })
              );
            } else {
              t.items.forEach((_, j) => {
                const x = p.res?.[code]?.[j];
                if (!x) return;
                const fl = flagEn(x.val, x.min, x.max);
                if (fl === '-') return;
                r.n++;
                if (fl !== 'Normal') {
                  r.ab++;
                  any = true;
                }
                if (fl === 'High') r.hi++;
                if (fl === 'Low') r.lo++;
              });
            }
          });
          if (any) abnP++;
        });
        const rows = Object.values(per).sort((a, b) => b.ab - a.ab);
        const totN = rows.reduce((s, r) => s + r.n, 0);
        const totA = rows.reduce((s, r) => s + r.ab, 0);
        const hi = rows.reduce((s, r) => s + r.hi, 0);
        const lo = rows.reduce((s, r) => s + r.lo, 0);

        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <KpiCard
                label="مراجعون بنتائج غير طبيعية"
                value={abnP}
                sub={P.length ? `${Math.round((abnP / P.length) * 100)}% من المراجعين` : ''}
              />
              <KpiCard
                label="نسبة القيم غير الطبيعية"
                value={totN ? `${Math.round((totA / totN) * 100)}%` : '0%'}
                sub={`${totA} من ${totN}`}
              />
              <KpiCard label="قيم مرتفعة" value={hi} />
              <KpiCard label="قيم منخفضة" value={lo} />
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 overflow-x-auto">
              <h3 className="text-sm font-bold mb-3">الفحوص حسب نسبة الشذوذ</h3>
              <table className="w-full text-right border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2 px-2">الفحص</th>
                    <th className="py-2 px-2">الرمز</th>
                    <th className="py-2 px-2">المفحوصة</th>
                    <th className="py-2 px-2">غير الطبيعية</th>
                    <th className="py-2 px-2">النسبة</th>
                    <th className="py-2 px-2">مرتفع</th>
                    <th className="py-2 px-2">منخفض</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-4 text-center text-slate-500">
                        لا توجد بيانات
                      </td>
                    </tr>
                  ) : (
                    rows.map((r) => (
                      <tr key={r.t.code} className="border-b border-slate-100 dark:border-slate-800">
                        <td className="py-2 px-2 font-semibold">{r.t.name}</td>
                        <td className="py-2 px-2 font-mono">{r.t.code}</td>
                        <td className="py-2 px-2 tabular-nums">{r.n}</td>
                        <td className="py-2 px-2 tabular-nums">{r.ab}</td>
                        <td className="py-2 px-2 tabular-nums">
                          {r.n ? `${Math.round((r.ab / r.n) * 100)}%` : '0%'}
                        </td>
                        <td className="py-2 px-2 tabular-nums text-rose-600">{r.hi}</td>
                        <td className="py-2 px-2 tabular-nums text-blue-600">{r.lo}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        );
      })()}

      {section === 'mt' && (() => {
        const L = stock.log.filter((l) => isDateInBounds(l.date, bounds));
        const rows = stock.mats.map((m) => ({
          m,
          ins: L.filter((l) => l.mat === m.id && l.type === 'in').reduce((s, l) => s + l.qty, 0),
          outs: L.filter((l) => l.mat === m.id && l.type === 'out').reduce((s, l) => s + l.qty, 0),
          st: calculateMatStock(stock, m.id),
        }));
        const low = rows.filter((r) => r.st > 0 && r.st <= 5).length;
        const empty = rows.filter((r) => r.st <= 0).length;
        const auto = L.filter((l) => l.type === 'out' && l.ref).length;
        const totIn = rows.reduce((s, r) => s + r.ins, 0);
        const totOut = rows.reduce((s, r) => s + r.outs, 0);
        const top = rows
          .slice()
          .sort((a, b) => b.outs - a.outs)
          .slice(0, 8)
          .map((r) => ({ l: r.m.name, v: r.outs }));

        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <KpiCard label="مواد مسجلة" value={stock.mats.length} />
              <KpiCard label="منخفضة (5 أو أقل)" value={low} />
              <KpiCard label="نافدة" value={empty} />
              <KpiCard label="تحاليل خُصمت" value={auto} />
              <KpiCard label="وارد / مصروف" value={`${totIn} / ${totOut}`} />
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 overflow-x-auto">
              <h3 className="text-sm font-bold mb-3">المخزون والحركة</h3>
              <table className="w-full text-right border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2 px-2">المادة</th>
                    <th className="py-2 px-2">الوحدة</th>
                    <th className="py-2 px-2">وارد</th>
                    <th className="py-2 px-2">مصروف</th>
                    <th className="py-2 px-2">المخزون الحالي</th>
                    <th className="py-2 px-2">الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.m.id} className="border-b border-slate-100 dark:border-slate-800">
                      <td className="py-2 px-2 font-semibold">{r.m.name}</td>
                      <td className="py-2 px-2">{r.m.unit}</td>
                      <td className="py-2 px-2 tabular-nums">{r.ins}</td>
                      <td className="py-2 px-2 tabular-nums">{r.outs}</td>
                      <td className="py-2 px-2 tabular-nums font-bold">{r.st}</td>
                      <td className="py-2 px-2 font-bold">
                        {r.st <= 0 ? (
                          <span className="text-rose-600">نفد</span>
                        ) : r.st <= 5 ? (
                          <span className="text-amber-600">منخفض</span>
                        ) : (
                          'جيد'
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
              <h3 className="text-sm font-bold mb-3">أكثر المواد صرفاً</h3>
              <BarList rows={top} color="#0ea5e9" />
            </div>
          </div>
        );
      })()}

      {section === 'od' && (() => {
        const O = orders.filter((o) => isDateInBounds(o.date, bounds));
        const total = O.reduce((s, o) => s + (o.total || 0), 0);
        const sup: Record<string, { n: number; t: number }> = {};
        O.forEach((o) => {
          sup[o.supplier] = sup[o.supplier] || { n: 0, t: 0 };
          sup[o.supplier].n++;
          sup[o.supplier].t += o.total || 0;
        });
        const entries = Object.entries(sup).sort((a, b) => b[1].t - a[1].t);
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <KpiCard label="عدد الطلبيات" value={O.length} />
              <KpiCard label="إجمالي تقديري" value={fmtIqd(total)} />
              <KpiCard label="عدد الموردين" value={Object.keys(sup).length} />
              <KpiCard
                label="متوسط الطلبية"
                value={fmtIqd(O.length ? Math.round(total / O.length) : 0)}
              />
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 overflow-x-auto">
              <h3 className="text-sm font-bold mb-3">حسب مكتب التجهيز</h3>
              <table className="w-full text-right border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2 px-2">مكتب التجهيز</th>
                    <th className="py-2 px-2">عدد الطلبيات</th>
                    <th className="py-2 px-2">الإجمالي التقديري</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="py-4 text-center text-slate-500">
                        لا توجد بيانات
                      </td>
                    </tr>
                  ) : (
                    entries.map(([name, info]) => (
                      <tr key={name} className="border-b border-slate-100 dark:border-slate-800">
                        <td className="py-2 px-2 font-semibold">{name}</td>
                        <td className="py-2 px-2 tabular-nums">{info.n}</td>
                        <td className="py-2 px-2 tabular-nums font-bold">{fmtIqd(info.t)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        );
      })()}
    </section>
  );
}
