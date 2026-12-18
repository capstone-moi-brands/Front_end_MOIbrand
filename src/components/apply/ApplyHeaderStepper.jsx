import { FiArrowLeft, FiCheck } from 'react-icons/fi';
import ThemeSwitch from '../ThemeSwitch';
import { STEPS } from '../../constants/applyOptions';

export function ApplyTopHeader({ job, onBackToDetail }) {
  return (
    <header className="sticky top-0 z-30 bg-[#0b0e08]/90 backdrop-blur-md border-b border-white/10 text-white">
      <div className="max-w-[780px] mx-auto px-5 sm:px-8 py-3.5 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackToDetail}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-white/85 hover:text-white underline-offset-4 hover:underline cursor-pointer"
        >
          <FiArrowLeft size={15} />
          Lihat deskripsi pekerjaan
        </button>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-xs font-semibold text-white">{job.name}</p>
            <p className="text-[11px] text-white/55">{job.company}</p>
          </div>
          <ThemeSwitch size="sm" />
        </div>
      </div>
    </header>
  );
}

function ApplyStepper({ step, onSelectStep }) {
  return (
    <nav aria-label="Tahapan lamaran" className="mb-8">
      <ol className="grid grid-cols-4 gap-2">
        {STEPS.map((label, idx) => {
          const isDone = idx < step;
          const isCurrent = idx === step;
          return (
            <li key={label} className="list-none">
              <button
                type="button"
                aria-current={isCurrent ? 'step' : undefined}
                onClick={() => {
                  if (idx < step) onSelectStep(idx);
                }}
                className={`w-full flex flex-col items-center text-center ${
                  idx <= step ? 'cursor-pointer' : 'cursor-default opacity-50'
                }`}
              >
                <div className="w-full flex items-center justify-center relative mb-2">
                  {idx > 0 && (
                    <div
                      className={`absolute right-1/2 left-[-50%] h-[2px] ${
                        idx <= step ? 'bg-[#e87d24]' : 'bg-white/20'
                      }`}
                    />
                  )}
                  <div
                    className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-colors ${
                      isDone
                        ? 'bg-[#6fb34c] border-[#6fb34c] text-white'
                        : isCurrent
                          ? 'bg-[#e87d24] border-[#ffbe78] text-white'
                          : 'bg-[#14170f] border-white/25 text-white/55'
                    }`}
                  >
                    {isDone ? <FiCheck size={14} /> : idx + 1}
                  </div>
                </div>
                <span
                  className={`text-[11px] sm:text-xs leading-tight ${
                    isCurrent ? 'font-semibold text-white' : 'text-white/60'
                  }`}
                >
                  {label}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default ApplyStepper;

