import { useEffect, useId, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { addApplication } from '../data/jobs';
import {
  clearApplyDraft,
  loadApplyDraft,
  loadApplyResumeAsync,
  loadApplyResumeSync,
  removeApplyResume,
  saveApplyDraft,
  saveApplyResume,
} from '../data/applyDraft';
import { applicationsApi, extractUser, profileApi, resolveUploadUrl } from '../services/api';
import {
  COVER_TEXT_MAX,
  COVER_TEXT_MIN,
  JOB_APPLY_STEP_FIELDS,
  jobApplySchema,
} from '../schemas/jobApplySchema';
import {
  ALLOWED_PHOTO_TYPES,
  EMPTY_LIST,
  MAX_PHOTO_BYTES,
} from '../constants/applyOptions';
import {
  buildSubmissionFormData,
  compressAvatarDataUrl,
  resolveInitialProfile,
  syncServerProfileToForm,
} from '../utils/applyHelpers';

/**
 * Manage multi-step job application state, draft persistence, profile sync,
 * file uploads, and final submission.
 */
export function useJobApplyForm({ job, user, alreadyApplied, onProfileUpdated }) {
  const fieldIdPrefix = useId();
  const stepHeadingRef = useRef(null);
  const shouldFocusHeadingRef = useRef(false);
  const photoInputRef = useRef(null);
  const resumeInputRef = useRef(null);

  const [initialSnapshot] = useState(() => {
    const draft = loadApplyDraft(user, job?.id);
    return {
      draft,
      resume: loadApplyResumeSync(user, job?.id),
      dirtyFields: draft?.dirtyProfileFields || [],
    };
  });
  const [initProfile] = useState(() => resolveInitialProfile(initialSnapshot, user));

  const dirtyProfileFieldsRef = useRef(
    new Set((initialSnapshot.dirtyFields || []).filter((field) => field !== 'photo')),
  );
  const hasPendingLocalPhotoRef = useRef(false);
  const hasPersistedDraftRef = useRef(Boolean(initialSnapshot.draft));
  const resumeOpIdRef = useRef(0);
  const submittedRef = useRef(false);

  const [step, setStep] = useState(() => initialSnapshot.draft?.step ?? 0);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [profileLoading, setProfileLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaveError, setProfileSaveError] = useState('');
  const [blockedAlreadyApplied, setBlockedAlreadyApplied] = useState(Boolean(alreadyApplied));
  const isAlreadyApplied = blockedAlreadyApplied || Boolean(alreadyApplied);

  const [applicantEmail, setApplicantEmail] = useState(() => (user?.email || '').trim());
  const [editingBanner, setEditingBanner] = useState(() => {
    const phoneDigits = String(initProfile.applicantPhone).replace(/\D/g, '');
    return !initProfile.applicantName.trim() || !initProfile.applicantLocation.trim() || phoneDigits.length < 8;
  });
  const [profilePhoto, setProfilePhoto] = useState(() => resolveUploadUrl(user?.avatarUrl));
  const [profilePhotoFile, setProfilePhotoFile] = useState(null);
  const [profilePhotoDataUrl, setProfilePhotoDataUrl] = useState('');
  const [photoError, setPhotoError] = useState('');
  const [aiScreeningChoice] = useState('agree');
  const [showAiProcessModal, setShowAiProcessModal] = useState(false);
  const [resumeFileName, setResumeFileName] = useState(() =>
    initialSnapshot.resume instanceof File ? initialSnapshot.resume.name : '',
  );

  const form = useForm({
    resolver: zodResolver(jobApplySchema),
    mode: 'onTouched',
    defaultValues: {
      ...initProfile,
      aiScreeningAgreed: Boolean(initialSnapshot.draft?.aiScreeningAgreed),
      resumeFile: initialSnapshot.resume instanceof File ? initialSnapshot.resume : null,
      coverText: initialSnapshot.draft?.coverText ?? '',
      expectedSalary: initialSnapshot.draft?.expectedSalary ?? '',
      qualification: initialSnapshot.draft?.qualification ?? '',
      willingness: Array.isArray(initialSnapshot.draft?.willingness)
        ? initialSnapshot.draft.willingness
        : [],
      agreed: typeof initialSnapshot.draft?.agreed === 'boolean' ? initialSnapshot.draft.agreed : true,
    },
  });

  const { control, setValue, getValues, trigger, setError, clearErrors, handleSubmit: rhfHandleSubmit, formState: { errors } } = form;
  const watched = useWatch({ control });
  const applicantName = watched?.applicantName ?? '';
  const applicantLocation = watched?.applicantLocation ?? '';
  const applicantPhone = watched?.applicantPhone ?? '';
  const freshGrad = Boolean(watched?.freshGrad);
  const careers = watched?.careers ?? EMPTY_LIST;
  const educations = watched?.educations ?? EMPTY_LIST;
  const certificates = watched?.certificates ?? EMPTY_LIST;
  const skills = watched?.skills ?? EMPTY_LIST;
  const aiScreeningAgreed = Boolean(watched?.aiScreeningAgreed);
  const resumeFile = watched?.resumeFile ?? null;
  const coverText = watched?.coverText ?? '';
  const expectedSalary = watched?.expectedSalary ?? '';
  const qualification = watched?.qualification ?? '';
  const willingness = watched?.willingness ?? EMPTY_LIST;
  const agreed = Boolean(watched?.agreed);

  const markProfileDirty = (field) => {
    dirtyProfileFieldsRef.current.add(field);
  };

  useEffect(() => {
    if (!shouldFocusHeadingRef.current) return;
    shouldFocusHeadingRef.current = false;
    stepHeadingRef.current?.focus();
  }, [step]);

  useEffect(() => {
    if (initialSnapshot.resume instanceof File) return;
    let active = true;
    const opId = resumeOpIdRef.current;
    loadApplyResumeAsync(user, job?.id).then((file) => {
      if (!active || submittedRef.current || resumeOpIdRef.current !== opId) return;
      if (file instanceof File) {
        setValue('resumeFile', file, { shouldValidate: true });
        setResumeFileName(file.name);
      }
    });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (submitted) return;
    const dirtyList = Array.from(dirtyProfileFieldsRef.current);
    const hasDraftContent =
      step > 0 || dirtyList.length > 0 || aiScreeningAgreed || Boolean(resumeFileName) ||
      Boolean(coverText) || Boolean(expectedSalary) || Boolean(qualification) ||
      willingness.length > 0 || agreed === false;

    if (!hasPersistedDraftRef.current && !hasDraftContent) return;
    hasPersistedDraftRef.current = true;

    saveApplyDraft(user, job?.id, {
      step,
      dirtyProfileFields: dirtyList,
      profile: dirtyList.length
        ? { applicantName, applicantLocation, applicantPhone, freshGrad, careers, educations, certificates, skills }
        : null,
      aiScreeningAgreed, resumeFileName, coverText, expectedSalary, qualification, willingness, agreed,
    });
  }, [
    user, job?.id, submitted, step, applicantName, applicantLocation, applicantPhone,
    freshGrad, careers, educations, certificates, skills, aiScreeningAgreed,
    resumeFileName, coverText, expectedSalary, qualification, willingness, agreed,
  ]);

  useEffect(() => {
    if (!hasPendingLocalPhotoRef.current && user?.avatarUrl) {
      setProfilePhoto((prev) => prev || resolveUploadUrl(user.avatarUrl));
    }
  }, [user?.avatarUrl]);

  useEffect(() => {
    let active = true;
    profileApi.get().then((result) => {
      const serverUser = extractUser(result);
      if (!active || !serverUser) return;
      syncServerProfileToForm({
        serverUser,
        dirty: dirtyProfileFieldsRef.current,
        hasPendingLocalPhoto: hasPendingLocalPhotoRef.current,
        setValue,
        setApplicantEmail,
        setProfilePhoto,
        setEditingBanner,
        resolveUploadUrl,
      });
      onProfileUpdated?.(serverUser);
    }).catch(() => {}).finally(() => {
      if (active) setProfileLoading(false);
    });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isContactComplete =
    Boolean(applicantName.trim()) &&
    Boolean(applicantLocation.trim()) &&
    applicantPhone.replace(/\D/g, '').length >= 8;
  const onboardingChecklist = [
    { key: 'contact', label: 'Data Diri & Kontak', complete: isContactComplete },
    { key: 'career', label: 'Riwayat Karir / Fresh Grad', complete: freshGrad || careers.length > 0 },
    { key: 'education', label: 'Pendidikan', complete: educations.length > 0 },
    { key: 'skills', label: 'Keahlian', complete: skills.length > 0 },
  ];
  const completedChecklistCount = onboardingChecklist.filter((item) => item.complete).length;

  const coverTextLength = coverText.trim().length;
  const isCoverTextTooShort = coverTextLength < COVER_TEXT_MIN;
  const isCoverTextTooLong = coverTextLength > COVER_TEXT_MAX;
  const isCoverTextValid = !isCoverTextTooShort && !isCoverTextTooLong;

  const toggleWillingness = (opt) => {
    const prev = getValues('willingness') || [];
    const next = opt === 'Tidak'
      ? (prev.includes('Tidak') ? [] : ['Tidak'])
      : prev.filter((item) => item !== 'Tidak').includes(opt)
        ? prev.filter((item) => item !== 'Tidak' && item !== opt)
        : [...prev.filter((item) => item !== 'Tidak'), opt];
    setValue('willingness', next, { shouldValidate: next.length > 0 || Boolean(errors.willingness) });
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
      setPhotoError('Format foto profil harus JPG, PNG, WEBP, atau GIF.');
      if (photoInputRef.current) photoInputRef.current.value = '';
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setPhotoError('Ukuran foto profil maksimal 3 MB.');
      if (photoInputRef.current) photoInputRef.current.value = '';
      return;
    }
    setPhotoError('');
    hasPendingLocalPhotoRef.current = true;
    setProfilePhotoFile(file);
    const dataUrl = await compressAvatarDataUrl(file);
    if (dataUrl) {
      setProfilePhoto(dataUrl);
      setProfilePhotoDataUrl(dataUrl);
    }
  };

  const handleResumeFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!(file instanceof File)) return;
    if (!(file.type === 'application/pdf' || /\.pdf$/i.test(file.name))) {
      setError('resumeFile', { type: 'manual', message: 'File Resumé harus berformat PDF (.pdf).' });
      if (resumeInputRef.current) resumeInputRef.current.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('resumeFile', { type: 'manual', message: 'Ukuran file Resumé maksimal 5 MB.' });
      if (resumeInputRef.current) resumeInputRef.current.value = '';
      return;
    }
    const opId = (resumeOpIdRef.current += 1);
    setValue('resumeFile', file, { shouldValidate: true });
    clearErrors('resumeFile');
    setResumeFileName(file.name);
    saveApplyResume(user, job?.id, file, () => resumeOpIdRef.current === opId && !submittedRef.current);
  };

  const handleRemoveResume = () => {
    resumeOpIdRef.current += 1;
    setResumeFileName('');
    setValue('resumeFile', null, { shouldValidate: Boolean(errors.resumeFile) });
    if (resumeInputRef.current) resumeInputRef.current.value = '';
    removeApplyResume(user, job?.id);
  };

  const goToStep = (nextStep) => {
    shouldFocusHeadingRef.current = true;
    clearErrors();
    setProfileSaveError('');
    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNextStep = async (currentStep) => {
    if (!(await trigger(JOB_APPLY_STEP_FIELDS[currentStep] || []))) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (currentStep === 0) {
      const values = getValues();
      setSavingProfile(true);
      setProfileSaveError('');
      const profilePayload = {
        name: values.applicantName.trim(),
        phone: values.applicantPhone.trim(),
        location: values.applicantLocation.trim(),
        isFreshGraduate: values.freshGrad,
        careerHistory: values.careers,
        education: values.educations,
        certifications: values.certificates,
        skills: values.skills,
        avatarUrl: profilePhotoDataUrl || undefined,
        avatarFile: profilePhotoDataUrl ? null : profilePhotoFile,
      };
      try {
        const updatedUser = extractUser(await profileApi.update(profilePayload));
        if (updatedUser) {
          if (updatedUser.avatarUrl) {
            setProfilePhoto(resolveUploadUrl(updatedUser.avatarUrl));
          }
          setProfilePhotoFile(null);
          setProfilePhotoDataUrl('');
          hasPendingLocalPhotoRef.current = false;
          onProfileUpdated?.(updatedUser);
        }
        dirtyProfileFieldsRef.current.clear();
      } catch (err) {
        if (err?.status && err.status !== 401) {
          setProfileSaveError(err?.message || 'Gagal menyimpan profil ke server. Periksa kembali data kamu.');
          setSavingProfile(false);
          return;
        }
        onProfileUpdated?.({
          ...(user || {}),
          ...profilePayload,
          avatarUrl: profilePhoto || user?.avatarUrl || '',
          email: applicantEmail,
        });
      } finally {
        setSavingProfile(false);
      }
      setEditingBanner(false);
    }
    goToStep(currentStep + 1);
  };

  const onInvalidSubmit = (invalidErrors) => {
    for (let s = 0; s <= 3; s += 1) {
      if (JOB_APPLY_STEP_FIELDS[s].some((field) => Boolean(invalidErrors[field]))) {
        if (s < 3) {
          shouldFocusHeadingRef.current = true;
          setStep(s);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }
  };

  const onValidSubmit = async (values) => {
    if (submitting || isAlreadyApplied) return;
    setSubmitting(true);
    setSubmitError('');
    try {
      await applicationsApi.create(buildSubmissionFormData({ job, values, applicantEmail, aiScreeningChoice, user }));
    } catch (err) {
      if (err?.status === 409) {
        setBlockedAlreadyApplied(true);
        setSubmitError(err?.message || 'Kamu sudah pernah melamar lowongan ini.');
        setSubmitting(false);
        return;
      }
      if (err?.status) {
        setSubmitError(err?.message || 'Gagal mengirim lamaran ke server. Coba lagi.');
        setSubmitting(false);
        return;
      }
    }
    addApplication({
      id: `app-${Date.now()}`,
      applicantName: values.applicantName,
      applicantEmail,
      applicantPhone: values.applicantPhone,
      jobId: job.id,
      jobTitle: job.roleTitle,
      brandName: job.name,
      aiScreeningChoice,
      resumeFileName: values.resumeFile instanceof File ? resumeFileName || values.resumeFile.name : 'Tidak disertakan',
      expectedSalary: values.expectedSalary,
      qualification: values.qualification,
      status: 'Masuk',
      submittedAt: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
    });
    resumeOpIdRef.current += 1;
    submittedRef.current = true;
    clearApplyDraft(user, job?.id);
    setSubmitting(false);
    setSubmitted(true);
  };

  const contactErrorMessages = [
    errors.applicantName?.message,
    errors.applicantLocation?.message,
    errors.applicantPhone?.message,
  ].filter(Boolean);

  return {
    fieldIdPrefix,
    stepHeadingRef,
    photoInputRef,
    resumeInputRef,
    form,
    errors,
    step,
    submitted,
    submitting,
    submitError,
    profileLoading,
    savingProfile,
    profileSaveError,
    isAlreadyApplied,
    applicantName,
    applicantLocation,
    applicantPhone,
    applicantEmail,
    freshGrad,
    careers,
    educations,
    certificates,
    skills,
    aiScreeningAgreed,
    resumeFile,
    resumeFileName,
    coverText,
    expectedSalary,
    qualification,
    willingness,
    agreed,
    editingBanner,
    setEditingBanner,
    profilePhoto,
    photoError,
    showAiProcessModal,
    setShowAiProcessModal,
    isContactComplete,
    showContactInputs: editingBanner || !isContactComplete,
    onboardingChecklist,
    completedChecklistCount,
    isProfileIncomplete: completedChecklistCount < onboardingChecklist.length,
    profileProgressPercent: Math.round((completedChecklistCount / onboardingChecklist.length) * 100),
    coverTextLength,
    isCoverTextTooShort,
    isCoverTextTooLong,
    isCoverTextValid,
    coverBlocksNext: !isCoverTextValid,
    resumeBlocksNext: !(resumeFile instanceof File),
    coverCounterClass: isCoverTextValid
      ? coverTextLength >= COVER_TEXT_MAX * 0.9 ? 'text-amber-600' : 'text-emerald-600'
      : 'text-rose-600',
    contactErrorMessages,
    hasContactError: contactErrorMessages.length > 0,
    step0ErrorMessages: [
      ...contactErrorMessages,
      errors.careers?.message,
      errors.educations?.message,
      errors.skills?.message,
    ].filter(Boolean),
    step1ErrorMessages: [
      errors.aiScreeningAgreed?.message,
      errors.resumeFile?.message,
      errors.coverText?.message,
    ].filter(Boolean),
    markProfileDirty,
    toggleWillingness,
    handlePhotoUpload,
    openResumePicker: () => resumeInputRef.current?.click(),
    handleResumeFileChange,
    handleRemoveResume,
    goToStep,
    handleNextStep,
    handleSubmit: (event) => { void rhfHandleSubmit(onValidSubmit, onInvalidSubmit)(event); },
  };
}
