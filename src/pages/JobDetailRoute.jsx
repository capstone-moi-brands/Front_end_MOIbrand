import { useNavigate, useParams } from 'react-router-dom';
import JobDetailPage from '../components/JobDetailPage';
import JobNotFound from './JobNotFound';
import { RouteLoading } from '../components/routes/ProtectedRoute';
import { useJobs } from '../context/JobsContext';

// Rute /jobs/:id — menampilkan detail satu lowongan berdasarkan :id.
function JobDetailRoute() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getJobById, isJobApplied, isJobBookmarked, toggleBookmark, loading } = useJobs();

  const job = getJobById(id);

  if (!job && loading) return <RouteLoading label="Memuat detail lowongan…" />;
  if (!job) return <JobNotFound />;

  return (
    <JobDetailPage
      job={job}
      alreadyApplied={isJobApplied(job.id)}
      isBookmarked={isJobBookmarked(job.id)}
      onToggleBookmark={() => toggleBookmark(job.id)}
      onBack={() => navigate('/jobs')}
      onStartApply={() => navigate(`/jobs/${job.id}/apply`)}
    />
  );
}

export default JobDetailRoute;
