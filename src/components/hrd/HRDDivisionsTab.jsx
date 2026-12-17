import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { FiArrowUpRight, FiUsers } from 'react-icons/fi';
import { getGlassCardStyle, getGlassEnterMotion } from './hrdTheme';
import { useTheme } from '../../context/ThemeContext';

function HRDDivisionsTab({ vacancies, applications, onSelectDivision }) {
  const { isLight } = useTheme();
  const cardStyle = getGlassCardStyle(isLight);
  const divisions = useMemo(() => {
    const map = new Map();
    vacancies.forEach((v) => {
      if (!v) return;
      const key = String(v.department || v.name || 'Lainnya').trim() || 'Lainnya';
      if (!map.has(key)) {
        map.set(key, {
          department: key,
          logo: v.logo,
          accent: v.accent,
          totalPositions: 0,
          openPositions: 0,
          totalSlots: 0,
          filledSlots: 0,
          remainingSlots: 0,
          brands: new Set(),
          jobIds: new Set(),
        });
      }
      const entry = map.get(key);
      entry.totalPositions += 1;
      if (v.isOpen) {
        entry.openPositions += 1;
        entry.remainingSlots += v.remainingSlot;
      }
      entry.filledSlots += v.filledSlot;
      entry.totalSlots += v.totalSlot;
      entry.brands.add(v.name);
      entry.jobIds.add(v.id);
    });

    return Array.from(map.values()).map((d) => ({
      ...d,
      brands: Array.from(d.brands),
      applicants: applications.filter((a) => d.jobIds.has(a.jobId)).length,
    }));
  }, [vacancies, applications]);

  return (
    <div className="space-y-5">
      <motion.div {...getGlassEnterMotion(0)}>
        <h2 className="font-serif-display text-xl sm:text-2xl font-semibold text-white">
          Divisi &amp; Brand Ekosistem MOI
        </h2>
        <p className="text-xs text-white/60 mt-0.5">
          Ringkasan keterisian kuota per unit operasional PT Tangga Hijau Kreasi. Klik kartu untuk memfilter lowongan.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {divisions.map((div, idx) => {
          const filledPct =
            div.totalSlots > 0 ? Math.round((div.filledSlots / div.totalSlots) * 100) : 0;
          return (
            <motion.button
              key={div.department}
              type="button"
              {...getGlassEnterMotion(idx + 1, 0.05)}
              whileHover={{ y: -5 }}
              onClick={() => onSelectDivision(div.department)}
              style={{
                ...cardStyle,
                background: `radial-gradient(circle at 85% 15%, ${div.accent || 'rgba(111,179,76,0.18)'}, transparent 58%), ${cardStyle.background}`,
              }}
              className="text-left rounded-3xl border border-white/16 hover:border-white/30 p-5 space-y-4 transition-colors cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white/95 flex items-center justify-center p-2 shrink-0">
                  <img src={div.logo} alt={div.department} className="max-h-8 w-auto object-contain" />
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/[0.08] border border-white/15 text-[10.5px] text-white/80">
                  Kelola <FiArrowUpRight size={12} className="text-[#ef9c44]" />
                </span>
              </div>

              <div>
                <h3 className="text-sm sm:text-base font-semibold text-white">{div.department}</h3>
                <p className="text-[11px] text-white/60 mt-0.5">{div.brands.join(' · ')}</p>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-white/10">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-white/75">
                    Terisi{' '}
                    <strong className="text-[#ef9c44]">
                      {div.filledSlots}/{div.totalSlots}
                    </strong>{' '}
                    ({filledPct}%)
                  </span>
                  <span className="text-[#9be276] font-semibold">
                    {div.remainingSlots} sisa · {div.openPositions}/{div.totalPositions} dibuka
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#6fb34c] to-[#ef9c44]"
                    style={{ width: `${Math.max(6, filledPct)}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] text-white/65">
                <FiUsers size={12} className="text-[#ef9c44]" />
                <span>{div.applicants} pelamar terdaftar di divisi ini</span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

export default HRDDivisionsTab;
