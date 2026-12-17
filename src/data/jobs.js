import logoSaladMoi from '../assets/images/logo_salad_moi.png';
import logoHolaJus from '../assets/images/logo_hola_jus.png';
import logoKopiBuah from '../assets/images/logo_kopi_buah.png';
import logoEatfit from '../assets/images/logo_eatfit.png';
import logoMoi from '../assets/images/logo_moi.png';

export const VACANCIES_STORAGE_KEY = 'moi_fresh_vacancies_v2';
const LEGACY_VACANCIES_STORAGE_KEY = 'moi_fresh_vacancies_v1';
export const APPLICATIONS_STORAGE_KEY = 'moi_fresh_applications_v1';
export const HRD_NOTIFICATIONS_STORAGE_KEY = 'moi_fresh_hrd_notifications_v1';
// Metadata tambahan per-lowongan yang TIDAK disimpan oleh tabel `Job` di backend
// (kuota, slot terisi, prioritas, jadwal, auto-tutup). Disimpan lokal agar angka
// kuota yang diisi HRD (mis. 10 atau 31 pos) tidak ter-reset menjadi 1 saat
// `GET /api/jobs` dimuat ulang. Bentuknya map: { [jobId]: { quota, filled, ... } }.
export const JOB_META_STORAGE_KEY = 'moi_job_meta_v1';
const SYNC_CHANNEL_NAME = 'moi_fresh_recruitment_sync';
const SYNC_EVENT_NAME = 'moi:recruitment-sync';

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

const MONTH_SHORT_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const MONTH_PARSE_MAP = {
  jan: '01', januari: '01',
  feb: '02', februari: '02',
  mar: '03', maret: '03',
  apr: '04', april: '04',
  mei: '05', may: '05',
  jun: '06', juni: '06',
  jul: '07', juli: '07',
  agu: '08', ags: '08', agustus: '08', aug: '08',
  sep: '09', september: '09',
  okt: '10', oktober: '10', oct: '10',
  nov: '11', november: '11',
  des: '12', desember: '12', dec: '12',
};

function toLocalISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayISO() {
  return toLocalISODate(new Date());
}

export function addDaysISO(offsetDays = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return toLocalISODate(date);
}

export function formatIndoDate(isoStr) {
  if (!isoStr || !/^\d{4}-\d{2}-\d{2}$/.test(isoStr)) return '';
  const [y, m, d] = isoStr.split('-');
  const monthIdx = Number(m) - 1;
  if (monthIdx < 0 || monthIdx > 11) return isoStr;
  return `${Number(d)} ${MONTH_SHORT_ID[monthIdx]} ${y}`;
}

export function parseIndoDateToISO(str) {
  if (!str) return '';
  const trimmed = String(str).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const parts = trimmed.split(/\s+/);
  if (parts.length === 3) {
    const day = String(Number(parts[0])).padStart(2, '0');
    const month = MONTH_PARSE_MAP[parts[1].toLowerCase()];
    const year = parts[2];
    if (/^\d{2}$/.test(day) && month && /^\d{4}$/.test(year)) {
      return `${year}-${month}-${day}`;
    }
  }
  return '';
}

export function isDeadlineExpired(job, todayISO = getTodayISO()) {
  if (!job?.deadlineISO || !/^\d{4}-\d{2}-\d{2}$/.test(job.deadlineISO)) return false;
  return job.deadlineISO < todayISO;
}

export function isScheduledBeforeOpen(job, todayISO = getTodayISO()) {
  if (!job?.openDateISO || !/^\d{4}-\d{2}-\d{2}$/.test(job.openDateISO)) return false;
  return job.openDateISO > todayISO;
}

// Single source of truth: menentukan apakah lowongan benar-benar tayang di Portal Pelamar
export function isVacancyPublished(job, todayISO = getTodayISO()) {
  if (!job || !job.isOpen) return false;
  if ((job.remainingSlot ?? 0) <= 0) return false;
  if (isScheduledBeforeOpen(job, todayISO)) return false;
  if (job.autoCloseByDeadline !== false && isDeadlineExpired(job, todayISO)) return false;
  return true;
}

export function getVacancyHiddenReason(job, todayISO = getTodayISO()) {
  if (!job) return 'Data tidak tersedia';
  if ((job.remainingSlot ?? 0) <= 0) return 'Kuota penuh (0 slot tersisa)';
  if (job.autoCloseByDeadline !== false && isDeadlineExpired(job, todayISO)) {
    return 'Lewat tanggal tutup (auto-tutup)';
  }
  if (isScheduledBeforeOpen(job, todayISO)) {
    return `Jadwal buka: ${formatIndoDate(job.openDateISO)}`;
  }
  if (!job.isOpen) return 'Status disetel Ditutup';
  return '';
}

export function syncVacancyFields(rawJob) {
  const brandMeta = getBrandMeta(rawJob.name);
  const totalSlot = Math.max(1, Number(rawJob.totalSlot) || 1);

  let filledSlot;
  if (typeof rawJob.filledSlot === 'number' && !Number.isNaN(rawJob.filledSlot)) {
    filledSlot = Math.min(totalSlot, Math.max(0, rawJob.filledSlot));
  } else if (typeof rawJob.remainingSlot === 'number' && !Number.isNaN(rawJob.remainingSlot)) {
    filledSlot = Math.min(totalSlot, Math.max(0, totalSlot - rawJob.remainingSlot));
  } else {
    filledSlot = 0;
  }

  const remainingSlot = Math.max(0, totalSlot - filledSlot);
  const deadlineISO =
    typeof rawJob.deadlineISO === 'string'
      ? rawJob.deadlineISO
      : parseIndoDateToISO(rawJob.deadline);
  const openDateISO =
    typeof rawJob.openDateISO === 'string' && rawJob.openDateISO
      ? rawJob.openDateISO
      : addDaysISO(-3);
  const autoCloseByDeadline =
    typeof rawJob.autoCloseByDeadline === 'boolean' ? rawJob.autoCloseByDeadline : true;

  const formattedDeadline = deadlineISO
    ? formatIndoDate(deadlineISO)
    : rawJob.deadline || 'Ditutup';

  const expired = isDeadlineExpired({ deadlineISO });
  let isOpen = Boolean(rawJob.isOpen);

  if (remainingSlot === 0) {
    isOpen = false;
  }
  if (autoCloseByDeadline && expired) {
    isOpen = false;
  }

  return {
    ...rawJob,
    logo: rawJob.logo || brandMeta.logo,
    accent: rawJob.accent || brandMeta.accent,
    borderGlow: rawJob.borderGlow || brandMeta.borderGlow,
    totalSlot,
    filledSlot,
    remainingSlot,
    openDateISO,
    deadlineISO,
    deadline: isOpen ? formattedDeadline : deadlineISO ? formattedDeadline : 'Ditutup',
    autoCloseByDeadline,
    isOpen,
  };
}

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

function buildDefaultVacancies() {
  const openBase = addDaysISO(-3);
  const items = [
    {
      id: 'salad-moi-crew',
      name: 'Salad MOI',
      roleTitle: 'Outlet Crew — Produksi & QC',
      logo: logoSaladMoi,
      company: 'PT Tangga Hijau Kreasi',
      department: 'Outlet & Layanan (Dapur Segar)',
      isOpen: true,
      priority: 'urgent',
      totalSlot: 5,
      filledSlot: 2,
      remainingSlot: 3,
      openDateISO: openBase,
      deadlineISO: addDaysISO(10),
      workType: 'Full time',
      address: 'Jl. Gayamsari, Kec. Gayamsari, Kota Semarang, Jawa Tengah',
      postedAt: 'Diposting 1 hari yang lalu',
      applicantNote: 'Pelamar aktif',
      accent: 'rgba(236, 38, 143, 0.36)',
      borderGlow: 'rgba(236, 72, 153, 0.55)',
      skills: ['Food Hygiene', 'Persiapan Buah Segar', 'Quality Control', 'Kerja Tim'],
      jobDescription: [
        'Menyiapkan, mencuci, memotong, dan menakar buah segar sesuai standar kebersihan MOI Fresh.',
        'Meracik saus rumahan Salad MOI dan melakukan plating kemasan secara rapi dan higienis.',
        'Memastikan kualitas bahan baku harian, rotasi stok (FIFO), dan kebersihan area kerja.',
        'Melayani pesanan pelanggan dengan ramah, cepat, dan akurat.',
      ],
      specifications: [
        'Pendidikan minimal SMA/SMK sederajat (Fresh graduate dipersilakan melamar).',
        'Memiliki ketelitian tinggi, menjaga kebersihan diri & area makanan.',
        'Bersedia bekerja secara shift di area Gayamsari, Semarang.',
      ],
      questionsPreview: [
        'Berapa gaji bulanan yang kamu inginkan?',
        'Kualifikasi pendidikan mana yang kamu miliki?',
        'Apakah kamu bersedia bekerja shift atau bepergian saat dibutuhkan?',
      ],
      companyIndustry: 'Food & Beverage · MOI Fresh Group',
      companySize: '50–200 karyawan',
    },
    {
      id: 'hola-jus-crew',
      name: 'Hola Jus',
      roleTitle: 'Outlet Crew — Juice Barista',
      logo: logoHolaJus,
      company: 'PT Tangga Hijau Kreasi',
      department: 'Outlet & Layanan (Beverage Bar)',
      isOpen: true,
      priority: 'closing',
      totalSlot: 4,
      filledSlot: 3,
      remainingSlot: 1,
      openDateISO: openBase,
      deadlineISO: addDaysISO(2),
      workType: 'Full time',
      address: 'Jl. Gayamsari, Kec. Gayamsari, Kota Semarang, Jawa Tengah',
      postedAt: 'Diposting 2 hari yang lalu',
      applicantNote: 'Kuota hampir penuh',
      accent: 'rgba(46, 125, 50, 0.36)',
      borderGlow: 'rgba(232, 138, 46, 0.55)',
      skills: ['Cold-Pressed Juice', 'Pelayanan Pelanggan', 'Kebersihan Bar', 'POS Kasir'],
      jobDescription: [
        'Membuat jus buah naga dan smoothies dingin sesuai resep standar Hola Jus MOI Fresh.',
        'Mengoperasikan mesin juicer, blender, serta mesin kasir outlet secara teliti.',
        'Menjaga kesegaran buah, kebersihan peralatan bar, dan tampilan display outlet.',
        'Memberikan rekomendasi menu terbaik kepada pelanggan dengan sikap ramah.',
      ],
      specifications: [
        'Pendidikan minimal SMA/SMK sederajat; pengalaman di F&B menjadi nilai tambah.',
        'Komunikatif, cekatan, dan menyukai produk minuman sehat.',
        'Bersedia bekerja full time di Jl. Gayamsari, Kota Semarang.',
      ],
      questionsPreview: [
        'Berapa gaji bulanan yang kamu inginkan?',
        'Kualifikasi pendidikan mana yang kamu miliki?',
        'Apakah kamu bersedia bekerja shift atau bepergian saat dibutuhkan?',
      ],
      companyIndustry: 'Food & Beverage · MOI Fresh Group',
      companySize: '50–200 karyawan',
    },
    {
      id: 'kopi-buah-crew',
      name: 'Kopi Buah',
      roleTitle: 'Outlet Crew — Barista Kopi Buah',
      logo: logoKopiBuah,
      company: 'PT Tangga Hijau Kreasi',
      department: 'Outlet & Layanan (Coffee & Craft Beverage)',
      isOpen: true,
      priority: 'new',
      totalSlot: 4,
      filledSlot: 0,
      remainingSlot: 4,
      openDateISO: getTodayISO(),
      deadlineISO: addDaysISO(17),
      workType: 'Full time',
      address: 'Jl. Gayamsari, Kec. Gayamsari, Kota Semarang, Jawa Tengah',
      postedAt: 'Baru diposting hari ini',
      applicantNote: 'Pelamar sangat banyak',
      accent: 'rgba(140, 74, 24, 0.42)',
      borderGlow: 'rgba(111, 179, 76, 0.55)',
      skills: ['Espresso Extraction', 'Signature Fruit Coffee', 'Hospitality', 'Inventory Bar'],
      jobDescription: [
        'Meracik minuman kopi buah khas MOI Fresh dengan takaran espresso dan sari buah yang seimbang.',
        'Mengkalibrasi grinder serta merawat mesin kopi dan peralatan bar setiap hari.',
        'Mengelola transaksi kasir dan memastikan kecepatan penyajian sesuai target outlet.',
        'Menjaga kenyamanan area bar agar pelanggan mendapatkan pengalaman terbaik.',
      ],
      specifications: [
        'Pendidikan minimal SMA/SMK; memiliki ketertarikan atau pengalaman sebagai barista.',
        'Teliti terhadap takaran resep, ramah, dan mampu bekerja di bawah tekanan jam ramai.',
        'Bersedia ditempatkan di Jl. Gayamsari, Semarang secara full time.',
      ],
      questionsPreview: [
        'Berapa gaji bulanan yang kamu inginkan?',
        'Kualifikasi pendidikan mana yang kamu miliki?',
        'Apakah kamu bersedia bekerja shift atau bepergian saat dibutuhkan?',
      ],
      companyIndustry: 'Food & Beverage · MOI Fresh Group',
      companySize: '50–200 karyawan',
    },
    {
      id: 'eatfit-crew',
      name: 'EATFIT',
      roleTitle: 'Outlet Crew — Kitchen & Kalori',
      logo: logoEatfit,
      company: 'PT Tangga Hijau Kreasi',
      department: 'Outlet & Layanan (Dapur Sehat)',
      isOpen: true,
      priority: 'urgent',
      totalSlot: 5,
      filledSlot: 3,
      remainingSlot: 2,
      openDateISO: openBase,
      deadlineISO: addDaysISO(12),
      workType: 'Full time',
      address: 'Jl. Gayamsari, Kec. Gayamsari, Kota Semarang, Jawa Tengah',
      postedAt: 'Diposting 1 hari yang lalu',
      applicantNote: 'Pelamar aktif',
      accent: 'rgba(232, 138, 46, 0.36)',
      borderGlow: 'rgba(232, 138, 46, 0.55)',
      skills: ['Food Preparation', 'Portion & Calorie Control', 'Kitchen Hygiene', 'Teamwork'],
      jobDescription: [
        'Mempersiapkan dan memasak menu makanan hangat harian EATFIT dengan porsi terukur.',
        'Memastikan takaran gramasi protein, karbohidrat, dan kalori sesuai panduan nutrisi.',
        'Menjaga kebersihan peralatan dapur, suhu penyimpanan bahan, dan kemasan siap kirim.',
        'Berkoordinasi dengan tim kasir untuk kelancaran pesanan makan di tempat & online.',
      ],
      specifications: [
        'Pendidikan minimal SMA/SMK (jurusan Tata Boga menjadi nilai tambah).',
        'Disiplin, higienis, dan tertarik pada pola makan sehat seimbang.',
        'Bersedia bekerja full time di Jl. Gayamsari, Kota Semarang.',
      ],
      questionsPreview: [
        'Berapa gaji bulanan yang kamu inginkan?',
        'Kualifikasi pendidikan mana yang kamu miliki?',
        'Apakah kamu bersedia bekerja shift atau bepergian saat dibutuhkan?',
      ],
      companyIndustry: 'Food & Beverage · MOI Fresh Group',
      companySize: '50–200 karyawan',
    },
    {
      id: 'store-leader',
      name: 'MOI Brands',
      roleTitle: 'Store Leader / Team Leader Outlet',
      logo: logoSaladMoi,
      company: 'PT Tangga Hijau Kreasi',
      department: 'Outlet & Layanan (Manajemen Outlet)',
      isOpen: true,
      priority: 'urgent',
      totalSlot: 2,
      filledSlot: 1,
      remainingSlot: 1,
      openDateISO: openBase,
      deadlineISO: addDaysISO(6),
      workType: 'Full time',
      address: 'Jl. Gayamsari, Kec. Gayamsari, Kota Semarang, Jawa Tengah',
      postedAt: 'Diposting 3 hari yang lalu',
      applicantNote: 'Prioritas tinggi',
      accent: 'rgba(232, 138, 46, 0.38)',
      borderGlow: 'rgba(232, 138, 46, 0.6)',
      skills: ['Store Management', 'Leadership', 'Sales Target', 'Shift Scheduling'],
      jobDescription: [
        'Memimpin operasional harian outlet dan memastikan seluruh SOP pelayanan berjalan konsisten.',
        'Mengatur jadwal shift crew, pembagian tugas, serta briefing harian tim outlet.',
        'Memantau pencapaian target penjualan harian dan melaporkan evaluasi ke Staff Area.',
        'Menangani kendala pelanggan serta memastikan ketersediaan stok bahan harian.',
      ],
      specifications: [
        'Pendidikan minimal SMA/SMK atau D3/S1 semua jurusan.',
        'Berpengalaman minimal 1 tahun sebagai Team Leader / Supervisor di bidang F&B atau retail.',
        'Komunikatif, tegas, dan berorientasi pada target.',
      ],
      questionsPreview: [
        'Berapa gaji bulanan yang kamu inginkan?',
        'Kualifikasi pendidikan mana yang kamu miliki?',
        'Ceritakan pengalamanmu memimpin tim di F&B atau retail.',
      ],
      companyIndustry: 'Food & Beverage · MOI Fresh Group',
      companySize: '50–200 karyawan',
    },
    {
      id: 'admin-operasional',
      name: 'MOI Brands',
      roleTitle: 'Admin Operasional',
      logo: logoEatfit,
      company: 'PT Tangga Hijau Kreasi',
      department: 'Area & Operasional',
      isOpen: true,
      priority: 'new',
      totalSlot: 2,
      filledSlot: 0,
      remainingSlot: 2,
      openDateISO: getTodayISO(),
      deadlineISO: addDaysISO(15),
      workType: 'Full time',
      address: 'Jl. Gayamsari, Kec. Gayamsari, Kota Semarang, Jawa Tengah',
      postedAt: 'Baru diposting hari ini',
      applicantNote: 'Baru dibuka',
      accent: 'rgba(111, 179, 76, 0.36)',
      borderGlow: 'rgba(111, 179, 76, 0.55)',
      skills: ['Microsoft Excel', 'Administrasi Operasional', 'Rekap Data', 'Koordinasi Tim'],
      jobDescription: [
        'Melakukan rekap laporan penjualan harian, absensi outlet, dan kebutuhan operasional cabang.',
        'Mengelola dokumen administrasi serta komunikasi data antara outlet dengan tim pusat.',
        'Membantu verifikasi nota pembelian dan pencatatan kas kecil operasional.',
      ],
      specifications: [
        'Pendidikan minimal SMA/SMK/D3 Akuntansi atau Administrasi.',
        'Mahir mengoperasikan Microsoft Excel / Google Sheets, teliti, dan rapi.',
        'Bersedia bekerja full time di area Semarang.',
      ],
      questionsPreview: [
        'Berapa gaji bulanan yang kamu inginkan?',
        'Kualifikasi pendidikan mana yang kamu miliki?',
        'Seberapa mahir kamu menggunakan Excel/Spreadsheet?',
      ],
      companyIndustry: 'Food & Beverage · MOI Fresh Group',
      companySize: '50–200 karyawan',
    },
    {
      id: 'warehouse-staff',
      name: 'MOI Brands',
      roleTitle: 'Warehouse Staff / Crew Gudang',
      logo: logoHolaJus,
      company: 'PT Tangga Hijau Kreasi',
      department: 'Gudang & Supply Chain',
      isOpen: true,
      priority: 'closing',
      totalSlot: 3,
      filledSlot: 2,
      remainingSlot: 1,
      openDateISO: openBase,
      deadlineISO: addDaysISO(3),
      workType: 'Full time',
      address: 'Jl. Gayamsari, Kec. Gayamsari, Kota Semarang, Jawa Tengah',
      postedAt: 'Diposting 4 hari yang lalu',
      applicantNote: 'Kuota hampir penuh',
      accent: 'rgba(46, 125, 50, 0.36)',
      borderGlow: 'rgba(245, 158, 11, 0.55)',
      skills: ['Manajemen Gudang', 'Sistem FIFO', 'Distribusi Stok', 'Ketelitian Fisik'],
      jobDescription: [
        'Melakukan bongkar muat bahan baku segar, kemasan, dan perlengkapan outlet.',
        'Menyusun dan menyimpan barang sesuai standar FIFO serta suhu penyimpanan.',
        'Menyiapkan paket distribusi harian untuk dikirimkan ke masing-masing outlet MOI.',
      ],
      specifications: [
        'Pendidikan minimal SMA/SMK sederajat.',
        'Cekatan, jujur, fisik kuat, dan teliti dalam penghitungan barang.',
        'Bersedia bekerja secara shift di area gudang Semarang.',
      ],
      questionsPreview: [
        'Berapa gaji bulanan yang kamu inginkan?',
        'Kualifikasi pendidikan mana yang kamu miliki?',
        'Apakah kamu bersedia bekerja shift?',
      ],
      companyIndustry: 'Food & Beverage · MOI Fresh Group',
      companySize: '50–200 karyawan',
    },
    {
      id: 'inventory-supervisor',
      name: 'MOI Brands',
      roleTitle: 'Inventory Supervisor (F&B)',
      logo: logoKopiBuah,
      company: 'PT Tangga Hijau Kreasi',
      department: 'Gudang & Supply Chain',
      isOpen: true,
      priority: 'new',
      totalSlot: 1,
      filledSlot: 0,
      remainingSlot: 1,
      openDateISO: getTodayISO(),
      deadlineISO: addDaysISO(21),
      workType: 'Full time',
      address: 'Jl. Gayamsari, Kec. Gayamsari, Kota Semarang, Jawa Tengah',
      postedAt: 'Baru diposting hari ini',
      applicantNote: 'Baru dibuka',
      accent: 'rgba(140, 74, 24, 0.42)',
      borderGlow: 'rgba(111, 179, 76, 0.55)',
      skills: ['Stock Opname', 'Inventory Control', 'FIFO F&B', 'Analisis Data Stok'],
      jobDescription: [
        'Mengawasi akurasi pencatatan stok bahan baku segar di gudang pusat dan seluruh outlet.',
        'Melakukan stock opname berkala untuk meminimalkan selisih dan pemborosan bahan.',
        'Menyusun laporan perputaran stok serta rekomendasi pemesanan ulang.',
      ],
      specifications: [
        'Pendidikan minimal D3/S1 Manajemen Logistik, Akuntansi, atau bidang terkait.',
        'Berpengalaman minimal 1 tahun di kontrol inventori F&B.',
        'Teliti, analitis, dan mahir mengolah data stok.',
      ],
      questionsPreview: [
        'Berapa gaji bulanan yang kamu inginkan?',
        'Kualifikasi pendidikan mana yang kamu miliki?',
        'Bagaimana pengalamanmu melakukan stock opname di F&B?',
      ],
      companyIndustry: 'Food & Beverage · MOI Fresh Group',
      companySize: '50–200 karyawan',
    },
    {
      id: 'staff-area',
      name: 'MOI Brands',
      roleTitle: 'Staff Area / Head Area',
      logo: logoSaladMoi,
      company: 'PT Tangga Hijau Kreasi',
      department: 'Area & Operasional',
      isOpen: false,
      priority: 'new',
      totalSlot: 2,
      filledSlot: 2,
      remainingSlot: 0,
      openDateISO: addDaysISO(-10),
      deadlineISO: '',
      deadline: 'Ditutup',
      workType: 'Full time',
      address: 'Jl. Gayamsari, Kec. Gayamsari, Kota Semarang, Jawa Tengah',
      postedAt: 'Kuota terpenuhi',
      applicantNote: 'Posisi sedang penuh',
      accent: 'rgba(111, 179, 76, 0.25)',
      borderGlow: 'rgba(255, 255, 255, 0.2)',
      skills: ['Area Supervision', 'KPI Outlet', 'Coaching Tim'],
      jobDescription: ['Mengawasi performa dan kepatuhan SOP di beberapa cabang dalam satu area.'],
      specifications: ['Minimal D3/S1 dengan pengalaman supervisor multi-outlet F&B.'],
      questionsPreview: ['Berapa gaji bulanan yang kamu inginkan?'],
      companyIndustry: 'Food & Beverage · MOI Fresh Group',
      companySize: '50–200 karyawan',
    },
    {
      id: 'head-gudang',
      name: 'MOI Brands',
      roleTitle: 'Head Gudang',
      logo: logoHolaJus,
      company: 'PT Tangga Hijau Kreasi',
      department: 'Gudang & Supply Chain',
      isOpen: false,
      priority: 'new',
      totalSlot: 1,
      filledSlot: 1,
      remainingSlot: 0,
      openDateISO: addDaysISO(-10),
      deadlineISO: '',
      deadline: 'Ditutup',
      workType: 'Full time',
      address: 'Jl. Gayamsari, Kec. Gayamsari, Kota Semarang, Jawa Tengah',
      postedAt: 'Kuota terpenuhi',
      applicantNote: 'Posisi sedang penuh',
      accent: 'rgba(46, 125, 50, 0.25)',
      borderGlow: 'rgba(255, 255, 255, 0.2)',
      skills: ['Warehouse Leadership', 'Distribusi', 'Safety Stock'],
      jobDescription: ['Memimpin operasional gudang pusat dan tim logistik pengiriman.'],
      specifications: ['Berpengalaman sebagai kepala gudang F&B.'],
      questionsPreview: ['Berapa gaji bulanan yang kamu inginkan?'],
      companyIndustry: 'Food & Beverage · MOI Fresh Group',
      companySize: '50–200 karyawan',
    },
    {
      id: 'scm-operations',
      name: 'MOI Brands',
      roleTitle: 'SCM Operations Staff',
      logo: logoKopiBuah,
      company: 'PT Tangga Hijau Kreasi',
      department: 'Gudang & Supply Chain',
      isOpen: false,
      priority: 'new',
      totalSlot: 2,
      filledSlot: 2,
      remainingSlot: 0,
      openDateISO: addDaysISO(-10),
      deadlineISO: '',
      deadline: 'Ditutup',
      workType: 'Full time',
      address: 'Jl. Gayamsari, Kec. Gayamsari, Kota Semarang, Jawa Tengah',
      postedAt: 'Kuota terpenuhi',
      applicantNote: 'Posisi sedang penuh',
      accent: 'rgba(140, 74, 24, 0.25)',
      borderGlow: 'rgba(255, 255, 255, 0.2)',
      skills: ['Procurement', 'Supplier Management', 'Supply Chain'],
      jobDescription: ['Mengelola pengadaan bahan baku dan jadwal suplai supplier.'],
      specifications: ['Minimal D3/S1 Teknik Industri / Manajemen Logistik.'],
      questionsPreview: ['Berapa gaji bulanan yang kamu inginkan?'],
      companyIndustry: 'Food & Beverage · MOI Fresh Group',
      companySize: '50–200 karyawan',
    },
    {
      id: 'rnd-quality',
      name: 'MOI Brands',
      roleTitle: 'Product Development & Quality Specialist',
      logo: logoEatfit,
      company: 'PT Tangga Hijau Kreasi',
      department: 'Produk & Kualitas',
      isOpen: false,
      priority: 'new',
      totalSlot: 1,
      filledSlot: 1,
      remainingSlot: 0,
      openDateISO: addDaysISO(-10),
      deadlineISO: '',
      deadline: 'Ditutup',
      workType: 'Full time',
      address: 'Jl. Gayamsari, Kec. Gayamsari, Kota Semarang, Jawa Tengah',
      postedAt: 'Kuota terpenuhi',
      applicantNote: 'Posisi sedang penuh',
      accent: 'rgba(232, 138, 46, 0.25)',
      borderGlow: 'rgba(255, 255, 255, 0.2)',
      skills: ['R&D Menu F&B', 'Food Safety', 'SOP Resep'],
      jobDescription: ['Mengembangkan menu baru dan menjaga standar kualitas pangan MOI Fresh.'],
      specifications: ['Minimal S1 Teknologi Pangan / Gizi.'],
      questionsPreview: ['Berapa gaji bulanan yang kamu inginkan?'],
      companyIndustry: 'Food & Beverage · MOI Fresh Group',
      companySize: '50–200 karyawan',
    },
  ];
  return items.map((job) => syncVacancyFields(job));
}

export function getDefaultVacancies() {
  return buildDefaultVacancies();
}

const JOB_VACANCIES = buildDefaultVacancies();
const BASE_JOB_MAP = new Map(JOB_VACANCIES.map((j) => [j.id, j]));

const DEFAULT_APPLICATIONS = [
  {
    id: 'app-demo-1',
    applicantName: 'Nadia Putri',
    applicantEmail: 'nadia.putri@gmail.com',
    applicantPhone: '+62 813-2244-5566',
    jobId: 'salad-moi-crew',
    jobTitle: 'Outlet Crew — Produksi & QC',
    brandName: 'Salad MOI',
    aiScreeningChoice: 'agree',
    resumeFileName: 'CV_Nadia_Putri.pdf',
    cvUrl: '/uploads/cv/CV_Nadia_Putri.pdf',
    expectedSalary: 'Rp 3.5 Jt',
    qualification: 'SMA/SMK atau sederajat',
    screeningResult: {
      score: 87,
      status: 'SCREENED',
      summary:
        'Kecocokan tinggi (87/100): pendidikan, pengalaman produksi & QC pangan, serta kesediaan kerja shift memenuhi kualifikasi utama lowongan Outlet Crew — Produksi & QC di Salad MOI.',
      strengths: [
        'Pengalaman 2 tahun di produksi & quality control makanan/minuman segar.',
        'Disiplin menerapkan SOP kebersihan, HACCP, dan food safety.',
        'Bersedia bekerja shift bergilir serta ditempatkan di area Semarang.',
        'Teliti dalam pencatatan batch produksi dan komunikatif dalam tim.',
      ],
      weaknesses: [
        'Belum memiliki pengalaman menangani mesin produksi skala besar.',
        'Sertifikasi food safety (HACCP) belum dilampirkan pada berkas CV.',
        'Keterampilan laporan produksi (spreadsheet) masih terbatas pada dasar.',
      ],
      recommendation:
        'Rekomendasi: lanjutkan ke tahap wawancara pertama dengan fokus pada pengalaman produksi & QC, kesediaan shift, dan pemahaman food safety.',
      interviewQuestions: [
        'Ceritakan pengalaman Anda melakukan quality control pada bahan atau produk pangan segar.',
        'Bagaimana cara Anda menjaga standar kebersihan dan food safety saat shift sibuk?',
        'Apa yang Anda lakukan jika menemukan produk yang tidak sesuai standar saat produksi berlangsung?',
        'Apakah Anda siap bekerja shift bergilir, termasuk pada akhir pekan?',
      ],
    },
    status: 'Screening',
    hrdNote: 'Berkas CV sudah masuk tahap screening awal tim HRD.',
    submittedAt: formatIndoDate(addDaysISO(-1)),
  },
  {
    id: 'app-demo-2',
    applicantName: 'Rizky Pratama',
    applicantEmail: 'rizky.pratama@gmail.com',
    applicantPhone: '+62 812-9988-7766',
    jobId: 'store-leader',
    jobTitle: 'Store Leader / Team Leader Outlet',
    brandName: 'MOI Brands',
    aiScreeningChoice: 'opt_out',
    resumeFileName: 'CV_Rizky_Pratama.pdf',
    expectedSalary: 'Rp 4.5 Jt',
    qualification: 'Sarjana (S1)',
    status: 'Wawancara',
    hrdNote: 'Dijadwalkan wawancara bersama Store Manager.',
    submittedAt: formatIndoDate(addDaysISO(-2)),
  },
  {
    id: 'app-demo-3',
    applicantName: 'Aulia Rahman',
    applicantEmail: 'aulia.rahman@gmail.com',
    applicantPhone: '+62 857-1122-3344',
    jobId: 'hola-jus-crew',
    jobTitle: 'Outlet Crew — Juice Barista',
    brandName: 'Hola Jus',
    aiScreeningChoice: 'agree',
    resumeFileName: 'Resume_Aulia_2026.pdf',
    cvUrl: '/uploads/cv/Resume_Aulia_2026.pdf',
    expectedSalary: 'Rp 3 Jt',
    qualification: 'Diploma 3',
    screeningResult: {
      score: 78,
      status: 'SCREENED',
      insight:
        'Potensi baik di layanan pelanggan dan pembuatan jus; disarankan penguatan pengalaman barista serta kecepatan kerja saat jam sibuk.',
    },
    status: 'Masuk',
    hrdNote: '',
    submittedAt: formatIndoDate(getTodayISO()),
  },
];

export function emitRecruitmentSync(topic = 'all') {
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(SYNC_CHANNEL_NAME);
      ch.postMessage({ topic, at: Date.now() });
      ch.close();
    }
  } catch {
    // Ignore BroadcastChannel errors in restricted contexts
  }

  try {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(SYNC_EVENT_NAME, { detail: { topic, at: Date.now() } }));
    }
  } catch {
    // Ignore custom event errors
  }
}

export function subscribeRecruitmentSync(onSync) {
  if (typeof window === 'undefined') return () => {};

  const handleStorage = (e) => {
    if (
      !e.key ||
      e.key === VACANCIES_STORAGE_KEY ||
      e.key === APPLICATIONS_STORAGE_KEY ||
      e.key === HRD_NOTIFICATIONS_STORAGE_KEY
    ) {
      onSync(e.key || 'storage');
    }
  };

  const handleCustom = (e) => {
    onSync(e?.detail?.topic || 'custom');
  };

  const handleVisibility = () => {
    if (document.visibilityState === 'visible') onSync('focus');
  };

  let channel = null;
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
      channel.onmessage = (ev) => onSync(ev?.data?.topic || 'broadcast');
    }
  } catch {
    channel = null;
  }

  window.addEventListener('storage', handleStorage);
  window.addEventListener(SYNC_EVENT_NAME, handleCustom);
  window.addEventListener('focus', handleVisibility);
  document.addEventListener('visibilitychange', handleVisibility);

  return () => {
    window.removeEventListener('storage', handleStorage);
    window.removeEventListener(SYNC_EVENT_NAME, handleCustom);
    window.removeEventListener('focus', handleVisibility);
    document.removeEventListener('visibilitychange', handleVisibility);
    if (channel) {
      try {
        channel.close();
      } catch {
        // Ignore close error
      }
    }
  };
}

export function loadVacancies() {
  try {
    const rawV2 = localStorage.getItem(VACANCIES_STORAGE_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2);
      if (Array.isArray(parsed)) {
        // Kembalikan persis apa yang tersimpan — termasuk array kosong — agar
        // database yang memang kosong menampilkan empty state, bukan 12 data dummy.
        return parsed.map((item) => {
          const base = BASE_JOB_MAP.get(item.id) || {};
          return syncVacancyFields({
            ...base,
            ...item,
            logo: getBrandMeta(item.name || base.name).logo,
          });
        });
      }
    }

    const rawV1 = localStorage.getItem(LEGACY_VACANCIES_STORAGE_KEY);
    if (rawV1) {
      const saved = JSON.parse(rawV1);
      if (Array.isArray(saved) && saved.length > 0) {
        // Migrasi data lama: hanya posisi yang benar-benar tersimpan yang
        // dipulihkan, template dasar sekadar melengkapi field yang hilang.
        return saved.map((item) => {
          const base = BASE_JOB_MAP.get(item.id) || {};
          return syncVacancyFields({
            ...base,
            ...item,
            isOpen: typeof item.isOpen === 'boolean' ? item.isOpen : base.isOpen,
            logo: getBrandMeta(item.name || base.name).logo,
          });
        });
      }
    }

    // Tidak ada data tersimpan (database kosong) → biarkan kosong, jangan isi dummy.
    return [];
  } catch {
    return [];
  }
}

export function saveVacancies(vacancies) {
  try {
    const serializable = vacancies.map((v) => {
      const synced = syncVacancyFields(v);
      const { logo: _logo, ...rest } = synced;
      return rest;
    });
    localStorage.setItem(VACANCIES_STORAGE_KEY, JSON.stringify(serializable));
    emitRecruitmentSync('vacancies');
  } catch {
    // Ignore storage quota errors
  }
}

/* ------------------------------------------------------------------ */
/* Metadata lowongan (kuota, terisi, prioritas, jadwal, auto-tutup)     */
/* ------------------------------------------------------------------ */
// Baca seluruh map metadata dari localStorage.
export function loadJobMetaMap() {
  try {
    const raw = localStorage.getItem(JOB_META_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

// Ambil metadata satu lowongan (objek kosong bila belum pernah disimpan).
export function getJobMeta(jobId) {
  if (jobId === undefined || jobId === null || jobId === '') return {};
  const meta = loadJobMetaMap()[String(jobId)];
  return meta && typeof meta === 'object' ? meta : {};
}

// Simpan/perbarui sebagian metadata untuk satu lowongan (merge, bukan timpa total).
export function saveJobMeta(jobId, partialMeta = {}) {
  if (jobId === undefined || jobId === null || jobId === '') return;
  try {
    const map = loadJobMetaMap();
    const key = String(jobId);
    const prev = map[key] && typeof map[key] === 'object' ? map[key] : {};
    const next = { ...prev };
    Object.entries(partialMeta).forEach(([field, value]) => {
      if (value !== undefined) next[field] = value;
    });
    map[key] = next;
    localStorage.setItem(JOB_META_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

// Bentuk objek metadata (sesuai shape moi_job_meta_v1) dari sebuah lowongan.
// Tidak membutuhkan id agar bisa dipakai untuk lowongan baru sebelum punya id server.
export function jobMetaFromVacancy(job) {
  if (!job) return null;
  return {
    quota: Math.max(1, Number(job.totalSlot) || 1),
    filled: Math.max(0, Number(job.filledSlot) || 0),
    priority: job.priority || 'new',
    openDate: typeof job.openDateISO === 'string' ? job.openDateISO : '',
    closeDate: typeof job.deadlineISO === 'string' ? job.deadlineISO : '',
    autoClose: job.autoCloseByDeadline !== false,
  };
}

// Hapus seluruh metadata (mis. saat HRD mengembalikan lowongan ke pengaturan awal).
export function clearJobMeta() {
  try {
    localStorage.removeItem(JOB_META_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function loadApplications() {
  try {
    const raw = localStorage.getItem(APPLICATIONS_STORAGE_KEY);
    if (!raw) return DEFAULT_APPLICATIONS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_APPLICATIONS;
  } catch {
    return DEFAULT_APPLICATIONS;
  }
}

export function saveApplications(apps) {
  try {
    localStorage.setItem(APPLICATIONS_STORAGE_KEY, JSON.stringify(apps));
    emitRecruitmentSync('applications');
  } catch {
    // Ignore storage quota errors
  }
}

export function addApplication(application) {
  const current = loadApplications();
  const updated = [application, ...current];
  saveApplications(updated);
  return updated;
}

export function loadHrdNotifications() {
  try {
    const raw = localStorage.getItem(HRD_NOTIFICATIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHrdNotifications(list) {
  try {
    localStorage.setItem(HRD_NOTIFICATIONS_STORAGE_KEY, JSON.stringify(list.slice(0, 20)));
    emitRecruitmentSync('notifications');
  } catch {
    // Ignore storage quota errors
  }
}

export function pushHrdNotification({ title, message, type = 'info', targetEmail = '', jobId = '' }) {
  const current = loadHrdNotifications();
  const nowLabel = new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const entry = {
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    message,
    type, // 'closing' | 'urgent' | 'open' | 'status' | 'broadcast'
    targetEmail: targetEmail.trim().toLowerCase(),
    jobId,
    timeLabel: nowLabel,
    createdAt: Date.now(),
  };
  saveHrdNotifications([entry, ...current]);
  return entry;
}
