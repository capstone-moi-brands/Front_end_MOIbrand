import { Link } from 'react-router-dom';
import { FiArrowLeft, FiSearch } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';

// Empty state ketika lowongan dengan :id tidak ditemukan (mis. data sudah dihapus).
function JobNotFound() {
  const { isLight } = useTheme();
  return (
    <div className="relative min-h-screen w-full bg-[#080b06] text-white flex items-center justify-center p-6">
      <div
        className="fixed inset-0 pointer-events-none transition-all duration-500"
        style={{
          background: isLight
            ? 'radial-gradient(ellipse 65% 60% at 15% 88%, rgba(244, 114, 30, 0.2) 0%, transparent 62%), radial-gradient(ellipse 65% 58% at 85% 15%, rgba(77, 96, 128, 0.22) 0%, transparent 64%), linear-gradient(145deg, #F5EDE4 0%, #E9D9CA 52%, #E2CFC0 100%)'
            : 'radial-gradient(ellipse 65% 60% at 15% 88%, rgba(102, 56, 18, 0.45) 0%, transparent 62%), radial-gradient(ellipse 65% 58% at 85% 15%, rgba(34, 64, 22, 0.48) 0%, transparent 64%), linear-gradient(145deg, #091007 0%, #12100b 52%, #070604 100%)',
        }}
      />
      <div className="relative z-10 max-w-md w-full rounded-3xl bg-white/[0.04] border border-white/15 backdrop-blur-xl p-8 text-center shadow-2xl space-y-4">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#e87d24]/20 border border-[#e87d24]/40 flex items-center justify-center">
          <FiSearch size={24} className="text-[#ffb673]" />
        </div>
        <h1 className="font-serif-display text-2xl font-semibold text-white">
          Lowongan Tidak Ditemukan
        </h1>
        <p className="text-sm text-white/70 leading-relaxed">
          Lowongan yang kamu cari mungkin sudah ditutup atau dihapus oleh HRD. Silakan kembali ke
          portal lowongan untuk melihat posisi lain yang masih tersedia.
        </p>
        <Link
          to="/jobs"
          className="btn-orange inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold text-white cursor-pointer"
        >
          <FiArrowLeft size={15} />
          Kembali ke Portal Lowongan
        </Link>
      </div>
    </div>
  );
}

export default JobNotFound;
