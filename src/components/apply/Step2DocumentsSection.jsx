import { FiArrowLeft, FiArrowRight, FiFileText, FiInfo, FiUpload, FiX } from 'react-icons/fi';
import { COVER_TEXT_MAX, COVER_TEXT_MIN } from '../../schemas/jobApplySchema';
import AvatarImage from '../common/AvatarImage';

function Step2DocumentsSection({ state }) {
  const {
    stepHeadingRef,
    resumeInputRef,
    form: { register },
    errors,
    profilePhoto,
    applicantName,
    applicantLocation,
    applicantPhone,
    aiScreeningAgreed,
    resumeFileName,
    coverText,
    coverTextLength,
    isCoverTextTooShort,
    isCoverTextTooLong,
    isCoverTextValid,
    coverBlocksNext,
    resumeBlocksNext,
    coverCounterClass,
    step1ErrorMessages,
    setShowAiProcessModal,
    openResumePicker,
    handleResumeFileChange,
    handleRemoveResume,
    goToStep,
    handleNextStep,
  } = state;

  return (
    <div className="space-y-6">
      {/* Ringkasan Pelamar dari Tahap Lengkapi Profil */}
      <div className="rounded-xl p-4 sm:p-5 bg-white border border-slate-200 text-slate-900 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 text-slate-800 font-bold text-lg flex items-center justify-center shrink-0 overflow-hidden">
            <AvatarImage
              src={profilePhoto}
              alt="Foto profil"
              fallback={(applicantName.trim() || 'P').charAt(0).toUpperCase()}
            />
          </div>
          <div className="space-y-0.5">
            <h2
              ref={stepHeadingRef}
              tabIndex={-1}
              className="text-base font-bold text-slate-900 outline-none"
            >
              Pilih Dokumen Lamaran
            </h2>
            <p className="text-xs text-slate-600">
              {applicantName} · {applicantLocation} · {applicantPhone}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => goToStep(0)}
          className="self-start sm:self-center px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-medium text-slate-700 cursor-pointer shrink-0"
        >
          Ubah Profil
        </button>
      </div>

      {/* AI Screening Announcement (before document upload) */}
      <div
        className={`rounded-xl bg-white border p-5 sm:p-6 shadow-sm space-y-4 ${
          errors.aiScreeningAgreed ? 'border-rose-400 ring-1 ring-rose-300' : 'border-slate-200'
        }`}
      >
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#071f4a]/10 text-[#071f4a] flex items-center justify-center shrink-0 mt-0.5">
            <FiInfo size={16} />
          </div>
          <div className="space-y-2">
            <h3 className="text-sm sm:text-base font-semibold text-slate-900">
              Pemberitahuan Proses Screening Awal (AI)
            </h3>
            <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
              Untuk memberikan proses rekrutmen yang paling efektif,{' '}
              <span className="font-semibold text-slate-900">PT Tangga Hijau Kreasi (MOI Fresh)</span>{' '}
              menggunakan kecerdasan buatan (AI) untuk menganalisis kesesuaian informasi kandidat dengan
              persyaratan posisi yang Anda lamar. Keputusan akhir akan selalu diambil oleh tim rekrutmen kami
              setelah meninjau profil kandidat secara menyeluruh. Seluruh pelamar mengikuti tahap screening AI
              ini sebagai bagian dari proses seleksi awal. Klik{' '}
              <button
                type="button"
                onClick={() => setShowAiProcessModal(true)}
                className="font-semibold text-[#0b2a6f] underline hover:text-[#e87d24] cursor-pointer"
              >
                di sini
              </button>{' '}
              untuk mempelajari prosesnya lebih lanjut. <span className="text-red-600 font-bold">*</span>
            </p>
          </div>
        </div>

        <div className="pt-1 space-y-2">
          <label
            className={`flex items-start gap-3 p-3.5 rounded-xl border transition-colors cursor-pointer ${
              aiScreeningAgreed
                ? 'border-[#0b2a6f] bg-[#0b2a6f]/[0.04]'
                : errors.aiScreeningAgreed
                  ? 'border-rose-400 bg-rose-50/60'
                  : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <input
              type="checkbox"
              {...register('aiScreeningAgreed')}
              className="mt-0.5 accent-[#0b2a6f] w-4 h-4 rounded"
            />
            <span className="text-xs sm:text-[13px] font-medium text-slate-800">
              Saya mengerti dan bersedia melanjutkan proses lamaran dengan screening AI.
              <span className="text-red-600 font-bold"> *</span>
            </span>
          </label>
          {errors.aiScreeningAgreed && (
            <p role="alert" className="text-xs font-medium text-rose-600">
              {errors.aiScreeningAgreed.message}
            </p>
          )}
        </div>
      </div>

      {/* Resumé */}
      <div
        className={`rounded-xl bg-white border p-5 sm:p-6 shadow-sm space-y-3 ${
          errors.resumeFile ? 'border-rose-400 ring-1 ring-rose-300' : 'border-slate-200'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-slate-900">
            Resumé <span className="text-red-600">*</span>
          </h3>
          <span className="text-[11px] font-medium text-slate-500 text-right">
            {resumeFileName || 'Belum ada file'}
          </span>
          <input
            ref={resumeInputRef}
            type="file"
            accept="application/pdf,.pdf"
            onChange={handleResumeFileChange}
            className="hidden"
          />
        </div>

        <p className="text-[11px] text-slate-500">
          Lampirkan CV terbaru dalam format PDF. Berkas ini wajib dilampirkan — tombol Lanjut
          aktif setelah PDF berhasil dipilih.
        </p>

        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
          {resumeFileName ? (
            <div className="flex items-center gap-2">
              <FiFileText size={15} className="text-[#0b2a6f] shrink-0" />
              <span className="flex-1 min-w-0 text-xs font-medium text-slate-900 truncate">
                {resumeFileName}
              </span>
              <button
                type="button"
                onClick={openResumePicker}
                className="px-2.5 py-1 rounded-md bg-white border border-slate-300 text-[11px] font-semibold text-[#0b2a6f] hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
              >
                Ganti
              </button>
              <button
                type="button"
                onClick={handleRemoveResume}
                title="Hapus file"
                aria-label="Hapus file resume"
                className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
              >
                <FiX size={16} />
              </button>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <button
                type="button"
                onClick={openResumePicker}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-[#0b2a6f] hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
              >
                <FiUpload size={13} /> Pilih file PDF
              </button>
              <span className="text-[11px] text-slate-500">Belum ada file dipilih.</span>
            </div>
          )}
        </div>
        {errors.resumeFile && (
          <p role="alert" className="text-xs font-medium text-rose-600 pt-0.5">
            {errors.resumeFile.message}
          </p>
        )}
      </div>

      {/* Surat Lamaran / Cover Letter */}
      <div
        className={`rounded-xl bg-white border p-5 sm:p-6 shadow-sm space-y-3 ${
          errors.coverText ? 'border-rose-400 ring-1 ring-rose-300' : 'border-slate-200'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-slate-900">
            Surat Lamaran / Cover Letter <span className="text-red-600">*</span>
          </h3>
          <span className="text-[11px] font-medium text-slate-500 text-right">
            {coverText.trim() ? 'Ditulis langsung' : 'Belum diisi'}
          </span>
        </div>

        <p className="text-[11px] text-slate-500">
          Tulis surat lamaranmu langsung pada kolom di bawah ini (wajib {COVER_TEXT_MIN}–
          {COVER_TEXT_MAX} karakter).
        </p>

        <textarea
          rows={6}
          aria-invalid={Boolean(errors.coverText)}
          {...register('coverText')}
          placeholder="Ceritakan singkat ketertarikan dan pengalamanmu untuk bergabung di PT Tangga Hijau Kreasi..."
          className={`w-full p-3 rounded-lg bg-slate-50 border text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none ${
            isCoverTextValid
              ? 'border-slate-300 focus:border-[#0b2a6f]'
              : 'border-rose-300 focus:border-rose-500'
          }`}
        />

        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <span className={`text-[11px] font-medium ${coverCounterClass}`}>
            {coverTextLength} / {COVER_TEXT_MAX} karakter
            {isCoverTextTooShort && ` — minimal ${COVER_TEXT_MIN} karakter`}
            {isCoverTextTooLong && ` — melebihi batas maksimal ${COVER_TEXT_MAX} karakter`}
            {isCoverTextValid && ' — surat lamaran valid'}
          </span>
          {!isCoverTextValid && (
            <span className="text-[11px] font-medium text-rose-600">
              {isCoverTextTooShort
                ? `Kurang ${COVER_TEXT_MIN - coverTextLength} karakter`
                : `Lebih ${coverTextLength - COVER_TEXT_MAX} karakter`}
            </span>
          )}
        </div>

        {errors.coverText && (
          <p role="alert" className="text-xs font-medium text-rose-600 pt-0.5">
            {errors.coverText.message}
          </p>
        )}
      </div>

      {step1ErrorMessages.length > 0 && (
        <div role="alert" className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-xs text-rose-700 space-y-1">
          <p className="font-semibold text-rose-800">
            Lengkapi bagian yang masih kosong sebelum lanjut ke tahap berikutnya:
          </p>
          <ul className="list-disc list-inside space-y-0.5">
            {step1ErrorMessages.map((msg) => (
              <li key={msg}>{msg}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="space-y-2">
        {(resumeBlocksNext || coverBlocksNext) && (
          <div className="flex flex-col items-end gap-1">
            {resumeBlocksNext && (
              <p role="alert" className="text-xs font-medium text-rose-600 text-right">
                Unggah berkas Resumé (PDF) terlebih dahulu.
              </p>
            )}
            {coverBlocksNext && (
              <p role="alert" className="text-xs font-medium text-rose-600 text-right">
                {isCoverTextTooShort
                  ? `Surat Lamaran / Cover Letter minimal ${COVER_TEXT_MIN} karakter (saat ini ${coverTextLength} karakter).`
                  : `Surat Lamaran / Cover Letter maksimal ${COVER_TEXT_MAX} karakter (saat ini ${coverTextLength} karakter).`}
              </p>
            )}
          </div>
        )}

        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => goToStep(0)}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-xs sm:text-sm font-medium text-slate-700 transition-colors cursor-pointer"
          >
            <FiArrowLeft size={14} /> Kembali
          </button>
          <button
            type="button"
            disabled={coverBlocksNext || resumeBlocksNext}
            onClick={() => handleNextStep(1)}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#e87d24] hover:bg-[#d56d17] text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            Lanjut <FiArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default Step2DocumentsSection;

