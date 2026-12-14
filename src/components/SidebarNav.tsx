import {
  Archive,
  BarChart3,
  Clock,
  FileSpreadsheet,
  FlaskConical,
  Menu,
  Package,
  Settings,
  ShoppingCart,
  UserPlus,
  Wallet,
  X,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import type { TabId } from '../types/lab';
import { playNavSound } from '../utils/sound';

interface NavItem {
  id: TabId;
  label: string;
  shortLabel: string;
  icon: ReactNode;
  accent?: 'amber' | 'sky';
  badge?: number;
}

interface SidebarNavProps {
  activeTab: TabId;
  stockUnlocked: boolean;
  waitingCount: number;
  pendingTestsCount: number;
  onSelect: (tab: TabId) => void;
}

export function SidebarNav({
  activeTab,
  stockUnlocked,
  waitingCount,
  pendingTestsCount,
  onSelect,
}: SidebarNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const items: NavItem[] = [
    { id: 'reception', label: '1. الاستقبال', shortLabel: 'الاستقبال', icon: <UserPlus className="w-4 h-4 shrink-0" /> },
    {
      id: 'tests',
      label: '2. اختيار التحاليل',
      shortLabel: 'التحاليل',
      icon: <FlaskConical className="w-4 h-4 shrink-0" />,
      badge: pendingTestsCount > 0 ? pendingTestsCount : undefined,
    },
    {
      id: 'waiting',
      label: '3. الانتظار',
      shortLabel: 'الانتظار',
      icon: <Clock className="w-4 h-4 shrink-0" />,
      badge: waitingCount > 0 ? waitingCount : undefined,
    },
    { id: 'results', label: '4. النتائج والتقارير', shortLabel: 'النتائج', icon: <FileSpreadsheet className="w-4 h-4 shrink-0" /> },
    { id: 'records', label: '5. السجل', shortLabel: 'السجل', icon: <Archive className="w-4 h-4 shrink-0" /> },
    { id: 'catalog', label: '6. إدارة التحاليل', shortLabel: 'إدارة التحاليل', icon: <FlaskConical className="w-4 h-4 shrink-0" /> },
    { id: 'stats', label: '7. الإحصائيات', shortLabel: 'الإحصائيات', icon: <BarChart3 className="w-4 h-4 shrink-0" /> },
    { id: 'settings', label: '8. لوحة التحكم', shortLabel: 'التحكم', icon: <Settings className="w-4 h-4 shrink-0" /> },
    {
      id: 'orders',
      label: '9. طلبيات المواد المختبرية',
      shortLabel: 'الطلبيات',
      icon: <ShoppingCart className="w-4 h-4 shrink-0" />,
      accent: 'amber',
    },
    ...(stockUnlocked
      ? [
          {
            id: 'stock' as TabId,
            label: '10. سجل ترحيل المواد اليومي',
            shortLabel: 'المواد',
            icon: <Package className="w-4 h-4 shrink-0" />,
            accent: 'sky' as const,
          },
        ]
      : []),
    {
      id: 'family',
      label: '11. تفاصيل الحساب اليومي',
      shortLabel: 'الحساب اليومي',
      icon: <Wallet className="w-4 h-4 shrink-0" />,
    },
  ];

  const handleNavClick = (id: TabId) => {
    playNavSound('click');
    onSelect(id);
    setMobileOpen(false);
  };

  const getBtnClasses = (item: NavItem) => {
    const isActive = activeTab === item.id;
    const base =
      'w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-[13px] font-semibold border transition-all text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500';
    if (item.accent === 'amber') {
      return isActive
        ? `${base} bg-amber-700 text-white border-amber-700 shadow-sm`
        : `${base} bg-amber-500 text-white border-amber-500 hover:bg-amber-600`;
    }
    if (item.accent === 'sky') {
      return isActive
        ? `${base} bg-sky-700 text-white border-sky-700 shadow-sm`
        : `${base} bg-sky-500 text-white border-sky-500 hover:bg-sky-600`;
    }
    return isActive
      ? `${base} bg-teal-700 text-white border-teal-700 shadow-sm dark:bg-teal-600 dark:border-teal-600`
      : `${base} bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:bg-teal-50 hover:border-teal-300 dark:hover:bg-slate-800`;
  };

  return (
    <>
      {/* Desktop Fixed Right Sidebar */}
      <aside
        aria-label="القائمة الرئيسية"
        className="noprint hidden lg:flex fixed top-0 right-0 bottom-0 w-64 flex-col bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 z-20 p-3 overflow-y-auto"
      >
        <div className="px-2 py-2.5 mb-2 border-b border-slate-200 dark:border-slate-800">
          <div className="text-xs font-bold text-teal-700 dark:text-teal-400">نظام إدارة المختبر</div>
          <div className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
            مختبر الأسرة الجانبي
          </div>
        </div>
        <nav className="flex flex-col gap-1.5 flex-1">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              data-t={item.id}
              onMouseEnter={() => playNavSound('hover')}
              onClick={() => handleNavClick(item.id)}
              className={getBtnClasses(item)}
            >
              <span className="flex items-center gap-2 min-w-0">
                {item.icon}
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span className="tabular-nums text-xs font-bold px-1.5 py-0.5 rounded-md bg-black/15 dark:bg-white/15 shrink-0">
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </nav>
      </aside>

      {/* Mobile Top Bar & Drawer */}
      <div className="noprint lg:hidden sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between px-3 py-2.5 gap-2">
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
            {items.find((i) => i.id === activeTab)?.label || 'مختبر الأسرة الجانبي'}
          </div>
          <div className="flex items-center gap-1.5 text-xs tabular-nums">
            {waitingCount > 0 && (
              <button
                type="button"
                onClick={() => handleNavClick('waiting')}
                className="px-2 py-1 rounded-md bg-teal-100 text-teal-900 dark:bg-teal-900/50 dark:text-teal-200 font-bold"
              >
                انتظار: {waitingCount}
              </button>
            )}
          </div>
        </div>

        {/* Quick horizontal scroll tabs on tablet/mobile */}
        <nav
          aria-label="تنقل سريع"
          className="flex items-center gap-1.5 px-3 pb-2 overflow-x-auto no-scrollbar"
        >
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              data-t={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`whitespace-nowrap shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                activeTab === item.id
                  ? 'bg-teal-700 text-white border-teal-700'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
              }`}
            >
              {item.shortLabel}
              {item.badge !== undefined ? ` (${item.badge})` : ''}
            </button>
          ))}
        </nav>

        {mobileOpen && (
          <div className="px-3 pb-3 pt-1 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-[70vh] overflow-y-auto bg-white dark:bg-slate-900">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={getBtnClasses(item)}
              >
                <span className="flex items-center gap-2 min-w-0">
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span className="tabular-nums text-xs font-bold px-1.5 py-0.5 rounded-md bg-black/15">
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
