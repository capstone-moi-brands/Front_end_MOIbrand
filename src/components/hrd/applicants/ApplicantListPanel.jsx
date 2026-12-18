import { motion } from 'framer-motion';
import { FiSearch } from 'react-icons/fi';
import { resolveUploadUrl } from '../../../services/api';
import { APPLICATION_STATUSES, STATUS_DOT_STYLE, getGlassEnterMotion } from '../hrdTheme';
import { ApplicantAvatar } from './ApplicantWidgets';

function ApplicantListPanel({
  cardStyle,
  scopedApplications,
  filteredApplications,
  activeApplicant,
  searchQuery,
  statusFilter,
  onSearchChange,
  onStatusFilterChange,
  onSelectApplicant,
}) {
  return (
    <motion.div
      {...getGlassEnterMotion(1)}
      style={cardStyle}
      className="lg:col-span-4 xl:col-span-3 rounded-3xl border border-white/16 p-4 flex flex-col gap-3.5 min-h-[380px]"
    >
      <div className="relative">
        <FiSearch
          size={13}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/45 pointer-events-none"
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Cari nama, email, posisi..."
          className="w-full pl-9 pr-3 py-2 rounded-full bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#ef9c44]"
        />
      </div>

      <div role="group" aria-label="Filter berdasarkan status seleksi" className="flex flex-wrap gap-1.5">
        {[
          { id: 'all', label: `Semua (${scopedApplications.length})` },
          ...APPLICATION_STATUSES.map((status) => ({
            id: status,
            label: `${status} (${scopedApplications.filter((a) => a.status === status).length})`,
          })),
        ].map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={statusFilter === f.id}
            onClick={() => onStatusFilterChange?.(f.id)}
            className={`px-2.5 py-1 rounded-full text-[10.5px] font-semibold border transition-all cursor-pointer ${
              statusFilter === f.id
                ? 'bg-white text-[#12160e] border-white shadow-sm'
                : 'bg-white/[0.05] text-white/70 border-white/12 hover:bg-white/[0.1] hover:text-white'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="space-y-1.5 overflow-y-auto max-h-[460px] pr-0.5">
        {filteredApplications.length === 0 ? (
          <p className="text-xs text-white/55 text-center py-8">
            {scopedApplications.length === 0
              ? 'Belum ada pelamar pada loker yang dipilih.'
              : 'Belum ada pelamar yang cocok dengan pencarian atau filter.'}
          </p>
        ) : (
          filteredApplications.map((app) => {
            const isSelected = activeApplicant?.id === app.id;
            const itemInitial = String(app?.applicantName || '?').charAt(0).toUpperCase();
            const itemAvatarHref = resolveUploadUrl(
              app?.applicantAvatarUrl || app?.avatarUrl || app?.user?.avatarUrl,
            );
            return (
              <button
                key={app.id}
                type="button"
                onClick={() => onSelectApplicant(app.id)}
                className={`w-full text-left p-3 rounded-2xl border transition-all flex items-start gap-3 cursor-pointer ${
                  isSelected
                    ? 'bg-white/[0.14] border-white/30 shadow-[0_10px_24px_rgba(0,0,0,0.3)]'
                    : 'bg-white/[0.03] border-transparent hover:bg-white/[0.08] hover:border-white/15'
                }`}
              >
                <div className="relative w-10 h-10 rounded-full bg-gradient-to-br from-[#6fb34c]/50 to-[#e88a2e]/50 border border-white/25 flex items-center justify-center text-xs font-bold text-white shrink-0">
                  <div className="w-full h-full rounded-full overflow-hidden flex items-center justify-center">
                    <ApplicantAvatar
                      src={itemAvatarHref}
                      alt={app?.applicantName || 'Pelamar'}
                      fallback={itemInitial}
                    />
                  </div>
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#161810] ${
                      STATUS_DOT_STYLE[app.status] || STATUS_DOT_STYLE.Masuk
                    }`}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-white truncate">{app.applicantName}</p>
                    <span className="text-[10px] text-white/45 shrink-0">{app.submittedAt}</span>
                  </div>
                  <p className="text-[11px] text-white/65 truncate mt-0.5">{app.jobTitle}</p>
                  <span className="inline-block mt-1 text-[10px] text-[#ffb673]">{app.status}</span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </motion.div>
  );
}

export default ApplicantListPanel;

