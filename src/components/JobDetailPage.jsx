import { motion } from 'framer-motion';
import {
  FiArrowLeft,
  FiBookmark,
  FiBriefcase,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiInfo,
  FiMapPin,
  FiShield,
  FiUsers,
} from 'react-icons/fi';
import { PRIORITY_META, isVacancyPublished } from '../data/jobs';
import { useTheme } from '../context/ThemeContext';
import ThemeSwitch from './ThemeSwitch';

// Pastikan sebuah field selalu berupa array string agar daftar bisa dirender
// dengan aman, meski data dari cache/backend tersimpan sebagai teks multi-baris.
function asList(value) {
  if (Array.isArray(value)) {
    return value.filter((item) => item !== undefined && item !== null && item !== '');
  }
  if (typeof value === 'string' && value.trim()) {
    return value
      .split(/\r?\n/)
      .map((line) => line.replace(/^\s*(?:[-*\u2022]|\d+[.)])\s*/, '').trim())
      .filter(Boolean);
  }
  return [];
}

function JobDetailPage({
  job,
  alreadyApplied = false,
  isBookmarked = false,
  isHrd = false,
  onToggleBookmark,
  onBack,
  onStartApply,
}) {
  const { isLight } = useTheme();
  const priorityInfo = PRIORITY_META[job.priority] || PRIORITY_META.new;
  const isAvailable = isVacancyPublished(job);
  const isApplied = Boolean(alreadyApplied);
  const canApply = isAvailable && !isApplied && !isHrd;

  return (
    <div className="relative min-h-screen w-full bg-[#080b06] text-white overflow-x-hidden">
      {/* Ambient MOI Fresh Green & Espresso Brown Background */}
      <div
        className="fixed inset-0 pointer-events-none transition-all duration-500"
        style={{
          background: isLight
            ? 'radial-gradient(ellipse 65% 60% at 15% 88%, rgba(244, 114, 30, 0.2) 0%, transparent 62%), radial-gradient(ellipse 65% 58% at 85% 15%, rgba(77, 96, 128, 0.22) 0%, transparent 64%), radial-gradient(ellipse 40% 40% at 50% 45%, rgba(0, 174, 239, 0.07) 0%, transparent 70%), linear-gradient(145deg, #F5EDE4 0%, #E9D9CA 52%, #E2CFC0 100%)'
            : 'radial-gradient(ellipse 65% 60% at 15% 88%, rgba(102, 56, 18, 0.45) 0%, transparent 62%), radial-gradient(ellipse 65% 58% at 85% 15%, rgba(34, 64, 22, 0.48) 0%, transparent 64%), linear-gradient(145deg, #091007 0%, #12100b 52%, #070604 100%)',
        }}
      />

      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 bg-[#0b0e08]/85 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-[960px] mx-auto px-5 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="btn-glass inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium text-white cursor-pointer"
          >
            <FiArrowLeft size={14} />
            Kembali ke Portal
          </button>
          <ThemeSwitch size="sm" />
        </div>
      </header>

      {/* Job Detail Content */}
      <main className="relative z-10 max-w-[960px] mx-auto px-5 sm:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className={`rounded-3xl bg-white/[0.04] border border-white/15 backdrop-blur-xl p-6 sm:p-8 space-y-7 ${
            isLight ? 'shadow-[0_20px_50px_rgba(30,38,22,0.08)]' : 'shadow-[0_24px_60px_rgba(0,0,0,0.55)]'
          }`}
        >
          {/* Top Overview */}
          <div className="flex flex-col sm:flex-row sm:items-start gap-5">
            <div className="w-24 h-20 rounded-2xl bg-white/95 flex items-center justify-center p-3 shrink-0 shadow">
              <img
                src={job.logo}
                alt={job.name}
                className="max-h-14 max-w-[80px] w-auto object-contain"
              />
            </div>

            <div className="flex-1">
              <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold text-white leading-tight">
                {job.roleTitle}
              </h1>
              <p className="inline-flex items-center gap-1.5 text-sm font-medium text-white/85 mt-1">
                {job.company}
                <FiShield size={14} className="text-[#6fb34c]" />
              </p>

              <div className="mt-4 space-y-2 text-xs sm:text-[13px] text-white/75">
                <div className="flex flex-wrap items-center gap-2 pb-1">
                  <span
                    className={`inline-block px-3 py-0.5 rounded-full text-[11px] font-semibold border ${priorityInfo.pillClass}`}
                  >
                    {priorityInfo.label}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-medium bg-white/[0.08] border border-white/15 text-white/90">
                    <FiUsers size={12} className="text-[#6fb34c]" />
                    Terisi {job.filledSlot ?? job.totalSlot - job.remainingSlot}/{job.totalSlot} · Sisa {job.remainingSlot} slot
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-medium bg-white/[0.08] border border-white/15 text-white/90">
                    <FiCalendar size={12} className="text-[#ef9c44]" />
                    Tutup: {job.deadline}
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <FiMapPin size={15} className="text-[#ef9c44] shrink-0 mt-0.5" />
                  <span>{job.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <FiBriefcase size={15} className="text-[#ef9c44] shrink-0" />
                  <span>{job.department}</span>
                </div>
                <div className="flex items-center gap-2">
                  <FiClock size={15} className="text-[#ef9c44] shrink-0" />
                  <span>{job.workType}</span>
                </div>
              </div>

              <p className="text-[11.5px] text-white/50 mt-3">
                {job.postedAt} · <span className="text-white/70">{job.applicantNote}</span>
              </p>

              {/* Main Orange Liquid Glass CTA */}
              {!isAvailable && (
                <p className="mt-4 px-3.5 py-2 rounded-xl bg-rose-500/15 border border-rose-400/35 text-xs text-rose-200">
                  Lowongan ini saat ini ditutup atau kuotanya sudah terpenuhi oleh HRD.
                </p>
              )}
              {isHrd && (
                <p className="mt-4 px-3.5 py-2 rounded-xl bg-amber-500/15 border border-amber-400/35 text-xs text-amber-200">
                  Mode Preview HR — fitur melamar / lamaran cepat dinonaktifkan untuk akun dengan role HR.
                </p>
              )}
              {isApplied && (
                <p className="mt-4 px-3.5 py-2 rounded-xl bg-[#6fb34c]/15 border border-[#6fb34c]/35 text-xs text-[#a7e883]">
                  Kamu sudah melamar lowongan ini. Pantau status lamaran di panel &ldquo;Info HRD&rdquo;.
                </p>
              )}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={!canApply}
                  onClick={onStartApply}
                  title={isHrd ? 'Fitur lamar dinonaktifkan untuk role HR' : undefined}
                  className="btn-orange px-7 py-2.5 rounded-full text-sm font-semibold text-white cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  {isHrd
                    ? 'Lamaran Cepat (Khusus Pelamar)'
                    : isApplied
                      ? 'Sudah Dilamar'
                      : isAvailable
                        ? 'Lamaran Cepat'
                        : 'Lowongan Ditutup'}
                </button>
                <button
                  type="button"
                  aria-pressed={isBookmarked}
                  onClick={onToggleBookmark}
                  className="btn-glass inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium text-white cursor-pointer"
                >
                  <FiBookmark
                    size={15}
                    aria-hidden="true"
                    className={isBookmarked ? 'text-[#ef9c44]' : ''}
                    fill={isBookmarked ? 'currentColor' : 'none'}
                  />
                  {isBookmarked ? 'Tersimpan' : 'Simpan'}
                </button>
              </div>
            </div>
          </div>

          {/* Bagaimana Anda Cocok */}
          <div className="rounded-2xl bg-white/[0.035] border border-white/10 p-5">
            <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold text-white">
              Bagaimana Anda cocok
              <FiInfo size={14} className="text-white/50" />
            </h2>
            <p className="text-xs text-white/60 mt-1 mb-3">
              Keterampilan dan kredensial dari deskripsi pekerjaan
            </p>
            <div className="flex flex-wrap gap-2">
              {asList(job.skills).map((skill) => (
                <span
                  key={skill}
                  className="px-3 py-1 rounded-full text-xs font-medium bg-[#6fb34c]/15 text-[#a7e883] border border-[#6fb34c]/30"
                >
                  {skill} +
                </span>
              ))}
            </div>
          </div>

          {/* Job Description */}
          <div>
            <h2 className="text-base font-semibold text-white mb-3">Job Description</h2>
            <ul className="space-y-2 text-xs sm:text-sm text-white/80 leading-relaxed">
              {asList(job.jobDescription).map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <FiCheckCircle size={15} className="text-[#ef9c44] shrink-0 mt-0.5" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Specification */}
          <div>
            <h2 className="text-base font-semibold text-white mb-3">Specification</h2>
            <ul className="space-y-2 text-xs sm:text-sm text-white/80 leading-relaxed">
              {asList(job.specifications).map((spec) => (
                <li key={spec} className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#6fb34c] shrink-0 mt-2" />
                  <span>{spec}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Pertanyaan dari perusahaan */}
          <div className="pt-5 border-t border-white/10">
            <h2 className="text-base font-semibold text-white mb-1.5">
              Pertanyaan dari perusahaan
            </h2>
            <p className="text-xs text-white/60 mb-3">
              Lamaran kamu akan mencakup pertanyaan-pertanyaan berikut:
            </p>
            <ul className="space-y-1.5 text-xs sm:text-sm text-white/80 list-disc list-inside">
              {asList(job.questionsPreview).map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ul>
          </div>

          {/* Profil perusahaan */}
          <div className="pt-5 border-t border-white/10">
            <h2 className="text-base font-semibold text-white mb-2">Profil perusahaan</h2>
            <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-white">
              {job.company}
              <FiShield size={14} className="text-[#6fb34c]" />
            </p>
            <div className="mt-2 space-y-1.5 text-xs text-white/70">
              <p className="flex items-center gap-2">
                <FiBriefcase size={13} className="text-[#ef9c44]" />
                {job.companyIndustry}
              </p>
              <p className="flex items-center gap-2">
                <FiUsers size={13} className="text-[#ef9c44]" />
                {job.companySize}
              </p>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}

export default JobDetailPage;
