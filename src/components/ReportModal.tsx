import { Printer, X } from 'lucide-react';
import { useCallback, useEffect, useRef } from 'react';
import type { Patient, PrintSettings, TestCatalogItem } from '../types/lab';
import { buildReportPagesHtml } from '../utils/labLogic';

interface ReportModalProps {
  patient: Patient | null;
  catalog: TestCatalogItem[];
  printSettings: PrintSettings;
  design: { src: string; top: number; bot: number };
  autoPrint?: boolean;
  onClose: () => void;
}

export function ReportModal({
  patient,
  catalog,
  printSettings,
  design,
  autoPrint,
  onClose,
}: ReportModalProps) {
  const areaRef = useRef<HTMLDivElement>(null);

  const fitReports = useCallback(() => {
    const root = areaRef.current;
    if (!root) return;
    const MIN = printSettings.minFs;
    const MAX = Math.max(printSettings.minFs, printSettings.maxFs);

    const getPages = () => Array.from(root.querySelectorAll<HTMLElement>('.page'));
    const isOverflowing = (pg: HTMLElement) => {
      const pc = pg.querySelector<HTMLElement>('.pc');
      return pc ? pc.scrollHeight > pc.clientHeight + 2 : false;
    };
    const blocksOf = (el: HTMLElement) =>
      Array.from(el.children).filter((c) => c.classList.contains('blk')) as HTMLElement[];

    let guard = 0;
    for (let i = 0; printSettings.splitPages && i < getPages().length && guard++ < 300; i++) {
      const pg = getPages()[i];
      const pc = pg.querySelector<HTMLElement>('.pc');
      if (!pc) continue;
      pc.style.setProperty('--fs', `${MIN}px`);
      while (isOverflowing(pg)) {
        const bl = blocksOf(pc);
        if (bl.length <= 3) break;
        const moved = bl[bl.length - 1];
        const np = pg.cloneNode(true) as HTMLElement;
        const npc = np.querySelector<HTMLElement>('.pc');
        if (!npc) break;
        const heads = blocksOf(npc).slice(0, 2).map((h) => h.cloneNode(true));
        Array.from(npc.children).forEach((c) => c.remove());
        heads.forEach((h) => npc.appendChild(h));
        npc.appendChild(moved.cloneNode(true));
        moved.remove();
        pg.after(np);
        pc.style.setProperty('--fs', `${MIN}px`);
      }
    }

    getPages().forEach((pg) => {
      const pc = pg.querySelector<HTMLElement>('.pc');
      if (!pc) return;
      let fs = MAX;
      pc.style.setProperty('--fs', `${fs}px`);
      let n = 0;
      while (pc.scrollHeight > pc.clientHeight + 1 && fs > MIN && n++ < 80) {
        fs = Math.max(MIN, fs - 0.25);
        pc.style.setProperty('--fs', `${fs}px`);
      }
      n = 0;
      while (fs < MAX && n++ < 60) {
        const next = Math.min(MAX, fs + 0.25);
        pc.style.setProperty('--fs', `${next}px`);
        if (pc.scrollHeight > pc.clientHeight + 1) {
          pc.style.setProperty('--fs', `${fs}px`);
          break;
        }
        fs = next;
      }
    });
  }, [printSettings.maxFs, printSettings.minFs, printSettings.splitPages]);

  useEffect(() => {
    if (!patient || !areaRef.current) return;
    areaRef.current.innerHTML = buildReportPagesHtml(patient, catalog, printSettings, design);
    fitReports();
    if (autoPrint) {
      const timer = setTimeout(() => {
        window.print();
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [patient, catalog, printSettings, design, autoPrint, fitReports]);

  useEffect(() => {
    if (!patient) return;
    const onResize = () => fitReports();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKey);
    };
  }, [patient, fitReports, onClose]);

  if (!patient) return null;

  return (
    <div
      id="print-modal"
      role="dialog"
      aria-modal="true"
      aria-label="معاينة التقرير الرسمي"
      className="fixed inset-0 z-50 bg-slate-950/75 overflow-y-auto p-3 sm:p-6"
    >
      <div className="noprint max-w-[794px] mx-auto mb-3 flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-slate-900 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-lg">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
            <span>إغلاق</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold bg-teal-700 hover:bg-teal-800 text-white"
          >
            <Printer className="w-4 h-4" />
            <span>طباعة التقرير / حفظ PDF</span>
          </button>
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          تقرير A4 جاهز للطباعة (Ctrl+P)
        </span>
      </div>

      <div id="print-area" ref={areaRef} />
    </div>
  );
}
