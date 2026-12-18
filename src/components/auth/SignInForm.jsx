import { Controller } from 'react-hook-form';
import { FiEye, FiEyeOff, FiLock, FiMail } from 'react-icons/fi';

function SignInForm({
  variant = 'desktop',
  form,
  errors,
  showPassword,
  onTogglePassword,
  isSubmitting,
  rememberedEmails = [],
  currentEmail = '',
  onSubmit,
  onSwitchToSignup,
}) {
  const isDesktop = variant === 'desktop';

  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <h2 className={isDesktop ? 'text-2xl font-bold text-white mb-3' : 'text-xl font-bold text-white'}>
        Login
      </h2>

      {!isDesktop && rememberedEmails.length > 0 && (
        <div>
          <p className="text-[10.5px] text-white/55 mb-1.5">Email terdaftar:</p>
          <div className="flex flex-wrap gap-1.5">
            {rememberedEmails.map((email) => (
              <button
                key={email}
                type="button"
                onClick={() => {
                  form.setValue('email', email, { shouldValidate: true });
                  form.clearErrors('root');
                }}
                className={`px-2.5 py-1 rounded-full text-[10.5px] border cursor-pointer ${
                  currentEmail.toLowerCase() === email
                    ? 'bg-[#e88a2e]/25 border-[#ef9c44] text-[#ffd49e]'
                    : 'bg-white/[0.06] border-white/15 text-white/75'
                }`}
              >
                {email}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <div
          className={
            isDesktop
              ? 'relative border-b border-white/25 focus-within:border-[#ef9c44] transition-colors pb-1.5'
              : 'relative'
          }
        >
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
                className={
                  isDesktop
                    ? 'w-full pl-6 pr-2 py-1 bg-transparent text-xs sm:text-sm text-white placeholder:text-white/40 focus:outline-none'
                    : 'w-full px-3.5 py-2.5 rounded-xl bg-white/[0.06] border border-white/15 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#ef9c44]'
                }
              />
            )}
          />
        </div>
        {errors.email && (
          <p role="alert" className={isDesktop ? 'text-[11px] text-red-300 mt-1' : 'text-xs text-red-300 mt-1'}>
            {errors.email.message}
          </p>
        )}
      </div>

      <div>
        <div
          className={
            isDesktop
              ? 'relative border-b border-white/25 focus-within:border-[#ef9c44] transition-colors pb-1.5'
              : 'relative'
          }
        >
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
                placeholder="Password"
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
        {errors.password && (
          <p role="alert" className={isDesktop ? 'text-[11px] text-red-300 mt-1' : 'text-xs text-red-300 mt-1'}>
            {errors.password.message}
          </p>
        )}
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
        {isSubmitting ? 'Memproses…' : 'Sign In'}
      </button>

      {isDesktop && (
        <>
          <p className="text-[11px] text-white/55 text-center pt-1">
            Belum punya akun?{' '}
            <button
              type="button"
              onClick={onSwitchToSignup}
              className="text-[#ef9c44] hover:underline font-medium cursor-pointer"
            >
              Sign Up
            </button>
          </p>
          <p className="text-[10px] text-white/40 text-center">
            Email <span className="text-white/65">@hrdmoi.com</span> masuk ke Dashboard HRD
          </p>
        </>
      )}
    </form>
  );
}

export default SignInForm;

