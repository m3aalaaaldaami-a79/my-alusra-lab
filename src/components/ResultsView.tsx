import { Eye, FileCheck2, Printer, Save } from 'lucide-react';
import { LIPID_AUTO } from '../data/catalog';
import { PAIR_GRADES, TEMPLATES } from '../data/templates';
import type { Patient, PatientResultEntry, TestCatalogItem } from '../types/lab';
import {
  calculateLipidDerived,
  expandTests,
  findCatalogTest,
  flagArLabel,
  mergeNameAndGrade,
  pairAll,
  pairEff,
  pairOpts,
  pairParts,
  tplBlocked,
  tplFilterOpts,
  vid,
} from '../utils/labLogic';

const STATUS_AR: Record<string, string> = {
  tests: 'اختيار التحاليل',
  waiting: 'قيد الانتظار',
  results: 'تم إدخال النتائج',
  done: 'مكتمل',
};

interface ResultsViewProps {
  patients: Patient[];
  catalog: TestCatalogItem[];
  selectedPatientId: string | null;
  onSelectPatient: (id: string) => void;
  onUpdatePatient: (updated: Patient) => void;
  onSaveResults: (patient: Patient) => void;
  onPreviewReport: (patient: Patient) => void;
  onPrintReport: (patient: Patient) => void;
}

export function ResultsView({
  patients,
  catalog,
  selectedPatientId,
  onSelectPatient,
  onUpdatePatient,
  onSaveResults,
  onPreviewReport,
  onPrintReport,
}: ResultsViewProps) {
  const eligibleList = patients.filter(
    (p) => p.status === 'waiting' || p.status === 'results'
  );
  const patient =
    eligibleList.find((p) => p.id === selectedPatientId) || eligibleList[0] || null;

  const updateNumericField = (
    code: string,
    index: number,
    key: keyof PatientResultEntry,
    value: string
  ) => {
    if (!patient) return;
    const t = findCatalogTest(catalog, code);
    if (!t) return;

    const nextRes = { ...(patient.res || {}) };
    const arr = t.items.map((it, j) => {
      const existing = nextRes[code]?.[j];
      return existing ? { ...existing } : { val: '', min: it.min, max: it.max };
    });
    arr[index] = { ...arr[index], [key]: value };
    nextRes[code] = arr;

    // Auto-calculate Lipid Profile (VLDL = TG/5, LDL = CHOL - HDL - VLDL)
    if (patient.tests.includes('LIPID') && ['CHOL', 'TG', 'HDL'].includes(code) && key === 'val') {
      const getVal = (c: string) => {
        if (c === code && index === 0) return value;
        return nextRes[c]?.[0]?.val ?? '';
      };
      const derived = calculateLipidDerived(getVal('CHOL'), getVal('TG'), getVal('HDL'));
      const ensureItem = (c: string, valStr: string | undefined) => {
        if (valStr === undefined) return;
        const ct = findCatalogTest(catalog, c);
        if (!ct || !ct.items[0]) return;
        const existingArr = nextRes[c]
          ? [...nextRes[c]]
          : ct.items.map((it) => ({ val: '', min: it.min, max: it.max }));
        existingArr[0] = { ...existingArr[0], val: valStr };
        nextRes[c] = existingArr;
      };
      ensureItem('VLDL', derived.vldl);
      ensureItem('LDL', derived.ldl);
    }

    onUpdatePatient({ ...patient, res: nextRes });
  };

  const updateTemplateField = (
    code: 'GUE' | 'GSE',
    fid: string,
    selValue: string,
    manValue: string
  ) => {
    if (!patient) return;
    const nextTps = {
      ...(patient.tps || {}),
      [code]: { ...(patient.tps?.[code] || {}), [fid]: selValue },
    };
    const nextTpm = {
      ...(patient.tpm || {}),
      [code]: { ...(patient.tpm?.[code] || {}), [fid]: manValue },
    };
    const nextTp = {
      ...(patient.tp || {}),
      [code]: { ...(patient.tp?.[code] || {}), [fid]: manValue.trim() || selValue },
    };

    onUpdatePatient({
      ...patient,
      tps: nextTps,
      tpm: nextTpm,
      tp: nextTp,
    });
  };

  const expandedCodes = patient ? expandTests(patient.tests, catalog) : [];

  return (
    <section id="t-results" className="space-y-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs">
        <label
          htmlFor="r-pick"
          className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
        >
          اختر المراجع لإدخال النتائج أو طباعة التقرير
        </label>
        <select
          id="r-pick"
          value={patient?.id || ''}
          onChange={(e) => onSelectPatient(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
        >
          {eligibleList.length === 0 ? (
            <option value="">لا توجد حالات حالياً</option>
          ) : (
            eligibleList.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({vid(p)}) — {STATUS_AR[p.status] || p.status}
              </option>
            ))
          )}
        </select>
      </div>

      {!patient ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center">
          <FileCheck2 className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-700 mb-3" />
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
            لا توجد حالات لإدخال نتائجها. أرسل مراجعاً من قائمة الانتظار أولاً.
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs space-y-6">
          {/* Action Bar */}
          <div className="sticky top-0 z-10 bg-white/95 dark:bg-slate-900/95 backdrop-blur py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{patient.name}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                ID: {vid(patient)} · {patient.gender} {patient.age ? `· ${patient.age} سنة` : ''}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onPreviewReport(patient)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Eye className="w-4 h-4" />
                <span>معاينة التقرير</span>
              </button>
              <button
                type="button"
                onClick={() => onPrintReport(patient)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white"
              >
                <Printer className="w-4 h-4" />
                <span>طباعة مباشرة</span>
              </button>
              <button
                type="button"
                onClick={() => onSaveResults(patient)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white shadow-xs"
              >
                <Save className="w-4 h-4" />
                <span>حفظ النتائج</span>
              </button>
            </div>
          </div>

          {/* Tests Input Sections */}
          {expandedCodes.map((code) => {
            if (code === 'GUE' || code === 'GSE') {
              const T = TEMPLATES[code];
              const blocked = tplBlocked(patient, code);
              const SEL = patient.tps?.[code] || {};
              const MAN = patient.tpm?.[code] || {};

              return (
                <div key={code} className="space-y-4 border-b border-slate-200 dark:border-slate-800 pb-6">
                  <h4 className="text-base font-extrabold text-teal-800 dark:text-teal-300">
                    {T.title} <span className="text-xs font-mono text-slate-500">({code})</span>
                  </h4>

                  {T.sections.map((sec) => (
                    <div key={sec.en} className="space-y-2">
                      <div className="text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800/70 px-3 py-1.5 rounded-lg">
                        {sec.en} {sec.ar ? `· ${sec.ar}` : ''}
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-right border-collapse text-xs sm:text-sm">
                          <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                              <th className="py-2 px-2">الفحص</th>
                              <th className="py-2 px-2">النتيجة</th>
                              <th className="py-2 px-2">المرجع</th>
                              <th className="py-2 px-2">الحالة</th>
                            </tr>
                          </thead>
                          <tbody>
                            {sec.fields.map((f) => {
                              const isBlocked = blocked.has(f.id);
                              const rawSel = SEL[f.id] !== undefined ? SEL[f.id] : f.normalValues[0];
                              const man = MAN[f.id] || '';
                              const isPair = code === 'GUE' && (f.id === 'cryst' || f.id === 'casts');
                              let currentSel = rawSel;
                              let eff = '';

                              if (isPair) {
                                eff = man.trim() || pairEff(patient, f.id, rawSel);
                              } else {
                                const opts = tplFilterOpts(patient, code, f.id, f.options);
                                if (!opts.includes(currentSel)) currentSel = opts[0];
                                eff = man.trim() || currentSel;
                              }

                              const isNormal = f.normalValues.includes(eff);

                              return (
                                <tr
                                  key={f.id}
                                  className="border-b border-slate-100 dark:border-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800/30"
                                >
                                  <td className="py-2 px-2 font-medium text-slate-800 dark:text-slate-200">
                                    <div>{f.en}</div>
                                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                      {f.ar}
                                    </div>
                                  </td>

                                  <td className="py-2 px-2">
                                    {isBlocked ? (
                                      <span className="text-xs italic text-amber-700 dark:text-amber-400">
                                        غير قابل للتقييم (محجوب بـ Full Field)
                                      </span>
                                    ) : (
                                      <div className="flex flex-wrap items-center gap-1.5">
                                        {isPair ? (
                                          (() => {
                                            const effSel = pairEff(patient, f.id, rawSel);
                                            const { n, g } = pairParts(effSel);
                                            const okOpts = pairOpts(patient, f.id);
                                            const meta = pairAll(f.id).find((x) => x.n === n);
                                            return (
                                              <>
                                                <select
                                                  aria-label={`${f.en} type`}
                                                  value={n}
                                                  onChange={(e) => {
                                                    const newName = e.target.value;
                                                    const m = pairAll(f.id).find((x) => x.n === newName);
                                                    const nextMerged = mergeNameAndGrade(newName, m, g);
                                                    updateTemplateField(code, f.id, nextMerged, man);
                                                  }}
                                                  className="px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                                                >
                                                  {okOpts.map((opt) => (
                                                    <option key={opt.n} value={opt.n}>
                                                      {opt.n}
                                                    </option>
                                                  ))}
                                                </select>
                                                <select
                                                  aria-label={`${f.en} grade`}
                                                  value={g}
                                                  disabled={!meta?.g}
                                                  onChange={(e) => {
                                                    const nextMerged = mergeNameAndGrade(
                                                      n,
                                                      meta,
                                                      e.target.value
                                                    );
                                                    updateTemplateField(code, f.id, nextMerged, man);
                                                  }}
                                                  className="px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs disabled:opacity-45"
                                                >
                                                  {PAIR_GRADES.map((gr) => (
                                                    <option key={gr} value={gr}>
                                                      {gr}
                                                    </option>
                                                  ))}
                                                </select>
                                              </>
                                            );
                                          })()
                                        ) : (
                                          <select
                                            aria-label={f.en}
                                            value={currentSel}
                                            onChange={(e) =>
                                              updateTemplateField(code, f.id, e.target.value, man)
                                            }
                                            className="px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                                          >
                                            {tplFilterOpts(patient, code, f.id, f.options).map(
                                              (o) => (
                                                <option key={o} value={o}>
                                                  {o}
                                                </option>
                                              )
                                            )}
                                          </select>
                                        )}

                                        <input
                                          type="text"
                                          value={man}
                                          onChange={(e) =>
                                            updateTemplateField(code, f.id, currentSel, e.target.value)
                                          }
                                          placeholder="إدخال يدوي"
                                          className="w-32 px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                                        />
                                      </div>
                                    )}
                                  </td>

                                  <td className="py-2 px-2 text-xs font-mono text-slate-600 dark:text-slate-400">
                                    {f.reference}
                                  </td>

                                  <td className="py-2 px-2 text-xs font-bold">
                                    {isBlocked ? (
                                      '—'
                                    ) : isNormal ? (
                                      <span className="text-emerald-700 dark:text-emerald-400">
                                        طبيعي
                                      </span>
                                    ) : (
                                      <span className="text-rose-600 dark:text-rose-400">
                                        غير طبيعي
                                      </span>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </div>
              );
            }

            const t = findCatalogTest(catalog, code);
            if (!t) return null;
            const isLipidAuto = patient.tests.includes('LIPID') && LIPID_AUTO.includes(code);

            return (
              <div key={code} className="space-y-2 border-b border-slate-200 dark:border-slate-800 pb-5">
                <h4 className="text-sm font-extrabold text-teal-800 dark:text-teal-300">
                  {t.name} <span className="text-xs font-mono text-slate-500">({t.code})</span>
                </h4>

                <div className="overflow-x-auto">
                  <table className="w-full text-right border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                        <th className="py-2 px-2">الفحص</th>
                        <th className="py-2 px-2">النتيجة</th>
                        <th className="py-2 px-2">الوحدة</th>
                        <th className="py-2 px-2">المدى من</th>
                        <th className="py-2 px-2">المدى إلى</th>
                        <th className="py-2 px-2">الحالة</th>
                      </tr>
                    </thead>
                    <tbody>
                      {t.items.map((it, j) => {
                        const r = patient.res?.[code]?.[j] || {
                          val: '',
                          min: it.min,
                          max: it.max,
                        };
                        const flag = flagArLabel(r.val, r.min, r.max);

                        return (
                          <tr
                            key={`${code}-${it.n}-${j}`}
                            className="border-b border-slate-100 dark:border-slate-800/80"
                          >
                            <td className="py-2 px-2 font-medium text-slate-900 dark:text-slate-100">
                              {it.n}
                            </td>
                            <td className="py-2 px-2">
                              <input
                                type="text"
                                dir="ltr"
                                aria-label={`${it.n} result`}
                                value={r.val}
                                readOnly={isLipidAuto}
                                title={
                                  isLipidAuto ? 'يُحسب تلقائياً من ملف الدهون' : undefined
                                }
                                onChange={(e) =>
                                  updateNumericField(code, j, 'val', e.target.value)
                                }
                                className={`w-28 px-2.5 py-1.5 rounded-lg border text-sm font-mono tabular-nums text-left ${
                                  isLipidAuto
                                    ? 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 font-bold text-slate-700 dark:text-slate-200 cursor-not-allowed'
                                    : 'bg-slate-50 dark:bg-slate-950 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white'
                                }`}
                              />
                            </td>
                            <td className="py-2 px-2 font-mono text-xs text-slate-600 dark:text-slate-400">
                              {it.u}
                            </td>
                            <td className="py-2 px-2">
                              <input
                                type="text"
                                dir="ltr"
                                aria-label={`${it.n} min`}
                                value={r.min}
                                onChange={(e) =>
                                  updateNumericField(code, j, 'min', e.target.value)
                                }
                                className="w-20 px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono tabular-nums text-left"
                              />
                            </td>
                            <td className="py-2 px-2">
                              <input
                                type="text"
                                dir="ltr"
                                aria-label={`${it.n} max`}
                                value={r.max}
                                onChange={(e) =>
                                  updateNumericField(code, j, 'max', e.target.value)
                                }
                                className="w-20 px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono tabular-nums text-left"
                              />
                            </td>
                            <td className="py-2 px-2 font-bold text-xs">
                              {flag === 'مرتفع' && (
                                <span className="text-rose-600 dark:text-rose-400">مرتفع</span>
                              )}
                              {flag === 'منخفض' && (
                                <span className="text-blue-600 dark:text-blue-400">منخفض</span>
                              )}
                              {flag === 'طبيعي' && (
                                <span className="text-emerald-700 dark:text-emerald-400">
                                  طبيعي
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}

          <div>
            <label
              htmlFor="r-note"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              ملاحظات التقرير (تظهر أسفل التقرير بالإنجليزية)
            </label>
            <input
              id="r-note"
              value={patient.note || ''}
              onChange={(e) => onUpdatePatient({ ...patient, note: e.target.value })}
              placeholder="ملاحظة سريرية أو توصية اختيارية..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
            />
          </div>
        </div>
      )}
    </section>
  );
}
