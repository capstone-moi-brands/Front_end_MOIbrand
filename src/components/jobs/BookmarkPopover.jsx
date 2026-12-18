import { Link } from 'react-router-dom';
import { FiBookmark, FiCheckCircle, FiTrash2, FiX } from 'react-icons/fi';
import { isVacancyPublished } from '../../data/jobs';

function BookmarkPopover({
  popoverRef,
  supportsPopover,
  fallbackOpen,
  isLight,
  isHrd,
  bookmarkedJobs,
  bookmarkedOpenCount,
  appliedJobIds,
  onToggleBookmark,
  onClearBookmarks,
  onClose,
  onShowBookmarkedInGrid,
}) {
  return (
    <div
      id="bookmark-panel"
      ref={popoverRef}
      popover={supportsPopover ? 'auto' : undefined}
      data-fallback-open={!supportsPopover && fallbackOpen ? 'true' : undefined}
      aria-label="Daftar bookmark lamaran"
      className="bookmark-popover z-50 rounded-3xl border border-white/20 p-5 text-white backdrop-blur-2xl shadow-2xl"
      style={{
        background: isLight
          ? 'linear-gradient(145deg, rgba(253, 249, 244, 0.98) 0%, rgba(233, 217, 202, 0.97) 100%)'
          : 'linear-gradient(145deg, rgba(22, 26, 18, 0.92) 0%, rgba(10, 12, 8, 0.94) 100%)',
      }}
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-white/10">
          <div className="flex items-center gap-2">
            <FiBookmark
              size={14}
              aria-hidden="true"
              className="text-[#ef9c44]"
              fill={bookmarkedJobs.length > 0 ? 'currentColor' : 'none'}
            />
            <h3 className="text-sm font-semibold text-white">
              Bookmark Lamaran ({bookmarkedJobs.length})
            </h3>
          </div>
          <div className="flex items-center gap-1.5">
            {bookmarkedJobs.length > 0 && (
              <button
                type="button"
                onClick={onClearBookmarks}
                className="inline-flex items-center gap-1 px-2.5 h-7 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-[10.5px] font-medium text-white/80 cursor-pointer"
              >
                <FiTrash2 size={11} aria-hidden="true" />
                Hapus Semua
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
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
                            onClick={onClose}
                            className="block text-xs font-semibold text-white hover:text-[#ef9c44] truncate transition-colors"
                          >
                            {job.roleTitle}
                          </Link>
                          <p className="text-[11px] text-white/60 truncate">
                            {job.name} · {job.workType || 'Full-time'}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onToggleBookmark(job.id)}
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
                          onClick={onClose}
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
                              onClick={onClose}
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
                onClick={onShowBookmarkedInGrid}
                className="w-full py-2 px-3 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 text-xs font-medium text-white cursor-pointer transition-colors"
              >
                Tampilkan di Daftar Lowongan ({bookmarkedOpenCount})
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default BookmarkPopover;

