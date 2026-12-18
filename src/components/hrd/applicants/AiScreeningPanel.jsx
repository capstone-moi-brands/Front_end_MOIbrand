import { AnimatePresence, motion } from 'framer-motion';
import {
  FiAlertTriangle,
  FiAward,
  FiCheckCircle,
  FiChevronDown,
  FiCpu,
  FiMessageSquare,
} from 'react-icons/fi';
import { RescreenAiButton, ScreeningBulletList } from './ApplicantWidgets';

function AiScreeningPanel({
  hasScreeningResult,
  hasScreeningDetails,
  screeningStatus,
  aiScoreLabel,
  aiScorePct,
  screeningInsight,
  screeningStrengths,
  screeningWeaknesses,
  screeningRecommendationText,
  screeningQuestions,
  isAiDetailOpen,
  aiDetailPanelId,
  isRescreening,
  canRescreen,
  activeRescreenError,
  isLight,
  onToggleDetail,
  onRescreen,
}) {
  return (
    <>
      {!hasScreeningResult ? (
        <div className="p-4 rounded-2xl bg-white/[0.05] border border-white/12 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/85">
              <FiCpu size={12} className="text-sky-300" />
              Hasil AI Screening belum tersedia
            </p>
            <p className="text-[10.5px] text-white/55 mt-0.5">
              Jalankan skrining AI untuk memperbarui skor &amp; detail kecocokan pelamar ini.
            </p>
          </div>
          <RescreenAiButton
            onClick={onRescreen}
            loading={isRescreening}
            disabled={!canRescreen}
            isLight={isLight}
          />
        </div>
      ) : (
        <div className="p-4 rounded-2xl bg-gradient-to-br from-sky-500/16 via-white/[0.05] to-white/[0.03] border border-sky-400/30 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-sky-100">
                <FiCpu size={13} className="text-sky-300" />
                Hasil AI Screening
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-sky-500/20 text-sky-100 border border-sky-400/35">
                {screeningStatus || 'SCREENED'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <RescreenAiButton
                onClick={onRescreen}
                loading={isRescreening}
                disabled={!canRescreen}
                isLight={isLight}
              />
              <button
                type="button"
                aria-expanded={isAiDetailOpen}
                aria-controls={aiDetailPanelId}
                onClick={onToggleDetail}
                className="btn-glass inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10.5px] font-semibold text-sky-100 cursor-pointer"
              >
                <span>{isAiDetailOpen ? 'Sembunyikan Detail' : 'Lihat Detail AI'}</span>
                <FiChevronDown
                  size={12}
                  className={`text-sky-300 transition-transform duration-200 ${isAiDetailOpen ? 'rotate-180' : ''}`}
                />
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-white/70">Skor Kecocokan AI</span>
              <span className="font-semibold text-white">{aiScoreLabel || '—'}</span>
            </div>
            <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#6fb34c] to-[#ef9c44]"
                style={{ width: `${Math.max(6, aiScorePct)}%` }}
              />
            </div>
          </div>

          <AnimatePresence initial={false}>
            {isAiDetailOpen && (
              <motion.div
                id={aiDetailPanelId}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="overflow-hidden"
              >
                <div className="pt-3 border-t border-sky-400/20 space-y-3.5">
                  {!hasScreeningDetails && (
                    <p className="text-[11px] text-white/55 leading-relaxed bg-white/[0.05] border border-white/10 rounded-xl p-3">
                      Detail analisis AI belum tersedia untuk pelamar ini.
                    </p>
                  )}

                  {screeningInsight && (
                    <div className="space-y-1">
                      <p className="text-[10px] uppercase tracking-wider text-white/50">
                        Ringkasan / Justifikasi Skor
                      </p>
                      <p className="text-[11px] text-white/75 leading-relaxed bg-white/[0.05] border border-white/10 rounded-xl p-3">
                        {screeningInsight}
                      </p>
                    </div>
                  )}

                  {(screeningStrengths.length > 0 || screeningWeaknesses.length > 0) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {screeningStrengths.length > 0 && (
                        <div className="rounded-xl bg-[#6fb34c]/10 border border-[#6fb34c]/25 p-3 space-y-1.5">
                          <p className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-[#a7e883] font-semibold">
                            <FiCheckCircle size={11} />
                            Kelebihan / Poin Kuat
                          </p>
                          <ScreeningBulletList items={screeningStrengths} dotClassName="bg-[#9be276]" />
                        </div>
                      )}

                      {screeningWeaknesses.length > 0 && (
                        <div className="rounded-xl bg-rose-500/10 border border-rose-400/25 p-3 space-y-1.5">
                          <p className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-rose-200 font-semibold">
                            <FiAlertTriangle size={11} />
                            Kekurangan / Catatan Gap
                          </p>
                          <ScreeningBulletList items={screeningWeaknesses} dotClassName="bg-rose-300/80" />
                        </div>
                      )}
                    </div>
                  )}

                  {(screeningRecommendationText || screeningQuestions.length > 0) && (
                    <div className="rounded-xl bg-[#ef9c44]/10 border border-[#ef9c44]/25 p-3 space-y-2.5">
                      {screeningRecommendationText && (
                        <div className="space-y-1">
                          <p className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-[#ffb673] font-semibold">
                            <FiAward size={11} />
                            Rekomendasi Keputusan HRD
                          </p>
                          <p className="text-[11px] text-white/85 leading-relaxed">
                            {screeningRecommendationText}
                          </p>
                        </div>
                      )}

                      {screeningQuestions.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-[#ffb673] font-semibold">
                            <FiMessageSquare size={11} />
                            Saran Pertanyaan Wawancara
                          </p>
                          <ol className="space-y-1.5">
                            {screeningQuestions.map((question, index) => (
                              <li
                                key={`${index}-${question}`}
                                className="flex items-start gap-2 text-[11px] text-white/80 leading-relaxed"
                              >
                                <span className="mt-[1px] inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#ef9c44]/25 border border-[#ef9c44]/40 text-[9px] font-semibold text-[#ffb673]">
                                  {index + 1}
                                </span>
                                <span>{question}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {activeRescreenError && (
        <p role="alert" className="text-[10.5px] text-rose-200 bg-rose-500/15 border border-rose-400/30 rounded-lg px-3 py-1.5">
          {activeRescreenError}
        </p>
      )}
    </>
  );
}

export default AiScreeningPanel;

