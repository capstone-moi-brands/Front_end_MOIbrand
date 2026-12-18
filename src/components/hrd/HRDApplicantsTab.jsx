import { useEffect, useId, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  FiAlertTriangle,
  FiArrowLeft,
  FiAward,
  FiBriefcase,
  FiCalendar,
  FiCheckCircle,
  FiChevronDown,
  FiCpu,
  FiExternalLink,
  FiFileText,
  FiMail,
  FiMapPin,
  FiMessageSquare,
  FiPhone,
  FiRefreshCw,
  FiSearch,
  FiSend,
  FiUsers,
} from 'react-icons/fi';
import HRDDivisionsTab from './HRDDivisionsTab';
import {
  APPLICATION_STATUSES,
  HRD_DECISION_STATUSES,
  STATUS_DOT_STYLE,
  STATUS_PILL_STYLE,
  getGlassCardStyle,
  getGlassEnterMotion,
} from './hrdTheme';
import { normalizeScreeningResult, resolveUploadUrl } from '../../services/api';
import { getDefaultHrdNoteForStatus } from '../../services/statusMap';
import { useTheme } from '../../context/ThemeContext';
import { applicantNoteSchema } from '../../schemas/hrdSchema';

// Status awal yang ditetapkan otomatis oleh screening AI saat lamaran dikirim.
// HRD hanya melihatnya sebagai badge informasi dan tidak dapat memilih atau
// memundurkan status pelamar kembali ke tahap ini.
const AI_PRESET_STATUSES = ['Masuk', 'Screening'];

// Deskripsi singkat isi email otomatis per status keputusan HRD.
const EMAIL_STATUS_HINT = {
  Wawancara: 'Mengirim undangan tahap Wawancara ke pelamar.',
  Diterima: 'Mengirim ucapan selamat diterima & informasi langkah selanjutnya.',
  Ditolak: 'Mengirim pemberitahuan hasil seleksi secara sopan & profesional.',
};

// Avatar pelamar dari object storage dengan fallback ke inisial nama bila gambar kosong/gagal dimuat.
function ApplicantAvatar({ src, alt, fallback, className = '' }) {
  const [failedSrc, setFailedSrc] = useState('');
  const showImage = Boolean(src) && failedSrc !== src;

  if (showImage) {
    return (
      <img
        src={src}
        alt={alt}
        onError={() => setFailedSrc(src)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  return <span>{fallback}</span>;
}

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
  scopedApplications = applications,
  filteredApplications,
  vacancies,
  applicantScope = { mode: 'divisions', division: null, jobId: null },
  onChangeScope,
  searchQuery,
  onSearchChange,
  statusFilter = 'all',
  onStatusFilterChange,
  selectedApplicantId,
  onSelectApplicant,
  onStatusChange,
  onSendApplicantNote,
  onSendApplicantEmail,
  statusSavingId,
  noteSavingId,
  emailSendingId,
  onRescreenApplicant,
  onJumpToVacancy,
  onNavigateVacancies,
}) {
  const { isLight } = useTheme();
  const cardStyle = getGlassCardStyle(isLight);
  const scopeMode = applicantScope?.mode || 'divisions';
  const scopeJobId = applicantScope?.jobId || null;
  const scopeDivision = applicantScope?.division || null;

  const selectedScopeJob = useMemo(() => {
    if (scopeMode !== 'job' || !scopeJobId) return null;
    return vacancies.find((v) => v.id === scopeJobId) || null;
  }, [scopeMode, scopeJobId, vacancies]);

  const switcherJobs = useMemo(() => {
    if (scopeDivision && (scopeMode === 'division' || scopeMode === 'job')) {
      const inDivision = vacancies.filter(
        (v) => String(v.department || v.name || 'Lainnya').trim() === scopeDivision
      );
      if (inDivision.length > 0) return inDivision;
    }
    return vacancies;
  }, [vacancies, scopeDivision, scopeMode]);

  const activeApplicant =
    filteredApplications.find((a) => a.id === selectedApplicantId) ||
    filteredApplications[0] ||
    null;

  // Indikator loading saat status / pesan HRD sedang disimpan ke backend.
  const isStatusSaving = Boolean(activeApplicant && statusSavingId === activeApplicant.id);
  const isNoteSaving = Boolean(activeApplicant && noteSavingId === activeApplicant.id);
  const isEmailSending = Boolean(activeApplicant && emailSendingId === activeApplicant.id);

  // Feedback pengiriman email Resend (dikelompokkan per id pelamar).
  const [emailSentByApplicant, setEmailSentByApplicant] = useState({});
  const [emailError, setEmailError] = useState({ id: null, message: '' });

  const statusDefaultNote = activeApplicant
    ? getDefaultHrdNoteForStatus(activeApplicant.status)
    : '';
  const noteDraftKey = activeApplicant
    ? `${activeApplicant.id}:${activeApplicant.status}`
    : '';

  const [noteDrafts, setNoteDrafts] = useState({});
  const activeDraftValue = activeApplicant
    ? (noteDrafts[noteDraftKey] ?? statusDefaultNote)
    : '';

  const noteForm = useForm({
    resolver: zodResolver(applicantNoteSchema),
    defaultValues: { note: activeDraftValue },
  });

  useEffect(() => {
    noteForm.reset({ note: activeDraftValue });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [noteDraftKey, statusDefaultNote]);

  const noteDraft =
    useWatch({ control: noteForm.control, name: 'note' }) ?? '';
  const noteErrors = noteForm.formState.errors;

  const setNoteDraft = (val) => {
    if (!noteDraftKey) return;
    setNoteDrafts((prev) => ({ ...prev, [noteDraftKey]: val }));
  };

  // Status proses "Hitung Ulang AI": id pelamar yang sedang diproses & pesan error
  // (dikaitkan ke id pelamar agar tidak bocor ke pelamar lain saat berpindah).
  const [rescreeningId, setRescreeningId] = useState(null);
  const [rescreenError, setRescreenError] = useState({ id: null, message: '' });

  // Dropdown detail hasil screening AI: secara default tersembunyi (false) saat
  // halaman /hrd dibuka atau saat berpindah ke pelamar lain.
  const [openAiByApplicant, setOpenAiByApplicant] = useState({});
  const aiDetailPanelId = useId();
  const isAiDetailOpen = Boolean(
    activeApplicant && openAiByApplicant[activeApplicant.id]
  );
  const toggleAiDetail = () => {
    if (!activeApplicant) return;
    setOpenAiByApplicant((prev) => ({
      ...prev,
      [activeApplicant.id]: !prev[activeApplicant.id],
    }));
  };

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

  // URL berkas CV & foto profil kandidat di object storage / backend.
  const cvHref = activeApplicant ? resolveUploadUrl(activeApplicant.cvUrl) : '';
  const activeAvatarHref = activeApplicant
    ? resolveUploadUrl(
        activeApplicant.applicantAvatarUrl ||
          activeApplicant.avatarUrl ||
          activeApplicant.user?.avatarUrl
      )
    : '';

  // Apakah status pelamar saat ini masih tahap awal otomatis dari AI (Masuk/Screening).
  const isAiPresetStatus = AI_PRESET_STATUSES.includes(activeApplicant?.status);
  const isEmailSupportedStatus = Boolean(
    activeApplicant && HRD_DECISION_STATUSES.includes(activeApplicant.status)
  );
  const canSendEmail = Boolean(
    activeApplicant &&
      isEmailSupportedStatus &&
      activeApplicant.applicantEmail &&
      !isEmailSending &&
      !isStatusSaving
  );
  const activeEmailSent = activeApplicant ? emailSentByApplicant[activeApplicant.id] : null;
  const activeEmailError =
    activeApplicant && emailError.id === activeApplicant.id ? emailError.message : '';

  const handleSendEmail = async () => {
    if (!activeApplicant || !canSendEmail || !onSendApplicantEmail) return;
    const id = activeApplicant.id;
    const statusAtSend = activeApplicant.status;
    setEmailError({ id: null, message: '' });
    try {
      const result = await onSendApplicantEmail(id);
      const timeLabel = new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      });
      const sentTo = result?.email?.to || activeApplicant.applicantEmail || '';
      const isTestingRedirect = Boolean(result?.email?.isTestingRedirect);
      setEmailSentByApplicant((prev) => ({
        ...prev,
        [id]: { status: statusAtSend, time: timeLabel, to: sentTo, isTestingRedirect },
      }));
    } catch (err) {
      setEmailError({
        id,
        message: err?.message || 'Gagal mengirim email ke pelamar.',
      });
    }
  };

  const onSubmitNote = (values) => {
    if (!activeApplicant) return;
    onSendApplicantNote(activeApplicant.id, values.note);
    setNoteDrafts((prev) => ({ ...prev, [noteDraftKey]: values.note }));
    noteForm.reset({ note: values.note });
  };

  // Tampilan awal saat HR menekan "Pelamar Masuk": Divisi & Brand untuk memilih loker terlebih dahulu.
  if (scopeMode === 'divisions') {
    return (
      <HRDDivisionsTab
        vacancies={vacancies}
        applications={applications}
        onSelectJob={(job) => {
          const division = String(job.department || job.name || 'Lainnya').trim() || 'Lainnya';
          onChangeScope?.({ mode: 'job', division, jobId: job.id });
        }}
        onSelectDivision={(department) => {
          onChangeScope?.({ mode: 'division', division: department, jobId: null });
        }}
        onShowAllApplicants={() => {
          onChangeScope?.({ mode: 'all', division: null, jobId: null });
        }}
        onNavigateVacancies={onNavigateVacancies}
      />
    );
  }

  const scopeTitle =
    scopeMode === 'job'
      ? selectedScopeJob?.roleTitle || 'Pelamar Lowongan'
      : scopeMode === 'division'
        ? applicantScope?.division || 'Pelamar Divisi'
        : 'Semua Pelamar Masuk';

  const scopeSubtitle =
    scopeMode === 'job' && selectedScopeJob
      ? `${selectedScopeJob.name} · ${selectedScopeJob.department} · Sisa ${selectedScopeJob.remainingSlot}/${selectedScopeJob.totalSlot} slot`
      : scopeMode === 'division'
        ? `Menampilkan seluruh calon kandidat pada divisi ${applicantScope?.division || ''}`
        : 'Menampilkan calon kandidat dari seluruh divisi, brand, dan lowongan kerja.';

  return (
    <div className="space-y-4">
      <motion.div
        {...getGlassEnterMotion(0)}
        className="flex flex-col lg:flex-row lg:items-center justify-between gap-3"
      >
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            {onChangeScope && (
              <button
                type="button"
                onClick={() => onChangeScope({ mode: 'divisions', division: null, jobId: null })}
                className="btn-glass inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold text-white cursor-pointer"
              >
                <FiArrowLeft size={12} className="text-[#ef9c44]" />
                Divisi &amp; Brand
              </button>
            )}
            {applicantScope?.division && scopeMode === 'job' && onChangeScope && (
              <button
                type="button"
                onClick={() =>
                  onChangeScope({
                    mode: 'division',
                    division: applicantScope.division,
                    jobId: null,
                  })
                }
                className="px-2.5 py-1 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 text-[10.5px] text-white/75 hover:text-white transition-colors cursor-pointer"
              >
                Divisi: {applicantScope.division}
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            {selectedScopeJob?.logo && (
              <div className="w-10 h-10 rounded-xl bg-white/95 flex items-center justify-center p-1.5 shrink-0">
                <img
                  src={selectedScopeJob.logo}
                  alt={selectedScopeJob.name}
                  className="max-h-7 w-auto object-contain"
                />
              </div>
            )}
            <div>
              <h2 className="font-serif-display text-xl sm:text-2xl font-semibold text-white">
                {scopeTitle}
              </h2>
              <p className="text-xs text-white/60 mt-0.5">{scopeSubtitle}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
          {onChangeScope && switcherJobs.length > 0 && (
            <select
              aria-label="Pilih lowongan untuk melihat kandidat"
              value={scopeMode === 'job' && applicantScope?.jobId ? applicantScope.jobId : ''}
              onChange={(e) => {
                const nextJobId = e.target.value;
                if (!nextJobId) {
                  if (applicantScope?.division) {
                    onChangeScope({
                      mode: 'division',
                      division: applicantScope.division,
                      jobId: null,
                    });
                  } else {
                    onChangeScope({ mode: 'all', division: null, jobId: null });
                  }
                  return;
                }
                const targetJob = vacancies.find((v) => v.id === nextJobId);
                onChangeScope({
                  mode: 'job',
                  division: targetJob
                    ? String(targetJob.department || targetJob.name || 'Lainnya').trim()
                    : applicantScope?.division || null,
                  jobId: nextJobId,
                });
              }}
              className="px-3 py-1.5 rounded-full bg-[#11150d] border border-white/15 text-xs text-white focus:outline-none focus:border-[#ef9c44] max-w-[260px]"
            >
              <option value="">
                {applicantScope?.division
                  ? `Semua loker di ${applicantScope.division}`
                  : 'Semua lowongan kerja'}
              </option>
              {switcherJobs.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.roleTitle} ({v.name})
                </option>
              ))}
            </select>
          )}

          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.07] border border-white/15 text-xs text-white/80">
            <FiUsers size={13} className="text-[#ef9c44]" />
            {scopedApplications.length} Pelamar
          </span>
        </div>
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

          <div
            role="group"
            aria-label="Filter berdasarkan status seleksi"
            className="flex flex-wrap gap-1.5"
          >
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
                  app?.applicantAvatarUrl || app?.avatarUrl || app?.user?.avatarUrl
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
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#6fb34c]/45 to-[#e88a2e]/45 border border-white/25 flex items-center justify-center text-base font-bold text-white shrink-0 overflow-hidden">
                    <ApplicantAvatar
                      src={activeAvatarHref}
                      alt={activeApplicant.applicantName || 'Pelamar'}
                      fallback={initials}
                    />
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
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-sky-500/16 via-white/[0.05] to-white/[0.03] border border-sky-400/30 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-sky-100">
                          <FiCpu size={13} className="text-sky-300" />
                          Hasil AI Screening
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-sky-500/20 text-sky-100 border border-sky-400/35">
                          {screeningStatus || 'SCREENED'}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <RescreenAiButton
                          onClick={handleRescreen}
                          loading={isRescreening}
                          disabled={!onRescreenApplicant}
                          isLight={isLight}
                        />
                        <button
                          type="button"
                          aria-expanded={isAiDetailOpen}
                          aria-controls={aiDetailPanelId}
                          onClick={toggleAiDetail}
                          className="btn-glass inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10.5px] font-semibold text-sky-100 cursor-pointer"
                        >
                          <span>{isAiDetailOpen ? 'Sembunyikan Detail' : 'Lihat Detail AI'}</span>
                          <FiChevronDown
                            size={12}
                            className={`text-sky-300 transition-transform duration-200 ${
                              isAiDetailOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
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

                    <AnimatePresence initial={false}>
                      {isAiDetailOpen && (
                        <motion.div
                          id={aiDetailPanelId}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.22, ease: 'easeOut' }}
                          className="overflow-hidden"
                        >
                          <div className="pt-3 border-t border-sky-400/20 space-y-3.5">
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
                        </motion.div>
                      )}
                    </AnimatePresence>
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
                noValidate
                onSubmit={noteForm.handleSubmit(onSubmitNote)}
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

                <p className="text-[10.5px] text-white/55">
                  Pesan otomatis menyesuaikan status{' '}
                  <span className="text-white/85 font-medium">{activeApplicant.status}</span>{' '}
                  (tersinkron otomatis saat status diubah).
                </p>

                {activeApplicant.hrdNote && (
                  <p className="text-[10.5px] text-white/60 bg-white/[0.04] border border-white/10 rounded-xl px-3 py-1.5 leading-snug">
                    Pesan terakhir terkirim:{' '}
                    <span className="text-[#ffd49e]">{activeApplicant.hrdNote}</span>
                  </p>
                )}

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    disabled={isNoteSaving}
                    aria-invalid={Boolean(noteErrors.note)}
                    {...noteForm.register('note', {
                      onChange: (e) => setNoteDraft(e.target.value),
                    })}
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
                {noteErrors.note && (
                  <p role="alert" className="text-[11px] text-rose-300 pl-2">
                    {noteErrors.note.message}
                  </p>
                )}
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
              <div className="space-y-4">
                <div className="text-center space-y-2.5">
                  <p className="text-[11px] uppercase tracking-widest text-white/45 font-semibold">
                    Profil Kandidat
                  </p>
                  <div className="mx-auto w-20 h-20 rounded-full bg-gradient-to-br from-[#6fb34c] to-[#e88a2e] p-[2.5px] shadow-[0_0_24px_rgba(239,156,68,0.28)]">
                    <div className="w-full h-full rounded-full bg-[#151810] flex items-center justify-center text-xl font-bold text-white overflow-hidden">
                      <ApplicantAvatar
                        src={activeAvatarHref}
                        alt={activeApplicant.applicantName || 'Foto Profil Kandidat'}
                        fallback={initials}
                      />
                    </div>
                  </div>
                  <div className="space-y-0.5">
                    <h4 className="text-sm sm:text-[15px] font-semibold text-white leading-snug">
                      {activeApplicant.applicantName}
                    </h4>
                    {activeApplicant.brandName && (
                      <p className="text-[11px] text-white/60">{activeApplicant.brandName}</p>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl bg-white/[0.05] border border-white/12 p-3.5 space-y-2.5 text-xs">
                  <div className="flex items-center gap-2.5 text-white/85 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-[#ef9c44]/15 border border-[#ef9c44]/30 flex items-center justify-center shrink-0">
                      <FiMail size={13} className="text-[#ef9c44]" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] uppercase tracking-wider text-white/45">Email</p>
                      <p
                        title={activeApplicant.applicantEmail || ''}
                        className={`text-xs font-medium truncate ${
                          activeApplicant.applicantEmail ? 'text-white/90' : 'text-white/45 italic'
                        }`}
                      >
                        {activeApplicant.applicantEmail || 'Email belum tersedia'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 text-white/85 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-[#6fb34c]/15 border border-[#6fb34c]/30 flex items-center justify-center shrink-0">
                      <FiPhone size={13} className="text-[#6fb34c]" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] uppercase tracking-wider text-white/45">
                        Nomor HP
                      </p>
                      <p
                        className={`text-xs font-medium truncate ${
                          activeApplicant.applicantPhone ? 'text-white/90' : 'text-white/45 italic'
                        }`}
                      >
                        {activeApplicant.applicantPhone || 'Belum dicantumkan'}
                      </p>
                    </div>
                  </div>

                  {activeApplicant.applicantLocation && (
                    <div className="flex items-center gap-2.5 text-white/85 min-w-0">
                      <span className="w-7 h-7 rounded-lg bg-sky-500/15 border border-sky-400/30 flex items-center justify-center shrink-0">
                        <FiMapPin size={13} className="text-sky-300" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] uppercase tracking-wider text-white/45">
                          Domisili
                        </p>
                        <p className="text-xs font-medium text-white/90 truncate">
                          {activeApplicant.applicantLocation}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Kirim Email Status via Resend */}
                <div className="rounded-2xl bg-white/[0.05] border border-white/12 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/85">
                      <FiMail size={12} className="text-[#ef9c44]" />
                      Kirim Email Status
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                        STATUS_PILL_STYLE[activeApplicant.status] ||
                        'bg-white/10 text-white/75 border-white/20'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          STATUS_DOT_STYLE[activeApplicant.status] || 'bg-white/60'
                        }`}
                      />
                      {activeApplicant.status}
                    </span>
                  </div>

                  <p className="text-[11px] text-white/65 leading-relaxed">
                    {!activeApplicant.applicantEmail
                      ? 'Alamat email pelamar belum tersedia untuk dikirim.'
                      : isEmailSupportedStatus
                        ? EMAIL_STATUS_HINT[activeApplicant.status]
                        : 'Pilih status Wawancara, Diterima, atau Ditolak terlebih dahulu agar dapat mengirim email.'}
                  </p>

                  <button
                    type="button"
                    onClick={handleSendEmail}
                    disabled={!canSendEmail}
                    className="btn-orange w-full py-2.5 px-3 rounded-full text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    {isEmailSending ? (
                      <span className="w-3.5 h-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                    ) : (
                      <FiSend size={12} />
                    )}
                    {isEmailSending
                      ? 'Mengirim Email…'
                      : isEmailSupportedStatus
                        ? `Kirim Email (${activeApplicant.status})`
                        : 'Kirim Email'}
                  </button>

                  {activeEmailSent && !activeEmailError && (
                    <p className="text-[10.5px] text-[#9be276] inline-flex items-center gap-1.5 leading-snug">
                      <FiCheckCircle size={11} className="shrink-0" />
                      <span>
                        Email {activeEmailSent.status} terkirim
                        {activeEmailSent.to ? ` ke ${activeEmailSent.to}` : ''}
                        {activeEmailSent.isTestingRedirect ? ' (mode testing)' : ''} pukul{' '}
                        {activeEmailSent.time}
                      </span>
                    </p>
                  )}

                  {activeEmailError && (
                    <p
                      role="alert"
                      className="text-[10.5px] text-rose-200 bg-rose-500/15 border border-rose-400/30 rounded-xl px-2.5 py-1.5 leading-snug"
                    >
                      {activeEmailError}
                    </p>
                  )}
                </div>
              </div>

              {matchedJob && (
                <div className="p-3.5 rounded-2xl bg-white/[0.06] border border-white/12 space-y-2.5 mt-auto">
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
