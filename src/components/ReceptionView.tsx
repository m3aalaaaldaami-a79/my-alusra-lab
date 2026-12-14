import { useState, type FormEvent } from 'react';
import { UserPlus } from 'lucide-react';

interface ReceptionViewProps {
  onAddPatient: (input: {
    name: string;
    age: string;
    gender: 'ذكر' | 'أنثى';
    phone: string;
    doctor: string;
  }) => void;
}

export function ReceptionView({ onAddPatient }: ReceptionViewProps) {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<'ذكر' | 'أنثى'>('ذكر');
  const [phone, setPhone] = useState('');
  const [doctor, setDoctor] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      onAddPatient({ name: '', age, gender, phone, doctor });
      return;
    }
    onAddPatient({
      name: name.trim(),
      age: age.trim(),
      gender,
      phone: phone.replace(/\D/g, ''),
      doctor: doctor.trim(),
    });
    setName('');
    setAge('');
    setPhone('');
    setDoctor('');
  };

  return (
    <section id="t-reception" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs">
      <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="p-2 rounded-lg bg-teal-50 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300">
          <UserPlus className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">استقبال المراجع</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            تسجيل بيانات المراجع ثم الانتقال مباشرة إلى اختيار التحاليل المطلوبة
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-1">
            <label
              htmlFor="p-name"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              الاسم الكامل *
            </label>
            <input
              id="p-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="الاسم الثلاثي للمراجع"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label
              htmlFor="p-age"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              العمر (سنة)
            </label>
            <input
              id="p-age"
              type="number"
              min={0}
              max={130}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="مثال: 35"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label
              htmlFor="p-gender"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              الجنس
            </label>
            <select
              id="p-gender"
              value={gender}
              onChange={(e) => setGender(e.target.value as 'ذكر' | 'أنثى')}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="ذكر">ذكر</option>
              <option value="أنثى">أنثى</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="p-phone"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              رقم الواتساب
            </label>
            <input
              id="p-phone"
              dir="ltr"
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="07xxxxxxxxx"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm tabular-nums text-left focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label
              htmlFor="p-doc"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              الطبيب المحيل (اختياري)
            </label>
            <input
              id="p-doc"
              value={doctor}
              onChange={(e) => setDoctor(e.target.value)}
              placeholder="اسم الطبيب أو العيادة"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-white bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
          >
            <UserPlus className="w-4 h-4" />
            <span>حفظ والانتقال لاختيار التحاليل</span>
          </button>
        </div>
      </form>
    </section>
  );
}
