import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FiSave, FiX } from "react-icons/fi";
import {
  BRAND_OPTIONS,
  DEPARTMENT_OPTIONS,
  getBrandMeta,
  syncVacancyFields,
} from "../../data/jobs";
import { V57_EASE, getGlassCardStyle } from "./hrdTheme";
import { useTheme } from "../../context/ThemeContext";
import { vacancySchema } from "../../schemas/hrdSchema";

const DESCRIPTION_PLACEHOLDER =
  "Contoh:\nMenjalankan standar operasional MOI Fresh secara konsisten.\nMenjaga kualitas produk dan pelayanan pelanggan.";
const SPECIFICATION_PLACEHOLDER =
  "Contoh:\nPendidikan minimal SMA/SMK sederajat.\nJujur, teliti, dan siap bekerja dalam tim.";

// Ubah nilai field lowongan (array string, string JSON array, atau string
// multi-baris dari backend) menjadi teks multi-baris apa adanya untuk textarea.
function resolveInitialText(job, keys) {
  if (!job) return "";
  for (const key of keys) {
    const value = job[key];
    if (Array.isArray(value) && value.length) return value.join("\n");
    if (typeof value === "string" && value.trim()) return value;
  }
  return "";
}

const DRAFT_KEY_PREFIX = "moi_hrd_vacancy_draft_";

function readDraft(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || {};
  } catch {
    return {};
  }
}

function HRDVacancyModal({ initialJob, onClose, onSave }) {
  const { isLight } = useTheme();
  const isEditing = Boolean(initialJob);

  const draftKey = `${DRAFT_KEY_PREFIX}${initialJob?.id ?? "new"}`;
  // Nilai awal = data lowongan, ditimpa draft dari localStorage bila ada.
  const [init] = useState(() => ({
    roleTitle: initialJob?.roleTitle || "",
    brandName: initialJob?.name || "",
    department: initialJob?.department || "",
    workType: initialJob?.workType || "",
    address: initialJob?.address || "",
    priority: initialJob?.priority || "",
    totalSlot:
      initialJob?.totalSlot !== undefined && initialJob?.totalSlot !== null
        ? String(initialJob.totalSlot)
        : "",
    filledSlot:
      initialJob?.filledSlot !== undefined && initialJob?.filledSlot !== null
        ? String(initialJob.filledSlot)
        : "",
    openDateISO: initialJob?.openDateISO || "",
    deadlineISO: initialJob?.deadlineISO || "",
    autoCloseByDeadline: initialJob?.autoCloseByDeadline ?? true,
    isOpen: initialJob?.isOpen ?? true,
    descriptionText: resolveInitialText(initialJob, [
      "jobDescription",
      "description",
      "responsibilities",
    ]),
    specText: resolveInitialText(initialJob, [
      "specifications",
      "requirements",
      "requirement",
    ]),
    ...readDraft(draftKey),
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
  const brandName = watchedValues?.brandName || "";
  const department = watchedValues?.department || "";
  const totalSlot = watchedValues?.totalSlot;
  const filledSlot = watchedValues?.filledSlot;

  // Simpan otomatis setiap perubahan agar tidak hilang saat modal ditutup.
  useEffect(() => {
    if (!watchedValues) return;
    try {
      localStorage.setItem(draftKey, JSON.stringify(watchedValues));
    } catch {
      /* storage penuh / diblokir: abaikan */
    }
  }, [watchedValues, draftKey]);

  // Sertakan brand/departemen asli yang belum ada di daftar opsi agar mode edit
  // menampilkan data lowongan apa adanya, bukan kosong / pilihan default.
  const brandOptions = useMemo(() => {
    if (brandName && !BRAND_OPTIONS.some((b) => b.name === brandName)) {
      return [
        { ...getBrandMeta(brandName), name: brandName },
        ...BRAND_OPTIONS,
      ];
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
  const parsedFilledSlot = Math.min(
    Math.max(1, parsedTotalSlot || 1),
    Math.max(0, Number(filledSlot) || 0),
  );

  const onSubmitVacancy = async (values) => {
    if (isSubmitting) return;
    clearErrors("root");

    const jobDescription = values.descriptionText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const specifications = values.specText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const safeTotal = Math.max(1, values.totalSlot);
    const safeFilled = Math.min(
      safeTotal,
      Math.max(0, Number(values.filledSlot) || 0),
    );
    const brandMeta = getBrandMeta(values.brandName);

    const nextJob = syncVacancyFields({
      ...(initialJob || {}),
      id: initialJob?.id,
      name: values.brandName,
      roleTitle: values.roleTitle,
      logo: brandMeta.logo,
      accent: brandMeta.accent,
      borderGlow: brandMeta.borderGlow,
      company: initialJob?.company || "PT Tangga Hijau Kreasi",
      department: values.department,
      workType: values.workType,
      address: values.address,
      priority: values.priority || "new",
      totalSlot: safeTotal,
      filledSlot: safeFilled,
      remainingSlot: Math.max(0, safeTotal - safeFilled),
      openDateISO: values.openDateISO,
      deadlineISO: values.deadlineISO,
      autoCloseByDeadline: values.autoCloseByDeadline,
      isOpen: safeFilled >= safeTotal ? false : values.isOpen,
      postedAt: initialJob?.postedAt || "Baru ditambahkan HRD",
      applicantNote:
        safeFilled >= safeTotal
          ? "Kuota terpenuhi"
          : safeTotal - safeFilled === 1
            ? "Sisa 1 slot terakhir"
            : "Lowongan aktif",
      skills:
        Array.isArray(initialJob?.skills) && initialJob.skills.length > 0
          ? initialJob.skills
          : [],
      jobDescription,
      specifications,
      questionsPreview: initialJob?.questionsPreview || [
        "Berapa gaji bulanan yang kamu inginkan?",
        "Kualifikasi pendidikan mana yang kamu miliki?",
        "Apakah kamu bersedia bekerja shift atau bepergian saat dibutuhkan?",
      ],
      companyIndustry:
        initialJob?.companyIndustry || "Food & Beverage · MOI Fresh Group",
      companySize: initialJob?.companySize || "50–200 karyawan",
    });

    try {
      // Tambah lowongan memanggil POST /api/jobs di parent. Bila server menolak,
      // error ditampilkan di modal ini dan modal tetap terbuka.
      await onSave(nextJob, isEditing);
      localStorage.removeItem(draftKey);
    } catch (saveError) {
      setError("root", {
        message:
          saveError?.message ||
          "Gagal mempublikasikan lowongan ke server. Silakan coba lagi.",
      });
    }
  };

  return (
    <div
      className={`fixed inset-0 z-[70] flex items-center justify-center backdrop-blur-md p-4 overflow-y-auto ${
        isLight ? "bg-black/35" : "bg-black/70"
      }`}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 14, filter: "blur(10px)" }}
        animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
        exit={{ opacity: 0, scale: 0.94, y: 10, filter: "blur(10px)" }}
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
              {isEditing
                ? "Edit Detail Lowongan"
                : "Tambah Lowongan Kerja Baru"}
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

        <form
          noValidate
          onSubmit={handleSubmit(onSubmitVacancy)}
          autoComplete="off"
          className="space-y-4 pt-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-medium text-white/70 mb-1">
                Nama Posisi / Jabatan *
              </label>
              <input
                type="text"
                autoComplete="off"
                aria-invalid={Boolean(errors.roleTitle)}
                {...register("roleTitle")}
                placeholder="Contoh: Outlet Crew — Kasir & Beverage"
                className="w-full px-3.5 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs sm:text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#ef9c44]"
              />
              {errors.roleTitle && (
                <p role="alert" className="text-[11px] text-rose-300 mt-1">
                  {errors.roleTitle.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-medium text-white/70 mb-1">
                Brand / Unit *
              </label>
              <select
                autoComplete="off"
                aria-invalid={Boolean(errors.brandName)}
                {...register("brandName")}
                className="w-full px-3 py-2 rounded-xl bg-[#11150d] border border-white/15 text-xs text-white focus:outline-none focus:border-[#ef9c44]"
              >
                <option value="">-- Pilih Brand / Unit --</option>
                {brandOptions.map((b) => (
                  <option key={b.name} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
              {errors.brandName && (
                <p role="alert" className="text-[11px] text-rose-300 mt-1">
                  {errors.brandName.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-medium text-white/70 mb-1">
                Divisi / Departemen *
              </label>
              <select
                autoComplete="off"
                aria-invalid={Boolean(errors.department)}
                {...register("department")}
                className="w-full px-3 py-2 rounded-xl bg-[#11150d] border border-white/15 text-xs text-white focus:outline-none focus:border-[#ef9c44]"
              >
                <option value="">-- Pilih Divisi / Departemen --</option>
                {departmentOptions.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              {errors.department && (
                <p role="alert" className="text-[11px] text-rose-300 mt-1">
                  {errors.department.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-medium text-white/70 mb-1">
                Kuota Dibuka (Total Posisi) *
              </label>
              <input
                type="number"
                autoComplete="off"
                min={1}
                max={99}
                aria-invalid={Boolean(errors.totalSlot)}
                {...register("totalSlot", {
                  onChange: (e) => {
                    const raw = e.target.value;
                    if (raw === "") return;
                    const nextTotal = Math.max(
                      1,
                      Math.min(99, Number(raw) || 1),
                    );
                    if (String(nextTotal) !== raw) {
                      setValue("totalSlot", String(nextTotal), {
                        shouldValidate: true,
                      });
                    }
                    if (parsedFilledSlot > nextTotal) {
                      setValue("filledSlot", String(nextTotal));
                    }
                  },
                })}
                placeholder="Contoh: 3"
                className="w-full px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-[#ef9c44]"
              />
              {errors.totalSlot && (
                <p role="alert" className="text-[11px] text-rose-300 mt-1">
                  {errors.totalSlot.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-medium text-white/70 mb-1">
                Sudah Terisi Saat Ini
              </label>
              <input
                type="number"
                autoComplete="off"
                min={0}
                max={Math.max(1, parsedTotalSlot || 99)}
                aria-invalid={Boolean(errors.filledSlot)}
                {...register("filledSlot", {
                  onChange: (e) => {
                    const raw = e.target.value;
                    if (raw === "") return;
                    const maxAllowed = Math.max(1, parsedTotalSlot || 99);
                    const val = Math.max(
                      0,
                      Math.min(maxAllowed, Number(raw) || 0),
                    );
                    if (String(val) !== raw) {
                      setValue("filledSlot", String(val), {
                        shouldValidate: true,
                      });
                    }
                  },
                })}
                placeholder="0"
                className="w-full px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-[#ef9c44]"
              />
              {errors.filledSlot && (
                <p role="alert" className="text-[11px] text-rose-300 mt-1">
                  {errors.filledSlot.message}
                </p>
              )}
              {parsedTotalSlot > 0 && (
                <p className="text-[10px] text-[#9be276] mt-1">
                  Sisa slot tersedia:{" "}
                  {Math.max(0, parsedTotalSlot - parsedFilledSlot)} dari{" "}
                  {parsedTotalSlot}
                </p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-medium text-white/70 mb-1">
                Mulai Buka Pendaftaran
              </label>
              <input
                type="date"
                autoComplete="off"
                {...register("openDateISO")}
                className="w-full px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white [color-scheme:dark] focus:outline-none focus:border-[#ef9c44]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-white/70 mb-1">
                Tanggal Tutup Lowongan
              </label>
              <input
                type="date"
                autoComplete="off"
                {...register("deadlineISO")}
                className="w-full px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white [color-scheme:dark] focus:outline-none focus:border-[#ef9c44]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-white/70 mb-1">
                Prioritas
              </label>
              <select
                autoComplete="off"
                {...register("priority")}
                className="w-full px-3 py-2 rounded-xl bg-[#11150d] border border-white/15 text-xs text-white focus:outline-none focus:border-[#ef9c44]"
              >
                <option value="">-- Pilih Prioritas --</option>
                <option value="urgent">🔥 Sangat Dibutuhkan</option>
                <option value="closing">⏳ Segera Tutup</option>
                <option value="new">✨ Baru Dibuka</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-white/70 mb-1">
                Tipe Kerja
              </label>
              <input
                type="text"
                autoComplete="off"
                {...register("workType")}
                placeholder="Contoh: Full time"
                className="w-full px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-[#ef9c44]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-medium text-white/70 mb-1">
                Lokasi Penempatan
              </label>
              <input
                type="text"
                autoComplete="off"
                {...register("address")}
                placeholder="Contoh: Jl. Gayamsari, Kec. Gayamsari, Kota Semarang, Jawa Tengah"
                className="w-full px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-[#ef9c44]"
              />
            </div>

            <div className="sm:col-span-2 flex flex-wrap items-center gap-4 pt-1">
              <label className="inline-flex items-center gap-2 text-xs text-white/85 cursor-pointer">
                <input
                  type="checkbox"
                  {...register("isOpen")}
                  className="accent-[#6fb34c] w-4 h-4"
                />
                Tampilkan sebagai lowongan dibuka
              </label>
              <label className="inline-flex items-center gap-2 text-xs text-white/85 cursor-pointer">
                <input
                  type="checkbox"
                  {...register("autoCloseByDeadline")}
                  className="accent-[#ef9c44] w-4 h-4"
                />
                Tutup otomatis jika melewati tanggal tutup
              </label>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-white/70 mb-1">
                Deskripsi Tugas (1 poin per baris) *
              </label>
              <textarea
                rows={3}
                autoComplete="off"
                aria-invalid={Boolean(errors.descriptionText)}
                {...register("descriptionText")}
                placeholder={DESCRIPTION_PLACEHOLDER}
                className="w-full px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-[#ef9c44]"
              />
              {errors.descriptionText && (
                <p role="alert" className="text-[11px] text-rose-300 mt-1">
                  {errors.descriptionText.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-medium text-white/70 mb-1">
                Kualifikasi (1 poin per baris) *
              </label>
              <textarea
                rows={3}
                autoComplete="off"
                aria-invalid={Boolean(errors.specText)}
                {...register("specText")}
                placeholder={SPECIFICATION_PLACEHOLDER}
                className="w-full px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-[#ef9c44]"
              />
              {errors.specText && (
                <p role="alert" className="text-[11px] text-rose-300 mt-1">
                  {errors.specText.message}
                </p>
              )}
            </div>
          </div>

          {errors.root && (
            <p
              role="alert"
              className="text-xs text-rose-300 bg-rose-500/15 border border-rose-400/30 rounded-xl px-3 py-2"
            >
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
              {isSubmitting
                ? "Menyimpan…"
                : isEditing
                  ? "Simpan Perubahan"
                  : "Publikasikan Lowongan"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default HRDVacancyModal;
