import { z } from "zod";

export const COVER_TEXT_MIN = 200;
export const COVER_TEXT_MAX = 600;

export const careerEntrySchema = z.object({
  position: z.string().trim().min(1),
  company: z.string().trim().min(1),
  period: z.string().trim().default(""),
  desc: z.string().trim().default(""),
});

export const careerDraftSchema = z
  .object({
    position: z.string().trim(),
    company: z.string().trim(),
    startMonth: z.string(),
    startYear: z.string(),
    endMonth: z.string(),
    endYear: z.string(),
    stillWorking: z.boolean(),
    desc: z.string().trim().default(""),
  })
  .superRefine((data, ctx) => {
    if (!data.position || !data.company) {
      ctx.addIssue({
        code: "custom",
        message:
          "Posisi pekerjaan dan nama perusahaan wajib diisi sebelum menyimpan.",
      });
      return;
    }
    if (data.startMonth === "Bulan" || data.startYear === "Tahun") {
      ctx.addIssue({
        code: "custom",
        message: "Pilih bulan dan tahun mulai bekerja.",
      });
      return;
    }
    if (
      !data.stillWorking &&
      (data.endMonth === "Bulan" || data.endYear === "Tahun")
    ) {
      ctx.addIssue({
        code: "custom",
        message:
          'Pilih bulan dan tahun selesai atau centang "Masih dalam jabatan ini".',
      });
    }
  });

export const educationInputSchema = z
  .string()
  .trim()
  .min(1, "Nama pendidikan / institusi wajib diisi.");

export const certificateInputSchema = z
  .string()
  .trim()
  .min(1, "Nama lisensi atau sertifikasi wajib diisi.");

export const skillInputSchema = z
  .string()
  .trim()
  .min(1, "Masukkan nama keahlian terlebih dahulu.");

export const jobApplySchema = z
  .object({
    // Step 0: Lengkapi Profil
    applicantName: z.string().trim().min(1, "Nama lengkap wajib diisi."),
    applicantLocation: z
      .string()
      .trim()
      .min(1, "Kota / domisili wajib diisi."),
    applicantPhone: z.string().refine(
      (val) => val.replace(/\D/g, "").length >= 8,
      {
        message: "Nomor telepon wajib valid (minimal 8 digit).",
      },
    ),
    freshGrad: z.boolean(),
    careers: z.array(careerEntrySchema),
    educations: z
      .array(z.string().trim().min(1))
      .min(1, "Tambahkan minimal 1 riwayat pendidikan."),
    certificates: z.array(z.string().trim().min(1)),
    skills: z
      .array(z.string().trim().min(1))
      .min(1, "Tambahkan minimal 1 keahlian."),

    // Step 1: Dokumen & AI Consent
    aiScreeningAgreed: z.literal(true, {
      error:
        "Centang persetujuan Pemberitahuan Proses Screening Awal (AI) terlebih dahulu.",
    }),
    resumeFile: z.custom((val) => val instanceof File, {
      error:
        "Unggah berkas Resumé (PDF) terlebih dahulu — dokumen ini wajib dilampirkan.",
    }),
    coverText: z.string().superRefine((val, ctx) => {
      const len = val.trim().length;
      if (len < COVER_TEXT_MIN) {
        ctx.addIssue({
          code: "custom",
          message: `Surat Lamaran / Cover Letter minimal ${COVER_TEXT_MIN} karakter (saat ini ${len} karakter).`,
        });
      } else if (len > COVER_TEXT_MAX) {
        ctx.addIssue({
          code: "custom",
          message: `Surat Lamaran / Cover Letter maksimal ${COVER_TEXT_MAX} karakter (saat ini ${len} karakter).`,
        });
      }
    }),

    // Step 2: Pertanyaan Perusahaan
    expectedSalary: z
      .string()
      .min(1, "Pilih ekspektasi gaji bulanan yang kamu inginkan."),
    qualification: z
      .string()
      .min(1, "Pilih kualifikasi pendidikan yang kamu miliki."),
    willingness: z
      .array(z.string())
      .min(1, "Pilih minimal satu jawaban terkait ketersediaan kerja/shift."),

    // Step 3: Review & Kirim
    agreed: z.literal(true, {
      error: "Centang pernyataan kebenaran data sebelum mengirim lamaran.",
    }),
  })
  .superRefine((data, ctx) => {
    if (!data.freshGrad && data.careers.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["careers"],
        message:
          'Centang "Saya baru masuk dunia kerja" atau simpan minimal 1 riwayat karir.',
      });
    }
  });

export const JOB_APPLY_STEP_FIELDS = {
  0: [
    "applicantName",
    "applicantLocation",
    "applicantPhone",
    "careers",
    "educations",
    "skills",
  ],
  1: ["aiScreeningAgreed", "resumeFile", "coverText"],
  2: ["expectedSalary", "qualification", "willingness"],
  3: ["agreed"],
};

