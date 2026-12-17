import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FiAlertTriangle,
  FiAward,
  FiBriefcase,
  FiCalendar,
  FiCheckCircle,
  FiCpu,
  FiExternalLink,
  FiFileText,
  FiMail,
  FiMessageSquare,
  FiPhone,
  FiRefreshCw,
  FiSearch,
  FiSend,
  FiUsers,
} from 'react-icons/fi';
import {
  HRD_DECISION_STATUSES,
  STATUS_DOT_STYLE,
  STATUS_PILL_STYLE,
  getGlassCardStyle,
  getGlassEnterMotion,
} from './hrdTheme';
import { normalizeScreeningResult, resolveUploadUrl } from '../../services/api';
import { useTheme } from '../../context/ThemeContext';

const QUICK_NOTES = [
  'Lolos screening awal, silakan tunggu jadwal wawancara.',
  'Undangan wawancara dikirim via WhatsApp/Email.',
  'Selamat, Anda diterima bergabung di MOI Fresh!',
];

// Status awal yang ditetapkan otomatis oleh screening AI saat lamaran dikirim.
// HRD hanya melihatnya sebagai badge informasi dan tidak dapat memilih atau
// memundurkan status pelamar kembali ke tahap ini.
const AI_PRESET_STATUSES = ['Masuk', 'Screening'];

// Daftar poin (bullet) untuk panel Hasil AI Screening dengan aksen warna dark-glass HRD.
function ScreeningBulletList({ items, dotClassName = 'bg-white/60' }) {
  if (!items || items.length === 0) return null;
  return (
    <ul className="space-y-1.5">
      {items.map((item, index) => (
        <li
          key={`${index}-${item}`}
          className="flex items-start gap-2 text-[11px] text-white/80 leading-relaxed"
        >
          <span className={`mt-[6px] h-1.5 w-1.5 rounded-full shrink-0 ${dotClassName}`} />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

// Tombol "Hitung Ulang AI": memicu re-screen hasil screening AI pelamar dan
// menampilkan indikator loading (spinner) selama proses berjalan.
function RescreenAiButton({ onClick, loading, disabled, isLight }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading || disabled}
      className="btn-glass inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10.5px] font-semibold text-white cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
    >
      {loading ? (
        <span
          className={`w-3 h-3 rounded-full border-2 animate-spin ${
            isLight
              ? 'border-[#1a2216]/25 border-t-[#1a2216]'
              : 'border-white/30 border-t-white'
          }`}
        />
      ) : (
        <FiRefreshCw size={11} className="text-[#ef9c44]" />
      )}
      {loading ? 'Menghitung…' : 'Hitung Ulang AI'}
    </button>
  );
}

function HRDApplicantsTab({
  applications,
  filteredApplications,
  vacancies,
  searchQuery,
  onSearchChange,
  screeningFilter,
  onScreeningFilterChange,
  selectedApplicantId,
  onSelectApplicant,
  onStatusChange,
  onSendApplicantNote,
  statusSavingId,
  noteSavingId,
  onRescreenApplicant,
  onJumpToVacancy,
}) {
  const { isLight } = useTheme();
  const cardStyle = getGlassCardStyle(isLight);
  const activeApplicant =
    filteredApplications.find((a) => a.id === selectedApplicantId) ||
    filteredApplications[0] ||
    null;

  // Indikator loading saat status / pesan HRD sedang disimpan ke backend.
  const isStatusSaving = Boolean(activeApplicant && statusSavingId === activeApplicant.id);
  const isNoteSaving = Boolean(activeApplicant && noteSavingId === activeApplicant.id);

  const [noteDrafts, setNoteDrafts] = useState({});
  const noteDraft = activeApplicant
    ? (noteDrafts[activeApplicant.id] ?? activeApplicant.hrdNote ?? '')
    : '';

  const setNoteDraft = (val) => {
    if (!activeApplicant) return;
    setNoteDrafts((prev) => ({ ...prev, [activeApplicant.id]: val }));
  };

  // Status proses "Hitung Ulang AI": id pelamar yang sedang diproses & pesan error
  // (dikaitkan ke id pelamar agar tidak bocor ke pelamar lain saat berpindah).
  const [rescreeningId, setRescreeningId] = useState(null);
  const [rescreenError, setRescreenError] = useState({ id: null, message: '' });

  const isRescreening = Boolean(activeApplicant && rescreeningId === activeApplicant.id);
  const activeRescreenError =
    activeApplicant && rescreenError.id === activeApplicant.id ? rescreenError.message : '';

  const handleRescreen = async () => {
    if (!activeApplicant || isRescreening) return;
    const id = activeApplicant.id;
    setRescreeningId(id);
    setRescreenError({ id: null, message: '' });
    try {
      await onRescreenApplicant?.(id);
    } catch (err) {
      setRescreenError({
        id,
        message:
          err?.message || 'Gagal menghitung ulang skrining AI. Silakan coba lagi.',
      });
    } finally {
      setRescreeningId((prev) => (prev === id ? null : prev));
    }
  };

  const matchedJob = activeApplicant
    ? vacancies.find((v) => v.id === activeApplicant.jobId) || null
    : null;

  const initials = activeApplicant
    ? String(activeApplicant.applicantName || '')
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w.charAt(0).toUpperCase())
        .join('')
    : '';

  // Hasil AI Screening (relasi tunggal `screeningResult`): skor kecocokan 0-100,
  // ringkasan/justifikasi, daftar kelebihan & kekurangan, rekomendasi keputusan,
  // serta saran pertanyaan wawancara. `normalizeScreeningResult` memetakan berbagai
  // alias field dari backend (termasuk lamaran lama) menjadi bentuk yang konsisten.
  const screeningResult = normalizeScreeningResult(activeApplicant?.screeningResult);
  const aiScoreRaw = screeningResult?.score ?? '';
  const aiScoreNum = Number(aiScoreRaw);
  const hasAiScore =
    aiScoreRaw !== '' && aiScoreRaw !== null && aiScoreRaw !== undefined && Number.isFinite(aiScoreNum);
  const aiScoreLabel = hasAiScore ? `${Math.round(aiScoreNum)}/100` : String(aiScoreRaw || '');
  const aiScorePct = hasAiScore ? Math.max(0, Math.min(100, Math.round(aiScoreNum))) : 0;
  const screeningInsight = screeningResult?.insight || '';
  const screeningStatus = screeningResult?.status || '';
  const screeningStrengths = screeningResult?.strengths || [];
  const screeningWeaknesses = screeningResult?.weaknesses || [];
  const screeningRecommendation = screeningResult?.recommendation || '';
  const screeningQuestions = screeningResult?.interviewQuestions || [];
  // Hindari menampilkan teks rekomendasi dua kali saat backend hanya mengirim satu
  // field (rekomendasi sekaligus dianggap sebagai ringkasan/justifikasi).
  const screeningRecommendationText =
    screeningRecommendation && screeningRecommendation !== screeningInsight
      ? screeningRecommendation
      : '';
  const hasScreeningResult = Boolean(screeningResult);
  const hasScreeningDetails = Boolean(
    screeningInsight ||
      screeningStrengths.length > 0 ||
      screeningWeaknesses.length > 0 ||
      screeningRecommendationText ||
      screeningQuestions.length > 0
  );

  // URL berkas CV di backend (mis. "/uploads/cv/nama.pdf" → "http://localhost:3000/uploads/...").
  const cvHref = activeApplicant ? resolveUploadUrl(activeApplicant.cvUrl) : '';

  // Apakah status pelamar saat ini masih tahap awal otomatis dari AI (Masuk/Screening).
  const isAiPresetStatus = AI_PRESET_STATUSES.includes(activeApplicant?.status);

  const handleSubmitNote = (e) => {
    e.preventDefault();
    if (!activeApplicant || !noteDraft.trim()) return;
    const text = noteDraft.trim();
    onSendApplicantNote(activeApplicant.id, text);
    setNoteDrafts((prev) => ({ ...prev, [activeApplicant.id]: text }));
  };

  return (
    <div className="space-y-4">
      <motion.div
        {...getGlassEnterMotion(0)}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-3"
      >
        <div>
          <h2 className="font-serif-display text-xl sm:text-2xl font-semibold text-white">
            Pelamar Masuk
          </h2>
          <p className="text-xs text-white/60 mt-0.5">
            Tinjau profil pelamar, ubah tahap seleksi, dan kirim info langsung ke Portal Pelamar secara real-time.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.07] border border-white/15 text-xs text-white/80 self-start sm:self-auto">
          <FiUsers size={13} className="text-[#ef9c44]" />
          {applications.length} Total Pelamar
        </span>
      </motion.div>

      {/* V57 Messages-style 3-Column Glassy Master-Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Column 1: Left Glass List Panel */}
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

          <div className="grid grid-cols-3 gap-1 p-1 rounded-full bg-white/[0.06] border border-white/12">
            {[
              { id: 'all', label: `Semua (${applications.length})` },
              {
                id: 'agree',
                label: `AI (${applications.filter((a) => a.aiScreeningChoice === 'agree').length})`,
              },
              {
                id: 'opt_out',
                label: `HR (${applications.filter((a) => a.aiScreeningChoice === 'opt_out').length})`,
              },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => onScreeningFilterChange(f.id)}
                className={`py-1.5 rounded-full text-[10.5px] font-semibold transition-all cursor-pointer ${
                  screeningFilter === f.id
                    ? 'bg-white text-[#12160e] shadow-sm'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="space-y-1.5 overflow-y-auto max-h-[460px] pr-0.5">
            {filteredApplications.length === 0 ? (
              <p className="text-xs text-white/55 text-center py-8">
                Belum ada pelamar yang cocok dengan pencarian atau filter.
              </p>
            ) : (
              filteredApplications.map((app) => {
                const isSelected = activeApplicant?.id === app.id;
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
                      {String(app?.applicantName || '?').charAt(0).toUpperCase()}
                      <span
                        className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#161810] ${
                          STATUS_DOT_STYLE[app.status] || STATUS_DOT_STYLE.Masuk
                        }`}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-white truncate">
                          {app.applicantName}
                        </p>
                        <span className="text-[10px] text-white/45 shrink-0">{app.submittedAt}</span>
                      </div>
                      <p className="text-[11px] text-white/65 truncate mt-0.5">{app.jobTitle}</p>
                      <span className="inline-block mt-1 text-[10px] text-[#ffb673]">
                        {app.status}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </motion.div>

        {/* Column 2: Center Detail, Status Control & Live Message to Applicant */}
        <motion.div
          {...getGlassEnterMotion(2)}
          style={cardStyle}
          className="lg:col-span-8 xl:col-span-6 rounded-3xl border border-white/16 p-5 sm:p-6 flex flex-col justify-between gap-5"
        >
          {!activeApplicant ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-14 text-white/55 text-xs">
              Pilih salah satu pelamar dari daftar sebelah kiri untuk melihat detail lamaran.
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-white/10">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#6fb34c]/45 to-[#e88a2e]/45 border border-white/25 flex items-center justify-center text-base font-bold text-white shrink-0">
                    {initials}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base sm:text-lg font-semibold text-white">
                        {activeApplicant.applicantName}
                      </h3>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                          activeApplicant.aiScreeningChoice === 'agree'
                            ? 'bg-sky-500/20 text-sky-200 border-sky-400/35'
                            : 'bg-amber-500/20 text-amber-200 border-amber-400/35'
                        }`}
                      >
                        <FiCpu size={10} />
                        {hasScreeningResult && aiScoreLabel
                          ? `Skor AI ${aiScoreLabel}`
                          : activeApplicant.aiScreeningChoice === 'agree'
                            ? 'Screening AI'
                            : 'Review Manual HR (Opt-out)'}
                      </span>
                    </div>
                    <p className="text-xs text-[#ef9c44] font-medium mt-0.5">
                      {activeApplicant.jobTitle} ·{' '}
                      <span className="text-white/70">{activeApplicant.brandName}</span>
                    </p>
                  </div>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold border ${
                    STATUS_PILL_STYLE[activeApplicant.status] || STATUS_PILL_STYLE.Masuk
                  }`}
                >
                  {activeApplicant.status}
                </span>
              </div>

              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-2xl bg-white/[0.06] border border-white/12">
                    <p className="text-[10px] uppercase tracking-wider text-white/50">Kualifikasi</p>
                    <p className="text-xs sm:text-sm font-semibold text-white mt-1">
                      {activeApplicant.qualification}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-white/[0.06] border border-white/12">
                    <p className="text-[10px] uppercase tracking-wider text-white/50">
                      Ekspektasi Gaji
                    </p>
                    <p className="text-xs sm:text-sm font-semibold text-[#9be276] mt-1">
                      {activeApplicant.expectedSalary}
                    </p>
                  </div>
                </div>

                {/* Panel Hasil AI Screening (skor kecocokan, status, ringkasan, kelebihan,
                    kekurangan, rekomendasi keputusan & saran pertanyaan wawancara) */}
                {!hasScreeningResult && (
                  <div className="p-4 rounded-2xl bg-white/[0.05] border border-white/12 flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/85">
                        <FiCpu size={12} className="text-sky-300" />
                        Hasil AI Screening belum tersedia
                      </p>
                      <p className="text-[10.5px] text-white/55 mt-0.5">
                        Jalankan skrining AI untuk memperbarui skor &amp; detail kecocokan pelamar
                        ini.
                      </p>
                    </div>
                    <RescreenAiButton
                      onClick={handleRescreen}
                      loading={isRescreening}
                      disabled={!onRescreenApplicant}
                      isLight={isLight}
                    />
                  </div>
                )}

                {hasScreeningResult && (
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-sky-500/16 via-white/[0.05] to-white/[0.03] border border-sky-400/30 space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-sky-100">
                        <FiCpu size={13} className="text-sky-300" />
                        Hasil AI Screening
                      </span>
                      <div className="flex items-center gap-1.5">
                        <RescreenAiButton
                          onClick={handleRescreen}
                          loading={isRescreening}
                          disabled={!onRescreenApplicant}
                          isLight={isLight}
                        />
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-sky-500/20 text-sky-100 border border-sky-400/35">
                          {screeningStatus || 'SCREENED'}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-white/70">Skor Kecocokan AI</span>
                        <span className="font-semibold text-white">{aiScoreLabel || '—'}</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#6fb34c] to-[#ef9c44]"
                          style={{ width: `${Math.max(6, aiScorePct)}%` }}
                        />
                      </div>
                    </div>

                    {!hasScreeningDetails && (
                      <p className="text-[11px] text-white/55 leading-relaxed bg-white/[0.05] border border-white/10 rounded-xl p-3">
                        Detail analisis AI belum tersedia untuk pelamar ini.
                      </p>
                    )}

                    {/* 1. Ringkasan / Justifikasi Skor Kecocokan */}
                    {screeningInsight && (
                      <div className="space-y-1">
                        <p className="text-[10px] uppercase tracking-wider text-white/50">
                          Ringkasan / Justifikasi Skor
                        </p>
                        <p className="text-[11px] text-white/75 leading-relaxed bg-white/[0.05] border border-white/10 rounded-xl p-3">
                          {screeningInsight}
                        </p>
                      </div>
                    )}

                    {/* 2 & 3. Kelebihan / Poin Kuat & Kekurangan / Catatan Gap */}
                    {(screeningStrengths.length > 0 || screeningWeaknesses.length > 0) && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {screeningStrengths.length > 0 && (
                          <div className="rounded-xl bg-[#6fb34c]/10 border border-[#6fb34c]/25 p-3 space-y-1.5">
                            <p className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-[#a7e883] font-semibold">
                              <FiCheckCircle size={11} />
                              Kelebihan / Poin Kuat
                            </p>
                            <ScreeningBulletList
                              items={screeningStrengths}
                              dotClassName="bg-[#9be276]"
                            />
                          </div>
                        )}

                        {screeningWeaknesses.length > 0 && (
                          <div className="rounded-xl bg-rose-500/10 border border-rose-400/25 p-3 space-y-1.5">
                            <p className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-rose-200 font-semibold">
                              <FiAlertTriangle size={11} />
                              Kekurangan / Catatan Gap
                            </p>
                            <ScreeningBulletList
                              items={screeningWeaknesses}
                              dotClassName="bg-rose-300/80"
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {/* 4. Rekomendasi Keputusan & Saran Pertanyaan Wawancara */}
                    {(screeningRecommendationText || screeningQuestions.length > 0) && (
                      <div className="rounded-xl bg-[#ef9c44]/10 border border-[#ef9c44]/25 p-3 space-y-2.5">
                        {screeningRecommendationText && (
                          <div className="space-y-1">
                            <p className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-[#ffb673] font-semibold">
                              <FiAward size={11} />
                              Rekomendasi Keputusan HRD
                            </p>
                            <p className="text-[11px] text-white/85 leading-relaxed">
                              {screeningRecommendationText}
                            </p>
                          </div>
                        )}

                        {screeningQuestions.length > 0 && (
                          <div className="space-y-1.5">
                            <p className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-[#ffb673] font-semibold">
                              <FiMessageSquare size={11} />
                              Saran Pertanyaan Wawancara
                            </p>
                            <ol className="space-y-1.5">
                              {screeningQuestions.map((question, index) => (
                                <li
                                  key={`${index}-${question}`}
                                  className="flex items-start gap-2 text-[11px] text-white/80 leading-relaxed"
                                >
                                  <span className="mt-[1px] inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#ef9c44]/25 border border-[#ef9c44]/40 text-[9px] font-semibold text-[#ffb673]">
                                    {index + 1}
                                  </span>
                                  <span>{question}</span>
                                </li>
                              ))}
                            </ol>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {activeRescreenError && (
                  <p
                    role="alert"
                    className="text-[10.5px] text-rose-200 bg-rose-500/15 border border-rose-400/30 rounded-lg px-3 py-1.5"
                  >
                    {activeRescreenError}
                  </p>
                )}

                <div className="p-4 rounded-2xl bg-white/[0.06] border border-white/12 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-[#ef9c44]/20 border border-[#ef9c44]/35 flex items-center justify-center shrink-0">
                      <FiFileText size={16} className="text-[#ef9c44]" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider text-white/50">Berkas CV</p>
                      <p className="text-xs font-semibold text-white truncate">
                        {activeApplicant.resumeFileName}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    {cvHref && (
                      <a
                        href={cvHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-glass inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold text-white cursor-pointer"
                      >
                        <FiExternalLink size={12} className="text-[#ef9c44]" />
                        Buka Berkas CV
                      </a>
                    )}
                    <span className="inline-flex items-center gap-1 text-[11px] text-white/60">
                      <FiCalendar size={12} className="text-[#ef9c44]" />
                      Dikirim {activeApplicant.submittedAt}
                    </span>
                  </div>
                </div>
              </div>

              {/* Status Pipeline Actions */}
              <div className="pt-4 border-t border-white/10 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/75">
                    Perbarui Tahap Seleksi (Real-Time ke Pelamar)
                    {isStatusSaving && (
                      <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-[#ffb673]">
                        <span className="w-3 h-3 rounded-full border-2 border-white/25 border-t-[#ef9c44] animate-spin" />
                        Menyimpan…
                      </span>
                    )}
                  </span>
                  <select
                    value={activeApplicant.status}
                    disabled={isStatusSaving}
                    onChange={(e) => {
                      const nextStatus = e.target.value;
                      // Lindungi dari upaya memundurkan status ke tahap awal AI
                      // (Masuk/Screening) yang kini tidak lagi menjadi opsi HRD.
                      if (AI_PRESET_STATUSES.includes(nextStatus)) return;
                      onStatusChange(activeApplicant.id, nextStatus);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#11150d] border border-white/15 text-xs text-white focus:outline-none focus:border-[#ef9c44] disabled:opacity-55 disabled:cursor-not-allowed"
                  >
                    {/* Saat status masih Masuk/Screening (hasil otomatis AI), tampilkan
                        sebagai opsi aktif non-interaktif agar HRD hanya bisa memilih
                        salah satu dari 3 keputusan lanjutan di bawahnya. */}
                    {isAiPresetStatus && (
                      <option value={activeApplicant.status} disabled>
                        {activeApplicant.status} · Otomatis AI
                      </option>
                    )}
                    {HRD_DECISION_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {HRD_DECISION_STATUSES.map((st) => {
                    const active = activeApplicant.status === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        disabled={isStatusSaving}
                        onClick={() => onStatusChange(activeApplicant.id, st)}
                        className={`px-3 py-1.5 rounded-full text-[11px] font-medium border transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                          active
                            ? 'bg-white text-[#12160e] border-white font-semibold shadow-sm'
                            : 'bg-white/[0.05] text-white/70 border-white/12 hover:bg-white/[0.1] hover:text-white'
                        }`}
                      >
                        {active && <FiCheckCircle size={11} className="inline mr-1 -mt-0.5" />}
                        {st}
                      </button>
                    );
                  })}
                </div>

                <p className="text-[10.5px] text-white/50">
                  {isAiPresetStatus && (
                    <>
                      Status{' '}
                      <span className="text-white/75 font-medium">{activeApplicant.status}</span>{' '}
                      ditetapkan otomatis oleh screening AI saat lamaran dikirim. Pilih salah satu
                      keputusan lanjutan (Wawancara / Diterima / Ditolak).{' '}
                    </>
                  )}
                  * Memilih status <span className="text-[#a7e883] font-medium">Diterima</span>{' '}
                  menyimpan ke server & menambah kuota terisi pada posisi lowongan terkait.
                </p>
              </div>

              {/* Kirim Info / Catatan Real-Time ke Pelamar */}
              <form
                onSubmit={handleSubmitNote}
                className="pt-4 border-t border-white/10 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/80">
                    <FiMessageSquare size={12} className="text-[#ef9c44]" />
                    Kirim Info / Pesan HRD ke Pelamar Ini
                  </span>
                  {isNoteSaving ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#ffb673]">
                      <span className="w-3 h-3 rounded-full border-2 border-white/25 border-t-[#ef9c44] animate-spin" />
                      Mengirim…
                    </span>
                  ) : (
                    activeApplicant.hrdUpdatedAt && (
                      <span className="text-[10px] text-[#9be276]">
                        Terkirim {activeApplicant.hrdUpdatedAt}
                      </span>
                    )
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {QUICK_NOTES.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setNoteDraft(preset)}
                      className="px-2.5 py-1 rounded-full bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-[10px] text-white/70 hover:text-white transition-colors cursor-pointer"
                    >
                      {preset}
                    </button>
                  ))}
                </div>

                {activeApplicant.hrdNote && (
                  <p className="text-[10.5px] text-white/60 bg-white/[0.04] border border-white/10 rounded-xl px-3 py-1.5 leading-snug">
                    Pesan terakhir terkirim:{' '}
                    <span className="text-[#ffd49e]">{activeApplicant.hrdNote}</span>
                  </p>
                )}

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={noteDraft}
                    disabled={isNoteSaving}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    placeholder="Tulis info wawancara atau catatan hasil review untuk pelamar..."
                    className="flex-1 px-3.5 py-2 rounded-full bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#ef9c44] disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={!noteDraft.trim() || isNoteSaving}
                    className="btn-orange inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shrink-0"
                  >
                    {isNoteSaving ? (
                      <span className="w-3 h-3 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                    ) : (
                      <FiSend size={12} />
                    )}
                    {isNoteSaving ? 'Mengirim…' : 'Kirim Info'}
                  </button>
                </div>
              </form>
            </>
          )}
        </motion.div>

        {/* Column 3: Right Profile & Vacancy Info Panel */}
        <motion.div
          {...getGlassEnterMotion(3)}
          style={cardStyle}
          className="lg:col-span-12 xl:col-span-3 rounded-3xl border border-white/16 p-5 flex flex-col justify-between gap-5"
        >
          {!activeApplicant ? (
            <div className="text-xs text-white/50 text-center py-8">Profil Kandidat</div>
          ) : (
            <>
              <div className="text-center space-y-2.5">
                <p className="text-[11px] uppercase tracking-widest text-white/45 font-semibold">
                  Profil Kandidat
                </p>
                <div className="mx-auto w-16 h-16 rounded-full bg-gradient-to-br from-[#6fb34c] to-[#e88a2e] p-[2px] shadow-[0_0_24px_rgba(239,156,68,0.3)]">
                  <div className="w-full h-full rounded-full bg-[#151810] flex items-center justify-center text-lg font-bold text-white">
                    {initials}
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white">{activeApplicant.applicantName}</h4>
                  <p className="text-[11px] text-white/60">{activeApplicant.brandName}</p>
                </div>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-white/10 text-xs">
                <div className="flex items-center gap-2.5 text-white/80">
                  <FiMail size={13} className="text-[#ef9c44] shrink-0" />
                  <span className="truncate">{activeApplicant.applicantEmail}</span>
                </div>
                <div className="flex items-center gap-2.5 text-white/80">
                  <FiPhone size={13} className="text-[#6fb34c] shrink-0" />
                  <span>{activeApplicant.applicantPhone}</span>
                </div>
              </div>

              {matchedJob && (
                <div className="p-3.5 rounded-2xl bg-white/[0.06] border border-white/12 space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-white/95 flex items-center justify-center p-1.5 shrink-0">
                      <img
                        src={matchedJob.logo}
                        alt={matchedJob.name}
                        className="max-h-6 w-auto object-contain"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">
                        {matchedJob.roleTitle}
                      </p>
                      <p className="text-[10px] text-white/65 truncate">
                        Terisi {matchedJob.filledSlot}/{matchedJob.totalSlot} · Sisa{' '}
                        {matchedJob.remainingSlot} slot
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onJumpToVacancy(matchedJob.roleTitle)}
                    className="btn-glass w-full py-2 rounded-full text-[11px] font-semibold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <FiBriefcase size={12} className="text-[#ef9c44]" />
                    Atur Posisi Ini
                  </button>
                </div>
              )}
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}

export default HRDApplicantsTab;
