import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { FiSave, FiX } from 'react-icons/fi';
import {
  BRAND_OPTIONS,
  DEPARTMENT_OPTIONS,
  getBrandMeta,
  syncVacancyFields,
} from '../../data/jobs';
import { extractMultilineFromSources } from '../../services/api';
import { isPlainObject, readStorageJson, removeStorageKey, writeStorageJson } from '../../utils/storage';
import { V57_EASE, getGlassCardStyle } from './hrdTheme';
import { useTheme } from '../../context/ThemeContext';
import { vacancySchema } from '../../schemas/hrdSchema';
import VacancyBasicFields from './vacancy-modal/VacancyBasicFields';
import VacancySlotScheduleFields from './vacancy-modal/VacancySlotScheduleFields';
import VacancyDetailsFields from './vacancy-modal/VacancyDetailsFields';

const DRAFT_KEY_PREFIX = 'moi_hrd_vacancy_draft_';

function HRDVacancyModal({ initialJob, onClose, onSave }) {
  const { isLight } = useTheme();
  const isEditing = Boolean(initialJob);
  const draftKey = `${DRAFT_KEY_PREFIX}${initialJob?.id ?? 'new'}`;

  const [init] = useState(() => ({
    roleTitle: initialJob?.roleTitle || '',
    brandName: initialJob?.name || '',
    department: initialJob?.department || '',
    workType: initialJob?.workType || '',
    address: initialJob?.address || '',
    priority: initialJob?.priority || '',
    totalSlot:
      initialJob?.totalSlot !== undefined && initialJob?.totalSlot !== null
        ? String(initialJob.totalSlot)
        : '',
    filledSlot:
      initialJob?.filledSlot !== undefined && initialJob?.filledSlot !== null
        ? String(initialJob.filledSlot)
        : '',
    openDateISO: initialJob?.openDateISO || '',
    deadlineISO: initialJob?.deadlineISO || '',
    autoCloseByDeadline: initialJob?.autoCloseByDeadline ?? true,
    isOpen: initialJob?.isOpen ?? true,
    descriptionText: extractMultilineFromSources(initialJob, ['jobDescription', 'description', 'responsibilities']),
    specText: extractMultilineFromSources(initialJob, ['specifications', 'requirements', 'requirement']),
    ...readStorageJson(draftKey, {}, isPlainObject),
  }));

  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(vacancySchema),
    defaultValues: init,
  });

  const watchedValues = useWatch({ control });
  const brandName = watchedValues?.brandName || '';
  const department = watchedValues?.department || '';
  const totalSlot = watchedValues?.totalSlot;
  const filledSlot = watchedValues?.filledSlot;

  useEffect(() => {
    if (watchedValues) writeStorageJson(draftKey, watchedValues);
  }, [watchedValues, draftKey]);

  const brandOptions = useMemo(() => {
    if (brandName && !BRAND_OPTIONS.some((b) => b.name === brandName)) {
      return [{ ...getBrandMeta(brandName), name: brandName }, ...BRAND_OPTIONS];
    }
    return BRAND_OPTIONS;
  }, [brandName]);

  const departmentOptions = useMemo(() => {
    if (department && !DEPARTMENT_OPTIONS.includes(department)) {
      return [department, ...DEPARTMENT_OPTIONS];
    }
    return DEPARTMENT_OPTIONS;
  }, [department]);

  const parsedTotalSlot = Math.max(0, Number(totalSlot) || 0);
  const parsedFilledSlot = Math.min(Math.max(1, parsedTotalSlot || 1), Math.max(0, Number(filledSlot) || 0));

  const onSubmitVacancy = async (values) => {
    if (isSubmitting) return;
    clearErrors('root');

    const jobDescription = values.descriptionText.split('\n').map((l) => l.trim()).filter(Boolean);
    const specifications = values.specText.split('\n').map((l) => l.trim()).filter(Boolean);
    const safeTotal = Math.max(1, values.totalSlot);
    const safeFilled = Math.min(safeTotal, Math.max(0, Number(values.filledSlot) || 0));
    const brandMeta = getBrandMeta(values.brandName);

    const nextJob = syncVacancyFields({
      ...(initialJob || {}),
      id: initialJob?.id,
      name: values.brandName,
      roleTitle: values.roleTitle,
      logo: brandMeta.logo,
      accent: brandMeta.accent,
      borderGlow: brandMeta.borderGlow,
      company: initialJob?.company || 'PT Tangga Hijau Kreasi',
      department: values.department,
      workType: values.workType,
      address: values.address,
      priority: values.priority || 'new',
      totalSlot: safeTotal,
      filledSlot: safeFilled,
      remainingSlot: Math.max(0, safeTotal - safeFilled),
      openDateISO: values.openDateISO,
      deadlineISO: values.deadlineISO,
      autoCloseByDeadline: values.autoCloseByDeadline,
      isOpen: safeFilled >= safeTotal ? false : values.isOpen,
      postedAt: initialJob?.postedAt || 'Baru ditambahkan HRD',
      applicantNote:
        safeFilled >= safeTotal
          ? 'Kuota terpenuhi'
          : safeTotal - safeFilled === 1
            ? 'Sisa 1 slot terakhir'
            : 'Lowongan aktif',
      skills: Array.isArray(initialJob?.skills) && initialJob.skills.length > 0 ? initialJob.skills : [],
      jobDescription,
      specifications,
      questionsPreview: initialJob?.questionsPreview || [
        'Berapa gaji bulanan yang kamu inginkan?',
        'Kualifikasi pendidikan mana yang kamu miliki?',
        'Apakah kamu bersedia bekerja shift atau bepergian saat dibutuhkan?',
      ],
      companyIndustry: initialJob?.companyIndustry || 'Food & Beverage · MOI Fresh Group',
      companySize: initialJob?.companySize || '50–200 karyawan',
    });

    try {
      await onSave(nextJob, isEditing);
      removeStorageKey(draftKey);
    } catch (saveError) {
      setError('root', {
        message: saveError?.message || 'Gagal mempublikasikan lowongan ke server. Silakan coba lagi.',
      });
    }
  };

  return (
    <div
      className={`fixed inset-0 z-[70] flex items-center justify-center backdrop-blur-md p-4 overflow-y-auto ${
        isLight ? 'bg-black/35' : 'bg-black/70'
      }`}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 14, filter: 'blur(10px)' }}
        animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
        exit={{ opacity: 0, scale: 0.94, y: 10, filter: 'blur(10px)' }}
        transition={{ duration: 0.25, ease: V57_EASE }}
        style={getGlassCardStyle(isLight)}
        className="w-full max-w-2xl rounded-3xl border border-white/20 p-5 sm:p-6 text-white my-auto max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-white/10">
          <div>
            <span className="text-[10.5px] uppercase tracking-[0.2em] text-[#ef9c44] font-semibold">
              Pengaturan Posisi &amp; Kuota
            </span>
            <h3 className="font-serif-display text-xl font-semibold text-white mt-0.5">
              {isEditing ? 'Edit Detail Lowongan' : 'Tambah Lowongan Kerja Baru'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="w-8 h-8 rounded-full bg-white/[0.08] hover:bg-white/[0.16] border border-white/15 flex items-center justify-center text-white/80 cursor-pointer"
          >
            <FiX size={15} />
          </button>
        </div>

        <form noValidate onSubmit={handleSubmit(onSubmitVacancy)} autoComplete="off" className="space-y-4 pt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <VacancyBasicFields
              register={register}
              errors={errors}
              brandOptions={brandOptions}
              departmentOptions={departmentOptions}
            />
            <VacancySlotScheduleFields
              register={register}
              errors={errors}
              setValue={setValue}
              parsedTotalSlot={parsedTotalSlot}
              parsedFilledSlot={parsedFilledSlot}
            />
            <VacancyDetailsFields register={register} errors={errors} />
          </div>

          {errors.root && (
            <p role="alert" className="text-xs text-rose-300 bg-rose-500/15 border border-rose-400/30 rounded-xl px-3 py-2">
              {errors.root.message}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="btn-glass px-4 py-2 rounded-full text-xs font-medium text-white cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-orange inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-semibold text-white cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <span className="w-3.5 h-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              ) : (
                <FiSave size={13} />
              )}
              {isSubmitting ? 'Menyimpan…' : isEditing ? 'Simpan Perubahan' : 'Publikasikan Lowongan'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default HRDVacancyModal;
