import { BellOff, CheckCircle2, Clock } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Patient, TestCatalogItem } from '../types/lab';
import { findCatalogTest, hms, vid } from '../utils/labLogic';
import { playOverdueBeep } from '../utils/sound';

interface WaitingViewProps {
  patients: Patient[];
  catalog: TestCatalogItem[];
  onAdjustTime: (patientId: string, deltaMinutes: number) => void;
  onSkipTime: (patientId: string) => void;
  onFinishWaiting: (patientId: string) => void;
}

export function WaitingView({
  patients,
  catalog,
  onAdjustTime,
  onSkipTime,
  onFinishWaiting,
}: WaitingViewProps) {
  const [now, setNow] = useState(() => Date.now());
  const [silenced, setSilenced] = useState<Set<string>>(() => new Set());

  const waitingList = patients.filter((p) => p.status === 'waiting');

  useEffect(() => {
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
    }, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const hasActiveAlarm = waitingList.some(
      (p) => (p.endAt || 0) - now <= 0 && !silenced.has(p.id)
    );
    if (hasActiveAlarm) {
      playOverdueBeep();
    }
  }, [now, waitingList, silenced]);

  const silenceAlarm = (id: string) => {
    setSilenced((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  if (waitingList.length === 0) {
    return (
      <section
        id="t-waiting"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center"
      >
        <Clock className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-700 mb-3" />
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
          لا يوجد مراجعون في قائمة الانتظار حالياً.
        </p>
      </section>
    );
  }

  return (
    <section id="t-waiting" className="space-y-3">
      {waitingList.map((p) => {
        const left = (p.endAt || now) - now;
        const overdue = left <= 0;
        const isRinging = overdue && !silenced.has(p.id);
        const testNames = (p.tests || [])
          .map((code) => findCatalogTest(catalog, code)?.name || code)
          .join(' ، ');

        return (
          <div
            key={p.id}
            className={`rounded-2xl p-5 border text-white transition-colors shadow-sm ${
              overdue
                ? 'bg-emerald-700 border-emerald-800'
                : 'bg-teal-700 border-teal-800'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-extrabold">{p.name}</h3>
                  <span className="text-xs font-mono opacity-85">({vid(p)})</span>
                </div>
                <p className="text-xs text-teal-100 mt-1">{testNames}</p>
              </div>

              <div
                dir="ltr"
                className="font-['JetBrains_Mono',monospace] text-3xl sm:text-4xl font-bold tabular-nums tracking-wider"
              >
                {overdue ? '00:00:00' : hms(left)}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-white/15">
              {[-15, -5, 5, 15].map((delta) => (
                <button
                  key={delta}
                  type="button"
                  onClick={() => onAdjustTime(p.id, delta)}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold border border-white/30 bg-white/10 hover:bg-white/20 tabular-nums transition-colors"
                >
                  {delta > 0 ? `+${delta}` : delta} د
                </button>
              ))}

              <button
                type="button"
                onClick={() => onSkipTime(p.id)}
                className="px-3 py-1.5 rounded-lg text-xs font-bold border border-white/30 bg-white/10 hover:bg-white/20 transition-colors"
              >
                تجاوز الوقت
              </button>

              {isRinging && (
                <button
                  type="button"
                  onClick={() => silenceAlarm(p.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white transition-colors"
                >
                  <BellOff className="w-3.5 h-3.5" />
                  <span>إيقاف التنبيه</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onFinishWaiting(p.id)}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold bg-slate-900 hover:bg-slate-950 text-white mr-auto transition-colors"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>تم الإنجاز ← النتائج</span>
              </button>
            </div>
          </div>
        );
      })}
    </section>
  );
}
