import { Controller } from 'react-hook-form';
import { FiEye, FiEyeOff, FiLock, FiMail, FiUser } from 'react-icons/fi';

function SignUpForm({
  variant = 'desktop',
  form,
  errors,
  showPassword,
  onTogglePassword,
  isSubmitting,
  onSubmit,
  onSwitchToSignin,
}) {
  const isDesktop = variant === 'desktop';

  const wrapperCls = isDesktop
    ? 'relative border-b border-white/25 focus-within:border-[#ef9c44] transition-colors pb-1.5'
    : 'relative';
  const textInputCls = isDesktop
    ? 'w-full pl-6 pr-2 py-1 bg-transparent text-xs sm:text-sm text-white placeholder:text-white/40 focus:outline-none'
    : 'w-full px-3.5 py-2.5 rounded-xl bg-white/[0.06] border border-white/15 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#ef9c44]';
  const errCls = isDesktop ? 'text-[11px] text-red-300 mt-1' : 'text-xs text-red-300 mt-1';

  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="space-y-3.5">
      <h2 className={isDesktop ? 'text-2xl font-bold text-white mb-4' : 'text-xl font-bold text-white'}>
        Create Account
      </h2>

      <div>
        <div className={wrapperCls}>
          {isDesktop && (
            <FiUser className="absolute left-0 top-1/2 -translate-y-1/2 text-white/45" size={14} />
          )}
          <Controller
            control={form.control}
            name="name"
            render={({ field }) => (
              <input
                type="text"
                value={field.value}
                onChange={(e) => {
                  field.onChange(e);
                  form.clearErrors('root');
                }}
                onBlur={field.onBlur}
                placeholder="Full Name"
                aria-invalid={Boolean(errors.name)}
                className={textInputCls}
              />
            )}
          />
        </div>
        {errors.name && <p role="alert" className={errCls}>{errors.name.message}</p>}
      </div>

      <div>
        <div className={wrapperCls}>
          {isDesktop && (
            <FiMail className="absolute left-0 top-1/2 -translate-y-1/2 text-white/45" size={14} />
          )}
          <Controller
            control={form.control}
            name="email"
            render={({ field }) => (
              <input
                type="email"
                value={field.value}
                onChange={(e) => {
                  field.onChange(e);
                  form.clearErrors('root');
                }}
                onBlur={field.onBlur}
                placeholder="Email Address"
                aria-invalid={Boolean(errors.email)}
                className={textInputCls}
              />
            )}
          />
        </div>
        {errors.email && <p role="alert" className={errCls}>{errors.email.message}</p>}
      </div>

      <div>
        <div className={wrapperCls}>
          {isDesktop && (
            <FiLock className="absolute left-0 top-1/2 -translate-y-1/2 text-white/45" size={14} />
          )}
          <Controller
            control={form.control}
            name="password"
            render={({ field }) => (
              <input
                type={showPassword ? 'text' : 'password'}
                value={field.value}
                onChange={(e) => {
                  field.onChange(e);
                  form.clearErrors('root');
                }}
                onBlur={field.onBlur}
                placeholder="Create Password"
                aria-invalid={Boolean(errors.password)}
                className={
                  isDesktop
                    ? 'w-full pl-6 pr-11 py-1 bg-transparent text-xs sm:text-sm text-white placeholder:text-white/40 focus:outline-none'
                    : 'w-full pl-3.5 pr-12 py-2.5 rounded-xl bg-white/[0.06] border border-white/15 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#ef9c44]'
                }
              />
            )}
          />
          <button
            type="button"
            onClick={onTogglePassword}
            aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
            aria-pressed={showPassword}
            className={
              isDesktop
                ? 'absolute right-0 top-1/2 -translate-y-1/2 z-20 flex h-9 w-9 items-center justify-center rounded-full text-white/55 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ef9c44]/70 cursor-pointer transition-colors'
                : 'absolute right-2 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 items-center justify-center rounded-full text-white/60 hover:text-white active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ef9c44]/70 cursor-pointer transition-colors'
            }
          >
            {showPassword ? (
              <FiEyeOff size={isDesktop ? 16 : 18} />
            ) : (
              <FiEye size={isDesktop ? 16 : 18} />
            )}
          </button>
        </div>
        {errors.password && <p role="alert" className={errCls}>{errors.password.message}</p>}
      </div>

      {errors.root && (
        <p
          role="alert"
          className={
            isDesktop
              ? 'text-[11px] text-red-300 bg-red-500/15 border border-red-400/25 rounded-lg px-3 py-1.5'
              : 'text-xs text-red-300'
          }
        >
          {errors.root.message}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className={`btn-orange w-full py-2.5 rounded-full font-semibold text-white cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
          isDesktop ? 'text-xs sm:text-sm mt-2' : 'text-sm'
        }`}
      >
        {isSubmitting ? 'Memproses…' : 'Sign Up'}
      </button>

      {isDesktop && (
        <p className="text-[11px] text-white/55 text-center pt-1">
          Sudah punya akun?{' '}
          <button
            type="button"
            onClick={onSwitchToSignin}
            className="text-[#ef9c44] hover:underline font-medium cursor-pointer"
          >
            Login
          </button>
        </p>
      )}
    </form>
  );
}

export default SignUpForm;

