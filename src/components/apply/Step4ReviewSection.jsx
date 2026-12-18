import { FiArrowLeft, FiFileText } from 'react-icons/fi';
import AvatarImage from '../common/AvatarImage';

function Step4ReviewSection({ job, state }) {
  const {
    stepHeadingRef,
    form: { register },
    errors,
    profilePhoto,
    applicantName,
    applicantEmail,
    applicantPhone,
    applicantLocation,
    freshGrad,
    careers,
    educations,
    certificates,
    skills,
    resumeFile,
    resumeFileName,
    coverText,
    expectedSalary,
    qualification,
    willingness,
    agreed,
    submitting,
    submitError,
    isAlreadyApplied,
    goToStep,
    handleSubmit,
  } = state;

  return (
    <div className="space-y-5">
      <div className="rounded-xl bg-white border border-slate-200 p-6 sm:p-7 shadow-sm space-y-5">
        <div>
          <h2
            ref={stepHeadingRef}
            tabIndex={-1}
            className="text-xl font-bold text-slate-900 outline-none"
          >
            Review dan Kirim Lamaran
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Periksa kembali seluruh data lamaran kamu sebelum dikirim ke HRD {job.company}.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-full bg-[#071f4a] text-white font-bold flex items-center justify-center shrink-0 overflow-hidden">
              <AvatarImage
                src={profilePhoto}
                alt="Foto"
                fallback={(applicantName.trim() || 'P').charAt(0).toUpperCase()}
              />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">{applicantName}</p>
              <p className="text-xs text-slate-600">{applicantEmail} · {applicantPhone}</p>
              <p className="text-[11px] text-slate-500">{applicantLocation}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => goToStep(0)}
            className="px-3 py-1 rounded-lg bg-white border border-slate-300 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            Ubah
          </button>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-4">
          <div className="space-y-1 text-xs">
            <p className="font-semibold text-slate-900">Profil &amp; Keahlian</p>
            <p className="text-slate-700">
              Pengalaman:{' '}
              {freshGrad
                ? 'Baru masuk dunia kerja (Fresh Graduate)'
                : careers.length > 0
                  ? `${careers.length} riwayat karir`
                  : 'Belum ditambahkan'}
            </p>
            <p className="text-slate-700">
              Pendidikan: {educations.length > 0 ? educations.join(', ') : 'Belum ditambahkan'}
            </p>
            <p className="text-slate-700">
              Sertifikasi: {certificates.length > 0 ? certificates.join(', ') : '-'}
            </p>
            <p className="text-slate-700">
              Keahlian: {skills.length > 0 ? skills.join(', ') : '-'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => goToStep(0)}
            className="px-3 py-1 rounded-lg bg-white border border-slate-300 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
          >
            Ubah
          </button>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-4">
          <div className="space-y-1 text-xs">
            <p className="font-semibold text-slate-900 flex items-center gap-1.5">
              <FiFileText size={14} className="text-[#0b2a6f]" /> Dokumen Lamaran &amp; Screening
            </p>
            <p className="text-slate-700">
              Metode Screening Awal:{' '}
              <span className="font-medium text-slate-900">Bersedia mengikuti screening AI</span>
            </p>
            <p className="text-slate-700">
              Resumé: {resumeFile instanceof File ? resumeFileName || resumeFile.name : 'Belum ada file dipilih'}
            </p>
            <p className="text-slate-700">
              Surat Lamaran / Cover Letter:{' '}
              {coverText.trim() ? 'Ditulis langsung' : 'Belum diisi'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => goToStep(1)}
            className="px-3 py-1 rounded-lg bg-white border border-slate-300 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
          >
            Ubah
          </button>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-4">
          <div className="space-y-1 text-xs">
            <p className="font-semibold text-slate-900">Jawaban Pertanyaan {job.name}</p>
            <p className="text-slate-700">Ekspektasi Gaji: {expectedSalary}</p>
            <p className="text-slate-700">Kualifikasi: {qualification}</p>
            <p className="text-slate-700">
              Ketersediaan: {willingness.length ? willingness.join(', ') : '-'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => goToStep(2)}
            className="px-3 py-1 rounded-lg bg-white border border-slate-300 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
          >
            Ubah
          </button>
        </div>

        <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer pt-1">
          <input
            type="checkbox"
            {...register('agreed')}
            className="mt-0.5 accent-[#0b2a6f] w-4 h-4"
          />
          <span>
            Saya menyatakan seluruh data dan dokumen lamaran yang dikirimkan adalah benar dan bersedia diproses oleh tim rekrutmen {job.company}.
          </span>
        </label>
        {errors.agreed && (
          <p role="alert" className="text-xs font-medium text-rose-600">
            {errors.agreed.message}
          </p>
        )}
      </div>

      {submitError && (
        <p
          role="alert"
          className="px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-xs sm:text-[13px] text-rose-700"
        >
          {submitError}
        </p>
      )}
      {isAlreadyApplied && !submitError && (
        <p className="px-4 py-3 rounded-xl bg-[#6fb34c]/10 border border-[#6fb34c]/30 text-xs sm:text-[13px] text-[#4b7a31]">
          Kamu sudah melamar lowongan ini. Lihat status lamaran di panel &ldquo;Info HRD&rdquo; pada portal lowongan.
        </p>
      )}

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => goToStep(2)}
          className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-xs sm:text-sm font-medium text-slate-700 cursor-pointer"
        >
          <FiArrowLeft size={14} /> Kembali
        </button>
        <button
          type="button"
          disabled={!agreed || submitting || isAlreadyApplied}
          onClick={handleSubmit}
          className="px-7 py-2.5 rounded-lg bg-[#e87d24] hover:bg-[#d56d17] text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
        >
          {isAlreadyApplied
            ? 'Sudah Dilamar'
            : submitting
              ? 'Mengirim Lamaran…'
              : 'Kirim Lamaran Sekarang'}
        </button>
      </div>
    </div>
  );
}

export default Step4ReviewSection;

