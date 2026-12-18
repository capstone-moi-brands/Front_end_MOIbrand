import { motion } from 'framer-motion';
import { FiArrowUpRight } from 'react-icons/fi';
import { useTheme } from '../../../context/ThemeContext';
import { getGlassCardStyle, getGlassEnterMotion } from '../hrdTheme';

function HRDStatsCard({ title, value, sub, change, icon: Icon, accentColor, sparkPoints, index, onClick }) {
  const { isLight } = useTheme();
  return (
    <motion.div
      {...getGlassEnterMotion(index)}
      whileHover={{ y: -5 }}
      onClick={onClick}
      style={getGlassCardStyle(isLight)}
      className={`rounded-2xl border border-white/16 p-4 sm:p-5 flex flex-col justify-between gap-3 transition-colors hover:border-white/30 ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="w-9 h-9 rounded-xl bg-white/[0.08] border border-white/15 flex items-center justify-center shrink-0">
          <Icon size={17} className={accentColor} />
        </div>
        <span className="inline-flex items-center gap-0.5 text-[10.5px] font-semibold text-[#9be276] bg-[#6fb34c]/15 border border-[#6fb34c]/30 px-2 py-0.5 rounded-full">
          <FiArrowUpRight size={12} />
          {change}
        </span>
      </div>

      <div className="flex items-end justify-between gap-2 pt-1">
        <div>
          <p className="text-[11px] text-white/60 font-medium">{title}</p>
          <p className="text-2xl sm:text-3xl font-bold text-white mt-0.5 tracking-tight">{value}</p>
          {sub && <p className="text-[10.5px] text-white/50 mt-0.5">{sub}</p>}
        </div>
        <svg viewBox="0 0 64 26" className="w-16 h-7 shrink-0 opacity-85" aria-hidden="true">
          <polyline
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={accentColor}
            points={sparkPoints}
          />
        </svg>
      </div>
    </motion.div>
  );
}

export default HRDStatsCard;

