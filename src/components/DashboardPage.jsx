import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { isHrdUser, isVacancyPublished } from '../data/jobs';
import { useAuth } from '../context/AuthContext';
import { useJobs } from '../context/JobsContext';
import { useTheme } from '../context/ThemeContext';
import { useHrdNotifications } from '../hooks/useHrdNotifications';
import JobsNavbar from './jobs/JobsNavbar';
import LiveNotificationToast from './jobs/LiveNotificationToast';
import HrdNotificationDrawer from './jobs/HrdNotificationDrawer';
import BookmarkPopover from './jobs/BookmarkPopover';
import JobsCoverflowCarousel from './jobs/JobsCoverflowCarousel';
import JobsCatalogGrid from './jobs/JobsCatalogGrid';

function DashboardPage() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { isLight } = useTheme();
  const {
    vacancies,
    myApplications,
    appliedJobIds,
    bookmarkedJobIds,
    bookmarkedJobs,
    toggleBookmark,
    clearBookmarks,
    loading,
    error,
    refresh,
  } = useJobs();

  const [activeIndex, setActiveIndex] = useState(0);
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [infoDrawerOpen, setInfoDrawerOpen] = useState(false);
  const [bookmarkFallbackOpen, setBookmarkFallbackOpen] = useState(false);
  const bookmarkPopoverRef = useRef(null);

  const supportsPopover =
    typeof HTMLElement !== 'undefined' &&
    Object.hasOwn(HTMLElement.prototype, 'popover');

  const closeBookmarkPanel = useCallback(() => {
    if (supportsPopover) {
      bookmarkPopoverRef.current?.hidePopover?.();
    } else {
      setBookmarkFallbackOpen(false);
    }
  }, [supportsPopover]);

  const isHrd = isHrdUser(user);
  const userEmail = String(user?.email || '').trim().toLowerCase();
  const {
    relevantNotifications,
    unreadNotifCount,
    liveToast,
    clearLiveToast,
    markNotificationsSeen,
  } = useHrdNotifications(userEmail);

  const handleBackHome = useCallback(() => navigate('/'), [navigate]);
  const handleBackToHRD = useCallback(() => navigate('/hrd'), [navigate]);
  const handleSignOut = useCallback(async () => {
    await signOut();
    navigate('/');
  }, [navigate, signOut]);

  const openVacancies = useMemo(
    () => vacancies.filter((job) => isVacancyPublished(job)),
    [vacancies],
  );

  const visibleJobs = useMemo(() => {
    if (priorityFilter === 'all') return openVacancies;
    if (priorityFilter === 'bookmarked') {
      return openVacancies.filter((job) => bookmarkedJobIds.has(String(job.id)));
    }
    return openVacancies.filter((job) => job.priority === priorityFilter);
  }, [openVacancies, priorityFilter, bookmarkedJobIds]);

  const gridJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return visibleJobs;
    return visibleJobs.filter((job) =>
      [job.roleTitle, job.name, job.department, job.address, job.workType]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(q)),
    );
  }, [visibleJobs, searchQuery]);

  const totalRemainingSlots = useMemo(
    () => openVacancies.reduce((sum, job) => sum + job.remainingSlot, 0),
    [openVacancies],
  );
  const totalFilledSlots = useMemo(
    () => openVacancies.reduce((sum, job) => sum + (job.filledSlot ?? job.totalSlot - job.remainingSlot), 0),
    [openVacancies],
  );
  const urgentCount = useMemo(() => openVacancies.filter((j) => j.priority === 'urgent').length, [openVacancies]);
  const closingCount = useMemo(() => openVacancies.filter((j) => j.priority === 'closing').length, [openVacancies]);
  const newCount = useMemo(() => openVacancies.filter((j) => j.priority === 'new').length, [openVacancies]);
  const bookmarkedOpenCount = useMemo(
    () => openVacancies.filter((job) => bookmarkedJobIds.has(String(job.id))).length,
    [openVacancies, bookmarkedJobIds],
  );

  const filterOptions = useMemo(
    () => [
      { id: 'all', label: `Semua (${openVacancies.length})` },
      { id: 'urgent', label: `🔥 Sangat Dibutuhkan (${urgentCount})` },
      { id: 'closing', label: `⏳ Segera Tutup (${closingCount})` },
      { id: 'new', label: `✨ Baru Dibuka (${newCount})` },
      { id: 'bookmarked', label: `🔖 Tersimpan (${bookmarkedOpenCount})` },
    ],
    [openVacancies.length, urgentCount, closingCount, newCount, bookmarkedOpenCount],
  );

  const safeIndex = activeIndex >= visibleJobs.length ? 0 : activeIndex;
  const handlePrev = useCallback(() => {
    if (!visibleJobs.length) return;
    setActiveIndex((prev) => (prev - 1 + visibleJobs.length) % visibleJobs.length);
  }, [visibleJobs.length]);
  const handleNext = useCallback(() => {
    if (!visibleJobs.length) return;
    setActiveIndex((prev) => (prev + 1) % visibleJobs.length);
  }, [visibleJobs.length]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (infoDrawerOpen) { setInfoDrawerOpen(false); return; }
        if (bookmarkFallbackOpen) { setBookmarkFallbackOpen(false); return; }
      }
      const tagName = document.activeElement?.tagName;
      if (tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT') return;
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handlePrev, handleNext, infoDrawerOpen, bookmarkFallbackOpen]);

  const activeJob = visibleJobs[safeIndex] || openVacancies[0] || null;

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#080b06] text-white flex flex-col justify-between">
      <div
        className="absolute inset-0 pointer-events-none transition-all duration-500"
        style={{
          background: isLight
            ? 'radial-gradient(ellipse 65% 60% at 18% 86%, rgba(244, 114, 30, 0.2) 0%, transparent 62%), radial-gradient(ellipse 65% 58% at 82% 18%, rgba(77, 96, 128, 0.22) 0%, transparent 64%), radial-gradient(ellipse 42% 42% at 50% 50%, rgba(0, 174, 239, 0.08) 0%, transparent 70%), linear-gradient(145deg, #F5EDE4 0%, #E9D9CA 52%, #E2CFC0 100%)'
            : 'radial-gradient(ellipse 65% 60% at 18% 86%, rgba(102, 56, 18, 0.52) 0%, transparent 62%), radial-gradient(ellipse 65% 58% at 82% 18%, rgba(34, 64, 22, 0.54) 0%, transparent 64%), linear-gradient(145deg, #091007 0%, #14120c 50%, #070604 100%)',
        }}
      />

      <div
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[360px] rounded-full blur-[130px] pointer-events-none transition-colors duration-700 ${
          isLight ? 'opacity-38' : 'opacity-100'
        }`}
        style={{ background: activeJob?.accent || 'rgba(111, 179, 76, 0.25)' }}
      />

      <LiveNotificationToast
        liveToast={liveToast}
        visible={!infoDrawerOpen}
        isLight={isLight}
        onClose={clearLiveToast}
      />

      <JobsNavbar
        user={user}
        isHrd={isHrd}
        myApplicationsCount={myApplications.length}
        unreadNotifCount={unreadNotifCount}
        bookmarkedCount={bookmarkedJobs.length}
        supportsPopover={supportsPopover}
        bookmarkFallbackOpen={bookmarkFallbackOpen}
        onBackHome={handleBackHome}
        onBackToHRD={handleBackToHRD}
        onToggleInfoDrawer={() => {
          closeBookmarkPanel();
          setInfoDrawerOpen((prev) => !prev);
          markNotificationsSeen();
          refresh();
        }}
        onToggleBookmarks={() => {
          setInfoDrawerOpen(false);
          if (!supportsPopover) setBookmarkFallbackOpen((prev) => !prev);
        }}
        onSignOut={handleSignOut}
      />

      {loading && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-[60] inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#131a10]/90 border border-white/20 text-[11px] text-white/85 backdrop-blur-xl shadow-lg">
          <span className="w-3 h-3 rounded-full border-2 border-white/25 border-t-[#ef9c44] animate-spin" />
          Memuat lowongan dari server…
        </div>
      )}
      {error && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-[60] px-3.5 py-1.5 rounded-full bg-rose-500/15 border border-rose-400/40 text-[11px] text-rose-100 backdrop-blur-xl shadow-lg">
          {error}
        </div>
      )}

      <HrdNotificationDrawer
        open={infoDrawerOpen}
        isLight={isLight}
        userEmail={user?.email}
        myApplications={myApplications}
        closingCount={closingCount}
        openVacancies={openVacancies}
        relevantNotifications={relevantNotifications}
        onRefresh={() => refresh()}
        onClose={() => setInfoDrawerOpen(false)}
        onSelectClosingFilter={() => {
          setInfoDrawerOpen(false);
          setPriorityFilter('closing');
          setActiveIndex(0);
        }}
      />

      <BookmarkPopover
        popoverRef={bookmarkPopoverRef}
        supportsPopover={supportsPopover}
        fallbackOpen={bookmarkFallbackOpen}
        isLight={isLight}
        isHrd={isHrd}
        bookmarkedJobs={bookmarkedJobs}
        bookmarkedOpenCount={bookmarkedOpenCount}
        appliedJobIds={appliedJobIds}
        onToggleBookmark={toggleBookmark}
        onClearBookmarks={clearBookmarks}
        onClose={closeBookmarkPanel}
        onShowBookmarkedInGrid={() => {
          setPriorityFilter('bookmarked');
          setActiveIndex(0);
          closeBookmarkPanel();
          document.getElementById('daftar-lowongan-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
      />

      <main className="relative z-20 flex-1 flex flex-col items-center px-4 sm:px-8 pt-2 pb-12">
        <JobsCoverflowCarousel
          visibleJobs={visibleJobs}
          openVacanciesCount={openVacancies.length}
          totalVacanciesCount={vacancies.length}
          totalFilledSlots={totalFilledSlots}
          totalRemainingSlots={totalRemainingSlots}
          closingCount={closingCount}
          safeIndex={safeIndex}
          activeJob={activeJob}
          appliedJobIds={appliedJobIds}
          bookmarkedJobIds={bookmarkedJobIds}
          isLight={isLight}
          isHrd={isHrd}
          onSelectIndex={setActiveIndex}
          onOpenJob={(id) => navigate(`/jobs/${id}`)}
          onPrev={handlePrev}
          onNext={handleNext}
          onToggleBookmark={toggleBookmark}
        />

        <JobsCatalogGrid
          gridJobs={gridJobs}
          openVacanciesCount={openVacancies.length}
          totalVacanciesCount={vacancies.length}
          filterOptions={filterOptions}
          priorityFilter={priorityFilter}
          searchQuery={searchQuery}
          loading={loading}
          error={error}
          isLight={isLight}
          isHrd={isHrd}
          appliedJobIds={appliedJobIds}
          bookmarkedJobIds={bookmarkedJobIds}
          onSearchChange={setSearchQuery}
          onSelectFilter={(id) => {
            setPriorityFilter(id);
            setActiveIndex(0);
          }}
          onResetFilters={() => {
            setPriorityFilter('all');
            setSearchQuery('');
            setActiveIndex(0);
          }}
          onRefresh={() => refresh()}
          onToggleBookmark={toggleBookmark}
        />
      </main>

      <div className="relative z-20 py-3 text-center text-[11px] text-white/35">
        PT Tangga Hijau Kreasi · Portal Lowongan Kerja
      </div>
    </div>
  );
}

export default DashboardPage;
