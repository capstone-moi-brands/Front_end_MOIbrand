import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMenu, FiX, FiLogOut, FiUser, FiZap } from 'react-icons/fi';

const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'Varian & Manfaat', href: '#menu' },
  { label: 'Tentang MOI', href: '#tentang-moi' },
  { label: 'Tim Kami', href: '#tentang-kami' },
];

function MoiFreshLogo() {
  return (
    <a href="#home" className="inline-flex items-center select-none group">
      <span className="relative inline-flex items-baseline text-[24px] md:text-[26px] font-bold tracking-tight text-white">
        <span>MO</span>
        <span className="relative inline-block">
          <span>I</span>
          <svg
            viewBox="0 0 28 20"
            className="absolute -top-[10px] -left-[5px] w-[22px] h-[16px] pointer-events-none transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M11 15C6.5 14.5 3.5 10.8 4 6.5C8 6.8 11.4 10 11 15Z"
              fill="#6fb34c"
            />
            <path
              d="M12.5 15.5C12.2 9.5 16.4 4.2 22.8 4.2C23.1 10.2 18.8 15.2 12.5 15.5Z"
              fill="#e68944"
            />
          </svg>
        </span>
      </span>
      <span
        className="ml-1.5 text-[24px] md:text-[26px] font-normal tracking-tight"
        style={{ color: '#df8d57' }}
      >
        Fresh
      </span>
    </a>
  );
}

function Navbar({ user, onOpenAuth, onOpenDashboard, onSignOut, onOpenAI }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <motion.nav
      initial={{ y: -36, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-[#0b0e08]/85 backdrop-blur-md border-b border-white/[0.06] shadow-[0_8px_30px_rgba(0,0,0,0.45)]'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 py-4 flex items-center justify-between">
        <MoiFreshLogo />

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-7">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-[13.5px] font-normal text-white/85 hover:text-white transition-colors duration-200 relative group"
            >
              {link.label}
              <span className="absolute -bottom-1.5 left-0 w-0 h-[1.5px] bg-[#e88a2e] rounded-full transition-all duration-300 group-hover:w-full" />
            </a>
          ))}

          <button
            type="button"
            onClick={onOpenDashboard}
            className="text-[13.5px] font-normal text-white/85 hover:text-white transition-colors duration-200 relative group cursor-pointer"
          >
            Lowongan
            <span className="absolute -bottom-1.5 left-0 w-0 h-[1.5px] bg-[#e88a2e] rounded-full transition-all duration-300 group-hover:w-full" />
          </button>

          {/* AI Button */}
          <button
            type="button"
            onClick={onOpenAI}
            aria-label="Buka MOI AI"
            className="btn-glass relative flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-white/90 hover:text-white cursor-pointer group"
          >
            <div className="w-4 h-4 rounded-full bg-gradient-to-br from-[#6fb34c] to-[#e88a2e] flex items-center justify-center">
              <FiZap size={9} className="text-white" />
            </div>
            <span className="text-[12.5px] font-semibold tracking-wide">AI</span>
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-[#6fb34c] shadow-[0_0_6px_rgba(111,179,76,0.8)] animate-pulse" />
          </button>

          {/* Auth Buttons */}
          {user ? (
            <div className="flex items-center gap-2.5 pl-2 border-l border-white/15">
              <button
                type="button"
                onClick={onOpenDashboard}
                className="btn-orange px-3.5 py-1.5 rounded-full text-xs font-semibold text-white cursor-pointer"
              >
                Dashboard
              </button>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.07] border border-white/15 text-xs font-medium text-white backdrop-blur-md">
                <FiUser size={13} className="text-[#ef9c44]" />
                {user.name}
              </span>
              <button
                type="button"
                onClick={onSignOut}
                title="Sign Out"
                className="btn-glass p-2 rounded-full text-white/80 hover:text-white cursor-pointer"
              >
                <FiLogOut size={15} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2.5 pl-2 border-l border-white/15">
              <button
                type="button"
                onClick={() => onOpenAuth('signin')}
                className="btn-glass px-4 py-1.5 rounded-full text-[12.5px] font-medium text-white/95 hover:text-white cursor-pointer"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="btn-orange px-4 py-1.5 rounded-full text-[12.5px] font-semibold text-white cursor-pointer"
              >
                Sign Up
              </button>
            </div>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="flex md:hidden items-center gap-4">
          <button
            type="button"
            onClick={onOpenAI}
            aria-label="Buka MOI AI"
            className="relative flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 border border-white/20 text-white/90"
          >
            <FiZap size={13} className="text-[#6fb34c]" />
            <span className="text-[11px] font-semibold">AI</span>
            <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-[#6fb34c] animate-pulse" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="text-white p-1"
          >
            {mobileOpen ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28 }}
            className="md:hidden overflow-hidden bg-[#0e120a]/95 backdrop-blur-xl border-t border-white/10"
          >
            <div className="px-6 py-4 flex flex-col gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-3 text-sm text-white/85 hover:text-[#e88a2e] transition-colors border-b border-white/[0.06]"
                >
                  {link.label}
                </a>
              ))}

              <button
                type="button"
                onClick={() => {
                  onOpenDashboard();
                  setMobileOpen(false);
                }}
                className="py-3 text-left text-sm text-white/85 hover:text-[#e88a2e] transition-colors border-b border-white/[0.06] cursor-pointer"
              >
                Lowongan
              </button>

              <div className="pt-4 flex items-center gap-3">
                {user ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        onOpenDashboard();
                        setMobileOpen(false);
                      }}
                      className="btn-orange px-4 py-2 rounded-full text-xs font-semibold text-white"
                    >
                      Dashboard
                    </button>
                    <span className="text-xs text-white/85 flex items-center gap-1.5">
                      <FiUser size={14} className="text-[#ef9c44]" />
                      {user.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onSignOut();
                        setMobileOpen(false);
                      }}
                      className="ml-auto btn-glass px-4 py-2 rounded-full text-xs text-white/90"
                    >
                      Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        onOpenAuth('signin');
                        setMobileOpen(false);
                      }}
                      className="flex-1 btn-glass py-2.5 rounded-full text-xs font-medium text-white"
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onOpenAuth('signup');
                        setMobileOpen(false);
                      }}
                      className="flex-1 btn-orange py-2.5 rounded-full text-xs font-semibold text-white"
                    >
                      Sign Up
                    </button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}

export default Navbar;
