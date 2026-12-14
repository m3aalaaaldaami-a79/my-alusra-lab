import { ArrowRight, Home } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { CatalogView } from './components/CatalogView';
import { DailyAccountView } from './components/DailyAccountView';
import { ConfirmDialog, ToastBanner } from './components/FeedbackUI';
import { OathGate } from './components/OathGate';
import { OrdersView } from './components/OrdersView';
import { ReceptionView } from './components/ReceptionView';
import { RecordsView } from './components/RecordsView';
import { ReportModal } from './components/ReportModal';
import { ResultsView } from './components/ResultsView';
import { SettingsView } from './components/SettingsView';
import { SidebarNav } from './components/SidebarNav';
import { StatsView } from './components/StatsView';
import { StockLedgerView } from './components/StockLedgerView';
import { TestsSelectionView } from './components/TestsSelectionView';
import { WaitingView } from './components/WaitingView';
import { buildFullCatalog, PATIENT_COLORS } from './data/catalog';
import { DEF_PR, DEF_SET, resolveDesign } from './data/letterheads';
import type {
  DailyExpensesMap,
  DesignKey,
  LabSettings,
  OrderRecord,
  Patient,
  PrintSettings,
  SortMode,
  StockState,
  TabId,
  TestCatalogItem,
} from './types/lab';
import { pushLabSync, subscribeLabSync, type SyncStatus } from './utils/firebaseSync';
import { consumeStockForVisit, findCatalogTest, uid } from './utils/labLogic';
import { isSoundEnabled, setSoundEnabled } from './utils/sound';
import {
  applyCustomAppFont,
  applyDomTheme,
  KEYS,
  loadCustomCardOrder,
  loadCustomDesignSrc,
  loadInitialCatalog,
  loadInitialDesignKey,
  loadInitialExpenses,
  loadInitialOrders,
  loadInitialPatients,
  loadInitialSettings,
  loadInitialSort,
  loadInitialStock,
  writeJson,
} from './utils/storage';

export function App() {
  const [entered, setEntered] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  });

  const [activeTab, setActiveTab] = useState<TabId>('reception');
  const [historyStack, setHistoryStack] = useState<TabId[]>([]);

  const [patients, setPatients] = useState<Patient[]>(() => loadInitialPatients());
  const [catalog, setCatalog] = useState<TestCatalogItem[]>(() => loadInitialCatalog());
  const [settings, setSettings] = useState<LabSettings>(() => loadInitialSettings());
  const [orders, setOrders] = useState<OrderRecord[]>(() => loadInitialOrders());
  const [stock, setStock] = useState<StockState>(() => loadInitialStock());
  const [expensesMap, setExpensesMap] = useState<DailyExpensesMap>(() =>
    loadInitialExpenses()
  );

  const [currentTestPatientId, setCurrentTestPatientId] = useState<string | null>(null);
  const [resultsPatientId, setResultsPatientId] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>(() => loadInitialSort());
  const [customOrder, setCustomOrder] = useState<string[]>(() => loadCustomCardOrder());
  const [designKey, setDesignKey] = useState<DesignKey>(() => loadInitialDesignKey());
  const [customDesignSrc, setCustomDesignSrc] = useState<string | null>(() =>
    loadCustomDesignSrc()
  );

  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());
  const [customAppFont, setCustomAppFont] = useState(
    () => localStorage.getItem(KEYS.APP_FONT) === 'custom'
  );
  const [stockUnlocked, setStockUnlocked] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('connecting');

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [confirmState, setConfirmState] = useState<{
    message: string;
    onConfirm: () => void;
  } | null>(null);

  const [reportModal, setReportModal] = useState<{
    patient: Patient;
    autoPrint: boolean;
  } | null>(null);

  const notify = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 2800);
  }, []);

  const askConfirm = useCallback((message: string, onConfirm: () => void) => {
    setConfirmState({ message, onConfirm });
  }, []);

  useEffect(() => {
    applyDomTheme(settings.theme);
  }, [settings.theme]);

  useEffect(() => {
    applyCustomAppFont(customAppFont);
  }, [customAppFont]);

  // Persist local state slices cleanly
  useEffect(() => {
    writeJson(KEYS.DB, patients);
  }, [patients]);
  useEffect(() => {
    writeJson(KEYS.CATALOG, catalog);
  }, [catalog]);
  useEffect(() => {
    writeJson(KEYS.SETTINGS, settings);
  }, [settings]);
  useEffect(() => {
    writeJson(KEYS.ORDERS, orders);
  }, [orders]);
  useEffect(() => {
    writeJson(KEYS.STOCK, stock);
  }, [stock]);
  useEffect(() => {
    writeJson(KEYS.EXP, expensesMap);
  }, [expensesMap]);

  // Firebase Realtime Database synchronization (with silent offline tolerance)
  const latestSnapshotRef = useRef('');
  latestSnapshotRef.current = JSON.stringify({
    DB: patients,
    CATALOG: catalog,
    SET: settings,
    ORDERS: orders,
    STK: stock,
    EXP: expensesMap,
  });
  const fallbacksRef = useRef({ catalog, stock });
  fallbacksRef.current = { catalog, stock };

  const lastSentRef = useRef<string | null>(null);
  const initializedRef = useRef(false);
  const hasLocalMutationRef = useRef(false);

  useEffect(() => {
    const unsub = subscribeLabSync({
      getLocalSnapshot: () => latestSnapshotRef.current,
      getFallbacks: () => fallbacksRef.current,
      onRemoteState: (remote) => {
        if (hasLocalMutationRef.current) {
          hasLocalMutationRef.current = false;
          setPatients((prev) => {
            const remoteIds = new Set(remote.DB.map((p) => p.id));
            const localAdditions = prev.filter((p) => !remoteIds.has(p.id));
            return localAdditions.length > 0 ? [...remote.DB, ...localAdditions] : remote.DB;
          });
        } else {
          setPatients(remote.DB);
        }
        setCatalog(remote.CATALOG);
        setSettings(remote.SET);
        setOrders(remote.ORDERS);
        setStock(remote.STK);
        setExpensesMap(remote.EXP);
      },
      onStatus: setSyncStatus,
      setLastSent: (ser) => {
        lastSentRef.current = ser;
      },
      markInitialized: () => {
        initializedRef.current = true;
      },
      isInitialized: () => initializedRef.current,
    });

    const intervalId = setInterval(() => {
      if (!initializedRef.current) return;
      const nowSer = latestSnapshotRef.current;
      if (nowSer !== lastSentRef.current) {
        lastSentRef.current = nowSer;
        pushLabSync(nowSer, setSyncStatus);
      }
    }, 1500);

    return () => {
      unsub();
      clearInterval(intervalId);
    };
  }, []);

  const navigateTo = useCallback(
    (tab: TabId, pushHistory = true) => {
      if (pushHistory && tab !== activeTab) {
        setHistoryStack((prev) => [...prev, activeTab]);
      }
      setActiveTab(tab);
    },
    [activeTab]
  );

  const handleGoBack = () => {
    if (historyStack.length === 0) {
      setActiveTab('reception');
      return;
    }
    const prevTab = historyStack[historyStack.length - 1];
    setHistoryStack((prev) => prev.slice(0, -1));
    setActiveTab(prevTab);
  };

  /* ===== Workflow Actions ===== */

  const handleAddPatient = (input: {
    name: string;
    age: string;
    gender: 'ذكر' | 'أنثى';
    phone: string;
    doctor: string;
  }) => {
    if (!input.name) {
      notify('أدخل اسم المراجع');
      return;
    }
    const newPatient: Patient = {
      id: uid(),
      name: input.name,
      age: input.age,
      gender: input.gender,
      phone: input.phone,
      doctor: input.doctor,
      date: new Date().toISOString(),
      status: 'tests',
      tests: [],
      discount: 0,
      total: 0,
      color: PATIENT_COLORS[patients.length % PATIENT_COLORS.length],
    };
    hasLocalMutationRef.current = true;
    setPatients((prev) => [...prev, newPatient]);
    setCurrentTestPatientId(newPatient.id);
    navigateTo('tests');
  };

  const handleToggleTest = (code: string) => {
    const pend = patients.filter((p) => p.status === 'tests');
    const targetId =
      pend.find((p) => p.id === currentTestPatientId)?.id || pend[0]?.id;
    if (!targetId) {
      notify('لا يوجد مراجع محدد');
      return;
    }
    hasLocalMutationRef.current = true;
    setPatients((prev) =>
      prev.map((p) => {
        if (p.id !== targetId) return p;
        const currTests = Array.isArray(p.tests) ? p.tests : [];
        const exists = currTests.includes(code);
        return {
          ...p,
          tests: exists ? currTests.filter((c) => c !== code) : [...currTests, code],
        };
      })
    );
  };

  const handleSendToWaiting = (discount: number) => {
    const pend = patients.filter((p) => p.status === 'tests');
    const target = pend.find((p) => p.id === currentTestPatientId) || pend[0];
    const targetTests = Array.isArray(target?.tests) ? target.tests : [];
    if (!target || targetTests.length === 0) {
      notify('اختر تحليلاً واحداً على الأقل');
      return;
    }
    const sub = targetTests.reduce(
      (s, c) => s + (findCatalogTest(catalog, c)?.price || 0),
      0
    );
    const maxTat = Math.max(
      ...targetTests.map((c) => findCatalogTest(catalog, c)?.tat || 60)
    );

    hasLocalMutationRef.current = true;
    setPatients((prev) =>
      prev.map((p) =>
        p.id === target.id
          ? {
              ...p,
              discount,
              total: Math.max(0, sub - discount),
              status: 'waiting',
              endAt: Date.now() + maxTat * 60000,
            }
          : p
      )
    );
    setCurrentTestPatientId(null);
    navigateTo('waiting');
  };

  const handleAdjustWaitingTime = (patientId: string, deltaMinutes: number) => {
    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId
          ? { ...p, endAt: (p.endAt || Date.now()) + deltaMinutes * 60000 }
          : p
      )
    );
  };

  const handleSkipWaiting = (patientId: string) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === patientId ? { ...p, endAt: Date.now() } : p))
    );
  };

  const handleFinishWaiting = (patientId: string) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === patientId ? { ...p, status: 'results' } : p))
    );
    setResultsPatientId(patientId);
    navigateTo('results');
  };

  const handleUpdatePatient = (updated: Patient) => {
    setPatients((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const handleSaveResults = (patient: Patient) => {
    const withResults: Patient = {
      ...patient,
      status: 'results',
      resultsAt: Date.now(),
    };
    const consumption = consumeStockForVisit(withResults, catalog, stock);
    if (consumption.deducted) {
      setStock(consumption.stock);
    }
    handleUpdatePatient(consumption.patient);
    notify('تم حفظ النتائج في السجل');
  };

  const handleOpenPreview = (patient: Patient, autoPrint = false) => {
    setReportModal({ patient, autoPrint });
  };

  const activePrintSettings: PrintSettings = { ...DEF_PR, ...(settings.pr || {}) };
  const activeDesign = resolveDesign(designKey, customDesignSrc);

  const handleSetStockUnlocked = (unlocked: boolean) => {
    setStockUnlocked(unlocked);
    if (!unlocked && activeTab === 'stock') {
      setActiveTab('reception');
    }
  };

  const waitingCount = patients.filter((p) => p.status === 'waiting').length;
  const pendingTestsCount = patients.filter((p) => p.status === 'tests').length;

  return (
    <div dir="rtl" className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {!entered && <OathGate onEnter={() => setEntered(true)} />}

      <SidebarNav
        activeTab={activeTab}
        stockUnlocked={stockUnlocked}
        waitingCount={waitingCount}
        pendingTestsCount={pendingTestsCount}
        onSelect={(tab) => navigateTo(tab)}
      />

      <div className="lg:mr-64 flex flex-col min-h-screen">
        <header className="noprint bg-gradient-to-l from-teal-700 via-cyan-800 to-slate-900 text-white px-4 sm:px-6 py-3.5 shadow-sm">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-base sm:text-lg font-extrabold tracking-tight">
              {settings.labAr}
            </h1>
            <span className="text-xs text-teal-100/90 font-mono hidden sm:inline">
              {settings.labEn}
            </span>
          </div>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto p-3 sm:p-5 space-y-4">
          {/* Quick Workflow Navigation */}
          <div className="noprint flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleGoBack}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>رجوع للمرحلة السابقة</span>
            </button>
            <button
              type="button"
              onClick={() => navigateTo('reception')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-teal-700 hover:bg-teal-800 text-white"
            >
              <Home className="w-3.5 h-3.5" />
              <span>البداية</span>
            </button>
          </div>

          {activeTab === 'reception' && (
            <ReceptionView onAddPatient={handleAddPatient} />
          )}

          {activeTab === 'tests' && (
            <TestsSelectionView
              patients={patients}
              catalog={catalog}
              currentPatientId={currentTestPatientId}
              sortMode={sortMode}
              customOrder={customOrder}
              onSelectPatient={setCurrentTestPatientId}
              onChangeSort={(m) => {
                setSortMode(m);
                localStorage.setItem(KEYS.SORT, m);
              }}
              onUpdateCustomOrder={(nextOrd) => {
                setCustomOrder(nextOrd);
                writeJson(KEYS.CARD_ORDER, nextOrd);
                setSortMode('custom');
                localStorage.setItem(KEYS.SORT, 'custom');
              }}
              onToggleTest={handleToggleTest}
              onSendToWaiting={handleSendToWaiting}
              onGoReception={() => navigateTo('reception')}
            />
          )}

          {activeTab === 'waiting' && (
            <WaitingView
              patients={patients}
              catalog={catalog}
              onAdjustTime={handleAdjustWaitingTime}
              onSkipTime={handleSkipWaiting}
              onFinishWaiting={handleFinishWaiting}
            />
          )}

          {activeTab === 'results' && (
            <ResultsView
              patients={patients}
              catalog={catalog}
              selectedPatientId={resultsPatientId}
              onSelectPatient={setResultsPatientId}
              onUpdatePatient={handleUpdatePatient}
              onSaveResults={handleSaveResults}
              onPreviewReport={(p) => handleOpenPreview(p, false)}
              onPrintReport={(p) => handleOpenPreview(p, true)}
            />
          )}

          {activeTab === 'records' && (
            <RecordsView
              patients={patients}
              labNameAr={settings.labAr}
              onPreview={(p) => handleOpenPreview(p, false)}
              onPrint={(p) => handleOpenPreview(p, true)}
              onDelete={(id) =>
                askConfirm('حذف هذا السجل نهائياً؟', () => {
                  setPatients((prev) => prev.filter((p) => p.id !== id));
                  notify('تم حذف السجل');
                })
              }
            />
          )}

          {activeTab === 'catalog' && (
            <CatalogView
              catalog={catalog}
              onAddTest={(t) => {
                setCatalog((prev) => [...prev, t]);
                notify('تمت إضافة التحليل');
              }}
              onEditTestField={(code, field, val) =>
                setCatalog((prev) =>
                  prev.map((t) => (t.code === code ? { ...t, [field]: val } : t))
                )
              }
              onToggleActive={(code) =>
                setCatalog((prev) =>
                  prev.map((t) =>
                    t.code === code ? { ...t, active: t.active === false } : t
                  )
                )
              }
              onRestoreDefaults={() => {
                const disabledCount = catalog.filter((t) => t.active === false).length;
                askConfirm(
                  `سيتم إضافة التحاليل الافتراضية الناقصة${
                    disabledCount ? ` وإعادة تفعيل ${disabledCount} تحليل معطل` : ''
                  }. متابعة؟`,
                  () => {
                    const before = catalog.length;
                    const reactivated = catalog.map((t) => ({ ...t, active: true }));
                    const full = buildFullCatalog(reactivated);
                    setCatalog(full);
                    notify(`تمت الاستعادة: أُضيف ${full.length - before} تحليل ناقص`);
                  }
                );
              }}
              onNotify={notify}
            />
          )}

          {activeTab === 'stats' && (
            <StatsView
              patients={patients}
              catalog={catalog}
              stock={stock}
              orders={orders}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              settings={settings}
              designKey={designKey}
              hasCustomDesign={!!customDesignSrc}
              soundOn={soundOn}
              customAppFont={customAppFont}
              stockUnlocked={stockUnlocked}
              syncStatus={syncStatus}
              patientCount={patients.length}
              catalogCount={catalog.length}
              onSelectDesign={(k) => {
                setDesignKey(k);
                localStorage.setItem(KEYS.DESIGN, k);
              }}
              onUploadDesign={(dataUrl) => {
                try {
                  localStorage.setItem(KEYS.DESIGN_CUSTOM, dataUrl);
                  localStorage.setItem(KEYS.DESIGN, 'custom');
                  setCustomDesignSrc(dataUrl);
                  setDesignKey('custom');
                  notify('تم تحميل التصميم');
                } catch {
                  notify('حجم التصميم كبير جداً للتخزين');
                }
              }}
              onSavePrint={(pr) => {
                setSettings((prev) => ({ ...prev, pr }));
                notify(
                  Object.keys(pr).length === 0
                    ? 'تمت استعادة إعدادات الطباعة الافتراضية'
                    : 'تم حفظ إعدادات الطباعة'
                );
              }}
              onPreviewSettings={() => {
                const sample = patients.slice().reverse().find((x) => x.tests?.length);
                if (!sample) {
                  notify('أضف مراجعاً وتحاليل أولاً لمعاينة التقرير');
                  return;
                }
                handleOpenPreview(sample, false);
              }}
              onPrintSettings={() => {
                const sample = patients.slice().reverse().find((x) => x.tests?.length);
                if (!sample) {
                  notify('أضف مراجعاً وتحاليل أولاً للطباعة');
                  return;
                }
                handleOpenPreview(sample, true);
              }}
              onToggleSound={(on) => {
                setSoundOn(on);
                setSoundEnabled(on);
              }}
              onChangeTheme={(theme) => {
                setSettings((prev) => ({ ...prev, theme }));
                notify('تم تحديث المظهر');
              }}
              onToggleAppFont={(custom) => {
                localStorage.setItem(KEYS.APP_FONT, custom ? 'custom' : 'default');
                setCustomAppFont(custom);
                if (!custom) notify('تم التراجع إلى الخط الافتراضي');
              }}
              onSetStockUnlocked={handleSetStockUnlocked}
              onExportBackup={() => {
                const b = new Blob(
                  [JSON.stringify({ v: 3, DB: patients, CATALOG: catalog, SET: settings })],
                  { type: 'application/json' }
                );
                const url = URL.createObjectURL(b);
                const a = document.createElement('a');
                a.href = url;
                a.download = `lab-backup-${new Date().toISOString().slice(0, 10)}.json`;
                document.body.appendChild(a);
                a.click();
                a.remove();
                URL.revokeObjectURL(url);
              }}
              onImportBackup={(file) => {
                const reader = new FileReader();
                reader.onload = () => {
                  try {
                    const d = JSON.parse(String(reader.result || '{}'));
                    if (!Array.isArray(d.DB)) throw new Error('Invalid');
                    askConfirm('سيتم استبدال البيانات الحالية بالنسخة المستوردة. متابعة؟', () => {
                      setPatients(d.DB);
                      if (Array.isArray(d.CATALOG)) setCatalog(d.CATALOG);
                      if (d.SET) setSettings({ ...DEF_SET, ...d.SET });
                      notify('تم استيراد النسخة الاحتياطية');
                    });
                  } catch {
                    notify('ملف غير صالح');
                  }
                };
                reader.readAsText(file);
              }}
              onClearRecords={() =>
                askConfirm('حذف جميع المراجعين والسجلات نهائياً؟', () => {
                  setPatients([]);
                  notify('تم مسح جميع السجلات');
                })
              }
              onNotify={notify}
            />
          )}

          {activeTab === 'orders' && (
            <OrdersView
              orders={orders}
              labNameAr={settings.labAr}
              onAddOrder={(ord) => setOrders((prev) => [ord, ...prev])}
              onDeleteOrder={(id) =>
                askConfirm('حذف هذه الطلبية؟', () => {
                  setOrders((prev) => prev.filter((o) => o.id !== id));
                })
              }
              onNotify={notify}
            />
          )}

          {activeTab === 'stock' && stockUnlocked && (
            <StockLedgerView
              stock={stock}
              catalog={catalog}
              onUpdateStock={setStock}
              onNotify={notify}
            />
          )}

          {activeTab === 'family' && (
            <DailyAccountView
              patients={patients}
              catalog={catalog}
              expensesMap={expensesMap}
              onUpdateExpenses={setExpensesMap}
              onNotify={notify}
            />
          )}
        </main>
      </div>

      {reportModal && (
        <ReportModal
          patient={reportModal.patient}
          catalog={catalog}
          printSettings={activePrintSettings}
          design={activeDesign}
          autoPrint={reportModal.autoPrint}
          onClose={() => setReportModal(null)}
        />
      )}

      <ConfirmDialog
        message={confirmState?.message || null}
        onConfirm={() => {
          confirmState?.onConfirm();
          setConfirmState(null);
        }}
        onCancel={() => setConfirmState(null)}
      />

      <ToastBanner message={toastMsg} />
    </div>
  );
}

export default App;
