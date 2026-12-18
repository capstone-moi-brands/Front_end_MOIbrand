import { useNavigate, useParams } from 'react-router-dom';
import JobDetailPage from '../components/JobDetailPage';
import JobNotFound from './JobNotFound';
import { RouteLoading } from '../components/routes/ProtectedRoute';
import { useAuth } from '../context/AuthContext';
import { useJobs } from '../context/JobsContext';
import { isHrdUser } from '../data/jobs';

// Rute /jobs/:id — menampilkan detail satu lowongan berdasarkan :id.
function JobDetailRoute() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { getJobById, isJobApplied, isJobBookmarked, toggleBookmark, loading } = useJobs();
  const isHrd = isHrdUser(user);

  const job = getJobById(id);

  if (!job && loading) return <RouteLoading label="Memuat detail lowongan…" />;
  if (!job) return <JobNotFound />;

  return (
    <JobDetailPage
      job={job}
      alreadyApplied={isJobApplied(job.id)}
      isBookmarked={isJobBookmarked(job.id)}
      isHrd={isHrd}
      onToggleBookmark={() => toggleBookmark(job.id)}
      onBack={() => navigate('/jobs')}
      onStartApply={() => {
        if (isHrd) return;
        navigate(`/jobs/${job.id}/apply`);
      }}
    />
  );
}

export default JobDetailRoute;
