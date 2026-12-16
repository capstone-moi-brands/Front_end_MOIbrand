// Seluruh status pipeline (dipakai untuk ringkasan & chart di HRDOverviewTab).
export const APPLICATION_STATUSES = ['Masuk', 'Screening', 'Wawancara', 'Diterima', 'Ditolak'];

// Keputusan lanjutan yang boleh dipilih HRD secara manual. "Masuk" & "Screening"
// sengaja tidak disertakan karena keduanya ditetapkan otomatis oleh screening AI
// saat lamaran dikirim, sehingga HRD tidak dapat mengklik/memundurkan status
// pelamar kembali ke tahap awal tersebut.
export const HRD_DECISION_STATUSES = ['Wawancara', 'Diterima', 'Ditolak'];

export const STATUS_PILL_STYLE = {
  Masuk: 'bg-sky-500/20 text-sky-200 border-sky-400/35',
  Screening: 'bg-[#e87d24]/25 text-[#ffb673] border-[#e87d24]/45',
  Wawancara: 'bg-amber-500/20 text-amber-200 border-amber-400/40',
  Diterima: 'bg-[#6fb34c]/25 text-[#a7e883] border-[#6fb34c]/45',
  Ditolak: 'bg-rose-500/20 text-rose-200 border-rose-400/35',
};

export const STATUS_DOT_STYLE = {
  Masuk: 'bg-sky-400',
  Screening: 'bg-[#ef9c44]',
  Wawancara: 'bg-amber-400',
  Diterima: 'bg-[#6fb34c]',
  Ditolak: 'bg-rose-400',
};

export const GLASS_CARD_STYLE = {
  background:
    'linear-gradient(145deg, rgba(255, 255, 255, 0.11) 0%, rgba(22, 24, 16, 0.56) 52%, rgba(255, 255, 255, 0.04) 100%)',
  backdropFilter: 'blur(26px) saturate(150%)',
  WebkitBackdropFilter: 'blur(26px) saturate(150%)',
  boxShadow:
    '0 20px 50px rgba(0, 0, 0, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.22), inset 0 -1px 0 rgba(255, 255, 255, 0.05)',
};

export const GLASS_CAPSULE_STYLE = {
  background:
    'linear-gradient(160deg, rgba(255, 255, 255, 0.14) 0%, rgba(18, 20, 14, 0.68) 60%, rgba(255, 255, 255, 0.06) 100%)',
  backdropFilter: 'blur(28px) saturate(160%)',
  WebkitBackdropFilter: 'blur(28px) saturate(160%)',
  boxShadow:
    '0 18px 44px rgba(0, 0, 0, 0.55), inset 0 1px 1px rgba(255, 255, 255, 0.26)',
};

export const GLASS_TOOLTIP_STYLE = {
  background:
    'linear-gradient(145deg, rgba(28, 32, 22, 0.88) 0%, rgba(12, 14, 10, 0.92) 100%)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  boxShadow: '0 10px 26px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.22)',
};

// V57 smooth spatial exit & entry timing
export const V57_EASE = [0.22, 1, 0.36, 1];

export const TAB_STAGE_TRANSITION = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.18 } },
  exit: {
    opacity: 0,
    scale: 0.96,
    y: -6,
    filter: 'blur(12px)',
    transition: { duration: 0.2, ease: [0.4, 0, 1, 1] },
  },
};

export function getGlassEnterMotion(index = 0, step = 0.055) {
  return {
    initial: { opacity: 0, y: 18, scale: 0.93, filter: 'blur(14px)' },
    animate: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' },
    transition: {
      duration: 0.44,
      delay: Math.min(index * step, 0.42),
      ease: V57_EASE,
    },
  };
}
