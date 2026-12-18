import { motion } from 'framer-motion';
import { FiBriefcase, FiCheckCircle, FiMail, FiMapPin, FiPhone, FiSend } from 'react-icons/fi';
import { STATUS_DOT_STYLE, STATUS_PILL_STYLE, getGlassEnterMotion } from '../hrdTheme';
import { ApplicantAvatar } from './ApplicantWidgets';

const EMAIL_STATUS_HINT = {
  Wawancara: 'Mengirim undangan tahap Wawancara ke pelamar.',
  Diterima: 'Mengirim ucapan selamat diterima & informasi langkah selanjutnya.',
  Ditolak: 'Mengirim pemberitahuan hasil seleksi secara sopan & profesional.',
};

function ApplicantProfileSidebar({
  cardStyle,
  activeApplicant,
  activeAvatarHref,
  initials,
  matchedJob,
  isEmailSupportedStatus,
  canSendEmail,
  isEmailSending,
  activeEmailSent,
  activeEmailError,
  onSendEmail,
  onJumpToVacancy,
}) {
  return (
    <motion.div
      {...getGlassEnterMotion(3)}
      style={cardStyle}
      className="lg:col-span-12 xl:col-span-3 rounded-3xl border border-white/16 p-5 flex flex-col justify-between gap-5"
    >
      {!activeApplicant ? (
        <div className="text-xs text-white/50 text-center py-8">Profil Kandidat</div>
      ) : (
        <>
          <div className="space-y-4">
            <div className="text-center space-y-2.5">
              <p className="text-[11px] uppercase tracking-widest text-white/45 font-semibold">
                Profil Kandidat
              </p>
              <div className="mx-auto w-20 h-20 rounded-full bg-gradient-to-br from-[#6fb34c] to-[#e88a2e] p-[2.5px] shadow-[0_0_24px_rgba(239,156,68,0.28)]">
                <div className="w-full h-full rounded-full bg-[#151810] flex items-center justify-center text-xl font-bold text-white overflow-hidden">
                  <ApplicantAvatar
                    src={activeAvatarHref}
                    alt={activeApplicant.applicantName || 'Foto Profil Kandidat'}
                    fallback={initials}
                  />
                </div>
              </div>
              <div className="space-y-0.5">
                <h4 className="text-sm sm:text-[15px] font-semibold text-white leading-snug">
                  {activeApplicant.applicantName}
                </h4>
                {activeApplicant.brandName && (
                  <p className="text-[11px] text-white/60">{activeApplicant.brandName}</p>
                )}
              </div>
            </div>

            <div className="rounded-2xl bg-white/[0.05] border border-white/12 p-3.5 space-y-2.5 text-xs">
              <div className="flex items-center gap-2.5 text-white/85 min-w-0">
                <span className="w-7 h-7 rounded-lg bg-[#ef9c44]/15 border border-[#ef9c44]/30 flex items-center justify-center shrink-0">
                  <FiMail size={13} className="text-[#ef9c44]" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] uppercase tracking-wider text-white/45">Email</p>
                  <p
                    title={activeApplicant.applicantEmail || ''}
                    className={`text-xs font-medium truncate ${
                      activeApplicant.applicantEmail ? 'text-white/90' : 'text-white/45 italic'
                    }`}
                  >
                    {activeApplicant.applicantEmail || 'Email belum tersedia'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 text-white/85 min-w-0">
                <span className="w-7 h-7 rounded-lg bg-[#6fb34c]/15 border border-[#6fb34c]/30 flex items-center justify-center shrink-0">
                  <FiPhone size={13} className="text-[#6fb34c]" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] uppercase tracking-wider text-white/45">Nomor HP</p>
                  <p
                    className={`text-xs font-medium truncate ${
                      activeApplicant.applicantPhone ? 'text-white/90' : 'text-white/45 italic'
                    }`}
                  >
                    {activeApplicant.applicantPhone || 'Belum dicantumkan'}
                  </p>
                </div>
              </div>

              {activeApplicant.applicantLocation && (
                <div className="flex items-center gap-2.5 text-white/85 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-sky-500/15 border border-sky-400/30 flex items-center justify-center shrink-0">
                    <FiMapPin size={13} className="text-sky-300" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] uppercase tracking-wider text-white/45">Domisili</p>
                    <p className="text-xs font-medium text-white/90 truncate">
                      {activeApplicant.applicantLocation}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-white/[0.05] border border-white/12 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/85">
                  <FiMail size={12} className="text-[#ef9c44]" />
                  Kirim Email Status
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                    STATUS_PILL_STYLE[activeApplicant.status] ||
                    'bg-white/10 text-white/75 border-white/20'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      STATUS_DOT_STYLE[activeApplicant.status] || 'bg-white/60'
                    }`}
                  />
                  {activeApplicant.status}
                </span>
              </div>

              <p className="text-[11px] text-white/65 leading-relaxed">
                {!activeApplicant.applicantEmail
                  ? 'Alamat email pelamar belum tersedia untuk dikirim.'
                  : isEmailSupportedStatus
                    ? EMAIL_STATUS_HINT[activeApplicant.status]
                    : 'Pilih status Wawancara, Diterima, atau Ditolak terlebih dahulu agar dapat mengirim email.'}
              </p>

              <button
                type="button"
                onClick={onSendEmail}
                disabled={!canSendEmail}
                className="btn-orange w-full py-2.5 px-3 rounded-full text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                {isEmailSending ? (
                  <span className="w-3.5 h-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                ) : (
                  <FiSend size={12} />
                )}
                {isEmailSending
                  ? 'Mengirim Email…'
                  : isEmailSupportedStatus
                    ? `Kirim Email (${activeApplicant.status})`
                    : 'Kirim Email'}
              </button>

              {activeEmailSent && !activeEmailError && (
                <p className="text-[10.5px] text-[#9be276] inline-flex items-center gap-1.5 leading-snug">
                  <FiCheckCircle size={11} className="shrink-0" />
                  <span>
                    Email {activeEmailSent.status} terkirim
                    {activeEmailSent.to ? ` ke ${activeEmailSent.to}` : ''}
                    {activeEmailSent.isTestingRedirect ? ' (mode testing)' : ''} pukul{' '}
                    {activeEmailSent.time}
                  </span>
                </p>
              )}

              {activeEmailError && (
                <p
                  role="alert"
                  className="text-[10.5px] text-rose-200 bg-rose-500/15 border border-rose-400/30 rounded-xl px-2.5 py-1.5 leading-snug"
                >
                  {activeEmailError}
                </p>
              )}
            </div>
          </div>

          {matchedJob && (
            <div className="p-3.5 rounded-2xl bg-white/[0.06] border border-white/12 space-y-2.5 mt-auto">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white/95 flex items-center justify-center p-1.5 shrink-0">
                  <img
                    src={matchedJob.logo}
                    alt={matchedJob.name}
                    className="max-h-6 w-auto object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">{matchedJob.roleTitle}</p>
                  <p className="text-[10px] text-white/65 truncate">
                    Terisi {matchedJob.filledSlot}/{matchedJob.totalSlot} · Sisa{' '}
                    {matchedJob.remainingSlot} slot
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onJumpToVacancy(matchedJob.roleTitle)}
                className="btn-glass w-full py-2 rounded-full text-[11px] font-semibold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FiBriefcase size={12} className="text-[#ef9c44]" />
                Atur Posisi Ini
              </button>
            </div>
          )}
        </>
      )}
    </motion.div>
  );
}

export default ApplicantProfileSidebar;

