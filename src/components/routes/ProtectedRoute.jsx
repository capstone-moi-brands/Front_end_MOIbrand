import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { isHrdUser } from '../../data/jobs';

// Indikator loading saat status autentikasi awal (/api/auth/user) masih dicek,
// agar tidak terjadi kedipan redirect sebelum sesi terbaca.
export function RouteLoading({ label = 'Memuat sesi login…' }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#080b06] text-white">
      <div className="flex flex-col items-center gap-3">
        <span className="w-8 h-8 rounded-full border-2 border-white/20 border-t-[#ef9c44] animate-spin" />
        <p className="text-xs text-white/70">{label}</p>
      </div>
    </div>
  );
}

// Halaman tamu (login/sign up): user yang SUDAH login diarahkan otomatis
// sesuai rolenya (HRD ke /hrd, pelamar ke /jobs) agar tidak bisa membuka
// kembali /login atau /auth.
export function GuestRoute({ children }) {
  const { user, sessionLoading } = useAuth();

  if (sessionLoading) return <RouteLoading />;
  if (user) return <Navigate to={isHrdUser(user) ? '/hrd' : '/jobs'} replace />;

  return children;
}

// Halaman yang butuh login (mis. form lamaran /jobs/:id/apply).
// Tamu diarahkan ke /login, dan halaman asal disimpan untuk kembali setelah login.
export function AuthRoute({ children }) {
  const { user, sessionLoading } = useAuth();
  const location = useLocation();

  if (sessionLoading) return <RouteLoading />;
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}

// Halaman khusus HRD (role-based access). Tamu -> /login, pelamar biasa -> /jobs.
export function HRDRoute({ children }) {
  const { user, sessionLoading } = useAuth();

  if (sessionLoading) return <RouteLoading />;
  if (!user) return <Navigate to="/login" replace />;
  if (!isHrdUser(user)) return <Navigate to="/jobs" replace />;

  return children;
}
