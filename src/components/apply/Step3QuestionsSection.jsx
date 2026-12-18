import { FiArrowLeft, FiArrowRight } from 'react-icons/fi';
import {
  QUALIFICATION_OPTIONS,
  SALARY_OPTIONS,
  WILLINGNESS_OPTIONS,
} from '../../constants/applyOptions';

function Step3QuestionsSection({ job, state }) {
  const {
    fieldIdPrefix,
    stepHeadingRef,
    form: { register },
    errors,
    willingness,
    toggleWillingness,
    goToStep,
    handleNextStep,
  } = state;

  return (
    <div className="rounded-xl bg-white border border-slate-200 p-6 sm:p-7 shadow-sm space-y-5">
      <div>
        <h2
          ref={stepHeadingRef}
          tabIndex={-1}
          className="text-lg font-bold text-slate-900 outline-none"
        >
          Pertanyaan dari {job.company} ({job.name})
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Lengkapi pertanyaan seleksi awal dari brand MOI Fresh.
        </p>
      </div>

      <div>
        <label
          htmlFor={`${fieldIdPrefix}-salary`}
          className="block text-xs sm:text-sm font-semibold text-slate-800 mb-2"
        >
          Berapa gaji bulanan yang kamu inginkan? <span className="text-red-600">*</span>
        </label>
        <select
          id={`${fieldIdPrefix}-salary`}
          aria-invalid={Boolean(errors.expectedSalary)}
          {...register('expectedSalary')}
          className={`w-full px-3.5 py-2.5 rounded-lg bg-white border text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#0b2a6f] ${
            errors.expectedSalary ? 'border-rose-400' : 'border-slate-300'
          }`}
        >
          <option value="">-- Pilih gaji bulanan yang diinginkan --</option>
          {SALARY_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
        {errors.expectedSalary && (
          <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
            {errors.expectedSalary.message}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor={`${fieldIdPrefix}-qualification`}
          className="block text-xs sm:text-sm font-semibold text-slate-800 mb-2"
        >
          Kualifikasi mana yang kamu miliki? <span className="text-red-600">*</span>
        </label>
        <select
          id={`${fieldIdPrefix}-qualification`}
          aria-invalid={Boolean(errors.qualification)}
          {...register('qualification')}
          className={`w-full px-3.5 py-2.5 rounded-lg bg-white border text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#0b2a6f] ${
            errors.qualification ? 'border-rose-400' : 'border-slate-300'
          }`}
        >
          <option value="">-- Pilih kualifikasi pendidikan --</option>
          {QUALIFICATION_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
        {errors.qualification && (
          <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
            {errors.qualification.message}
          </p>
        )}
      </div>

      <div>
        <p className="block text-xs sm:text-sm font-semibold text-slate-800 mb-2.5">
          Apakah kamu bersedia bepergian atau bekerja shift untuk pekerjaan ini saat dibutuhkan?{' '}
          <span className="text-red-600">*</span>
        </p>
        <div className="space-y-2">
          {WILLINGNESS_OPTIONS.map((opt) => (
            <label key={opt} className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={willingness.includes(opt)}
                onChange={() => toggleWillingness(opt)}
                className="accent-[#0b2a6f] w-4 h-4 rounded"
              />
              {opt}
            </label>
          ))}
        </div>
        {errors.willingness && (
          <p role="alert" className="mt-2 text-xs font-medium text-rose-600">
            {errors.willingness.message}
          </p>
        )}
      </div>

      <div className="pt-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => goToStep(1)}
          className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-xs sm:text-sm font-medium text-slate-700 transition-colors cursor-pointer"
        >
          <FiArrowLeft size={14} /> Kembali
        </button>
        <button
          type="button"
          onClick={() => handleNextStep(2)}
          className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-lg bg-[#e87d24] hover:bg-[#d56d17] text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer"
        >
          Lanjut <FiArrowRight size={15} />
        </button>
      </div>
    </div>
  );
}

export default Step3QuestionsSection;

