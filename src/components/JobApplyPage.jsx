import { useState, useRef } from 'react';
import { addApplication } from '../data/jobs';
import { applicationsApi } from '../services/api';
import {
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
  FiUpload,
  FiX,
} from 'react-icons/fi';

const STEPS = [
  'Pilih dokumen',
  'Jawab pertanyaan perusahaan',
  'Perbarui Profil',
  'Review dan kirim',
];

// Batas panjang teks surat lamaran untuk opsi "Tulis surat lamaran".
const COVER_TEXT_MIN = 200;
const COVER_TEXT_MAX = 600;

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

function JobApplyPage({ job, user, alreadyApplied = false, onBackToDetail, onFinishDone }) {
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  // Terkunci bila lowongan ini sudah pernah dilamar (dari /api/applications/my atau respons 409).
  const [blockedAlreadyApplied, setBlockedAlreadyApplied] = useState(Boolean(alreadyApplied));
  const isAlreadyApplied = blockedAlreadyApplied || Boolean(alreadyApplied);

  // Applicant banner data (email synced from signed-in account)
  const [editingBanner, setEditingBanner] = useState(false);
  const [applicantName, setApplicantName] = useState(user?.name || 'Pelamar MOI Fresh');
  const [applicantLocation, setApplicantLocation] = useState('Semarang, Jawa Tengah');
  const [applicantPhone, setApplicantPhone] = useState('+62 812-3456-7890');
  const applicantEmail = user?.email || 'pelamar@gmail.com';

  // Step 1: AI Screening Consent & Pilih dokumen
  // Screening AI bersifat wajib untuk semua pelamar, sehingga pilihan dikunci ke
  // 'agree' (tanpa opsi opt-out / review manual oleh tim HR).
  const [aiScreeningChoice] = useState('agree');
  const [aiScreeningAgreed, setAiScreeningAgreed] = useState(false);
  const [showAiProcessModal, setShowAiProcessModal] = useState(false);
  const resumeInputRef = useRef(null);
  const coverInputRef = useRef(null);
  const [resumeOption, setResumeOption] = useState('upload');
  // Tanpa nama file default: CV dianggap terlampir hanya bila File PDF asli benar-benar dipilih.
  const [resumeFileName, setResumeFileName] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [coverOption, setCoverOption] = useState('write');
  const [coverFileName, setCoverFileName] = useState('');
  const [coverFile, setCoverFile] = useState(null);
  const [coverText, setCoverText] = useState('');

  // Step 2: Jawab pertanyaan perusahaan MOI brand
  const [expectedSalary, setExpectedSalary] = useState('');
  const [qualification, setQualification] = useState('');
  const [willingness, setWillingness] = useState([]);

  // Validation error states
  const [stepErrors, setStepErrors] = useState({});
  const [careerError, setCareerError] = useState('');
  const [eduError, setEduError] = useState('');
  const [certError, setCertError] = useState('');
  const [skillError, setSkillError] = useState('');

  // Step 3: Perbarui Profil
  const photoInputRef = useRef(null);
  const [profilePhoto, setProfilePhoto] = useState('');
  const [freshGrad, setFreshGrad] = useState(false);
  const [careerPos, setCareerPos] = useState('');
  const [careerCompany, setCareerCompany] = useState('');
  const [careerStartMonth, setCareerStartMonth] = useState('Bulan');
  const [careerStartYear, setCareerStartYear] = useState('Tahun');
  const [careerEndMonth, setCareerEndMonth] = useState('Bulan');
  const [careerEndYear, setCareerEndYear] = useState('Tahun');
  const [stillWorking, setStillWorking] = useState(false);
  const [careerDesc, setCareerDesc] = useState('');
  const [careers, setCareers] = useState([]);

  const [showEduForm, setShowEduForm] = useState(false);
  const [eduInput, setEduInput] = useState('');
  const [educations, setEducations] = useState([]);

  const [showCertForm, setShowCertForm] = useState(false);
  const [certInput, setCertInput] = useState('');
  const [certificates, setCertificates] = useState([]);

  const [skillInput, setSkillInput] = useState('');
  const [skills, setSkills] = useState(['Pelayanan Pelanggan', 'Kerja Tim']);

  // Step 4: Review & Submit
  const [agreed, setAgreed] = useState(true);

  // Validasi panjang surat lamaran (hanya berlaku untuk opsi "Tulis surat lamaran").
  const coverTextLength = coverText.trim().length;
  const isCoverTextTooShort = coverTextLength < COVER_TEXT_MIN;
  const isCoverTextTooLong = coverTextLength > COVER_TEXT_MAX;
  const isCoverTextValid = !isCoverTextTooShort && !isCoverTextTooLong;
  // Tombol "Lanjut" terkunci bila opsi tulis dipilih tetapi panjang teks di luar rentang.
  const coverBlocksNext = coverOption === 'write' && !isCoverTextValid;
  // Warna penghitung: merah (tidak valid), kuning (mendekati batas maksimal), hijau (valid).
  const coverCounterClass = isCoverTextValid
    ? coverTextLength >= COVER_TEXT_MAX * 0.9
      ? 'text-amber-600'
      : 'text-emerald-600'
    : 'text-rose-600';

  const toggleWillingness = (opt) => {
    setWillingness((prev) => {
      let next;
      if (opt === 'Tidak') {
        next = prev.includes('Tidak') ? [] : ['Tidak'];
      } else {
        const withoutNo = prev.filter((item) => item !== 'Tidak');
        next = withoutNo.includes(opt)
          ? withoutNo.filter((item) => item !== opt)
          : [...withoutNo, opt];
      }
      if (next.length > 0) {
        setStepErrors((e) => ({ ...e, willingness: '' }));
      }
      return next;
    });
  };

  const handleSaveCareer = () => {
    if (!careerPos.trim() || !careerCompany.trim()) {
      setCareerError('Posisi pekerjaan dan nama perusahaan wajib diisi sebelum menyimpan.');
      return;
    }
    if (careerStartMonth === 'Bulan' || careerStartYear === 'Tahun') {
      setCareerError('Pilih bulan dan tahun mulai bekerja.');
      return;
    }
    if (!stillWorking && (careerEndMonth === 'Bulan' || careerEndYear === 'Tahun')) {
      setCareerError('Pilih bulan dan tahun selesai atau centang "Masih dalam jabatan ini".');
      return;
    }
    setCareerError('');
    setStepErrors((prev) => ({ ...prev, careers: '' }));
    setCareers((prev) => [
      ...prev,
      {
        position: careerPos.trim(),
        company: careerCompany.trim(),
        period: `${careerStartMonth} ${careerStartYear} - ${stillWorking ? 'Sekarang' : `${careerEndMonth} ${careerEndYear}`
          }`,
        desc: careerDesc.trim(),
      },
    ]);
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
    const val = skillInput.trim();
    if (!val) {
      setSkillError('Masukkan nama keahlian terlebih dahulu.');
      return;
    }
    if (skills.some((s) => s.toLowerCase() === val.toLowerCase())) {
      setSkillError('Keahlian ini sudah ditambahkan.');
      return;
    }
    setSkillError('');
    setStepErrors((prev) => ({ ...prev, skills: '' }));
    setSkills((prev) => [...prev, val]);
    setSkillInput('');
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setProfilePhoto(reader.result);
    };
    reader.readAsDataURL(file);
  };

  // Resumé: dua opsi saling eksklusif. Memilih "Jangan sertakan resume" juga
  // mengosongkan file agar tidak ada status kontradiktif dengan area unggah.
  const handleResumeOptionChange = (nextOption) => {
    setResumeOption(nextOption);
    setStepErrors((prev) => ({ ...prev, resume: '' }));
    if (nextOption === 'none') {
      setResumeFileName('');
      setResumeFile(null);
      if (resumeInputRef.current) resumeInputRef.current.value = '';
    }
  };

  const openResumePicker = () => {
    setResumeOption('upload');
    resumeInputRef.current?.click();
  };

  const handleResumeFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!(file instanceof File)) return;
    const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
    if (!isPdf) {
      setStepErrors((prev) => ({ ...prev, resume: 'File Resumé harus berformat PDF (.pdf).' }));
      if (resumeInputRef.current) resumeInputRef.current.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setStepErrors((prev) => ({ ...prev, resume: 'Ukuran file Resumé maksimal 5 MB.' }));
      if (resumeInputRef.current) resumeInputRef.current.value = '';
      return;
    }
    setResumeFile(file);
    setResumeFileName(file.name);
    setResumeOption('upload');
    setStepErrors((prev) => ({ ...prev, resume: '' }));
  };

  const handleRemoveResume = () => {
    setResumeFileName('');
    setResumeFile(null);
    if (resumeInputRef.current) resumeInputRef.current.value = '';
  };

  // Surat lamaran: metode unggah / tulis / tidak disertakan.
  const openCoverPicker = () => {
    setCoverOption('upload');
    coverInputRef.current?.click();
  };

  const handleCoverFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!(file instanceof File)) return;
    const isAllowed = /\.(pdf|doc|docx)$/i.test(file.name);
    if (!isAllowed) {
      setStepErrors((prev) => ({
        ...prev,
        cover: 'File surat lamaran harus berformat .pdf, .doc, atau .docx.',
      }));
      if (coverInputRef.current) coverInputRef.current.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setStepErrors((prev) => ({ ...prev, cover: 'Ukuran file surat lamaran maksimal 5 MB.' }));
      if (coverInputRef.current) coverInputRef.current.value = '';
      return;
    }
    setCoverFile(file);
    setCoverFileName(file.name);
    setCoverOption('upload');
    setStepErrors((prev) => ({ ...prev, cover: '' }));
  };

  const handleRemoveCover = () => {
    setCoverFileName('');
    setCoverFile(null);
    if (coverInputRef.current) coverInputRef.current.value = '';
  };

  const validateStep = (targetStep) => {
    const errors = {};

    if (targetStep === 0) {
      const phoneDigits = applicantPhone.replace(/\D/g, '');
      if (!applicantName.trim() || !applicantLocation.trim() || phoneDigits.length < 8) {
        errors.applicantInfo =
          'Lengkapi nama lengkap, lokasi, dan nomor telepon yang valid (minimal 8 digit).';
      }
      if (!aiScreeningAgreed) {
        errors.aiConsent =
          'Centang persetujuan Pemberitahuan Proses Screening Awal (AI) terlebih dahulu.';
      }
      const hasExistingCv = typeof user?.cvUrl === 'string' && user.cvUrl.trim().length > 0;
      if (resumeOption === 'upload' && !(resumeFile instanceof File) && !hasExistingCv) {
        errors.resume =
          'Pilih file Resumé (PDF) terlebih dahulu, atau pilih "Jangan sertakan resume".';
      }
      if (coverOption === 'upload' && !(coverFile instanceof File)) {
        errors.cover =
          'Unggah berkas surat lamaran atau pilih opsi "Tulis surat lamaran" / "Jangan sertakan surat lamaran".';
      } else if (coverOption === 'write') {
        // Opsi "Tulis surat lamaran": wajib 200–600 karakter. Opsi lain tidak diblokir.
        if (isCoverTextTooShort) {
          errors.cover = `Surat lamaran minimal ${COVER_TEXT_MIN} karakter (saat ini ${coverTextLength} karakter).`;
        } else if (isCoverTextTooLong) {
          errors.cover = `Surat lamaran maksimal ${COVER_TEXT_MAX} karakter (saat ini ${coverTextLength} karakter).`;
        }
      }
    }

    if (targetStep === 1) {
      if (!expectedSalary) {
        errors.expectedSalary = 'Pilih ekspektasi gaji bulanan yang kamu inginkan.';
      }
      if (!qualification) {
        errors.qualification = 'Pilih kualifikasi pendidikan yang kamu miliki.';
      }
      if (willingness.length === 0) {
        errors.willingness = 'Pilih minimal satu jawaban terkait ketersediaan kerja/shift.';
      }
    }

    if (targetStep === 2) {
      if (!freshGrad && careers.length === 0) {
        errors.careers =
          'Centang "Saya baru masuk dunia kerja" atau simpan minimal 1 riwayat karir.';
      }
      if (educations.length === 0) {
        errors.educations = 'Tambahkan minimal 1 riwayat pendidikan.';
      }
      if (skills.length === 0) {
        errors.skills = 'Tambahkan minimal 1 keahlian.';
      }
    }

    if (targetStep === 3 && !agreed) {
      errors.agreed = 'Centang pernyataan kebenaran data sebelum mengirim lamaran.';
    }

    return errors;
  };

  const handleNextStep = (currentStep) => {
    const errors = validateStep(currentStep);
    if (Object.keys(errors).length > 0) {
      setStepErrors(errors);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setStepErrors({});
    setStep(currentStep + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async () => {
    if (submitting || isAlreadyApplied) return;
    for (let s = 0; s <= 3; s += 1) {
      const errors = validateStep(s);
      if (Object.keys(errors).length > 0) {
        setStepErrors(errors);
        if (s < 3) setStep(s);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }
    setSubmitting(true);
    setSubmitError('');

    const localPayload = {
      id: `app-${Date.now()}`,
      applicantName,
      applicantEmail,
      applicantPhone,
      jobId: job.id,
      jobTitle: job.roleTitle,
      brandName: job.name,
      aiScreeningChoice,
      resumeFileName: resumeOption === 'upload' && resumeFile instanceof File ? resumeFileName : 'Tidak disertakan',
      expectedSalary,
      qualification,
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
        expectedSalary,
        qualification,
        willingness,
      };
      formData.append('jobId', job.id);
      formData.append('applicantName', applicantName);
      formData.append('applicantEmail', applicantEmail);
      formData.append('applicantPhone', applicantPhone);
      formData.append('applicantLocation', applicantLocation);
      formData.append('aiScreeningChoice', aiScreeningChoice);
      // Screening AI kini wajib untuk semua pelamar, sehingga metode selalu 'ai'.
      formData.append('screeningMethod', 'ai');
      formData.append('expectedSalary', expectedSalary);
      formData.append('qualification', qualification);
      formData.append('questionnaireAnswers', JSON.stringify(questionnaireAnswers));
      formData.append('status', 'Masuk');
      if (willingness.length) formData.append('willingness', willingness.join(', '));
      // Hanya kirim surat lamaran sesuai metode yang aktif agar data tidak bertabrakan.
      if (coverOption === 'write' && coverText.trim()) formData.append('coverLetter', coverText.trim());
      // Kontrak backend: router memakai uploadCV.single('cv') sehingga file PDF wajib
      // dikirim pada field "cv" sebagai objek File asli (bukan teks nama file).
      // Semua data CV hanya dikirim saat opsi unggah aktif, agar pilihan
      // "Jangan sertakan resume" benar-benar tidak menyertakan CV/cvUrl.
      if (resumeOption === 'upload') {
        if (resumeFile instanceof File) formData.append('cv', resumeFile);
        // cvUrl hanya disertakan bila memang tersedia pada akun (alternatif validasi backend).
        const existingCvUrl = typeof user?.cvUrl === 'string' ? user.cvUrl.trim() : '';
        if (existingCvUrl) formData.append('cvUrl', existingCvUrl);
      }
      if (coverOption === 'upload' && coverFile instanceof File) formData.append('coverLetterFile', coverFile);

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
    setSubmitting(false);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="relative min-h-screen w-full bg-[#080b06] text-slate-900 flex items-center justify-center p-6">
        <div
          className="fixed inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 65% 60% at 15% 88%, rgba(102, 56, 18, 0.45) 0%, transparent 62%), radial-gradient(ellipse 65% 58% at 85% 15%, rgba(34, 64, 22, 0.48) 0%, transparent 64%), linear-gradient(145deg, #091007 0%, #12100b 52%, #070604 100%)',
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
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 65% 60% at 15% 88%, rgba(102, 56, 18, 0.45) 0%, transparent 62%), radial-gradient(ellipse 65% 58% at 85% 15%, rgba(34, 64, 22, 0.48) 0%, transparent 64%), linear-gradient(145deg, #091007 0%, #12100b 52%, #070604 100%)',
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
          <div className="text-right">
            <p className="text-xs font-semibold text-white">{job.name}</p>
            <p className="text-[11px] text-white/55">{job.company}</p>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-[780px] mx-auto px-5 sm:px-8 pt-8">
        {/* 4-Step Progress Bar on dark theme */}
        <div className="mb-8">
          <div className="grid grid-cols-4 gap-2">
            {STEPS.map((label, idx) => {
              const isDone = idx < step;
              const isCurrent = idx === step;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    if (idx < step) {
                      setStepErrors({});
                      setStep(idx);
                    }
                  }}
                  className={`flex flex-col items-center text-center ${idx <= step ? 'cursor-pointer' : 'cursor-default opacity-50'
                    }`}
                >
                  <div className="w-full flex items-center justify-center relative mb-2">
                    {idx > 0 && (
                      <div
                        className={`absolute right-1/2 left-[-50%] h-[2px] ${idx <= step ? 'bg-[#e87d24]' : 'bg-white/20'
                          }`}
                      />
                    )}
                    <div
                      className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-colors ${isDone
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
                    className={`text-[11px] sm:text-xs leading-tight ${isCurrent ? 'font-semibold text-white' : 'text-white/60'
                      }`}
                  >
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* STEP 1: PILIH DOKUMEN */}
        {step === 0 && (
          <div className="space-y-6">
            {/* Blue Applicant Banner synced with Registered Email */}
            <div
              className={`relative rounded-2xl p-5 sm:p-6 bg-[#071f4a] text-white shadow-sm overflow-hidden ${
                stepErrors.applicantInfo ? 'ring-2 ring-rose-400' : ''
              }`}
            >
              <div className="absolute -bottom-10 -right-6 w-28 h-28 rounded-full border-[14px] border-[#e6007a] pointer-events-none" />

              <button
                type="button"
                onClick={() => setEditingBanner((e) => !e)}
                title="Edit info pelamar"
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer"
              >
                <FiEdit2 size={14} />
              </button>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-[#f5d5b8] text-[#1c1a17] font-bold text-2xl flex items-center justify-center shrink-0">
                  {(applicantName.trim() || 'P').charAt(0).toUpperCase()}
                </div>

                {editingBanner ? (
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5 pr-8">
                    <input
                      type="text"
                      value={applicantName}
                      onChange={(e) => {
                        setApplicantName(e.target.value);
                        setStepErrors((prev) => ({ ...prev, applicantInfo: '' }));
                      }}
                      placeholder="Nama lengkap *"
                      className="px-3 py-1.5 rounded-lg bg-white/10 border border-white/25 text-xs text-white placeholder:text-white/50"
                    />
                    <input
                      type="text"
                      value={applicantLocation}
                      onChange={(e) => {
                        setApplicantLocation(e.target.value);
                        setStepErrors((prev) => ({ ...prev, applicantInfo: '' }));
                      }}
                      placeholder="Kota / lokasi *"
                      className="px-3 py-1.5 rounded-lg bg-white/10 border border-white/25 text-xs text-white placeholder:text-white/50"
                    />
                    <input
                      type="text"
                      value={applicantPhone}
                      onChange={(e) => {
                        setApplicantPhone(e.target.value);
                        setStepErrors((prev) => ({ ...prev, applicantInfo: '' }));
                      }}
                      placeholder="Nomor telepon *"
                      className="px-3 py-1.5 rounded-lg bg-white/10 border border-white/25 text-xs text-white placeholder:text-white/50"
                    />
                    <div className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/15 text-xs text-blue-200 flex items-center">
                      {applicantEmail}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <h2 className="text-lg font-bold text-white">{applicantName || 'Belum diisi'}</h2>
                    <p className="text-xs text-blue-100/85 flex items-center gap-1.5">
                      <FiMapPin size={12} /> {applicantLocation || 'Belum diisi'}
                    </p>
                    <p className="text-xs text-blue-100/85 flex items-center gap-1.5">
                      <FiPhone size={12} /> {applicantPhone || 'Belum diisi'}
                    </p>
                    <p className="text-xs text-white font-medium flex items-center gap-1.5">
                      <FiMail size={12} /> {applicantEmail}
                    </p>
                  </div>
                )}
              </div>

              {stepErrors.applicantInfo && (
                <p role="alert" className="mt-3 text-xs text-rose-200 bg-rose-500/25 border border-rose-300/40 rounded-lg px-3 py-1.5">
                  {stepErrors.applicantInfo}
                </p>
              )}
            </div>

            {/* AI Screening Announcement (before document upload) */}
            <div
              className={`rounded-xl bg-white border p-5 sm:p-6 shadow-sm space-y-4 ${
                stepErrors.aiConsent ? 'border-rose-400 ring-1 ring-rose-300' : 'border-slate-200'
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
                    : stepErrors.aiConsent
                      ? 'border-rose-400 bg-rose-50/60'
                      : 'border-slate-200 hover:border-slate-300'
                    }`}
                >
                  <input
                    type="checkbox"
                    checked={aiScreeningAgreed}
                    onChange={(e) => {
                      setAiScreeningAgreed(e.target.checked);
                      if (e.target.checked) {
                        setStepErrors((prev) => ({ ...prev, aiConsent: '' }));
                      }
                    }}
                    className="mt-0.5 accent-[#0b2a6f] w-4 h-4 rounded"
                  />
                  <span className="text-xs sm:text-[13px] font-medium text-slate-800">
                    Saya mengerti dan bersedia melanjutkan proses lamaran dengan screening AI.
                    <span className="text-red-600 font-bold"> *</span>
                  </span>
                </label>
                {stepErrors.aiConsent && (
                  <p role="alert" className="text-xs font-medium text-rose-600">
                    {stepErrors.aiConsent}
                  </p>
                )}
              </div>
            </div>

            {/* Resumé */}
            <div
              className={`rounded-xl bg-white border p-5 sm:p-6 shadow-sm space-y-3 ${
                stepErrors.resume ? 'border-rose-400 ring-1 ring-rose-300' : 'border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-base font-semibold text-slate-900">
                  Resumé <span className="text-red-600">*</span>
                </h3>
                <span className="text-[11px] font-medium text-slate-500 text-right">
                  {resumeOption === 'upload'
                    ? resumeFileName || 'Belum ada file'
                    : 'Tidak disertakan'}
                </span>
                <input
                  ref={resumeInputRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handleResumeFileChange}
                  className="hidden"
                />
              </div>

              {/* Opsi 1: Unggah resumé */}
              <div
                className={`rounded-xl border transition-colors ${resumeOption === 'upload'
                  ? 'border-[#0b2a6f] bg-[#0b2a6f]/[0.04]'
                  : 'border-slate-200'
                  }`}
              >
                <label className="flex items-start gap-3 p-3.5 cursor-pointer">
                  <input
                    type="radio"
                    name="resume"
                    checked={resumeOption === 'upload'}
                    onChange={() => handleResumeOptionChange('upload')}
                    className="mt-0.5 accent-[#0b2a6f]"
                  />
                  <span className="flex-1 min-w-0">
                    <span className="block text-xs sm:text-sm font-medium text-slate-900">Unggah resumé</span>
                    <span className="block text-[11px] text-slate-500 mt-0.5">
                      Lampirkan CV terbaru dalam format PDF.
                    </span>
                  </span>
                </label>

                <div
                  className={`mx-3.5 mb-3.5 p-3 rounded-lg bg-slate-50 border border-slate-200 transition-opacity ${resumeOption === 'none' ? 'opacity-50' : ''
                    }`}
                >
                  {resumeFileName ? (
                    <div className="flex items-center gap-2">
                      <FiFileText size={15} className="text-[#0b2a6f] shrink-0" />
                      <span className="flex-1 min-w-0 text-xs font-medium text-slate-900 truncate">
                        {resumeFileName}
                      </span>
                      <button
                        type="button"
                        disabled={resumeOption === 'none'}
                        onClick={openResumePicker}
                        className="px-2.5 py-1 rounded-md bg-white border border-slate-300 text-[11px] font-semibold text-[#0b2a6f] hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shrink-0"
                      >
                        Ganti
                      </button>
                      <button
                        type="button"
                        disabled={resumeOption === 'none'}
                        onClick={handleRemoveResume}
                        title="Hapus file"
                        aria-label="Hapus file resume"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0 disabled:opacity-45 disabled:cursor-not-allowed"
                      >
                        <FiX size={16} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <button
                        type="button"
                        disabled={resumeOption === 'none'}
                        onClick={openResumePicker}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-[#0b2a6f] hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shrink-0"
                      >
                        <FiUpload size={13} /> Pilih file PDF
                      </button>
                      <span className="text-[11px] text-slate-500">
                        {resumeOption === 'none'
                          ? 'Unggahan dinonaktifkan. Pilih opsi "Unggah resumé" untuk mengaktifkan kembali.'
                          : 'Belum ada file dipilih.'}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Opsi 2: Jangan sertakan resume */}
              <label
                className={`flex items-center gap-3 p-3.5 rounded-xl border transition-colors cursor-pointer ${resumeOption === 'none'
                  ? 'border-[#0b2a6f] bg-[#0b2a6f]/[0.04]'
                  : 'border-slate-200 hover:border-slate-300'
                  }`}
              >
                <input
                  type="radio"
                  name="resume"
                  checked={resumeOption === 'none'}
                  onChange={() => handleResumeOptionChange('none')}
                  className="accent-[#0b2a6f]"
                />
                <span className="text-xs sm:text-sm font-medium text-slate-700">Jangan sertakan resume</span>
              </label>

              {stepErrors.resume && (
                <p role="alert" className="text-xs font-medium text-rose-600 pt-0.5">
                  {stepErrors.resume}
                </p>
              )}
            </div>

            {/* Surat Lamaran */}
            <div
              className={`rounded-xl bg-white border p-5 sm:p-6 shadow-sm space-y-3 ${
                stepErrors.cover ? 'border-rose-400 ring-1 ring-rose-300' : 'border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-base font-semibold text-slate-900">
                  Surat lamaran <span className="text-red-600">*</span>
                </h3>
                <span className="text-[11px] font-medium text-slate-500 text-right">
                  {coverOption === 'upload'
                    ? coverFileName || 'Belum ada file'
                    : coverOption === 'write'
                      ? coverText.trim()
                        ? 'Ditulis langsung'
                        : 'Belum diisi'
                      : 'Tidak disertakan'}
                </span>
                <input
                  ref={coverInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleCoverFileChange}
                  className="hidden"
                />
              </div>

              {/* Opsi 1: Unggah surat lamaran */}
              <div
                className={`rounded-xl border transition-colors ${coverOption === 'upload'
                  ? 'border-[#0b2a6f] bg-[#0b2a6f]/[0.04]'
                  : 'border-slate-200'
                  }`}
              >
                <label className="flex items-start gap-3 p-3.5 cursor-pointer">
                    <input
                    type="radio"
                    name="cover"
                    checked={coverOption === 'upload'}
                    onChange={() => {
                      setCoverOption('upload');
                      setStepErrors((prev) => ({ ...prev, cover: '' }));
                    }}
                    className="mt-0.5 accent-[#0b2a6f]"
                  />
                  <span className="flex-1 min-w-0">
                    <span className="block text-xs sm:text-sm font-medium text-slate-900">
                      Unggah surat lamaran
                    </span>
                    <span className="block text-[11px] text-slate-500 mt-0.5">
                      Lampirkan berkas surat lamaran (.pdf, .doc, .docx).
                    </span>
                  </span>
                </label>

                {coverOption === 'upload' && (
                  <div className="mx-3.5 mb-3.5 p-3 rounded-lg bg-slate-50 border border-slate-200">
                    {coverFileName ? (
                      <div className="flex items-center gap-2">
                        <FiFileText size={15} className="text-[#0b2a6f] shrink-0" />
                        <span className="flex-1 min-w-0 text-xs font-medium text-slate-900 truncate">
                          {coverFileName}
                        </span>
                        <button
                          type="button"
                          onClick={openCoverPicker}
                          className="px-2.5 py-1 rounded-md bg-white border border-slate-300 text-[11px] font-semibold text-[#0b2a6f] hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
                        >
                          Ganti
                        </button>
                        <button
                          type="button"
                          onClick={handleRemoveCover}
                          title="Hapus file"
                          aria-label="Hapus file surat lamaran"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                        >
                          <FiX size={16} />
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                        <button
                          type="button"
                          onClick={openCoverPicker}
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-[#0b2a6f] hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
                        >
                          <FiUpload size={13} /> Pilih file surat lamaran
                        </button>
                        <span className="text-[11px] text-slate-500">Belum ada file dipilih.</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Opsi 2: Tulis surat lamaran */}
              <div
                className={`rounded-xl border transition-colors ${coverOption === 'write'
                  ? 'border-[#0b2a6f] bg-[#0b2a6f]/[0.04]'
                  : 'border-slate-200'
                  }`}
              >
                <label className="flex items-center gap-3 p-3.5 cursor-pointer">
                  <input
                    type="radio"
                    name="cover"
                    checked={coverOption === 'write'}
                    onChange={() => {
                      setCoverOption('write');
                      setStepErrors((prev) => ({ ...prev, cover: '' }));
                    }}
                    className="accent-[#0b2a6f]"
                  />
                  <span className="text-xs sm:text-sm font-medium text-slate-900">Tulis surat lamaran</span>
                </label>
                {coverOption === 'write' && (
                  <div className="px-3.5 pb-3.5">
                    <textarea
                      rows={6}
                      value={coverText}
                      onChange={(e) => {
                        setCoverText(e.target.value);
                        const length = e.target.value.trim().length;
                        if (length >= COVER_TEXT_MIN && length <= COVER_TEXT_MAX) {
                          setStepErrors((prev) => ({ ...prev, cover: '' }));
                        }
                      }}
                      placeholder="Ceritakan singkat ketertarikan dan pengalamanmu untuk bergabung di PT Tangga Hijau Kreasi..."
                      className={`w-full p-3 rounded-lg bg-slate-50 border text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none ${
                        isCoverTextValid
                          ? 'border-slate-300 focus:border-[#0b2a6f]'
                          : 'border-rose-300 focus:border-rose-500'
                      }`}
                    />

                    {/* Penghitung karakter real-time dengan indikator warna */}
                    <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                      <span className={`text-[11px] font-medium ${coverCounterClass}`}>
                        {coverTextLength} / {COVER_TEXT_MAX} karakter
                        {isCoverTextTooShort && ` — minimal ${COVER_TEXT_MIN} karakter`}
                        {isCoverTextTooLong &&
                          ` — melebihi batas maksimal ${COVER_TEXT_MAX} karakter`}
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
                  </div>
                )}
              </div>

              {/* Opsi 3: Jangan sertakan surat lamaran */}
              <label
                className={`flex items-start gap-3 p-3.5 rounded-xl border transition-colors cursor-pointer ${coverOption === 'none'
                  ? 'border-[#0b2a6f] bg-[#0b2a6f]/[0.04]'
                  : 'border-slate-200 hover:border-slate-300'
                  }`}
              >
                <input
                  type="radio"
                  name="cover"
                  checked={coverOption === 'none'}
                  onChange={() => {
                    setCoverOption('none');
                    setStepErrors((prev) => ({ ...prev, cover: '' }));
                  }}
                  className="mt-0.5 accent-[#0b2a6f]"
                />
                <span className="flex-1 min-w-0">
                  <span className="block text-xs sm:text-sm font-medium text-slate-700">
                    Jangan sertakan surat lamaran
                  </span>
                  {coverOption === 'none' && (
                    <span className="block text-[11px] text-slate-500 mt-0.5">
                      Unggah dan tulis surat lamaran dinonaktifkan.
                    </span>
                  )}
                </span>
              </label>

              {stepErrors.cover && (
                <p role="alert" className="text-xs font-medium text-rose-600 pt-0.5">
                  {stepErrors.cover}
                </p>
              )}
            </div>

            {Object.values(stepErrors).some(Boolean) && (
              <div
                role="alert"
                className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-xs text-rose-700 space-y-1"
              >
                <p className="font-semibold text-rose-800">
                  Lengkapi bagian yang masih kosong sebelum lanjut ke tahap berikutnya:
                </p>
                <ul className="list-disc list-inside space-y-0.5">
                  {Object.values(stepErrors)
                    .filter(Boolean)
                    .map((msg) => (
                      <li key={msg}>{msg}</li>
                    ))}
                </ul>
              </div>
            )}

            <div className="flex flex-col items-end gap-2">
              {coverBlocksNext && (
                <p role="alert" className="text-xs font-medium text-rose-600 text-right">
                  {isCoverTextTooShort
                    ? `Surat lamaran minimal ${COVER_TEXT_MIN} karakter (saat ini ${coverTextLength} karakter).`
                    : `Surat lamaran maksimal ${COVER_TEXT_MAX} karakter (saat ini ${coverTextLength} karakter).`}
                </p>
              )}
              <button
                type="button"
                disabled={coverBlocksNext}
                onClick={() => handleNextStep(0)}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#e87d24] hover:bg-[#d56d17] text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                Lanjut <FiArrowRight size={15} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: JAWAB PERTANYAAN PERUSAHAAN MOI BRAND */}
        {step === 1 && (
          <div className="rounded-xl bg-white border border-slate-200 p-6 sm:p-7 shadow-sm space-y-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Pertanyaan dari {job.company} ({job.name})
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Lengkapi pertanyaan seleksi awal dari brand MOI Fresh.
              </p>
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-semibold text-slate-800 mb-2">
                Berapa gaji bulanan yang kamu inginkan? <span className="text-red-600">*</span>
              </label>
              <select
                value={expectedSalary}
                onChange={(e) => {
                  setExpectedSalary(e.target.value);
                  if (e.target.value) setStepErrors((prev) => ({ ...prev, expectedSalary: '' }));
                }}
                className={`w-full px-3.5 py-2.5 rounded-lg bg-white border text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#0b2a6f] ${
                  stepErrors.expectedSalary ? 'border-rose-400' : 'border-slate-300'
                }`}
              >
                <option value="">-- Pilih gaji bulanan yang diinginkan --</option>
                {SALARY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              {stepErrors.expectedSalary && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
                  {stepErrors.expectedSalary}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-semibold text-slate-800 mb-2">
                Kualifikasi mana yang kamu miliki? <span className="text-red-600">*</span>
              </label>
              <select
                value={qualification}
                onChange={(e) => {
                  setQualification(e.target.value);
                  if (e.target.value) setStepErrors((prev) => ({ ...prev, qualification: '' }));
                }}
                className={`w-full px-3.5 py-2.5 rounded-lg bg-white border text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#0b2a6f] ${
                  stepErrors.qualification ? 'border-rose-400' : 'border-slate-300'
                }`}
              >
                <option value="">-- Pilih kualifikasi pendidikan --</option>
                {QUALIFICATION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              {stepErrors.qualification && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
                  {stepErrors.qualification}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-semibold text-slate-800 mb-2.5">
                Apakah kamu bersedia bepergian atau bekerja shift untuk pekerjaan ini saat dibutuhkan?{' '}
                <span className="text-red-600">*</span>
              </label>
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
              {stepErrors.willingness && (
                <p role="alert" className="mt-2 text-xs font-medium text-rose-600">
                  {stepErrors.willingness}
                </p>
              )}
            </div>

            <div className="pt-3 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setStepErrors({});
                  setStep(0);
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-xs sm:text-sm font-medium text-slate-700 transition-colors cursor-pointer"
              >
                <FiArrowLeft size={14} /> Kembali
              </button>
              <button
                type="button"
                onClick={() => handleNextStep(1)}
                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-lg bg-[#e87d24] hover:bg-[#d56d17] text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer"
              >
                Lanjut <FiArrowRight size={15} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: PERBARUI PROFIL */}
        {step === 2 && (
          <div className="space-y-5">
            <div className="flex items-center gap-2 text-xs text-slate-700 bg-blue-50 border border-blue-200 rounded-xl px-4 py-3">
              <FiInfo size={15} className="text-blue-700 shrink-0" />
              Profil kamu adalah bagian dari lamaran. Pastikan profil sudah diperbarui.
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
              <h3 className="text-sm font-bold text-slate-900">Yuk pasang foto terbaikmu!</h3>
              <p className="text-xs text-slate-500 mt-1 mb-4">
                Dengan foto profil yang jelas, perusahaan akan lebih mudah mengenalimu.
              </p>
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#e87d24] hover:bg-[#d56d17] text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                <FiUpload size={13} /> Pasang foto profil
              </button>
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </div>

            {/* Riwayat Karir */}
            <div
              className={`rounded-xl bg-white border p-5 sm:p-6 shadow-sm space-y-4 ${
                stepErrors.careers ? 'border-rose-400 ring-1 ring-rose-300' : 'border-slate-200'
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
                    setFreshGrad(e.target.checked);
                    if (e.target.checked) {
                      setCareerError('');
                      setStepErrors((prev) => ({ ...prev, careers: '' }));
                    }
                  }}
                  className="accent-[#0b2a6f] w-4 h-4"
                />
                Saya baru masuk dunia kerja
              </label>

              {!freshGrad && (
                <div className="space-y-3 pt-1">
                  {careers.map((c, idx) => (
                    <div key={idx} className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                      <p className="font-semibold text-slate-900">{c.position} — {c.company}</p>
                      <p className="text-slate-500">{c.period}</p>
                    </div>
                  ))}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={careerPos}
                      onChange={(e) => setCareerPos(e.target.value)}
                      placeholder="Posisi pekerjaan"
                      className="px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0b2a6f]"
                    />
                    <input
                      type="text"
                      value={careerCompany}
                      onChange={(e) => setCareerCompany(e.target.value)}
                      placeholder="Nama perusahaan"
                      className="px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0b2a6f]"
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <select
                      value={careerStartMonth}
                      onChange={(e) => setCareerStartMonth(e.target.value)}
                      className="px-2.5 py-2 rounded-lg bg-white border border-slate-300 text-xs text-slate-800"
                    >
                      <option>Bulan</option>
                      {MONTHS.map((m) => <option key={m}>{m}</option>)}
                    </select>
                    <select
                      value={careerStartYear}
                      onChange={(e) => setCareerStartYear(e.target.value)}
                      className="px-2.5 py-2 rounded-lg bg-white border border-slate-300 text-xs text-slate-800"
                    >
                      <option>Tahun</option>
                      {YEARS.map((y) => <option key={y}>{y}</option>)}
                    </select>
                    <select
                      value={careerEndMonth}
                      disabled={stillWorking}
                      onChange={(e) => setCareerEndMonth(e.target.value)}
                      className="px-2.5 py-2 rounded-lg bg-white border border-slate-300 text-xs text-slate-800 disabled:opacity-40"
                    >
                      <option>Bulan</option>
                      {MONTHS.map((m) => <option key={m}>{m}</option>)}
                    </select>
                    <select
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
                    Simpan
                  </button>
                </div>
              )}

              {stepErrors.careers && (
                <p role="alert" className="text-xs font-medium text-rose-600">
                  {stepErrors.careers}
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
                  <p key={i} className="text-xs text-slate-700 mt-1">• {ed}</p>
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
                          if (!eduInput.trim()) {
                            setEduError('Nama pendidikan / institusi wajib diisi.');
                            return;
                          }
                          setEduError('');
                          setStepErrors((prev) => ({ ...prev, educations: '' }));
                          setEducations((p) => [...p, eduInput.trim()]);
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
                {stepErrors.educations && (
                  <p role="alert" className="mt-2 text-xs font-medium text-rose-600">
                    {stepErrors.educations}
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-slate-200">
                <h3 className="text-sm font-bold text-slate-900">Lisensi &amp; sertifikasi</h3>
                {certificates.map((cert, i) => (
                  <p key={i} className="text-xs text-slate-700 mt-1">• {cert}</p>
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
                          if (!certInput.trim()) {
                            setCertError('Nama lisensi atau sertifikasi wajib diisi.');
                            return;
                          }
                          setCertError('');
                          setCertificates((p) => [...p, certInput.trim()]);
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
                  Sangat disarankan menambahkan 5 keahlian atau lebih
                </div>

                <div className="flex flex-wrap gap-2 mb-3">
                  {skills.map((s) => (
                    <span
                      key={s}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-slate-100 border border-slate-200 text-slate-800"
                    >
                      {s}
                      <button
                        type="button"
                        onClick={() => setSkills((prev) => prev.filter((item) => item !== s))}
                        className="text-slate-400 hover:text-slate-700 cursor-pointer"
                      >
                        <FiX size={12} />
                      </button>
                    </span>
                  ))}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={skillInput}
                    onChange={(e) => {
                      setSkillInput(e.target.value);
                      if (e.target.value.trim()) setSkillError('');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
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
                {stepErrors.skills && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
                    {stepErrors.skills}
                  </p>
                )}
              </div>
            </div>

            {Object.values(stepErrors).some(Boolean) && (
              <div
                role="alert"
                className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-xs text-rose-700 space-y-1"
              >
                <p className="font-semibold text-rose-800">
                  Lengkapi profil wajib berikut sebelum lanjut:
                </p>
                <ul className="list-disc list-inside space-y-0.5">
                  {Object.values(stepErrors)
                    .filter(Boolean)
                    .map((msg) => (
                      <li key={msg}>{msg}</li>
                    ))}
                </ul>
              </div>
            )}

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setStepErrors({});
                  setStep(1);
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-xs sm:text-sm font-medium text-slate-700 cursor-pointer"
              >
                <FiArrowLeft size={14} /> Kembali
              </button>
              <button
                type="button"
                onClick={() => handleNextStep(2)}
                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-lg bg-[#e87d24] hover:bg-[#d56d17] text-xs sm:text-sm font-semibold text-white cursor-pointer"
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
                <h2 className="text-xl font-bold text-slate-900">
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
                      {applicantName.charAt(0).toUpperCase()}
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
                  onClick={() => {
                    setStepErrors({});
                    setStep(0);
                  }}
                  className="px-3 py-1 rounded-lg bg-white border border-slate-300 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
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
                    Resumé: {resumeOption === 'upload' && resumeFile instanceof File ? resumeFileName || resumeFile.name : 'Tidak disertakan'}
                  </p>
                  <p className="text-slate-700">
                    Surat lamaran:{' '}
                    {coverOption === 'upload'
                      ? coverFile instanceof File
                        ? coverFileName || coverFile.name
                        : 'Belum ada file dipilih'
                      : coverOption === 'write'
                        ? coverText.trim()
                          ? 'Ditulis langsung'
                          : 'Belum diisi'
                        : 'Tidak disertakan'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(0)}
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
                  onClick={() => setStep(1)}
                  className="px-3 py-1 rounded-lg bg-white border border-slate-300 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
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
                  onClick={() => setStep(2)}
                  className="px-3 py-1 rounded-lg bg-white border border-slate-300 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
                >
                  Ubah
                </button>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => {
                    setAgreed(e.target.checked);
                    if (e.target.checked) setStepErrors((prev) => ({ ...prev, agreed: '' }));
                  }}
                  className="mt-0.5 accent-[#0b2a6f] w-4 h-4"
                />
                <span>
                  Saya menyatakan seluruh data dan dokumen lamaran yang dikirimkan adalah benar dan bersedia diproses oleh tim rekrutmen {job.company}.
                </span>
              </label>
              {stepErrors.agreed && (
                <p role="alert" className="text-xs font-medium text-rose-600">
                  {stepErrors.agreed}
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
                onClick={() => {
                  setStepErrors({});
                  setStep(2);
                }}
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
