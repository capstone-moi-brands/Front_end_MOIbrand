import { useState } from 'react';
import { FiInfo, FiPlus, FiX } from 'react-icons/fi';
import {
  certificateInputSchema,
  educationInputSchema,
  skillInputSchema,
} from '../../schemas/jobApplySchema';

function EducationSkillsCard({
  educations,
  certificates,
  skills,
  errors,
  setValue,
  clearErrors,
  markProfileDirty,
}) {
  const [showEduForm, setShowEduForm] = useState(false);
  const [eduInput, setEduInput] = useState('');
  const [eduError, setEduError] = useState('');

  const [showCertForm, setShowCertForm] = useState(false);
  const [certInput, setCertInput] = useState('');
  const [certError, setCertError] = useState('');

  const [skillInput, setSkillInput] = useState('');
  const [skillError, setSkillError] = useState('');

  const handleSaveEducation = () => {
    const parsed = educationInputSchema.safeParse(eduInput);
    if (!parsed.success) {
      setEduError(parsed.error.issues[0]?.message || 'Nama pendidikan / institusi wajib diisi.');
      return;
    }
    setEduError('');
    clearErrors('educations');
    markProfileDirty('educations');
    setValue('educations', [...educations, parsed.data], { shouldValidate: true });
    setEduInput('');
    setShowEduForm(false);
  };

  const handleSaveCertificate = () => {
    const parsed = certificateInputSchema.safeParse(certInput);
    if (!parsed.success) {
      setCertError(parsed.error.issues[0]?.message || 'Nama lisensi atau sertifikasi wajib diisi.');
      return;
    }
    setCertError('');
    markProfileDirty('certificates');
    setValue('certificates', [...certificates, parsed.data]);
    setCertInput('');
    setShowCertForm(false);
  };

  const handleAddSkill = () => {
    const parsed = skillInputSchema.safeParse(skillInput);
    if (!parsed.success) {
      setSkillError(parsed.error.issues[0]?.message || 'Masukkan nama keahlian terlebih dahulu.');
      return;
    }
    const val = parsed.data;
    if (skills.some((s) => s.toLowerCase() === val.toLowerCase())) {
      setSkillError('Keahlian ini sudah ditambahkan.');
      return;
    }
    setSkillError('');
    clearErrors('skills');
    markProfileDirty('skills');
    setValue('skills', [...skills, val], { shouldValidate: true });
    setSkillInput('');
  };

  return (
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
                setValue('educations', educations.filter((_, idx) => idx !== i), {
                  shouldValidate: Boolean(errors.educations),
                });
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
                onClick={handleSaveEducation}
                className="px-4 py-1.5 rounded-lg bg-[#e87d24] hover:bg-[#d56d17] text-xs font-semibold text-white cursor-pointer"
              >
                Simpan
              </button>
            </div>
            {eduError && <p role="alert" className="text-xs font-medium text-rose-600">{eduError}</p>}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => { setEduError(''); setShowEduForm(true); }}
            className="mt-2 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-xs font-medium text-slate-700 cursor-pointer"
          >
            <FiPlus size={13} /> Tambah pendidikan
          </button>
        )}
        {errors.educations && <p role="alert" className="mt-2 text-xs font-medium text-rose-600">{errors.educations.message}</p>}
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
                setValue('certificates', certificates.filter((_, idx) => idx !== i));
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
                onClick={handleSaveCertificate}
                className="px-4 py-1.5 rounded-lg bg-[#e87d24] hover:bg-[#d56d17] text-xs font-semibold text-white cursor-pointer"
              >
                Simpan
              </button>
            </div>
            {certError && <p role="alert" className="text-xs font-medium text-rose-600">{certError}</p>}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => { setCertError(''); setShowCertForm(true); }}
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
                    setValue('skills', skills.filter((item) => item !== s), {
                      shouldValidate: Boolean(errors.skills),
                    });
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
        {skillError && <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">{skillError}</p>}
        {errors.skills && <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">{errors.skills.message}</p>}
      </div>
    </div>
  );
}

export default EducationSkillsCard;

