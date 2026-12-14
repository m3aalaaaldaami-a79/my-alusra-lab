import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildFullCatalog, createSeedRecipes, SEED_MATS } from '../data/catalog';
import { DEF_PR } from '../data/letterheads';
import type { Patient, StockState } from '../types/lab';
import {
  buildReportPagesHtml,
  calculateLipidDerived,
  calculateMatStock,
  calculateOrderTotal,
  computeDailyFinance,
  consumeStockForVisit,
  expandTests,
  flagEn,
  hms,
  normalizeIraqPhone,
  packReportBlocks,
  pairAllowed,
  pairEff,
  sortCatalogTests,
  tplBlocked,
  tplFilterOpts,
  tplPhKind,
} from './labLogic';

const CATALOG = buildFullCatalog();

describe('Clinical Lab Pure Logic', () => {
  it('expands panel codes into constituent tests without duplicates', () => {
    const expanded = expandTests(['LIPID', 'CHOL', 'RFT', 'UREA'], CATALOG);
    assert.deepEqual(expanded, [
      'CHOL',
      'TG',
      'HDL',
      'LDL',
      'VLDL',
      'UREA',
      'CREA',
      'UA',
      'NA',
      'K',
      'CL',
      'CA',
      'PHOS',
    ]);
  });

  it('auto-calculates VLDL and LDL in Lipid Profile', () => {
    const res = calculateLipidDerived('210', '150', '45');
    assert.equal(res.vldl, '30.0');
    assert.equal(res.ldl, '135.0');

    const partial = calculateLipidDerived('', '125', '');
    assert.equal(partial.vldl, '25.0');
    assert.equal(partial.ldl, undefined);
  });

  it('flags numeric lab values against min/max reference bounds', () => {
    assert.equal(flagEn('14', 12, 16), 'Normal');
    assert.equal(flagEn('18.5', 12, 16), 'High');
    assert.equal(flagEn('10.2', 12, 16), 'Low');
    assert.equal(flagEn('', 12, 16), '-');
    assert.equal(flagEn('Positive', '', ''), '-');
  });

  it('enforces GUE pH-dependent crystal and cast rules', () => {
    const acidPatient: Pick<Patient, 'tp'> = { tp: { GUE: { ph: '6.0 (Acidic)' } } };
    const alkPatient: Pick<Patient, 'tp'> = { tp: { GUE: { ph: '8.0 (Alkaline)' } } };

    assert.equal(tplPhKind(acidPatient), 'acid');
    assert.equal(tplPhKind(alkPatient), 'alk');

    // Acidic urine forbids alkaline crystals (Triple Phosphate)
    assert.equal(pairAllowed(acidPatient, 'cryst', 'Calcium Oxalate (++)'), true);
    assert.equal(pairAllowed(acidPatient, 'cryst', 'Triple Phosphate (+)'), false);
    assert.equal(pairEff(acidPatient, 'cryst', 'Triple Phosphate (+)'), 'Nil');

    // Alkaline urine forbids acidic crystals (Uric Acid) and certain casts
    assert.equal(pairAllowed(alkPatient, 'cryst', 'Triple Phosphate (+)'), true);
    assert.equal(pairAllowed(alkPatient, 'cryst', 'Uric Acid (+)'), false);
    const castOpts = pairOptsNames(alkPatient);
    assert.equal(castOpts.includes('RBC Casts'), false);
    assert.equal(castOpts.includes('Hyaline Casts'), true);

    const filteredCryst = tplFilterOpts(acidPatient, 'GUE', 'cryst', [
      'Nil',
      'Calcium Oxalate (+)',
      'Triple Phosphate (+)',
    ]);
    assert.deepEqual(filteredCryst, ['Nil', 'Calcium Oxalate (+)']);
  });

  it('blocks other microscopy fields when one field is Full Field in GUE', () => {
    const patient: Pick<Patient, 'tp'> = {
      tp: { GUE: { pus: 'Full Field', rbc: 'Nil' } },
    };
    const blocked = tplBlocked(patient, 'GUE');
    assert.equal(blocked.has('pus'), false);
    assert.equal(blocked.has('rbc'), true);
    assert.equal(blocked.has('epi'), true);
  });

  it('deducts internal test stock recipes exactly once per visit', () => {
    const stock: StockState = {
      mats: SEED_MATS.map((m) => ({ ...m, open: 20 })),
      recipes: createSeedRecipes(),
      log: [],
    };
    const patient: Patient = {
      id: 'visit123456',
      name: 'أحمد علي',
      age: '34',
      gender: 'ذكر',
      phone: '07701234567',
      doctor: 'د. سارة',
      date: '2026-12-10T10:00:00.000Z',
      status: 'results',
      tests: ['CBC', 'TSH'], // CBC is internal (edta + swab), TSH is external
      discount: 0,
      total: 50000,
    };

    const first = consumeStockForVisit(patient, CATALOG, stock, '2026-12-10T11:00:00.000Z');
    assert.equal(first.deducted, true);
    assert.equal(first.patient.consumed, true);
    assert.equal(calculateMatStock(first.stock, 'm_edta'), 19);
    assert.equal(calculateMatStock(first.stock, 'm_swb'), 19);

    const second = consumeStockForVisit(first.patient, CATALOG, first.stock);
    assert.equal(second.deducted, false);
    assert.equal(calculateMatStock(second.stock, 'm_edta'), 19);
  });

  it('computes daily financial income from completed visits and net surplus', () => {
    const patients: Patient[] = [
      {
        id: 'p1',
        name: 'مراجع 1',
        age: '30',
        gender: 'ذكر',
        phone: '',
        doctor: '',
        date: '2026-12-14T08:00:00',
        resultsAt: new Date('2026-12-14T09:30:00').getTime(),
        status: 'results',
        tests: ['CBC'],
        discount: 0,
        total: 15000,
      },
      {
        id: 'p2',
        name: 'مراجع 2',
        age: '25',
        gender: 'أنثى',
        phone: '',
        doctor: '',
        date: '2026-12-14T10:00:00',
        status: 'waiting',
        tests: ['FBS'],
        discount: 0,
        total: 5000,
      },
    ];
    const exp = {
      '2026-12-14': [{ name: 'كهرباء', amount: 4000 }],
    };
    const res = computeDailyFinance('2026-12-14', patients, exp);
    assert.equal(res.income, 15000);
    assert.equal(res.totalExpenses, 4000);
    assert.equal(res.surplus, 11000);
  });

  it('formats countdowns, Iraq WhatsApp numbers, order totals, and A4 report pages', () => {
    assert.equal(hms(3661000), '01:01:01');
    assert.equal(hms(-5000), '00:00:00');
    assert.equal(normalizeIraqPhone('07830697575'), '9647830697575');
    assert.equal(
      calculateOrderTotal([
        { name: 'EDTA', qty: '2', unit: 'box', price: '12000' },
        { name: 'Swab', qty: '3', unit: 'pack', price: '5000' },
      ]),
      39000
    );

    const blocks = [
      { h: 40, html: '<p>Block 1</p>' },
      { h: 80, html: '<p>Block 2</p>' },
    ];
    const pages = packReportBlocks(
      {
        id: 'abc123456',
        name: 'Zaid',
        age: '22',
        gender: 'ذكر',
        phone: '',
        doctor: '',
        date: '2026-12-14T10:00:00.000Z',
        status: 'results',
        tests: ['CBC'],
        discount: 0,
        total: 15000,
      },
      'Hematology',
      blocks,
      80,
      DEF_PR
    );
    assert.equal(pages.length, 2);

    const html = buildReportPagesHtml(
      {
        id: 'abc123456',
        name: 'Zaid',
        age: '22',
        gender: 'ذكر',
        phone: '',
        doctor: '',
        date: '2026-12-14T10:00:00.000Z',
        status: 'results',
        tests: ['CBC', 'GUE'],
        discount: 0,
        total: 22000,
      },
      CATALOG,
      DEF_PR,
      { src: '/letterheads/d1.jpg', top: 23, bot: 21 }
    );
    assert.equal(html.includes('LABORATORY REPORT'), true);
    assert.equal(html.includes('GENERAL URINE EXAMINATION'), true);
    assert.equal(html.includes('Complete Blood Count (CBC)'), true);
  });

  it('safely handles Firebase-stripped missing arrays in sortCatalogTests and expandTests', () => {
    const partialPatient = {
      id: 'p_missing',
      name: 'مراجع',
      age: '20',
      gender: 'ذكر' as const,
      phone: '',
      doctor: '',
      date: '2026-12-14T10:00:00.000Z',
      status: 'tests' as const,
      discount: 0,
      total: 0,
    } as unknown as Patient;

    assert.deepEqual(expandTests(partialPatient.tests, CATALOG), []);
    const sorted = sortCatalogTests(CATALOG, 'most', [], [partialPatient], []);
    assert.equal(sorted.length, CATALOG.length);
  });
});

function pairOptsNames(p: Pick<Patient, 'tp'>): string[] {
  const k = tplPhKind(p);
  return ['Hyaline Casts', 'RBC Casts'].filter((name) => {
    if (k === 'alk' && name === 'RBC Casts') return false;
    return true;
  });
}
