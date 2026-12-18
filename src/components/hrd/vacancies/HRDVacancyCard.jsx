import { motion } from 'framer-motion';
import {
  FiAlertTriangle,
  FiEdit2,
  FiEyeOff,
  FiGlobe,
  FiMinus,
  FiPlus,
  FiTrash2,
  FiUsers,
} from 'react-icons/fi';
import {
  PRIORITY_META,
  formatIndoDate,
  getVacancyHiddenReason,
  isDeadlineExpired,
  isVacancyPublished,
} from '../../../data/jobs';
import { getGlassEnterMotion } from '../hrdTheme';

function HRDVacancyCard({
  job,
  idx,
  cardStyle,
  applicantsHere,
  confirmDeleteId,
  deletingId,
  onSetConfirmDeleteId,
  onConfirmDelete,
  onOpenEditModal,
  onToggleOpen,
  onDecreaseTotal,
  onIncreaseTotal,
  onDecreaseFilled,
  onIncreaseFilled,
  onPriorityChange,
  onDateRangeChange,
  onToggleAutoClose,
}) {
  const priorityInfo = PRIORITY_META[job.priority] || PRIORITY_META.new;
  const filledPct = Math.round((job.filledSlot / Math.max(1, job.totalSlot)) * 100);
  const isFull = job.remainingSlot === 0;
  const expired = isDeadlineExpired(job);
  const published = isVacancyPublished(job);
  const hiddenReason = getVacancyHiddenReason(job);

  return (
    <motion.div
      {...getGlassEnterMotion(idx + 1, 0.04)}
      whileHover={{ y: -4 }}
      style={{
        ...cardStyle,
        background: `radial-gradient(circle at 90% 10%, ${job.accent || 'rgba(111,179,76,0.16)'}, transparent 52%), ${cardStyle.background}`,
      }}
      className={`rounded-2xl border p-4 sm:p-5 transition-colors space-y-4 ${
        published ? 'border-white/20 hover:border-white/32' : 'border-white/10 opacity-85'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-xl bg-white/95 flex items-center justify-center p-2 shrink-0 shadow-sm">
            <img src={job.logo} alt={job.name} className="max-h-8 max-w-[38px] w-auto object-contain" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-semibold text-white truncate">{job.roleTitle}</h3>
            <p className="text-[11px] text-white/60 truncate">{job.name} · {job.department}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onOpenEditModal(job)}
            aria-label={`Edit ${job.roleTitle}`}
            title="Edit detail posisi"
            className="w-8 h-8 rounded-full bg-white/[0.08] hover:bg-white/[0.16] border border-white/15 flex items-center justify-center text-white/80 cursor-pointer"
          >
            <FiEdit2 size={13} />
          </button>

          {confirmDeleteId === job.id ? (
            <button
              type="button"
              disabled={deletingId === job.id}
              onClick={() => onConfirmDelete(job.id)}
              className="px-2.5 py-1 rounded-full bg-rose-500/25 border border-rose-400/50 text-[10.5px] font-semibold text-rose-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {deletingId === job.id ? 'Menghapus…' : 'Hapus?'}
            </button>
          ) : (
            <button
              type="button"
              disabled={deletingId === job.id}
              onClick={() => onSetConfirmDeleteId(job.id)}
              aria-label={`Hapus ${job.roleTitle}`}
              title="Hapus posisi"
              className="w-8 h-8 rounded-full bg-white/[0.08] hover:bg-rose-500/20 border border-white/15 hover:border-rose-400/40 flex items-center justify-center text-white/75 hover:text-rose-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {deletingId === job.id ? (
                <span className="w-3.5 h-3.5 rounded-full border-2 border-white/25 border-t-rose-200 animate-spin" />
              ) : (
                <FiTrash2 size={13} />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => onToggleOpen(job.id)}
            className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition-all cursor-pointer ${
              job.isOpen
                ? 'bg-[#6fb34c]/25 text-[#a7e883] border-[#6fb34c]/45'
                : 'bg-white/[0.07] text-white/60 border-white/15'
            }`}
          >
            {job.isOpen ? '● Dibuka' : '○ Ditutup'}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        {published ? (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#6fb34c]/18 border border-[#6fb34c]/40 text-[10.5px] font-medium text-[#b8f297]">
            <FiGlobe size={11} />
            Tayang real-time di Portal Pelamar
          </span>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/35 text-[10.5px] font-medium text-amber-200">
              <FiEyeOff size={11} />
              Tidak tampil di Portal: {hiddenReason}
            </span>
            <button
              type="button"
              onClick={() => onToggleOpen(job.id)}
              className="px-2.5 py-0.5 rounded-full bg-white/[0.1] hover:bg-white/[0.18] border border-white/20 text-[10.5px] font-semibold text-white cursor-pointer"
            >
              Tayangkan Sekarang
            </button>
          </div>
        )}
      </div>

      <div className="p-3 rounded-2xl bg-white/[0.05] border border-white/10 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span className="font-semibold text-white">
            Terisi <span className="text-[#ef9c44]">{job.filledSlot} / {job.totalSlot}</span> lowongan ({filledPct}%)
          </span>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 text-white/65">
              <FiUsers size={11} className="text-sky-300" />
              {applicantsHere} pelamar
            </span>
            <span className={`font-semibold ${isFull ? 'text-[#a7e883]' : 'text-[#9be276]'}`}>
              {isFull ? 'Penuh 100%' : `Sisa ${job.remainingSlot} slot`}
            </span>
          </div>
        </div>
        <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isFull ? 'bg-[#6fb34c]' : 'bg-gradient-to-r from-[#6fb34c] to-[#ef9c44]'
            }`}
            style={{ width: `${Math.max(4, filledPct)}%` }}
          />
        </div>
        {(expired || isFull) && (
          <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[10.5px]">
            {expired && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/20 border border-rose-400/35 text-rose-200">
                <FiAlertTriangle size={10} />
                {job.autoCloseByDeadline ? 'Lewat tenggat · Ditutup otomatis' : 'Melewati tenggat tanggal'}
              </span>
            )}
            {isFull && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#6fb34c]/20 border border-[#6fb34c]/35 text-[#a7e883]">
                Kuota sudah terpenuhi
              </span>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
        <div>
          <label className="block text-[10px] uppercase tracking-wider text-white/50 mb-1">Dibuka (Kuota)</label>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onDecreaseTotal(job)}
              className="w-8 h-8 rounded-lg bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 flex items-center justify-center text-white cursor-pointer"
              aria-label="Kurangi kuota dibuka"
            >
              <FiMinus size={13} />
            </button>
            <span className="flex-1 text-center text-xs font-semibold text-white">{job.totalSlot} pos</span>
            <button
              type="button"
              onClick={() => onIncreaseTotal(job)}
              className="w-8 h-8 rounded-lg bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 flex items-center justify-center text-white cursor-pointer"
              aria-label="Tambah kuota dibuka"
            >
              <FiPlus size={13} />
            </button>
          </div>
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-wider text-white/50 mb-1">Sudah Terisi</label>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onDecreaseFilled(job)}
              className="w-8 h-8 rounded-lg bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 flex items-center justify-center text-white cursor-pointer"
              aria-label="Kurangi jumlah terisi"
            >
              <FiMinus size={13} />
            </button>
            <span className="flex-1 text-center text-xs font-semibold text-[#ffb673]">{job.filledSlot} terisi</span>
            <button
              type="button"
              onClick={() => onIncreaseFilled(job)}
              className="w-8 h-8 rounded-lg bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 flex items-center justify-center text-white cursor-pointer"
              aria-label="Tambah jumlah terisi"
            >
              <FiPlus size={13} />
            </button>
          </div>
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-wider text-white/50 mb-1">Prioritas / Label Portal</label>
          <select
            value={job.priority}
            onChange={(e) => onPriorityChange(job.id, e.target.value)}
            className="w-full px-2.5 py-1.5 h-8 rounded-lg bg-[#11150d] border border-white/15 text-xs text-white focus:outline-none focus:border-[#ef9c44]"
          >
            <option value="urgent">🔥 Sangat Dibutuhkan</option>
            <option value="closing">⏳ Segera Tutup</option>
            <option value="new">✨ Baru Dibuka</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/10">
        <div>
          <label className="block text-[10px] uppercase tracking-wider text-white/50 mb-1">Tanggal Mulai Buka</label>
          <input
            type="date"
            value={job.openDateISO || ''}
            onChange={(e) => onDateRangeChange(job.id, 'openDateISO', e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white [color-scheme:dark] focus:outline-none focus:border-[#ef9c44]"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-[10px] uppercase tracking-wider text-white/50">Tanggal Tutup</label>
            {job.deadlineISO && (
              <span className="text-[10px] text-[#ef9c44] font-medium">{formatIndoDate(job.deadlineISO)}</span>
            )}
          </div>
          <input
            type="date"
            value={job.deadlineISO || ''}
            onChange={(e) => onDateRangeChange(job.id, 'deadlineISO', e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white [color-scheme:dark] focus:outline-none focus:border-[#ef9c44]"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-white/55 pt-1">
        <div className="flex items-center gap-2">
          <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-medium border ${priorityInfo.pillClass}`}>
            {priorityInfo.label}
          </span>
          <label className="inline-flex items-center gap-1.5 cursor-pointer text-white/70 hover:text-white">
            <input
              type="checkbox"
              checked={job.autoCloseByDeadline !== false}
              onChange={() => onToggleAutoClose(job.id)}
              className="accent-[#ef9c44] w-3.5 h-3.5"
            />
            Auto tutup lewat tenggat
          </label>
        </div>
        <span className="truncate max-w-[230px]">{job.address}</span>
      </div>
    </motion.div>
  );
}

export default HRDVacancyCard;

