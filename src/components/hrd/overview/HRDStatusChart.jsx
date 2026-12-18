import { motion } from 'framer-motion';
import { FiTrendingUp } from 'react-icons/fi';
import { V57_EASE, getGlassEnterMotion } from '../hrdTheme';

function HRDStatusChart({ cardStyle, isLight, chartMode, onChangeChartMode, stats, chartBars }) {
  return (
    <motion.div
      {...getGlassEnterMotion(6)}
      style={cardStyle}
      className="lg:col-span-7 rounded-3xl border border-white/16 p-5 sm:p-6 flex flex-col justify-between gap-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <FiTrendingUp size={15} className="text-[#ef9c44]" />
            <h2 className="text-sm sm:text-base font-semibold text-white">
              {chartMode === 'occupancy'
                ? 'Progres Keterisian Lowongan'
                : chartMode === 'pipeline'
                  ? 'Pipeline Status Pelamar'
                  : 'Sisa Slot per Divisi'}
            </h2>
          </div>
          <p className="text-[11px] text-white/55 mt-0.5">
            {chartMode === 'occupancy'
              ? `Total terisi ${stats.allFilledSlots} dari ${stats.allTotalSlots} kuota (${stats.fillRate}%)`
              : chartMode === 'pipeline'
                ? 'Distribusi kandidat berdasarkan tahapan rekrutmen saat ini'
                : 'Jumlah sisa slot aktif yang tayang pada setiap departemen'}
          </p>
        </div>

        <div className="inline-flex p-1 rounded-full bg-white/[0.06] border border-white/12">
          {[
            { id: 'occupancy', label: 'Terisi' },
            { id: 'pipeline', label: 'Pipeline' },
            { id: 'divisions', label: 'Sisa Divisi' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChangeChartMode(opt.id)}
              className={`px-3 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer ${
                chartMode === opt.id
                  ? 'hrd-active-pill hrd-active-label bg-white text-[#12160e] shadow-sm font-semibold'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="h-[210px] pt-4 flex items-end justify-between gap-3 sm:gap-5 border-b border-white/10 pb-3">
        {chartBars.map((bar, idx) => (
          <div key={bar.label} className="flex-1 h-full flex flex-col items-center justify-end gap-2">
            <span className="text-[11px] font-bold text-white/85 whitespace-nowrap">
              {bar.display}
            </span>
            <div className="w-full max-w-[52px] flex-1 flex items-end">
              <motion.div
                key={`${chartMode}-${bar.label}`}
                initial={{ scaleY: 0, opacity: 0 }}
                animate={{ scaleY: 1, opacity: 1 }}
                transition={{ duration: 0.52, delay: 0.14 + idx * 0.06, ease: V57_EASE }}
                style={{ height: `${bar.pct}%`, transformOrigin: 'bottom' }}
                className={`w-full rounded-t-2xl border transition-shadow ${
                  bar.highlight
                    ? isLight
                      ? 'bg-gradient-to-t from-[#4D6080]/85 via-[#F4721E]/88 to-[#FFA866] border-[#F4721E]/65 shadow-[0_0_24px_rgba(244,114,30,0.3)]'
                      : 'bg-gradient-to-t from-[#6fb34c]/75 via-[#ef9c44]/80 to-[#ffd296] border-[#ffcf94]/60 shadow-[0_0_26px_rgba(239,156,68,0.35)]'
                    : isLight
                      ? 'bg-gradient-to-t from-[#4D6080]/30 to-[#4D6080]/65 border-[#4D6080]/40'
                      : 'bg-gradient-to-t from-white/[0.06] to-white/[0.22] border-white/20'
                }`}
              />
            </div>
            <span className="text-[10.5px] text-white/65 text-center leading-tight line-clamp-2 min-h-[26px] flex items-center">
              {bar.label}
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

export default HRDStatusChart;

