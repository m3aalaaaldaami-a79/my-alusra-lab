import { Plus, RotateCcw } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { CATEGORIES } from '../data/catalog';
import type { TestCatalogItem } from '../types/lab';

interface CatalogViewProps {
  catalog: TestCatalogItem[];
  onAddTest: (test: TestCatalogItem) => void;
  onEditTestField: (code: string, field: 'price' | 'tat', value: number) => void;
  onToggleActive: (code: string) => void;
  onRestoreDefaults: () => void;
  onNotify: (msg: string) => void;
}

export function CatalogView({
  catalog,
  onAddTest,
  onEditTestField,
  onToggleActive,
  onRestoreDefaults,
  onNotify,
}: CatalogViewProps) {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [cat, setCat] = useState('دم');
  const [price, setPrice] = useState('');
  const [type, setType] = useState<'int' | 'ext'>('int');
  const [tat, setTat] = useState('60');
  const [itemsText, setItemsText] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanCode = code.trim().toUpperCase();
    const cleanName = name.trim();
    if (!cleanCode || !cleanName) {
      onNotify('أدخل الرمز والاسم');
      return;
    }
    if (catalog.some((t) => t.code === cleanCode)) {
      onNotify('هذا الرمز مستخدم بالفعل');
      return;
    }
    const items = itemsText
      .split('\n')
      .map((line) => line.split('|').map((s) => s.trim()))
      .filter((a) => a[0])
      .map((a) => ({
        n: a[0],
        u: a[1] || '',
        min: a[2] || '',
        max: a[3] || '',
      }));

    if (items.length === 0) {
      onNotify('أضف فحصاً واحداً على الأقل بالصيغة: الاسم|الوحدة|من|إلى');
      return;
    }

    onAddTest({
      code: cleanCode,
      name: cleanName,
      cat: cat.trim() || 'أخرى',
      price: Number(price) || 0,
      type,
      tat: Number(tat) || 60,
      items,
      active: true,
    });
    setCode('');
    setName('');
    setPrice('');
    setTat('60');
    setItemsText('');
  };

  return (
    <section id="t-catalog" className="space-y-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
        <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4">
          إضافة تحليل جديد
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="c-code"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1"
              >
                الرمز
              </label>
              <input
                id="c-code"
                dir="ltr"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="مثال: HB"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-mono text-left"
              />
            </div>

            <div>
              <label
                htmlFor="c-name"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1"
              >
                اسم التحليل
              </label>
              <input
                id="c-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="الاسم بالعربية"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="c-cat"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1"
              >
                التصنيف
              </label>
              <input
                id="c-cat"
                list="catalog-cats"
                value={cat}
                onChange={(e) => setCat(e.target.value)}
                placeholder="دم / كيمياء / أو جديد"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              />
              <datalist id="catalog-cats">
                {CATEGORIES.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="c-price"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1"
              >
                السعر (د.ع)
              </label>
              <input
                id="c-price"
                type="number"
                min={0}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="c-type"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1"
              >
                النوع
              </label>
              <select
                id="c-type"
                value={type}
                onChange={(e) => setType(e.target.value as 'int' | 'ext')}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              >
                <option value="int">داخلي</option>
                <option value="ext">خارجي</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="c-tat"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1"
              >
                مدة الإنجاز (دقيقة)
              </label>
              <input
                id="c-tat"
                type="number"
                min={0}
                value={tat}
                onChange={(e) => setTat(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm tabular-nums"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="c-items"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1"
            >
              الفحوصات (سطر لكل فحص: الاسم|الوحدة|الحد الأدنى|الحد الأعلى)
            </label>
            <textarea
              id="c-items"
              dir="ltr"
              rows={3}
              value={itemsText}
              onChange={(e) => setItemsText(e.target.value)}
              placeholder="Hemoglobin|g/dL|12|16"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-mono text-left"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-teal-700 hover:bg-teal-800 text-white"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة التحليل</span>
            </button>
            <button
              type="button"
              onClick={onRestoreDefaults}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <RotateCcw className="w-4 h-4" />
              <span>استعادة التحاليل الافتراضية</span>
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs overflow-x-auto">
        <table className="w-full text-right border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              <th className="py-2 px-2">الرمز</th>
              <th className="py-2 px-2">الاسم</th>
              <th className="py-2 px-2">التصنيف</th>
              <th className="py-2 px-2">النوع</th>
              <th className="py-2 px-2">السعر (د.ع)</th>
              <th className="py-2 px-2">المدة (د)</th>
              <th className="py-2 px-2">الحالة</th>
              <th className="py-2 px-2">إجراء</th>
            </tr>
          </thead>
          <tbody>
            {catalog.map((t) => (
              <tr
                key={t.code}
                className={`border-b border-slate-100 dark:border-slate-800/80 ${
                  t.active === false ? 'opacity-50' : ''
                }`}
              >
                <td className="py-2 px-2 font-mono font-bold">{t.code}</td>
                <td className="py-2 px-2 font-semibold">{t.name}</td>
                <td className="py-2 px-2 text-xs">{t.cat}</td>
                <td className="py-2 px-2 text-xs">{t.type === 'int' ? 'داخلي' : 'خارجي'}</td>
                <td className="py-2 px-2">
                  <input
                    type="number"
                    min={0}
                    aria-label={`سعر ${t.name}`}
                    value={t.price}
                    onChange={(e) =>
                      onEditTestField(t.code, 'price', Number(e.target.value) || 0)
                    }
                    className="w-24 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs tabular-nums"
                  />
                </td>
                <td className="py-2 px-2">
                  <input
                    type="number"
                    min={0}
                    aria-label={`مدة ${t.name}`}
                    value={t.tat}
                    onChange={(e) =>
                      onEditTestField(t.code, 'tat', Number(e.target.value) || 0)
                    }
                    className="w-20 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs tabular-nums"
                  />
                </td>
                <td className="py-2 px-2 text-xs">
                  {t.active === false ? 'معطل' : 'فعال'}
                </td>
                <td className="py-2 px-2">
                  <button
                    type="button"
                    onClick={() => onToggleActive(t.code)}
                    className="px-3 py-1 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    {t.active === false ? 'تفعيل' : 'تعطيل'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
