import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { FiSave, FiX } from "react-icons/fi";
import {
  BRAND_OPTIONS,
  DEPARTMENT_OPTIONS,
  getBrandMeta,
  syncVacancyFields,
} from "../../data/jobs";
import { V57_EASE, getGlassCardStyle } from "./hrdTheme";
import { useTheme } from "../../context/ThemeContext";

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

  const [roleTitle, setRoleTitle] = useState(init.roleTitle);
  const [brandName, setBrandName] = useState(init.brandName);
  const [department, setDepartment] = useState(init.department);
  const [workType, setWorkType] = useState(init.workType);
  const [address, setAddress] = useState(init.address);
  const [priority, setPriority] = useState(init.priority);
  const [totalSlot, setTotalSlot] = useState(init.totalSlot);
  const [filledSlot, setFilledSlot] = useState(init.filledSlot);
  const [openDateISO, setOpenDateISO] = useState(init.openDateISO);
  const [deadlineISO, setDeadlineISO] = useState(init.deadlineISO);
  const [autoCloseByDeadline, setAutoCloseByDeadline] = useState(
    init.autoCloseByDeadline,
  );
  const [isOpen, setIsOpen] = useState(init.isOpen);
  const [descriptionText, setDescriptionText] = useState(init.descriptionText);
  const [specText, setSpecText] = useState(init.specText);

  // Simpan otomatis setiap perubahan agar tidak hilang saat modal ditutup.
  useEffect(() => {
    try {
      localStorage.setItem(
        draftKey,
        JSON.stringify({
          roleTitle,
          brandName,
          department,
          workType,
          address,
          priority,
          totalSlot,
          filledSlot,
          openDateISO,
          deadlineISO,
          autoCloseByDeadline,
          isOpen,
          descriptionText,
          specText,
        }),
      );
    } catch {
      /* storage penuh / diblokir: abaikan */
    }
  }, [
    draftKey,
    roleTitle,
    brandName,
    department,
    workType,
    address,
    priority,
    totalSlot,
    filledSlot,
    openDateISO,
    deadlineISO,
    autoCloseByDeadline,
    isOpen,
    descriptionText,
    specText,
  ]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;

    const jobDescription = descriptionText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const specifications = specText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    if (!roleTitle.trim()) {
      setError("Nama posisi wajib diisi.");
      return;
    }
    if (!brandName) {
      setError("Pilih Brand / Unit terlebih dahulu.");
      return;
    }
    if (!department.trim()) {
      setError("Pilih Divisi / Departemen terlebih dahulu.");
      return;
    }
    if (parsedTotalSlot < 1) {
      setError("Kuota dibuka minimal 1 posisi.");
      return;
    }
    if (jobDescription.length === 0) {
      setError("Deskripsi tugas wajib diisi (minimal 1 poin).");
      return;
    }
    if (specifications.length === 0) {
      setError("Kualifikasi wajib diisi (minimal 1 poin).");
      return;
    }
    setError("");

    const safeTotal = Math.max(1, parsedTotalSlot);
    const safeFilled = Math.min(
      safeTotal,
      Math.max(0, Number(filledSlot) || 0),
    );
    const brandMeta = getBrandMeta(brandName);

    const nextJob = syncVacancyFields({
      ...(initialJob || {}),
      id: initialJob?.id,
      name: brandName,
      roleTitle: roleTitle.trim(),
      logo: brandMeta.logo,
      accent: brandMeta.accent,
      borderGlow: brandMeta.borderGlow,
      company: initialJob?.company || "PT Tangga Hijau Kreasi",
      department: department.trim(),
      workType: workType.trim(),
      address: address.trim(),
      priority: priority || "new",
      totalSlot: safeTotal,
      filledSlot: safeFilled,
      remainingSlot: Math.max(0, safeTotal - safeFilled),
      openDateISO,
      deadlineISO,
      autoCloseByDeadline,
      isOpen: safeFilled >= safeTotal ? false : isOpen,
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

    setSaving(true);
    try {
      // Tambah lowongan memanggil POST /api/jobs di parent. Bila server menolak,
      // error ditampilkan di modal ini dan modal tetap terbuka.
      await onSave(nextJob, isEditing);
      localStorage.removeItem(draftKey);
    } catch (saveError) {
      setError(
        saveError?.message ||
          "Gagal mempublikasikan lowongan ke server. Silakan coba lagi.",
      );
    } finally {
      setSaving(false);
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
          onSubmit={handleSubmit}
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
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                placeholder="Contoh: Outlet Crew — Kasir & Beverage"
                className="w-full px-3.5 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs sm:text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#ef9c44]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-white/70 mb-1">
                Brand / Unit *
              </label>
              <select
                autoComplete="off"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#11150d] border border-white/15 text-xs text-white focus:outline-none focus:border-[#ef9c44]"
              >
                <option value="">-- Pilih Brand / Unit --</option>
                {brandOptions.map((b) => (
                  <option key={b.name} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-white/70 mb-1">
                Divisi / Departemen *
              </label>
              <select
                autoComplete="off"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#11150d] border border-white/15 text-xs text-white focus:outline-none focus:border-[#ef9c44]"
              >
                <option value="">-- Pilih Divisi / Departemen --</option>
                {departmentOptions.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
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
                value={totalSlot}
                onChange={(e) => {
                  const raw = e.target.value;
                  if (raw === "") {
                    setTotalSlot("");
                    return;
                  }
                  const nextTotal = Math.max(1, Math.min(99, Number(raw) || 1));
                  setTotalSlot(String(nextTotal));
                  if (parsedFilledSlot > nextTotal)
                    setFilledSlot(String(nextTotal));
                }}
                placeholder="Contoh: 3"
                className="w-full px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-[#ef9c44]"
              />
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
                value={filledSlot}
                onChange={(e) => {
                  const raw = e.target.value;
                  if (raw === "") {
                    setFilledSlot("");
                    return;
                  }
                  const maxAllowed = Math.max(1, parsedTotalSlot || 99);
                  const val = Math.max(
                    0,
                    Math.min(maxAllowed, Number(raw) || 0),
                  );
                  setFilledSlot(String(val));
                }}
                placeholder="0"
                className="w-full px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-[#ef9c44]"
              />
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
                value={openDateISO}
                onChange={(e) => setOpenDateISO(e.target.value)}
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
                value={deadlineISO}
                onChange={(e) => setDeadlineISO(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white [color-scheme:dark] focus:outline-none focus:border-[#ef9c44]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-white/70 mb-1">
                Prioritas
              </label>
              <select
                autoComplete="off"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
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
                value={workType}
                onChange={(e) => setWorkType(e.target.value)}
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
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Contoh: Jl. Gayamsari, Kec. Gayamsari, Kota Semarang, Jawa Tengah"
                className="w-full px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-[#ef9c44]"
              />
            </div>

            <div className="sm:col-span-2 flex flex-wrap items-center gap-4 pt-1">
              <label className="inline-flex items-center gap-2 text-xs text-white/85 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isOpen}
                  onChange={(e) => setIsOpen(e.target.checked)}
                  className="accent-[#6fb34c] w-4 h-4"
                />
                Tampilkan sebagai lowongan dibuka
              </label>
              <label className="inline-flex items-center gap-2 text-xs text-white/85 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoCloseByDeadline}
                  onChange={(e) => setAutoCloseByDeadline(e.target.checked)}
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
                value={descriptionText}
                onChange={(e) => setDescriptionText(e.target.value)}
                placeholder={DESCRIPTION_PLACEHOLDER}
                className="w-full px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-[#ef9c44]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-white/70 mb-1">
                Kualifikasi (1 poin per baris) *
              </label>
              <textarea
                rows={3}
                autoComplete="off"
                value={specText}
                onChange={(e) => setSpecText(e.target.value)}
                placeholder={SPECIFICATION_PLACEHOLDER}
                className="w-full px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-[#ef9c44]"
              />
            </div>
          </div>

          {error && (
            <p className="text-xs text-rose-300 bg-rose-500/15 border border-rose-400/30 rounded-xl px-3 py-2">
              {error}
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
              disabled={saving}
              className="btn-orange inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-semibold text-white cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {saving ? (
                <span className="w-3.5 h-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              ) : (
                <FiSave size={13} />
              )}
              {saving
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
