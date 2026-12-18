import { motion } from 'framer-motion';
import { FiPlusCircle, FiRefreshCw, FiSearch } from 'react-icons/fi';
import { getGlassEnterMotion } from '../hrdTheme';

function HRDVacanciesToolbar({
  cardStyle,
  vacanciesCount,
  stats,
  hiddenCount,
  fullCount,
  searchQuery,
  vacancyFilter,
  onSearchChange,
  onFilterChange,
  onOpenCreateModal,
  onResetVacancies,
}) {
  return (
    <motion.div
      {...getGlassEnterMotion(0)}
      style={cardStyle}
      className="rounded-3xl border border-white/16 p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-display text-xl sm:text-2xl font-semibold text-white">
            Kelola Lowongan Kerja
          </h2>
          <p className="text-xs text-white/60 mt-0.5">
            Setiap perubahan kuota, jadwal tutup, atau prioritas langsung tersinkron real-time ke Portal Lowongan Kerja.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-60">
            <FiSearch
              size={14}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/45 pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari posisi atau divisi..."
              className="w-full pl-9 pr-3.5 py-2 rounded-full bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#ef9c44]"
            />
          </div>

          <button
            type="button"
            onClick={onOpenCreateModal}
            className="btn-orange inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white cursor-pointer"
          >
            <FiPlusCircle size={13} />
            Tambah Lowongan
          </button>

          <button
            type="button"
            onClick={onResetVacancies}
            className="btn-glass inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs text-white/85 cursor-pointer"
            title="Kembalikan pengaturan default 12 posisi"
          >
            <FiRefreshCw size={12} />
            Reset
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-white/10">
        {[
          { id: 'all', label: `Semua (${vacanciesCount})` },
          { id: 'open', label: `Tayang di Portal (${stats.openCount})` },
          { id: 'closing', label: `⏳ Segera Tutup (${stats.closingCount})` },
          { id: 'urgent', label: `🔥 Sangat Dibutuhkan (${stats.urgentCount})` },
          { id: 'closed', label: `Tersembunyi (${hiddenCount})` },
          { id: 'full', label: `Terisi Penuh (${fullCount})` },
        ].map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => onFilterChange(f.id)}
            className={`px-3.5 py-1.5 rounded-full text-[11px] font-medium border transition-all cursor-pointer ${
              vacancyFilter === f.id
                ? 'bg-[#e87d24] text-white border-[#ffbe78]/60 shadow-[0_4px_14px_rgba(232,125,36,0.3)]'
                : 'bg-white/[0.05] text-white/70 border-white/12 hover:text-white'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
    </motion.div>
  );
}

export default HRDVacanciesToolbar;

