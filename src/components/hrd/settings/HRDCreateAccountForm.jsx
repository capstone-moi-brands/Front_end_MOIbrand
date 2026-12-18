import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  FiAlertCircle,
  FiCheckCircle,
  FiEye,
  FiEyeOff,
  FiLock,
  FiMail,
  FiUser,
  FiUserPlus,
} from 'react-icons/fi';
import { authApi } from '../../../services/api';
import { createHrAccountSchema } from '../../../schemas/hrdSchema';

function HRDCreateAccountForm({ onAccountCreated, onNotify }) {
  const [showPassword, setShowPassword] = useState(false);
  const [formSuccess, setFormSuccess] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createHrAccountSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });

  const onCreateHrAccount = async (values) => {
    clearErrors('root');
    setFormSuccess('');
    try {
      const result = await authApi.createHrAccount({
        name: values.name,
        email: values.email,
        password: values.password,
      });
      if (result?.user) onAccountCreated?.(result.user);
      const successText = result?.message || `Akun HR untuk ${values.email} berhasil dibuat!`;
      setFormSuccess(successText);
      onNotify?.(successText);
      reset();
    } catch (err) {
      setError('root', { message: err?.message || 'Gagal membuat akun HR baru.' });
    }
  };

  const resetFeedback = () => {
    clearErrors('root');
    setFormSuccess('');
  };

  return (
    <>
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-[#ef9c44]/20 border border-[#ef9c44]/40 flex items-center justify-center shrink-0">
          <FiUserPlus size={18} className="text-[#ef9c44]" />
        </div>
        <div>
          <h3 className="text-sm sm:text-base font-semibold text-white">Buat Akun HR Baru</h3>
          <p className="text-xs text-white/60">
            Tambahkan akun admin HRD lain tanpa keluar dari sesi Anda saat ini.
          </p>
        </div>
      </div>

      <form noValidate onSubmit={handleSubmit(onCreateHrAccount)} className="space-y-3">
        <div className="space-y-1">
          <label className="block text-[11px] font-medium text-white/75">Nama Lengkap</label>
          <div className="relative">
            <FiUser size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/45 pointer-events-none" />
            <input
              type="text"
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.name)}
              {...register('name', { onChange: resetFeedback })}
              placeholder="Contoh: Rina Wijaya"
              className="w-full pl-9 pr-3.5 py-2 rounded-full bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#ef9c44] disabled:opacity-60"
            />
          </div>
          {errors.name && <p role="alert" className="text-[11px] text-rose-200 pl-1">{errors.name.message}</p>}
        </div>

        <div className="space-y-1">
          <label className="block text-[11px] font-medium text-white/75">Email Akun HR</label>
          <div className="relative">
            <FiMail size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/45 pointer-events-none" />
            <input
              type="email"
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.email)}
              {...register('email', { onChange: resetFeedback })}
              placeholder="Contoh: rina.hr@moifresh.com"
              className="w-full pl-9 pr-3.5 py-2 rounded-full bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#ef9c44] disabled:opacity-60"
            />
          </div>
          {errors.email && <p role="alert" className="text-[11px] text-rose-200 pl-1">{errors.email.message}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="block text-[11px] font-medium text-white/75">Password</label>
            <div className="relative">
              <FiLock size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/45 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                disabled={isSubmitting}
                aria-invalid={Boolean(errors.password)}
                {...register('password', { onChange: resetFeedback })}
                placeholder="Minimal 6 karakter"
                className="w-full pl-9 pr-9 py-2 rounded-full bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#ef9c44] disabled:opacity-60"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white cursor-pointer"
              >
                {showPassword ? <FiEyeOff size={13} /> : <FiEye size={13} />}
              </button>
            </div>
            {errors.password && <p role="alert" className="text-[11px] text-rose-200 pl-1">{errors.password.message}</p>}
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-medium text-white/75">Konfirmasi Password</label>
            <div className="relative">
              <FiLock size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/45 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                disabled={isSubmitting}
                aria-invalid={Boolean(errors.confirmPassword)}
                {...register('confirmPassword', { onChange: resetFeedback })}
                placeholder="Ulangi password"
                className="w-full pl-9 pr-3.5 py-2 rounded-full bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#ef9c44] disabled:opacity-60"
              />
            </div>
            {errors.confirmPassword && (
              <p role="alert" className="text-[11px] text-rose-200 pl-1">{errors.confirmPassword.message}</p>
            )}
          </div>
        </div>

        {errors.root && (
          <p role="alert" className="text-[11px] text-rose-200 bg-rose-500/15 border border-rose-400/35 rounded-xl px-3 py-2 inline-flex items-center gap-1.5 w-full">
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
          {isSubmitting ? 'Membuat Akun HR…' : 'Buat Akun HR'}
        </button>
      </form>
    </>
  );
}

export default HRDCreateAccountForm;

