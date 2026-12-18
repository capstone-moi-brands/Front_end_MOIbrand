import { useState } from 'react';
import { FiTrash2 } from 'react-icons/fi';
import { careerDraftSchema } from '../../schemas/jobApplySchema';
import { MONTHS, YEARS } from '../../constants/applyOptions';

function CareerHistoryCard({
  fieldIdPrefix,
  freshGrad,
  careers,
  errors,
  setValue,
  clearErrors,
  markProfileDirty,
}) {
  const [careerPos, setCareerPos] = useState('');
  const [careerCompany, setCareerCompany] = useState('');
  const [careerStartMonth, setCareerStartMonth] = useState('Bulan');
  const [careerStartYear, setCareerStartYear] = useState('Tahun');
  const [careerEndMonth, setCareerEndMonth] = useState('Bulan');
  const [careerEndYear, setCareerEndYear] = useState('Tahun');
  const [stillWorking, setStillWorking] = useState(false);
  const [careerDesc, setCareerDesc] = useState('');
  const [careerError, setCareerError] = useState('');

  const handleSaveCareer = () => {
    const parsed = careerDraftSchema.safeParse({
      position: careerPos,
      company: careerCompany,
      startMonth: careerStartMonth,
      startYear: careerStartYear,
      endMonth: careerEndMonth,
      endYear: careerEndYear,
      stillWorking,
      desc: careerDesc,
    });
    if (!parsed.success) {
      setCareerError(
        parsed.error.issues[0]?.message ||
          'Lengkapi data riwayat karir sebelum menyimpan.',
      );
      return;
    }
    setCareerError('');
    clearErrors('careers');
    markProfileDirty('careers');
    setValue(
      'careers',
      [
        ...careers,
        {
          position: parsed.data.position,
          company: parsed.data.company,
          period: `${parsed.data.startMonth} ${parsed.data.startYear} - ${
            parsed.data.stillWorking
              ? 'Sekarang'
              : `${parsed.data.endMonth} ${parsed.data.endYear}`
          }`,
          desc: parsed.data.desc,
        },
      ],
      { shouldValidate: true },
    );
    setCareerPos('');
    setCareerCompany('');
    setCareerStartMonth('Bulan');
    setCareerStartYear('Tahun');
    setCareerEndMonth('Bulan');
    setCareerEndYear('Tahun');
    setCareerDesc('');
    setStillWorking(false);
  };

  return (
    <div
      className={`rounded-xl bg-white border p-5 sm:p-6 shadow-sm space-y-4 ${
        errors.careers ? 'border-rose-400 ring-1 ring-rose-300' : 'border-slate-200'
      }`}
    >
      <div>
        <h3 className="text-base font-bold text-slate-900">
          Riwayat karir <span className="text-red-600">*</span>
        </h3>
        <p className="text-xs text-slate-500">Beri tahu perusahaan tentang pengalaman kamu</p>
      </div>

      <label className="inline-flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
        <input
          type="checkbox"
          checked={freshGrad}
          onChange={(e) => {
            markProfileDirty('freshGrad');
            setValue('freshGrad', e.target.checked, {
              shouldValidate: Boolean(errors.careers),
            });
            if (e.target.checked) {
              setCareerError('');
              clearErrors('careers');
            }
          }}
          className="accent-[#0b2a6f] w-4 h-4"
        />
        Saya baru masuk dunia kerja (Fresh Graduate)
      </label>

      {!freshGrad && (
        <div className="space-y-3 pt-1">
          {careers.map((c, idx) => (
            <div
              key={`${c.position}-${c.company}-${idx}`}
              className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs flex items-start justify-between gap-3"
            >
              <div>
                <p className="font-semibold text-slate-900">{c.position} — {c.company}</p>
                <p className="text-slate-500">{c.period}</p>
                {c.desc && <p className="text-slate-600 mt-1">{c.desc}</p>}
              </div>
              <button
                type="button"
                aria-label={`Hapus riwayat ${c.position}`}
                onClick={() => {
                  markProfileDirty('careers');
                  setValue('careers', careers.filter((_, i) => i !== idx), {
                    shouldValidate: Boolean(errors.careers),
                  });
                }}
                className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer shrink-0"
              >
                <FiTrash2 size={13} />
              </button>
            </div>
          ))}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor={`${fieldIdPrefix}-career-pos`} className="block text-[11px] font-medium text-slate-700">
                Posisi pekerjaan
              </label>
              <input
                id={`${fieldIdPrefix}-career-pos`}
                type="text"
                value={careerPos}
                onChange={(e) => setCareerPos(e.target.value)}
                placeholder="Contoh: Barista / Kasir"
                className="w-full px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0b2a6f]"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor={`${fieldIdPrefix}-career-company`} className="block text-[11px] font-medium text-slate-700">
                Nama perusahaan
              </label>
              <input
                id={`${fieldIdPrefix}-career-company`}
                type="text"
                value={careerCompany}
                onChange={(e) => setCareerCompany(e.target.value)}
                placeholder="Contoh: PT Kopi Nusantara"
                className="w-full px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0b2a6f]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <select
              aria-label="Bulan mulai bekerja"
              value={careerStartMonth}
              onChange={(e) => setCareerStartMonth(e.target.value)}
              className="px-2.5 py-2 rounded-lg bg-white border border-slate-300 text-xs text-slate-800"
            >
              <option>Bulan</option>
              {MONTHS.map((m) => <option key={m}>{m}</option>)}
            </select>
            <select
              aria-label="Tahun mulai bekerja"
              value={careerStartYear}
              onChange={(e) => setCareerStartYear(e.target.value)}
              className="px-2.5 py-2 rounded-lg bg-white border border-slate-300 text-xs text-slate-800"
            >
              <option>Tahun</option>
              {YEARS.map((y) => <option key={y}>{y}</option>)}
            </select>
            <select
              aria-label="Bulan selesai bekerja"
              value={careerEndMonth}
              disabled={stillWorking}
              onChange={(e) => setCareerEndMonth(e.target.value)}
              className="px-2.5 py-2 rounded-lg bg-white border border-slate-300 text-xs text-slate-800 disabled:opacity-40"
            >
              <option>Bulan</option>
              {MONTHS.map((m) => <option key={m}>{m}</option>)}
            </select>
            <select
              aria-label="Tahun selesai bekerja"
              value={careerEndYear}
              disabled={stillWorking}
              onChange={(e) => setCareerEndYear(e.target.value)}
              className="px-2.5 py-2 rounded-lg bg-white border border-slate-300 text-xs text-slate-800 disabled:opacity-40"
            >
              <option>Tahun</option>
              {YEARS.map((y) => <option key={y}>{y}</option>)}
            </select>
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={stillWorking}
              onChange={(e) => setStillWorking(e.target.checked)}
              className="accent-[#0b2a6f]"
            />
            Masih dalam jabatan ini
          </label>

          <textarea
            rows={2}
            value={careerDesc}
            onChange={(e) => setCareerDesc(e.target.value)}
            placeholder="Deskripsi tanggung jawab, keahlian, dan pencapaian kamu..."
            className="w-full p-3 rounded-lg bg-white border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0b2a6f]"
          />

          {careerError && (
            <p role="alert" className="text-xs font-medium text-rose-600">
              {careerError}
            </p>
          )}

          <button
            type="button"
            onClick={handleSaveCareer}
            className="px-4 py-1.5 rounded-lg bg-[#0b2a6f] hover:bg-[#082054] text-xs font-semibold text-white transition-colors cursor-pointer"
          >
            Simpan riwayat karir
          </button>
        </div>
      )}

      {errors.careers && (
        <p role="alert" className="text-xs font-medium text-rose-600">
          {errors.careers.message}
        </p>
      )}
    </div>
  );
}

export default CareerHistoryCard;

