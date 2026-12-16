import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import HRDDashboardPage from '../components/HRDDashboardPage';
import { useAuth } from '../context/AuthContext';

// Pembungkus Dashboard HRD yang menghubungkan aksi navigasi komponen ke React Router.
function HRDPage() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  const handleSignOut = useCallback(async () => {
    await signOut();
    navigate('/');
  }, [navigate, signOut]);

  return (
    <HRDDashboardPage
      user={user}
      onBackHome={() => navigate('/')}
      onOpenApplicantPortal={() => navigate('/jobs')}
      onSignOut={handleSignOut}
    />
  );
}

export default HRDPage;
