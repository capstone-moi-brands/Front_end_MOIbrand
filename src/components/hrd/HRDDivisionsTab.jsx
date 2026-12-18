import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  FiArrowUpRight,
  FiBriefcase,
  FiChevronRight,
  FiLayers,
  FiSearch,
  FiUsers,
} from 'react-icons/fi';
import { getGlassCardStyle, getGlassEnterMotion } from './hrdTheme';
import { useTheme } from '../../context/ThemeContext';
import { isVacancyPublished } from '../../data/jobs';

function HRDDivisionsTab({
  vacancies,
  applications,
  onSelectJob,
  onSelectDivision,
  onShowAllApplicants,
  onNavigateVacancies,
}) {
  const { isLight } = useTheme();
  const cardStyle = getGlassCardStyle(isLight);
  const [query, setQuery] = useState('');

  // Hitung jumlah total pelamar & pelamar baru ('Masuk') per lowongan.
  const applicantStatsByJob = useMemo(() => {
    const statsMap = new Map();
    applications.forEach((app) => {
      if (!app?.jobId) return;
      const prev = statsMap.get(app.jobId) || { total: 0, newCount: 0 };
      prev.total += 1;
      if (app.status === 'Masuk') prev.newCount += 1;
      statsMap.set(app.jobId, prev);
    });
    return statsMap;
  }, [applications]);

  const totalNewApplicants = useMemo(
    () => applications.filter((a) => a.status === 'Masuk').length,
    [applications]
  );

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
          jobs: [],
        });
      }
      const entry = map.get(key);
      const published = isVacancyPublished(v);
      entry.totalPositions += 1;
      if (published) {
        entry.openPositions += 1;
        entry.remainingSlots += v.remainingSlot;
      }
      entry.filledSlots += v.filledSlot;
      entry.totalSlots += v.totalSlot;
      entry.brands.add(v.name);
      const jobAppStats = applicantStatsByJob.get(v.id) || { total: 0, newCount: 0 };
      entry.jobs.push({
        ...v,
        published,
        applicantCount: jobAppStats.total,
        newApplicantCount: jobAppStats.newCount,
      });
    });

    return Array.from(map.values()).map((d) => {
      const applicants = d.jobs.reduce((sum, j) => sum + j.applicantCount, 0);
      const newApplicants = d.jobs.reduce((sum, j) => sum + j.newApplicantCount, 0);
      return {
        ...d,
        brands: Array.from(d.brands),
        applicants,
        newApplicants,
      };
    });
  }, [vacancies, applicantStatsByJob]);

  const filteredDivisions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return divisions;
    return divisions
      .map((div) => {
        const divMatch =
          div.department.toLowerCase().includes(q) ||
          div.brands.some((b) => String(b).toLowerCase().includes(q));
        if (divMatch) return div;
        const matchingJobs = div.jobs.filter(
          (j) =>
            String(j.roleTitle || '').toLowerCase().includes(q) ||
            String(j.name || '').toLowerCase().includes(q)
        );
        if (matchingJobs.length === 0) return null;
        return { ...div, jobs: matchingJobs };
      })
      .filter(Boolean);
  }, [divisions, query]);

  return (
    <div className="space-y-5">
      <motion.div
        {...getGlassEnterMotion(0)}
        className="flex flex-col lg:flex-row lg:items-end justify-between gap-3"
      >
        <div>
          <span className="inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.18em] text-[#ef9c44] font-semibold">
            <FiLayers size={11} />
            Pelamar Masuk · Divisi &amp; Brand
          </span>
          <h2 className="font-serif-display text-xl sm:text-2xl font-semibold text-white mt-0.5">
            Pilih Divisi, Brand &amp; Lowongan Kerja
          </h2>
          <p className="text-xs text-white/60 mt-0.5">
            Pilih loker di dalam masing-masing divisi &amp; brand terlebih dahulu untuk meninjau daftar calon kandidatnya.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[220px] flex-1 sm:flex-initial">
            <FiSearch
              size={13}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/45 pointer-events-none"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari divisi, brand, loker..."
              className="w-full pl-9 pr-3 py-2 rounded-full bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#ef9c44]"
            />
          </div>

          {onShowAllApplicants && (
            <button
              type="button"
              onClick={onShowAllApplicants}
              className="btn-glass inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold text-white cursor-pointer shrink-0"
            >
              <FiUsers size={13} className="text-[#ef9c44]" />
              Semua Pelamar ({applications.length})
              {totalNewApplicants > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-[#e87d24] text-[9.5px] font-bold text-white">
                  {totalNewApplicants} baru
                </span>
              )}
            </button>
          )}
        </div>
      </motion.div>

      {filteredDivisions.length === 0 ? (
        <div
          style={cardStyle}
          className="rounded-3xl border border-white/16 p-10 text-center space-y-3"
        >
          <p className="text-sm font-semibold text-white">
            {vacancies.length === 0
              ? 'Belum ada lowongan kerja yang terdaftar.'
              : 'Tidak ada divisi atau loker yang cocok dengan pencarian.'}
          </p>
          <p className="text-xs text-white/60">
            {vacancies.length === 0
              ? 'Buat lowongan terlebih dahulu atau lihat semua pelamar masuk yang sudah ada.'
              : 'Coba kata kunci lain untuk mencari divisi, brand, atau posisi lowongan.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="btn-glass px-4 py-2 rounded-full text-xs font-semibold text-white cursor-pointer"
              >
                Reset Pencarian
              </button>
            )}
            {vacancies.length === 0 && onNavigateVacancies && (
              <button
                type="button"
                onClick={onNavigateVacancies}
                className="btn-orange inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white cursor-pointer"
              >
                <FiBriefcase size={13} />
                Kelola Lowongan
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredDivisions.map((div, idx) => {
            const filledPct =
              div.totalSlots > 0 ? Math.round((div.filledSlots / div.totalSlots) * 100) : 0;

            return (
              <motion.div
                key={div.department}
                {...getGlassEnterMotion(idx + 1, 0.05)}
                style={{
                  ...cardStyle,
                  background: `radial-gradient(circle at 85% 15%, ${div.accent || 'rgba(111,179,76,0.18)'}, transparent 58%), ${cardStyle.background}`,
                }}
                className="rounded-3xl border border-white/16 hover:border-white/28 p-5 flex flex-col justify-between gap-4 transition-colors"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-white/95 flex items-center justify-center p-2 shrink-0">
                      <img
                        src={div.logo}
                        alt={div.department}
                        className="max-h-8 w-auto object-contain"
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      {div.newApplicants > 0 && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#e87d24]/25 border border-[#ef9c44]/45 text-[10px] font-semibold text-[#ffd49e]">
                          {div.newApplicants} baru
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/[0.08] border border-white/15 text-[10.5px] font-semibold text-white/85">
                        <FiUsers size={11} className="text-[#ef9c44]" />
                        {div.applicants} pelamar
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm sm:text-base font-semibold text-white">
                      {div.department}
                    </h3>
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

                  {/* Daftar Loker dalam Divisi & Brand ini */}
                  <div className="space-y-1.5 pt-1">
                    <p className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                      Pilih Lowongan ({div.jobs.length})
                    </p>
                    <div className="space-y-1.5">
                      {div.jobs.map((job) => (
                        <button
                          key={job.id}
                          type="button"
                          onClick={() => onSelectJob?.(job)}
                          className="w-full text-left px-3 py-2.5 rounded-2xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 hover:border-white/25 transition-all flex items-center justify-between gap-2.5 cursor-pointer group"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                  job.published ? 'bg-[#6fb34c]' : 'bg-white/35'
                                }`}
                              />
                              <p className="text-xs font-semibold text-white truncate">
                                {job.roleTitle}
                              </p>
                            </div>
                            <p className="text-[10.5px] text-white/55 truncate pl-3">
                              {job.name} · {job.published ? `Sisa ${job.remainingSlot} slot` : 'Ditutup'}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {job.newApplicantCount > 0 && (
                              <span className="px-1.5 py-0.5 rounded-full bg-[#e87d24] text-[9.5px] font-bold text-white">
                                {job.newApplicantCount} baru
                              </span>
                            )}
                            <span className="px-2 py-0.5 rounded-full bg-white/[0.08] border border-white/12 text-[10px] font-semibold text-white/80">
                              {job.applicantCount} pelamar
                            </span>
                            <FiChevronRight
                              size={13}
                              className="text-white/45 group-hover:text-[#ef9c44] transition-colors"
                            />
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {onSelectDivision && div.jobs.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onSelectDivision(div.department)}
                    className="btn-glass w-full py-2 rounded-full text-[11px] font-semibold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    Lihat Semua Pelamar Divisi Ini ({div.applicants})
                    <FiArrowUpRight size={12} className="text-[#ef9c44]" />
                  </button>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default HRDDivisionsTab;
