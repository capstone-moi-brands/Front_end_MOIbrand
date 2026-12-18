import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiArrowLeft,
  FiBell,
  FiBookmark,
  FiBriefcase,
  FiCalendar,
  FiCheckCircle,
  FiChevronLeft,
  FiChevronRight,
  FiClock,
  FiLogOut,
  FiMapPin,
  FiMessageSquare,
  FiRefreshCw,
  FiSearch,
  FiTrash2,
  FiUser,
  FiUsers,
  FiX,
} from "react-icons/fi";
import {
  PRIORITY_META,
  isHrdUser,
  isVacancyPublished,
  loadHrdNotifications,
  subscribeRecruitmentSync,
} from "../data/jobs";
import { toApplicationStatusLabel } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useJobs } from "../context/JobsContext";
import { useTheme } from "../context/ThemeContext";
import ThemeSwitch from "./ThemeSwitch";

const STATUS_BADGE = {
  Masuk: "bg-sky-500/20 text-sky-200 border-sky-400/35",
  Screening: "bg-[#e87d24]/25 text-[#ffb673] border-[#e87d24]/45",
  Wawancara: "bg-amber-500/20 text-amber-200 border-amber-400/40",
  Diterima: "bg-[#6fb34c]/25 text-[#a7e883] border-[#6fb34c]/45",
  Ditolak: "bg-rose-500/20 text-rose-200 border-rose-400/35",
};

// Label status pelamar: enum backend (mis. ACCEPTED/REJECTED) dipetakan ke label
// Bahasa Indonesia; nilai yang tak dikenali dikembalikan apa adanya dengan
// fallback "Masuk" agar badge selalu tampil konsisten.
const GRID_PRIORITY_BADGE = {
  urgent: {
    label: "Sangat Dibutuhkan",
    darkClass: "bg-[#e87d24]/20 text-[#ffb673] border-[#e87d24]/45",
    lightClass: "bg-[#F4721E]/12 text-[#B84A07] border-[#F4721E]/35",
  },
  closing: {
    label: "Segera Tutup",
    darkClass: "bg-amber-500/18 text-amber-200 border-amber-400/40",
    lightClass: "bg-amber-500/15 text-amber-900 border-amber-600/35",
  },
  new: {
    label: "Baru Dibuka",
    darkClass: "bg-[#6fb34c]/20 text-[#9be276] border-[#6fb34c]/40",
    lightClass: "bg-[#2B6D2E]/12 text-[#1F5622] border-[#2B6D2E]/30",
  },
};

function statusLabel(status) {
  return toApplicationStatusLabel(status) || "Masuk";
}

function getCircularOffset(index, activeIndex, total) {
  let diff = index - activeIndex;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

function DashboardPage() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { isLight } = useTheme();
  // Data lowongan & lamaran dibagikan lewat JobsContext (dipakai juga oleh rute detail/lamaran).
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

  const [hrdNotifications, setHrdNotifications] = useState(() =>
    loadHrdNotifications(),
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [infoDrawerOpen, setInfoDrawerOpen] = useState(false);
  const [bookmarkFallbackOpen, setBookmarkFallbackOpen] = useState(false);
  const [seenNotifCount, setSeenNotifCount] = useState(
    () => loadHrdNotifications().length,
  );
  const [liveToast, setLiveToast] = useState(null);

  const prevNotifIdRef = useRef(hrdNotifications[0]?.id || null);
  const toastTimerRef = useRef(null);
  const bookmarkPopoverRef = useRef(null);

  const supportsPopover =
    typeof HTMLElement !== "undefined" &&
    Object.hasOwn(HTMLElement.prototype, "popover");

  const closeBookmarkPanel = useCallback(() => {
    if (supportsPopover) {
      bookmarkPopoverRef.current?.hidePopover?.();
    } else {
      setBookmarkFallbackOpen(false);
    }
  }, [supportsPopover]);

  const isHrd = isHrdUser(user);
  const userEmail = String(user?.email || "")
    .trim()
    .toLowerCase();

  const handleBackHome = useCallback(() => navigate("/"), [navigate]);
  const handleBackToHRD = useCallback(() => navigate("/hrd"), [navigate]);
  const handleSignOut = useCallback(async () => {
    await signOut();
    navigate("/");
  }, [navigate, signOut]);

  // Real-time HRD notifications (local channel) across browser tabs
  useEffect(() => {
    const syncNotifications = () => {
      const nextNotifs = loadHrdNotifications();
      setHrdNotifications(nextNotifs);

      const newest = nextNotifs[0];
      if (newest && newest.id !== prevNotifIdRef.current) {
        prevNotifIdRef.current = newest.id;
        const forThisUser =
          !newest.targetEmail || newest.targetEmail === userEmail;
        if (forThisUser) {
          setLiveToast(newest);
          if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
          toastTimerRef.current = setTimeout(() => setLiveToast(null), 4500);
        }
      }
    };

    const unsubscribe = subscribeRecruitmentSync(syncNotifications);
    const interval = setInterval(syncNotifications, 15000);
    return () => {
      unsubscribe();
      clearInterval(interval);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [userEmail]);

  const openVacancies = useMemo(
    () => vacancies.filter((job) => isVacancyPublished(job)),
    [vacancies],
  );

  const visibleJobs = useMemo(() => {
    if (priorityFilter === "all") return openVacancies;
    if (priorityFilter === "bookmarked") {
      return openVacancies.filter((job) =>
        bookmarkedJobIds.has(String(job.id)),
      );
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
    () =>
      openVacancies.reduce(
        (sum, job) =>
          sum + (job.filledSlot ?? job.totalSlot - job.remainingSlot),
        0,
      ),
    [openVacancies],
  );

  const urgentCount = useMemo(
    () => openVacancies.filter((job) => job.priority === "urgent").length,
    [openVacancies],
  );

  const closingCount = useMemo(
    () => openVacancies.filter((job) => job.priority === "closing").length,
    [openVacancies],
  );

  const newCount = useMemo(
    () => openVacancies.filter((job) => job.priority === "new").length,
    [openVacancies],
  );

  const bookmarkedOpenCount = useMemo(
    () =>
      openVacancies.filter((job) => bookmarkedJobIds.has(String(job.id)))
        .length,
    [openVacancies, bookmarkedJobIds],
  );

  const filterOptions = useMemo(
    () => [
      { id: "all", label: `Semua (${openVacancies.length})` },
      { id: "urgent", label: `🔥 Sangat Dibutuhkan (${urgentCount})` },
      { id: "closing", label: `⏳ Segera Tutup (${closingCount})` },
      { id: "new", label: `✨ Baru Dibuka (${newCount})` },
      { id: "bookmarked", label: `🔖 Tersimpan (${bookmarkedOpenCount})` },
    ],
    [
      openVacancies.length,
      urgentCount,
      closingCount,
      newCount,
      bookmarkedOpenCount,
    ],
  );

  const relevantNotifications = useMemo(
    () =>
      hrdNotifications.filter(
        (n) => !n.targetEmail || n.targetEmail === userEmail,
      ),
    [hrdNotifications, userEmail],
  );

  const unreadNotifCount = Math.max(
    0,
    relevantNotifications.length - seenNotifCount,
  );

  const safeIndex = activeIndex >= visibleJobs.length ? 0 : activeIndex;

  const handlePrev = useCallback(() => {
    if (!visibleJobs.length) return;
    setActiveIndex(
      (prev) => (prev - 1 + visibleJobs.length) % visibleJobs.length,
    );
  }, [visibleJobs.length]);

  const handleNext = useCallback(() => {
    if (!visibleJobs.length) return;
    setActiveIndex((prev) => (prev + 1) % visibleJobs.length);
  }, [visibleJobs.length]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        if (infoDrawerOpen) {
          setInfoDrawerOpen(false);
          return;
        }
        if (bookmarkFallbackOpen) {
          setBookmarkFallbackOpen(false);
          return;
        }
      }
      const tagName = document.activeElement?.tagName;
      if (tagName === "INPUT" || tagName === "TEXTAREA" || tagName === "SELECT")
        return;
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handlePrev, handleNext, infoDrawerOpen, bookmarkFallbackOpen]);

  const activeJob = visibleJobs[safeIndex] || openVacancies[0] || null;

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#080b06] text-white flex flex-col justify-between">
      {/* MOI Fresh Green & Espresso Brown Ambient Background */}
      <div
        className="absolute inset-0 pointer-events-none transition-all duration-500"
        style={{
          background: isLight
            ? "radial-gradient(ellipse 65% 60% at 18% 86%, rgba(244, 114, 30, 0.2) 0%, transparent 62%), radial-gradient(ellipse 65% 58% at 82% 18%, rgba(77, 96, 128, 0.22) 0%, transparent 64%), radial-gradient(ellipse 42% 42% at 50% 50%, rgba(0, 174, 239, 0.08) 0%, transparent 70%), linear-gradient(145deg, #F5EDE4 0%, #E9D9CA 52%, #E2CFC0 100%)"
            : "radial-gradient(ellipse 65% 60% at 18% 86%, rgba(102, 56, 18, 0.52) 0%, transparent 62%), radial-gradient(ellipse 65% 58% at 82% 18%, rgba(34, 64, 22, 0.54) 0%, transparent 64%), linear-gradient(145deg, #091007 0%, #14120c 50%, #070604 100%)",
        }}
      />

      {/* Active card ambient spotlight */}
      <div
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[360px] rounded-full blur-[130px] pointer-events-none transition-colors duration-700 ${
          isLight ? "opacity-38" : "opacity-100"
        }`}
        style={{ background: activeJob?.accent || "rgba(111, 179, 76, 0.25)" }}
      />

      {/* Real-Time HRD Toast */}
      <AnimatePresence>
        {liveToast && !infoDrawerOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14, scale: 0.95 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-16 right-4 sm:right-8 z-[65] w-[calc(100%-2rem)] max-w-[380px] rounded-2xl p-3.5 text-white border border-white/20 backdrop-blur-2xl shadow-2xl"
            style={{
              background: isLight
                ? "linear-gradient(145deg, rgba(253, 249, 244, 0.97) 0%, rgba(233, 217, 202, 0.96) 100%)"
                : "linear-gradient(145deg, rgba(26, 32, 20, 0.88) 0%, rgba(12, 15, 10, 0.9) 100%)",
            }}
          >
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-[#e87d24]/25 border border-[#ef9c44]/45 flex items-center justify-center shrink-0 mt-0.5">
                <FiBell size={14} className="text-[#ef9c44]" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-white truncate">
                    {liveToast.title}
                  </p>
                  <button
                    type="button"
                    onClick={() => setLiveToast(null)}
                    aria-label="Tutup notifikasi HRD"
                    className="text-white/50 hover:text-white cursor-pointer"
                  >
                    <FiX size={13} />
                  </button>
                </div>
                <p className="text-[11px] text-white/80 leading-snug mt-0.5">
                  {liveToast.message}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Navigation */}
      <header className="relative z-30 max-w-[1360px] w-full mx-auto px-6 sm:px-10 py-3.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleBackHome}
            className="btn-glass inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium text-white cursor-pointer"
          >
            <FiArrowLeft size={14} />
            Beranda MOI Fresh
          </button>
          {isHrd && (
            <button
              type="button"
              onClick={handleBackToHRD}
              className="btn-orange inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold text-white cursor-pointer"
            >
              Kembali ke Dashboard HRD
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <ThemeSwitch size="sm" />
          <button
            type="button"
            onClick={() => {
              closeBookmarkPanel();
              setInfoDrawerOpen((prev) => !prev);
              setLiveToast(null);
              setSeenNotifCount(relevantNotifications.length);
              // Selalu ambil status & pesan terbaru langsung dari API backend saat
              // panel dibuka (bukan hanya dari cache/localStorage yang mungkin basi).
              refresh();
            }}
            className="relative btn-glass inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-white cursor-pointer"
          >
            <FiBell size={13} className="text-[#ef9c44]" />
            <span className="hidden sm:inline">Info HRD</span>
            {myApplications.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-[#6fb34c]/25 text-[#a7e883] text-[10px] font-semibold">
                {myApplications.length} Lamaran
              </span>
            )}
            {unreadNotifCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#e87d24] text-[9px] font-bold text-white flex items-center justify-center shadow">
                {unreadNotifCount}
              </span>
            )}
          </button>

          {user && (
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.07] border border-white/15 text-xs font-medium text-white backdrop-blur-md">
              <FiUser size={13} className="text-[#ef9c44]" />
              {user?.name || "Member MOI"}
            </span>
          )}

          <button
            type="button"
            popoverTarget={supportsPopover ? "bookmark-panel" : undefined}
            aria-label={`Bookmark lamaran (${bookmarkedJobs.length})`}
            aria-expanded={!supportsPopover ? bookmarkFallbackOpen : undefined}
            onClick={() => {
              setInfoDrawerOpen(false);
              if (!supportsPopover) {
                setBookmarkFallbackOpen((prev) => !prev);
              }
            }}
            className="relative btn-glass inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-white cursor-pointer"
          >
            <FiBookmark
              size={13}
              aria-hidden="true"
              className="text-[#ef9c44]"
              fill={bookmarkedJobs.length > 0 ? "currentColor" : "none"}
            />
            <span className="hidden sm:inline">Bookmark</span>
            {bookmarkedJobs.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-[#e87d24]/25 text-[#ffb673] text-[10px] font-semibold">
                {bookmarkedJobs.length}
              </span>
            )}
          </button>

          {user ? (
            <button
              type="button"
              onClick={handleSignOut}
              className="btn-glass inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-white/90 cursor-pointer"
            >
              <FiLogOut size={13} />
              Sign Out
            </button>
          ) : (
            <Link
              to="/login"
              className="btn-orange inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-white cursor-pointer"
            >
              Sign In
            </Link>
          )}
        </div>
      </header>

      {/* Indikator loading / error minimal */}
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

      {/* Info HRD & Status Lamaran Saya (Real-Time Drawer) */}
      <AnimatePresence>
        {infoDrawerOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="fixed top-16 right-4 sm:right-10 z-50 w-[calc(100%-2rem)] max-w-[400px] max-h-[75vh] overflow-y-auto rounded-3xl border border-white/20 p-5 text-white backdrop-blur-2xl shadow-2xl space-y-4"
            style={{
              background: isLight
                ? "linear-gradient(145deg, rgba(253, 249, 244, 0.98) 0%, rgba(233, 217, 202, 0.97) 100%)"
                : "linear-gradient(145deg, rgba(22, 26, 18, 0.92) 0%, rgba(10, 12, 8, 0.94) 100%)",
            }}
          >
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <div className="flex items-center gap-2">
                <FiBell size={14} className="text-[#ef9c44]" />
                <h3 className="text-sm font-semibold text-white">
                  Info Real-Time dari HRD
                </h3>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => refresh()}
                  title="Muat ulang status & pesan terbaru dari server"
                  className="inline-flex items-center gap-1 px-2.5 h-7 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-[10.5px] font-medium text-white/80 cursor-pointer"
                >
                  <FiRefreshCw size={12} />
                  Muat Ulang
                </button>
                <button
                  type="button"
                  onClick={() => setInfoDrawerOpen(false)}
                  className="w-7 h-7 rounded-full bg-white/[0.08] hover:bg-white/[0.15] flex items-center justify-center text-white/75 cursor-pointer"
                  aria-label="Tutup panel info"
                >
                  <FiX size={13} />
                </button>
              </div>
            </div>

            {/* Status Lamaran Milik Akun Ini */}
            <div className="space-y-2">
              <p className="text-[10.5px] uppercase tracking-wider text-white/50 font-semibold">
                Status Lamaran Saya ({myApplications.length})
              </p>
              {myApplications.length === 0 ? (
                <p className="text-xs text-white/55 bg-white/[0.04] rounded-xl p-3 border border-white/10">
                  Belum ada lamaran dari akun{" "}
                  <span className="text-white/80">{user?.email || "ini"}</span>.
                </p>
              ) : (
                myApplications.map((app) => (
                  <div
                    key={app.id}
                    className="p-3 rounded-2xl bg-white/[0.06] border border-white/12 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white truncate">
                          {app.jobTitle}
                        </p>
                        <p className="text-[10.5px] text-white/55">
                          {app.brandName} · Dikirim {app.submittedAt}
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${
                          STATUS_BADGE[statusLabel(app.status)] ||
                          STATUS_BADGE.Masuk
                        }`}
                      >
                        {statusLabel(app.status)}
                      </span>
                    </div>
                    {app.hrdNote && (
                      <div className="p-2 rounded-xl bg-white/[0.05] border border-white/10 text-[11px] text-[#ffd49e] flex items-start gap-1.5">
                        <FiMessageSquare
                          size={12}
                          className="shrink-0 mt-0.5 text-[#ef9c44]"
                        />
                        <span>{app.hrdNote}</span>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Lowongan Segera Tutup Aktif */}
            {closingCount > 0 && (
              <div className="space-y-2 pt-2 border-t border-white/10">
                <p className="text-[10.5px] uppercase tracking-wider text-amber-200/80 font-semibold">
                  ⏳ Lowongan Segera Tutup ({closingCount})
                </p>
                <div className="space-y-1.5">
                  {openVacancies
                    .filter((v) => v.priority === "closing")
                    .map((job) => (
                      <button
                        key={job.id}
                        type="button"
                        onClick={() => {
                          setInfoDrawerOpen(false);
                          setPriorityFilter("closing");
                          setActiveIndex(0);
                        }}
                        className="w-full text-left p-2.5 rounded-xl bg-amber-500/12 hover:bg-amber-500/20 border border-amber-400/30 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <span className="text-xs font-medium text-white truncate">
                          {job.roleTitle}
                        </span>
                        <span className="text-[10.5px] text-amber-200 shrink-0">
                          Sisa {job.remainingSlot} · {job.deadline}
                        </span>
                      </button>
                    ))}
                </div>
              </div>
            )}

            {/* Feed Notifikasi HRD Terbaru */}
            <div className="space-y-2 pt-2 border-t border-white/10">
              <p className="text-[10.5px] uppercase tracking-wider text-white/50 font-semibold">
                Notifikasi &amp; Pembaruan HRD
              </p>
              {relevantNotifications.length === 0 ? (
                <p className="text-xs text-white/55">
                  Belum ada pembaruan terbaru dari HRD.
                </p>
              ) : (
                <div className="space-y-2">
                  {relevantNotifications.slice(0, 6).map((n) => (
                    <div
                      key={n.id}
                      className="p-2.5 rounded-xl bg-white/[0.05] border border-white/10 space-y-0.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-[#ef9c44] inline-flex items-center gap-1">
                          <FiCheckCircle size={11} />
                          {n.title}
                        </span>
                        <span className="text-[10px] text-white/45">
                          {n.timeLabel}
                        </span>
                      </div>
                      <p className="text-[11px] text-white/80 leading-snug">
                        {n.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bookmark Lamaran Popover Panel */}
      <div
        id="bookmark-panel"
        ref={bookmarkPopoverRef}
        popover={supportsPopover ? "auto" : undefined}
        data-fallback-open={
          !supportsPopover && bookmarkFallbackOpen ? "true" : undefined
        }
        aria-label="Daftar bookmark lamaran"
        className="bookmark-popover z-50 rounded-3xl border border-white/20 p-5 text-white backdrop-blur-2xl shadow-2xl"
        style={{
          background: isLight
            ? "linear-gradient(145deg, rgba(253, 249, 244, 0.98) 0%, rgba(233, 217, 202, 0.97) 100%)"
            : "linear-gradient(145deg, rgba(22, 26, 18, 0.92) 0%, rgba(10, 12, 8, 0.94) 100%)",
        }}
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <div className="flex items-center gap-2">
              <FiBookmark
                size={14}
                aria-hidden="true"
                className="text-[#ef9c44]"
                fill={bookmarkedJobs.length > 0 ? "currentColor" : "none"}
              />
              <h3 className="text-sm font-semibold text-white">
                Bookmark Lamaran ({bookmarkedJobs.length})
              </h3>
            </div>
            <div className="flex items-center gap-1.5">
              {bookmarkedJobs.length > 0 && (
                <button
                  type="button"
                  onClick={clearBookmarks}
                  className="inline-flex items-center gap-1 px-2.5 h-7 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-[10.5px] font-medium text-white/80 cursor-pointer"
                >
                  <FiTrash2 size={11} aria-hidden="true" />
                  Hapus Semua
                </button>
              )}
              <button
                type="button"
                onClick={closeBookmarkPanel}
                className="w-7 h-7 rounded-full bg-white/[0.08] hover:bg-white/[0.15] flex items-center justify-center text-white/75 cursor-pointer"
                aria-label="Tutup panel bookmark"
              >
                <FiX size={13} aria-hidden="true" />
              </button>
            </div>
          </div>

          {bookmarkedJobs.length === 0 ? (
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 text-center space-y-1.5">
              <p className="text-xs font-medium text-white/85">
                Belum ada lamaran yang di-bookmark
              </p>
              <p className="text-[11px] text-white/55 leading-relaxed">
                Klik ikon bookmark pada kartu lowongan atau halaman detail untuk
                menyimpannya di sini.
              </p>
            </div>
          ) : (
            <>
              <ul className="space-y-2.5">
                {bookmarkedJobs.map((job) => {
                  const isApplied = appliedJobIds.has(String(job.id));
                  const isPublished = isVacancyPublished(job);

                  return (
                    <li
                      key={job.id}
                      className="p-3 rounded-2xl bg-white/[0.06] border border-white/12 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-white/95 flex items-center justify-center p-1 shrink-0">
                            <img
                              src={job.logo}
                              alt={job.name}
                              width={28}
                              height={28}
                              className="max-h-7 w-auto object-contain"
                            />
                          </div>
                          <div className="min-w-0">
                            <Link
                              to={`/jobs/${job.id}`}
                              onClick={closeBookmarkPanel}
                              className="block text-xs font-semibold text-white hover:text-[#ef9c44] truncate transition-colors"
                            >
                              {job.roleTitle}
                            </Link>
                            <p className="text-[11px] text-white/60 truncate">
                              {job.name} · {job.workType || "Full-time"}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleBookmark(job.id)}
                          aria-label={`Hapus bookmark ${job.roleTitle}`}
                          className="w-7 h-7 rounded-full bg-white/[0.08] hover:bg-rose-500/20 flex items-center justify-center text-white/65 hover:text-rose-300 shrink-0 cursor-pointer transition-colors"
                        >
                          <FiX size={13} aria-hidden="true" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
                        {isApplied ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#6fb34c]/20 text-[#9be276] border border-[#6fb34c]/35">
                            <FiCheckCircle size={10} aria-hidden="true" />
                            Sudah Dilamar
                          </span>
                        ) : !isPublished ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-500/20 text-rose-200 border border-rose-400/35">
                            Ditutup
                          </span>
                        ) : (
                          <span className="text-[10.5px] text-white/65">
                            Sisa {job.remainingSlot} slot · {job.deadline}
                          </span>
                        )}

                        <div className="flex items-center gap-1.5 shrink-0">
                          <Link
                            to={`/jobs/${job.id}`}
                            onClick={closeBookmarkPanel}
                            className="px-2.5 py-1 rounded-full bg-white/[0.08] hover:bg-white/[0.16] text-[10.5px] font-medium text-white transition-colors"
                          >
                            Detail
                          </Link>
                          {isPublished &&
                            !isApplied &&
                            (isHrd ? (
                              <button
                                type="button"
                                disabled
                                title="Fitur lamar dinonaktifkan untuk role HR"
                                className="px-2.5 py-1 rounded-full bg-white/10 text-[10.5px] font-semibold text-white/45 cursor-not-allowed"
                              >
                                Lamar
                              </button>
                            ) : (
                              <Link
                                to={`/jobs/${job.id}/apply`}
                                onClick={closeBookmarkPanel}
                                className="px-2.5 py-1 rounded-full bg-[#e87d24] hover:bg-[#d56d17] text-[10.5px] font-semibold text-white transition-colors"
                              >
                                Lamar
                              </Link>
                            ))}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {bookmarkedOpenCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setPriorityFilter("bookmarked");
                    setActiveIndex(0);
                    closeBookmarkPanel();
                    document
                      .getElementById("daftar-lowongan-grid")
                      ?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className="w-full py-2 px-3 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 text-xs font-medium text-white cursor-pointer transition-colors"
                >
                  Tampilkan di Daftar Lowongan ({bookmarkedOpenCount})
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Main Carousel Stage + Grid Directory */}
      <main className="relative z-20 flex-1 flex flex-col items-center px-4 sm:px-8 pt-2 pb-12">
        <section
          aria-label="Sorotan lowongan 3D"
          className="w-full flex flex-col items-center justify-center"
        >
          <div className="text-center mb-3 space-y-2">
            <span className="block text-[11px] uppercase tracking-[0.22em] text-[#ef9c44] font-semibold">
              Portal Lowongan Kerja
            </span>

            {/* Summary Pill (100% Real-Time from Admin HRD) */}
            <div className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-1.5 rounded-full bg-white/[0.06] border border-white/12 backdrop-blur-md text-[11px] text-white/80">
              <span>
                <strong className="text-white">{openVacancies.length}</strong>{" "}
                dari {vacancies.length} Posisi Dibuka
              </span>
              <span className="text-white/30">·</span>
              <span>
                <strong className="text-[#ffb673]">{totalFilledSlots}</strong>{" "}
                Sudah Terisi
              </span>
              <span className="text-white/30">·</span>
              <span>
                <strong className="text-[#9be276]">
                  {totalRemainingSlots}
                </strong>{" "}
                Slot Tersisa
              </span>
              <span className="text-white/30">·</span>
              <span>
                <strong className="text-amber-200">{closingCount}</strong>{" "}
                Segera Tutup
              </span>
            </div>
          </div>

          {/* 3D Coverflow Glassy Carousel */}
          <div
            className="relative w-full max-w-[920px] h-[365px] sm:h-[385px] flex items-center justify-center"
            style={{ perspective: "1200px" }}
          >
            {visibleJobs.length === 0 ? (
              <div className="px-6 py-8 rounded-3xl bg-white/[0.06] border border-white/15 backdrop-blur-xl text-center max-w-md">
                <p className="text-sm font-semibold text-white">
                  {openVacancies.length === 0
                    ? "Belum ada lowongan kerja"
                    : "Belum ada lowongan pada kategori ini"}
                </p>
                <p className="text-xs text-white/60 mt-1">
                  {openVacancies.length === 0
                    ? "Lowongan akan tampil di sini setelah HRD mempublikasikannya."
                    : "Silakan pilih filter lain atau periksa kembali nanti."}
                </p>
              </div>
            ) : (
              visibleJobs.map((job, idx) => {
                const offset = getCircularOffset(
                  idx,
                  safeIndex,
                  visibleJobs.length,
                );
                const isCenter = offset === 0;
                const isAdjacent = Math.abs(offset) === 1;
                const priorityInfo =
                  PRIORITY_META[job.priority] || PRIORITY_META.new;
                const filledSlot =
                  job.filledSlot ??
                  Math.max(0, job.totalSlot - job.remainingSlot);
                const filledPct = Math.round(
                  (filledSlot / Math.max(1, job.totalSlot)) * 100,
                );
                const isApplied = appliedJobIds.has(String(job.id));
                const isBookmarked = bookmarkedJobIds.has(String(job.id));

                const translateX = offset * 215;
                const scale = isCenter ? 1 : isAdjacent ? 0.84 : 0.7;
                const rotateY = offset * -16;
                const opacity = isCenter ? 1 : isAdjacent ? 0.72 : 0.32;
                const zIndex = isCenter ? 30 : isAdjacent ? 20 : 10;

                return (
                  <motion.div
                    key={job.id}
                    onClick={() => {
                      if (isCenter) {
                        navigate(`/jobs/${job.id}`);
                      } else {
                        setActiveIndex(idx);
                      }
                    }}
                    drag="x"
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.18}
                    onDragEnd={(_, info) => {
                      if (info.offset.x < -45) handleNext();
                      else if (info.offset.x > 45) handlePrev();
                    }}
                    animate={{
                      x: translateX,
                      scale,
                      rotateY,
                      opacity,
                    }}
                    transition={{
                      duration: 0.52,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    style={{
                      zIndex,
                      transformStyle: "preserve-3d",
                      borderColor: isCenter
                        ? job.borderGlow
                        : isLight
                          ? "rgba(77, 96, 128, 0.22)"
                          : "rgba(255, 255, 255, 0.16)",
                      background: isLight
                        ? isCenter
                          ? "linear-gradient(145deg, rgba(253, 249, 244, 0.97) 0%, rgba(244, 232, 220, 0.95) 60%, rgba(253, 242, 230, 0.96) 100%)"
                          : "linear-gradient(145deg, rgba(253, 249, 244, 0.86) 0%, rgba(233, 217, 202, 0.82) 100%)"
                        : isCenter
                          ? "linear-gradient(145deg, rgba(255, 255, 255, 0.14) 0%, rgba(24, 22, 16, 0.78) 55%, rgba(255, 255, 255, 0.08) 100%)"
                          : "linear-gradient(145deg, rgba(255, 255, 255, 0.07) 0%, rgba(16, 16, 12, 0.72) 100%)",
                      boxShadow: isLight
                        ? isCenter
                          ? `0 22px 52px rgba(77, 96, 128, 0.2), 0 0 28px ${job.accent}, inset 0 1.5px 1px rgba(255, 255, 255, 1)`
                          : "0 12px 30px rgba(77, 96, 128, 0.13)"
                        : isCenter
                          ? `0 24px 60px rgba(0, 0, 0, 0.72), 0 0 36px ${job.accent}, inset 0 1.5px 1px rgba(255, 255, 255, 0.35)`
                          : "0 14px 36px rgba(0, 0, 0, 0.55)",
                    }}
                    className="absolute w-[265px] sm:w-[305px] h-[355px] sm:h-[375px] rounded-3xl border backdrop-blur-xl p-4 flex flex-col justify-between cursor-pointer select-none will-change-transform"
                  >
                    {/* Top Frosted Logo Stage */}
                    <div className="relative h-[96px] rounded-2xl bg-white/[0.94] flex items-center justify-center p-3 shadow-inner overflow-hidden shrink-0">
                      <div
                        className="absolute inset-0 opacity-20 pointer-events-none"
                        style={{
                          background: `radial-gradient(circle at 50% 50%, ${job.accent}, transparent 70%)`,
                        }}
                      />
                      <button
                        type="button"
                        aria-pressed={isBookmarked}
                        aria-label={
                          isBookmarked
                            ? `Hapus bookmark ${job.roleTitle}`
                            : `Simpan bookmark ${job.roleTitle}`
                        }
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleBookmark(job.id);
                        }}
                        className={`absolute top-2 right-2 z-20 w-8 h-8 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
                          isBookmarked
                            ? "bg-[#e87d24] border-[#ffbe78] text-white shadow-sm"
                            : "bg-black/10 hover:bg-black/20 border-black/10 text-[#223047]"
                        }`}
                      >
                        <FiBookmark
                          size={14}
                          aria-hidden="true"
                          fill={isBookmarked ? "currentColor" : "none"}
                        />
                      </button>
                      <img
                        src={job.logo}
                        alt={job.name}
                        draggable={false}
                        className="relative z-10 max-h-[58px] max-w-[150px] w-auto object-contain"
                      />
                    </div>

                    {/* Bottom Job Details */}
                    <div className="pt-2.5 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h2 className="font-serif-display text-[15px] sm:text-base font-semibold text-white leading-snug line-clamp-2">
                            {job.roleTitle}
                          </h2>
                        </div>
                        <p className="text-[11px] font-medium text-white/75 mt-0.5">
                          {job.name} · {job.company}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-md text-[10px] font-semibold border ${priorityInfo.pillClass}`}
                          >
                            {priorityInfo.label}
                          </span>
                          {isApplied && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-semibold border bg-[#6fb34c]/20 text-[#9be276] border-[#6fb34c]/35">
                              <FiCheckCircle size={10} />
                              Sudah Dilamar
                            </span>
                          )}
                        </div>

                        {/* Slot Kuota PT */}
                        <div className="mt-2.5 space-y-1">
                          <div className="flex items-center justify-between text-[10.5px]">
                            <span className="inline-flex items-center gap-1 text-white/80 font-medium">
                              <FiUsers size={11} className="text-[#6fb34c]" />
                              Terisi{" "}
                              <strong className="text-[#ffb673]">
                                {filledSlot}/{job.totalSlot}
                              </strong>{" "}
                              · Sisa{" "}
                              <strong className="text-[#9be276]">
                                {job.remainingSlot}
                              </strong>
                            </span>
                            <span className="inline-flex items-center gap-1 text-white/60">
                              <FiCalendar
                                size={10}
                                className="text-[#ef9c44]"
                              />
                              {job.deadline}
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#6fb34c] to-[#ef9c44]"
                              style={{ width: `${Math.max(8, filledPct)}%` }}
                            />
                          </div>
                        </div>

                        <div className="mt-2.5 space-y-1 text-[10.5px] text-white/70">
                          <div className="flex items-center gap-1.5">
                            <FiBriefcase
                              size={11}
                              className="text-[#ef9c44] shrink-0"
                            />
                            <span>{job.workType}</span>
                          </div>
                          <div className="flex items-start gap-1.5">
                            <FiMapPin
                              size={11}
                              className="text-[#ef9c44] shrink-0 mt-0.5"
                            />
                            <span className="leading-snug line-clamp-2">
                              {job.address}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px]">
                        <span className="text-white/45">{job.postedAt}</span>
                        {isCenter && (
                          <span
                            className={
                              isApplied
                                ? "text-[#9be276] font-semibold"
                                : "text-[#ef9c44] font-semibold"
                            }
                          >
                            {isApplied
                              ? "Sudah dilamar ✓"
                              : isHrd
                                ? "Lihat detail lowongan →"
                                : "Klik untuk melamar →"}
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>

          {/* Bottom Controls */}
          {visibleJobs.length > 0 && activeJob && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Kartu sebelumnya"
                  className="btn-glass w-11 h-11 rounded-full flex items-center justify-center text-white cursor-pointer"
                >
                  <FiChevronLeft size={18} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Kartu berikutnya"
                  className="btn-glass w-11 h-11 rounded-full flex items-center justify-center text-white cursor-pointer"
                >
                  <FiChevronRight size={18} aria-hidden="true" />
                </button>
              </div>

              <div className="inline-flex items-center gap-4 px-5 py-2 rounded-full bg-white/[0.06] border border-white/15 backdrop-blur-xl shadow-lg">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-white/90 flex items-center justify-center p-1">
                    <img
                      src={activeJob.logo}
                      alt={activeJob.name}
                      width={20}
                      height={20}
                      className="max-h-5 w-auto object-contain"
                    />
                  </div>
                  <span className="text-xs font-semibold text-white max-w-[170px] truncate">
                    {activeJob.roleTitle}
                  </span>
                </div>

                <div className="h-4 w-[1px] bg-white/15" />

                <div className="flex items-center gap-1.5">
                  {visibleJobs.map((b, idx) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Pilih ${b.roleTitle}`}
                      className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                        idx === safeIndex
                          ? isLight
                            ? "w-6 bg-[#F4721E]"
                            : "w-6 bg-[#ef9c44]"
                          : isLight
                            ? "w-2 bg-[#4D6080]/30 hover:bg-[#4D6080]/55"
                            : "w-2 bg-white/30 hover:bg-white/55"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Grid View Below 3D Slider */}
        <section
          id="daftar-lowongan-grid"
          aria-labelledby="jobs-grid-heading"
          className="w-full max-w-[1220px] mx-auto mt-12 sm:mt-16 pt-8 sm:pt-10 border-t border-white/12 space-y-6"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p
                className={`text-xs font-semibold uppercase tracking-[0.16em] ${
                  isLight ? "text-[#C95208]" : "text-[#ef9c44]"
                }`}
              >
                Direktori Lowongan
              </p>
              <h2
                id="jobs-grid-heading"
                className="font-serif-display text-2xl sm:text-3xl font-semibold text-white leading-tight"
              >
                Semua Posisi Terbuka
              </h2>
              <p className="text-xs sm:text-sm text-white/70">
                Menampilkan{" "}
                <strong className="text-white">{gridJobs.length}</strong> dari{" "}
                <strong className="text-white">{openVacancies.length}</strong>{" "}
                lowongan aktif.{" "}
                {isHrd
                  ? "Mode preview HR — fitur lamar dinonaktifkan untuk akun role HR."
                  : "Pilih posisi untuk membaca detail atau langsung melamar."}
              </p>
            </div>

            <search className="w-full lg:w-[360px]">
              <label htmlFor="jobs-grid-search" className="sr-only">
                Cari posisi, brand, atau lokasi penempatan
              </label>
              <div className="relative">
                <FiSearch
                  size={15}
                  aria-hidden="true"
                  className={`absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                    isLight ? "text-[#4D6080]" : "text-white/55"
                  }`}
                />
                <input
                  id="jobs-grid-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari posisi, brand, atau lokasi..."
                  className={`w-full min-h-[44px] pl-10 pr-10 py-2 rounded-xl border text-xs sm:text-sm focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 ${
                    isLight
                      ? "bg-[#FDF9F4] border-[#4D6080]/30 text-[#223047] placeholder:text-[#4D6080]/70 focus-visible:outline-[#F4721E] focus:border-[#F4721E]"
                      : "bg-[#12160e] border-white/20 text-white placeholder:text-white/55 focus-visible:outline-[#ef9c44] focus:border-[#ef9c44]"
                  }`}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Hapus kata kunci pencarian"
                    className={`absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center cursor-pointer ${
                      isLight
                        ? "text-[#4D6080] hover:bg-[#4D6080]/10 hover:text-[#223047]"
                        : "text-white/65 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <FiX size={15} aria-hidden="true" />
                  </button>
                )}
              </div>
            </search>
          </div>

          {/* Filter Chips with Live Counts */}
          <div
            role="group"
            aria-label="Filter kategori lowongan"
            className="flex flex-wrap items-center gap-2"
          >
            {filterOptions.map((opt) => {
              const active = priorityFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setPriorityFilter(opt.id);
                    setActiveIndex(0);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer border ${
                    active
                      ? "bg-[#e87d24] text-white border-[#ffbe78]/60 shadow-[0_4px_14px_rgba(232,125,36,0.35)]"
                      : "bg-white/[0.05] text-white/70 border-white/10 hover:bg-white/[0.1] hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Grid States: Loading, Error, Empty, or Card Grid */}
          {loading && vacancies.length === 0 ? (
            <div
              role="status"
              className={`rounded-2xl border p-8 text-center space-y-2 ${
                isLight
                  ? "bg-[#FDF9F4] border-[#4D6080]/20 text-[#223047]"
                  : "bg-[#12160e] border-white/12 text-white"
              }`}
            >
              <span className="inline-block w-5 h-5 rounded-full border-2 border-current/25 border-t-[#e87d24] animate-spin" />
              <p className="text-sm font-semibold">
                Memuat daftar lowongan kerja…
              </p>
              <p className="text-xs text-white/65">
                Menghubungkan ke server lowongan PT Tangga Hijau Kreasi.
              </p>
            </div>
          ) : error && gridJobs.length === 0 ? (
            <div
              role="alert"
              className={`rounded-2xl border p-8 text-center space-y-3 ${
                isLight
                  ? "bg-rose-50 border-rose-200 text-rose-900"
                  : "bg-rose-950/40 border-rose-400/35 text-rose-100"
              }`}
            >
              <p className="text-sm font-semibold">
                Gagal memuat daftar lowongan
              </p>
              <p className="text-xs opacity-85">{error}</p>
              <button
                type="button"
                onClick={() => refresh()}
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2 rounded-xl bg-[#e87d24] hover:bg-[#d56d17] text-xs font-semibold text-white cursor-pointer"
              >
                <FiRefreshCw size={14} aria-hidden="true" />
                Coba Muat Ulang
              </button>
            </div>
          ) : gridJobs.length === 0 ? (
            <div
              className={`rounded-2xl border p-8 text-center space-y-3 ${
                isLight
                  ? "bg-[#FDF9F4] border-[#4D6080]/20 text-[#223047]"
                  : "bg-[#12160e] border-white/12 text-white"
              }`}
            >
              <p className="text-sm font-semibold">
                {openVacancies.length === 0
                  ? "Belum ada lowongan kerja yang dibuka"
                  : "Tidak ada lowongan yang sesuai dengan filter saat ini"}
              </p>
              <p className="text-xs text-white/65 max-w-md mx-auto">
                {openVacancies.length === 0
                  ? "Lowongan akan tampil di daftar ini setelah dipublikasikan oleh tim HRD."
                  : "Ubah kata kunci pencarian atau tampilkan kembali seluruh kategori lowongan."}
              </p>
              {(priorityFilter !== "all" || searchQuery.trim() !== "") && (
                <button
                  type="button"
                  onClick={() => {
                    setPriorityFilter("all");
                    setSearchQuery("");
                    setActiveIndex(0);
                  }}
                  className={`inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                    isLight
                      ? "bg-[#4D6080] hover:bg-[#3d4e69] border-[#4D6080] text-white"
                      : "bg-white/10 hover:bg-white/16 border-white/20 text-white"
                  }`}
                >
                  Tampilkan Semua Lowongan
                </button>
              )}
            </div>
          ) : (
            <div className="jobs-grid">
              {gridJobs.map((job) => {
                const priorityBadge =
                  GRID_PRIORITY_BADGE[job.priority] || GRID_PRIORITY_BADGE.new;
                const filledSlot =
                  job.filledSlot ??
                  Math.max(0, job.totalSlot - job.remainingSlot);
                const filledPct = Math.round(
                  (filledSlot / Math.max(1, job.totalSlot)) * 100,
                );
                const isApplied = appliedJobIds.has(String(job.id));
                const isBookmarked = bookmarkedJobIds.has(String(job.id));
                const visibleSkills = Array.isArray(job.skills)
                  ? job.skills.slice(0, 3)
                  : [];

                return (
                  <article
                    key={job.id}
                    className={`jobs-grid-card rounded-2xl border p-5 ${
                      isLight
                        ? "bg-[#FDF9F4] border-[#4D6080]/22 hover:border-[#F4721E]/70 shadow-sm hover:shadow-md"
                        : "bg-[#12160e] border-white/12 hover:border-[#ef9c44]/65 shadow-sm"
                    }`}
                  >
                    {/* Card Header Region */}
                    <header className="space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <div
                          className={`h-11 px-3 rounded-xl flex items-center justify-center shrink-0 ${
                            isLight
                              ? "bg-white border border-[#4D6080]/15"
                              : "bg-white/[0.95]"
                          }`}
                        >
                          <img
                            src={job.logo}
                            alt={job.name}
                            width={108}
                            height={36}
                            loading="lazy"
                            className="max-h-7 w-auto object-contain"
                          />
                        </div>
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          <span
                            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border ${
                              isLight
                                ? priorityBadge.lightClass
                                : priorityBadge.darkClass
                            }`}
                          >
                            {priorityBadge.label}
                          </span>
                          {isApplied && (
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold border ${
                                isLight
                                  ? "bg-[#2B6D2E]/12 text-[#1F5622] border-[#2B6D2E]/30"
                                  : "bg-[#6fb34c]/20 text-[#9be276] border-[#6fb34c]/40"
                              }`}
                            >
                              <FiCheckCircle size={11} aria-hidden="true" />
                              Sudah Dilamar
                            </span>
                          )}
                          <button
                            type="button"
                            aria-pressed={isBookmarked}
                            aria-label={
                              isBookmarked
                                ? `Hapus bookmark ${job.roleTitle}`
                                : `Simpan bookmark ${job.roleTitle}`
                            }
                            onClick={() => toggleBookmark(job.id)}
                            className={`inline-flex items-center justify-center w-8 h-8 rounded-lg border transition-colors cursor-pointer ${
                              isBookmarked
                                ? isLight
                                  ? "bg-[#F4721E]/15 border-[#F4721E]/45 text-[#C95208]"
                                  : "bg-[#e87d24]/25 border-[#ef9c44]/55 text-[#ffb673]"
                                : isLight
                                  ? "bg-[#4D6080]/8 hover:bg-[#4D6080]/15 border-[#4D6080]/20 text-[#4D6080]"
                                  : "bg-white/[0.06] hover:bg-white/[0.12] border-white/15 text-white/75"
                            }`}
                          >
                            <FiBookmark
                              size={14}
                              aria-hidden="true"
                              fill={isBookmarked ? "currentColor" : "none"}
                            />
                          </button>
                        </div>
                      </div>

                      <div>
                        <h3 className="font-serif-display text-lg font-semibold text-white leading-snug">
                          <Link
                            to={`/jobs/${job.id}`}
                            className={`jobs-card-link transition-colors ${
                              isLight
                                ? "hover:text-[#C95208]"
                                : "hover:text-[#ef9c44]"
                            }`}
                          >
                            {job.roleTitle}
                          </Link>
                        </h3>
                        <p className="text-xs text-white/70 mt-1">
                          {job.name} · {job.department || job.company}
                        </p>
                      </div>
                    </header>

                    {/* Card Content Region */}
                    <div className="space-y-3">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="inline-flex items-center gap-1.5 text-white/80 font-medium">
                            <FiUsers
                              size={13}
                              aria-hidden="true"
                              className={
                                isLight ? "text-[#2B6D2E]" : "text-[#9be276]"
                              }
                            />
                            Terisi{" "}
                            <strong
                              className={
                                isLight ? "text-[#C95208]" : "text-[#ffb673]"
                              }
                            >
                              {filledSlot}/{job.totalSlot}
                            </strong>{" "}
                            · Sisa{" "}
                            <strong
                              className={
                                isLight ? "text-[#1F5622]" : "text-[#9be276]"
                              }
                            >
                              {job.remainingSlot}
                            </strong>
                          </span>
                          {job.deadline && (
                            <span className="inline-flex items-center gap-1 text-white/65 shrink-0">
                              <FiCalendar
                                size={12}
                                aria-hidden="true"
                                className={
                                  isLight ? "text-[#C95208]" : "text-[#ef9c44]"
                                }
                              />
                              {job.deadline}
                            </span>
                          )}
                        </div>
                        <div
                          className={`h-1.5 w-full rounded-full overflow-hidden ${
                            isLight ? "bg-[#4D6080]/15" : "bg-white/10"
                          }`}
                        >
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#6fb34c] to-[#ef9c44]"
                            style={{ width: `${Math.max(8, filledPct)}%` }}
                          />
                        </div>
                      </div>

                      <dl className="space-y-1.5 text-xs text-white/75">
                        {job.workType && (
                          <div className="flex items-center gap-2">
                            <dt className="sr-only">Tipe kerja</dt>
                            <FiBriefcase
                              size={13}
                              aria-hidden="true"
                              className={`shrink-0 ${
                                isLight ? "text-[#C95208]" : "text-[#ef9c44]"
                              }`}
                            />
                            <dd>{job.workType}</dd>
                          </div>
                        )}
                        {job.address && (
                          <div className="flex items-start gap-2">
                            <dt className="sr-only">Lokasi penempatan</dt>
                            <FiMapPin
                              size={13}
                              aria-hidden="true"
                              className={`shrink-0 mt-0.5 ${
                                isLight ? "text-[#C95208]" : "text-[#ef9c44]"
                              }`}
                            />
                            <dd className="leading-snug line-clamp-2">
                              {job.address}
                            </dd>
                          </div>
                        )}
                      </dl>

                      {visibleSkills.length > 0 && (
                        <ul
                          aria-label="Keahlian terkait"
                          className="flex flex-wrap gap-1.5 pt-0.5"
                        >
                          {visibleSkills.map((skill) => (
                            <li
                              key={skill}
                              className={`px-2.5 py-0.5 rounded-md text-[11px] font-medium border ${
                                isLight
                                  ? "bg-[#4D6080]/8 border-[#4D6080]/18 text-[#2B3B54]"
                                  : "bg-white/[0.05] border-white/10 text-white/80"
                              }`}
                            >
                              {skill}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {/* Card Footer Region */}
                    <footer
                      className={`pt-3 border-t flex items-center justify-between gap-3 ${
                        isLight ? "border-[#4D6080]/15" : "border-white/10"
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5 text-[11px] text-white/60">
                        <FiClock size={12} aria-hidden="true" />
                        {job.postedAt || "Lowongan aktif"}
                      </span>

                      {isApplied ? (
                        <span
                          className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold border ${
                            isLight
                              ? "bg-[#2B6D2E]/10 border-[#2B6D2E]/25 text-[#1F5622]"
                              : "bg-[#6fb34c]/15 border-[#6fb34c]/30 text-[#9be276]"
                          }`}
                        >
                          <FiCheckCircle size={13} aria-hidden="true" />
                          Sudah Dilamar
                        </span>
                      ) : isHrd ? (
                        <button
                          type="button"
                          disabled
                          title="Fitur lamar dinonaktifkan untuk akun role HR"
                          className={`inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold opacity-45 cursor-not-allowed ${
                            isLight
                              ? "bg-[#4D6080]/20 text-[#223047]"
                              : "bg-white/12 text-white/75"
                          }`}
                        >
                          Lamar Posisi
                        </button>
                      ) : (
                        <Link
                          to={`/jobs/${job.id}/apply`}
                          className={`inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                            isLight
                              ? "bg-[#F4721E] hover:bg-[#DD5C0D] text-white"
                              : "bg-[#e87d24] hover:bg-[#d56d17] text-white"
                          }`}
                        >
                          Lamar Posisi
                        </Link>
                      )}
                    </footer>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <div className="relative z-20 py-3 text-center text-[11px] text-white/35">
        PT Tangga Hijau Kreasi · Portal Lowongan Kerja
      </div>
    </div>
  );
}

export default DashboardPage;
