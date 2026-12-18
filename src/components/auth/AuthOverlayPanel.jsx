import { AnimatePresence, motion } from 'framer-motion';
import { FiArrowRight } from 'react-icons/fi';

function AuthOverlayPanel({ mode, isLight, onSwitchMode }) {
  return (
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
        borderLeft: mode === 'signin' ? '1.5px solid rgba(255, 255, 255, 0.22)' : 'none',
        borderRight: mode === 'signup' ? '1.5px solid rgba(255, 255, 255, 0.22)' : 'none',
      }}
    >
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
            onClick={() => onSwitchMode(mode === 'signin' ? 'signup' : 'signin')}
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
  );
}

export default AuthOverlayPanel;

