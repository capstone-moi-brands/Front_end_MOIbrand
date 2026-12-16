import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthPage from '../components/AuthPage';
import { useAuth } from '../context/AuthContext';
import { isHrdUser } from '../data/jobs';

// Pembungkus halaman Login/Sign Up. Setelah autentikasi sukses, user diarahkan
// otomatis sesuai rolenya (HRD -> /hrd, pelamar -> /jobs).
function AuthPageRoute({ initialMode = 'signin' }) {
  const navigate = useNavigate();
  const { setUser } = useAuth();

  const handleBack = useCallback(() => navigate('/'), [navigate]);

  const handleAuthSuccess = useCallback(
    (userData) => {
      setUser(userData);
      navigate(isHrdUser(userData) ? '/hrd' : '/jobs', { replace: true });
    },
    [navigate, setUser]
  );

  return (
    <AuthPage
      initialMode={initialMode}
      onBack={handleBack}
      onAuthSuccess={handleAuthSuccess}
    />
  );
}

export default AuthPageRoute;
