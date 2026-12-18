export const STEPS = [
  'Lengkapi Profil',
  'Pilih dokumen',
  'Jawab pertanyaan perusahaan',
  'Review dan kirim',
];

export const ALLOWED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
export const MAX_PHOTO_BYTES = 3 * 1024 * 1024;
export const EMPTY_LIST = [];

export const SALARY_OPTIONS = [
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

export const QUALIFICATION_OPTIONS = [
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

export const WILLINGNESS_OPTIONS = [
  'Ya, bersedia di semua outlet MOI Fresh',
  'Ya, perjalanan domestik',
  'Tidak',
];

export const MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export const YEARS = Array.from({ length: 20 }, (_, i) => String(2026 - i));

export function getApplyAmbientBackground(isLight) {
  return isLight
    ? 'radial-gradient(ellipse 65% 60% at 15% 88%, rgba(244, 114, 30, 0.2) 0%, transparent 62%), radial-gradient(ellipse 65% 58% at 85% 15%, rgba(77, 96, 128, 0.22) 0%, transparent 64%), linear-gradient(145deg, #F5EDE4 0%, #E9D9CA 52%, #E2CFC0 100%)'
    : 'radial-gradient(ellipse 65% 60% at 15% 88%, rgba(102, 56, 18, 0.45) 0%, transparent 62%), radial-gradient(ellipse 65% 58% at 85% 15%, rgba(34, 64, 22, 0.48) 0%, transparent 64%), linear-gradient(145deg, #091007 0%, #12100b 52%, #070604 100%)';
}
