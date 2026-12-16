import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  applicationsApi,
  jobsApi,
  normalizeApplicationList,
  normalizeJobList,
} from '../services/api';
import { loadApplications, loadVacancies } from '../data/jobs';
import { useAuth } from './AuthContext';

// Menyediakan data lowongan + lamaran milik user yang login untuk seluruh
// rute di bawah /jobs (daftar, detail, dan form lamaran) agar tidak terjadi
// pengambilan data berulang maupun state yang berbeda antar halaman.
const JobsContext = createContext(null);

export function JobsProvider({ children }) {
  const { user } = useAuth();
  const [vacancies, setVacancies] = useState(() => loadVacancies());
  const [applications, setApplications] = useState(() => loadApplications());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Guard in-flight: mencegah request beruntun bila refresh dipanggil berkali-kali.
  const loadingRef = useRef(false);

  const isLoggedIn = Boolean(user);
  const userEmail = String(user?.email || '').trim().toLowerCase();

  const refresh = useCallback(async () => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    setError('');

    const [jobsResult, appsResult] = await Promise.allSettled([
      jobsApi.getAll(),
      // Lamaran milik akun hanya diambil bila sudah login (tamu = daftar kosong).
      isLoggedIn ? applicationsApi.getMy() : Promise.resolve(null),
    ]);

    if (jobsResult.status === 'fulfilled') {
      setVacancies(normalizeJobList(jobsResult.value));
    } else {
      setError(jobsResult.reason?.message || 'Gagal memuat lowongan dari server.');
      setVacancies(loadVacancies());
    }

    if (!isLoggedIn) {
      setApplications([]);
    } else if (appsResult.status === 'fulfilled') {
      setApplications(normalizeApplicationList(appsResult.value));
    } else {
      // Fallback lokal agar deteksi "sudah dilamar" tetap akurat saat API tak tersedia.
      setApplications(loadApplications());
    }

    setLoading(false);
    loadingRef.current = false;
  }, [isLoggedIn]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Lamaran milik akun ini. Endpoint GET /api/applications/my hanya mengembalikan
  // lamaran milik user yang login, jadi entri tanpa email tetap dihitung sebagai
  // milik user (mencegah lamaran gagal terdeteksi saat backend tidak menyertakan email).
  const myApplications = useMemo(
    () =>
      applications.filter((a) => {
        const email = String(a.applicantEmail || '').trim().toLowerCase();
        return email === '' || email === userEmail;
      }),
    [applications, userEmail]
  );

  // Set jobId yang sudah dilamar akun ini (hasil sinkronisasi GET /api/applications/my).
  // Backend dapat mengirim ID lowongan dalam beberapa bentuk field berbeda, jadi semua
  // kemungkinan dibaca sekaligus: jobId, job_id, job.id/job._id, maupun jobId bertipe objek.
  const appliedJobIds = useMemo(() => {
    const ids = new Set();
    const addId = (value) => {
      if (value === undefined || value === null || value === '') return;
      if (typeof value === 'object') {
        addId(value.id ?? value._id ?? value.jobId ?? value.job_id);
        return;
      }
      ids.add(String(value));
    };

    myApplications.forEach((app) => {
      addId(app.jobId);
      addId(app.job_id);
      if (app.job && typeof app.job === 'object') {
        addId(app.job.id);
        addId(app.job._id);
      }
      if (app.vacancy && typeof app.vacancy === 'object') {
        addId(app.vacancy.id);
        addId(app.vacancy._id);
      }
    });

    return ids;
  }, [myApplications]);

  const getJobById = useCallback(
    (id) => {
      const key = String(id ?? '');
      if (!key) return null;
      return vacancies.find((job) => String(job.id) === key) || null;
    },
    [vacancies]
  );

  const isJobApplied = useCallback(
    (id) => appliedJobIds.has(String(id ?? '')),
    [appliedJobIds]
  );

  const value = useMemo(
    () => ({
      vacancies,
      applications,
      myApplications,
      appliedJobIds,
      loading,
      error,
      refresh,
      getJobById,
      isJobApplied,
      userEmail,
    }),
    [
      vacancies,
      applications,
      myApplications,
      appliedJobIds,
      loading,
      error,
      refresh,
      getJobById,
      isJobApplied,
      userEmail,
    ]
  );

  return <JobsContext.Provider value={value}>{children}</JobsContext.Provider>;
}

export function useJobs() {
  const context = useContext(JobsContext);
  if (!context) {
    throw new Error('useJobs harus dipakai di dalam <JobsProvider>.');
  }
  return context;
}

export default JobsContext;
