import { motion } from 'framer-motion';
import {
  FiBookmark,
  FiBriefcase,
  FiCalendar,
  FiCheckCircle,
  FiChevronLeft,
  FiChevronRight,
  FiMapPin,
  FiUsers,
} from 'react-icons/fi';
import { PRIORITY_META } from '../../data/jobs';

function getCircularOffset(index, activeIndex, total) {
  let diff = index - activeIndex;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

function JobsCoverflowCarousel({
  visibleJobs,
  openVacanciesCount,
  totalVacanciesCount,
  totalFilledSlots,
  totalRemainingSlots,
  closingCount,
  safeIndex,
  activeJob,
  appliedJobIds,
  bookmarkedJobIds,
  isLight,
  isHrd,
  onSelectIndex,
  onOpenJob,
  onPrev,
  onNext,
  onToggleBookmark,
}) {
  return (
    <section aria-label="Sorotan lowongan 3D" className="w-full flex flex-col items-center justify-center">
      <div className="text-center mb-3 space-y-2">
        <span className="block text-[11px] uppercase tracking-[0.22em] text-[#ef9c44] font-semibold">
          Portal Lowongan Kerja
        </span>

        <div className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-1.5 rounded-full bg-white/[0.06] border border-white/12 backdrop-blur-md text-[11px] text-white/80">
          <span>
            <strong className="text-white">{openVacanciesCount}</strong> dari {totalVacanciesCount} Posisi Dibuka
          </span>
          <span className="text-white/30">·</span>
          <span>
            <strong className="text-[#ffb673]">{totalFilledSlots}</strong> Sudah Terisi
          </span>
          <span className="text-white/30">·</span>
          <span>
            <strong className="text-[#9be276]">{totalRemainingSlots}</strong> Slot Tersisa
          </span>
          <span className="text-white/30">·</span>
          <span>
            <strong className="text-amber-200">{closingCount}</strong> Segera Tutup
          </span>
        </div>
      </div>

      <div
        className="relative w-full max-w-[920px] h-[365px] sm:h-[385px] flex items-center justify-center"
        style={{ perspective: '1200px' }}
      >
        {visibleJobs.length === 0 ? (
          <div className="px-6 py-8 rounded-3xl bg-white/[0.06] border border-white/15 backdrop-blur-xl text-center max-w-md">
            <p className="text-sm font-semibold text-white">
              {openVacanciesCount === 0
                ? 'Belum ada lowongan kerja'
                : 'Belum ada lowongan pada kategori ini'}
            </p>
            <p className="text-xs text-white/60 mt-1">
              {openVacanciesCount === 0
                ? 'Lowongan akan tampil di sini setelah HRD mempublikasikannya.'
                : 'Silakan pilih filter lain atau periksa kembali nanti.'}
            </p>
          </div>
        ) : (
          visibleJobs.map((job, idx) => {
            const offset = getCircularOffset(idx, safeIndex, visibleJobs.length);
            const isCenter = offset === 0;
            const isAdjacent = Math.abs(offset) === 1;
            const priorityInfo = PRIORITY_META[job.priority] || PRIORITY_META.new;
            const filledSlot = job.filledSlot ?? Math.max(0, job.totalSlot - job.remainingSlot);
            const filledPct = Math.round((filledSlot / Math.max(1, job.totalSlot)) * 100);
            const isApplied = appliedJobIds.has(String(job.id));
            const isBookmarked = bookmarkedJobIds.has(String(job.id));

            return (
              <motion.div
                key={job.id}
                onClick={() => (isCenter ? onOpenJob(job.id) : onSelectIndex(idx))}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.18}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -45) onNext();
                  else if (info.offset.x > 45) onPrev();
                }}
                animate={{
                  x: offset * 215,
                  scale: isCenter ? 1 : isAdjacent ? 0.84 : 0.7,
                  rotateY: offset * -16,
                  opacity: isCenter ? 1 : isAdjacent ? 0.72 : 0.32,
                }}
                transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  zIndex: isCenter ? 30 : isAdjacent ? 20 : 10,
                  transformStyle: 'preserve-3d',
                  borderColor: isCenter
                    ? job.borderGlow
                    : isLight ? 'rgba(77, 96, 128, 0.22)' : 'rgba(255, 255, 255, 0.16)',
                  background: isLight
                    ? isCenter
                      ? 'linear-gradient(145deg, rgba(253, 249, 244, 0.97) 0%, rgba(244, 232, 220, 0.95) 60%, rgba(253, 242, 230, 0.96) 100%)'
                      : 'linear-gradient(145deg, rgba(253, 249, 244, 0.86) 0%, rgba(233, 217, 202, 0.82) 100%)'
                    : isCenter
                      ? 'linear-gradient(145deg, rgba(255, 255, 255, 0.14) 0%, rgba(24, 22, 16, 0.78) 55%, rgba(255, 255, 255, 0.08) 100%)'
                      : 'linear-gradient(145deg, rgba(255, 255, 255, 0.07) 0%, rgba(16, 16, 12, 0.72) 100%)',
                  boxShadow: isLight
                    ? isCenter
                      ? `0 22px 52px rgba(77, 96, 128, 0.2), 0 0 28px ${job.accent}, inset 0 1.5px 1px rgba(255, 255, 255, 1)`
                      : '0 12px 30px rgba(77, 96, 128, 0.13)'
                    : isCenter
                      ? `0 24px 60px rgba(0, 0, 0, 0.72), 0 0 36px ${job.accent}, inset 0 1.5px 1px rgba(255, 255, 255, 0.35)`
                      : '0 14px 36px rgba(0, 0, 0, 0.55)',
                }}
                className="absolute w-[265px] sm:w-[305px] h-[355px] sm:h-[375px] rounded-3xl border backdrop-blur-xl p-4 flex flex-col justify-between cursor-pointer select-none will-change-transform"
              >
                <div className="relative h-[96px] rounded-2xl bg-white/[0.94] flex items-center justify-center p-3 shadow-inner overflow-hidden shrink-0">
                  <div
                    className="absolute inset-0 opacity-20 pointer-events-none"
                    style={{ background: `radial-gradient(circle at 50% 50%, ${job.accent}, transparent 70%)` }}
                  />
                  <button
                    type="button"
                    aria-pressed={isBookmarked}
                    aria-label={isBookmarked ? `Hapus bookmark ${job.roleTitle}` : `Simpan bookmark ${job.roleTitle}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleBookmark(job.id);
                    }}
                    className={`absolute top-2 right-2 z-20 w-8 h-8 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
                      isBookmarked
                        ? 'bg-[#e87d24] border-[#ffbe78] text-white shadow-sm'
                        : 'bg-black/10 hover:bg-black/20 border-black/10 text-[#223047]'
                    }`}
                  >
                    <FiBookmark size={14} aria-hidden="true" fill={isBookmarked ? 'currentColor' : 'none'} />
                  </button>
                  <img
                    src={job.logo}
                    alt={job.name}
                    draggable={false}
                    className="relative z-10 max-h-[58px] max-w-[150px] w-auto object-contain"
                  />
                </div>

                <div className="pt-2.5 flex-1 flex flex-col justify-between">
                  <div>
                    <h2 className="font-serif-display text-[15px] sm:text-base font-semibold text-white leading-snug line-clamp-2">
                      {job.roleTitle}
                    </h2>
                    <p className="text-[11px] font-medium text-white/75 mt-0.5">
                      {job.name} · {job.company}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className={`inline-block px-2.5 py-0.5 rounded-md text-[10px] font-semibold border ${priorityInfo.pillClass}`}>
                        {priorityInfo.label}
                      </span>
                      {isApplied && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-semibold border bg-[#6fb34c]/20 text-[#9be276] border-[#6fb34c]/35">
                          <FiCheckCircle size={10} />
                          Sudah Dilamar
                        </span>
                      )}
                    </div>

                    <div className="mt-2.5 space-y-1">
                      <div className="flex items-center justify-between text-[10.5px]">
                        <span className="inline-flex items-center gap-1 text-white/80 font-medium">
                          <FiUsers size={11} className="text-[#6fb34c]" />
                          Terisi <strong className="text-[#ffb673]">{filledSlot}/{job.totalSlot}</strong> · Sisa{' '}
                          <strong className="text-[#9be276]">{job.remainingSlot}</strong>
                        </span>
                        <span className="inline-flex items-center gap-1 text-white/60">
                          <FiCalendar size={10} className="text-[#ef9c44]" />
                          {job.deadline}
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#6fb34c] to-[#ef9c44]"
                          style={{ width: `${Math.max(8, filledPct)}%` }}
                        />
                      </div>
                    </div>

                    <div className="mt-2.5 space-y-1 text-[10.5px] text-white/70">
                      <div className="flex items-center gap-1.5">
                        <FiBriefcase size={11} className="text-[#ef9c44] shrink-0" />
                        <span>{job.workType}</span>
                      </div>
                      <div className="flex items-start gap-1.5">
                        <FiMapPin size={11} className="text-[#ef9c44] shrink-0 mt-0.5" />
                        <span className="leading-snug line-clamp-2">{job.address}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px]">
                    <span className="text-white/45">{job.postedAt}</span>
                    {isCenter && (
                      <span className={isApplied ? 'text-[#9be276] font-semibold' : 'text-[#ef9c44] font-semibold'}>
                        {isApplied ? 'Sudah dilamar ✓' : isHrd ? 'Lihat detail lowongan →' : 'Klik untuk melamar →'}
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {visibleJobs.length > 0 && activeJob && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onPrev}
              aria-label="Kartu sebelumnya"
              className="btn-glass w-11 h-11 rounded-full flex items-center justify-center text-white cursor-pointer"
            >
              <FiChevronLeft size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="Kartu berikutnya"
              className="btn-glass w-11 h-11 rounded-full flex items-center justify-center text-white cursor-pointer"
            >
              <FiChevronRight size={18} aria-hidden="true" />
            </button>
          </div>

          <div className="inline-flex items-center gap-4 px-5 py-2 rounded-full bg-white/[0.06] border border-white/15 backdrop-blur-xl shadow-lg">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-white/90 flex items-center justify-center p-1">
                <img
                  src={activeJob.logo}
                  alt={activeJob.name}
                  width={20}
                  height={20}
                  className="max-h-5 w-auto object-contain"
                />
              </div>
              <span className="text-xs font-semibold text-white max-w-[170px] truncate">
                {activeJob.roleTitle}
              </span>
            </div>

            <div className="h-4 w-[1px] bg-white/15" />

            <div className="flex items-center gap-1.5">
              {visibleJobs.map((b, idx) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => onSelectIndex(idx)}
                  aria-label={`Pilih ${b.roleTitle}`}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === safeIndex
                      ? isLight ? 'w-6 bg-[#F4721E]' : 'w-6 bg-[#ef9c44]'
                      : isLight ? 'w-2 bg-[#4D6080]/30 hover:bg-[#4D6080]/55' : 'w-2 bg-white/30 hover:bg-white/55'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default JobsCoverflowCarousel;

