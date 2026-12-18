import { motion } from 'framer-motion';
import { FiClock } from 'react-icons/fi';
import { STATUS_PILL_STYLE, getGlassEnterMotion } from '../hrdTheme';

function HRDRecentApplicantsCard({
  cardStyle,
  recentApplicants,
  closingVacancies,
  urgentVacancies,
  onNavigateTab,
  onSelectApplicant,
  onOpenApplicantDetail,
}) {
  return (
    <motion.div
      {...getGlassEnterMotion(7)}
      style={cardStyle}
      className="lg:col-span-5 rounded-3xl border border-white/16 p-5 sm:p-6 flex flex-col justify-between gap-4"
    >
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm sm:text-base font-semibold text-white">Prioritas &amp; Pelamar Terbaru</h2>
          <p className="text-[11px] text-white/55 mt-0.5">Ringkasan cepat aktivitas HRD</p>
        </div>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/[0.07] border border-white/12 text-[10px] text-white/75">
          <FiClock size={11} className="text-[#ef9c44]" /> Live
        </span>
      </div>

      <div className="space-y-2.5">
        {recentApplicants.map((app) => (
          <button
            key={app.id}
            type="button"
            onClick={() => {
              if (onOpenApplicantDetail) {
                onOpenApplicantDetail(app);
                return;
              }
              onSelectApplicant(app.id);
              onNavigateTab('applicants');
            }}
            className="w-full text-left p-3 rounded-2xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 hover:border-white/25 transition-all flex items-center justify-between gap-3 cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#6fb34c]/40 to-[#e88a2e]/40 border border-white/20 flex items-center justify-center text-xs font-bold text-white shrink-0">
                {String(app?.applicantName || '?').charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">
                  {app?.applicantName || 'Pelamar'}
                </p>
                <p className="text-[10.5px] text-white/60 truncate">
                  {app?.jobTitle || 'Posisi tidak diketahui'}
                </p>
              </div>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${
                STATUS_PILL_STYLE[app.status] || STATUS_PILL_STYLE.Masuk
              }`}
            >
              {app.status}
            </span>
          </button>
        ))}
      </div>

      <div className="pt-2 border-t border-white/10 space-y-2">
        <p className="text-[10.5px] uppercase tracking-wider text-white/50 font-semibold">
          Tayang Segera Tutup ({closingVacancies.length}) &amp; Urgent ({urgentVacancies.length})
        </p>
        <div className="flex flex-wrap gap-1.5">
          {closingVacancies.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => onNavigateTab('vacancies')}
              className="px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-[10.5px] text-amber-200 hover:bg-amber-500/30 transition-colors cursor-pointer"
            >
              ⏳ {v.name}: sisa {v.remainingSlot}
            </button>
          ))}
          {urgentVacancies.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => onNavigateTab('vacancies')}
              className="px-2.5 py-1 rounded-full bg-[#e87d24]/20 border border-[#e87d24]/40 text-[10.5px] text-[#ffb673] hover:bg-[#e87d24]/30 transition-colors cursor-pointer"
            >
              🔥 {v.name}: terisi {v.filledSlot}/{v.totalSlot}
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export default HRDRecentApplicantsCard;

