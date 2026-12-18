import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { FiBriefcase, FiCheckCircle, FiUserCheck, FiUsers } from 'react-icons/fi';
import { isVacancyPublished } from '../../data/jobs';
import { APPLICATION_STATUSES, getGlassCardStyle, getGlassEnterMotion } from './hrdTheme';
import { useTheme } from '../../context/ThemeContext';
import HRDStatsCard from './overview/HRDStatsCard';
import HRDBroadcastCard from './overview/HRDBroadcastCard';
import HRDStatusChart from './overview/HRDStatusChart';
import HRDRecentApplicantsCard from './overview/HRDRecentApplicantsCard';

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
  const [chartMode, setChartMode] = useState('occupancy');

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
      const shortDept = String(v.department || v.name || 'Lainnya').split('(')[0].trim() || 'Lainnya';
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
      return { label, value: d.remaining, display: `${d.remaining} sisa`, pct: d.remaining };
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
    [vacancies],
  );
  const urgentVacancies = useMemo(
    () => vacancies.filter((v) => isVacancyPublished(v) && v.priority === 'urgent').slice(0, 3),
    [vacancies],
  );
  const recentApplicants = useMemo(() => applications.slice(0, 3), [applications]);

  return (
    <div className="space-y-6">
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

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <HRDStatsCard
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
        <HRDStatsCard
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
        <HRDStatsCard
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
        <HRDStatsCard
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

      <HRDBroadcastCard
        cardStyle={cardStyle}
        closingCount={closingVacancies.length}
        onSendBroadcast={onSendBroadcast}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <HRDStatusChart
          cardStyle={cardStyle}
          isLight={isLight}
          chartMode={chartMode}
          onChangeChartMode={setChartMode}
          stats={stats}
          chartBars={chartBars}
        />
        <HRDRecentApplicantsCard
          cardStyle={cardStyle}
          recentApplicants={recentApplicants}
          closingVacancies={closingVacancies}
          urgentVacancies={urgentVacancies}
          onNavigateTab={onNavigateTab}
          onSelectApplicant={onSelectApplicant}
          onOpenApplicantDetail={onOpenApplicantDetail}
        />
      </div>
    </div>
  );
}

export default HRDOverviewTab;
