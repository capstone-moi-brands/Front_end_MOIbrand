import { motion } from 'framer-motion';
import { FiCheckCircle, FiEye, FiRefreshCw, FiShield, FiSidebar, FiUser } from 'react-icons/fi';
import { getGlassCardStyle, getGlassEnterMotion } from './hrdTheme';
import { useTheme } from '../../context/ThemeContext';
import ThemeSwitch from '../ThemeSwitch';

function HRDSettingsTab({
  user,
  sidebarExpanded,
  onToggleSidebar,
  onResetVacancies,
  onOpenApplicantPortal,
  stats,
}) {
  const { isLight } = useTheme();
  const cardStyle = getGlassCardStyle(isLight);
  return (
    <div className="space-y-5">
      <motion.div {...getGlassEnterMotion(0)}>
        <h2 className="font-serif-display text-xl sm:text-2xl font-semibold text-white">
          Pengaturan &amp; Sinkronisasi Portal
        </h2>
        <p className="text-xs text-white/60 mt-0.5">
          Atur preferensi tampilan sidebar dashboard dan kelola sinkronisasi data ke Portal Pelamar.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <motion.div
          {...getGlassEnterMotion(1)}
          style={cardStyle}
          className="rounded-3xl border border-white/16 p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#6fb34c]/20 border border-[#6fb34c]/40 flex items-center justify-center">
              <FiUser size={18} className="text-[#9be276]" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-white">Akun Admin HRD Aktif</h3>
              <p className="text-xs text-white/60">{user?.email || 'hrd@hrdmoi.com'}</p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/[0.05] border border-white/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs text-white/85">
              <FiShield size={14} className="text-[#6fb34c]" />
              <span>Hak Akses Admin Rekrutmen</span>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#6fb34c]/20 border border-[#6fb34c]/35 text-[10.5px] font-semibold text-[#a7e883]">
              <FiCheckCircle size={11} /> Aktif
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/[0.05] border border-white/10 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-white">Mode Tampilan Sidebar</p>
              <p className="text-[11px] text-white/55">
                {sidebarExpanded
                  ? 'Mode Diperluas (ikon + label teks)'
                  : 'Mode Pill V57 (ikon kapsul mengambang + tooltip)'}
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleSidebar}
              className="btn-glass inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-white cursor-pointer"
            >
              <FiSidebar size={13} className="text-[#ef9c44]" />
              {sidebarExpanded ? 'Perkecil' : 'Perluas'}
            </button>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/[0.05] border border-white/10 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-white">Tema Tampilan Website</p>
              <p className="text-[11px] text-white/55">
                {isLight ? 'Light Mode (Cerah & Segar)' : 'Dark Mode (Gelap & Elegan)'}
              </p>
            </div>
            <ThemeSwitch size="md" />
          </div>
        </motion.div>

        <motion.div
          {...getGlassEnterMotion(2)}
          style={cardStyle}
          className="rounded-3xl border border-white/16 p-5 sm:p-6 space-y-4 flex flex-col justify-between"
        >
          <div className="space-y-2">
            <h3 className="text-sm sm:text-base font-semibold text-white">
              Sinkronisasi Portal Pelamar
            </h3>
            <p className="text-xs text-white/60 leading-relaxed">
              Setiap perubahan status buka/tutup, slot, atau prioritas tersimpan otomatis di browser
              dan langsung tampil di Portal Pelamar ({stats.openCount} posisi terbuka,{' '}
              {stats.totalSlots} slot aktif).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={onOpenApplicantPortal}
              className="btn-orange inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white cursor-pointer"
            >
              <FiEye size={13} />
              Preview Portal Pelamar
            </button>
            <button
              type="button"
              onClick={onResetVacancies}
              className="btn-glass inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium text-white cursor-pointer"
            >
              <FiRefreshCw size={13} />
              Reset 12 Posisi Default
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default HRDSettingsTab;
