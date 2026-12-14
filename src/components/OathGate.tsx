import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';

interface OathGateProps {
  onEnter: () => void;
}

export function OathGate({ onEnter }: OathGateProps) {
  const [checked, setChecked] = useState(false);

  return (
    <div
      id="oath-gate"
      role="dialog"
      aria-modal="true"
      aria-labelledby="oath-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gradient-to-br from-slate-900 via-teal-900 to-cyan-950"
    >
      <div
        dir="rtl"
        className="relative w-full max-w-xl rounded-2xl bg-[#fffdf7] text-slate-900 p-7 sm:p-9 text-center shadow-2xl border-2 border-amber-500/80"
      >
        <div className="pointer-events-none absolute inset-2.5 rounded-xl border border-amber-400/40" />

        <div className="relative z-10">
          <div className="text-2xl text-amber-700 font-['Amiri',serif] tracking-wide mb-1">
            ﷽
          </div>
          <h2
            id="oath-title"
            className="text-2xl sm:text-3xl font-extrabold text-teal-900 mb-2"
          >
            قسم الأمانة
          </h2>
          <div className="h-0.5 w-36 mx-auto mb-5 bg-gradient-to-r from-transparent via-amber-500 to-transparent rounded-full" />

          <p className="text-lg sm:text-xl leading-loose font-['Amiri','Cairo',serif] font-bold text-slate-900 mb-6">
            أُقسم بالله العظيم أنني سأكون أميناً على المختبر، ودقيقاً في نتائجه، وأميناً على
            المراجعين، وعلى كل ما يحويه المختبر من بيانات وأجهزة ومواد، وقد أشهدتُ الله على
            ذلك.
          </p>

          <label
            htmlFor="oath-chk"
            className="inline-flex items-center justify-center gap-3 cursor-pointer text-sm sm:text-base font-bold text-teal-900 select-none px-4 py-2 rounded-lg hover:bg-amber-50 transition-colors"
          >
            <input
              id="oath-chk"
              type="checkbox"
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
              className="w-5 h-5 accent-teal-700 rounded cursor-pointer"
            />
            <span>أُقرّ بما ورد في القسم وألتزم به</span>
          </label>

          <div className="mt-5">
            <button
              id="oath-btn"
              type="button"
              disabled={!checked}
              onClick={onEnter}
              className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl text-base font-bold text-white bg-gradient-to-l from-teal-700 to-cyan-800 shadow-lg hover:brightness-110 active:scale-[0.99] transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2"
            >
              <ShieldCheck className="w-5 h-5" />
              <span>دخول إلى المختبر</span>
            </button>
          </div>

          <p className="mt-4 text-xs text-slate-500">
            يُطلب هذا القسم عند كل فتح للتطبيق · مختبر الأسرة الجانبي للتحليلات المرضية
          </p>
        </div>
      </div>
    </div>
  );
}
