import { useState, useRef, useEffect, useId } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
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
import { applicationsApi, profileApi, extractUser, resolveUploadUrl } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import {
  COVER_TEXT_MAX,
  COVER_TEXT_MIN,
  JOB_APPLY_STEP_FIELDS,
  careerDraftSchema,
  certificateInputSchema,
  educationInputSchema,
  jobApplySchema,
  skillInputSchema,
} from '../schemas/jobApplySchema';
import ThemeSwitch from './ThemeSwitch';
import {
  FiAlertCircle,
  FiArrowLeft,
  FiArrowRight,
  FiCamera,
  FiCheck,
  FiCheckCircle,
  FiEdit2,
  FiFileText,
  FiInfo,
  FiMail,
  FiMapPin,
  FiPhone,
  FiPlus,
  FiTrash2,
  FiUpload,
  FiX,
} from 'react-icons/fi';

const STEPS = [
  'Lengkapi Profil',
  'Pilih dokumen',
  'Jawab pertanyaan perusahaan',
  'Review dan kirim',
];

const ALLOWED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_PHOTO_BYTES = 3 * 1024 * 1024;
const EMPTY_LIST = [];

function parseJsonArray(value) {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function normalizeStringList(value) {
  return parseJsonArray(value)
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter(Boolean);
}

function normalizeCareerList(value) {
  return parseJsonArray(value)
    .filter((item) => item && typeof item === 'object' && item.position && item.company)
    .map((item) => ({
      position: String(item.position).trim(),
      company: String(item.company).trim(),
      period: String(item.period || '').trim(),
      desc: String(item.desc || '').trim(),
    }));
}

const SALARY_OPTIONS = [
  'Rp 2.5 Jt',
  'Rp 3 Jt',
  'Rp 3.5 Jt',
  'Rp 4 Jt',
  'Rp 4.5 Jt',
  'Rp 5 Jt',
  'Rp 6 Jt',
  'Rp 7 Jt',
  'Rp 8 Jt',
  'Rp 10 Jt',
];

const QUALIFICATION_OPTIONS = [
  'SMA/SMK atau sederajat',
  'Diploma 1',
  'Diploma 2',
  'Diploma 3',
  'Diploma 4',
  'Sarjana (S1)',
  'Magister (S2)',
  'Doktor (S3)',
  'Saya memiliki kualifikasi yang tidak ada dalam daftar',
];

const MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

const YEARS = Array.from({ length: 20 }, (_, i) => String(2026 - i));

function JobApplyPage({
  job,
  user,
  alreadyApplied = false,
  onProfileUpdated,
  onBackToDetail,
  onFinishDone,
}) {
  const { isLight } = useTheme();
  const fieldIdPrefix = useId();
  const stepHeadingRef = useRef(null);
  const shouldFocusHeadingRef = useRef(false);
  const [initialSnapshot] = useState(() => {
    const draft = loadApplyDraft(user, job?.id);
    const resume = loadApplyResumeSync(user, job?.id);
    return {
      draft,
      resume,
      dirtyFields: draft?.dirtyProfileFields || [],
    };
  });
  const dirtyProfileFieldsRef = useRef(new Set(initialSnapshot.dirtyFields));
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
  // Terkunci bila lowongan ini sudah pernah dilamar (dari /api/applications/my atau respons 409).
  const [blockedAlreadyApplied, setBlockedAlreadyApplied] = useState(Boolean(alreadyApplied));
  const isAlreadyApplied = blockedAlreadyApplied || Boolean(alreadyApplied);

  // Applicant profile & contact data (synced from signed-in account, with draft fallback)
  const initialApplicantName =
    initialSnapshot.dirtyFields.includes('name') &&
    typeof initialSnapshot.draft?.profile?.applicantName === 'string'
      ? initialSnapshot.draft.profile.applicantName
      : (user?.name || '').trim();
  const initialApplicantLocation =
    initialSnapshot.dirtyFields.includes('location') &&
    typeof initialSnapshot.draft?.profile?.applicantLocation === 'string'
      ? initialSnapshot.draft.profile.applicantLocation
      : (user?.location || '').trim();
  const initialApplicantPhone =
    initialSnapshot.dirtyFields.includes('phone') &&
    typeof initialSnapshot.draft?.profile?.applicantPhone === 'string'
      ? initialSnapshot.draft.profile.applicantPhone
      : (user?.phone || '').trim();
  const initialFreshGrad =
    initialSnapshot.dirtyFields.includes('freshGrad') &&
    typeof initialSnapshot.draft?.profile?.freshGrad === 'boolean'
      ? initialSnapshot.draft.profile.freshGrad
      : Boolean(user?.isFreshGraduate);
  const initialCareers = initialSnapshot.dirtyFields.includes('careers')
    ? normalizeCareerList(initialSnapshot.draft?.profile?.careers)
    : normalizeCareerList(user?.careerHistory);
  const initialEducations = initialSnapshot.dirtyFields.includes('educations')
    ? normalizeStringList(initialSnapshot.draft?.profile?.educations)
    : normalizeStringList(user?.education);
  const initialCertificates = initialSnapshot.dirtyFields.includes('certificates')
    ? normalizeStringList(initialSnapshot.draft?.profile?.certificates)
    : normalizeStringList(user?.certifications);
  const initialSkills = initialSnapshot.dirtyFields.includes('skills')
    ? normalizeStringList(initialSnapshot.draft?.profile?.skills)
    : normalizeStringList(user?.skills);

  const {
    register,
    handleSubmit: rhfHandleSubmit,
    control,
    setValue,
    getValues,
    trigger,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(jobApplySchema),
    mode: 'onTouched',
    defaultValues: {
      applicantName: initialApplicantName,
      applicantLocation: initialApplicantLocation,
      applicantPhone: initialApplicantPhone,
      freshGrad: initialFreshGrad,
      careers: initialCareers,
      educations: initialEducations,
      certificates: initialCertificates,
      skills: initialSkills,
      aiScreeningAgreed: Boolean(initialSnapshot.draft?.aiScreeningAgreed),
      resumeFile: initialSnapshot.resume instanceof File ? initialSnapshot.resume : null,
      coverText: initialSnapshot.draft?.coverText ?? '',
      expectedSalary: initialSnapshot.draft?.expectedSalary ?? '',
      qualification: initialSnapshot.draft?.qualification ?? '',
      willingness: Array.isArray(initialSnapshot.draft?.willingness)
        ? initialSnapshot.draft.willingness
        : [],
      agreed:
        typeof initialSnapshot.draft?.agreed === 'boolean'
          ? initialSnapshot.draft.agreed
          : true,
    },
  });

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

  const [applicantEmail, setApplicantEmail] = useState(() => (user?.email || '').trim());
  const [editingBanner, setEditingBanner] = useState(() => {
    const phoneDigits = String(initialApplicantPhone).replace(/\D/g, '');
    return (
      !initialApplicantName.trim() ||
      !initialApplicantLocation.trim() ||
      phoneDigits.length < 8
    );
  });

  // Step 1: Lengkapi Profil (Onboarding & Profil Pelamar)
  const photoInputRef = useRef(null);
  const [profilePhoto, setProfilePhoto] = useState(() => resolveUploadUrl(user?.avatarUrl));
  const [profilePhotoFile, setProfilePhotoFile] = useState(null);
  const [photoError, setPhotoError] = useState('');
  const [careerPos, setCareerPos] = useState('');
  const [careerCompany, setCareerCompany] = useState('');
  const [careerStartMonth, setCareerStartMonth] = useState('Bulan');
  const [careerStartYear, setCareerStartYear] = useState('Tahun');
  const [careerEndMonth, setCareerEndMonth] = useState('Bulan');
  const [careerEndYear, setCareerEndYear] = useState('Tahun');
  const [stillWorking, setStillWorking] = useState(false);
  const [careerDesc, setCareerDesc] = useState('');

  const [showEduForm, setShowEduForm] = useState(false);
  const [eduInput, setEduInput] = useState('');

  const [showCertForm, setShowCertForm] = useState(false);
  const [certInput, setCertInput] = useState('');

  const [skillInput, setSkillInput] = useState('');

  // Step 2: AI Screening Consent & Pilih dokumen
  // Screening AI bersifat wajib untuk semua pelamar, sehingga pilihan dikunci ke
  // 'agree' (tanpa opsi opt-out / review manual oleh tim HR).
  const [aiScreeningChoice] = useState('agree');
  const [showAiProcessModal, setShowAiProcessModal] = useState(false);
  const resumeInputRef = useRef(null);
  // Tanpa nama file default: CV dianggap terlampir hanya bila File PDF asli benar-benar dipilih / dipulihkan.
  const [resumeFileName, setResumeFileName] = useState(() =>
    initialSnapshot.resume instanceof File ? initialSnapshot.resume.name : ''
  );

  // Validation error states for inline sub-forms
  const [careerError, setCareerError] = useState('');
  const [eduError, setEduError] = useState('');
  const [certError, setCertError] = useState('');
  const [skillError, setSkillError] = useState('');

  const markProfileDirty = (field) => {
    dirtyProfileFieldsRef.current.add(field);
  };

  useEffect(() => {
    if (!shouldFocusHeadingRef.current) return;
    shouldFocusHeadingRef.current = false;
    stepHeadingRef.current?.focus();
  }, [step]);

  // Pulihkan berkas CV PDF dari IndexedDB bila sebelumnya melebihi kuota localStorage.
  useEffect(() => {
    if (initialSnapshot.resume instanceof File) return;
    let active = true;
    const opId = resumeOpIdRef.current;

    loadApplyResumeAsync(user, job?.id).then((file) => {
      if (!active || submittedRef.current) return;
      if (resumeOpIdRef.current !== opId) return;
      if (file instanceof File) {
        setValue('resumeFile', file, { shouldValidate: true });
        setResumeFileName(file.name);
      }
    });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Simpan otomatis progres stepper & isian form lamaran (khususnya Step 2, 3, 4) ke localStorage.
  useEffect(() => {
    if (submitted) return;
    const dirtyList = Array.from(dirtyProfileFieldsRef.current);
    const hasDraftContent =
      step > 0 ||
      dirtyList.length > 0 ||
      aiScreeningAgreed ||
      Boolean(resumeFileName) ||
      Boolean(coverText) ||
      Boolean(expectedSalary) ||
      Boolean(qualification) ||
      willingness.length > 0 ||
      agreed === false;

    if (!hasPersistedDraftRef.current && !hasDraftContent) return;
    hasPersistedDraftRef.current = true;

    saveApplyDraft(user, job?.id, {
      step,
      dirtyProfileFields: dirtyList,
      profile: dirtyList.length
        ? {
            applicantName,
            applicantLocation,
            applicantPhone,
            freshGrad,
            careers,
            educations,
            certificates,
            skills,
          }
        : null,
      aiScreeningAgreed,
      resumeFileName,
      coverText,
      expectedSalary,
      qualification,
      willingness,
      agreed,
    });
  }, [
    user,
    job?.id,
    submitted,
    step,
    applicantName,
    applicantLocation,
    applicantPhone,
    freshGrad,
    careers,
    educations,
    certificates,
    skills,
    aiScreeningAgreed,
    resumeFileName,
    coverText,
    expectedSalary,
    qualification,
    willingness,
    agreed,
  ]);

  useEffect(() => {
    let active = true;

    const loadLatestProfile = async () => {
      try {
        const result = await profileApi.get();
        const serverUser = extractUser(result);
        if (!active || !serverUser) return;

        const dirty = dirtyProfileFieldsRef.current;
        if (!dirty.has('name') && typeof serverUser.name === 'string') {
          setValue('applicantName', serverUser.name.trim());
        }
        if (!dirty.has('location') && typeof serverUser.location === 'string') {
          setValue('applicantLocation', serverUser.location.trim());
        }
        if (!dirty.has('phone') && typeof serverUser.phone === 'string') {
          setValue('applicantPhone', serverUser.phone.trim());
        }
        if (typeof serverUser.email === 'string' && serverUser.email.trim()) {
          setApplicantEmail(serverUser.email.trim());
        }
        if (!dirty.has('photo') && serverUser.avatarUrl) {
          setProfilePhoto(resolveUploadUrl(serverUser.avatarUrl));
        }
        if (!dirty.has('freshGrad') && typeof serverUser.isFreshGraduate === 'boolean') {
          setValue('freshGrad', serverUser.isFreshGraduate);
        }
        if (!dirty.has('careers')) {
          const nextCareers = normalizeCareerList(serverUser.careerHistory);
          if (nextCareers.length > 0) setValue('careers', nextCareers);
        }
        if (!dirty.has('educations')) {
          const nextEdus = normalizeStringList(serverUser.education);
          if (nextEdus.length > 0) setValue('educations', nextEdus);
        }
        if (!dirty.has('certificates')) {
          const nextCerts = normalizeStringList(serverUser.certifications);
          if (nextCerts.length > 0) setValue('certificates', nextCerts);
        }
        if (!dirty.has('skills')) {
          const nextSkills = normalizeStringList(serverUser.skills);
          if (nextSkills.length > 0) setValue('skills', nextSkills);
        }

        if (!dirty.has('name') && !dirty.has('location') && !dirty.has('phone')) {
          const phoneOk = String(serverUser.phone || '').replace(/\D/g, '').length >= 8;
          const contactReady =
            Boolean((serverUser.name || '').trim()) &&
            Boolean((serverUser.location || '').trim()) &&
            phoneOk;
          setEditingBanner(!contactReady);
        }

        onProfileUpdated?.(serverUser);
      } catch {
        // Tetap gunakan data user dari sesi/props bila endpoint profil belum tersedia.
      } finally {
        if (active) setProfileLoading(false);
      }
    };

    loadLatestProfile();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Kelengkapan profil untuk onboarding user baru pada Step 1 (Lengkapi Profil)
  const applicantPhoneDigits = applicantPhone.replace(/\D/g, '');
  const isContactComplete =
    Boolean(applicantName.trim()) &&
    Boolean(applicantLocation.trim()) &&
    applicantPhoneDigits.length >= 8;
  const isCareerComplete = freshGrad || careers.length > 0;
  const isEducationComplete = educations.length > 0;
  const isSkillsComplete = skills.length > 0;

  const onboardingChecklist = [
    { key: 'contact', label: 'Data Diri & Kontak', complete: isContactComplete },
    { key: 'career', label: 'Riwayat Karir / Fresh Grad', complete: isCareerComplete },
    { key: 'education', label: 'Pendidikan', complete: isEducationComplete },
    { key: 'skills', label: 'Keahlian', complete: isSkillsComplete },
  ];
  const completedChecklistCount = onboardingChecklist.filter((item) => item.complete).length;
  const isProfileIncomplete = completedChecklistCount < onboardingChecklist.length;
  const profileProgressPercent = Math.round(
    (completedChecklistCount / onboardingChecklist.length) * 100
  );
  const showContactInputs = editingBanner || !isContactComplete;

  // Validasi panjang surat lamaran (hanya membaca hasil trim() dari satu input manual).
  const coverTextLength = coverText.trim().length;
  const isCoverTextTooShort = coverTextLength < COVER_TEXT_MIN;
  const isCoverTextTooLong = coverTextLength > COVER_TEXT_MAX;
  const isCoverTextValid = !isCoverTextTooShort && !isCoverTextTooLong;
  // Tombol "Lanjut" terkunci bila panjang teks surat lamaran di luar rentang valid.
  const coverBlocksNext = !isCoverTextValid;
  // Resumé wajib: tombol "Lanjut" terkunci sampai berkas PDF benar-benar diunggah.
  const resumeBlocksNext = !(resumeFile instanceof File);
  // Warna penghitung: merah (tidak valid), kuning (mendekati batas maksimal), hijau (valid).
  const coverCounterClass = isCoverTextValid
    ? coverTextLength >= COVER_TEXT_MAX * 0.9
      ? 'text-amber-600'
      : 'text-emerald-600'
    : 'text-rose-600';

  const toggleWillingness = (opt) => {
    const prev = getValues('willingness') || [];
    let next;
    if (opt === 'Tidak') {
      next = prev.includes('Tidak') ? [] : ['Tidak'];
    } else {
      const withoutNo = prev.filter((item) => item !== 'Tidak');
      next = withoutNo.includes(opt)
        ? withoutNo.filter((item) => item !== opt)
        : [...withoutNo, opt];
    }
    setValue('willingness', next, {
      shouldValidate: next.length > 0 || Boolean(errors.willingness),
    });
  };

  const handleSaveCareer = () => {
    const parsed = careerDraftSchema.safeParse({
      position: careerPos,
      company: careerCompany,
      startMonth: careerStartMonth,
      startYear: careerStartYear,
      endMonth: careerEndMonth,
      endYear: careerEndYear,
      stillWorking,
      desc: careerDesc,
    });
    if (!parsed.success) {
      setCareerError(
        parsed.error.issues[0]?.message ||
          'Lengkapi data riwayat karir sebelum menyimpan.'
      );
      return;
    }
    setCareerError('');
    clearErrors('careers');
    markProfileDirty('careers');
    const prevCareers = getValues('careers') || [];
    setValue(
      'careers',
      [
        ...prevCareers,
        {
          position: parsed.data.position,
          company: parsed.data.company,
          period: `${parsed.data.startMonth} ${parsed.data.startYear} - ${
            parsed.data.stillWorking
              ? 'Sekarang'
              : `${parsed.data.endMonth} ${parsed.data.endYear}`
          }`,
          desc: parsed.data.desc,
        },
      ],
      { shouldValidate: true }
    );
    setCareerPos('');
    setCareerCompany('');
    setCareerStartMonth('Bulan');
    setCareerStartYear('Tahun');
    setCareerEndMonth('Bulan');
    setCareerEndYear('Tahun');
    setCareerDesc('');
    setStillWorking(false);
  };

  const handleAddSkill = () => {
    const parsed = skillInputSchema.safeParse(skillInput);
    if (!parsed.success) {
      setSkillError(
        parsed.error.issues[0]?.message || 'Masukkan nama keahlian terlebih dahulu.'
      );
      return;
    }
    const val = parsed.data;
    const currentSkills = getValues('skills') || [];
    if (currentSkills.some((s) => s.toLowerCase() === val.toLowerCase())) {
      setSkillError('Keahlian ini sudah ditambahkan.');
      return;
    }
    setSkillError('');
    clearErrors('skills');
    markProfileDirty('skills');
    setValue('skills', [...currentSkills, val], { shouldValidate: true });
    setSkillInput('');
  };

  const handlePhotoUpload = (e) => {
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
    markProfileDirty('photo');
    setProfilePhotoFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setProfilePhoto(reader.result);
    };
    reader.readAsDataURL(file);
  };

  // Resumé hanya memiliki satu mekanisme wajib: unggah berkas CV PDF.
  const openResumePicker = () => {
    resumeInputRef.current?.click();
  };

  const handleResumeFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!(file instanceof File)) return;
    const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
    if (!isPdf) {
      setError('resumeFile', {
        type: 'manual',
        message: 'File Resumé harus berformat PDF (.pdf).',
      });
      if (resumeInputRef.current) resumeInputRef.current.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('resumeFile', {
        type: 'manual',
        message: 'Ukuran file Resumé maksimal 5 MB.',
      });
      if (resumeInputRef.current) resumeInputRef.current.value = '';
      return;
    }
    const opId = (resumeOpIdRef.current += 1);
    setValue('resumeFile', file, { shouldValidate: true });
    clearErrors('resumeFile');
    setResumeFileName(file.name);
    saveApplyResume(
      user,
      job?.id,
      file,
      () => resumeOpIdRef.current === opId && !submittedRef.current
    );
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
    const fields = JOB_APPLY_STEP_FIELDS[currentStep] || [];
    const isStepValid = await trigger(fields);
    if (!isStepValid) {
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
        avatarFile: profilePhotoFile,
      };
      try {
        const result = await profileApi.update(profilePayload);
        const updatedUser = extractUser(result);
        if (updatedUser) {
          if (updatedUser.avatarUrl) {
            setProfilePhoto(resolveUploadUrl(updatedUser.avatarUrl));
            setProfilePhotoFile(null);
          }
          onProfileUpdated?.(updatedUser);
        }
        dirtyProfileFieldsRef.current.clear();
      } catch (err) {
        if (err?.status && err.status !== 401) {
          setProfileSaveError(
            err?.message || 'Gagal menyimpan profil ke server. Periksa kembali data kamu.'
          );
          setSavingProfile(false);
          return;
        }
        // Error jaringan / mode lokal: sinkronkan state lokal dan lanjut ke tahap dokumen.
        onProfileUpdated?.({
          ...(user || {}),
          name: profilePayload.name,
          email: applicantEmail,
          phone: profilePayload.phone,
          location: profilePayload.location,
          isFreshGraduate: profilePayload.isFreshGraduate,
          careerHistory: profilePayload.careerHistory,
          education: profilePayload.education,
          certifications: profilePayload.certifications,
          skills: profilePayload.skills,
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
      const hasStepError = JOB_APPLY_STEP_FIELDS[s].some((field) =>
        Boolean(invalidErrors[field])
      );
      if (hasStepError) {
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

    const localPayload = {
      id: `app-${Date.now()}`,
      applicantName: values.applicantName,
      applicantEmail,
      applicantPhone: values.applicantPhone,
      jobId: job.id,
      jobTitle: job.roleTitle,
      brandName: job.name,
      aiScreeningChoice,
      resumeFileName:
        values.resumeFile instanceof File
          ? resumeFileName || values.resumeFile.name
          : 'Tidak disertakan',
      expectedSalary: values.expectedSalary,
      qualification: values.qualification,
      status: 'Masuk',
      submittedAt: new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    };

    try {
      const formData = new FormData();
      // Jawaban kuesioner (pertanyaan perusahaan) dikirim terstruktur sebagai JSON string
      // agar backend bisa menyimpannya sebagai satu relasi/field `questionnaireAnswers`.
      const questionnaireAnswers = {
        expectedSalary: values.expectedSalary,
        qualification: values.qualification,
        willingness: values.willingness,
      };
      formData.append('jobId', job.id);
      formData.append('applicantName', values.applicantName);
      formData.append('applicantEmail', applicantEmail);
      formData.append('applicantPhone', values.applicantPhone);
      formData.append('applicantLocation', values.applicantLocation);
      formData.append('aiScreeningChoice', aiScreeningChoice);
      // Screening AI kini wajib untuk semua pelamar, sehingga metode selalu 'ai'.
      formData.append('screeningMethod', 'ai');
      formData.append('expectedSalary', values.expectedSalary);
      formData.append('qualification', values.qualification);
      formData.append('questionnaireAnswers', JSON.stringify(questionnaireAnswers));
      formData.append('status', 'Masuk');
      if (values.willingness.length) {
        formData.append('willingness', values.willingness.join(', '));
      }
      // Surat lamaran dikirim sebagai string teks hasil trim() pada field `coverLetter`.
      formData.append('coverLetter', values.coverText.trim());
      // Kontrak backend: router memakai uploadCV.single('cv') sehingga file PDF wajib
      // dikirim pada field "cv" sebagai objek File asli (bukan teks nama file).
      if (values.resumeFile instanceof File) formData.append('cv', values.resumeFile);
      // cvUrl hanya disertakan bila memang tersedia pada akun (alternatif validasi backend).
      const existingCvUrl = typeof user?.cvUrl === 'string' ? user.cvUrl.trim() : '';
      if (existingCvUrl) formData.append('cvUrl', existingCvUrl);

      await applicationsApi.create(formData);
    } catch (err) {
      if (err?.status === 409) {
        // Backend menolak karena lamaran duplikat: kunci tombol & tampilkan pesan jelas.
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
      // Error jaringan: catat lokal agar alur lama tetap berjalan tanpa backend.
    }

    // Catat lokal untuk sinkronisasi portal pelamar & dashboard HRD.
    addApplication(localPayload);
    resumeOpIdRef.current += 1;
    submittedRef.current = true;
    clearApplyDraft(user, job?.id);
    setSubmitting(false);
    setSubmitted(true);
  };

  const handleSubmit = (event) => {
    void rhfHandleSubmit(onValidSubmit, onInvalidSubmit)(event);
  };

  const contactErrorMessages = [
    errors.applicantName?.message,
    errors.applicantLocation?.message,
    errors.applicantPhone?.message,
  ].filter(Boolean);
  const hasContactError = contactErrorMessages.length > 0;
  const step0ErrorMessages = [
    ...contactErrorMessages,
    errors.careers?.message,
    errors.educations?.message,
    errors.skills?.message,
  ].filter(Boolean);
  const step1ErrorMessages = [
    errors.aiScreeningAgreed?.message,
    errors.resumeFile?.message,
    errors.coverText?.message,
  ].filter(Boolean);

  if (submitted) {
    return (
      <div className="relative min-h-screen w-full bg-[#080b06] text-slate-900 flex items-center justify-center p-6">
        <div
          className="fixed inset-0 pointer-events-none transition-all duration-500"
          style={{
            background: isLight
              ? 'radial-gradient(ellipse 65% 60% at 15% 88%, rgba(244, 114, 30, 0.2) 0%, transparent 62%), radial-gradient(ellipse 65% 58% at 85% 15%, rgba(77, 96, 128, 0.22) 0%, transparent 64%), linear-gradient(145deg, #F5EDE4 0%, #E9D9CA 52%, #E2CFC0 100%)'
              : 'radial-gradient(ellipse 65% 60% at 15% 88%, rgba(102, 56, 18, 0.45) 0%, transparent 62%), radial-gradient(ellipse 65% 58% at 85% 15%, rgba(34, 64, 22, 0.48) 0%, transparent 64%), linear-gradient(145deg, #091007 0%, #12100b 52%, #070604 100%)',
          }}
        />
        <div className="relative z-10 max-w-md w-full rounded-2xl bg-white border border-slate-200 p-8 text-center shadow-2xl">
          <FiCheckCircle size={52} className="text-emerald-600 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-slate-900 mb-2">
            Lamaran Berhasil Dikirim!
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed mb-6">
            Terima kasih <strong className="text-slate-900">{applicantName}</strong>. Lamaran kamu untuk posisi{' '}
            <strong className="text-[#e07018]">{job.name}</strong> di{' '}
            <strong className="text-slate-900">{job.company}</strong> telah kami terima. Konfirmasi akan dikirim ke{' '}
            <span className="text-blue-700 font-medium">{applicantEmail}</span>.
          </p>
          <button
            type="button"
            onClick={onFinishDone}
            className="px-6 py-2.5 rounded-lg bg-[#e87d24] hover:bg-[#d56d17] text-sm font-semibold text-white transition-colors cursor-pointer"
          >
            Kembali ke Portal Lowongan
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full bg-[#080b06] text-slate-900 pb-16">
      {/* MOI Fresh Green & Espresso Brown Ambient Background */}
      <div
        className="fixed inset-0 pointer-events-none transition-all duration-500"
        style={{
          background: isLight
            ? 'radial-gradient(ellipse 65% 60% at 15% 88%, rgba(244, 114, 30, 0.2) 0%, transparent 62%), radial-gradient(ellipse 65% 58% at 85% 15%, rgba(77, 96, 128, 0.22) 0%, transparent 64%), linear-gradient(145deg, #F5EDE4 0%, #E9D9CA 52%, #E2CFC0 100%)'
            : 'radial-gradient(ellipse 65% 60% at 15% 88%, rgba(102, 56, 18, 0.45) 0%, transparent 62%), radial-gradient(ellipse 65% 58% at 85% 15%, rgba(34, 64, 22, 0.48) 0%, transparent 64%), linear-gradient(145deg, #091007 0%, #12100b 52%, #070604 100%)',
        }}
      />

      {/* Top Header matching MOI Fresh theme */}
      <header className="sticky top-0 z-30 bg-[#0b0e08]/90 backdrop-blur-md border-b border-white/10 text-white">
        <div className="max-w-[780px] mx-auto px-5 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToDetail}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-white/85 hover:text-white underline-offset-4 hover:underline cursor-pointer"
          >
            <FiArrowLeft size={15} />
            Lihat deskripsi pekerjaan
          </button>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs font-semibold text-white">{job.name}</p>
              <p className="text-[11px] text-white/55">{job.company}</p>
            </div>
            <ThemeSwitch size="sm" />
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-[780px] mx-auto px-5 sm:px-8 pt-8">
        {/* 4-Step Progress Bar on dark theme */}
        <nav aria-label="Tahapan lamaran" className="mb-8">
          <ol className="grid grid-cols-4 gap-2">
            {STEPS.map((label, idx) => {
              const isDone = idx < step;
              const isCurrent = idx === step;
              return (
                <li key={label} className="list-none">
                  <button
                    type="button"
                    aria-current={isCurrent ? 'step' : undefined}
                    onClick={() => {
                      if (idx < step) {
                        goToStep(idx);
                      }
                    }}
                    className={`w-full flex flex-col items-center text-center ${
                      idx <= step ? 'cursor-pointer' : 'cursor-default opacity-50'
                    }`}
                  >
                    <div className="w-full flex items-center justify-center relative mb-2">
                      {idx > 0 && (
                        <div
                          className={`absolute right-1/2 left-[-50%] h-[2px] ${
                            idx <= step ? 'bg-[#e87d24]' : 'bg-white/20'
                          }`}
                        />
                      )}
                      <div
                        className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-colors ${
                          isDone
                            ? 'bg-[#6fb34c] border-[#6fb34c] text-white'
                            : isCurrent
                              ? 'bg-[#e87d24] border-[#ffbe78] text-white'
                              : 'bg-[#14170f] border-white/25 text-white/55'
                        }`}
                      >
                        {isDone ? <FiCheck size={14} /> : idx + 1}
                      </div>
                    </div>
                    <span
                      className={`text-[11px] sm:text-xs leading-tight ${
                        isCurrent ? 'font-semibold text-white' : 'text-white/60'
                      }`}
                    >
                      {label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        {/* STEP 1: LENGKAPI PROFIL (ONBOARDING & PROFIL PELAMAR) */}
        {step === 0 && (
          <div className="space-y-5">
            {/* Onboarding / Kelengkapan Profil Banner */}
            <div
              className={`rounded-2xl border p-5 sm:p-6 shadow-sm space-y-4 ${
                isProfileIncomplete
                  ? 'bg-amber-50 border-amber-200 text-slate-900'
                  : 'bg-emerald-50 border-emerald-200 text-slate-900'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                      isProfileIncomplete
                        ? 'bg-amber-100 text-amber-800 border border-amber-300'
                        : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    }`}
                  >
                    {isProfileIncomplete ? (
                      <>
                        <FiAlertCircle size={12} /> Onboarding Pelamar Baru
                      </>
                    ) : (
                      <>
                        <FiCheckCircle size={12} /> Profil Lengkap
                      </>
                    )}
                  </span>
                  <h2
                    ref={stepHeadingRef}
                    tabIndex={-1}
                    className="text-lg font-bold text-slate-900 outline-none"
                  >
                    {isProfileIncomplete
                      ? 'Lengkapi Profil Kamu Terlebih Dahulu'
                      : 'Profil Kamu Sudah Lengkap'}
                  </h2>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {isProfileIncomplete
                      ? 'Data profil akun kamu belum lengkap. Lengkapi bagian wajib di bawah ini satu kali — profil akan tersimpan otomatis untuk lamaran ini dan lamaran berikutnya.'
                      : 'Periksa kembali informasi profil di bawah ini atau perbarui jika ada perubahan sebelum memilih dokumen lamaran.'}
                  </p>
                </div>
                {profileLoading && (
                  <span className="text-[11px] font-medium text-slate-500">
                    Menyinkronkan data akun…
                  </span>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700">
                  <span>Kelengkapan Data Wajib</span>
                  <span>
                    {completedChecklistCount}/{onboardingChecklist.length} bagian ({profileProgressPercent}%)
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label="Kelengkapan profil wajib"
                  aria-valuenow={profileProgressPercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="w-full h-2 rounded-full bg-white/80 border border-slate-200 overflow-hidden"
                >
                  <div
                    className={`h-full transition-all duration-300 ${
                      isProfileIncomplete ? 'bg-[#e87d24]' : 'bg-[#6fb34c]'
                    }`}
                    style={{ width: `${profileProgressPercent}%` }}
                  />
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {onboardingChecklist.map((item) => (
                    <span
                      key={item.key}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium border ${
                        item.complete
                          ? 'bg-white text-emerald-800 border-emerald-200'
                          : 'bg-white text-amber-800 border-amber-200'
                      }`}
                    >
                      {item.complete ? (
                        <FiCheckCircle size={12} className="text-emerald-600 shrink-0" />
                      ) : (
                        <FiAlertCircle size={12} className="text-amber-600 shrink-0" />
                      )}
                      {item.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Data Diri & Kontak Pelamar */}
            <div
              className={`relative rounded-xl p-5 sm:p-6 bg-white border text-slate-900 shadow-sm ${
                hasContactError ? 'border-rose-400 ring-1 ring-rose-300' : 'border-slate-200'
              }`}
            >
              {isContactComplete && (
                <button
                  type="button"
                  onClick={() => setEditingBanner((e) => !e)}
                  title={editingBanner ? 'Tutup edit kontak' : 'Edit info pelamar'}
                  aria-label={editingBanner ? 'Tutup edit kontak' : 'Edit info pelamar'}
                  className="absolute top-4 right-4 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-700 cursor-pointer"
                >
                  <FiEdit2 size={12} />
                  {editingBanner ? 'Selesai' : 'Ubah'}
                </button>
              )}

              <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                <div className="w-16 h-16 rounded-xl bg-slate-100 border border-slate-200 text-slate-800 font-bold text-2xl flex items-center justify-center shrink-0 overflow-hidden">
                  {profilePhoto ? (
                    <img src={profilePhoto} alt="Foto profil" className="w-full h-full object-cover" />
                  ) : (
                    (applicantName.trim() || 'P').charAt(0).toUpperCase()
                  )}
                </div>

                {showContactInputs ? (
                  <div className="flex-1 space-y-3 pr-0 sm:pr-16">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        Data Diri &amp; Kontak <span className="text-red-600">*</span>
                      </h3>
                      <p className="text-xs text-slate-500">
                        {isContactComplete
                          ? 'Perbarui nama, domisili, atau nomor telepon aktif kamu.'
                          : 'Lengkapi data kontak agar HRD dapat menghubungi kamu.'}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label
                          htmlFor={`${fieldIdPrefix}-name`}
                          className="block text-[11px] font-medium text-slate-700"
                        >
                          Nama lengkap <span className="text-red-600">*</span>
                        </label>
                        <Controller
                          control={control}
                          name="applicantName"
                          render={({ field }) => (
                            <input
                              id={`${fieldIdPrefix}-name`}
                              type="text"
                              autoComplete="name"
                              enterKeyHint="next"
                              aria-invalid={Boolean(errors.applicantName)}
                              value={field.value}
                              onChange={(e) => {
                                markProfileDirty('name');
                                field.onChange(e);
                              }}
                              onBlur={field.onBlur}
                              placeholder="Contoh: Budi Santoso"
                              className="w-full px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0b2a6f]"
                            />
                          )}
                        />
                        {errors.applicantName && (
                          <p role="alert" className="text-[11px] text-rose-600">
                            {errors.applicantName.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor={`${fieldIdPrefix}-location`}
                          className="block text-[11px] font-medium text-slate-700"
                        >
                          Kota / domisili <span className="text-red-600">*</span>
                        </label>
                        <Controller
                          control={control}
                          name="applicantLocation"
                          render={({ field }) => (
                            <input
                              id={`${fieldIdPrefix}-location`}
                              type="text"
                              autoComplete="address-level2"
                              enterKeyHint="next"
                              aria-invalid={Boolean(errors.applicantLocation)}
                              value={field.value}
                              onChange={(e) => {
                                markProfileDirty('location');
                                field.onChange(e);
                              }}
                              onBlur={field.onBlur}
                              placeholder="Contoh: Semarang, Jawa Tengah"
                              className="w-full px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0b2a6f]"
                            />
                          )}
                        />
                        {errors.applicantLocation && (
                          <p role="alert" className="text-[11px] text-rose-600">
                            {errors.applicantLocation.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor={`${fieldIdPrefix}-phone`}
                          className="block text-[11px] font-medium text-slate-700"
                        >
                          Nomor telepon / WhatsApp <span className="text-red-600">*</span>
                        </label>
                        <Controller
                          control={control}
                          name="applicantPhone"
                          render={({ field }) => (
                            <input
                              id={`${fieldIdPrefix}-phone`}
                              type="tel"
                              inputMode="tel"
                              autoComplete="tel"
                              enterKeyHint="next"
                              aria-invalid={Boolean(errors.applicantPhone)}
                              value={field.value}
                              onChange={(e) => {
                                markProfileDirty('phone');
                                field.onChange(e);
                              }}
                              onBlur={field.onBlur}
                              placeholder="Contoh: 081234567890"
                              className="w-full px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0b2a6f]"
                            />
                          )}
                        />
                        {errors.applicantPhone && (
                          <p role="alert" className="text-[11px] text-rose-600">
                            {errors.applicantPhone.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1">
                        <span className="block text-[11px] font-medium text-slate-700">
                          Email akun
                        </span>
                        <div className="px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center gap-1.5 truncate">
                          <FiMail size={12} className="shrink-0 text-slate-500" />
                          <span className="truncate">{applicantEmail || 'Terhubung dengan akun'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1 pr-16">
                    <h3 className="text-base font-bold text-slate-900">{applicantName}</h3>
                    <p className="text-xs text-slate-600 flex items-center gap-1.5">
                      <FiMapPin size={12} className="text-slate-400" /> {applicantLocation}
                    </p>
                    <p className="text-xs text-slate-600 flex items-center gap-1.5">
                      <FiPhone size={12} className="text-slate-400" /> {applicantPhone}
                    </p>
                    <p className="text-xs text-slate-800 font-medium flex items-center gap-1.5">
                      <FiMail size={12} className="text-slate-500" /> {applicantEmail || 'Terhubung dengan akun'}
                    </p>
                  </div>
                )}
              </div>

              {hasContactError && (
                <p role="alert" className="mt-3 text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-1.5">
                  {contactErrorMessages.join(' ')}
                </p>
              )}
            </div>

            {/* Pasang Foto Profil */}
            <div className="rounded-xl bg-white border border-slate-200 p-6 text-center shadow-sm">
              <div className="w-16 h-16 rounded-xl mx-auto mb-3 overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center">
                {profilePhoto ? (
                  <img src={profilePhoto} alt="Profil" className="w-full h-full object-cover" />
                ) : (
                  <FiCamera size={22} className="text-slate-400" />
                )}
              </div>
              <h3 className="text-sm font-bold text-slate-900">
                Yuk pasang foto terbaikmu! <span className="text-slate-400 font-normal">(Opsional)</span>
              </h3>
              <p className="text-xs text-slate-500 mt-1 mb-4">
                Dengan foto profil yang jelas (JPG/PNG/WEBP, maks. 3 MB), perusahaan akan lebih mudah mengenalimu.
              </p>
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#e87d24] hover:bg-[#d56d17] text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                <FiUpload size={13} /> {profilePhoto ? 'Ganti foto profil' : 'Pasang foto profil'}
              </button>
              <input
                ref={photoInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              {photoError && (
                <p role="alert" className="mt-2.5 text-xs font-medium text-rose-600">
                  {photoError}
                </p>
              )}
            </div>

            {/* Riwayat Karir */}
            <div
              className={`rounded-xl bg-white border p-5 sm:p-6 shadow-sm space-y-4 ${
                errors.careers ? 'border-rose-400 ring-1 ring-rose-300' : 'border-slate-200'
              }`}
            >
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Riwayat karir <span className="text-red-600">*</span>
                </h3>
                <p className="text-xs text-slate-500">Beri tahu perusahaan tentang pengalaman kamu</p>
              </div>

              <label className="inline-flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={freshGrad}
                  onChange={(e) => {
                    markProfileDirty('freshGrad');
                    setValue('freshGrad', e.target.checked, {
                      shouldValidate: Boolean(errors.careers),
                    });
                    if (e.target.checked) {
                      setCareerError('');
                      clearErrors('careers');
                    }
                  }}
                  className="accent-[#0b2a6f] w-4 h-4"
                />
                Saya baru masuk dunia kerja (Fresh Graduate)
              </label>

              {!freshGrad && (
                <div className="space-y-3 pt-1">
                  {careers.map((c, idx) => (
                    <div
                      key={`${c.position}-${c.company}-${idx}`}
                      className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs flex items-start justify-between gap-3"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">{c.position} — {c.company}</p>
                        <p className="text-slate-500">{c.period}</p>
                        {c.desc && <p className="text-slate-600 mt-1">{c.desc}</p>}
                      </div>
                      <button
                        type="button"
                        aria-label={`Hapus riwayat ${c.position}`}
                        onClick={() => {
                          markProfileDirty('careers');
                          const next = careers.filter((_, i) => i !== idx);
                          setValue('careers', next, {
                            shouldValidate: Boolean(errors.careers),
                          });
                        }}
                        className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer shrink-0"
                      >
                        <FiTrash2 size={13} />
                      </button>
                    </div>
                  ))}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label htmlFor={`${fieldIdPrefix}-career-pos`} className="block text-[11px] font-medium text-slate-700">
                        Posisi pekerjaan
                      </label>
                      <input
                        id={`${fieldIdPrefix}-career-pos`}
                        type="text"
                        value={careerPos}
                        onChange={(e) => setCareerPos(e.target.value)}
                        placeholder="Contoh: Barista / Kasir"
                        className="w-full px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0b2a6f]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor={`${fieldIdPrefix}-career-company`} className="block text-[11px] font-medium text-slate-700">
                        Nama perusahaan
                      </label>
                      <input
                        id={`${fieldIdPrefix}-career-company`}
                        type="text"
                        value={careerCompany}
                        onChange={(e) => setCareerCompany(e.target.value)}
                        placeholder="Contoh: PT Kopi Nusantara"
                        className="w-full px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0b2a6f]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <select
                      aria-label="Bulan mulai bekerja"
                      value={careerStartMonth}
                      onChange={(e) => setCareerStartMonth(e.target.value)}
                      className="px-2.5 py-2 rounded-lg bg-white border border-slate-300 text-xs text-slate-800"
                    >
                      <option>Bulan</option>
                      {MONTHS.map((m) => <option key={m}>{m}</option>)}
                    </select>
                    <select
                      aria-label="Tahun mulai bekerja"
                      value={careerStartYear}
                      onChange={(e) => setCareerStartYear(e.target.value)}
                      className="px-2.5 py-2 rounded-lg bg-white border border-slate-300 text-xs text-slate-800"
                    >
                      <option>Tahun</option>
                      {YEARS.map((y) => <option key={y}>{y}</option>)}
                    </select>
                    <select
                      aria-label="Bulan selesai bekerja"
                      value={careerEndMonth}
                      disabled={stillWorking}
                      onChange={(e) => setCareerEndMonth(e.target.value)}
                      className="px-2.5 py-2 rounded-lg bg-white border border-slate-300 text-xs text-slate-800 disabled:opacity-40"
                    >
                      <option>Bulan</option>
                      {MONTHS.map((m) => <option key={m}>{m}</option>)}
                    </select>
                    <select
                      aria-label="Tahun selesai bekerja"
                      value={careerEndYear}
                      disabled={stillWorking}
                      onChange={(e) => setCareerEndYear(e.target.value)}
                      className="px-2.5 py-2 rounded-lg bg-white border border-slate-300 text-xs text-slate-800 disabled:opacity-40"
                    >
                      <option>Tahun</option>
                      {YEARS.map((y) => <option key={y}>{y}</option>)}
                    </select>
                  </div>

                  <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={stillWorking}
                      onChange={(e) => setStillWorking(e.target.checked)}
                      className="accent-[#0b2a6f]"
                    />
                    Masih dalam jabatan ini
                  </label>

                  <textarea
                    rows={2}
                    value={careerDesc}
                    onChange={(e) => setCareerDesc(e.target.value)}
                    placeholder="Deskripsi tanggung jawab, keahlian, dan pencapaian kamu..."
                    className="w-full p-3 rounded-lg bg-white border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0b2a6f]"
                  />

                  {careerError && (
                    <p role="alert" className="text-xs font-medium text-rose-600">
                      {careerError}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={handleSaveCareer}
                    className="px-4 py-1.5 rounded-lg bg-[#0b2a6f] hover:bg-[#082054] text-xs font-semibold text-white transition-colors cursor-pointer"
                  >
                    Simpan riwayat karir
                  </button>
                </div>
              )}

              {errors.careers && (
                <p role="alert" className="text-xs font-medium text-rose-600">
                  {errors.careers.message}
                </p>
              )}
            </div>

            {/* Pendidikan, Lisensi & Keahlian */}
            <div className="rounded-xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Pendidikan <span className="text-red-600">*</span>
                </h3>
                {educations.map((ed, i) => (
                  <div key={`${ed}-${i}`} className="flex items-center justify-between gap-2 text-xs text-slate-700 mt-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                    <span>• {ed}</span>
                    <button
                      type="button"
                      aria-label={`Hapus pendidikan ${ed}`}
                      onClick={() => {
                        markProfileDirty('educations');
                        setValue(
                          'educations',
                          educations.filter((_, idx) => idx !== i),
                          { shouldValidate: Boolean(errors.educations) }
                        );
                      }}
                      className="text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
                    >
                      <FiX size={13} />
                    </button>
                  </div>
                ))}
                {showEduForm ? (
                  <div className="mt-2 space-y-1.5">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={eduInput}
                        onChange={(e) => {
                          setEduInput(e.target.value);
                          if (e.target.value.trim()) setEduError('');
                        }}
                        placeholder="Contoh: S1 Teknik Informatika - UDINUS (2025)"
                        className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs text-slate-900"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const parsed = educationInputSchema.safeParse(eduInput);
                          if (!parsed.success) {
                            setEduError(
                              parsed.error.issues[0]?.message ||
                                'Nama pendidikan / institusi wajib diisi.'
                            );
                            return;
                          }
                          setEduError('');
                          clearErrors('educations');
                          markProfileDirty('educations');
                          setValue('educations', [...educations, parsed.data], {
                            shouldValidate: true,
                          });
                          setEduInput('');
                          setShowEduForm(false);
                        }}
                        className="px-4 py-1.5 rounded-lg bg-[#e87d24] hover:bg-[#d56d17] text-xs font-semibold text-white cursor-pointer"
                      >
                        Simpan
                      </button>
                    </div>
                    {eduError && (
                      <p role="alert" className="text-xs font-medium text-rose-600">
                        {eduError}
                      </p>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setEduError('');
                      setShowEduForm(true);
                    }}
                    className="mt-2 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-xs font-medium text-slate-700 cursor-pointer"
                  >
                    <FiPlus size={13} /> Tambah pendidikan
                  </button>
                )}
                {errors.educations && (
                  <p role="alert" className="mt-2 text-xs font-medium text-rose-600">
                    {errors.educations.message}
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-slate-200">
                <h3 className="text-sm font-bold text-slate-900">
                  Lisensi &amp; sertifikasi <span className="text-slate-400 font-normal">(Opsional)</span>
                </h3>
                {certificates.map((cert, i) => (
                  <div key={`${cert}-${i}`} className="flex items-center justify-between gap-2 text-xs text-slate-700 mt-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                    <span>• {cert}</span>
                    <button
                      type="button"
                      aria-label={`Hapus sertifikasi ${cert}`}
                      onClick={() => {
                        markProfileDirty('certificates');
                        setValue(
                          'certificates',
                          certificates.filter((_, idx) => idx !== i)
                        );
                      }}
                      className="text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
                    >
                      <FiX size={13} />
                    </button>
                  </div>
                ))}
                {showCertForm ? (
                  <div className="mt-2 space-y-1.5">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={certInput}
                        onChange={(e) => {
                          setCertInput(e.target.value);
                          if (e.target.value.trim()) setCertError('');
                        }}
                        placeholder="Contoh: Sertifikat Barista / Food Safety"
                        className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs text-slate-900"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const parsed = certificateInputSchema.safeParse(certInput);
                          if (!parsed.success) {
                            setCertError(
                              parsed.error.issues[0]?.message ||
                                'Nama lisensi atau sertifikasi wajib diisi.'
                            );
                            return;
                          }
                          setCertError('');
                          markProfileDirty('certificates');
                          setValue('certificates', [...certificates, parsed.data]);
                          setCertInput('');
                          setShowCertForm(false);
                        }}
                        className="px-4 py-1.5 rounded-lg bg-[#e87d24] hover:bg-[#d56d17] text-xs font-semibold text-white cursor-pointer"
                      >
                        Simpan
                      </button>
                    </div>
                    {certError && (
                      <p role="alert" className="text-xs font-medium text-rose-600">
                        {certError}
                      </p>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setCertError('');
                      setShowCertForm(true);
                    }}
                    className="mt-2 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-xs font-medium text-slate-700 cursor-pointer"
                  >
                    <FiPlus size={13} /> Tambah lisensi atau sertifikasi
                  </button>
                )}
              </div>

              <div className="pt-4 border-t border-slate-200">
                <h3 className="text-sm font-bold text-slate-900">
                  Keahlian <span className="text-red-600">*</span>
                </h3>
                <div className="mt-2 mb-3 flex items-center gap-2 text-xs text-blue-900 bg-blue-50 border border-blue-200 rounded-lg px-3.5 py-2">
                  <FiInfo size={14} className="text-blue-700 shrink-0" />
                  Tambahkan keahlian relevan yang kamu kuasai (disarankan 3–5 keahlian atau lebih).
                </div>

                {skills.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {skills.map((s) => (
                      <span
                        key={s}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-slate-100 border border-slate-200 text-slate-800"
                      >
                        {s}
                        <button
                          type="button"
                          aria-label={`Hapus keahlian ${s}`}
                          onClick={() => {
                            markProfileDirty('skills');
                            setValue(
                              'skills',
                              skills.filter((item) => item !== s),
                              { shouldValidate: Boolean(errors.skills) }
                            );
                          }}
                          className="text-slate-400 hover:text-slate-700 cursor-pointer"
                        >
                          <FiX size={12} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={skillInput}
                    onChange={(e) => {
                      setSkillInput(e.target.value);
                      if (e.target.value.trim()) setSkillError('');
                    }}
                    onKeyDown={(e) => {
                      if (!e.nativeEvent.isComposing && e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSkill();
                      }
                    }}
                    placeholder="Tambahkan keahlian (misal: Barista, Kasir, QC)..."
                    className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={handleAddSkill}
                    className="inline-flex items-center gap-1 px-4 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-xs font-medium text-slate-700 cursor-pointer"
                  >
                    <FiPlus size={13} /> Tambah keahlian
                  </button>
                </div>
                {skillError && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
                    {skillError}
                  </p>
                )}
                {errors.skills && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
                    {errors.skills.message}
                  </p>
                )}
              </div>
            </div>

            {profileSaveError && (
              <p
                role="alert"
                className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-xs text-rose-700"
              >
                {profileSaveError}
              </p>
            )}

            {step0ErrorMessages.length > 0 && (
              <div
                role="alert"
                className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-xs text-rose-700 space-y-1"
              >
                <p className="font-semibold text-rose-800">
                  Lengkapi profil wajib berikut sebelum lanjut ke tahap berikutnya:
                </p>
                <ul className="list-disc list-inside space-y-0.5">
                  {step0ErrorMessages.map((msg) => (
                    <li key={msg}>{msg}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                disabled={savingProfile}
                onClick={() => handleNextStep(0)}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#e87d24] hover:bg-[#d56d17] text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {savingProfile ? 'Menyimpan Profil…' : 'Simpan & Lanjut'} <FiArrowRight size={15} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: PILIH DOKUMEN */}
        {step === 1 && (
          <div className="space-y-6">
            {/* Ringkasan Pelamar dari Tahap Lengkapi Profil */}
            <div className="rounded-xl p-4 sm:p-5 bg-white border border-slate-200 text-slate-900 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 text-slate-800 font-bold text-lg flex items-center justify-center shrink-0 overflow-hidden">
                  {profilePhoto ? (
                    <img src={profilePhoto} alt="Foto profil" className="w-full h-full object-cover" />
                  ) : (
                    (applicantName.trim() || 'P').charAt(0).toUpperCase()
                  )}
                </div>
                <div className="space-y-0.5">
                  <h2
                    ref={stepHeadingRef}
                    tabIndex={-1}
                    className="text-base font-bold text-slate-900 outline-none"
                  >
                    Pilih Dokumen Lamaran
                  </h2>
                  <p className="text-xs text-slate-600">
                    {applicantName} · {applicantLocation} · {applicantPhone}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => goToStep(0)}
                className="self-start sm:self-center px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-medium text-slate-700 cursor-pointer shrink-0"
              >
                Ubah Profil
              </button>
            </div>

            {/* AI Screening Announcement (before document upload) */}
            <div
              className={`rounded-xl bg-white border p-5 sm:p-6 shadow-sm space-y-4 ${
                errors.aiScreeningAgreed ? 'border-rose-400 ring-1 ring-rose-300' : 'border-slate-200'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#071f4a]/10 text-[#071f4a] flex items-center justify-center shrink-0 mt-0.5">
                  <FiInfo size={16} />
                </div>
                <div className="space-y-2">
                  <h3 className="text-sm sm:text-base font-semibold text-slate-900">
                    Pemberitahuan Proses Screening Awal (AI)
                  </h3>
                  <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                    Untuk memberikan proses rekrutmen yang paling efektif,{' '}
                    <span className="font-semibold text-slate-900">PT Tangga Hijau Kreasi (MOI Fresh)</span>{' '}
                    menggunakan kecerdasan buatan (AI) untuk menganalisis kesesuaian informasi kandidat dengan
                    persyaratan posisi yang Anda lamar. Keputusan akhir akan selalu diambil oleh tim rekrutmen kami
                    setelah meninjau profil kandidat secara menyeluruh. Seluruh pelamar mengikuti tahap screening AI
                    ini sebagai bagian dari proses seleksi awal. Klik{' '}
                    <button
                      type="button"
                      onClick={() => setShowAiProcessModal(true)}
                      className="font-semibold text-[#0b2a6f] underline hover:text-[#e87d24] cursor-pointer"
                    >
                      di sini
                    </button>{' '}
                    untuk mempelajari prosesnya lebih lanjut. <span className="text-red-600 font-bold">*</span>
                  </p>
                </div>
              </div>

              <div className="pt-1 space-y-2">
                <label
                  className={`flex items-start gap-3 p-3.5 rounded-xl border transition-colors cursor-pointer ${aiScreeningAgreed
                    ? 'border-[#0b2a6f] bg-[#0b2a6f]/[0.04]'
                    : errors.aiScreeningAgreed
                      ? 'border-rose-400 bg-rose-50/60'
                      : 'border-slate-200 hover:border-slate-300'
                    }`}
                >
                  <input
                    type="checkbox"
                    {...register('aiScreeningAgreed')}
                    className="mt-0.5 accent-[#0b2a6f] w-4 h-4 rounded"
                  />
                  <span className="text-xs sm:text-[13px] font-medium text-slate-800">
                    Saya mengerti dan bersedia melanjutkan proses lamaran dengan screening AI.
                    <span className="text-red-600 font-bold"> *</span>
                  </span>
                </label>
                {errors.aiScreeningAgreed && (
                  <p role="alert" className="text-xs font-medium text-rose-600">
                    {errors.aiScreeningAgreed.message}
                  </p>
                )}
              </div>
            </div>

            {/* Resumé */}
            <div
              className={`rounded-xl bg-white border p-5 sm:p-6 shadow-sm space-y-3 ${
                errors.resumeFile ? 'border-rose-400 ring-1 ring-rose-300' : 'border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-base font-semibold text-slate-900">
                  Resumé <span className="text-red-600">*</span>
                </h3>
                <span className="text-[11px] font-medium text-slate-500 text-right">
                  {resumeFileName || 'Belum ada file'}
                </span>
                <input
                  ref={resumeInputRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handleResumeFileChange}
                  className="hidden"
                />
              </div>

              {/* Hanya satu mekanisme: unggah berkas CV PDF (wajib). */}
              <p className="text-[11px] text-slate-500">
                Lampirkan CV terbaru dalam format PDF. Berkas ini wajib dilampirkan — tombol Lanjut
                aktif setelah PDF berhasil dipilih.
              </p>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  {resumeFileName ? (
                    <div className="flex items-center gap-2">
                      <FiFileText size={15} className="text-[#0b2a6f] shrink-0" />
                      <span className="flex-1 min-w-0 text-xs font-medium text-slate-900 truncate">
                        {resumeFileName}
                      </span>
                      <button
                        type="button"
                        onClick={openResumePicker}
                        className="px-2.5 py-1 rounded-md bg-white border border-slate-300 text-[11px] font-semibold text-[#0b2a6f] hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
                      >
                        Ganti
                      </button>
                      <button
                        type="button"
                        onClick={handleRemoveResume}
                        title="Hapus file"
                        aria-label="Hapus file resume"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                      >
                        <FiX size={16} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <button
                        type="button"
                        onClick={openResumePicker}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-[#0b2a6f] hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
                      >
                        <FiUpload size={13} /> Pilih file PDF
                      </button>
                      <span className="text-[11px] text-slate-500">Belum ada file dipilih.</span>
                    </div>
                  )}
                </div>
              {errors.resumeFile && (
                <p role="alert" className="text-xs font-medium text-rose-600 pt-0.5">
                  {errors.resumeFile.message}
                </p>
              )}
            </div>

            {/* Surat Lamaran / Cover Letter — satu input manual (textarea) */}
            <div
              className={`rounded-xl bg-white border p-5 sm:p-6 shadow-sm space-y-3 ${
                errors.coverText ? 'border-rose-400 ring-1 ring-rose-300' : 'border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-base font-semibold text-slate-900">
                  Surat Lamaran / Cover Letter <span className="text-red-600">*</span>
                </h3>
                <span className="text-[11px] font-medium text-slate-500 text-right">
                  {coverText.trim() ? 'Ditulis langsung' : 'Belum diisi'}
                </span>
              </div>

              <p className="text-[11px] text-slate-500">
                Tulis surat lamaranmu langsung pada kolom di bawah ini (wajib {COVER_TEXT_MIN}–
                {COVER_TEXT_MAX} karakter).
              </p>

              <textarea
                rows={6}
                aria-invalid={Boolean(errors.coverText)}
                {...register('coverText')}
                placeholder="Ceritakan singkat ketertarikan dan pengalamanmu untuk bergabung di PT Tangga Hijau Kreasi..."
                className={`w-full p-3 rounded-lg bg-slate-50 border text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none ${
                  isCoverTextValid
                    ? 'border-slate-300 focus:border-[#0b2a6f]'
                    : 'border-rose-300 focus:border-rose-500'
                }`}
              />

              {/* Penghitung karakter real-time dengan indikator warna */}
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                <span className={`text-[11px] font-medium ${coverCounterClass}`}>
                  {coverTextLength} / {COVER_TEXT_MAX} karakter
                  {isCoverTextTooShort && ` — minimal ${COVER_TEXT_MIN} karakter`}
                  {isCoverTextTooLong && ` — melebihi batas maksimal ${COVER_TEXT_MAX} karakter`}
                  {isCoverTextValid && ' — surat lamaran valid'}
                </span>
                {!isCoverTextValid && (
                  <span className="text-[11px] font-medium text-rose-600">
                    {isCoverTextTooShort
                      ? `Kurang ${COVER_TEXT_MIN - coverTextLength} karakter`
                      : `Lebih ${coverTextLength - COVER_TEXT_MAX} karakter`}
                  </span>
                )}
              </div>

              {errors.coverText && (
                <p role="alert" className="text-xs font-medium text-rose-600 pt-0.5">
                  {errors.coverText.message}
                </p>
              )}
            </div>

            {step1ErrorMessages.length > 0 && (
              <div
                role="alert"
                className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-xs text-rose-700 space-y-1"
              >
                <p className="font-semibold text-rose-800">
                  Lengkapi bagian yang masih kosong sebelum lanjut ke tahap berikutnya:
                </p>
                <ul className="list-disc list-inside space-y-0.5">
                  {step1ErrorMessages.map((msg) => (
                    <li key={msg}>{msg}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="space-y-2">
              {(resumeBlocksNext || coverBlocksNext) && (
                <div className="flex flex-col items-end gap-1">
                  {resumeBlocksNext && (
                    <p role="alert" className="text-xs font-medium text-rose-600 text-right">
                      Unggah berkas Resumé (PDF) terlebih dahulu.
                    </p>
                  )}
                  {coverBlocksNext && (
                    <p role="alert" className="text-xs font-medium text-rose-600 text-right">
                      {isCoverTextTooShort
                        ? `Surat Lamaran / Cover Letter minimal ${COVER_TEXT_MIN} karakter (saat ini ${coverTextLength} karakter).`
                        : `Surat Lamaran / Cover Letter maksimal ${COVER_TEXT_MAX} karakter (saat ini ${coverTextLength} karakter).`}
                    </p>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => goToStep(0)}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-xs sm:text-sm font-medium text-slate-700 transition-colors cursor-pointer"
                >
                  <FiArrowLeft size={14} /> Kembali
                </button>
                <button
                  type="button"
                  disabled={coverBlocksNext || resumeBlocksNext}
                  onClick={() => handleNextStep(1)}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#e87d24] hover:bg-[#d56d17] text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  Lanjut <FiArrowRight size={15} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: JAWAB PERTANYAAN PERUSAHAAN MOI BRAND */}
        {step === 2 && (
          <div className="rounded-xl bg-white border border-slate-200 p-6 sm:p-7 shadow-sm space-y-5">
            <div>
              <h2
                ref={stepHeadingRef}
                tabIndex={-1}
                className="text-lg font-bold text-slate-900 outline-none"
              >
                Pertanyaan dari {job.company} ({job.name})
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Lengkapi pertanyaan seleksi awal dari brand MOI Fresh.
              </p>
            </div>

            <div>
              <label
                htmlFor={`${fieldIdPrefix}-salary`}
                className="block text-xs sm:text-sm font-semibold text-slate-800 mb-2"
              >
                Berapa gaji bulanan yang kamu inginkan? <span className="text-red-600">*</span>
              </label>
              <select
                id={`${fieldIdPrefix}-salary`}
                aria-invalid={Boolean(errors.expectedSalary)}
                {...register('expectedSalary')}
                className={`w-full px-3.5 py-2.5 rounded-lg bg-white border text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#0b2a6f] ${
                  errors.expectedSalary ? 'border-rose-400' : 'border-slate-300'
                }`}
              >
                <option value="">-- Pilih gaji bulanan yang diinginkan --</option>
                {SALARY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              {errors.expectedSalary && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
                  {errors.expectedSalary.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor={`${fieldIdPrefix}-qualification`}
                className="block text-xs sm:text-sm font-semibold text-slate-800 mb-2"
              >
                Kualifikasi mana yang kamu miliki? <span className="text-red-600">*</span>
              </label>
              <select
                id={`${fieldIdPrefix}-qualification`}
                aria-invalid={Boolean(errors.qualification)}
                {...register('qualification')}
                className={`w-full px-3.5 py-2.5 rounded-lg bg-white border text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#0b2a6f] ${
                  errors.qualification ? 'border-rose-400' : 'border-slate-300'
                }`}
              >
                <option value="">-- Pilih kualifikasi pendidikan --</option>
                {QUALIFICATION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              {errors.qualification && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
                  {errors.qualification.message}
                </p>
              )}
            </div>

            <div>
              <p className="block text-xs sm:text-sm font-semibold text-slate-800 mb-2.5">
                Apakah kamu bersedia bepergian atau bekerja shift untuk pekerjaan ini saat dibutuhkan?{' '}
                <span className="text-red-600">*</span>
              </p>
              <div className="space-y-2">
                {[
                  'Ya, bersedia di semua outlet MOI Fresh',
                  'Ya, perjalanan domestik',
                  'Tidak',
                ].map((opt) => (
                  <label key={opt} className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={willingness.includes(opt)}
                      onChange={() => toggleWillingness(opt)}
                      className="accent-[#0b2a6f] w-4 h-4 rounded"
                    />
                    {opt}
                  </label>
                ))}
              </div>
              {errors.willingness && (
                <p role="alert" className="mt-2 text-xs font-medium text-rose-600">
                  {errors.willingness.message}
                </p>
              )}
            </div>

            <div className="pt-3 flex items-center justify-between">
              <button
                type="button"
                onClick={() => goToStep(1)}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-xs sm:text-sm font-medium text-slate-700 transition-colors cursor-pointer"
              >
                <FiArrowLeft size={14} /> Kembali
              </button>
              <button
                type="button"
                onClick={() => handleNextStep(2)}
                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-lg bg-[#e87d24] hover:bg-[#d56d17] text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer"
              >
                Lanjut <FiArrowRight size={15} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: REVIEW DAN KIRIM */}
        {step === 3 && (
          <div className="space-y-5">
            <div className="rounded-xl bg-white border border-slate-200 p-6 sm:p-7 shadow-sm space-y-5">
              <div>
                <h2
                  ref={stepHeadingRef}
                  tabIndex={-1}
                  className="text-xl font-bold text-slate-900 outline-none"
                >
                  Review dan Kirim Lamaran
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Periksa kembali seluruh data lamaran kamu sebelum dikirim ke HRD {job.company}.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  {profilePhoto ? (
                    <img src={profilePhoto} alt="Foto" className="w-12 h-12 rounded-full object-cover" />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-[#071f4a] text-white font-bold flex items-center justify-center">
                      {(applicantName.trim() || 'P').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{applicantName}</p>
                    <p className="text-xs text-slate-600">{applicantEmail} · {applicantPhone}</p>
                    <p className="text-[11px] text-slate-500">{applicantLocation}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => goToStep(0)}
                  className="px-3 py-1 rounded-lg bg-white border border-slate-300 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Ubah
                </button>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-4">
                <div className="space-y-1 text-xs">
                  <p className="font-semibold text-slate-900">Profil &amp; Keahlian</p>
                  <p className="text-slate-700">
                    Pengalaman:{' '}
                    {freshGrad
                      ? 'Baru masuk dunia kerja (Fresh Graduate)'
                      : careers.length > 0
                        ? `${careers.length} riwayat karir`
                        : 'Belum ditambahkan'}
                  </p>
                  <p className="text-slate-700">
                    Pendidikan: {educations.length > 0 ? educations.join(', ') : 'Belum ditambahkan'}
                  </p>
                  <p className="text-slate-700">
                    Sertifikasi: {certificates.length > 0 ? certificates.join(', ') : '-'}
                  </p>
                  <p className="text-slate-700">
                    Keahlian: {skills.length > 0 ? skills.join(', ') : '-'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => goToStep(0)}
                  className="px-3 py-1 rounded-lg bg-white border border-slate-300 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
                >
                  Ubah
                </button>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-4">
                <div className="space-y-1 text-xs">
                  <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                    <FiFileText size={14} className="text-[#0b2a6f]" /> Dokumen Lamaran &amp; Screening
                  </p>
                  <p className="text-slate-700">
                    Metode Screening Awal:{' '}
                    <span className="font-medium text-slate-900">Bersedia mengikuti screening AI</span>
                  </p>
                  <p className="text-slate-700">
                    Resumé: {resumeFile instanceof File ? resumeFileName || resumeFile.name : 'Belum ada file dipilih'}
                  </p>
                  <p className="text-slate-700">
                    Surat Lamaran / Cover Letter:{' '}
                    {coverText.trim() ? 'Ditulis langsung' : 'Belum diisi'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => goToStep(1)}
                  className="px-3 py-1 rounded-lg bg-white border border-slate-300 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
                >
                  Ubah
                </button>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-4">
                <div className="space-y-1 text-xs">
                  <p className="font-semibold text-slate-900">Jawaban Pertanyaan {job.name}</p>
                  <p className="text-slate-700">Ekspektasi Gaji: {expectedSalary}</p>
                  <p className="text-slate-700">Kualifikasi: {qualification}</p>
                  <p className="text-slate-700">
                    Ketersediaan: {willingness.length ? willingness.join(', ') : '-'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className="px-3 py-1 rounded-lg bg-white border border-slate-300 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
                >
                  Ubah
                </button>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  {...register('agreed')}
                  className="mt-0.5 accent-[#0b2a6f] w-4 h-4"
                />
                <span>
                  Saya menyatakan seluruh data dan dokumen lamaran yang dikirimkan adalah benar dan bersedia diproses oleh tim rekrutmen {job.company}.
                </span>
              </label>
              {errors.agreed && (
                <p role="alert" className="text-xs font-medium text-rose-600">
                  {errors.agreed.message}
                </p>
              )}
            </div>

            {submitError && (
              <p
                role="alert"
                className="px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-xs sm:text-[13px] text-rose-700"
              >
                {submitError}
              </p>
            )}
            {isAlreadyApplied && !submitError && (
              <p className="px-4 py-3 rounded-xl bg-[#6fb34c]/10 border border-[#6fb34c]/30 text-xs sm:text-[13px] text-[#4b7a31]">
                Kamu sudah melamar lowongan ini. Lihat status lamaran di panel &ldquo;Info HRD&rdquo; pada portal lowongan.
              </p>
            )}

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => goToStep(2)}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-xs sm:text-sm font-medium text-slate-700 cursor-pointer"
              >
                <FiArrowLeft size={14} /> Kembali
              </button>
              <button
                type="button"
                disabled={!agreed || submitting || isAlreadyApplied}
                onClick={handleSubmit}
                className="px-7 py-2.5 rounded-lg bg-[#e87d24] hover:bg-[#d56d17] text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                {isAlreadyApplied
                  ? 'Sudah Dilamar'
                  : submitting
                    ? 'Mengirim Lamaran…'
                    : 'Kirim Lamaran Sekarang'}
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Modal Penjelasan Proses Screening AI */}
      {showAiProcessModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setShowAiProcessModal(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 space-y-4 text-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#071f4a]/10 text-[#071f4a] flex items-center justify-center shrink-0">
                  <FiInfo size={18} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Proses Screening AI MOI Fresh
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    PT Tangga Hijau Kreasi (MOI Fresh)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAiProcessModal(false)}
                aria-label="Tutup"
                className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <FiX size={18} />
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-[13px] text-slate-700 leading-relaxed">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <p className="font-semibold text-slate-900">1. Analisis Kecocokan Awal oleh AI</p>
                <p>
                  Sistem AI membantu membaca ringkasan CV, pengalaman, dan keahlian Anda untuk mencocokkannya dengan
                  kebutuhan posisi yang dilamar agar proses seleksi lebih cepat dan terstruktur.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <p className="font-semibold text-slate-900">2. Keputusan Akhir oleh Tim HR</p>
                <p>
                  AI tidak pernah mengambil keputusan penerimaan secara otomatis. Seluruh keputusan seleksi dan
                  wawancara tetap dilakukan langsung oleh tim HR PT Tangga Hijau Kreasi.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <p className="font-semibold text-slate-900">3. Kerahasiaan Data</p>
                <p>
                  Data lamaran Anda diproses secara aman dan hanya digunakan untuk keperluan rekrutmen PT Tangga Hijau
                  Kreasi (MOI Fresh).
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setShowAiProcessModal(false)}
                className="px-5 py-2 rounded-lg bg-[#071f4a] hover:bg-[#0b2a6f] text-xs font-semibold text-white cursor-pointer"
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default JobApplyPage;
