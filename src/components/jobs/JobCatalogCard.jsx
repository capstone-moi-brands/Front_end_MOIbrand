import { Link } from 'react-router-dom';
import {
  FiBookmark,
  FiBriefcase,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiMapPin,
  FiUsers,
} from 'react-icons/fi';

const GRID_PRIORITY_BADGE = {
  urgent: {
    label: 'Sangat Dibutuhkan',
    darkClass: 'bg-[#e87d24]/20 text-[#ffb673] border-[#e87d24]/45',
    lightClass: 'bg-[#F4721E]/12 text-[#B84A07] border-[#F4721E]/35',
  },
  closing: {
    label: 'Segera Tutup',
    darkClass: 'bg-amber-500/18 text-amber-200 border-amber-400/40',
    lightClass: 'bg-amber-500/15 text-amber-900 border-amber-600/35',
  },
  new: {
    label: 'Baru Dibuka',
    darkClass: 'bg-[#6fb34c]/20 text-[#9be276] border-[#6fb34c]/40',
    lightClass: 'bg-[#2B6D2E]/12 text-[#1F5622] border-[#2B6D2E]/30',
  },
};

function JobCatalogCard({ job, isApplied, isBookmarked, isHrd, isLight, onToggleBookmark }) {
  const priorityBadge = GRID_PRIORITY_BADGE[job.priority] || GRID_PRIORITY_BADGE.new;
  const filledSlot = job.filledSlot ?? Math.max(0, job.totalSlot - job.remainingSlot);
  const filledPct = Math.round((filledSlot / Math.max(1, job.totalSlot)) * 100);
  const visibleSkills = Array.isArray(job.skills) ? job.skills.slice(0, 3) : [];

  return (
    <article
      className={`jobs-grid-card rounded-2xl border p-5 ${
        isLight
          ? 'bg-[#FDF9F4] border-[#4D6080]/22 hover:border-[#F4721E]/70 shadow-sm hover:shadow-md'
          : 'bg-[#12160e] border-white/12 hover:border-[#ef9c44]/65 shadow-sm'
      }`}
    >
      <header className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div
            className={`h-11 px-3 rounded-xl flex items-center justify-center shrink-0 ${
              isLight ? 'bg-white border border-[#4D6080]/15' : 'bg-white/[0.95]'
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
                isLight ? priorityBadge.lightClass : priorityBadge.darkClass
              }`}
            >
              {priorityBadge.label}
            </span>
            {isApplied && (
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold border ${
                  isLight
                    ? 'bg-[#2B6D2E]/12 text-[#1F5622] border-[#2B6D2E]/30'
                    : 'bg-[#6fb34c]/20 text-[#9be276] border-[#6fb34c]/40'
                }`}
              >
                <FiCheckCircle size={11} aria-hidden="true" />
                Sudah Dilamar
              </span>
            )}
            <button
              type="button"
              aria-pressed={isBookmarked}
              aria-label={isBookmarked ? `Hapus bookmark ${job.roleTitle}` : `Simpan bookmark ${job.roleTitle}`}
              onClick={() => onToggleBookmark(job.id)}
              className={`inline-flex items-center justify-center w-8 h-8 rounded-lg border transition-colors cursor-pointer ${
                isBookmarked
                  ? isLight
                    ? 'bg-[#F4721E]/15 border-[#F4721E]/45 text-[#C95208]'
                    : 'bg-[#e87d24]/25 border-[#ef9c44]/55 text-[#ffb673]'
                  : isLight
                    ? 'bg-[#4D6080]/8 hover:bg-[#4D6080]/15 border-[#4D6080]/20 text-[#4D6080]'
                    : 'bg-white/[0.06] hover:bg-white/[0.12] border-white/15 text-white/75'
              }`}
            >
              <FiBookmark size={14} aria-hidden="true" fill={isBookmarked ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>

        <div>
          <h3 className="font-serif-display text-lg font-semibold text-white leading-snug">
            <Link
              to={`/jobs/${job.id}`}
              className={`jobs-card-link transition-colors ${
                isLight ? 'hover:text-[#C95208]' : 'hover:text-[#ef9c44]'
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

      <div className="space-y-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 text-white/80 font-medium">
              <FiUsers size={13} aria-hidden="true" className={isLight ? 'text-[#2B6D2E]' : 'text-[#9be276]'} />
              Terisi{' '}
              <strong className={isLight ? 'text-[#C95208]' : 'text-[#ffb673]'}>
                {filledSlot}/{job.totalSlot}
              </strong>{' '}
              · Sisa{' '}
              <strong className={isLight ? 'text-[#1F5622]' : 'text-[#9be276]'}>
                {job.remainingSlot}
              </strong>
            </span>
            {job.deadline && (
              <span className="inline-flex items-center gap-1 text-white/65 shrink-0">
                <FiCalendar size={12} aria-hidden="true" className={isLight ? 'text-[#C95208]' : 'text-[#ef9c44]'} />
                {job.deadline}
              </span>
            )}
          </div>
          <div className={`h-1.5 w-full rounded-full overflow-hidden ${isLight ? 'bg-[#4D6080]/15' : 'bg-white/10'}`}>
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
              <FiBriefcase size={13} aria-hidden="true" className={`shrink-0 ${isLight ? 'text-[#C95208]' : 'text-[#ef9c44]'}`} />
              <dd>{job.workType}</dd>
            </div>
          )}
          {job.address && (
            <div className="flex items-start gap-2">
              <dt className="sr-only">Lokasi penempatan</dt>
              <FiMapPin size={13} aria-hidden="true" className={`shrink-0 mt-0.5 ${isLight ? 'text-[#C95208]' : 'text-[#ef9c44]'}`} />
              <dd className="leading-snug line-clamp-2">{job.address}</dd>
            </div>
          )}
        </dl>

        {visibleSkills.length > 0 && (
          <ul aria-label="Keahlian terkait" className="flex flex-wrap gap-1.5 pt-0.5">
            {visibleSkills.map((skill) => (
              <li
                key={skill}
                className={`px-2.5 py-0.5 rounded-md text-[11px] font-medium border ${
                  isLight
                    ? 'bg-[#4D6080]/8 border-[#4D6080]/18 text-[#2B3B54]'
                    : 'bg-white/[0.05] border-white/10 text-white/80'
                }`}
              >
                {skill}
              </li>
            ))}
          </ul>
        )}
      </div>

      <footer className={`pt-3 border-t flex items-center justify-between gap-3 ${isLight ? 'border-[#4D6080]/15' : 'border-white/10'}`}>
        <span className="inline-flex items-center gap-1.5 text-[11px] text-white/60">
          <FiClock size={12} aria-hidden="true" />
          {job.postedAt || 'Lowongan aktif'}
        </span>

        {isApplied ? (
          <span
            className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold border ${
              isLight
                ? 'bg-[#2B6D2E]/10 border-[#2B6D2E]/25 text-[#1F5622]'
                : 'bg-[#6fb34c]/15 border-[#6fb34c]/30 text-[#9be276]'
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
              isLight ? 'bg-[#4D6080]/20 text-[#223047]' : 'bg-white/12 text-white/75'
            }`}
          >
            Lamar Posisi
          </button>
        ) : (
          <Link
            to={`/jobs/${job.id}/apply`}
            className={`inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
              isLight ? 'bg-[#F4721E] hover:bg-[#DD5C0D] text-white' : 'bg-[#e87d24] hover:bg-[#d56d17] text-white'
            }`}
          >
            Lamar Posisi
          </Link>
        )}
      </footer>
    </article>
  );
}

export default JobCatalogCard;

