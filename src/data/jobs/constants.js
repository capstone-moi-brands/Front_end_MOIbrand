import logoSaladMoi from '../../assets/images/logo_salad_moi.png';
import logoHolaJus from '../../assets/images/logo_hola_jus.png';
import logoKopiBuah from '../../assets/images/logo_kopi_buah.png';
import logoEatfit from '../../assets/images/logo_eatfit.png';
import logoMoi from '../../assets/images/logo_moi.png';

export const VACANCIES_STORAGE_KEY = 'moi_fresh_vacancies_v2';
export const LEGACY_VACANCIES_STORAGE_KEY = 'moi_fresh_vacancies_v1';
export const APPLICATIONS_STORAGE_KEY = 'moi_fresh_applications_v1';
export const HRD_NOTIFICATIONS_STORAGE_KEY = 'moi_fresh_hrd_notifications_v1';
// Metadata tambahan per-lowongan yang TIDAK disimpan oleh tabel `Job` di backend
// (kuota, slot terisi, prioritas, jadwal, auto-tutup). Disimpan lokal agar angka
// kuota yang diisi HRD (mis. 10 atau 31 pos) tidak ter-reset menjadi 1 saat
// `GET /api/jobs` dimuat ulang. Bentuknya map: { [jobId]: { quota, filled, ... } }.
export const JOB_META_STORAGE_KEY = 'moi_job_meta_v1';

export const SYNC_CHANNEL_NAME = 'moi_fresh_recruitment_sync';
export const SYNC_EVENT_NAME = 'moi:recruitment-sync';

export const BRAND_OPTIONS = [
  {
    name: 'Salad MOI',
    logo: logoSaladMoi,
    accent: 'rgba(236, 38, 143, 0.36)',
    borderGlow: 'rgba(236, 72, 153, 0.55)',
  },
  {
    name: 'Hola Jus',
    logo: logoHolaJus,
    accent: 'rgba(46, 125, 50, 0.36)',
    borderGlow: 'rgba(232, 138, 46, 0.55)',
  },
  {
    name: 'Kopi Buah',
    logo: logoKopiBuah,
    accent: 'rgba(140, 74, 24, 0.42)',
    borderGlow: 'rgba(111, 179, 76, 0.55)',
  },
  {
    name: 'EATFIT',
    logo: logoEatfit,
    accent: 'rgba(232, 138, 46, 0.36)',
    borderGlow: 'rgba(232, 138, 46, 0.55)',
  },
  {
    name: 'MOI Brands',
    logo: logoMoi,
    accent: 'rgba(0, 174, 239, 0.34)',
    borderGlow: 'rgba(77, 96, 128, 0.55)',
  },
];

export const DEPARTMENT_OPTIONS = [
  'Outlet & Layanan (Dapur Segar)',
  'Outlet & Layanan (Beverage Bar)',
  'Outlet & Layanan (Coffee & Craft Beverage)',
  'Outlet & Layanan (Dapur Sehat)',
  'Outlet & Layanan (Manajemen Outlet)',
  'Area & Operasional',
  'Gudang & Supply Chain',
  'Produk & Kualitas',
];

export const PRIORITY_META = {
  urgent: {
    label: '🔥 Sangat Dibutuhkan',
    pillClass: 'bg-[#e87d24]/25 text-[#ffb673] border-[#e87d24]/45',
  },
  closing: {
    label: '⏳ Segera Tutup',
    pillClass: 'bg-amber-500/20 text-amber-200 border-amber-400/40',
  },
  new: {
    label: '✨ Baru Dibuka',
    pillClass: 'bg-[#6fb34c]/20 text-[#9be276] border-[#6fb34c]/35',
  },
};

const BRAND_META_MAP = new Map(BRAND_OPTIONS.map((b) => [b.name, b]));

export function getBrandMeta(brandName) {
  return BRAND_META_MAP.get(brandName) || BRAND_OPTIONS[BRAND_OPTIONS.length - 1];
}

export function isHrdEmail(email) {
  return String(email || '').trim().toLowerCase().endsWith('@hrdmoi.com');
}

// Sumber utama pengecekan akses HR: baca `role` dari respons backend
// (POST /api/auth/login & GET /api/auth/user). Fallback ke domain email
// hanya bila field `role` kosong/tidak tersedia.
export function isHrdUser(user) {
  const role = String(user?.role || '').trim().toUpperCase();
  if (['HR', 'HRD'].includes(role)) return true;
  if (!role) return isHrdEmail(user?.email);
  return false;
}

