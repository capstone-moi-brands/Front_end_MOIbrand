import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Email wajib diisi.")
    .pipe(z.email("Masukkan alamat email yang valid.")),
  password: z
    .string()
    .refine((val) => val.trim().length > 0, {
      message: "Password wajib diisi.",
    }),
});

export const signupSchema = z.object({
  name: z.string().trim().min(1, "Nama lengkap wajib diisi."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Email wajib diisi.")
    .pipe(z.email("Masukkan alamat email yang valid.")),
  password: z
    .string()
    .refine((val) => val.trim().length > 0, {
      message: "Password wajib diisi.",
    })
    .refine((val) => val.length >= 6, {
      message: "Password minimal 6 karakter.",
    }),
});

