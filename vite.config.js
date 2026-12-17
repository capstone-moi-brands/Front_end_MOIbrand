import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, loadEnv } from "vite";

// Proxy dev server memakai BACKEND_URL (tanpa prefix VITE_) karena nilainya
// hanya dibaca di sisi Node saat `vite dev`, bukan di browser. Di production,
// request "/api/..." dan "/uploads/..." diteruskan ke Railway lewat rewrite
// di vercel.json sehingga tetap same-origin (cookie sesi HttpOnly tetap jalan).
const DEFAULT_BACKEND_URL =
  "https://api-moifresh-careers-production.up.railway.app";

export default defineConfig(({ mode }) => {
  // Prefix "" ikut memuat variabel non-VITE_ dari .env / .env.local.
  const env = loadEnv(mode, process.cwd(), "");
  const backendUrl = (
    env.BACKEND_URL ||
    process.env.BACKEND_URL ||
    DEFAULT_BACKEND_URL
  ).replace(/\/+$/, "");

  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        "/api": {
          target: backendUrl,
          changeOrigin: true,
        },
        "/uploads": {
          target: backendUrl,
          changeOrigin: true,
        },
      },
    },
  };
});

