import { CAT_EN, EN_NAMES, GENDER_EN, PANEL_EN } from '../data/catalog';
import {
  CAST_NAMES,
  CRYST_NAMES,
  TEMPLATES,
  TPL_RULES,
  type PairedOptionMeta,
} from '../data/templates';
import type {
  DailyExpensesMap,
  OrderItemDraft,
  OrderRecord,
  Patient,
  PrintSettings,
  SortMode,
  StatsRange,
  StockState,
  TemplateField,
  TestCatalogItem,
} from '../types/lab';

export function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

export function escHtml(s: unknown): string {
  return String(s ?? '').replace(/[&<>"']/g, (c) => {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return map[c] || c;
  });
}

export function fmtIqd(n: unknown): string {
  return `${Number(n || 0).toLocaleString('en')} IQD`;
}

export function vid(p: Pick<Patient, 'id'>): string {
  return p.id.slice(-6).toUpperCase();
}

export function hms(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return [h, m, sec].map((n) => String(n).padStart(2, '0')).join(':');
}

export type FlagKind = 'Normal' | 'High' | 'Low' | '-';

export function flagEn(val: string | number, min: string | number, max: string | number): FlagKind {
  if (val === '' || val === null || val === undefined) return '-';
  const n = parseFloat(String(val));
  if (Number.isNaN(n)) return '-';
  const mn = parseFloat(String(min));
  const mx = parseFloat(String(max));
  if (!Number.isNaN(mn) && n < mn) return 'Low';
  if (!Number.isNaN(mx) && n > mx) return 'High';
  return 'Normal';
}

export function flagArLabel(
  val: string | number,
  min: string | number,
  max: string | number
): '' | 'طبيعي' | 'مرتفع' | 'منخفض' {
  const fl = flagEn(val, min, max);
  if (fl === 'High') return 'مرتفع';
  if (fl === 'Low') return 'منخفض';
  if (fl === 'Normal') return 'طبيعي';
  return '';
}

export function findCatalogTest(
  catalog: TestCatalogItem[],
  code: string
): TestCatalogItem | undefined {
  return catalog.find((c) => c.code === code);
}

/**
 * Expands any panel code into its constituent tests without duplicates.
 */
export function expandTests(codes: string[] | undefined, catalog: TestCatalogItem[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  (codes || []).forEach((c) => {
    const t = findCatalogTest(catalog, c);
    const list = t?.panel ? t.panel : [c];
    list.forEach((x) => {
      if (!seen.has(x)) {
        seen.add(x);
        out.push(x);
      }
    });
  });
  return out;
}

/**
 * Lipid profile automatic formulas:
 * VLDL = TG / 5
 * LDL = Total Cholesterol - HDL - VLDL (mg/dL)
 */
export function calculateLipidDerived(
  cholStr: string,
  tgStr: string,
  hdlStr: string
): { vldl?: string; ldl?: string } {
  const tg = parseFloat(tgStr);
  const tc = parseFloat(cholStr);
  const hdl = parseFloat(hdlStr);
  const out: { vldl?: string; ldl?: string } = {};
  if (!Number.isNaN(tg)) {
    const vldlNum = tg / 5;
    out.vldl = vldlNum.toFixed(1);
    if (!Number.isNaN(tc) && !Number.isNaN(hdl)) {
      out.ldl = (tc - hdl - vldlNum).toFixed(1);
    }
  }
  return out;
}

/* ===== GUE & GSE Template Rules ===== */

export function tplPhKind(patient: Pick<Patient, 'tp'>): 'acid' | 'neu' | 'alk' | null {
  const cur = patient.tp?.GUE || {};
  const val = cur.ph !== undefined ? cur.ph : '6.0 (Acidic)';
  const n = parseFloat(val);
  if (Number.isNaN(n)) return null;
  return n < 7 ? 'acid' : n === 7 ? 'neu' : 'alk';
}

export function tplFilterOpts(
  patient: Pick<Patient, 'tp'>,
  code: string,
  fid: string,
  opts: string[]
): string[] {
  if (code !== 'GUE') return opts;
  const k = tplPhKind(patient);
  if (!k || k === 'neu') return opts;
  if (fid === 'cryst') {
    const hide = k === 'acid' ? TPL_RULES.GUE.cryst.alk : TPL_RULES.GUE.cryst.acid;
    return opts.filter((o) => !hide.includes(o));
  }
  if (fid === 'casts' && k === 'alk') {
    return opts.filter((o) => !TPL_RULES.GUE.casts.alk.includes(o));
  }
  return opts;
}

export function pairAll(fid: string): PairedOptionMeta[] {
  return fid === 'cryst' ? CRYST_NAMES : CAST_NAMES;
}

export function pairOpts(patient: Pick<Patient, 'tp'>, fid: string): PairedOptionMeta[] {
  const k = tplPhKind(patient);
  return pairAll(fid).filter((x) =>
    fid === 'cryst'
      ? x.k === 'any' || !k || k === 'neu' || x.k === k
      : !(k === 'alk' && x.k === 'hideAlk')
  );
}

export function pairParts(merged: string): { n: string; g: string } {
  const str = String(merged || '');
  for (const grade of [' (+++)', ' (++)', ' (+)', ' Few', ' Full Field']) {
    if (str.endsWith(grade)) {
      return { n: str.slice(0, -grade.length), g: grade.trim() };
    }
  }
  return { n: str, g: '—' };
}

export function mergeNameAndGrade(
  n: string,
  meta: PairedOptionMeta | undefined,
  g: string
): string {
  return n + (meta && meta.g && g !== '—' ? ` ${g}` : '');
}

export function pairEff(patient: Pick<Patient, 'tp'>, fid: string, val: string): string {
  const ok = pairOpts(patient, fid);
  let { n, g } = pairParts(val);
  if (!ok.some((x) => x.n === n)) {
    n = 'Nil';
    g = '—';
  }
  const meta = pairAll(fid).find((x) => x.n === n);
  return mergeNameAndGrade(n, meta, g);
}

export function pairAllowed(patient: Pick<Patient, 'tp'>, fid: string, val: string): boolean {
  const { n } = pairParts(val);
  return pairOpts(patient, fid).some((x) => x.n === n);
}

export function tplBlocked(patient: Pick<Patient, 'tp'>, code: 'GUE' | 'GSE'): Set<string> {
  const T = TEMPLATES[code];
  const out = new Set<string>();
  if (!T.block) return out;
  const cur = patient.tp?.[code] || {};
  T.sections
    .filter((s) => s.tag === 'Microscopy')
    .forEach((s) => {
      const full = s.fields.find((f) => /Full Field$/.test(String(cur[f.id] || '')));
      if (full) {
        s.fields.forEach((f) => {
          if (f.id !== full.id) out.add(f.id);
        });
      }
    });
  return out;
}

export function rptVal(patient: Patient, code: 'GUE' | 'GSE', f: TemplateField): string {
  const cur = patient.tp?.[code] || {};
  let val = cur[f.id] !== undefined ? cur[f.id] : f.normalValues[0];
  const man = patient.tpm?.[code]?.[f.id];
  if (code === 'GUE' && (f.id === 'cryst' || f.id === 'casts')) {
    if (!man && !pairAllowed(patient, f.id, val)) val = 'Nil';
  } else {
    const opts = tplFilterOpts(patient, code, f.id, f.options);
    if (!man && !opts.includes(val)) val = opts[0];
  }
  return val;
}

/* ===== Test Sorting ===== */

export function sortCatalogTests(
  list: TestCatalogItem[],
  mode: SortMode,
  selectedCodes: string[],
  patientsDb: Patient[],
  customOrder: string[]
): TestCatalogItem[] {
  const cnt: Record<string, number> = {};
  (patientsDb || []).forEach((p) => {
    (p.tests || []).forEach((c) => {
      cnt[c] = (cnt[c] || 0) + 1;
    });
  });
  const arr = (list || []).slice();
  const byName = (a: TestCatalogItem, b: TestCatalogItem) => a.name.localeCompare(b.name, 'ar');

  switch (mode) {
    case 'name':
      arr.sort(byName);
      break;
    case 'pAsc':
      arr.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
      break;
    case 'pDesc':
      arr.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
      break;
    case 'cat':
      arr.sort((a, b) => (a.cat || '').localeCompare(b.cat || '', 'ar') || byName(a, b));
      break;
    case 'type':
      arr.sort((a, b) => (a.type === 'int' ? 0 : 1) - (b.type === 'int' ? 0 : 1) || byName(a, b));
      break;
    case 'most':
      arr.sort((a, b) => (cnt[b.code] || 0) - (cnt[a.code] || 0) || byName(a, b));
      break;
    case 'custom': {
      const idx = (c: TestCatalogItem) => {
        const i = customOrder.indexOf(c.code);
        return i < 0 ? 1e6 : i;
      };
      arr.sort((a, b) => idx(a) - idx(b) || byName(a, b));
      break;
    }
    case 'sel':
      arr.sort(
        (a, b) =>
          (selectedCodes.includes(b.code) ? 1 : 0) - (selectedCodes.includes(a.code) ? 1 : 0) ||
          byName(a, b)
      );
      break;
    default:
      break;
  }
  return arr;
}

/* ===== Stock & Recipes ===== */

export function calculateMatStock(stock: StockState, matId: string): number {
  const m = (stock.mats || []).find((x) => x.id === matId);
  if (!m) return 0;
  return (
    (Number(m.open) || 0) +
    (stock.log || []).reduce(
      (sum, entry) =>
        sum + (entry.mat === matId ? (entry.type === 'in' ? entry.qty : -entry.qty) : 0),
      0
    )
  );
}

/**
 * Deducts consumable materials for internal tests once per visit.
 * Returns updated { patient, stock } cleanly without mutating originals.
 */
export function consumeStockForVisit(
  patient: Patient,
  catalog: TestCatalogItem[],
  stock: StockState,
  nowIso = new Date().toISOString()
): { patient: Patient; stock: StockState; deducted: boolean } {
  if (patient.consumed) {
    return { patient, stock, deducted: false };
  }
  const intCodes = expandTests(patient.tests || [], catalog).filter((c) => {
    const t = findCatalogTest(catalog, c);
    return t && t.type === 'int';
  });
  if (!intCodes.length) {
    return { patient, stock, deducted: false };
  }
  const newLogs = [...(stock.log || [])];
  const visitRef = vid(patient);
  intCodes.forEach((code) => {
    (stock.recipes?.[code] || []).forEach((r) => {
      newLogs.push({
        type: 'out',
        mat: r.m,
        qty: Number(r.q) || 0,
        date: nowIso,
        ref: `${visitRef} · ${code}`,
        note: 'تحليل داخلي',
      });
    });
  });
  return {
    patient: { ...patient, consumed: true },
    stock: { ...stock, log: newLogs },
    deducted: true,
  };
}

/* ===== Orders & WhatsApp ===== */

export function calculateOrderTotal(items: OrderItemDraft[]): number {
  return items.reduce((sum, r) => sum + (Number(r.qty) || 0) * (Number(r.price) || 0), 0);
}

export function normalizeIraqPhone(raw: string): string {
  let digits = String(raw || '').replace(/\D/g, '');
  if (digits.startsWith('0')) digits = `964${digits.slice(1)}`;
  return digits;
}

export function buildWaUrl(phone: string, text: string): string {
  return `https://wa.me/${normalizeIraqPhone(phone)}?text=${encodeURIComponent(text)}`;
}

export function buildPatientWaUrl(patient: Patient, labAr = 'مختبر الأسرة الجانبي'): string {
  const msg = `${labAr}: مرحباً ${patient.name}، نتائج تحاليلك جاهزة.`;
  return buildWaUrl(patient.phone, msg);
}

export function formatOrderMessage(order: OrderRecord, labAr: string): string {
  const lines = order.items.map(
    (r, i) => `${i + 1}. ${r.name} — ${r.qty} ${r.unit} — ${fmtIqd(Number(r.price) || 0)} للوحدة`
  );
  return `طلبية مواد مختبرية\nمكتب التجهيز: ${order.supplier}\nالتاريخ: ${new Date(
    order.date
  ).toLocaleDateString('en-GB')}\n\n${lines.join('\n')}\n\nالإجمالي التقديري: ${fmtIqd(
    order.total
  )}\n${labAr}`;
}

/* ===== Date & Daily Account Helpers ===== */

export function dayKey(d: Date | string | number): string {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(
    x.getDate()
  ).padStart(2, '0')}`;
}

export function computeDailyFinance(
  dateKeyStr: string,
  patientsDb: Patient[],
  expensesMap: DailyExpensesMap
) {
  const completedPatients = patientsDb.filter(
    (p) => p.status === 'results' && dayKey(p.resultsAt || p.date) === dateKeyStr
  );
  const income = completedPatients.reduce((s, p) => s + (p.total || 0), 0);
  const expenses = expensesMap[dateKeyStr] || [];
  const totalExpenses = expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
  const surplus = income - totalExpenses;
  return {
    completedPatients,
    income,
    expenses,
    totalExpenses,
    surplus,
  };
}

export function getPeriodBounds(
  range: StatsRange,
  customFrom?: string,
  customTo?: string,
  now = new Date()
): { start: Date; end: Date } {
  let start = new Date(0);
  let end = new Date(now.getTime() + 86400000);
  if (range === 'today') {
    start = new Date(now);
    start.setHours(0, 0, 0, 0);
  } else if (range === 'week') {
    start = new Date(now);
    start.setDate(now.getDate() - 6);
    start.setHours(0, 0, 0, 0);
  } else if (range === 'month') {
    start = new Date(now);
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
  } else if (range === 'custom') {
    if (customFrom) start = new Date(`${customFrom}T00:00:00`);
    if (customTo) end = new Date(`${customTo}T23:59:59`);
  }
  return { start, end };
}

export function isDateInBounds(d: Date | string | number, bounds: { start: Date; end: Date }): boolean {
  const x = new Date(d);
  return x >= bounds.start && x <= bounds.end;
}

/* ===== SHA-256 Helper for Stock Lock ===== */

export async function hashPassword(plain: string): Promise<string> {
  const input = `lab|${plain}`;
  try {
    const buf = await globalThis.crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(input)
    );
    return [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, '0')).join('');
  } catch {
    let h = 0;
    for (const c of input) {
      h = (h * 31 + c.charCodeAt(0)) >>> 0;
    }
    return `x${h}`;
  }
}

/* ===== Official A4 Report HTML Generator ===== */

export interface ReportBlock {
  h: number;
  html: string;
}

function flgCls(fl: FlagKind): string {
  if (fl === 'High') return 'flg-h';
  if (fl === 'Low') return 'flg-l';
  if (fl === 'Normal') return 'flg-n';
  return '';
}

function rptPatientHtml(p: Patient, pr: PrintSettings): string {
  if (!pr.showPatient) return '<div class="rtitle">LABORATORY REPORT</div>';
  const dt = new Date(p.date).toLocaleString('en-GB');
  const genderEn = GENDER_EN[p.gender] || p.gender;
  return `<div class="rtitle">LABORATORY REPORT</div><table class="pinfo"><tr><td><b>Name:</b> ${escHtml(
    p.name
  )}</td><td><b>Age:</b> ${escHtml(p.age)}</td><td><b>Gender:</b> ${escHtml(
    genderEn
  )}</td></tr><tr><td><b>Visit ID:</b> ${vid(p)}</td><td><b>Date:</b> ${dt}</td><td><b>Referred by:</b> ${escHtml(
    p.doctor || '-'
  )}</td></tr></table>`;
}

function rptPatientShortHtml(p: Patient): string {
  return `<div class="pshort">${escHtml(p.name)} &nbsp;|&nbsp; Visit ID: ${vid(
    p
  )} &nbsp;|&nbsp; ${new Date(p.date).toLocaleDateString('en-GB')}</div>`;
}

function rptFooterHtml(p: Patient, pr: PrintSettings): string {
  return `<p><b>Notes:</b> ${escHtml(p.note || '')}</p>${
    pr.footerNote ? `<p>${escHtml(pr.footerNote)}</p>` : ''
  }${
    pr.showSig
      ? `<div class="sig"><div>${escHtml(
          pr.techName || 'Technologist'
        )}</div><div>${escHtml(pr.dirName || 'Laboratory Director')}</div></div>`
      : ''
  }`;
}

function testTableHtml(
  p: Patient,
  code: string,
  catalog: TestCatalogItem[],
  pr: PrintSettings
): string {
  const t = findCatalogTest(catalog, code);
  if (!t) return '';
  const heads = ['Test', 'Result', 'Unit']
    .concat(pr.showRef ? ['Reference Range'] : [])
    .concat(pr.showFlag ? ['Flag'] : []);
  let h = `<div class="test-title">${escHtml(EN_NAMES[code] || t.code)} (${escHtml(
    t.code
  )})</div><table><tr>${heads.map((x) => `<th>${x}</th>`).join('')}</tr>`;
  t.items.forEach((it, j) => {
    const r = p.res?.[code]?.[j] || { val: '', min: it.min, max: it.max };
    const fl = flagEn(r.val, r.min, r.max);
    h += `<tr><td>${escHtml(it.n)}</td><td><b>${escHtml(r.val)}</b></td><td>${escHtml(
      it.u
    )}</td>${
      pr.showRef ? `<td>${escHtml(r.min)} - ${escHtml(r.max)}</td>` : ''
    }${pr.showFlag ? `<td class="${flgCls(fl)}">${fl}</td>` : ''}</tr>`;
  });
  return `${h}</table>`;
}

export function packReportBlocks(
  p: Patient,
  title: string,
  blocks: ReportBlock[],
  cap: number,
  pr: PrintSettings
): ReportBlock[][] {
  const firstHead: ReportBlock[] = [
    { h: 15, html: rptPatientHtml(p, pr) },
    { h: 7, html: `<div class="rpt-title">${escHtml(title)}</div>` },
  ];
  const contHead: ReportBlock[] = [
    { h: 6, html: rptPatientShortHtml(p) },
    { h: 7, html: `<div class="rpt-title">${escHtml(title)} (continued)</div>` },
  ];
  const sum = (a: ReportBlock[]) => a.reduce((acc, b) => acc + b.h, 0);
  const pages: ReportBlock[][] = [];
  let head = firstHead;
  let cur = head.slice();
  let used = sum(head);
  let contentCount = 0;

  blocks.forEach((b) => {
    if (used + b.h > cap && contentCount > 0) {
      pages.push(cur);
      head = contHead;
      cur = head.slice();
      used = sum(head);
      contentCount = 0;
    }
    cur.push(b);
    used += b.h;
    contentCount++;
  });
  pages.push(cur);
  return pages;
}

export function buildReportPagesHtml(
  patient: Patient,
  catalog: TestCatalogItem[],
  pr: PrintSettings,
  design: { src: string; top: number; bot: number }
): string {
  const uniqueTests = [...new Set(patient.tests || [])];
  const p: Patient = { ...patient, tests: uniqueTests };
  const prClassNames = `${pr.boldResults ? '' : 'pr-plain'} ${pr.flagColors ? '' : 'pr-mono'}`;

  const reports: Array<{ title: string; blocks: ReportBlock[] }> = [];

  uniqueTests.forEach((code) => {
    if (code !== 'GUE' && code !== 'GSE') return;
    const T = TEMPLATES[code];
    const bl = tplBlocked(p, code);
    const heads = ['Test', 'Result']
      .concat(pr.showRef ? ['Reference'] : [])
      .concat(pr.showFlag ? ['Flag'] : []);

    const blocks: ReportBlock[] = T.sections.map((sec) => {
      const rows = sec.fields
        .map((f) => {
          if (bl.has(f.id)) {
            return `<tr><td>${escHtml(f.en)}</td><td colspan="${
              heads.length - 1
            }"><i>Not assessable (field obscured)</i></td></tr>`;
          }
          const val = rptVal(p, code, f);
          const ok = f.normalValues.includes(val);
          return `<tr><td>${escHtml(f.en)}</td><td><b>${escHtml(val)}</b></td>${
            pr.showRef ? `<td>${escHtml(f.reference)}</td>` : ''
          }${
            pr.showFlag
              ? `<td class="${ok ? 'flg-n' : 'flg-a'}">${ok ? 'Normal' : 'Abnormal'}</td>`
              : ''
          }</tr>`;
        })
        .join('');
      return {
        h: 6.5 + sec.fields.length * 3.7,
        html: `<div class="sec-title">${escHtml(sec.en)}</div><table><tr>${heads
          .map((x) => `<th>${x}</th>`)
          .join('')}</tr>${rows}</table>`,
      };
    });

    if (bl.size > 0) {
      blocks.push({
        h: 6,
        html: '<p style="font-size:10px"><b>Note:</b> A microscopic element is present as Full Field and obscures the other microscopic components, which could not be assessed.</p>',
      });
    }

    reports.push({
      title: T.title.split(' · ')[0],
      blocks,
    });
  });

  const used = new Set<string>();
  uniqueTests.forEach((code) => {
    const t = findCatalogTest(catalog, code);
    if (!t || !t.panel) return;
    const comps = expandTests([code], catalog).filter(
      (c) => findCatalogTest(catalog, c) && c !== 'GUE' && c !== 'GSE'
    );
    comps.forEach((c) => used.add(c));
    reports.push({
      title: PANEL_EN[code] || t.code,
      blocks: comps.map((c) => {
        const ct = findCatalogTest(catalog, c)!;
        return { h: 6.5 + ct.items.length * 3.7, html: testTableHtml(p, c, catalog, pr) };
      }),
    });
  });

  const cats: Record<string, string[]> = {};
  expandTests(uniqueTests, catalog).forEach((code) => {
    if (code === 'GUE' || code === 'GSE' || used.has(code)) return;
    const t = findCatalogTest(catalog, code);
    if (!t) return;
    const c = t.cat || 'أخرى';
    (cats[c] = cats[c] || []).push(code);
  });

  Object.keys(cats).forEach((c) => {
    reports.push({
      title: CAT_EN[c] || 'Other',
      blocks: cats[c].map((code) => {
        const t = findCatalogTest(catalog, code)!;
        return { h: 6.5 + t.items.length * 3.7, html: testTableHtml(p, code, catalog, pr) };
      }),
    });
  });

  if (!reports.length) {
    return `<div class="page rep ${prClassNames}"><img class="tpl" src="${escHtml(
      design.src
    )}" alt="Letterhead"><div class="pc" style="top:${design.top}%;bottom:${
      design.bot
    }%">${rptPatientHtml(p, pr)}<p>No tests selected.</p></div></div>`;
  }

  let out = '';
  reports.forEach((r) => {
    packReportBlocks(p, r.title, [...r.blocks, { h: 13, html: rptFooterHtml(p, pr) }], 10000, pr).forEach(
      (pg) => {
        out += `<div class="page rep ${prClassNames}"><img class="tpl" src="${escHtml(
          design.src
        )}" alt="Letterhead"><div class="pc" style="top:${design.top}%;bottom:${
          design.bot
        }%">${pg.map((b) => `<div class="blk">${b.html}</div>`).join('')}</div></div>`;
      }
    );
  });
  return out;
}
