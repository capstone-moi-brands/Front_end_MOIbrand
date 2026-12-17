import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FiAlertCircle,
  FiArrowLeft,
  FiBell,
  FiCheckCircle,
  FiEye,
  FiLogOut,
  FiShield,
  FiSidebar,
  FiUser,
} from 'react-icons/fi';
import {
  clearJobMeta,
  getDefaultVacancies,
  isDeadlineExpired,
  isScheduledBeforeOpen,
  isVacancyPublished,
  jobMetaFromVacancy,
  loadApplications,
  loadVacancies,
  pushHrdNotification,
  saveApplications,
  saveJobMeta,
  saveVacancies,
  subscribeRecruitmentSync,
  syncVacancyFields,
} from '../data/jobs';
import {
  applicationsApi,
  extractRescreenScreeningResult,
  jobsApi,
  normalizeApplicationList,
  normalizeJob,
  normalizeJobList,
  rescreenApplication,
} from '../services/api';
import HRDSidebar from './hrd/HRDSidebar';
import HRDOverviewTab from './hrd/HRDOverviewTab';
import HRDVacanciesTab from './hrd/HRDVacanciesTab';
import HRDVacancyModal from './hrd/HRDVacancyModal';
import HRDApplicantsTab from './hrd/HRDApplicantsTab';
import HRDDivisionsTab from './hrd/HRDDivisionsTab';
import HRDSettingsTab from './hrd/HRDSettingsTab';
import { getGlassCapsuleStyle, TAB_STAGE_TRANSITION, V57_EASE } from './hrd/hrdTheme';
import { useTheme } from '../context/ThemeContext';
import ThemeSwitch from './ThemeSwitch';
import MoiBrandMark from './MoiBrandMark';

const TOP_PILLS = [
  { id: 'overview', label: 'Ringkasan' },
  { id: 'vacancies', label: 'Lowongan' },
  { id: 'applicants', label: 'Pelamar' },
  { id: 'divisions', label: 'Divisi' },
  { id: 'settings', label: 'Setelan' },
];

// Payload lengkap untuk POST/PUT /api/jobs — memuat seluruh field lowongan
// termasuk kolom database (department, quota, filledQuota, openDate, closeDate,
// priority, jobType, location, isOpen) agar data tersimpan utuh di backend dan
// tidak kembali kosong saat dimuat ulang lewat GET /api/jobs.
function buildJobPayload(job) {
  return {
    title: job.roleTitle,
    brand: job.name,
    department: job.department,
    quota: job.totalSlot,
    filledQuota: job.filledSlot,
    openDate: job.openDateISO,
    closeDate: job.deadlineISO,
    priority: job.priority,
    jobType: job.workType,
    location: job.address,
    isOpen: job.isOpen,
    description: job.jobDescription,
    requirements: job.specifications,
    status: job.isOpen ? 'open' : 'closed',
  };
}

function HRDDashboardPage({ user, onBackHome, onOpenApplicantPortal, onSignOut }) {
  const { isLight } = useTheme();
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [vacancies, setVacancies] = useState(() => loadVacancies());
  const [applications, setApplications] = useState(() => loadApplications());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [vacancyFilter, setVacancyFilter] = useState('all'); // 'all' | 'open' | 'closing' | 'urgent' | 'closed' | 'full'
  const [screeningFilter, setScreeningFilter] = useState('all'); // 'all' | 'agree' | 'opt_out'
  const [selectedApplicantId, setSelectedApplicantId] = useState(
    () => loadApplications()[0]?.id || null
  );
  const [modalState, setModalState] = useState({ open: false, job: null });
  const [savedNotice, setSavedNotice] = useState('');
  const [deleteError, setDeleteError] = useState('');
  // Error aksi (gagal simpan status / pesan HRD ke backend) ditampilkan sebagai
  // toast terpisah agar tidak menutupi indikator error muat data.
  const [actionError, setActionError] = useState('');
  // Id lamaran yang sedang menyimpan perubahan status / pesan HRD ke backend
  // (dipakai untuk menonaktifkan tombol & menampilkan spinner).
  const [statusSavingId, setStatusSavingId] = useState(null);
  const [noteSavingId, setNoteSavingId] = useState(null);
  const noticeTimerRef = useRef(null);
  const deleteErrorTimerRef = useRef(null);
  const actionErrorTimerRef = useRef(null);
  const prevAppCountRef = useRef(applications.length);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
      if (deleteErrorTimerRef.current) clearTimeout(deleteErrorTimerRef.current);
      if (actionErrorTimerRef.current) clearTimeout(actionErrorTimerRef.current);
    };
  }, []);

  const showSavedNotice = (msg) => {
    setSavedNotice(msg);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setSavedNotice(''), 2800);
  };

  // Pesan error khusus aksi hapus lowongan (auto-dismiss agar tidak menutupi UI).
  const showDeleteError = (msg) => {
    setDeleteError(msg);
    if (deleteErrorTimerRef.current) clearTimeout(deleteErrorTimerRef.current);
    deleteErrorTimerRef.current = setTimeout(() => setDeleteError(''), 6000);
  };

  // Pesan error aksi status/pesan HRD yang gagal tersimpan di backend.
  const showActionError = (msg) => {
    setActionError(msg);
    if (actionErrorTimerRef.current) clearTimeout(actionErrorTimerRef.current);
    actionErrorTimerRef.current = setTimeout(() => setActionError(''), 6000);
  };

  // Real-time listener: sync applications & vacancies when changed in another tab
  useEffect(() => {
    const syncFromStorage = () => {
      const nextVacancies = loadVacancies();
      const nextApps = loadApplications();
      setVacancies(nextVacancies);
      setApplications(nextApps);

      if (nextApps.length > prevAppCountRef.current) {
        const newest = nextApps[0];
        if (newest) {
          showSavedNotice(
            `Lamaran baru masuk: ${newest?.applicantName || 'Pelamar'} (${newest?.jobTitle || 'Posisi tidak diketahui'})`
          );
        }
      }
      prevAppCountRef.current = nextApps.length;
    };

    const unsubscribe = subscribeRecruitmentSync(syncFromStorage);
    const interval = setInterval(syncFromStorage, 15000);
    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, []);

  // Sumber data utama HRD: REST API (lowongan + seluruh lamaran pelamar)
  const loadFromApi = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [jobsResult, appsResult] = await Promise.all([
        jobsApi.getAll(),
        applicationsApi.getAll(),
      ]);
      const jobs = normalizeJobList(jobsResult);
      const apps = normalizeApplicationList(appsResult);
      setVacancies(jobs);
      setApplications(apps);
      setSelectedApplicantId((prev) => prev || apps[0]?.id || null);
      prevAppCountRef.current = apps.length;
      saveVacancies(jobs);
      saveApplications(apps);
    } catch (fetchError) {
      setError(fetchError?.message || 'Gagal memuat data dari server. Menampilkan data tersimpan.');
      const jobs = loadVacancies();
      const apps = loadApplications();
      setVacancies(jobs);
      setApplications(apps);
      setSelectedApplicantId((prev) => prev || apps[0]?.id || null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFromApi();
  }, [loadFromApi]);

  const handleSelectTab = (nextTab) => {
    if (nextTab === activeTab) return;
    setActiveTab(nextTab);
    setSearchQuery('');
  };

  const updateVacancies = (updater, message) => {
    setVacancies((prev) => {
      const next = updater(prev).map((v) => syncVacancyFields(v));
      saveVacancies(next);
      return next;
    });
    if (message) showSavedNotice(message);
  };

  const handleToggleOpen = (id) => {
    let customMsg = 'Status lowongan diperbarui & tersinkron real-time ke Portal';
    const target = vacancies.find((v) => v.id === id);

    updateVacancies((prev) =>
      prev.map((v) => {
        if (v.id !== id) return v;
        const nextOpen = !v.isOpen;
        if (!nextOpen) {
          return { ...v, isOpen: false };
        }
        const nextTotal = v.remainingSlot === 0 ? v.filledSlot + 1 : v.totalSlot;
        const expired = isDeadlineExpired(v);
        const beforeOpen = isScheduledBeforeOpen(v);
        if (v.remainingSlot === 0 || expired || beforeOpen) {
          customMsg = expired
            ? 'Lowongan dibuka kembali & ditayangkan di Portal'
            : beforeOpen
              ? 'Jadwal buka dimajukan ke hari ini · Tayang di Portal'
              : 'Lowongan dibuka kembali & kuota ditambah +1';
        }
        return {
          ...v,
          isOpen: true,
          totalSlot: nextTotal,
          openDateISO: beforeOpen ? '' : v.openDateISO,
          autoCloseByDeadline: expired ? false : v.autoCloseByDeadline,
          deadlineISO: v.deadlineISO || '2026-12-31',
        };
      })
    );

    if (target) {
      const willBeOpen = !target.isOpen;
      if (willBeOpen) {
        // Reopen dapat menambah kuota +1 (saat sebelumnya penuh) → simpan ke meta.
        const nextTotal = target.remainingSlot === 0 ? target.filledSlot + 1 : target.totalSlot;
        saveJobMeta(target.id, { quota: nextTotal });
      }
      pushHrdNotification({
        type: willBeOpen ? 'open' : 'info',
        jobId: target.id,
        title: willBeOpen ? 'Lowongan Dibuka' : 'Lowongan Ditutup',
        message: willBeOpen
          ? `${target.roleTitle} (${target.name}) sekarang dibuka di Portal.`
          : `${target.roleTitle} (${target.name}) telah ditutup oleh HRD.`,
      });
    }

    showSavedNotice(customMsg);
  };

  const handleAdjustTotalSlot = (id, delta) => {
    updateVacancies(
      (prev) =>
        prev.map((v) => {
          if (v.id !== id) return v;
          const nextTotal = Math.max(1, v.totalSlot + delta);
          const nextFilled = Math.min(v.filledSlot, nextTotal);
          const nextRemaining = Math.max(0, nextTotal - nextFilled);
          const reopenedBySlot = delta > 0 && v.remainingSlot === 0 && nextRemaining > 0;
          return {
            ...v,
            totalSlot: nextTotal,
            filledSlot: nextFilled,
            remainingSlot: nextRemaining,
            isOpen: nextRemaining === 0 ? false : reopenedBySlot ? true : v.isOpen,
          };
        }),
      'Kuota posisi dibuka diperbarui & tersinkron real-time'
    );
  };

  const handleAdjustFilledSlot = (id, delta) => {
    updateVacancies(
      (prev) =>
        prev.map((v) => {
          if (v.id !== id) return v;
          const nextFilled = Math.max(0, Math.min(v.totalSlot, v.filledSlot + delta));
          const nextRemaining = Math.max(0, v.totalSlot - nextFilled);
          const reopenedByVacate = delta < 0 && v.remainingSlot === 0 && nextRemaining > 0;
          return {
            ...v,
            filledSlot: nextFilled,
            remainingSlot: nextRemaining,
            isOpen: nextRemaining === 0 ? false : reopenedByVacate ? true : v.isOpen,
          };
        }),
      'Jumlah posisi terisi diperbarui & tersinkron real-time'
    );
  };

  const handlePriorityChange = (id, priority) => {
    const target = vacancies.find((v) => v.id === id);
    let notice = 'Prioritas posisi diperbarui & tersinkron ke Portal';

    saveJobMeta(id, { priority });

    updateVacancies((prev) =>
      prev.map((v) => (v.id === id ? { ...v, priority } : v))
    );

    if (target) {
      const published = isVacancyPublished(target);
      if (priority === 'closing') {
        if (published) {
          pushHrdNotification({
            type: 'closing',
            jobId: target.id,
            title: 'Info Lowongan Segera Tutup',
            message: `${target.roleTitle} (${target.name}) ditandai Segera Tutup · Sisa ${target.remainingSlot} slot (Tutup: ${target.deadline}).`,
          });
          notice = `Notifikasi "Segera Tutup" untuk ${target.roleTitle} dikirim real-time`;
        } else {
          notice = `Label diubah ke Segera Tutup, tetapi posisi belum tayang di Portal (${target.isOpen ? 'cek tanggal/slot' : 'status masih Ditutup'})`;
        }
      } else if (priority === 'urgent' && published) {
        pushHrdNotification({
          type: 'urgent',
          jobId: target.id,
          title: 'Lowongan Sangat Dibutuhkan',
          message: `${target.roleTitle} (${target.name}) sangat dibutuhkan · Sisa ${target.remainingSlot} slot.`,
        });
      }
    }

    showSavedNotice(notice);
  };

  const handleDateRangeChange = (id, field, value) => {
    let msg = 'Jadwal pendaftaran diperbarui & tersinkron';
    saveJobMeta(id, field === 'openDateISO' ? { openDate: value } : { closeDate: value });
    updateVacancies((prev) =>
      prev.map((v) => {
        if (v.id !== id) return v;
        const updated = { ...v, [field]: value };
        if (field === 'deadlineISO' && updated.autoCloseByDeadline !== false && isDeadlineExpired(updated)) {
          msg = 'Tanggal tutup sudah lewat · Lowongan ditutup otomatis';
        }
        return updated;
      })
    );
    showSavedNotice(msg);
  };

  const handleToggleAutoClose = (id) => {
    const target = vacancies.find((v) => v.id === id);
    if (target) saveJobMeta(id, { autoClose: target.autoCloseByDeadline === false });
    updateVacancies(
      (prev) =>
        prev.map((v) =>
          v.id === id ? { ...v, autoCloseByDeadline: v.autoCloseByDeadline === false } : v
        ),
      'Pengaturan tutup otomatis diperbarui'
    );
  };

  const handleSaveVacancyModal = async (nextJob, isEditing) => {
    if (isEditing) {
      // Kirim seluruh field lowongan (jadwal, kuota, prioritas, tipe kerja,
      // lokasi, status, deskripsi & kualifikasi) ke backend lewat
      // PUT /api/jobs/:id. Bila server menolak, error dilempar ke pemanggil
      // (modal) untuk ditampilkan sementara modal tetap terbuka.
      const payload = buildJobPayload(nextJob);
      await jobsApi.update(nextJob.id, payload);

      // Server sudah mengonfirmasi: simpan kuota/slot & pengaturan lokal agar
      // tidak ter-reset saat reload API, lalu perbarui state daftar lowongan di
      // UI agar deskripsi & kualifikasi terbaru langsung tampil tanpa reload.
      const meta = jobMetaFromVacancy(nextJob);
      if (meta) saveJobMeta(nextJob.id, meta);

      updateVacancies(
        (prev) => prev.map((v) => (v.id === nextJob.id ? nextJob : v)),
        `Detail "${nextJob.roleTitle}" berhasil diperbarui`
      );

      if (isVacancyPublished(nextJob)) {
        pushHrdNotification({
          type: nextJob.priority === 'closing' ? 'closing' : 'open',
          jobId: nextJob.id,
          title: 'Pembaruan Info Lowongan',
          message: `${nextJob.roleTitle} (${nextJob.name}) · Sisa ${nextJob.remainingSlot} dari ${nextJob.totalSlot} slot.`,
        });
      }

      setModalState({ open: false, job: null });
      return;
    }

    // Tambah lowongan: kirim POST /api/jobs lebih dulu (jobsApi.create otomatis
    // melampirkan header `Authorization: Bearer <token>`). State lokal TIDAK
    // diubah sebelum server mengonfirmasi, agar tidak ada item ber-ID timestamp
    // lokal (mis. "job-...") maupun duplikat saat data terbaru dimuat.
    const payload = buildJobPayload(nextJob);

    // Bila server menolak, error dilempar ke pemanggil (modal) untuk ditampilkan.
    const result = await jobsApi.create(payload);
    const created = normalizeJob(result?.job || result?.data?.job || result?.data || result);

    // Simpan kuota/slot & pengaturan lokal SEBELUM memuat ulang dari API. Metadata
    // ini dipakai normalizeJob() sebagai fallback bila backend belum mengembalikan
    // kolom kuota/jadwal (nilai dari database tetap diprioritaskan).
    const createdMeta = jobMetaFromVacancy(nextJob);
    if (created?.id && createdMeta) saveJobMeta(created.id, createdMeta);

    // Tarik data terbaru dari server agar daftar memakai ID & field dari backend.
    await loadFromApi();

    if (isVacancyPublished(nextJob)) {
      pushHrdNotification({
        type: nextJob.priority === 'closing' ? 'closing' : 'open',
        jobId: created?.id || nextJob.id,
        title: 'Lowongan Baru Dibuka',
        message: `${nextJob.roleTitle} (${nextJob.name}) · Sisa ${nextJob.remainingSlot} dari ${nextJob.totalSlot} slot.`,
      });
    }

    showSavedNotice(`Lowongan baru "${nextJob.roleTitle}" dipublikasikan`);
    setModalState({ open: false, job: null });
  };

  const handleDeleteVacancy = async (id) => {
    const target = vacancies.find((v) => v.id === id);
    const label = target?.roleTitle ? `Posisi "${target.roleTitle}"` : 'Lowongan';

    // Hapus di backend lebih dulu. Bila server menolak (mis. lowongan masih
    // memiliki pelamar), pembatalan terjadi di UI: baris tidak ikut dihapus.
    try {
      await jobsApi.delete(id);
    } catch (deleteErr) {
      showDeleteError(
        `Gagal menghapus ${label}: ${deleteErr?.message || 'terjadi kesalahan pada server.'}`
      );
      return false;
    }

    setDeleteError('');
    updateVacancies((prev) => prev.filter((v) => v.id !== id), `${label} dihapus`);
    return true;
  };

  const handleResetVacancies = () => {
    const defaults = getDefaultVacancies();
    clearJobMeta();
    setVacancies(defaults);
    saveVacancies(defaults);
    showSavedNotice('12 posisi dikembalikan ke pengaturan awal & tersinkron');
  };

  const handleStatusChange = async (appId, nextStatus) => {
    const targetApp = applications.find((a) => a.id === appId);
    if (!targetApp) return;
    const prevStatus = targetApp.status;
    // Tidak ada perubahan nyata → tidak perlu memanggil backend.
    if (prevStatus === nextStatus) return;

    // Simpan perubahan tahap seleksi ke DATABASE lebih dulu (bukan hanya state
    // lokal / localStorage). applicationsApi memetakan label UI ("Diterima")
    // menjadi enum backend ("ACCEPTED") sebelum mengirim PATCH.
    setStatusSavingId(appId);
    try {
      await applicationsApi.updateStatus(appId, nextStatus);
    } catch (err) {
      showActionError(
        `Gagal menyimpan status "${nextStatus}" ke server: ${
          err?.message || 'terjadi kesalahan pada server.'
        }`
      );
      setStatusSavingId(null);
      return;
    }
    setStatusSavingId(null);

    const nowLabel = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });

    // Server sudah menyimpan: perbarui state lokal agar UI langsung konsisten.
    setApplications((prev) => {
      const next = prev.map((a) =>
        a.id === appId ? { ...a, status: nextStatus, hrdUpdatedAt: nowLabel } : a
      );
      prevAppCountRef.current = next.length;
      saveApplications(next);
      return next;
    });

    pushHrdNotification({
      type: 'status',
      targetEmail: targetApp.applicantEmail,
      jobId: targetApp.jobId,
      title: `Status Lamaran: ${nextStatus}`,
      message: `Lamaran ${targetApp.applicantName} untuk ${targetApp.jobTitle} kini berstatus "${nextStatus}".`,
    });

    // Perubahan masuk/keluar "Diterima" memengaruhi kuota terisi lowongan terkait.
    // Tarik ulang lowongan & lamaran dari backend agar `filledQuota` tersinkron
    // dari database (bukan hasil hitung lokal).
    if (
      (nextStatus === 'Diterima' && prevStatus !== 'Diterima') ||
      (prevStatus === 'Diterima' && nextStatus !== 'Diterima')
    ) {
      await loadFromApi();
      showSavedNotice(
        `Status "${targetApp.applicantName}" → "${nextStatus}" · Kuota terisi tersinkron dari server`
      );
      return;
    }

    showSavedNotice(`Status "${targetApp.applicantName}" diubah ke "${nextStatus}"`);
  };

  const handleSendApplicantNote = async (appId, noteText) => {
    const targetApp = applications.find((a) => a.id === appId);
    if (!targetApp) return;
    const text = String(noteText ?? '').trim();
    if (!text) return;

    // Simpan pesan HRD ke DATABASE lebih dulu agar Portal Pelamar bisa
    // menampilkannya dari respons API terbaru (bukan hanya localStorage).
    setNoteSavingId(appId);
    try {
      await applicationsApi.updateHrdNote(appId, text);
    } catch (err) {
      showActionError(
        `Gagal mengirim info ke pelamar: ${err?.message || 'terjadi kesalahan pada server.'}`
      );
      setNoteSavingId(null);
      return;
    }
    setNoteSavingId(null);

    const nowLabel = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });

    setApplications((prev) => {
      const next = prev.map((a) =>
        a.id === appId ? { ...a, hrdNote: text, hrdUpdatedAt: nowLabel } : a
      );
      prevAppCountRef.current = next.length;
      saveApplications(next);
      return next;
    });

    pushHrdNotification({
      type: 'status',
      targetEmail: targetApp.applicantEmail,
      jobId: targetApp.jobId,
      title: `Pesan HRD · ${targetApp.jobTitle}`,
      message: text,
    });

    showSavedNotice(`Info terkirim ke ${targetApp.applicantName}`);
  };

  // Hitung ulang (re-screen) hasil screening AI untuk satu pelamar lewat
  // POST /api/screening/:id/rescreen, lalu perbarui skor & detail hasil di state
  // agar langsung tampil tanpa reload. Error dilempar ke pemanggil (tombol) untuk
  // ditampilkan, sementara data hasil lama tetap utuh.
  const handleRescreenApplicant = async (appId) => {
    const targetApp = applications.find((a) => a.id === appId);
    const result = await rescreenApplication(appId);
    const screeningResult = extractRescreenScreeningResult(result);

    if (!screeningResult) {
      throw new Error(
        result?.message || 'Server tidak mengembalikan hasil screening AI yang valid.'
      );
    }

    const nowLabel = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });

    setApplications((prev) => {
      const next = prev.map((a) =>
        a.id === appId
          ? { ...a, screeningResult, aiScreeningChoice: 'agree', hrdUpdatedAt: nowLabel }
          : a
      );
      prevAppCountRef.current = next.length;
      saveApplications(next);
      return next;
    });

    showSavedNotice(
      `Skor AI ${targetApp?.applicantName || 'pelamar'} berhasil dihitung ulang`
    );
    return screeningResult;
  };

  const handleSendBroadcast = (message) => {
    pushHrdNotification({
      type: 'broadcast',
      title: 'Pengumuman HRD MOI Fresh',
      message,
    });
    showSavedNotice('Pengumuman dikirim real-time ke Portal Pelamar');
  };

  const stats = useMemo(() => {
    const publishedVacancies = vacancies.filter((v) => isVacancyPublished(v));
    const openCount = publishedVacancies.length;
    const totalSlots = publishedVacancies.reduce((sum, v) => sum + v.remainingSlot, 0);
    const allTotalSlots = vacancies.reduce((sum, v) => sum + v.totalSlot, 0);
    const allFilledSlots = vacancies.reduce((sum, v) => sum + v.filledSlot, 0);
    const fillRate =
      allTotalSlots > 0 ? Math.round((allFilledSlots / allTotalSlots) * 100) : 0;
    const urgentCount = publishedVacancies.filter((v) => v.priority === 'urgent').length;
    const closingCount = publishedVacancies.filter((v) => v.priority === 'closing').length;
    const newApplicantCount = applications.filter((a) => a.status === 'Masuk').length;
    return {
      totalPositions: vacancies.length,
      openCount,
      totalSlots,
      allTotalSlots,
      allFilledSlots,
      fillRate,
      urgentCount,
      closingCount,
      applicantCount: applications.length,
      newApplicantCount,
    };
  }, [vacancies, applications]);

  const filteredVacancies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return vacancies.filter((v) => {
      const published = isVacancyPublished(v);
      if (vacancyFilter === 'open' && !published) return false;
      if (vacancyFilter === 'closed' && published) return false;
      if (vacancyFilter === 'closing' && (!published || v.priority !== 'closing')) return false;
      if (vacancyFilter === 'urgent' && (!published || v.priority !== 'urgent')) return false;
      if (vacancyFilter === 'full' && v.remainingSlot > 0) return false;
      if (!q) return true;
      return (
        String(v?.roleTitle || '').toLowerCase().includes(q) ||
        String(v?.name || '').toLowerCase().includes(q) ||
        String(v?.department || '').toLowerCase().includes(q)
      );
    });
  }, [vacancies, vacancyFilter, searchQuery]);

  const filteredApplications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications.filter((a) => {
      if (screeningFilter !== 'all' && a.aiScreeningChoice !== screeningFilter) return false;
      if (!q) return true;
      return (
        String(a?.applicantName || '').toLowerCase().includes(q) ||
        String(a?.applicantEmail || '').toLowerCase().includes(q) ||
        String(a?.jobTitle || '').toLowerCase().includes(q)
      );
    });
  }, [applications, screeningFilter, searchQuery]);

  return (
    <div className="relative min-h-screen w-full bg-[#080b06] text-white overflow-x-hidden">
      {/* MOI Fresh Ambient Glass Backdrop */}
      <div
        className="fixed inset-0 pointer-events-none transition-all duration-500"
        style={{
          background: isLight
            ? 'radial-gradient(ellipse 68% 60% at 15% 88%, rgba(244, 114, 30, 0.2) 0%, transparent 62%), radial-gradient(ellipse 65% 58% at 85% 16%, rgba(77, 96, 128, 0.22) 0%, transparent 64%), radial-gradient(ellipse 45% 45% at 50% 45%, rgba(0, 174, 239, 0.08) 0%, transparent 70%), linear-gradient(145deg, #F5EDE4 0%, #E9D9CA 54%, #E2CFC0 100%)'
            : 'radial-gradient(ellipse 68% 60% at 15% 88%, rgba(102, 56, 18, 0.54) 0%, transparent 62%), radial-gradient(ellipse 65% 58% at 85% 16%, rgba(34, 64, 22, 0.56) 0%, transparent 64%), linear-gradient(145deg, #091007 0%, #14120c 52%, #070604 100%)',
        }}
      />
      <div
        className={`fixed top-[18%] left-[24%] w-[420px] h-[260px] rounded-full blur-[140px] pointer-events-none ${
          isLight ? 'opacity-28' : 'opacity-45'
        }`}
        style={{ background: isLight ? 'rgba(244, 114, 30, 0.24)' : 'rgba(232, 138, 46, 0.24)' }}
      />
      <div
        className={`fixed bottom-[12%] right-[14%] w-[460px] h-[280px] rounded-full blur-[150px] pointer-events-none ${
          isLight ? 'opacity-26' : 'opacity-45'
        }`}
        style={{ background: isLight ? 'rgba(77, 96, 128, 0.26)' : 'rgba(111, 179, 76, 0.22)' }}
      />

      {/* Top Floating Glass Bar (V57 3-Zone Header) */}
      <header className="sticky top-0 z-30 bg-[#0b0e08]/65 backdrop-blur-2xl border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
          {/* Left: Back, Sidebar Toggle, Brand */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={onBackHome}
              className="btn-glass inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-white cursor-pointer"
            >
              <FiArrowLeft size={14} />
              <span className="hidden sm:inline">Beranda</span>
            </button>

            <button
              type="button"
              onClick={() => setSidebarExpanded((prev) => !prev)}
              aria-label="Ubah mode sidebar"
              title={sidebarExpanded ? 'Mode Pill V57' : 'Perluas Sidebar'}
              className="hidden md:inline-flex btn-glass w-8 h-8 rounded-full items-center justify-center text-white/85 cursor-pointer"
            >
              <FiSidebar size={14} />
            </button>

            <div className="flex items-center gap-2 pl-1">
              <MoiBrandMark suffix="HRD" size="sm" />
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#6fb34c]/20 border border-[#6fb34c]/35 text-[10px] font-semibold text-[#a7e883]">
                <FiShield size={10} /> Admin
              </span>
            </div>
          </div>

          {/* Center: V57 Floating Horizontal Pill Switcher */}
          <nav
            aria-label="Navigasi cepat tab HRD"
            style={getGlassCapsuleStyle(isLight)}
            className="hidden xl:flex items-center gap-1 p-1 rounded-full border border-white/18"
          >
            {TOP_PILLS.map((pill) => {
              const isActive = activeTab === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => handleSelectTab(pill.id)}
                  className={`relative px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    isActive ? 'text-[#12160e] font-semibold' : 'text-white/75 hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="hrdTopPillActive"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="hrd-active-pill absolute inset-0 rounded-full bg-white shadow-sm"
                    />
                  )}
                  <span className={`relative z-10 ${isActive ? 'hrd-active-label' : ''}`}>
                    {pill.label}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Right: Theme Switch, Notification Bell, Portal Preview, User, Sign Out */}
          <div className="flex items-center gap-2">
            <ThemeSwitch size="sm" />
            <button
              type="button"
              onClick={() => handleSelectTab('applicants')}
              aria-label="Pelamar baru masuk"
              title="Lihat Pelamar Masuk"
              className="relative btn-glass w-8 h-8 rounded-full inline-flex items-center justify-center text-white/85 cursor-pointer"
            >
              <FiBell size={14} />
              {stats.newApplicantCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#e87d24] text-[9px] font-bold text-white flex items-center justify-center shadow">
                  {stats.newApplicantCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenApplicantPortal}
              className="btn-glass inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-white cursor-pointer"
            >
              <FiEye size={13} className="text-[#6fb34c]" />
              <span className="hidden sm:inline">Preview Portal</span>
            </button>

            <span className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.07] border border-white/15 text-xs font-medium text-white">
              <FiUser size={13} className="text-[#ef9c44]" />
              {user?.email || 'hrd@hrdmoi.com'}
            </span>

            <button
              type="button"
              onClick={onSignOut}
              className="btn-glass inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-white/90 cursor-pointer"
            >
              <FiLogOut size={13} />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Indikator loading / error minimal */}
      {loading && (
        <div className="fixed top-[68px] right-4 sm:right-8 z-50 inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#131a10]/90 border border-white/20 text-xs text-white/85 backdrop-blur-xl shadow-xl">
          <span className="w-3.5 h-3.5 rounded-full border-2 border-white/25 border-t-[#ef9c44] animate-spin" />
          Memuat data dari server…
        </div>
      )}
      {error && (
        <div className="fixed top-[68px] left-4 sm:left-8 z-50 inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-rose-500/15 border border-rose-400/40 text-xs text-rose-100 backdrop-blur-xl shadow-xl">
          {error}
        </div>
      )}

      {/* V57 Floating Glassy Sidebar */}
      <HRDSidebar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        expanded={sidebarExpanded}
        onToggleExpand={() => setSidebarExpanded((prev) => !prev)}
        openCount={stats.openCount}
        applicantCount={stats.applicantCount}
        newApplicantCount={stats.newApplicantCount}
        onOpenApplicantPortal={onOpenApplicantPortal}
      />

      {/* Saved Toast Notification */}
      <AnimatePresence>
        {savedNotice && (
          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.94, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -10, scale: 0.94, filter: 'blur(8px)' }}
            transition={{ duration: 0.25, ease: V57_EASE }}
            className="fixed top-[68px] right-4 sm:right-8 z-50 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#131a10]/90 border border-[#6fb34c]/45 text-xs text-[#b8f297] backdrop-blur-xl shadow-xl"
          >
            <FiCheckCircle size={14} className="text-[#6fb34c]" />
            {savedNotice}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Action Error Toast (gagal menyimpan status / pesan HRD ke backend) */}
      <AnimatePresence>
        {actionError && (
          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.94, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -10, scale: 0.94, filter: 'blur(8px)' }}
            transition={{ duration: 0.25, ease: V57_EASE }}
            className="fixed top-[112px] right-4 sm:right-8 z-50 inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-rose-500/15 border border-rose-400/45 text-[11px] text-rose-100 backdrop-blur-xl shadow-xl max-w-[360px]"
          >
            <FiAlertCircle size={14} className="text-rose-300 shrink-0" />
            <span>{actionError}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Stage with V57 Spatial Blur-Scale-Stagger Tab Transition */}
      <main
        className={`relative z-10 max-w-[1440px] mx-auto pl-4 pr-4 sm:pl-6 sm:pr-6 lg:pr-8 pt-6 pb-24 md:pb-10 transition-[padding] duration-300 ${
          sidebarExpanded ? 'md:pl-[252px] lg:pl-[264px]' : 'md:pl-[96px] lg:pl-[108px]'
        }`}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={TAB_STAGE_TRANSITION.initial}
            animate={TAB_STAGE_TRANSITION.animate}
            exit={TAB_STAGE_TRANSITION.exit}
          >
            {activeTab === 'overview' && (
              <HRDOverviewTab
                user={user}
                stats={stats}
                vacancies={vacancies}
                applications={applications}
                onNavigateTab={handleSelectTab}
                onSelectApplicant={setSelectedApplicantId}
                onSendBroadcast={handleSendBroadcast}
              />
            )}

            {activeTab === 'vacancies' && (
              <HRDVacanciesTab
                vacancies={vacancies}
                applications={applications}
                stats={stats}
                filteredVacancies={filteredVacancies}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                vacancyFilter={vacancyFilter}
                onFilterChange={setVacancyFilter}
                onToggleOpen={handleToggleOpen}
                onAdjustTotalSlot={handleAdjustTotalSlot}
                onAdjustFilledSlot={handleAdjustFilledSlot}
                onPriorityChange={handlePriorityChange}
                onDateRangeChange={handleDateRangeChange}
                onToggleAutoClose={handleToggleAutoClose}
                onOpenCreateModal={() => setModalState({ open: true, job: null })}
                onOpenEditModal={(job) => setModalState({ open: true, job })}
                onDeleteVacancy={handleDeleteVacancy}
                onResetVacancies={handleResetVacancies}
                deleteError={deleteError}
              />
            )}

            {activeTab === 'applicants' && (
              <HRDApplicantsTab
                applications={applications}
                filteredApplications={filteredApplications}
                vacancies={vacancies}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                screeningFilter={screeningFilter}
                onScreeningFilterChange={setScreeningFilter}
                selectedApplicantId={selectedApplicantId}
                onSelectApplicant={setSelectedApplicantId}
                onStatusChange={handleStatusChange}
                onSendApplicantNote={handleSendApplicantNote}
                statusSavingId={statusSavingId}
                noteSavingId={noteSavingId}
                onRescreenApplicant={handleRescreenApplicant}
                onJumpToVacancy={(roleTitle) => {
                  setActiveTab('vacancies');
                  setVacancyFilter('all');
                  setSearchQuery(roleTitle);
                }}
              />
            )}

            {activeTab === 'divisions' && (
              <HRDDivisionsTab
                vacancies={vacancies}
                applications={applications}
                onSelectDivision={(department) => {
                  setActiveTab('vacancies');
                  setVacancyFilter('all');
                  setSearchQuery(department);
                }}
              />
            )}

            {activeTab === 'settings' && (
              <HRDSettingsTab
                user={user}
                sidebarExpanded={sidebarExpanded}
                onToggleSidebar={() => setSidebarExpanded((prev) => !prev)}
                onResetVacancies={handleResetVacancies}
                onOpenApplicantPortal={onOpenApplicantPortal}
                stats={stats}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Modal Tambah / Edit Lowongan Kerja */}
      <AnimatePresence>
        {modalState.open && (
          <HRDVacancyModal
            initialJob={modalState.job}
            onClose={() => setModalState({ open: false, job: null })}
            onSave={handleSaveVacancyModal}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default HRDDashboardPage;
