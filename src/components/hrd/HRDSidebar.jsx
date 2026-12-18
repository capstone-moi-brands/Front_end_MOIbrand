import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiArrowLeft,
  FiBriefcase,
  FiEye,
  FiHome,
  FiLogOut,
  FiMenu,
  FiMoon,
  FiSettings,
  FiShield,
  FiSidebar,
  FiSun,
  FiUser,
  FiUsers,
  FiX,
} from "react-icons/fi";
import {
  getGlassCapsuleStyle,
  getGlassTooltipStyle,
  V57_EASE,
} from "./hrdTheme";
import { useTheme } from "../../context/ThemeContext";
import MoiBrandMark from "../MoiBrandMark";
import ThemeSwitch from "../ThemeSwitch";

const SIDEBAR_ITEMS = [
  { id: "overview", label: "Ringkasan", shortLabel: "Home", icon: FiHome },
  {
    id: "vacancies",
    label: "Kelola Lowongan",
    shortLabel: "Lowongan",
    icon: FiBriefcase,
  },
  {
    id: "applicants",
    label: "Pelamar Masuk",
    shortLabel: "Pelamar",
    icon: FiUsers,
  },
  {
    id: "settings",
    label: "Pengaturan",
    shortLabel: "Setelan",
    icon: FiSettings,
  },
];

function HRDSidebar({
  user,
  activeTab,
  onSelectTab,
  expanded,
  onToggleExpand,
  openCount,
  applicantCount,
  newApplicantCount,
  onBackHome,
  onOpenApplicantPortal,
  onSignOut,
}) {
  const { isLight, toggleTheme } = useTheme();
  const [hoveredId, setHoveredId] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const capsuleStyle = getGlassCapsuleStyle(isLight);
  const tooltipStyle = getGlassTooltipStyle(isLight);
  const userLabel = user?.email || "hrd@hrdmoi.com";

  const getBadge = (id) => {
    if (id === "vacancies") return openCount;
    if (id === "applicants")
      return newApplicantCount > 0 ? newApplicantCount : applicantCount;
    return null;
  };

  return (
    <>
      {/* Desktop Floating Glassy Pill Sidebar (menampung navigasi & seluruh kontrol header) */}
      <motion.aside
        layout
        transition={{ duration: 0.35, ease: V57_EASE }}
        aria-label="Navigasi Dashboard HRD"
        className="fixed left-4 lg:left-6 top-1/2 -translate-y-1/2 z-40 hidden md:flex flex-col items-center gap-3 select-none"
      >
        <div
          style={capsuleStyle}
          className={`border border-white/20 flex flex-col transition-all duration-300 ${
            expanded
              ? "w-[228px] rounded-[28px] p-2.5 gap-1"
              : "w-[58px] rounded-full p-1.5 gap-1"
          }`}
        >
          {/* Brand & Admin Header (saat sidebar diperluas) */}
          {expanded && (
            <div className="px-2 pt-1 pb-2 flex items-center justify-between gap-2 border-b border-white/12 mb-0.5">
              <MoiBrandMark suffix="HRD" size="sm" />
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#6fb34c]/20 border border-[#6fb34c]/35 text-[9.5px] font-semibold text-[#a7e883] shrink-0">
                <FiShield size={9} /> Admin
              </span>
            </div>
          )}

          {/* Expand / Collapse Sidebar Pill Toggle */}
          <div
            className="relative"
            onMouseEnter={() => setHoveredId("toggle")}
            onMouseLeave={() =>
              setHoveredId((prev) => (prev === "toggle" ? null : prev))
            }
          >
            <button
              type="button"
              onClick={onToggleExpand}
              aria-label={expanded ? "Perkecil sidebar" : "Perluas sidebar"}
              className={`w-full flex items-center text-white/65 hover:text-white hover:bg-white/[0.08] cursor-pointer transition-colors ${
                expanded
                  ? "h-9 px-3 rounded-2xl gap-3"
                  : "h-9 w-11 rounded-full justify-center"
              }`}
            >
              <FiSidebar size={15} className="shrink-0" />
              {expanded && (
                <span className="text-xs font-medium whitespace-nowrap">
                  Mode Ringkas
                </span>
              )}
            </button>

            <AnimatePresence>
              {!expanded && hoveredId === "toggle" && (
                <motion.div
                  initial={{ opacity: 0, x: -6, scale: 0.94 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -4, scale: 0.94 }}
                  transition={{ duration: 0.16, ease: V57_EASE }}
                  style={tooltipStyle}
                  className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-1.5 rounded-full border border-white/20 whitespace-nowrap z-50"
                >
                  <span className="text-xs font-medium text-white/90">
                    Perluas Sidebar
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="my-0.5 mx-2 h-[1px] bg-white/12" />

          {/* Main Tab Items */}
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const badge = getBadge(item.id);
            const hasAlertDot =
              item.id === "applicants" && newApplicantCount > 0;

            return (
              <div
                key={item.id}
                className="relative"
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() =>
                  setHoveredId((prev) => (prev === item.id ? null : prev))
                }
              >
                <button
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-label={item.label}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative w-full flex items-center cursor-pointer transition-colors duration-200 ${
                    expanded
                      ? "h-10 px-3 rounded-2xl justify-between gap-3"
                      : "h-10 w-11 rounded-full justify-center"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="hrdSidebarActivePill"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                      className={`hrd-active-pill absolute inset-0 bg-white shadow-[0_0_22px_rgba(255,255,255,0.42)] ${
                        expanded ? "rounded-2xl" : "rounded-full"
                      }`}
                    />
                  )}

                  <span
                    className={`relative z-10 flex items-center gap-3 ${
                      isActive
                        ? "hrd-active-label text-[#12160e]"
                        : "text-white/75 hover:text-white"
                    }`}
                  >
                    <Icon size={17} strokeWidth={isActive ? 2.3 : 1.9} />
                    {expanded && (
                      <span className="text-xs font-semibold whitespace-nowrap">
                        {item.label}
                      </span>
                    )}
                  </span>

                  {expanded && badge !== null && (
                    <span
                      className={`relative z-10 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isActive
                          ? isLight
                            ? "bg-white/20 text-white"
                            : "bg-[#12160e]/12 text-[#12160e]"
                          : hasAlertDot
                            ? "bg-[#ef9c44]/25 text-[#ffd49e] border border-[#ef9c44]/40"
                            : "bg-white/10 text-white/75"
                      }`}
                    >
                      {badge}
                    </span>
                  )}

                  {!expanded && hasAlertDot && !isActive && (
                    <span className="absolute top-1.5 right-2 z-20 w-2 h-2 rounded-full bg-[#ef9c44] shadow-[0_0_8px_rgba(239,156,68,0.9)]" />
                  )}
                </button>

                {/* V57 Floating Glass Tooltip Pill on Hover (Compact mode) */}
                <AnimatePresence>
                  {!expanded && hoveredId === item.id && (
                    <motion.div
                      initial={{ opacity: 0, x: -6, scale: 0.94 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, x: -4, scale: 0.94 }}
                      transition={{ duration: 0.16, ease: V57_EASE }}
                      style={tooltipStyle}
                      className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-1.5 rounded-full border border-white/20 flex items-center gap-2 whitespace-nowrap z-50"
                    >
                      <span className="text-xs font-medium text-white">
                        {item.label}
                      </span>
                      {badge !== null && (
                        <span className="px-1.5 py-0.5 rounded-full bg-white/12 text-[10px] font-semibold text-[#ffb673]">
                          {badge}
                        </span>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}

          <div className="my-0.5 mx-2 h-[1px] bg-white/12" />

          {/* Quick Action: Preview Portal Pelamar */}
          <div
            className="relative"
            onMouseEnter={() => setHoveredId("portal")}
            onMouseLeave={() =>
              setHoveredId((prev) => (prev === "portal" ? null : prev))
            }
          >
            <button
              type="button"
              onClick={onOpenApplicantPortal}
              aria-label="Preview Portal Pelamar"
              className={`w-full flex items-center text-white/75 hover:text-white hover:bg-white/[0.08] cursor-pointer transition-colors ${
                expanded
                  ? "h-9 px-3 rounded-2xl gap-3"
                  : "h-9 w-11 rounded-full justify-center"
              }`}
            >
              <FiEye size={16} className="text-[#6fb34c] shrink-0" />
              {expanded && (
                <span className="text-xs font-medium whitespace-nowrap">
                  Preview Portal
                </span>
              )}
            </button>

            <AnimatePresence>
              {!expanded && hoveredId === "portal" && (
                <motion.div
                  initial={{ opacity: 0, x: -6, scale: 0.94 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -4, scale: 0.94 }}
                  transition={{ duration: 0.16, ease: V57_EASE }}
                  style={tooltipStyle}
                  className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-1.5 rounded-full border border-white/20 whitespace-nowrap z-50"
                >
                  <span className="text-xs font-medium text-[#a7e883]">
                    Preview Portal Pelamar
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Theme Switcher */}
          <div
            className="relative"
            onMouseEnter={() => setHoveredId("theme")}
            onMouseLeave={() =>
              setHoveredId((prev) => (prev === "theme" ? null : prev))
            }
          >
            {expanded ? (
              <div className="h-9 px-3 rounded-2xl flex items-center justify-between gap-2 text-white/75">
                <span className="text-xs font-medium whitespace-nowrap">
                  {isLight ? "Mode Terang" : "Mode Gelap"}
                </span>
                <ThemeSwitch size="sm" />
              </div>
            ) : (
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={
                  isLight ? "Ubah ke mode gelap" : "Ubah ke mode terang"
                }
                className="h-9 w-11 rounded-full flex items-center justify-center text-white/75 hover:text-white hover:bg-white/[0.08] cursor-pointer transition-colors"
              >
                {isLight ? (
                  <FiSun size={16} className="text-[#ef9c44]" />
                ) : (
                  <FiMoon size={16} className="text-sky-300" />
                )}
              </button>
            )}

            <AnimatePresence>
              {!expanded && hoveredId === "theme" && (
                <motion.div
                  initial={{ opacity: 0, x: -6, scale: 0.94 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -4, scale: 0.94 }}
                  transition={{ duration: 0.16, ease: V57_EASE }}
                  style={tooltipStyle}
                  className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-1.5 rounded-full border border-white/20 whitespace-nowrap z-50"
                >
                  <span className="text-xs font-medium text-white">
                    {isLight ? "Ubah ke Mode Gelap" : "Ubah ke Mode Terang"}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="my-0.5 mx-2 h-[1px] bg-white/12" />

          {/* Account Info */}
          <div
            className="relative"
            onMouseEnter={() => setHoveredId("user")}
            onMouseLeave={() =>
              setHoveredId((prev) => (prev === "user" ? null : prev))
            }
          >
            <div
              className={`w-full flex items-center text-white/80 ${
                expanded
                  ? "h-9 px-3 rounded-2xl gap-2.5"
                  : "h-9 w-11 rounded-full justify-center"
              }`}
            >
              <FiUser size={15} className="text-[#ef9c44] shrink-0" />
              {expanded && (
                <span
                  title={userLabel}
                  className="text-[11px] font-medium truncate"
                >
                  {userLabel}
                </span>
              )}
            </div>

            <AnimatePresence>
              {!expanded && hoveredId === "user" && (
                <motion.div
                  initial={{ opacity: 0, x: -6, scale: 0.94 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -4, scale: 0.94 }}
                  transition={{ duration: 0.16, ease: V57_EASE }}
                  style={tooltipStyle}
                  className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-1.5 rounded-full border border-white/20 whitespace-nowrap z-50"
                >
                  <span className="text-xs font-medium text-white">
                    {userLabel} · Admin
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sign Out */}
          <div
            className="relative"
            onMouseEnter={() => setHoveredId("signout")}
            onMouseLeave={() =>
              setHoveredId((prev) => (prev === "signout" ? null : prev))
            }
          >
            <button
              type="button"
              onClick={onSignOut}
              aria-label="Sign Out"
              className={`w-full flex items-center text-white/75 hover:text-rose-200 hover:bg-rose-500/15 cursor-pointer transition-colors ${
                expanded
                  ? "h-9 px-3 rounded-2xl gap-3"
                  : "h-9 w-11 rounded-full justify-center"
              }`}
            >
              <FiLogOut size={15} className="shrink-0" />
              {expanded && (
                <span className="text-xs font-medium whitespace-nowrap">
                  Sign Out
                </span>
              )}
            </button>

            <AnimatePresence>
              {!expanded && hoveredId === "signout" && (
                <motion.div
                  initial={{ opacity: 0, x: -6, scale: 0.94 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -4, scale: 0.94 }}
                  transition={{ duration: 0.16, ease: V57_EASE }}
                  style={tooltipStyle}
                  className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-1.5 rounded-full border border-white/20 whitespace-nowrap z-50"
                >
                  <span className="text-xs font-medium text-rose-200">
                    Sign Out
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.aside>

      {/* Mobile Floating Drawer Menu for Account, Theme, Portal & Beranda */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.18, ease: V57_EASE }}
            style={capsuleStyle}
            className="fixed bottom-20 left-4 right-4 z-40 md:hidden rounded-3xl border border-white/20 p-4 space-y-3"
          >
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/12">
              <MoiBrandMark suffix="HRD" size="sm" />
              <div className="flex items-center gap-2">
                <ThemeSwitch size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Tutup menu"
                  className="w-8 h-8 rounded-full bg-white/[0.08] flex items-center justify-center text-white/75 cursor-pointer"
                >
                  <FiX size={15} />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-white/[0.06] border border-white/12 text-xs text-white/85">
              <FiUser size={13} className="text-[#ef9c44] shrink-0" />
              <span className="truncate">{userLabel}</span>
              <span className="ml-auto px-2 py-0.5 rounded-full bg-[#6fb34c]/20 border border-[#6fb34c]/35 text-[9.5px] font-semibold text-[#a7e883]">
                Admin
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onBackHome();
                }}
                className="btn-glass py-2 px-3 rounded-2xl text-xs font-medium text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FiArrowLeft size={13} />
                Beranda
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenApplicantPortal();
                }}
                className="btn-glass py-2 px-3 rounded-2xl text-xs font-medium text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FiEye size={13} className="text-[#6fb34c]" />
                Portal
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSignOut();
                }}
                className="btn-glass py-2 px-3 rounded-2xl text-xs font-medium text-rose-200 inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FiLogOut size={13} />
                Sign Out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Floating Glass Bottom Dock */}
      <nav
        aria-label="Navigasi Mobile HRD"
        style={capsuleStyle}
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 md:hidden flex items-center gap-1 p-1.5 rounded-full border border-white/20"
      >
        {SIDEBAR_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const hasAlertDot = item.id === "applicants" && newApplicantCount > 0;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onSelectTab(item.id);
              }}
              aria-label={item.label}
              className="relative px-3.5 py-2.5 rounded-full flex items-center gap-1.5 cursor-pointer"
            >
              {isActive && (
                <motion.span
                  layoutId="hrdMobileDockActivePill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="hrd-active-pill absolute inset-0 rounded-full bg-white shadow-[0_0_16px_rgba(255,255,255,0.4)]"
                />
              )}
              <Icon
                size={16}
                className={`relative z-10 ${isActive ? "hrd-active-label text-[#12160e]" : "text-white/75"}`}
              />
              {isActive && (
                <span className="hrd-active-label relative z-10 text-[11px] font-bold text-[#12160e]">
                  {item.shortLabel}
                </span>
              )}
              {!isActive && hasAlertDot && (
                <span className="absolute top-2 right-2 z-20 w-1.5 h-1.5 rounded-full bg-[#ef9c44]" />
              )}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label="Menu akun dan pengaturan"
          aria-expanded={mobileMenuOpen}
          className="px-3 py-2.5 rounded-full text-white/75 hover:text-white cursor-pointer"
        >
          {mobileMenuOpen ? <FiX size={16} /> : <FiMenu size={16} />}
        </button>
      </nav>
    </>
  );
}

export default HRDSidebar;
