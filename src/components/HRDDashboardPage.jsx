import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FiAlertCircle, FiCheckCircle } from 'react-icons/fi';
import {
  isVacancyPublished,
  loadApplications,
  loadVacancies,
  saveApplications,
  saveVacancies,
  subscribeRecruitmentSync,
} from '../data/jobs';
import {
  applicationsApi,
  jobsApi,
  normalizeApplicationList,
  normalizeJobList,
} from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { useTimedState } from '../hooks/useTimedState';
import { useHrdVacancies } from '../hooks/hrd/useHrdVacancies';
import { useHrdApplications } from '../hooks/hrd/useHrdApplications';
import HRDSidebar from './hrd/HRDSidebar';
import HRDOverviewTab from './hrd/HRDOverviewTab';
import HRDVacanciesTab from './hrd/HRDVacanciesTab';
import HRDVacancyModal from './hrd/HRDVacancyModal';
import HRDApplicantsTab from './hrd/HRDApplicantsTab';
import HRDSettingsTab from './hrd/HRDSettingsTab';
import { TAB_STAGE_TRANSITION, V57_EASE } from './hrd/hrdTheme';

function HRDDashboardPage({ user, onBackHome, onOpenApplicantPortal, onSignOut }) {
  const { isLight } = useTheme();
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [vacancies, setVacancies] = useState(() => loadVacancies());
  const [applications, setApplications] = useState(() => loadApplications());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [vacancyFilter, setVacancyFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [applicantScope, setApplicantScope] = useState({ mode: 'divisions', division: null, jobId: null });
  const [selectedApplicantId, setSelectedApplicantId] = useState(() => loadApplications()[0]?.id || null);
  const [modalState, setModalState] = useState({ open: false, job: null });

  const [savedNotice, showSavedNotice] = useTimedState('', 2800);
  const [deleteError, showDeleteError, clearDeleteError] = useTimedState('', 6000);
  const [actionError, showActionError] = useTimedState('', 6000);
  const prevAppCountRef = useRef(applications.length);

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
            `Lamaran baru masuk: ${newest?.applicantName || 'Pelamar'} (${newest?.jobTitle || 'Posisi tidak diketahui'})`,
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
  }, [showSavedNotice]);

  const loadFromApi = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [jobsResult, appsResult] = await Promise.all([jobsApi.getAll(), applicationsApi.getAll()]);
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

  const vacancyActions = useHrdVacancies({
    vacancies,
    setVacancies,
    loadFromApi,
    showSavedNotice,
    showDeleteError,
    clearDeleteError,
    closeModal: () => setModalState({ open: false, job: null }),
  });

  const applicantActions = useHrdApplications({
    applications,
    setApplications,
    prevAppCountRef,
    loadFromApi,
    showSavedNotice,
    showActionError,
  });

  const handleSelectTab = (nextTab) => {
    if (nextTab === 'applicants') {
      setActiveTab('applicants');
      setApplicantScope({ mode: 'divisions', division: null, jobId: null });
      setSearchQuery('');
      setStatusFilter('all');
      return;
    }
    if (nextTab === activeTab) return;
    setActiveTab(nextTab);
    setSearchQuery('');
  };

  const handleChangeApplicantScope = (nextScope) => {
    setApplicantScope(nextScope);
    setSearchQuery('');
    setStatusFilter('all');
    if (nextScope.mode === 'job' && nextScope.jobId) {
      setSelectedApplicantId(applications.find((a) => a.jobId === nextScope.jobId)?.id || null);
    } else if (nextScope.mode === 'division' && nextScope.division) {
      const divJobIds = new Set(
        vacancies
          .filter((v) => String(v.department || v.name || 'Lainnya').trim() === nextScope.division)
          .map((v) => v.id),
      );
      setSelectedApplicantId(applications.find((a) => divJobIds.has(a.jobId))?.id || null);
    } else if (nextScope.mode === 'all') {
      setSelectedApplicantId(applications[0]?.id || null);
    }
  };

  const stats = useMemo(() => {
    const publishedVacancies = vacancies.filter((v) => isVacancyPublished(v));
    const allTotalSlots = vacancies.reduce((sum, v) => sum + v.totalSlot, 0);
    const allFilledSlots = vacancies.reduce((sum, v) => sum + v.filledSlot, 0);
    return {
      totalPositions: vacancies.length,
      openCount: publishedVacancies.length,
      totalSlots: publishedVacancies.reduce((sum, v) => sum + v.remainingSlot, 0),
      allTotalSlots,
      allFilledSlots,
      fillRate: allTotalSlots > 0 ? Math.round((allFilledSlots / allTotalSlots) * 100) : 0,
      urgentCount: publishedVacancies.filter((v) => v.priority === 'urgent').length,
      closingCount: publishedVacancies.filter((v) => v.priority === 'closing').length,
      applicantCount: applications.length,
      newApplicantCount: applications.filter((a) => a.status === 'Masuk').length,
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

  const scopedApplications = useMemo(() => {
    if (applicantScope.mode === 'job' && applicantScope.jobId) {
      return applications.filter((a) => a.jobId === applicantScope.jobId);
    }
    if (applicantScope.mode === 'division' && applicantScope.division) {
      const divJobIds = new Set(
        vacancies
          .filter((v) => String(v.department || v.name || 'Lainnya').trim() === applicantScope.division)
          .map((v) => v.id),
      );
      return applications.filter((a) => divJobIds.has(a.jobId));
    }
    return applications;
  }, [applications, vacancies, applicantScope]);

  const filteredApplications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scopedApplications.filter((a) => {
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (!q) return true;
      return (
        String(a?.applicantName || '').toLowerCase().includes(q) ||
        String(a?.applicantEmail || '').toLowerCase().includes(q) ||
        String(a?.jobTitle || '').toLowerCase().includes(q)
      );
    });
  }, [scopedApplications, statusFilter, searchQuery]);

  return (
    <div className="relative min-h-screen w-full bg-[#080b06] text-white overflow-x-hidden">
      <div
        className="fixed inset-0 pointer-events-none transition-all duration-500"
        style={{
          background: isLight
            ? 'radial-gradient(ellipse 68% 60% at 15% 88%, rgba(244, 114, 30, 0.2) 0%, transparent 62%), radial-gradient(ellipse 65% 58% at 85% 16%, rgba(77, 96, 128, 0.22) 0%, transparent 64%), radial-gradient(ellipse 45% 45% at 50% 45%, rgba(0, 174, 239, 0.08) 0%, transparent 70%), linear-gradient(145deg, #F5EDE4 0%, #E9D9CA 54%, #E2CFC0 100%)'
            : 'radial-gradient(ellipse 68% 60% at 15% 88%, rgba(102, 56, 18, 0.54) 0%, transparent 62%), radial-gradient(ellipse 65% 58% at 85% 16%, rgba(34, 64, 22, 0.56) 0%, transparent 64%), linear-gradient(145deg, #091007 0%, #14120c 52%, #070604 100%)',
        }}
      />
      <div
        className={`fixed top-[18%] left-[24%] w-[420px] h-[260px] rounded-full blur-[140px] pointer-events-none ${isLight ? 'opacity-28' : 'opacity-45'}`}
        style={{ background: isLight ? 'rgba(244, 114, 30, 0.24)' : 'rgba(232, 138, 46, 0.24)' }}
      />
      <div
        className={`fixed bottom-[12%] right-[14%] w-[460px] h-[280px] rounded-full blur-[150px] pointer-events-none ${isLight ? 'opacity-26' : 'opacity-45'}`}
        style={{ background: isLight ? 'rgba(77, 96, 128, 0.26)' : 'rgba(111, 179, 76, 0.22)' }}
      />

      {loading && (
        <div className="fixed top-4 sm:top-6 right-4 sm:right-8 z-50 inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#131a10]/90 border border-white/20 text-xs text-white/85 backdrop-blur-xl shadow-xl">
          <span className="w-3.5 h-3.5 rounded-full border-2 border-white/25 border-t-[#ef9c44] animate-spin" />
          Memuat data dari server…
        </div>
      )}
      {error && (
        <div className="fixed top-4 sm:top-6 left-4 sm:left-8 z-50 inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-rose-500/15 border border-rose-400/40 text-xs text-rose-100 backdrop-blur-xl shadow-xl">
          {error}
        </div>
      )}

      <HRDSidebar
        user={user}
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        expanded={sidebarExpanded}
        onToggleExpand={() => setSidebarExpanded((prev) => !prev)}
        openCount={stats.openCount}
        applicantCount={stats.applicantCount}
        newApplicantCount={stats.newApplicantCount}
        onBackHome={onBackHome}
        onOpenApplicantPortal={onOpenApplicantPortal}
        onSignOut={onSignOut}
      />

      <AnimatePresence>
        {savedNotice && (
          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.94, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -10, scale: 0.94, filter: 'blur(8px)' }}
            transition={{ duration: 0.25, ease: V57_EASE }}
            className="fixed top-4 sm:top-6 right-4 sm:right-8 z-50 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#131a10]/90 border border-[#6fb34c]/45 text-xs text-[#b8f297] backdrop-blur-xl shadow-xl"
          >
            <FiCheckCircle size={14} className="text-[#6fb34c]" />
            {savedNotice}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {actionError && (
          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.94, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -10, scale: 0.94, filter: 'blur(8px)' }}
            transition={{ duration: 0.25, ease: V57_EASE }}
            className="fixed top-16 sm:top-20 right-4 sm:right-8 z-50 inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-rose-500/15 border border-rose-400/45 text-[11px] text-rose-100 backdrop-blur-xl shadow-xl max-w-[360px]"
          >
            <FiAlertCircle size={14} className="text-rose-300 shrink-0" />
            <span>{actionError}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <main
        className={`relative z-10 max-w-[1440px] mx-auto pl-4 pr-4 sm:pl-6 sm:pr-6 lg:pr-8 pt-6 sm:pt-8 pb-24 md:pb-10 transition-[padding] duration-300 ${
          sidebarExpanded ? 'md:pl-[264px] lg:pl-[276px]' : 'md:pl-[96px] lg:pl-[108px]'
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
                onOpenApplicantDetail={(app) => {
                  if (!app) return;
                  const matched = vacancies.find((v) => v.id === app.jobId);
                  setSelectedApplicantId(app.id);
                  setSearchQuery('');
                  setStatusFilter('all');
                  setApplicantScope(
                    matched
                      ? { mode: 'job', division: String(matched.department || matched.name || 'Lainnya').trim(), jobId: matched.id }
                      : { mode: 'all', division: null, jobId: null },
                  );
                  setActiveTab('applicants');
                }}
                onSendBroadcast={applicantActions.handleSendBroadcast}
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
                onToggleOpen={vacancyActions.handleToggleOpen}
                onAdjustTotalSlot={vacancyActions.handleAdjustTotalSlot}
                onAdjustFilledSlot={vacancyActions.handleAdjustFilledSlot}
                onPriorityChange={vacancyActions.handlePriorityChange}
                onDateRangeChange={vacancyActions.handleDateRangeChange}
                onToggleAutoClose={vacancyActions.handleToggleAutoClose}
                onOpenCreateModal={() => setModalState({ open: true, job: null })}
                onOpenEditModal={(job) => setModalState({ open: true, job })}
                onDeleteVacancy={vacancyActions.handleDeleteVacancy}
                onResetVacancies={vacancyActions.handleResetVacancies}
                deleteError={deleteError}
              />
            )}

            {activeTab === 'applicants' && (
              <HRDApplicantsTab
                applications={applications}
                scopedApplications={scopedApplications}
                filteredApplications={filteredApplications}
                vacancies={vacancies}
                applicantScope={applicantScope}
                onChangeScope={handleChangeApplicantScope}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                statusFilter={statusFilter}
                onStatusFilterChange={setStatusFilter}
                selectedApplicantId={selectedApplicantId}
                onSelectApplicant={setSelectedApplicantId}
                onStatusChange={applicantActions.handleStatusChange}
                onSendApplicantNote={applicantActions.handleSendApplicantNote}
                onSendApplicantEmail={applicantActions.handleSendApplicantEmail}
                statusSavingId={applicantActions.statusSavingId}
                noteSavingId={applicantActions.noteSavingId}
                emailSendingId={applicantActions.emailSendingId}
                onRescreenApplicant={applicantActions.handleRescreenApplicant}
                onJumpToVacancy={(roleTitle) => {
                  setActiveTab('vacancies');
                  setVacancyFilter('all');
                  setSearchQuery(roleTitle);
                }}
                onNavigateVacancies={() => handleSelectTab('vacancies')}
              />
            )}

            {activeTab === 'settings' && (
              <HRDSettingsTab
                user={user}
                sidebarExpanded={sidebarExpanded}
                onToggleSidebar={() => setSidebarExpanded((prev) => !prev)}
                onNotify={showSavedNotice}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {modalState.open && (
          <HRDVacancyModal
            initialJob={modalState.job}
            onClose={() => setModalState({ open: false, job: null })}
            onSave={vacancyActions.handleSaveVacancyModal}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default HRDDashboardPage;
