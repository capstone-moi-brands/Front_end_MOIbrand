import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  FiAlertCircle,
  FiCheckCircle,
  FiEye,
  FiEyeOff,
  FiLock,
  FiMail,
  FiShield,
  FiSidebar,
  FiUser,
  FiUserPlus,
  FiUsers,
} from "react-icons/fi";
import { getGlassCardStyle, getGlassEnterMotion } from "./hrdTheme";
import { useTheme } from "../../context/ThemeContext";
import { authApi } from "../../services/api";
import { createHrAccountSchema } from "../../schemas/hrdSchema";
import ThemeSwitch from "../ThemeSwitch";

function HRDSettingsTab({ user, sidebarExpanded, onToggleSidebar, onNotify }) {
  const { isLight } = useTheme();
  const cardStyle = getGlassCardStyle(isLight);

  const [showPassword, setShowPassword] = useState(false);
  const [formSuccess, setFormSuccess] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createHrAccountSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const [hrAccounts, setHrAccounts] = useState([]);
  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [accountsError, setAccountsError] = useState("");

  useEffect(() => {
    let active = true;
    const fetchHrAccounts = async () => {
      try {
        const result = await authApi.listHrAccounts();
        if (!active) return;
        const list = Array.isArray(result?.accounts) ? result.accounts : [];
        setHrAccounts(list);
        setAccountsError("");
      } catch (err) {
        if (!active) return;
        setAccountsError(err?.message || "Gagal memuat daftar akun HR.");
      } finally {
        if (active) setLoadingAccounts(false);
      }
    };
    fetchHrAccounts();
    return () => {
      active = false;
    };
  }, []);

  const onCreateHrAccount = async (values) => {
    clearErrors("root");
    setFormSuccess("");

    try {
      const result = await authApi.createHrAccount({
        name: values.name,
        email: values.email,
        password: values.password,
      });

      const createdUser = result?.user;
      if (createdUser) {
        setHrAccounts((prev) => [
          createdUser,
          ...prev.filter((item) => item.id !== createdUser.id),
        ]);
      }

      const successText =
        result?.message || `Akun HR untuk ${values.email} berhasil dibuat!`;
      setFormSuccess(successText);
      onNotify?.(successText);
      reset();
    } catch (err) {
      setError("root", {
        message: err?.message || "Gagal membuat akun HR baru.",
      });
    }
  };

  return (
    <div className="space-y-5">
      <motion.div {...getGlassEnterMotion(0)}>
        <h2 className="font-serif-display text-xl sm:text-2xl font-semibold text-white">
          Pengaturan &amp; Manajemen Akun HRD
        </h2>
        <p className="text-xs text-white/60 mt-0.5">
          Atur preferensi tampilan dashboard dan buat akun admin HRD tambahan
          untuk tim rekrutmen.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <motion.div
          {...getGlassEnterMotion(1)}
          style={cardStyle}
          className="rounded-3xl border border-white/16 p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#6fb34c]/20 border border-[#6fb34c]/40 flex items-center justify-center">
              <FiUser size={18} className="text-[#9be276]" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-white">
                Akun Admin HRD Aktif
              </h3>
              <p className="text-xs text-white/60">
                {user?.email || "hrd@hrdmoi.com"}
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/[0.05] border border-white/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs text-white/85">
              <FiShield size={14} className="text-[#6fb34c]" />
              <span>Hak Akses Admin Rekrutmen</span>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#6fb34c]/20 border border-[#6fb34c]/35 text-[10.5px] font-semibold text-[#a7e883]">
              <FiCheckCircle size={11} /> Aktif
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/[0.05] border border-white/10 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-white">
                Mode Tampilan Sidebar
              </p>
              <p className="text-[11px] text-white/55">
                {sidebarExpanded
                  ? "Mode Diperluas (ikon + label teks)"
                  : "Mode Pill V57 (ikon kapsul mengambang + tooltip)"}
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleSidebar}
              className="btn-glass inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-white cursor-pointer"
            >
              <FiSidebar size={13} className="text-[#ef9c44]" />
              {sidebarExpanded ? "Perkecil" : "Perluas"}
            </button>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/[0.05] border border-white/10 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-white">
                Tema Tampilan Website
              </p>
              <p className="text-[11px] text-white/55">
                {isLight
                  ? "Light Mode (Cerah & Segar)"
                  : "Dark Mode (Gelap & Elegan)"}
              </p>
            </div>
            <ThemeSwitch size="md" />
          </div>
        </motion.div>

        <motion.div
          {...getGlassEnterMotion(2)}
          style={cardStyle}
          className="rounded-3xl border border-white/16 p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#ef9c44]/20 border border-[#ef9c44]/40 flex items-center justify-center shrink-0">
              <FiUserPlus size={18} className="text-[#ef9c44]" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-white">
                Buat Akun HR Baru
              </h3>
              <p className="text-xs text-white/60">
                Tambahkan akun admin HRD lain tanpa keluar dari sesi Anda saat
                ini.
              </p>
            </div>
          </div>

          <form
            noValidate
            onSubmit={handleSubmit(onCreateHrAccount)}
            className="space-y-3"
          >
            <div className="space-y-1">
              <label className="block text-[11px] font-medium text-white/75">
                Nama Lengkap
              </label>
              <div className="relative">
                <FiUser
                  size={13}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/45 pointer-events-none"
                />
                <input
                  type="text"
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.name)}
                  {...register("name", {
                    onChange: () => {
                      clearErrors("root");
                      setFormSuccess("");
                    },
                  })}
                  placeholder="Contoh: Rina Wijaya"
                  className="w-full pl-9 pr-3.5 py-2 rounded-full bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#ef9c44] disabled:opacity-60"
                />
              </div>
              {errors.name && (
                <p role="alert" className="text-[11px] text-rose-200 pl-1">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-medium text-white/75">
                Email Akun HR
              </label>
              <div className="relative">
                <FiMail
                  size={13}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/45 pointer-events-none"
                />
                <input
                  type="email"
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.email)}
                  {...register("email", {
                    onChange: () => {
                      clearErrors("root");
                      setFormSuccess("");
                    },
                  })}
                  placeholder="Contoh: rina.hr@moifresh.com"
                  className="w-full pl-9 pr-3.5 py-2 rounded-full bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#ef9c44] disabled:opacity-60"
                />
              </div>
              {errors.email && (
                <p role="alert" className="text-[11px] text-rose-200 pl-1">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-[11px] font-medium text-white/75">
                  Password
                </label>
                <div className="relative">
                  <FiLock
                    size={13}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/45 pointer-events-none"
                  />
                  <input
                    type={showPassword ? "text" : "password"}
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.password)}
                    {...register("password", {
                      onChange: () => {
                        clearErrors("root");
                        setFormSuccess("");
                      },
                    })}
                    placeholder="Minimal 6 karakter"
                    className="w-full pl-9 pr-9 py-2 rounded-full bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#ef9c44] disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Sembunyikan password" : "Lihat password"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white cursor-pointer"
                  >
                    {showPassword ? (
                      <FiEyeOff size={13} />
                    ) : (
                      <FiEye size={13} />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p role="alert" className="text-[11px] text-rose-200 pl-1">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-medium text-white/75">
                  Konfirmasi Password
                </label>
                <div className="relative">
                  <FiLock
                    size={13}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/45 pointer-events-none"
                  />
                  <input
                    type={showPassword ? "text" : "password"}
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.confirmPassword)}
                    {...register("confirmPassword", {
                      onChange: () => {
                        clearErrors("root");
                        setFormSuccess("");
                      },
                    })}
                    placeholder="Ulangi password"
                    className="w-full pl-9 pr-3.5 py-2 rounded-full bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#ef9c44] disabled:opacity-60"
                  />
                </div>
                {errors.confirmPassword && (
                  <p role="alert" className="text-[11px] text-rose-200 pl-1">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>
            </div>

            {errors.root && (
              <p
                role="alert"
                className="text-[11px] text-rose-200 bg-rose-500/15 border border-rose-400/35 rounded-xl px-3 py-2 inline-flex items-center gap-1.5 w-full"
              >
                <FiAlertCircle size={13} className="shrink-0" />
                <span>{errors.root.message}</span>
              </p>
            )}

            {formSuccess && (
              <p className="text-[11px] text-[#9be276] bg-[#6fb34c]/15 border border-[#6fb34c]/35 rounded-xl px-3 py-2 inline-flex items-center gap-1.5 w-full">
                <FiCheckCircle size={13} className="shrink-0" />
                <span>{formSuccess}</span>
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-orange w-full py-2.5 px-4 rounded-full text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <span className="w-3.5 h-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              ) : (
                <FiUserPlus size={13} />
              )}
              {isSubmitting ? "Membuat Akun HR…" : "Buat Akun HR"}
            </button>
          </form>

          <div className="pt-3 border-t border-white/10 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/80">
                <FiUsers size={12} className="text-[#ef9c44]" />
                Akun HR Terdaftar ({hrAccounts.length})
              </span>
              {loadingAccounts && (
                <span className="text-[10.5px] text-white/55">Memuat…</span>
              )}
            </div>

            {accountsError ? (
              <p className="text-[11px] text-rose-200">{accountsError}</p>
            ) : hrAccounts.length === 0 && !loadingAccounts ? (
              <p className="text-[11px] text-white/55">
                Belum ada akun HR terdaftar.
              </p>
            ) : (
              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {hrAccounts.map((acc) => {
                  const isSelf =
                    Boolean(user?.email) &&
                    acc.email?.toLowerCase() === user.email.toLowerCase();
                  return (
                    <div
                      key={acc.id}
                      className="px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-white truncate">
                          {acc.name}
                        </p>
                        <p className="text-[10.5px] text-white/55 truncate">
                          {acc.email}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${
                          isSelf
                            ? "bg-[#6fb34c]/20 border-[#6fb34c]/40 text-[#a7e883]"
                            : "bg-white/[0.06] border-white/15 text-white/75"
                        }`}
                      >
                        {isSelf ? "Anda" : "HR"}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default HRDSettingsTab;
