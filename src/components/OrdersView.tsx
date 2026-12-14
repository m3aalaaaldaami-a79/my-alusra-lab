import { Copy, MessageCircle, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { OrderItemDraft, OrderRecord } from '../types/lab';
import {
  buildWaUrl,
  calculateOrderTotal,
  fmtIqd,
  formatOrderMessage,
  uid,
} from '../utils/labLogic';

const DEFAULT_WA = '07830697575';

interface OrdersViewProps {
  orders: OrderRecord[];
  labNameAr: string;
  onAddOrder: (order: OrderRecord) => void;
  onDeleteOrder: (orderId: string) => void;
  onNotify: (msg: string) => void;
}

export function OrdersView({
  orders,
  labNameAr,
  onAddOrder,
  onDeleteOrder,
  onNotify,
}: OrdersViewProps) {
  const [supplier, setSupplier] = useState('');
  const [rows, setRows] = useState<OrderItemDraft[]>([
    { name: '', qty: '', unit: '', price: '' },
  ]);
  const [extraPhone, setExtraPhone] = useState('');
  const [readyLinks, setReadyLinks] = useState<Array<{ label: string; url: string }>>([]);

  const total = calculateOrderTotal(rows);

  const updateRow = (idx: number, key: keyof OrderItemDraft, val: string) => {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, [key]: val } : r)));
  };

  const removeRow = (idx: number) => {
    setRows((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      return next.length ? next : [{ name: '', qty: '', unit: '', price: '' }];
    });
  };

  const createAndPrepareLinks = (which: 'default' | 'extra' | 'both') => {
    const cleanSupplier = supplier.trim();
    const items = rows.filter((r) => r.name.trim());
    if (!cleanSupplier) {
      onNotify('أدخل اسم مكتب التجهيز');
      return;
    }
    if (items.length === 0) {
      onNotify('أضف مادة واحدة على الأقل');
      return;
    }
    const cleanExtra = extraPhone.trim();
    if ((which === 'extra' || which === 'both') && !cleanExtra) {
      onNotify('أدخل الرقم الإضافي');
      return;
    }

    const newOrder: OrderRecord = {
      id: uid(),
      supplier: cleanSupplier,
      items: items.map((r) => ({ ...r })),
      total,
      date: new Date().toISOString(),
    };
    onAddOrder(newOrder);

    const text = formatOrderMessage(newOrder, labNameAr);
    const links: Array<{ label: string; url: string }> = [];
    if (which === 'default' || which === 'both') {
      links.push({
        label: `فتح واتساب (${DEFAULT_WA})`,
        url: buildWaUrl(DEFAULT_WA, text),
      });
    }
    if (which === 'extra' || which === 'both') {
      links.push({
        label: `فتح واتساب (${cleanExtra})`,
        url: buildWaUrl(cleanExtra, text),
      });
    }
    setReadyLinks(links);
    onNotify('تم حفظ الطلبية وتجهيز روابط الواتساب');
  };

  const copyOrderText = async (o: OrderRecord) => {
    try {
      await navigator.clipboard.writeText(formatOrderMessage(o, labNameAr));
      onNotify('تم نسخ نص الطلبية');
    } catch {
      onNotify('تعذر النسخ التلقائي');
    }
  };

  return (
    <section id="t-orders" className="space-y-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400">
            <ShoppingCart className="w-5 h-5" />
          </div>
          <h2 className="text-base font-bold">إنشاء طلبية مواد مختبرية</h2>
        </div>

        <div>
          <label htmlFor="o-sup" className="block text-xs font-semibold mb-1">
            اسم مكتب التجهيز
          </label>
          <input
            id="o-sup"
            value={supplier}
            onChange={(e) => setSupplier(e.target.value)}
            placeholder="اسم المجهز أو الشركة"
            className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
          />
        </div>

        <div className="space-y-2">
          <div className="hidden sm:grid grid-cols-12 gap-2 text-xs text-slate-500 font-semibold px-1">
            <span className="col-span-5">اسم المادة</span>
            <span className="col-span-2">الكمية</span>
            <span className="col-span-2">الوحدة</span>
            <span className="col-span-2">السعر الافتراضي</span>
            <span className="col-span-1"></span>
          </div>

          {rows.map((r, i) => (
            <div key={i} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
              <input
                aria-label="اسم المادة"
                placeholder="اسم المادة"
                value={r.name}
                onChange={(e) => updateRow(i, 'name', e.target.value)}
                className="sm:col-span-5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              />
              <input
                aria-label="الكمية"
                type="number"
                min={0}
                placeholder="الكمية"
                value={r.qty}
                onChange={(e) => updateRow(i, 'qty', e.target.value)}
                className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm tabular-nums"
              />
              <input
                aria-label="الوحدة"
                placeholder="الوحدة"
                value={r.unit}
                onChange={(e) => updateRow(i, 'unit', e.target.value)}
                className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              />
              <input
                aria-label="السعر"
                type="number"
                min={0}
                placeholder="السعر"
                value={r.price}
                onChange={(e) => updateRow(i, 'price', e.target.value)}
                className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm tabular-nums"
              />
              <button
                type="button"
                aria-label="حذف السطر"
                onClick={() => removeRow(i)}
                className="sm:col-span-1 p-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() =>
            setRows((prev) => [...prev, { name: '', qty: '', unit: '', price: '' }])
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة مادة</span>
        </button>

        <div className="text-lg font-extrabold tabular-nums text-amber-700 dark:text-amber-400">
          الإجمالي التقديري: {fmtIqd(total)}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="o-def" className="block text-xs font-semibold mb-1">
              الرقم الافتراضي
            </label>
            <input
              id="o-def"
              value={DEFAULT_WA}
              disabled
              dir="ltr"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 text-sm tabular-nums text-left opacity-75"
            />
          </div>
          <div>
            <label htmlFor="o-extra" className="block text-xs font-semibold mb-1">
              رقم إضافي (اختياري)
            </label>
            <input
              id="o-extra"
              dir="ltr"
              inputMode="tel"
              value={extraPhone}
              onChange={(e) => setExtraPhone(e.target.value)}
              placeholder="07xxxxxxxxx"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm tabular-nums text-left"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => createAndPrepareLinks('default')}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-teal-700 hover:bg-teal-800 text-white"
          >
            إرسال إلى الرقم الافتراضي
          </button>
          <button
            type="button"
            onClick={() => createAndPrepareLinks('extra')}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-700 hover:bg-amber-800 text-white"
          >
            إرسال إلى الرقم الإضافي
          </button>
          <button
            type="button"
            onClick={() => createAndPrepareLinks('both')}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-900 hover:bg-amber-950 text-white"
          >
            إرسال إلى الرقمين
          </button>
        </div>

        {readyLinks.length > 0 && (
          <div className="rounded-xl p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
              روابط الإرسال الجاهزة:
            </span>
            {readyLinks.map((l) => (
              <a
                key={l.url}
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>{l.label}</span>
              </a>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
        <h3 className="text-sm font-bold">الطلبيات السابقة</h3>
        {orders.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">لا توجد طلبيات بعد.</p>
        ) : (
          <div className="space-y-2.5">
            {orders.map((o) => (
              <div
                key={o.id}
                className="rounded-xl p-3.5 border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-sm">{o.supplier}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                    {new Date(o.date).toLocaleString('en-GB')} · {(o.items || []).length} مادة ·{' '}
                    <b>{fmtIqd(o.total)}</b>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => copyOrderText(o)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>نسخ</span>
                  </button>
                  <a
                    href={buildWaUrl(DEFAULT_WA, formatOrderMessage(o, labNameAr))}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>واتساب</span>
                  </a>
                  <button
                    type="button"
                    aria-label={`حذف طلبية ${o.supplier}`}
                    onClick={() => onDeleteOrder(o.id)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white"
                  >
                    حذف
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
