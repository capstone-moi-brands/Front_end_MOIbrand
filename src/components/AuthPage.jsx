import { useState } from 'react';
import { motion } from 'framer-motion';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { FiArrowLeft } from 'react-icons/fi';

import { authApi, extractUser } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { loginSchema, signupSchema } from '../schemas/authSchema';
import { readStorageJson, writeStorageJson } from '../utils/storage';
import ThemeSwitch from './ThemeSwitch';
import MoiBrandMark from './MoiBrandMark';
import SignInForm from './auth/SignInForm';
import SignUpForm from './auth/SignUpForm';
import AuthOverlayPanel from './auth/AuthOverlayPanel';

const REMEMBERED_EMAILS_KEY = 'moi_fresh_remembered_emails_v1';

function loadRememberedEmails() {
  const list = readStorageJson(REMEMBERED_EMAILS_KEY, [], Array.isArray);
  return list.map(String).filter(Boolean);
}

function saveRememberedEmail(email) {
  const clean = String(email || '').trim().toLowerCase();
  if (!clean) return;
  const next = [clean, ...loadRememberedEmails().filter((item) => item !== clean)].slice(0, 6);
  writeStorageJson(REMEMBERED_EMAILS_KEY, next);
}

function AuthPage({ initialMode = 'signin', onBack, onAuthSuccess }) {
  const { isLight } = useTheme();
  const [mode, setMode] = useState(initialMode);
  const [rememberedEmails, setRememberedEmails] = useState(loadRememberedEmails);
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [showSignupPass, setShowSignupPass] = useState(false);

  const loginForm = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: loadRememberedEmails()[0] || '', password: '' },
  });

  const signupForm = useForm({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: '', email: '', password: '' },
  });

  const isSubmitting = loginForm.formState.isSubmitting || signupForm.formState.isSubmitting;
  const currentLoginEmail = useWatch({ control: loginForm.control, name: 'email' }) || '';

  const switchMode = (nextMode) => {
    setMode(nextMode);
    loginForm.clearErrors();
    signupForm.clearErrors();
  };

  const onLoginSubmit = async (values) => {
    try {
      const result = await authApi.login({ email: values.email, password: values.password });
      saveRememberedEmail(values.email);
      setRememberedEmails(loadRememberedEmails());
      onAuthSuccess(extractUser(result) || { email: values.email });
    } catch (submitError) {
      loginForm.setError('root', {
        message: submitError?.message || 'Gagal masuk. Periksa kembali email & password kamu.',
      });
    }
  };

  const onSignupSubmit = async (values) => {
    try {
      const result = await authApi.register({ name: values.name, email: values.email, password: values.password });
      saveRememberedEmail(values.email);
      setRememberedEmails(loadRememberedEmails());
      loginForm.setValue('email', values.email);
      onAuthSuccess(extractUser(result) || { name: values.name, email: values.email });
    } catch (submitError) {
      signupForm.setError('root', {
        message: submitError?.message || 'Gagal mendaftar. Silakan coba lagi.',
      });
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#080b06] text-white flex flex-col justify-between">
      <div
        className="absolute inset-0 pointer-events-none transition-all duration-500"
        style={{
          background: isLight
            ? 'radial-gradient(ellipse 65% 60% at 18% 88%, rgba(244, 114, 30, 0.2) 0%, transparent 62%), radial-gradient(ellipse 65% 58% at 82% 18%, rgba(77, 96, 128, 0.22) 0%, transparent 64%), radial-gradient(ellipse 40% 40% at 50% 50%, rgba(0, 174, 239, 0.08) 0%, transparent 70%), linear-gradient(135deg, #F5EDE4 0%, #E9D9CA 52%, #E2CFC0 100%)'
            : 'radial-gradient(ellipse 65% 60% at 18% 88%, rgba(92, 50, 16, 0.55) 0%, transparent 62%), radial-gradient(ellipse 65% 58% at 82% 18%, rgba(34, 62, 22, 0.58) 0%, transparent 64%), linear-gradient(135deg, #091007 0%, #14120c 50%, #070604 100%)',
        }}
      />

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

      <main className="relative z-20 flex-1 max-w-[1260px] w-full mx-auto px-6 sm:px-10 py-6 flex items-center justify-center">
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
          <div className="hidden md:block relative h-[400px] w-full overflow-hidden">
            <motion.div
              animate={{ opacity: mode === 'signin' ? 1 : 0, x: mode === 'signin' ? 0 : -24 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className={`absolute inset-y-0 left-0 w-1/2 p-8 flex flex-col justify-center ${
                mode === 'signin' ? 'pointer-events-auto z-10' : 'pointer-events-none z-0'
              }`}
            >
              <SignInForm
                variant="desktop"
                form={loginForm}
                errors={mode === 'signin' ? loginForm.formState.errors : { ...loginForm.formState.errors, root: undefined }}
                showPassword={showLoginPass}
                onTogglePassword={() => setShowLoginPass((p) => !p)}
                isSubmitting={isSubmitting}
                onSubmit={onLoginSubmit}
                onSwitchToSignup={() => switchMode('signup')}
              />
            </motion.div>

            <motion.div
              animate={{ opacity: mode === 'signup' ? 1 : 0, x: mode === 'signup' ? 0 : 24 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className={`absolute inset-y-0 right-0 w-1/2 p-8 flex flex-col justify-center ${
                mode === 'signup' ? 'pointer-events-auto z-10' : 'pointer-events-none z-0'
              }`}
            >
              <SignUpForm
                variant="desktop"
                form={signupForm}
                errors={mode === 'signup' ? signupForm.formState.errors : { ...signupForm.formState.errors, root: undefined }}
                showPassword={showSignupPass}
                onTogglePassword={() => setShowSignupPass((p) => !p)}
                isSubmitting={isSubmitting}
                onSubmit={onSignupSubmit}
                onSwitchToSignin={() => switchMode('signin')}
              />
            </motion.div>

            <AuthOverlayPanel mode={mode} isLight={isLight} onSwitchMode={switchMode} />
          </div>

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
              <SignInForm
                variant="mobile"
                form={loginForm}
                errors={loginForm.formState.errors}
                showPassword={showLoginPass}
                onTogglePassword={() => setShowLoginPass((p) => !p)}
                isSubmitting={isSubmitting}
                rememberedEmails={rememberedEmails}
                currentEmail={currentLoginEmail}
                onSubmit={onLoginSubmit}
              />
            ) : (
              <SignUpForm
                variant="mobile"
                form={signupForm}
                errors={signupForm.formState.errors}
                showPassword={showSignupPass}
                onTogglePassword={() => setShowSignupPass((p) => !p)}
                isSubmitting={isSubmitting}
                onSubmit={onSignupSubmit}
              />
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
