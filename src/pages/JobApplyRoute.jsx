import { Navigate, useNavigate, useParams } from 'react-router-dom';
import JobApplyPage from '../components/JobApplyPage';
import JobNotFound from './JobNotFound';
import { RouteLoading } from '../components/routes/ProtectedRoute';
import { useAuth } from '../context/AuthContext';
import { useJobs } from '../context/JobsContext';
import { isHrdUser } from '../data/jobs';

// Rute /jobs/:id/apply — form pengajuan lamaran (dilindungi AuthRoute).
function JobApplyRoute() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const { getJobById, isJobApplied, loading, refresh } = useJobs();
  const isHrd = isHrdUser(user);

  const job = getJobById(id);

  if (isHrd) {
    return <Navigate to={job ? `/jobs/${job.id}` : '/jobs'} replace />;
  }

  if (!job && loading) return <RouteLoading label="Memuat form lamaran…" />;
  if (!job) return <JobNotFound />;

  const applyKey = `${user?.id ?? user?._id ?? user?.email ?? 'guest'}-${job.id}`;

  return (
    <JobApplyPage
      key={applyKey}
      job={job}
      user={user}
      alreadyApplied={isJobApplied(job.id)}
      onProfileUpdated={setUser}
      onBackToDetail={() => navigate(`/jobs/${job.id}`)}
      onFinishDone={() => {
        // Segarkan data lamaran agar badge "Sudah Dilamar" langsung akurat.
        refresh();
        navigate('/jobs');
      }}
    />
  );
}

export default JobApplyRoute;
