import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiLock, FiX } from 'react-icons/fi';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import VariantsDetailSection from './components/VariantsDetailSection';
import AboutMoiSection from './components/AboutMoiSection';
import TeamSection from './components/TeamSection';
import AuthPage from './components/AuthPage';
import DashboardPage from './components/DashboardPage';
import HRDDashboardPage from './components/HRDDashboardPage';
import AIChatPage from './components/AIChatPage';
import products from './data/products';
import { isHrdUser } from './data/jobs';
import { authApi, extractUser } from './services/api';

function App() {
  // Default to index 2 ('Kopi Buah') so initial load matches the primary hero mockup
  const [activeIndex, setActiveIndex] = useState(2);
  const [isAutoPlay, setIsAutoPlay] = useState(true);
  const [authModal, setAuthModal] = useState({ open: false, mode: 'signin' });
  const [showDashboard, setShowDashboard] = useState(false);
  const [previewApplicantPortal, setPreviewApplicantPortal] = useState(false);
  const [showAI, setShowAI] = useState(false);
  const [user, setUser] = useState(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [loginPromptOpen, setLoginPromptOpen] = useState(false);
  const resumeTimerRef = useRef(null);

  const nextSlide = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % products.length);
  }, []);

  // Restore sesi login saat reload dari backend (GET /api/auth/user).
  // Sesi dikirim otomatis via HttpOnly cookie (credentials: 'include').
  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      try {
        const result = await authApi.me();
        if (active) setUser(extractUser(result));
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setSessionLoading(false);
      }
    };

    restoreSession();
    return () => {
      active = false;
    };
  }, []);

  // Gentle auto-play every 6 seconds when user is not actively switching
  useEffect(() => {
    if (!isAutoPlay) return undefined;
    const interval = setInterval(nextSlide, 6000);
    return () => clearInterval(interval);
  }, [isAutoPlay, nextSlide]);

  // Keyboard arrow navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev + 1) % products.length);
        setIsAutoPlay(false);
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev - 1 + products.length) % products.length);
        setIsAutoPlay(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, []);

  const handleSelectProduct = useCallback((index) => {
    setActiveIndex(index);
    setIsAutoPlay(false);
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => setIsAutoPlay(true), 12000);
  }, []);

  const handleOpenLowongan = useCallback(() => {
    if (user) {
      setPreviewApplicantPortal(false);
      setShowDashboard(true);
    } else {
      setLoginPromptOpen(true);
    }
  }, [user]);

  const handleSignOut = useCallback(async () => {
    // Hapus sesi di server (POST /api/auth/logout) sebelum membersihkan state user.
    try {
      await authApi.logout();
    } catch {
      // Abaikan error jaringan — state lokal tetap dibersihkan.
    }
    setUser(null);
    setPreviewApplicantPortal(false);
    setShowDashboard(false);
    setAuthModal((prev) => ({ ...prev, open: false }));
  }, []);

  useEffect(() => {
    if (!loginPromptOpen) return undefined;
    const timer = setTimeout(() => setLoginPromptOpen(false), 5000);
    return () => clearTimeout(timer);
  }, [loginPromptOpen]);

  if (sessionLoading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#080b06] text-white">
        <div className="flex flex-col items-center gap-3">
          <span className="w-8 h-8 rounded-full border-2 border-white/20 border-t-[#ef9c44] animate-spin" />
          <p className="text-xs text-white/70">Memuat sesi login…</p>
        </div>
      </div>
    );
  }

  if (authModal.open) {
    return (
      <AuthPage
        initialMode={authModal.mode}
        onBack={() => setAuthModal((prev) => ({ ...prev, open: false }))}
        onAuthSuccess={(userData) => {
          setUser(userData);
          setAuthModal((prev) => ({ ...prev, open: false }));
          setPreviewApplicantPortal(false);
          setShowDashboard(true);
        }}
      />
    );
  }

  if (showDashboard) {
    const isHrd = isHrdUser(user);
    if (isHrd && !previewApplicantPortal) {
      return (
        <HRDDashboardPage
          user={user}
          onBackHome={() => setShowDashboard(false)}
          onOpenApplicantPortal={() => setPreviewApplicantPortal(true)}
          onSignOut={handleSignOut}
        />
      );
    }

    return (
      <DashboardPage
        user={user}
        onBackHome={() => {
          setPreviewApplicantPortal(false);
          setShowDashboard(false);
        }}
        onBackToHRD={isHrd ? () => setPreviewApplicantPortal(false) : undefined}
        onSignOut={handleSignOut}
      />
    );
  }

  return (
    <div className="relative w-full overflow-hidden" style={{ height: '100dvh' }}>
      {/* Landing Page — slides left when showAI */}
      <motion.div
        animate={{ x: showAI ? '-100%' : '0%' }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 w-full overflow-y-auto bg-[#0a0d07] text-white"
      >
        <Navbar
          user={user}
          onOpenAuth={(mode) => setAuthModal({ open: true, mode })}
          onOpenDashboard={handleOpenLowongan}
          onOpenAI={() => setShowAI(true)}
          onSignOut={handleSignOut}
        />

        <main>
          <Hero
            products={products}
            activeIndex={activeIndex}
            onThumbnailClick={handleSelectProduct}
          />

          <VariantsDetailSection
            products={products}
            activeIndex={activeIndex}
            onSelectVariant={handleSelectProduct}
          />

          <AboutMoiSection />

          <TeamSection />
        </main>
      </motion.div>

      {/* AI Chat Page — slides in from the right */}
      <motion.div
        animate={{ x: showAI ? '0%' : '100%' }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 w-full"
      >
        <AIChatPage onClose={() => setShowAI(false)} user={user} />
      </motion.div>

      {/* Glassy WhatsApp-style Toast Notification when clicking Lowongan while logged out */}
      <AnimatePresence>
        {loginPromptOpen && (
          <motion.div
            initial={{ opacity: 0, y: -18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14, scale: 0.96 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-20 right-4 sm:right-6 z-[70] w-[calc(100%-2rem)] max-w-[360px] rounded-2xl p-3.5 text-white overflow-hidden"
            style={{
              background:
                'linear-gradient(145deg, rgba(22, 28, 17, 0.78) 0%, rgba(12, 15, 9, 0.72) 100%)',
              backdropFilter: 'blur(24px)',
              WebkitBackdropFilter: 'blur(24px)',
              border: '1px solid rgba(255,255,255,0.16)',
              boxShadow:
                '0 16px 40px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.18)',
            }}
          >
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#6fb34c] to-[#e88a2e] flex items-center justify-center shrink-0 shadow-sm mt-0.5">
                <FiLock size={15} className="text-white" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[12px] text-white/85 leading-snug">
                    Silakan Sign In atau Sign Up dulu untuk membuka lowongan &amp; melamar kerja.
                  </p>
                  <button
                    type="button"
                    onClick={() => setLoginPromptOpen(false)}
                    aria-label="Tutup notifikasi"
                    className="text-white/50 hover:text-white transition-colors cursor-pointer shrink-0"
                  >
                    <FiX size={14} />
                  </button>
                </div>

                <div className="flex items-center gap-2 mt-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setLoginPromptOpen(false);
                      setAuthModal({ open: true, mode: 'signin' });
                    }}
                    className="btn-glass px-3 py-1 rounded-full text-[11px] font-medium text-white cursor-pointer"
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginPromptOpen(false);
                      setAuthModal({ open: true, mode: 'signup' });
                    }}
                    className="btn-orange px-3 py-1 rounded-full text-[11px] font-semibold text-white cursor-pointer"
                  >
                    Sign Up
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
