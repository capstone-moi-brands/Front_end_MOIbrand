import { Link } from 'react-router-dom';
import { FiArrowLeft, FiBell, FiBookmark, FiLogOut, FiUser } from 'react-icons/fi';
import ThemeSwitch from '../ThemeSwitch';

function JobsNavbar({
  user,
  isHrd,
  myApplicationsCount,
  unreadNotifCount,
  bookmarkedCount,
  supportsPopover,
  bookmarkFallbackOpen,
  onBackHome,
  onBackToHRD,
  onToggleInfoDrawer,
  onToggleBookmarks,
  onSignOut,
}) {
  return (
    <header className="relative z-30 max-w-[1360px] w-full mx-auto px-6 sm:px-10 py-3.5 flex items-center justify-between gap-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onBackHome}
          className="btn-glass inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium text-white cursor-pointer"
        >
          <FiArrowLeft size={14} />
          Beranda MOI Fresh
        </button>
        {isHrd && (
          <button
            type="button"
            onClick={onBackToHRD}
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
          onClick={onToggleInfoDrawer}
          className="relative btn-glass inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-white cursor-pointer"
        >
          <FiBell size={13} className="text-[#ef9c44]" />
          <span className="hidden sm:inline">Info HRD</span>
          {myApplicationsCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-[#6fb34c]/25 text-[#a7e883] text-[10px] font-semibold">
              {myApplicationsCount} Lamaran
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
            {user?.name || 'Member MOI'}
          </span>
        )}

        <button
          type="button"
          popoverTarget={supportsPopover ? 'bookmark-panel' : undefined}
          aria-label={`Bookmark lamaran (${bookmarkedCount})`}
          aria-expanded={!supportsPopover ? bookmarkFallbackOpen : undefined}
          onClick={onToggleBookmarks}
          className="relative btn-glass inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-white cursor-pointer"
        >
          <FiBookmark
            size={13}
            aria-hidden="true"
            className="text-[#ef9c44]"
            fill={bookmarkedCount > 0 ? 'currentColor' : 'none'}
          />
          <span className="hidden sm:inline">Bookmark</span>
          {bookmarkedCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-[#e87d24]/25 text-[#ffb673] text-[10px] font-semibold">
              {bookmarkedCount}
            </span>
          )}
        </button>

        {user ? (
          <button
            type="button"
            onClick={onSignOut}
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
  );
}

export default JobsNavbar;

