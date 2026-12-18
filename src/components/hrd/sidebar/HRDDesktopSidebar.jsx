import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FiEye,
  FiLogOut,
  FiMoon,
  FiShield,
  FiSidebar,
  FiSun,
  FiUser,
} from 'react-icons/fi';
import { V57_EASE } from '../hrdTheme';
import MoiBrandMark from '../../MoiBrandMark';
import ThemeSwitch from '../../ThemeSwitch';
import { SIDEBAR_ITEMS } from './navItems';

function HoverTooltip({ visible, tooltipStyle, children }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, x: -6, scale: 0.94 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: -4, scale: 0.94 }}
          transition={{ duration: 0.16, ease: V57_EASE }}
          style={tooltipStyle}
          className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-1.5 rounded-full border border-white/20 flex items-center gap-2 whitespace-nowrap z-50"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function HRDDesktopSidebar({
  activeTab,
  expanded,
  isLight,
  userLabel,
  newApplicantCount,
  capsuleStyle,
  tooltipStyle,
  getBadge,
  onToggleExpand,
  onSelectTab,
  onOpenApplicantPortal,
  onToggleTheme,
  onSignOut,
}) {
  const [hoveredId, setHoveredId] = useState(null);
  const hoverProps = (id) => ({
    onMouseEnter: () => setHoveredId(id),
    onMouseLeave: () => setHoveredId((prev) => (prev === id ? null : prev)),
  });

  return (
    <motion.aside
      layout
      transition={{ duration: 0.35, ease: V57_EASE }}
      aria-label="Navigasi Dashboard HRD"
      className="fixed left-4 lg:left-6 top-1/2 -translate-y-1/2 z-40 hidden md:flex flex-col items-center gap-3 select-none"
    >
      <div
        style={capsuleStyle}
        className={`border border-white/20 flex flex-col transition-all duration-300 ${
          expanded ? 'w-[228px] rounded-[28px] p-2.5 gap-1' : 'w-[58px] rounded-full p-1.5 gap-1'
        }`}
      >
        {expanded && (
          <div className="px-2 pt-1 pb-2 flex items-center justify-between gap-2 border-b border-white/12 mb-0.5">
            <MoiBrandMark suffix="HRD" size="sm" />
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#6fb34c]/20 border border-[#6fb34c]/35 text-[9.5px] font-semibold text-[#a7e883] shrink-0">
              <FiShield size={9} /> Admin
            </span>
          </div>
        )}

        <div className="relative" {...hoverProps('toggle')}>
          <button
            type="button"
            onClick={onToggleExpand}
            aria-label={expanded ? 'Perkecil sidebar' : 'Perluas sidebar'}
            className={`w-full flex items-center text-white/65 hover:text-white hover:bg-white/[0.08] cursor-pointer transition-colors ${
              expanded ? 'h-9 px-3 rounded-2xl gap-3' : 'h-9 w-11 rounded-full justify-center'
            }`}
          >
            <FiSidebar size={15} className="shrink-0" />
            {expanded && <span className="text-xs font-medium whitespace-nowrap">Mode Ringkas</span>}
          </button>
          <HoverTooltip visible={!expanded && hoveredId === 'toggle'} tooltipStyle={tooltipStyle}>
            <span className="text-xs font-medium text-white/90">Perluas Sidebar</span>
          </HoverTooltip>
        </div>

        <div className="my-0.5 mx-2 h-[1px] bg-white/12" />

        {SIDEBAR_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const badge = getBadge(item.id);
          const hasAlertDot = item.id === 'applicants' && newApplicantCount > 0;

          return (
            <div key={item.id} className="relative" {...hoverProps(item.id)}>
              <button
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
                className={`relative w-full flex items-center cursor-pointer transition-colors duration-200 ${
                  expanded ? 'h-10 px-3 rounded-2xl justify-between gap-3' : 'h-10 w-11 rounded-full justify-center'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="hrdSidebarActivePill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className={`hrd-active-pill absolute inset-0 bg-white shadow-[0_0_22px_rgba(255,255,255,0.42)] ${
                      expanded ? 'rounded-2xl' : 'rounded-full'
                    }`}
                  />
                )}
                <span className={`relative z-10 flex items-center gap-3 ${isActive ? 'hrd-active-label text-[#12160e]' : 'text-white/75 hover:text-white'}`}>
                  <Icon size={17} strokeWidth={isActive ? 2.3 : 1.9} />
                  {expanded && <span className="text-xs font-semibold whitespace-nowrap">{item.label}</span>}
                </span>
                {expanded && badge !== null && (
                  <span
                    className={`relative z-10 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      isActive
                        ? isLight ? 'bg-white/20 text-white' : 'bg-[#12160e]/12 text-[#12160e]'
                        : hasAlertDot
                          ? 'bg-[#ef9c44]/25 text-[#ffd49e] border border-[#ef9c44]/40'
                          : 'bg-white/10 text-white/75'
                    }`}
                  >
                    {badge}
                  </span>
                )}
                {!expanded && hasAlertDot && !isActive && (
                  <span className="absolute top-1.5 right-2 z-20 w-2 h-2 rounded-full bg-[#ef9c44] shadow-[0_0_8px_rgba(239,156,68,0.9)]" />
                )}
              </button>

              <HoverTooltip visible={!expanded && hoveredId === item.id} tooltipStyle={tooltipStyle}>
                <span className="text-xs font-medium text-white">{item.label}</span>
                {badge !== null && (
                  <span className="px-1.5 py-0.5 rounded-full bg-white/12 text-[10px] font-semibold text-[#ffb673]">
                    {badge}
                  </span>
                )}
              </HoverTooltip>
            </div>
          );
        })}

        <div className="my-0.5 mx-2 h-[1px] bg-white/12" />

        <div className="relative" {...hoverProps('portal')}>
          <button
            type="button"
            onClick={onOpenApplicantPortal}
            aria-label="Preview Portal Pelamar"
            className={`w-full flex items-center text-white/75 hover:text-white hover:bg-white/[0.08] cursor-pointer transition-colors ${
              expanded ? 'h-9 px-3 rounded-2xl gap-3' : 'h-9 w-11 rounded-full justify-center'
            }`}
          >
            <FiEye size={16} className="text-[#6fb34c] shrink-0" />
            {expanded && <span className="text-xs font-medium whitespace-nowrap">Preview Portal</span>}
          </button>
          <HoverTooltip visible={!expanded && hoveredId === 'portal'} tooltipStyle={tooltipStyle}>
            <span className="text-xs font-medium text-[#a7e883]">Preview Portal Pelamar</span>
          </HoverTooltip>
        </div>

        <div className="relative" {...hoverProps('theme')}>
          {expanded ? (
            <div className="h-9 px-3 rounded-2xl flex items-center justify-between gap-2 text-white/75">
              <span className="text-xs font-medium whitespace-nowrap">
                {isLight ? 'Mode Terang' : 'Mode Gelap'}
              </span>
              <ThemeSwitch size="sm" />
            </div>
          ) : (
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isLight ? 'Ubah ke mode gelap' : 'Ubah ke mode terang'}
              className="h-9 w-11 rounded-full flex items-center justify-center text-white/75 hover:text-white hover:bg-white/[0.08] cursor-pointer transition-colors"
            >
              {isLight ? <FiSun size={16} className="text-[#ef9c44]" /> : <FiMoon size={16} className="text-sky-300" />}
            </button>
          )}
          <HoverTooltip visible={!expanded && hoveredId === 'theme'} tooltipStyle={tooltipStyle}>
            <span className="text-xs font-medium text-white">
              {isLight ? 'Ubah ke Mode Gelap' : 'Ubah ke Mode Terang'}
            </span>
          </HoverTooltip>
        </div>

        <div className="my-0.5 mx-2 h-[1px] bg-white/12" />

        <div className="relative" {...hoverProps('user')}>
          <div className={`w-full flex items-center text-white/80 ${expanded ? 'h-9 px-3 rounded-2xl gap-2.5' : 'h-9 w-11 rounded-full justify-center'}`}>
            <FiUser size={15} className="text-[#ef9c44] shrink-0" />
            {expanded && (
              <span title={userLabel} className="text-[11px] font-medium truncate">
                {userLabel}
              </span>
            )}
          </div>
          <HoverTooltip visible={!expanded && hoveredId === 'user'} tooltipStyle={tooltipStyle}>
            <span className="text-xs font-medium text-white">{userLabel} · Admin</span>
          </HoverTooltip>
        </div>

        <div className="relative" {...hoverProps('signout')}>
          <button
            type="button"
            onClick={onSignOut}
            aria-label="Sign Out"
            className={`w-full flex items-center text-white/75 hover:text-rose-200 hover:bg-rose-500/15 cursor-pointer transition-colors ${
              expanded ? 'h-9 px-3 rounded-2xl gap-3' : 'h-9 w-11 rounded-full justify-center'
            }`}
          >
            <FiLogOut size={15} className="shrink-0" />
            {expanded && <span className="text-xs font-medium whitespace-nowrap">Sign Out</span>}
          </button>
          <HoverTooltip visible={!expanded && hoveredId === 'signout'} tooltipStyle={tooltipStyle}>
            <span className="text-xs font-medium text-rose-200">Sign Out</span>
          </HoverTooltip>
        </div>
      </div>
    </motion.aside>
  );
}

export default HRDDesktopSidebar;

