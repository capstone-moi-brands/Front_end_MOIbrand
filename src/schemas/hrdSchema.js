import { z } from "zod";

export const createHrAccountSchema = z
  .object({
    name: z.string().trim().min(1, "Nama lengkap admin HR wajib diisi."),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .min(1, "Masukkan alamat email HR yang valid.")
      .pipe(z.email("Masukkan alamat email HR yang valid.")),
    password: z.string().min(6, "Password minimal terdiri dari 6 karakter."),
    confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Konfirmasi password belum cocok.",
    path: ["confirmPassword"],
  });

export const broadcastSchema = z.object({
  message: z.string().trim().min(1, "Tulis pengumuman terlebih dahulu."),
});

export const applicantNoteSchema = z.object({
  note: z.string().trim().min(1, "Tulis pesan atau catatan terlebih dahulu."),
});

export const vacancySchema = z.object({
  roleTitle: z.string().trim().min(1, "Nama posisi wajib diisi."),
  brandName: z.string().trim().min(1, "Pilih Brand / Unit terlebih dahulu."),
  department: z
    .string()
    .trim()
    .min(1, "Pilih Divisi / Departemen terlebih dahulu."),
  workType: z.string().trim().default(""),
  address: z.string().trim().default(""),
  priority: z.string().default(""),
  totalSlot: z.coerce
    .number({ error: "Kuota dibuka minimal 1 posisi." })
    .int("Kuota harus berupa bilangan bulat.")
    .min(1, "Kuota dibuka minimal 1 posisi.")
    .max(99, "Kuota maksimal 99 posisi."),
  filledSlot: z.coerce
    .number({ error: "Jumlah slot terisi harus berupa angka." })
    .int("Jumlah slot terisi harus berupa bilangan bulat.")
    .min(0, "Slot terisi tidak boleh negatif.")
    .default(0),
  openDateISO: z.string().default(""),
  deadlineISO: z.string().default(""),
  autoCloseByDeadline: z.boolean().default(true),
  isOpen: z.boolean().default(true),
  descriptionText: z.string().refine(
    (val) =>
      val
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean).length > 0,
    { message: "Deskripsi tugas wajib diisi (minimal 1 poin)." },
  ),
  specText: z.string().refine(
    (val) =>
      val
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean).length > 0,
    { message: "Kualifikasi wajib diisi (minimal 1 poin)." },
  ),
});

