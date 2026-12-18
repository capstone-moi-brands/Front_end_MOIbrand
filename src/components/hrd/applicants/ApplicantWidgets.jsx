import { FiRefreshCw } from "react-icons/fi";
import AvatarImage from "../../common/AvatarImage";

export function ApplicantAvatar({ src, alt, fallback, className = "" }) {
  return (
    <AvatarImage
      src={src}
      alt={alt}
      fallback={<span>{fallback}</span>}
      className={className}
    />
  );
}

export function ScreeningBulletList({ items, dotClassName = "bg-white/60" }) {
  if (!items || items.length === 0) return null;
  return (
    <ul className="space-y-1.5">
      {items.map((item, index) => (
        <li
          key={`${index}-${item}`}
          className="flex items-start gap-2 text-[11px] text-white/80 leading-relaxed"
        >
          <span
            className={`mt-[6px] h-1.5 w-1.5 rounded-full shrink-0 ${dotClassName}`}
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function RescreenAiButton({ onClick, loading, disabled, isLight }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading || disabled}
      className="btn-glass inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10.5px] font-semibold text-white cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
    >
      {loading ? (
        <span
          className={`w-3 h-3 rounded-full border-2 animate-spin ${
            isLight
              ? "border-[#1a2216]/25 border-t-[#1a2216]"
              : "border-white/30 border-t-white"
          }`}
        />
      ) : (
        <FiRefreshCw size={11} className="text-[#ef9c44]" />
      )}
      {loading ? "Menghitung…" : "Hitung Ulang AI"}
    </button>
  );
}
