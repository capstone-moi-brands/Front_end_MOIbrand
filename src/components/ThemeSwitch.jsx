import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useMotionValue } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

// Partikel deterministik untuk efek taburan bintang <-> sinar matahari saat switch ditekan.
const PARTICLE_SEEDS = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2 + (i % 3) * 0.25;
  const radius = 8 + (i % 4) * 3.5;
  return {
    id: i,
    tx: Math.cos(angle) * radius,
    ty: Math.sin(angle) * radius,
    sx: Math.cos(angle + 1.1) * (radius * 0.35),
    sy: Math.sin(angle + 1.1) * (radius * 0.35),
    size: i % 3 === 0 ? 2.4 : i % 2 === 0 ? 1.8 : 1.4,
    delay: (i % 5) * 0.025,
  };
});

function MoonSparklesIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 overflow-visible" fill="none" aria-hidden="true">
      {/* Bulan sabit bercahaya */}
      <path
        d="M14.8 4.4a7.4 7.4 0 1 0 5.4 12.2 6.1 6.1 0 0 1-5.4-12.2Z"
        fill="#f8fafc"
        className="drop-shadow-[0_0_6px_rgba(186,230,253,0.9)]"
      />
      {/* Bintang kecil berkelip */}
      <motion.circle
        cx="16.5"
        cy="6.4"
        r="1.05"
        fill="#e0f2fe"
        animate={{ opacity: [0.55, 1, 0.55], scale: [0.85, 1.2, 0.85] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.circle
        cx="19.3"
        cy="9.8"
        r="0.85"
        fill="#f8fafc"
        animate={{ opacity: [1, 0.45, 1], scale: [1.1, 0.8, 1.1] }}
        transition={{ duration: 1.8, delay: 0.4, repeat: Infinity, ease: 'easeInOut' }}
      />
      <circle cx="14.2" cy="10.2" r="0.65" fill="#bae6fd" />
    </svg>
  );
}

function SunRaysIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 overflow-visible" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="4.1" stroke="#4D6080" strokeWidth="2" fill="#FFF3E6" />
      <g stroke="#F4721E" strokeWidth="2" strokeLinecap="round">
        <line x1="12" y1="3.1" x2="12" y2="5.1" />
        <line x1="12" y1="18.9" x2="12" y2="20.9" />
        <line x1="3.1" y1="12" x2="5.1" y2="12" />
        <line x1="18.9" y1="12" x2="20.9" y2="12" />
        <line x1="5.7" y1="5.7" x2="7.1" y2="7.1" />
        <line x1="16.9" y1="16.9" x2="18.3" y2="18.3" />
        <line x1="18.3" y1="5.7" x2="16.9" y2="7.1" />
        <line x1="7.1" y1="16.9" x2="5.7" y2="18.3" />
      </g>
    </svg>
  );
}

const THUMB_SPRING = { type: 'spring', stiffness: 460, damping: 28, mass: 0.8 };

function ThemeSwitch({ size = 'sm', className = '' }) {
  const { isLight, setTheme, toggleTheme } = useTheme();
  const [burstKey, setBurstKey] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dims =
    size === 'md'
      ? {
          track: 'w-[68px] h-[36px] rounded-[13px] p-[4px]',
          thumb: 'w-[28px] h-[28px] rounded-[9px]',
          travel: 32,
        }
      : {
          track: 'w-[58px] h-[30px] rounded-[11px] p-[3px]',
          thumb: 'w-[24px] h-[24px] rounded-[8px]',
          travel: 28,
        };

  const x = useMotionValue(isLight ? dims.travel : 0);
  const buttonRef = useRef(null);
  const liveLightRef = useRef(isLight);
  const suppressClickRef = useRef(false);
  const dragRef = useRef({
    active: false,
    pointerId: null,
    startClientX: 0,
    startThumbX: 0,
    startWasLight: isLight,
    moved: false,
  });

  // Sinkronkan posisi thumb saat tema berubah lewat klik, keyboard, atau tab lain.
  useEffect(() => {
    liveLightRef.current = isLight;
    if (!dragRef.current.active) {
      const target = isLight ? dims.travel : 0;
      const controls = animate(x, target, THUMB_SPRING);
      return () => controls.stop();
    }
    return undefined;
  }, [isLight, dims.travel, x]);

  // Dengarkan pointermove/pointerup di window selama drag aktif agar tetap responsif
  // walau kursor keluar dari area switch kecil.
  useEffect(() => {
    if (!isDragging) return undefined;

    const finishDrag = (ev, cancelled = false) => {
      const drag = dragRef.current;
      if (!drag.active) return;

      const deltaX = typeof ev?.clientX === 'number' ? ev.clientX - drag.startClientX : 0;
      const wasMoved = drag.moved;
      drag.active = false;
      setIsDragging(false);

      try {
        if (drag.pointerId !== null && buttonRef.current?.hasPointerCapture?.(drag.pointerId)) {
          buttonRef.current.releasePointerCapture(drag.pointerId);
        }
      } catch {
        // Abaikan bila pointer capture tidak aktif
      }

      if (wasMoved) {
        suppressClickRef.current = true;
        setTimeout(() => {
          suppressClickRef.current = false;
        }, 80);

        let finalLight = liveLightRef.current;
        if (!cancelled) {
          // Mendukung tarikan cepat (flick) meski dilepas sedikit sebelum titik tengah.
          if (drag.startWasLight && deltaX <= -8 && finalLight) {
            finalLight = false;
            setBurstKey((prev) => prev + 1);
            setTheme('dark');
          } else if (!drag.startWasLight && deltaX >= 8 && !finalLight) {
            finalLight = true;
            setBurstKey((prev) => prev + 1);
            setTheme('light');
          }
        } else {
          finalLight = drag.startWasLight;
          setTheme(finalLight ? 'light' : 'dark');
        }

        animate(x, finalLight ? dims.travel : 0, THUMB_SPRING);
      }
    };

    const handlePointerMove = (ev) => {
      const drag = dragRef.current;
      if (!drag.active) return;
      const deltaX = ev.clientX - drag.startClientX;

      if (!drag.moved && Math.abs(deltaX) >= 4) {
        drag.moved = true;
      }
      if (!drag.moved) return;

      const clampedX = Math.max(0, Math.min(dims.travel, drag.startThumbX + deltaX));
      x.set(clampedX);

      const crossedLight = clampedX >= dims.travel / 2;
      if (crossedLight !== liveLightRef.current) {
        liveLightRef.current = crossedLight;
        setBurstKey((prev) => prev + 1);
        setTheme(crossedLight ? 'light' : 'dark');
      }
    };

    const handlePointerUp = (ev) => finishDrag(ev, false);
    const handlePointerCancel = (ev) => finishDrag(ev, true);

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerCancel);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerCancel);
    };
  }, [isDragging, dims.travel, setTheme, x]);

  const handlePointerDown = (ev) => {
    if (ev.pointerType === 'mouse' && ev.button !== 0) return;
    x.stop();
    dragRef.current = {
      active: true,
      pointerId: ev.pointerId ?? null,
      startClientX: ev.clientX,
      startThumbX: x.get(),
      startWasLight: isLight,
      moved: false,
    };
    setIsDragging(true);
    try {
      if (ev.pointerId !== undefined) {
        ev.currentTarget.setPointerCapture(ev.pointerId);
      }
    } catch {
      // Tetap bekerja lewat window listeners
    }
  };

  const handleClick = () => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    setBurstKey((prev) => prev + 1);
    toggleTheme();
  };

  return (
    <button
      ref={buttonRef}
      type="button"
      role="switch"
      aria-checked={isLight}
      aria-label={isLight ? 'Beralih ke Dark Mode' : 'Beralih ke Light Mode'}
      title={
        isLight
          ? 'Light Mode aktif · Klik atau geser untuk Dark Mode'
          : 'Dark Mode aktif · Klik atau geser untuk Light Mode'
      }
      onPointerDown={handlePointerDown}
      onClick={handleClick}
      className={`relative inline-flex items-center shrink-0 touch-none cursor-grab active:cursor-grabbing select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ef9c44]/75 transition-[background,box-shadow] duration-500 ${dims.track} ${className}`}
      style={{
        background: isLight
          ? 'linear-gradient(180deg, #DCC7B4 0%, #E9D9CA 58%, #F4EAE0 100%)'
          : 'linear-gradient(180deg, #0b0d11 0%, #151820 100%)',
        boxShadow: isLight
          ? 'inset 0 2px 5px rgba(77, 96, 128, 0.2), inset 0 -1px 1px rgba(255, 255, 255, 0.85), 0 0 0 1px rgba(77, 96, 128, 0.26)'
          : 'inset 0 2px 6px rgba(0, 0, 0, 0.88), inset 0 -1px 1px rgba(255, 255, 255, 0.08), 0 0 0 1px rgba(255, 255, 255, 0.14)',
      }}
    >
      {/* Cahaya ambient di dalam jalur track mengikuti posisi tombol */}
      <motion.span
        aria-hidden="true"
        className="absolute inset-0 rounded-[inherit] pointer-events-none"
        animate={{
          opacity: 1,
          background: isLight
            ? 'radial-gradient(circle at 78% 55%, rgba(244, 114, 30, 0.36) 0%, transparent 64%)'
            : 'radial-gradient(circle at 24% 50%, rgba(147, 197, 253, 0.24) 0%, transparent 62%)',
        }}
        transition={{ duration: 0.45 }}
      />

      {/* Kotak thumb bergeser halus (bisa ditarik maupun diklik) + glow biru malam / oranye hangat */}
      <motion.span
        style={{
          x,
          background: isLight
            ? 'linear-gradient(155deg, #FFFDF9 0%, #F7EFE7 65%, #FFE3CC 100%)'
            : 'linear-gradient(155deg, #272c38 0%, #171a22 100%)',
          boxShadow: isLight
            ? '0 3px 10px rgba(77, 96, 128, 0.2), 0 2px 14px rgba(244, 114, 30, 0.52), inset 0 1px 1px #ffffff'
            : '0 4px 12px rgba(0, 0, 0, 0.65), 0 0 14px rgba(147, 197, 253, 0.45), 0 0 5px rgba(224, 242, 254, 0.42), inset 0 1px 1px rgba(255, 255, 255, 0.22)',
          transition: 'background 0.35s ease, box-shadow 0.4s ease',
        }}
        animate={{ scale: isDragging ? 0.94 : 1 }}
        whileTap={{ scale: 0.94 }}
        transition={{ scale: { duration: 0.15 } }}
        className={`relative z-10 flex items-center justify-center overflow-hidden ${dims.thumb}`}
      >
        {/* Partikel bintang / debu cahaya yang menyebar saat diklik (seperti video referensi) */}
        <AnimatePresence>
          {burstKey > 0 && (
            <motion.span
              key={burstKey}
              aria-hidden="true"
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
            >
              {PARTICLE_SEEDS.map((p) => (
                <motion.span
                  key={p.id}
                  initial={{ x: p.sx, y: p.sy, scale: 0.2, opacity: 0.95 }}
                  animate={{
                    x: [p.sx, p.tx * 1.15, p.tx * 0.45],
                    y: [p.sy, p.ty * 1.15, p.ty * 0.45],
                    scale: [0.6, 1.25, 0],
                    opacity: [0.95, 1, 0],
                  }}
                  transition={{
                    duration: 0.52,
                    delay: p.delay,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{
                    width: `${p.size}px`,
                    height: `${p.size}px`,
                    backgroundColor: isLight
                      ? p.id % 2 === 0
                        ? '#4D6080'
                        : '#F4721E'
                      : p.id % 2 === 0
                        ? '#f8fafc'
                        : '#93c5fd',
                  }}
                  className="absolute rounded-full"
                />
              ))}
            </motion.span>
          )}
        </AnimatePresence>

        {/* Ikon Bulan/Bintang ↔ Matahari yang ikut berpendar */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={isLight ? 'sun' : 'moon'}
            initial={{ opacity: 0, scale: 0.45, rotate: isLight ? -75 : 75, filter: 'blur(3px)' }}
            animate={{ opacity: 1, scale: 1, rotate: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.45, rotate: isLight ? 75 : -75, filter: 'blur(3px)' }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex items-center justify-center"
          >
            {isLight ? <SunRaysIcon /> : <MoonSparklesIcon />}
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </button>
  );
}

export default ThemeSwitch;
