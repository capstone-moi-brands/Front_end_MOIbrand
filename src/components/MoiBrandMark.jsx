import logoMoi from '../assets/images/logo_moi.png';
import { useTheme } from '../context/ThemeContext';

function MoiBrandMark({ suffix = '', size = 'md' }) {
  const { isLight } = useTheme();
  const imgClass =
    size === 'sm'
      ? 'h-7 w-auto object-contain shrink-0'
      : 'h-8 sm:h-9 w-auto object-contain shrink-0';
  const suffixClass =
    size === 'sm'
      ? 'ml-1.5 text-sm sm:text-base font-medium tracking-tight'
      : 'ml-2 text-[21px] sm:text-[23px] font-medium tracking-tight';

  return (
    <span className="inline-flex items-center select-none group">
      <img
        src={logoMoi}
        alt="MOI"
        draggable={false}
        className={`${imgClass} transition-transform duration-300 group-hover:scale-105`}
      />
      {suffix && (
        <span
          className={suffixClass}
          style={{ color: isLight ? '#F4721E' : '#df8d57' }}
        >
          {suffix}
        </span>
      )}
    </span>
  );
}

export default MoiBrandMark;
