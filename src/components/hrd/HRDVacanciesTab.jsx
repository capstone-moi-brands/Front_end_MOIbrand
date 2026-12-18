import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiAlertTriangle, FiBriefcase } from 'react-icons/fi';
import { isVacancyPublished, saveJobMeta } from '../../data/jobs';
import { getGlassCardStyle, getGlassEnterMotion } from './hrdTheme';
import { useTheme } from '../../context/ThemeContext';
import HRDVacanciesToolbar from './vacancies/HRDVacanciesToolbar';
import HRDVacancyCard from './vacancies/HRDVacancyCard';

function HRDVacanciesTab({
  vacancies,
  applications,
  stats,
  filteredVacancies,
  searchQuery,
  onSearchChange,
  vacancyFilter,
  onFilterChange,
  onToggleOpen,
  onAdjustTotalSlot,
  onAdjustFilledSlot,
  onPriorityChange,
  onDateRangeChange,
  onToggleAutoClose,
  onOpenCreateModal,
  onOpenEditModal,
  onDeleteVacancy,
  onResetVacancies,
  deleteError,
}) {
  const { isLight } = useTheme();
  const cardStyle = getGlassCardStyle(isLight);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const applicantCountByJob = applications.reduce((acc, app) => {
    acc[app.jobId] = (acc[app.jobId] || 0) + 1;
    return acc;
  }, {});

  const hiddenCount = vacancies.filter((v) => !isVacancyPublished(v)).length;
  const fullCount = vacancies.filter((v) => v.remainingSlot === 0).length;

  const handleConfirmDelete = async (jobId) => {
    setConfirmDeleteId(null);
    setDeletingId(jobId);
    try {
      await onDeleteVacancy(jobId);
    } finally {
      setDeletingId(null);
    }
  };

  const handleDecreaseTotal = (job) => {
    const nextTotal = Math.max(1, job.totalSlot - 1);
    saveJobMeta(job.id, { quota: nextTotal, filled: Math.min(job.filledSlot, nextTotal) });
    onAdjustTotalSlot(job.id, -1);
  };
  const handleIncreaseTotal = (job) => {
    const nextTotal = Math.max(1, job.totalSlot + 1);
    saveJobMeta(job.id, { quota: nextTotal, filled: Math.min(job.filledSlot, nextTotal) });
    onAdjustTotalSlot(job.id, 1);
  };
  const handleDecreaseFilled = (job) => {
    const nextFilled = Math.max(0, Math.min(job.totalSlot, job.filledSlot - 1));
    saveJobMeta(job.id, { filled: nextFilled });
    onAdjustFilledSlot(job.id, -1);
  };
  const handleIncreaseFilled = (job) => {
    const nextFilled = Math.max(0, Math.min(job.totalSlot, job.filledSlot + 1));
    saveJobMeta(job.id, { filled: nextFilled });
    onAdjustFilledSlot(job.id, 1);
  };

  return (
    <div className="space-y-5">
      <HRDVacanciesToolbar
        cardStyle={cardStyle}
        vacanciesCount={vacancies.length}
        stats={stats}
        hiddenCount={hiddenCount}
        fullCount={fullCount}
        searchQuery={searchQuery}
        vacancyFilter={vacancyFilter}
        onSearchChange={onSearchChange}
        onFilterChange={onFilterChange}
        onOpenCreateModal={onOpenCreateModal}
        onResetVacancies={onResetVacancies}
      />

      {deleteError && (
        <motion.div
          {...getGlassEnterMotion(1)}
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-rose-400/40 bg-rose-500/15 px-4 py-3 text-xs text-rose-100 backdrop-blur-xl"
        >
          <FiAlertTriangle size={15} className="mt-0.5 shrink-0 text-rose-300" />
          <span className="leading-snug">{deleteError}</span>
        </motion.div>
      )}

      {vacancies.length === 0 ? (
        <motion.div
          {...getGlassEnterMotion(1)}
          style={cardStyle}
          className="rounded-3xl border border-white/16 p-10 text-center flex flex-col items-center gap-3"
        >
          <div className="w-12 h-12 rounded-2xl bg-white/[0.06] border border-white/12 flex items-center justify-center">
            <FiBriefcase size={20} className="text-[#ef9c44]" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-white">Belum ada lowongan kerja</p>
            <p className="text-xs text-white/60">
              Tambahkan lowongan baru agar tampil di Kelola Lowongan dan Portal Pelamar.
            </p>
          </div>
        </motion.div>
      ) : filteredVacancies.length === 0 ? (
        <motion.div
          {...getGlassEnterMotion(1)}
          style={cardStyle}
          className="rounded-3xl border border-white/16 p-10 text-center text-xs text-white/60"
        >
          Tidak ada posisi yang sesuai dengan filter atau pencarian.
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {filteredVacancies.map((job, idx) => (
            <HRDVacancyCard
              key={job.id}
              job={job}
              idx={idx}
              cardStyle={cardStyle}
              applicantsHere={applicantCountByJob[job.id] || 0}
              confirmDeleteId={confirmDeleteId}
              deletingId={deletingId}
              onSetConfirmDeleteId={setConfirmDeleteId}
              onConfirmDelete={handleConfirmDelete}
              onOpenEditModal={onOpenEditModal}
              onToggleOpen={onToggleOpen}
              onDecreaseTotal={handleDecreaseTotal}
              onIncreaseTotal={handleIncreaseTotal}
              onDecreaseFilled={handleDecreaseFilled}
              onIncreaseFilled={handleIncreaseFilled}
              onPriorityChange={onPriorityChange}
              onDateRangeChange={onDateRangeChange}
              onToggleAutoClose={onToggleAutoClose}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default HRDVacanciesTab;
