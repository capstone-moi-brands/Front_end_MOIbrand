import { useEffect, useId, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { FiArrowLeft, FiUsers } from 'react-icons/fi';
import HRDDivisionsTab from './HRDDivisionsTab';
import ApplicantListPanel from './applicants/ApplicantListPanel';
import ApplicantDetailPanel from './applicants/ApplicantDetailPanel';
import ApplicantProfileSidebar from './applicants/ApplicantProfileSidebar';
import { HRD_DECISION_STATUSES, getGlassCardStyle, getGlassEnterMotion } from './hrdTheme';
import { normalizeScreeningResult, resolveUploadUrl } from '../../services/api';
import { getDefaultHrdNoteForStatus } from '../../services/statusMap';
import { useTheme } from '../../context/ThemeContext';
import { applicantNoteSchema } from '../../schemas/hrdSchema';

const AI_PRESET_STATUSES = ['Masuk', 'Screening'];
const FINAL_DECISION_STATUSES = ['Diterima', 'Ditolak'];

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
        (v) => String(v.department || v.name || 'Lainnya').trim() === scopeDivision,
      );
      if (inDivision.length > 0) return inDivision;
    }
    return vacancies;
  }, [vacancies, scopeDivision, scopeMode]);

  const activeApplicant =
    filteredApplications.find((a) => a.id === selectedApplicantId) ||
    filteredApplications[0] ||
    null;

  const isStatusSaving = Boolean(activeApplicant && statusSavingId === activeApplicant.id);
  const isNoteSaving = Boolean(activeApplicant && noteSavingId === activeApplicant.id);
  const isEmailSending = Boolean(activeApplicant && emailSendingId === activeApplicant.id);

  const [emailSentByApplicant, setEmailSentByApplicant] = useState({});
  const [emailError, setEmailError] = useState({ id: null, message: '' });
  const [pendingFinalByApplicant, setPendingFinalByApplicant] = useState({});

  const isDecisionLocked = Boolean(
    activeApplicant && FINAL_DECISION_STATUSES.includes(activeApplicant.status),
  );
  const pendingFinalStatus =
    activeApplicant && !isDecisionLocked ? pendingFinalByApplicant[activeApplicant.id] || null : null;

  const handleSelectStage = async (nextStatus) => {
    if (!activeApplicant || isDecisionLocked || isStatusSaving) return;
    const id = activeApplicant.id;
    if (FINAL_DECISION_STATUSES.includes(nextStatus)) {
      setPendingFinalByApplicant((prev) => ({ ...prev, [id]: nextStatus }));
      return;
    }
    setPendingFinalByApplicant((prev) => {
      if (!prev[id]) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
    await onStatusChange(id, nextStatus);
  };

  const handleApplyFinalStatus = async () => {
    if (!activeApplicant || !pendingFinalStatus || isDecisionLocked || isStatusSaving) return;
    const id = activeApplicant.id;
    const ok = await onStatusChange(id, pendingFinalStatus);
    if (ok) {
      setPendingFinalByApplicant((prev) => {
        if (!prev[id]) return prev;
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
  };

  const handleCancelPendingStatus = () => {
    if (!activeApplicant || isStatusSaving) return;
    const id = activeApplicant.id;
    setPendingFinalByApplicant((prev) => {
      if (!prev[id]) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const statusDefaultNote = activeApplicant ? getDefaultHrdNoteForStatus(activeApplicant.status) : '';
  const noteDraftKey = activeApplicant ? `${activeApplicant.id}:${activeApplicant.status}` : '';
  const [noteDrafts, setNoteDrafts] = useState({});
  const activeDraftValue = activeApplicant ? (noteDrafts[noteDraftKey] ?? statusDefaultNote) : '';

  const noteForm = useForm({
    resolver: zodResolver(applicantNoteSchema),
    defaultValues: { note: activeDraftValue },
  });

  useEffect(() => {
    noteForm.reset({ note: activeDraftValue });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [noteDraftKey, statusDefaultNote]);

  const noteDraft = useWatch({ control: noteForm.control, name: 'note' }) ?? '';
  const noteErrors = noteForm.formState.errors;
  const setNoteDraft = (val) => {
    if (!noteDraftKey) return;
    setNoteDrafts((prev) => ({ ...prev, [noteDraftKey]: val }));
  };

  const [rescreeningId, setRescreeningId] = useState(null);
  const [rescreenError, setRescreenError] = useState({ id: null, message: '' });
  const [openAiByApplicant, setOpenAiByApplicant] = useState({});
  const aiDetailPanelId = useId();
  const isAiDetailOpen = Boolean(activeApplicant && openAiByApplicant[activeApplicant.id]);
  const isRescreening = Boolean(activeApplicant && rescreeningId === activeApplicant.id);

  const handleRescreen = async () => {
    if (!activeApplicant || isRescreening) return;
    const id = activeApplicant.id;
    setRescreeningId(id);
    setRescreenError({ id: null, message: '' });
    try {
      await onRescreenApplicant?.(id);
    } catch (err) {
      setRescreenError({ id, message: err?.message || 'Gagal menghitung ulang skrining AI. Silakan coba lagi.' });
    } finally {
      setRescreeningId((prev) => (prev === id ? null : prev));
    }
  };

  const matchedJob = activeApplicant ? vacancies.find((v) => v.id === activeApplicant.jobId) || null : null;
  const initials = activeApplicant
    ? String(activeApplicant.applicantName || '').split(' ').filter(Boolean).slice(0, 2).map((w) => w.charAt(0).toUpperCase()).join('')
    : '';

  const screeningResult = normalizeScreeningResult(activeApplicant?.screeningResult);
  const aiScoreRaw = screeningResult?.score ?? '';
  const aiScoreNum = Number(aiScoreRaw);
  const hasAiScore = aiScoreRaw !== '' && aiScoreRaw !== null && aiScoreRaw !== undefined && Number.isFinite(aiScoreNum);
  const aiScoreLabel = hasAiScore ? `${Math.round(aiScoreNum)}/100` : String(aiScoreRaw || '');
  const aiScorePct = hasAiScore ? Math.max(0, Math.min(100, Math.round(aiScoreNum))) : 0;
  const screeningInsight = screeningResult?.insight || '';
  const screeningStrengths = screeningResult?.strengths || [];
  const screeningWeaknesses = screeningResult?.weaknesses || [];
  const screeningRecommendation = screeningResult?.recommendation || '';
  const screeningQuestions = screeningResult?.interviewQuestions || [];
  const screeningRecommendationText =
    screeningRecommendation && screeningRecommendation !== screeningInsight ? screeningRecommendation : '';

  const cvHref = activeApplicant ? resolveUploadUrl(activeApplicant.cvUrl) : '';
  const activeAvatarHref = activeApplicant
    ? resolveUploadUrl(activeApplicant.applicantAvatarUrl || activeApplicant.avatarUrl || activeApplicant.user?.avatarUrl)
    : '';

  const isEmailSupportedStatus = Boolean(activeApplicant && HRD_DECISION_STATUSES.includes(activeApplicant.status));
  const canSendEmail = Boolean(
    activeApplicant && isEmailSupportedStatus && activeApplicant.applicantEmail && !isEmailSending && !isStatusSaving,
  );

  const handleSendEmail = async () => {
    if (!activeApplicant || !canSendEmail || !onSendApplicantEmail) return;
    const id = activeApplicant.id;
    const statusAtSend = activeApplicant.status;
    setEmailError({ id: null, message: '' });
    try {
      const result = await onSendApplicantEmail(id);
      const timeLabel = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
      setEmailSentByApplicant((prev) => ({
        ...prev,
        [id]: {
          status: statusAtSend,
          time: timeLabel,
          to: result?.email?.to || activeApplicant.applicantEmail || '',
          isTestingRedirect: Boolean(result?.email?.isTestingRedirect),
        },
      }));
    } catch (err) {
      setEmailError({ id, message: err?.message || 'Gagal mengirim email ke pelamar.' });
    }
  };

  const onSubmitNote = (values) => {
    if (!activeApplicant) return;
    onSendApplicantNote(activeApplicant.id, values.note);
    setNoteDrafts((prev) => ({ ...prev, [noteDraftKey]: values.note }));
    noteForm.reset({ note: values.note });
  };

  if (scopeMode === 'divisions') {
    return (
      <HRDDivisionsTab
        vacancies={vacancies}
        applications={applications}
        onSelectJob={(job) => {
          const division = String(job.department || job.name || 'Lainnya').trim() || 'Lainnya';
          onChangeScope?.({ mode: 'job', division, jobId: job.id });
        }}
        onSelectDivision={(department) => onChangeScope?.({ mode: 'division', division: department, jobId: null })}
        onShowAllApplicants={() => onChangeScope?.({ mode: 'all', division: null, jobId: null })}
        onNavigateVacancies={onNavigateVacancies}
      />
    );
  }

  const scopeTitle =
    scopeMode === 'job' ? selectedScopeJob?.roleTitle || 'Pelamar Lowongan'
      : scopeMode === 'division' ? applicantScope?.division || 'Pelamar Divisi'
        : 'Semua Pelamar Masuk';
  const scopeSubtitle =
    scopeMode === 'job' && selectedScopeJob
      ? `${selectedScopeJob.name} · ${selectedScopeJob.department} · Sisa ${selectedScopeJob.remainingSlot}/${selectedScopeJob.totalSlot} slot`
      : scopeMode === 'division'
        ? `Menampilkan seluruh calon kandidat pada divisi ${applicantScope?.division || ''}`
        : 'Menampilkan calon kandidat dari seluruh divisi, brand, dan lowongan kerja.';

  return (
    <div className="space-y-4">
      <motion.div {...getGlassEnterMotion(0)} className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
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
                onClick={() => onChangeScope({ mode: 'division', division: applicantScope.division, jobId: null })}
                className="px-2.5 py-1 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 text-[10.5px] text-white/75 hover:text-white transition-colors cursor-pointer"
              >
                Divisi: {applicantScope.division}
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            {selectedScopeJob?.logo && (
              <div className="w-10 h-10 rounded-xl bg-white/95 flex items-center justify-center p-1.5 shrink-0">
                <img src={selectedScopeJob.logo} alt={selectedScopeJob.name} className="max-h-7 w-auto object-contain" />
              </div>
            )}
            <div>
              <h2 className="font-serif-display text-xl sm:text-2xl font-semibold text-white">{scopeTitle}</h2>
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
                  onChangeScope(
                    applicantScope?.division
                      ? { mode: 'division', division: applicantScope.division, jobId: null }
                      : { mode: 'all', division: null, jobId: null },
                  );
                  return;
                }
                const targetJob = vacancies.find((v) => v.id === nextJobId);
                onChangeScope({
                  mode: 'job',
                  division: targetJob ? String(targetJob.department || targetJob.name || 'Lainnya').trim() : applicantScope?.division || null,
                  jobId: nextJobId,
                });
              }}
              className="px-3 py-1.5 rounded-full bg-[#11150d] border border-white/15 text-xs text-white focus:outline-none focus:border-[#ef9c44] max-w-[260px]"
            >
              <option value="">
                {applicantScope?.division ? `Semua loker di ${applicantScope.division}` : 'Semua lowongan kerja'}
              </option>
              {switcherJobs.map((v) => (
                <option key={v.id} value={v.id}>{v.roleTitle} ({v.name})</option>
              ))}
            </select>
          )}
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.07] border border-white/15 text-xs text-white/80">
            <FiUsers size={13} className="text-[#ef9c44]" />
            {scopedApplications.length} Pelamar
          </span>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <ApplicantListPanel
          cardStyle={cardStyle}
          scopedApplications={scopedApplications}
          filteredApplications={filteredApplications}
          activeApplicant={activeApplicant}
          searchQuery={searchQuery}
          statusFilter={statusFilter}
          onSearchChange={onSearchChange}
          onStatusFilterChange={onStatusFilterChange}
          onSelectApplicant={onSelectApplicant}
        />

        <ApplicantDetailPanel
          cardStyle={cardStyle}
          activeApplicant={activeApplicant}
          activeAvatarHref={activeAvatarHref}
          initials={initials}
          cvHref={cvHref}
          isStatusSaving={isStatusSaving}
          isNoteSaving={isNoteSaving}
          isAiPresetStatus={AI_PRESET_STATUSES.includes(activeApplicant?.status)}
          pendingFinalStatus={pendingFinalStatus}
          isDecisionLocked={isDecisionLocked}
          noteForm={noteForm}
          noteDraft={noteDraft}
          noteErrors={noteErrors}
          isLight={isLight}
          onSelectStage={handleSelectStage}
          onApplyFinalStatus={handleApplyFinalStatus}
          onCancelPendingStatus={handleCancelPendingStatus}
          onSetNoteDraft={setNoteDraft}
          onSubmitNote={onSubmitNote}
          screeningProps={{
            hasScreeningResult: Boolean(screeningResult),
            hasScreeningDetails: Boolean(
              screeningInsight || screeningStrengths.length || screeningWeaknesses.length || screeningRecommendationText || screeningQuestions.length,
            ),
            screeningStatus: screeningResult?.status || '',
            aiScoreLabel,
            aiScorePct,
            screeningInsight,
            screeningStrengths,
            screeningWeaknesses,
            screeningRecommendationText,
            screeningQuestions,
            isAiDetailOpen,
            aiDetailPanelId,
            isRescreening,
            canRescreen: Boolean(onRescreenApplicant),
            activeRescreenError: activeApplicant && rescreenError.id === activeApplicant.id ? rescreenError.message : '',
            onToggleDetail: () => {
              if (!activeApplicant) return;
              setOpenAiByApplicant((prev) => ({ ...prev, [activeApplicant.id]: !prev[activeApplicant.id] }));
            },
            onRescreen: handleRescreen,
          }}
        />

        <ApplicantProfileSidebar
          cardStyle={cardStyle}
          activeApplicant={activeApplicant}
          activeAvatarHref={activeAvatarHref}
          initials={initials}
          matchedJob={matchedJob}
          isEmailSupportedStatus={isEmailSupportedStatus}
          canSendEmail={canSendEmail}
          isEmailSending={isEmailSending}
          activeEmailSent={activeApplicant ? emailSentByApplicant[activeApplicant.id] : null}
          activeEmailError={activeApplicant && emailError.id === activeApplicant.id ? emailError.message : ''}
          onSendEmail={handleSendEmail}
          onJumpToVacancy={onJumpToVacancy}
        />
      </div>
    </div>
  );
}

export default HRDApplicantsTab;
