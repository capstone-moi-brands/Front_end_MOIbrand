import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  FiArrowUpRight,
  FiBell,
  FiBriefcase,
  FiCheckCircle,
  FiClock,
  FiSend,
  FiTrendingUp,
  FiUserCheck,
  FiUsers,
} from 'react-icons/fi';
import { isVacancyPublished } from '../../data/jobs';
import {
  APPLICATION_STATUSES,
  STATUS_PILL_STYLE,
  V57_EASE,
  getGlassCardStyle,
  getGlassEnterMotion,
} from './hrdTheme';
import { useTheme } from '../../context/ThemeContext';
import { broadcastSchema } from '../../schemas/hrdSchema';

function StatsCard({ title, value, sub, change, icon: Icon, accentColor, sparkPoints, index, onClick }) {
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

function HRDOverviewTab({
  user,
  stats,
  vacancies,
  applications,
  onNavigateTab,
  onSelectApplicant,
  onOpenApplicantDetail,
  onSendBroadcast,
}) {
  const { isLight } = useTheme();
  const cardStyle = getGlassCardStyle(isLight);
  const [chartMode, setChartMode] = useState('occupancy'); // 'occupancy' | 'pipeline' | 'divisions'
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(broadcastSchema),
    defaultValues: { message: '' },
  });
  const broadcastText = useWatch({ control, name: 'message' }) || '';

  const chartBars = useMemo(() => {
    if (chartMode === 'pipeline') {
      const counts = APPLICATION_STATUSES.map((status) => ({
        label: status,
        value: applications.filter((a) => a.status === status).length,
      }));
      const maxVal = Math.max(1, ...counts.map((c) => c.value));
      return counts.map((item) => ({
        ...item,
        display: String(item.value),
        pct: Math.max(14, Math.round((item.value / maxVal) * 100)),
        highlight: item.label === 'Screening' || item.label === 'Diterima',
      }));
    }

    const deptMap = new Map();
    vacancies.forEach((v) => {
      if (!v) return;
      const shortDept =
        String(v.department || v.name || 'Lainnya').split('(')[0].trim() || 'Lainnya';
      const prev = deptMap.get(shortDept) || { filled: 0, remaining: 0, total: 0 };
      const published = isVacancyPublished(v);
      deptMap.set(shortDept, {
        filled: prev.filled + (Number(v.filledSlot) || 0),
        remaining: prev.remaining + (published ? Number(v.remainingSlot) || 0 : 0),
        total: prev.total + (Number(v.totalSlot) || 0),
      });
    });

    const list = Array.from(deptMap.entries()).map(([label, d]) => {
      if (chartMode === 'occupancy') {
        const pctFilled = d.total > 0 ? Math.round((d.filled / d.total) * 100) : 0;
        return {
          label,
          value: d.filled,
          display: `${d.filled}/${d.total}`,
          pct: Math.max(14, pctFilled),
          highlight: pctFilled >= 60,
        };
      }
      return {
        label,
        value: d.remaining,
        display: `${d.remaining} sisa`,
        pct: d.remaining,
      };
    });

    if (chartMode === 'divisions') {
      const maxVal = Math.max(1, ...list.map((c) => c.value));
      const topVal = Math.max(...list.map((c) => c.value));
      return list.map((item) => ({
        ...item,
        pct: Math.max(14, Math.round((item.value / maxVal) * 100)),
        highlight: item.value === topVal && item.value > 0,
      }));
    }

    return list;
  }, [chartMode, applications, vacancies]);

  const closingVacancies = useMemo(
    () => vacancies.filter((v) => isVacancyPublished(v) && v.priority === 'closing'),
    [vacancies]
  );

  const urgentVacancies = useMemo(
    () => vacancies.filter((v) => isVacancyPublished(v) && v.priority === 'urgent').slice(0, 3),
    [vacancies]
  );

  const recentApplicants = useMemo(() => applications.slice(0, 3), [applications]);

  const onBroadcastSubmit = (values) => {
    onSendBroadcast(values.message);
    reset();
  };

  return (
    <div className="space-y-6">
      {/* Greeting Banner */}
      <motion.div
        {...getGlassEnterMotion(0)}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
      >
        <div>
          <span className="text-[11px] uppercase tracking-[0.22em] text-[#ef9c44] font-semibold">
            PT Tangga Hijau Kreasi · HRD Control Center
          </span>
          <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold text-white mt-1">
            Selamat Datang, {user?.name || 'Admin HRD'}
          </h1>
          <p className="text-xs sm:text-sm text-white/65 mt-1">
            Atur kuota dibuka, tanggal tutup, dan kirim info real-time yang langsung tampil di Portal Lowongan Kerja.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigateTab('vacancies')}
            className="btn-orange px-4 py-2 rounded-full text-xs font-semibold text-white cursor-pointer"
          >
            Kelola Lowongan
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('applicants')}
            className="btn-glass px-4 py-2 rounded-full text-xs font-medium text-white cursor-pointer"
          >
            Lihat Pelamar ({applications.length})
          </button>
        </div>
      </motion.div>

      {/* 4 Glassy Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <StatsCard
          index={1}
          title="Tayang di Portal"
          value={stats.openCount}
          sub={`${stats.closingCount} Segera Tutup · ${stats.urgentCount} Urgent`}
          change={`dari ${stats.totalPositions} posisi`}
          icon={FiBriefcase}
          accentColor="text-[#6fb34c]"
          sparkPoints="2,20 14,15 26,18 38,10 50,12 62,6"
          onClick={() => onNavigateTab('vacancies')}
        />
        <StatsCard
          index={2}
          title="Sudah Terisi"
          value={`${stats.allFilledSlots} / ${stats.allTotalSlots}`}
          sub="Kandidat menempati kuota"
          change={`${stats.fillRate}% Terisi`}
          icon={FiUserCheck}
          accentColor="text-[#ef9c44]"
          sparkPoints="2,22 14,19 26,13 38,14 50,8 62,5"
          onClick={() => onNavigateTab('vacancies')}
        />
        <StatsCard
          index={3}
          title="Sisa Slot Kosong"
          value={stats.totalSlots}
          sub="Aktif & bisa dilamar"
          change="Real-Time"
          icon={FiCheckCircle}
          accentColor="text-[#ffb673]"
          sparkPoints="2,18 14,14 26,16 38,9 50,11 62,4"
          onClick={() => onNavigateTab('vacancies')}
        />
        <StatsCard
          index={4}
          title="Pelamar Masuk"
          value={stats.applicantCount}
          sub={`${stats.newApplicantCount} menunggu review`}
          change="Terdata"
          icon={FiUsers}
          accentColor="text-sky-300"
          sparkPoints="2,21 14,17 26,12 38,15 50,7 62,4"
          onClick={() => onNavigateTab('applicants')}
        />
      </div>

      {/* Quick Broadcast / Live Info to Portal Pelamar */}
      <motion.form
        {...getGlassEnterMotion(5)}
        noValidate
        onSubmit={handleSubmit(onBroadcastSubmit)}
        style={cardStyle}
        className="rounded-2xl border border-white/16 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
      >
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-[#ef9c44]/20 border border-[#ef9c44]/40 flex items-center justify-center">
            <FiBell size={16} className="text-[#ef9c44]" />
          </div>
          <div>
            <p className="text-xs font-semibold text-white">Kirim Info Real-Time ke Portal Pelamar</p>
            <p className="text-[11px] text-white/55">
              Saat ini ada <strong className="text-amber-200">{closingVacancies.length}</strong> lowongan
              berstatus Segera Tutup yang tayang di Portal.
            </p>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-1 lg:max-w-xl">
          <div className="flex flex-1 flex-wrap sm:flex-nowrap items-center gap-2">
            <input
              type="text"
              aria-invalid={Boolean(errors.message)}
              {...register('message')}
              placeholder="Tulis pengumuman cepat untuk pelamar (mis. Segera daftar sebelum tutup)..."
              className="w-full px-3.5 py-2 rounded-full bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#ef9c44]"
            />
            <button
              type="submit"
              disabled={!broadcastText.trim()}
              className="btn-orange inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shrink-0"
            >
              <FiSend size={12} />
              Kirim Info
            </button>
            <button
              type="button"
              onClick={() =>
                onSendBroadcast(
                  `Pengingat HRD: ${closingVacancies.length} posisi bertanda Segera Tutup masih menerima lamaran saat ini.`
                )
              }
              className="btn-glass px-3.5 py-2 rounded-full text-[11px] font-medium text-amber-200 cursor-pointer shrink-0"
            >
              Blast Info Segera Tutup
            </button>
          </div>
          {errors.message && (
            <p role="alert" className="text-[11px] text-rose-300 pl-2">
              {errors.message.message}
            </p>
          )}
        </div>
      </motion.form>

      {/* V57 Lower Two-Column Glass Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Animated Glass Bar Chart */}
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
                  onClick={() => setChartMode(opt.id)}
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
                    transition={{
                      duration: 0.52,
                      delay: 0.14 + idx * 0.06,
                      ease: V57_EASE,
                    }}
                    style={{
                      height: `${bar.pct}%`,
                      transformOrigin: 'bottom',
                    }}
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

        {/* Right: Prioritas & Pelamar Terbaru */}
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
      </div>
    </div>
  );
}

export default HRDOverviewTab;
