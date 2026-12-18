import { motion } from 'framer-motion';
import {
  FiCalendar,
  FiCheck,
  FiCheckCircle,
  FiCpu,
  FiExternalLink,
  FiFileText,
  FiLock,
  FiMessageSquare,
  FiSend,
} from 'react-icons/fi';
import { HRD_DECISION_STATUSES, STATUS_PILL_STYLE, getGlassEnterMotion } from '../hrdTheme';
import { ApplicantAvatar } from './ApplicantWidgets';
import AiScreeningPanel from './AiScreeningPanel';

function ApplicantDetailPanel({
  cardStyle,
  activeApplicant,
  activeAvatarHref,
  initials,
  cvHref,
  screeningProps,
  isStatusSaving,
  isNoteSaving,
  isAiPresetStatus,
  pendingFinalStatus,
  isDecisionLocked,
  noteForm,
  noteDraft,
  noteErrors,
  isLight,
  onSelectStage,
  onApplyFinalStatus,
  onCancelPendingStatus,
  onSetNoteDraft,
  onSubmitNote,
}) {
  return (
    <motion.div
      {...getGlassEnterMotion(2)}
      style={cardStyle}
      className="lg:col-span-8 xl:col-span-6 rounded-3xl border border-white/16 p-5 sm:p-6 flex flex-col justify-between gap-5"
    >
      {!activeApplicant ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-14 text-white/55 text-xs">
          Pilih salah satu pelamar dari daftar sebelah kiri untuk melihat detail lamaran.
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-white/10">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#6fb34c]/45 to-[#e88a2e]/45 border border-white/25 flex items-center justify-center text-base font-bold text-white shrink-0 overflow-hidden">
                <ApplicantAvatar
                  src={activeAvatarHref}
                  alt={activeApplicant.applicantName || 'Pelamar'}
                  fallback={initials}
                />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base sm:text-lg font-semibold text-white">
                    {activeApplicant.applicantName}
                  </h3>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                      activeApplicant.aiScreeningChoice === 'agree'
                        ? 'bg-sky-500/20 text-sky-200 border-sky-400/35'
                        : 'bg-amber-500/20 text-amber-200 border-amber-400/35'
                    }`}
                  >
                    <FiCpu size={10} />
                    {screeningProps.hasScreeningResult && screeningProps.aiScoreLabel
                      ? `Skor AI ${screeningProps.aiScoreLabel}`
                      : activeApplicant.aiScreeningChoice === 'agree'
                        ? 'Screening AI'
                        : 'Review Manual HR (Opt-out)'}
                  </span>
                </div>
                <p className="text-xs text-[#ef9c44] font-medium mt-0.5">
                  {activeApplicant.jobTitle} ·{' '}
                  <span className="text-white/70">{activeApplicant.brandName}</span>
                </p>
              </div>
            </div>

            <span
              className={`px-3 py-1 rounded-full text-[11px] font-semibold border ${
                STATUS_PILL_STYLE[activeApplicant.status] || STATUS_PILL_STYLE.Masuk
              }`}
            >
              {activeApplicant.status}
            </span>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl bg-white/[0.06] border border-white/12">
                <p className="text-[10px] uppercase tracking-wider text-white/50">Kualifikasi</p>
                <p className="text-xs sm:text-sm font-semibold text-white mt-1">
                  {activeApplicant.qualification}
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-white/[0.06] border border-white/12">
                <p className="text-[10px] uppercase tracking-wider text-white/50">Ekspektasi Gaji</p>
                <p className="text-xs sm:text-sm font-semibold text-[#9be276] mt-1">
                  {activeApplicant.expectedSalary}
                </p>
              </div>
            </div>

            <AiScreeningPanel {...screeningProps} isLight={isLight} />

            <div className="p-4 rounded-2xl bg-white/[0.06] border border-white/12 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#ef9c44]/20 border border-[#ef9c44]/35 flex items-center justify-center shrink-0">
                  <FiFileText size={16} className="text-[#ef9c44]" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wider text-white/50">Berkas CV</p>
                  <p className="text-xs font-semibold text-white truncate">
                    {activeApplicant.resumeFileName}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {cvHref && (
                  <a
                    href={cvHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-glass inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold text-white cursor-pointer"
                  >
                    <FiExternalLink size={12} className="text-[#ef9c44]" />
                    Buka Berkas CV
                  </a>
                )}
                <span className="inline-flex items-center gap-1 text-[11px] text-white/60">
                  <FiCalendar size={12} className="text-[#ef9c44]" />
                  Dikirim {activeApplicant.submittedAt}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/75">
                Perbarui Tahap Seleksi (Real-Time ke Pelamar)
                {isStatusSaving && (
                  <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-[#ffb673]">
                    <span className="w-3 h-3 rounded-full border-2 border-white/25 border-t-[#ef9c44] animate-spin" />
                    Menyimpan…
                  </span>
                )}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {HRD_DECISION_STATUSES.map((st) => {
                const active = activeApplicant.status === st;
                const isPending = !isDecisionLocked && pendingFinalStatus === st;
                return (
                  <button
                    key={st}
                    type="button"
                    disabled={isStatusSaving || isDecisionLocked}
                    onClick={() => onSelectStage(st)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-medium border transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                      active
                        ? 'bg-white text-[#12160e] border-white font-semibold shadow-sm'
                        : isPending
                          ? 'bg-[#ef9c44]/20 text-[#ffd49e] border-[#ef9c44]/60 font-semibold shadow-sm'
                          : 'bg-white/[0.05] text-white/70 border-white/12 hover:bg-white/[0.1] hover:text-white'
                    }`}
                  >
                    {active && <FiCheckCircle size={11} className="inline mr-1 -mt-0.5" />}
                    {st}
                  </button>
                );
              })}
            </div>

            {!isDecisionLocked && pendingFinalStatus && (
              <div className="rounded-2xl bg-[#ef9c44]/10 border border-[#ef9c44]/35 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="space-y-0.5">
                  <p className="text-[11px] font-semibold text-white">
                    Konfirmasi Keputusan Akhir: <span className="text-[#ffd49e]">{pendingFinalStatus}</span>
                  </p>
                  <p className="text-[10.5px] text-white/65 leading-snug">
                    Setelah diterapkan, keputusan <span className="font-medium text-white/85">{pendingFinalStatus}</span>{' '}
                    akan terkunci dan tidak dapat diubah lagi.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={isStatusSaving}
                    onClick={onCancelPendingStatus}
                    className="px-3 py-1.5 rounded-full text-[11px] font-medium bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-white/80 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    disabled={isStatusSaving}
                    onClick={onApplyFinalStatus}
                    className="btn-orange inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-semibold text-white cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    {isStatusSaving ? (
                      <span className="w-3 h-3 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                    ) : (
                      <FiCheck size={12} />
                    )}
                    {isStatusSaving ? 'Menerapkan…' : `Terapkan (${pendingFinalStatus})`}
                  </button>
                </div>
              </div>
            )}

            {isDecisionLocked && (
              <div className="rounded-2xl bg-white/[0.04] border border-white/12 px-3 py-2 flex items-center gap-2 text-[10.5px] text-white/70">
                <FiLock size={12} className="text-[#ef9c44] shrink-0" />
                <span>
                  Keputusan akhir (<span className="font-semibold text-white">{activeApplicant.status}</span>) sudah
                  diterapkan dan terkunci. Tahap seleksi tidak dapat diubah lagi.
                </span>
              </div>
            )}

            <p className="text-[10.5px] text-white/50">
              {isAiPresetStatus && (
                <>
                  Status <span className="text-white/75 font-medium">{activeApplicant.status}</span>{' '}
                  ditetapkan otomatis oleh screening AI saat lamaran dikirim. Pilih salah satu keputusan lanjutan
                  (Wawancara / Diterima / Ditolak).{' '}
                </>
              )}
              * Memilih status <span className="text-[#a7e883] font-medium">Diterima</span>{' '}
              menyimpan ke server & menambah kuota terisi pada posisi lowongan terkait.
            </p>
          </div>

          <form
            noValidate
            onSubmit={noteForm.handleSubmit(onSubmitNote)}
            className="pt-4 border-t border-white/10 space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/80">
                <FiMessageSquare size={12} className="text-[#ef9c44]" />
                Kirim Info / Pesan HRD ke Pelamar Ini
              </span>
              {isNoteSaving ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#ffb673]">
                  <span className="w-3 h-3 rounded-full border-2 border-white/25 border-t-[#ef9c44] animate-spin" />
                  Mengirim…
                </span>
              ) : (
                activeApplicant.hrdUpdatedAt && (
                  <span className="text-[10px] text-[#9be276]">
                    Terkirim {activeApplicant.hrdUpdatedAt}
                  </span>
                )
              )}
            </div>

            <p className="text-[10.5px] text-white/55">
              Pesan otomatis menyesuaikan status{' '}
              <span className="text-white/85 font-medium">{activeApplicant.status}</span>{' '}
              (tersinkron otomatis saat status diubah).
            </p>

            {activeApplicant.hrdNote && (
              <p className="text-[10.5px] text-white/60 bg-white/[0.04] border border-white/10 rounded-xl px-3 py-1.5 leading-snug">
                Pesan terakhir terkirim: <span className="text-[#ffd49e]">{activeApplicant.hrdNote}</span>
              </p>
            )}

            <div className="flex items-center gap-2">
              <input
                type="text"
                disabled={isNoteSaving}
                aria-invalid={Boolean(noteErrors.note)}
                {...noteForm.register('note', {
                  onChange: (e) => onSetNoteDraft(e.target.value),
                })}
                placeholder="Tulis info wawancara atau catatan hasil review untuk pelamar..."
                className="flex-1 px-3.5 py-2 rounded-full bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#ef9c44] disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={!noteDraft.trim() || isNoteSaving}
                className="btn-orange inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shrink-0"
              >
                {isNoteSaving ? (
                  <span className="w-3 h-3 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                ) : (
                  <FiSend size={12} />
                )}
                {isNoteSaving ? 'Mengirim…' : 'Kirim Info'}
              </button>
            </div>
            {noteErrors.note && (
              <p role="alert" className="text-[11px] text-rose-300 pl-2">
                {noteErrors.note.message}
              </p>
            )}
          </form>
        </>
      )}
    </motion.div>
  );
}

export default ApplicantDetailPanel;

