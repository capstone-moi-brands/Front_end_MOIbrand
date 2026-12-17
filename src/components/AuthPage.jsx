import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FiArrowLeft,
  FiArrowRight,
  FiEye,
  FiEyeOff,
  FiLock,
  FiMail,
  FiUser,
} from 'react-icons/fi';

import { authApi, extractUser } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import ThemeSwitch from './ThemeSwitch';
import MoiBrandMark from './MoiBrandMark';

// Daftar email yang pernah dipakai login (hanya email, untuk auto-fill & shortcut di UI)
const REMEMBERED_EMAILS_KEY = 'moi_fresh_remembered_emails_v1';

function loadRememberedEmails() {
  try {
    const raw = localStorage.getItem(REMEMBERED_EMAILS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map(String).filter(Boolean) : [];
  } catch {
    return [];
  }
}

function saveRememberedEmail(email) {
  try {
    const clean = String(email || '').trim().toLowerCase();
    if (!clean) return;
    const next = [clean, ...loadRememberedEmails().filter((item) => item !== clean)].slice(0, 6);
    localStorage.setItem(REMEMBERED_EMAILS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

function AuthPage({ initialMode = 'signin', onBack, onAuthSuccess }) {
  const { isLight } = useTheme();
  const [mode, setMode] = useState(initialMode);
  const [rememberedEmails, setRememberedEmails] = useState(loadRememberedEmails);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sign In fields (auto-fill with the most recent remembered email)
  const [loginEmail, setLoginEmail] = useState(() => loadRememberedEmails()[0] || '');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);

  // Sign Up fields
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [showSignupPass, setShowSignupPass] = useState(false);

  const [error, setError] = useState('');

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = loginEmail.trim().toLowerCase();
    if (!cleanEmail || !loginPassword.trim()) {
      setError('Email dan password wajib diisi.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    try {
      const result = await authApi.login({ email: cleanEmail, password: loginPassword });
      saveRememberedEmail(cleanEmail);
      setRememberedEmails(loadRememberedEmails());
      onAuthSuccess(extractUser(result) || { email: cleanEmail });
    } catch (submitError) {
      setError(submitError?.message || 'Gagal masuk. Periksa kembali email & password kamu.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = signupEmail.trim().toLowerCase();
    if (!signupName.trim() || !cleanEmail || !signupPassword.trim()) {
      setError('Nama, email, dan password wajib diisi.');
      return;
    }
    if (signupPassword.length < 6) {
      setError('Password minimal 6 karakter.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    try {
      const result = await authApi.register({
        name: signupName.trim(),
        email: cleanEmail,
        password: signupPassword,
      });
      saveRememberedEmail(cleanEmail);
      setRememberedEmails(loadRememberedEmails());
      setLoginEmail(cleanEmail);
      onAuthSuccess(extractUser(result) || { name: signupName.trim(), email: cleanEmail });
    } catch (submitError) {
      setError(submitError?.message || 'Gagal mendaftar. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#080b06] text-white flex flex-col justify-between">
      {/* Green & Espresso Brown MOI Fresh Ambient Room Background */}
      <div
        className="absolute inset-0 pointer-events-none transition-all duration-500"
        style={{
          background: isLight
            ? 'radial-gradient(ellipse 65% 60% at 18% 88%, rgba(244, 114, 30, 0.2) 0%, transparent 62%), radial-gradient(ellipse 65% 58% at 82% 18%, rgba(77, 96, 128, 0.22) 0%, transparent 64%), radial-gradient(ellipse 40% 40% at 50% 50%, rgba(0, 174, 239, 0.08) 0%, transparent 70%), linear-gradient(135deg, #F5EDE4 0%, #E9D9CA 52%, #E2CFC0 100%)'
            : 'radial-gradient(ellipse 65% 60% at 18% 88%, rgba(92, 50, 16, 0.55) 0%, transparent 62%), radial-gradient(ellipse 65% 58% at 82% 18%, rgba(34, 62, 22, 0.58) 0%, transparent 64%), linear-gradient(135deg, #091007 0%, #14120c 50%, #070604 100%)',
        }}
      />

      {/* Top Bar */}
      <header className="relative z-30 max-w-[1360px] w-full mx-auto px-6 sm:px-10 py-5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="btn-glass inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium text-white cursor-pointer"
        >
          <FiArrowLeft size={15} />
          Kembali ke MOI Fresh
        </button>

        <div className="flex items-center gap-3">
          <ThemeSwitch size="sm" />
          <MoiBrandMark size="sm" />
        </div>
      </header>

      {/* Main Stage */}
      <main className="relative z-20 flex-1 max-w-[1260px] w-full mx-auto px-6 sm:px-10 py-6 flex items-center justify-center">
        {/* Glassy Login Form V2 with Sliding Overlay Panel */}
        <motion.div
          initial={{ opacity: 0, y: 14, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full max-w-[680px] rounded-3xl overflow-hidden border border-white/20 backdrop-blur-xl will-change-transform"
          style={{
            background: isLight
              ? 'linear-gradient(135deg, rgba(253, 249, 244, 0.94) 0%, rgba(244, 232, 220, 0.9) 55%, rgba(233, 217, 202, 0.92) 100%)'
              : 'linear-gradient(135deg, rgba(38, 62, 26, 0.38) 0%, rgba(28, 22, 16, 0.62) 52%, rgba(92, 48, 16, 0.38) 100%)',
            boxShadow: isLight
              ? '0 26px 68px rgba(77, 96, 128, 0.18), inset 0 1.5px 1px rgba(255, 255, 255, 0.95)'
              : '0 28px 80px rgba(0, 0, 0, 0.72), inset 0 1.5px 1px rgba(255, 255, 255, 0.28)',
          }}
        >
              {/* Desktop Sliding 2-Panel Layout */}
              <div className="hidden md:block relative h-[400px] w-full overflow-hidden">
                {/* LEFT HALF: Sign In Form */}
                <motion.div
                  animate={{
                    opacity: mode === 'signin' ? 1 : 0,
                    x: mode === 'signin' ? 0 : -24,
                  }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className={`absolute inset-y-0 left-0 w-1/2 p-8 flex flex-col justify-center ${
                    mode === 'signin' ? 'pointer-events-auto z-10' : 'pointer-events-none z-0'
                  }`}
                >
                  <h2 className="text-2xl font-bold text-white mb-3">Login</h2>

                  {rememberedEmails.length > 0 && (
                    <div className="mb-3.5">
                      <p className="text-[10.5px] text-white/55 mb-1.5">Email terdaftar:</p>
                      <div className="flex flex-wrap gap-1.5">
                        {rememberedEmails.map((email) => (
                          <button
                            key={email}
                            type="button"
                            onClick={() => {
                              setLoginEmail(email);
                              setError('');
                            }}
                            className={`px-2.5 py-1 rounded-full text-[10.5px] border transition-colors cursor-pointer ${
                              loginEmail.toLowerCase() === email
                                ? 'bg-[#e88a2e]/25 border-[#ef9c44] text-[#ffd49e]'
                                : 'bg-white/[0.06] border-white/15 text-white/75 hover:text-white'
                            }`}
                          >
                            {email}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <form onSubmit={handleLoginSubmit} className="space-y-4">
                    <div className="relative border-b border-white/25 focus-within:border-[#ef9c44] transition-colors pb-1.5">
                      <FiMail className="absolute left-0 top-1/2 -translate-y-1/2 text-white/45" size={14} />
                      <input
                        type="email"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="Email Address"
                        className="w-full pl-6 pr-2 py-1 bg-transparent text-xs sm:text-sm text-white placeholder:text-white/40 focus:outline-none"
                      />
                    </div>

                    <div className="relative border-b border-white/25 focus-within:border-[#ef9c44] transition-colors pb-1.5">
                      <FiLock className="absolute left-0 top-1/2 -translate-y-1/2 text-white/45" size={14} />
                      <input
                        type={showLoginPass ? 'text' : 'password'}
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="Password"
                        className="w-full pl-6 pr-11 py-1 bg-transparent text-xs sm:text-sm text-white placeholder:text-white/40 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPass((p) => !p)}
                        aria-label={showLoginPass ? 'Sembunyikan password' : 'Tampilkan password'}
                        aria-pressed={showLoginPass}
                        className="absolute right-0 top-1/2 -translate-y-1/2 z-20 flex h-9 w-9 items-center justify-center rounded-full text-white/55 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ef9c44]/70 cursor-pointer transition-colors"
                      >
                        {showLoginPass ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                      </button>
                    </div>

                    {error && mode === 'signin' && (
                      <p className="text-[11px] text-red-300 bg-red-500/15 border border-red-400/25 rounded-lg px-3 py-1.5">
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="btn-orange w-full py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white cursor-pointer mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? 'Memproses…' : 'Sign In'}
                    </button>

                    <p className="text-[11px] text-white/55 text-center pt-1">
                      Belum punya akun?{' '}
                      <button
                        type="button"
                        onClick={() => switchMode('signup')}
                        className="text-[#ef9c44] hover:underline font-medium cursor-pointer"
                      >
                        Sign Up
                      </button>
                    </p>
                    <p className="text-[10px] text-white/40 text-center">
                      Email <span className="text-white/65">@hrdmoi.com</span> masuk ke Dashboard HRD
                    </p>
                  </form>
                </motion.div>

                {/* RIGHT HALF: Create Account Form */}
                <motion.div
                  animate={{
                    opacity: mode === 'signup' ? 1 : 0,
                    x: mode === 'signup' ? 0 : 24,
                  }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className={`absolute inset-y-0 right-0 w-1/2 p-8 flex flex-col justify-center ${
                    mode === 'signup' ? 'pointer-events-auto z-10' : 'pointer-events-none z-0'
                  }`}
                >
                  <h2 className="text-2xl font-bold text-white mb-4">Create Account</h2>
                  <form onSubmit={handleSignupSubmit} className="space-y-3.5">
                    <div className="relative border-b border-white/25 focus-within:border-[#ef9c44] transition-colors pb-1.5">
                      <FiUser className="absolute left-0 top-1/2 -translate-y-1/2 text-white/45" size={14} />
                      <input
                        type="text"
                        value={signupName}
                        onChange={(e) => setSignupName(e.target.value)}
                        placeholder="Full Name"
                        className="w-full pl-6 pr-2 py-1 bg-transparent text-xs sm:text-sm text-white placeholder:text-white/40 focus:outline-none"
                      />
                    </div>

                    <div className="relative border-b border-white/25 focus-within:border-[#ef9c44] transition-colors pb-1.5">
                      <FiMail className="absolute left-0 top-1/2 -translate-y-1/2 text-white/45" size={14} />
                      <input
                        type="email"
                        value={signupEmail}
                        onChange={(e) => setSignupEmail(e.target.value)}
                        placeholder="Email Address"
                        className="w-full pl-6 pr-2 py-1 bg-transparent text-xs sm:text-sm text-white placeholder:text-white/40 focus:outline-none"
                      />
                    </div>

                    <div className="relative border-b border-white/25 focus-within:border-[#ef9c44] transition-colors pb-1.5">
                      <FiLock className="absolute left-0 top-1/2 -translate-y-1/2 text-white/45" size={14} />
                      <input
                        type={showSignupPass ? 'text' : 'password'}
                        value={signupPassword}
                        onChange={(e) => setSignupPassword(e.target.value)}
                        placeholder="Create Password"
                        className="w-full pl-6 pr-11 py-1 bg-transparent text-xs sm:text-sm text-white placeholder:text-white/40 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignupPass((p) => !p)}
                        aria-label={showSignupPass ? 'Sembunyikan password' : 'Tampilkan password'}
                        aria-pressed={showSignupPass}
                        className="absolute right-0 top-1/2 -translate-y-1/2 z-20 flex h-9 w-9 items-center justify-center rounded-full text-white/55 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ef9c44]/70 cursor-pointer transition-colors"
                      >
                        {showSignupPass ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                      </button>
                    </div>

                    {error && mode === 'signup' && (
                      <p className="text-[11px] text-red-300 bg-red-500/15 border border-red-400/25 rounded-lg px-3 py-1.5">
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="btn-orange w-full py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white cursor-pointer mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? 'Memproses…' : 'Sign Up'}
                    </button>

                    <p className="text-[11px] text-white/55 text-center pt-1">
                      Sudah punya akun?{' '}
                      <button
                        type="button"
                        onClick={() => switchMode('signin')}
                        className="text-[#ef9c44] hover:underline font-medium cursor-pointer"
                      >
                        Login
                      </button>
                    </p>
                  </form>
                </motion.div>

                {/* SLIDING GLASSY OVERLAY PANEL (slides smoothly left <-> right) */}
                <motion.div
                  animate={{ x: mode === 'signin' ? '100%' : '0%' }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  data-keep-white={isLight ? 'true' : undefined}
                  className="absolute inset-y-0 left-0 w-1/2 z-20 p-8 flex flex-col justify-center overflow-hidden border-white/20 will-change-transform"
                  style={{
                    background: isLight
                      ? 'linear-gradient(145deg, #566B8F 0%, #4D6080 56%, #394965 100%)'
                      : 'linear-gradient(145deg, rgba(42, 74, 28, 0.65) 0%, rgba(28, 22, 14, 0.78) 50%, rgba(108, 56, 18, 0.68) 100%)',
                    backdropFilter: 'blur(20px)',
                    borderLeft:
                      mode === 'signin'
                        ? isLight
                          ? '1.5px solid rgba(255, 255, 255, 0.22)'
                          : '1.5px solid rgba(255,255,255,0.22)'
                        : 'none',
                    borderRight:
                      mode === 'signup'
                        ? isLight
                          ? '1.5px solid rgba(255, 255, 255, 0.22)'
                          : '1.5px solid rgba(255,255,255,0.22)'
                        : 'none',
                  }}
                >
                  {/* Subtle diagonal specular highlight inside sliding glass */}
                  <div
                    className="absolute -inset-y-10 -left-12 w-28 bg-white/[0.08] pointer-events-none"
                    style={{ transform: 'skewX(-12deg)' }}
                  />

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`overlay-${mode}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25 }}
                      className="relative z-10"
                    >
                      <h2 className="text-3xl font-extrabold tracking-tight text-white uppercase leading-[1.1]">
                        {mode === 'signin' ? (
                          <>
                            HELLO,
                            <br />
                            FRIEND!
                          </>
                        ) : (
                          <>
                            WELCOME
                            <br />
                            BACK!
                          </>
                        )}
                      </h2>
                      <p className="text-xs text-white/80 leading-relaxed mt-3 mb-6 max-w-[230px]">
                        {mode === 'signin'
                          ? 'Belum punya akun MOI Fresh? Daftar sekarang untuk menikmati kesegaran alami setiap hari.'
                          : 'Sudah menjadi member? Silakan login dengan akun MOI Fresh kamu.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => switchMode(mode === 'signin' ? 'signup' : 'signin')}
                        className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer transition-all ${
                          isLight
                            ? 'bg-[#E9D9CA] text-[#223047] hover:bg-[#F5EDE4] shadow-[0_8px_20px_rgba(24,34,54,0.24)] border border-white/45'
                            : 'btn-glass text-white'
                        }`}
                      >
                        {mode === 'signin' ? 'Create Account' : 'Sign In'}
                        <FiArrowRight size={14} />
                      </button>
                    </motion.div>
                  </AnimatePresence>
                </motion.div>
              </div>

              {/* Mobile Compact Stacked Layout */}
              <div className="md:hidden p-6">
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-white/[0.06] border border-white/10 mb-5">
                  <button
                    type="button"
                    onClick={() => switchMode('signin')}
                    className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                      mode === 'signin' ? 'btn-orange text-white' : 'text-white/65'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                      mode === 'signup' ? 'btn-orange text-white' : 'text-white/65'
                    }`}
                  >
                    Sign Up
                  </button>
                </div>

                {mode === 'signin' ? (
                  <form onSubmit={handleLoginSubmit} className="space-y-4">
                    <h2 className="text-xl font-bold text-white">Login</h2>
                    {rememberedEmails.length > 0 && (
                      <div>
                        <p className="text-[10.5px] text-white/55 mb-1.5">Email terdaftar:</p>
                        <div className="flex flex-wrap gap-1.5">
                          {rememberedEmails.map((email) => (
                            <button
                              key={email}
                              type="button"
                              onClick={() => {
                                setLoginEmail(email);
                                setError('');
                              }}
                              className={`px-2.5 py-1 rounded-full text-[10.5px] border cursor-pointer ${
                                loginEmail.toLowerCase() === email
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
                    <input
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="Email Address"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.06] border border-white/15 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#ef9c44]"
                    />
                    <div className="relative">
                      <input
                        type={showLoginPass ? 'text' : 'password'}
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="Password"
                        className="w-full pl-3.5 pr-12 py-2.5 rounded-xl bg-white/[0.06] border border-white/15 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#ef9c44]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPass((p) => !p)}
                        aria-label={showLoginPass ? 'Sembunyikan password' : 'Tampilkan password'}
                        aria-pressed={showLoginPass}
                        className="absolute right-2 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 items-center justify-center rounded-full text-white/60 hover:text-white active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ef9c44]/70 cursor-pointer transition-colors"
                      >
                        {showLoginPass ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                      </button>
                    </div>
                    {error && <p className="text-xs text-red-300">{error}</p>}
                    <button type="submit" disabled={isSubmitting} className="btn-orange w-full py-2.5 rounded-full text-sm font-semibold text-white disabled:opacity-60 disabled:cursor-not-allowed">
                      {isSubmitting ? 'Memproses…' : 'Sign In'}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleSignupSubmit} className="space-y-3.5">
                    <h2 className="text-xl font-bold text-white">Create Account</h2>
                    <input
                      type="text"
                      value={signupName}
                      onChange={(e) => setSignupName(e.target.value)}
                      placeholder="Full Name"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.06] border border-white/15 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#ef9c44]"
                    />
                    <input
                      type="email"
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      placeholder="Email Address"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.06] border border-white/15 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#ef9c44]"
                    />
                    <div className="relative">
                      <input
                        type={showSignupPass ? 'text' : 'password'}
                        value={signupPassword}
                        onChange={(e) => setSignupPassword(e.target.value)}
                        placeholder="Create Password"
                        className="w-full pl-3.5 pr-12 py-2.5 rounded-xl bg-white/[0.06] border border-white/15 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#ef9c44]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignupPass((p) => !p)}
                        aria-label={showSignupPass ? 'Sembunyikan password' : 'Tampilkan password'}
                        aria-pressed={showSignupPass}
                        className="absolute right-2 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 items-center justify-center rounded-full text-white/60 hover:text-white active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ef9c44]/70 cursor-pointer transition-colors"
                      >
                        {showSignupPass ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                      </button>
                    </div>
                    {error && <p className="text-xs text-red-300">{error}</p>}
                    <button type="submit" disabled={isSubmitting} className="btn-orange w-full py-2.5 rounded-full text-sm font-semibold text-white disabled:opacity-60 disabled:cursor-not-allowed">
                      {isSubmitting ? 'Memproses…' : 'Sign Up'}
                    </button>
                  </form>
                )}
              </div>
            </motion.div>
      </main>

      <div className="relative z-20 py-3 text-center text-[11px] text-white/35">
        MOI Fresh · Glassy Auth
      </div>
    </div>
  );
}

export default AuthPage;
