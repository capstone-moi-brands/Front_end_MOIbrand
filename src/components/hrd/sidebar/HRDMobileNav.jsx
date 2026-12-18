import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FiArrowLeft, FiEye, FiLogOut, FiMenu, FiUser, FiX } from 'react-icons/fi';
import { V57_EASE } from '../hrdTheme';
import MoiBrandMark from '../../MoiBrandMark';
import ThemeSwitch from '../../ThemeSwitch';
import { SIDEBAR_ITEMS } from './navItems';

function HRDMobileNav({
  activeTab,
  userLabel,
  newApplicantCount,
  capsuleStyle,
  onSelectTab,
  onBackHome,
  onOpenApplicantPortal,
  onSignOut,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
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
                onClick={() => { setMobileMenuOpen(false); onBackHome(); }}
                className="btn-glass py-2 px-3 rounded-2xl text-xs font-medium text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FiArrowLeft size={13} />
                Beranda
              </button>
              <button
                type="button"
                onClick={() => { setMobileMenuOpen(false); onOpenApplicantPortal(); }}
                className="btn-glass py-2 px-3 rounded-2xl text-xs font-medium text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FiEye size={13} className="text-[#6fb34c]" />
                Portal
              </button>
              <button
                type="button"
                onClick={() => { setMobileMenuOpen(false); onSignOut(); }}
                className="btn-glass py-2 px-3 rounded-2xl text-xs font-medium text-rose-200 inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FiLogOut size={13} />
                Sign Out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <nav
        aria-label="Navigasi Mobile HRD"
        style={capsuleStyle}
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 md:hidden flex items-center gap-1 p-1.5 rounded-full border border-white/20"
      >
        {SIDEBAR_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const hasAlertDot = item.id === 'applicants' && newApplicantCount > 0;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => { setMobileMenuOpen(false); onSelectTab(item.id); }}
              aria-label={item.label}
              className="relative px-3.5 py-2.5 rounded-full flex items-center gap-1.5 cursor-pointer"
            >
              {isActive && (
                <motion.span
                  layoutId="hrdMobileDockActivePill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="hrd-active-pill absolute inset-0 rounded-full bg-white shadow-[0_0_16px_rgba(255,255,255,0.4)]"
                />
              )}
              <Icon size={16} className={`relative z-10 ${isActive ? 'hrd-active-label text-[#12160e]' : 'text-white/75'}`} />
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

export default HRDMobileNav;

