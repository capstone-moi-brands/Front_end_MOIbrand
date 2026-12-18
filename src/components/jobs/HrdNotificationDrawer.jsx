import { AnimatePresence, motion } from 'framer-motion';
import { FiBell, FiCheckCircle, FiMessageSquare, FiRefreshCw, FiX } from 'react-icons/fi';
import { toApplicationStatusLabel } from '../../services/api';
import { STATUS_PILL_STYLE } from '../../utils/statusStyles';

function HrdNotificationDrawer({
  open,
  isLight,
  userEmail,
  myApplications,
  closingCount,
  openVacancies,
  relevantNotifications,
  onRefresh,
  onClose,
  onSelectClosingFilter,
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -10, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.97 }}
          transition={{ duration: 0.2 }}
          className="fixed top-16 right-4 sm:right-10 z-50 w-[calc(100%-2rem)] max-w-[400px] max-h-[75vh] overflow-y-auto rounded-3xl border border-white/20 p-5 text-white backdrop-blur-2xl shadow-2xl space-y-4"
          style={{
            background: isLight
              ? 'linear-gradient(145deg, rgba(253, 249, 244, 0.98) 0%, rgba(233, 217, 202, 0.97) 100%)'
              : 'linear-gradient(145deg, rgba(22, 26, 18, 0.92) 0%, rgba(10, 12, 8, 0.94) 100%)',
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
                onClick={onRefresh}
                title="Muat ulang status & pesan terbaru dari server"
                className="inline-flex items-center gap-1 px-2.5 h-7 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-[10.5px] font-medium text-white/80 cursor-pointer"
              >
                <FiRefreshCw size={12} />
                Muat Ulang
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-7 h-7 rounded-full bg-white/[0.08] hover:bg-white/[0.15] flex items-center justify-center text-white/75 cursor-pointer"
                aria-label="Tutup panel info"
              >
                <FiX size={13} />
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[10.5px] uppercase tracking-wider text-white/50 font-semibold">
              Status Lamaran Saya ({myApplications.length})
            </p>
            {myApplications.length === 0 ? (
              <p className="text-xs text-white/55 bg-white/[0.04] rounded-xl p-3 border border-white/10">
                Belum ada lamaran dari akun{' '}
                <span className="text-white/80">{userEmail || 'ini'}</span>.
              </p>
            ) : (
              myApplications.map((app) => {
                const label = toApplicationStatusLabel(app.status, 'Masuk');
                return (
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
                          STATUS_PILL_STYLE[label] || STATUS_PILL_STYLE.Masuk
                        }`}
                      >
                        {label}
                      </span>
                    </div>
                    {app.hrdNote && (
                      <div className="p-2 rounded-xl bg-white/[0.05] border border-white/10 text-[11px] text-[#ffd49e] flex items-start gap-1.5">
                        <FiMessageSquare size={12} className="shrink-0 mt-0.5 text-[#ef9c44]" />
                        <span>{app.hrdNote}</span>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {closingCount > 0 && (
            <div className="space-y-2 pt-2 border-t border-white/10">
              <p className="text-[10.5px] uppercase tracking-wider text-amber-200/80 font-semibold">
                ⏳ Lowongan Segera Tutup ({closingCount})
              </p>
              <div className="space-y-1.5">
                {openVacancies
                  .filter((v) => v.priority === 'closing')
                  .map((job) => (
                    <button
                      key={job.id}
                      type="button"
                      onClick={onSelectClosingFilter}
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
                      <span className="text-[10px] text-white/45">{n.timeLabel}</span>
                    </div>
                    <p className="text-[11px] text-white/80 leading-snug">{n.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default HrdNotificationDrawer;

