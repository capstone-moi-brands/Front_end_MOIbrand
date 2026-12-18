import { AnimatePresence, motion } from 'framer-motion';
import { FiBell, FiX } from 'react-icons/fi';

function LiveNotificationToast({ liveToast, visible, isLight, onClose }) {
  return (
    <AnimatePresence>
      {liveToast && visible && (
        <motion.div
          initial={{ opacity: 0, y: -16, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -14, scale: 0.95 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="fixed top-16 right-4 sm:right-8 z-[65] w-[calc(100%-2rem)] max-w-[380px] rounded-2xl p-3.5 text-white border border-white/20 backdrop-blur-2xl shadow-2xl"
          style={{
            background: isLight
              ? 'linear-gradient(145deg, rgba(253, 249, 244, 0.97) 0%, rgba(233, 217, 202, 0.96) 100%)'
              : 'linear-gradient(145deg, rgba(26, 32, 20, 0.88) 0%, rgba(12, 15, 10, 0.9) 100%)',
          }}
        >
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-[#e87d24]/25 border border-[#ef9c44]/45 flex items-center justify-center shrink-0 mt-0.5">
              <FiBell size={14} className="text-[#ef9c44]" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-white truncate">
                  {liveToast.title}
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup notifikasi HRD"
                  className="text-white/50 hover:text-white cursor-pointer"
                >
                  <FiX size={13} />
                </button>
              </div>
              <p className="text-[11px] text-white/80 leading-snug mt-0.5">
                {liveToast.message}
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default LiveNotificationToast;

