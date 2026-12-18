# MOI Fresh — Careers & Recruitment Portal (Frontend)

Aplikasi web frontend untuk portal karir, pendaftaran pelamar, dan dashboard manajemen rekrutmen HRD **PT Tangga Hijau Kreasi (MOI Fresh Group)**.

## Tech Stack

- **Framework & Build:** React 19, Vite 8
- **Styling & Animasi:** Tailwind CSS v4 (`@tailwindcss/vite`), Framer Motion, Lenis (smooth scroll), React Icons
- **Routing:** React Router DOM v7
- **Form & Validasi:** React Hook Form (`react-hook-form`), Zod v4 (`zod`), `@hookform/resolvers`
- **Linting:** Oxlint (`oxlint`)

## Prasyarat

- Node.js versi terbaru yang direkomendasikan project (atau Bun)
- Backend API (`be-moifresh-careers`) berjalan secara lokal atau terhubung melalui proxy

## Instalasi & Menjalankan Lokal

```bash
# 1. Masuk ke direktori frontend
cd frontend

# 2. Instal dependensi
npm install

# 3. Salin file environment (opsional)
cp .env.example .env

# 4. Jalankan server development
npm run dev
```

Aplikasi dev berjalan default di `http://localhost:5173`.

## Script Tersedia

| Script            | Keterangan                                            |
| ----------------- | ----------------------------------------------------- |
| `npm run dev`     | Menjalankan Vite dev server (`http://localhost:5173`) |
| `npm run build`   | Build bundle produksi ke folder `dist/`               |
| `npm run lint`    | Menjalankan linter `oxlint`                           |
| `npm run preview` | Menjalankan preview hasil build produksi              |

## Konfigurasi Environment & Proxy

Lihat [`.env.example`](./.env.example):

- `BACKEND_URL` — Target proxy dev server Vite untuk path `/api/*` dan `/uploads/*` (hanya dipakai di sisi Node saat `npm run dev`, tidak ikut ke bundle browser). Jika dikosongkan, `vite.config.js` memakai URL production default (`https://api-moifresh-careers-production.up.railway.app`). Untuk backend lokal, isi misal `http://localhost:3000`.
- `VITE_AUTH_TOKEN_KEY` — Key penyimpanan token sesi di browser (opsional, dibaca di `src/services/http.js`).

Di environment production (**Vercel**), `vercel.json` meneruskan `/api/*` dan `/uploads/*` ke backend Railway agar request tetap _same-origin_ dan cookie sesi `HttpOnly` berfungsi.

## Struktur Direktori Utama

```text
frontend/src/
├── assets/               # Gambar produk, tim, dan logo brand
├── components/
│   ├── hrd/              # Komponen dashboard HRD (Overview, Vacancies, Applicants, Settings)
│   ├── routes/           # Route guard (AuthRoute, GuestRoute, HRDRoute)
│   ├── AuthPage.jsx      # Halaman Login & Sign Up
│   ├── DashboardPage.jsx # Portal daftar lowongan pelamar
│   └── JobApplyPage.jsx  # Form lamaran multi-step (4 tahap + upload CV PDF)
├── context/              # AuthContext, JobsContext, ThemeContext
├── data/                 # Data statis produk, helper normalisasi job, dan draft localStorage/IndexedDB
├── pages/                # Halaman route utama
├── schemas/              # Schema validasi Zod terpusat (authSchema, hrdSchema, jobApplySchema)
└── services/             # HTTP client, API service, dan normalizer respons backend
```

## Routing Aplikasi

- `/` — Landing page MOI Fresh
- `/login` & `/auth` — Halaman autentikasi (khusus tamu)
- `/jobs` — Daftar lowongan kerja aktif
- `/jobs/:id` — Detail lowongan kerja
- `/jobs/:id/apply` — Form lamaran kerja 4 tahap (wajib login sebagai pelamar)
- `/hrd` & `/dashboard` — Dashboard kontrol HRD (khusus akun dengan role `HR`)

## Validasi Form (React Hook Form + Zod)

Seluruh form submit di frontend menggunakan `react-hook-form` dan `@hookform/resolvers/zod` dengan schema terpusat pada `src/schemas/`:

- `authSchema.js` — Validasi login & registrasi akun
- `hrdSchema.js` — Validasi pembuatan akun HR, broadcast info, catatan pelamar, serta tambah/edit lowongan
- `jobApplySchema.js` — Validasi bertahap 4 langkah form lamaran (profil pelamar, persetujuan screening AI, unggah CV PDF, cover letter 200–600 karakter, pertanyaan perusahaan, dan pernyataan akhir)
