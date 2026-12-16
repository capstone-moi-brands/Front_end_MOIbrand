import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi, extractUser } from '../services/api';

// Sumber tunggal status autentikasi aplikasi. Sesi dikirim otomatis lewat
// HttpOnly cookie, jadi status awal dipulihkan dari GET /api/auth/user.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [sessionLoading, setSessionLoading] = useState(true);

  // Restore sesi login saat reload / membuka tab baru.
  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      try {
        const result = await authApi.me();
        if (active) setUser(extractUser(result));
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setSessionLoading(false);
      }
    };

    restoreSession();
    return () => {
      active = false;
    };
  }, []);

  // Hapus sesi di server (clear HttpOnly cookie) lalu bersihkan state lokal.
  const signOut = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Abaikan error jaringan — state lokal tetap dibersihkan.
    }
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, setUser, sessionLoading, signOut }),
    [user, sessionLoading, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth harus dipakai di dalam <AuthProvider>.');
  }
  return context;
}

export default AuthContext;
