import { AnimatePresence, motion } from 'framer-motion';
import { FiCheckCircle, FiClock, FiHeart } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';

function VariantsDetailSection({ products, activeIndex, onSelectVariant }) {
  const { isLight } = useTheme();
  const activeProduct = products[activeIndex];
  const cardGlow = isLight
    ? activeProduct.lightSpotlightColor || activeProduct.spotlightColor
    : activeProduct.spotlightColor;

  return (
    <section
      id="menu"
      className="relative py-12 lg:py-14 px-6 sm:px-10 lg:px-14 bg-gradient-to-b from-[#070805] via-[#0d1109] to-[#080a06] border-t border-white/[0.06] overflow-hidden"
    >
      {/* Subtle ambient glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[300px] rounded-full blur-[120px] pointer-events-none transition-colors duration-700"
        style={{ background: cardGlow }}
      />

      <div className="relative max-w-[1120px] mx-auto">
        {/* Compact Section Heading */}
        <div className="text-center max-w-xl mx-auto mb-6">
          <span className="text-[11px] uppercase tracking-[0.22em] text-[#ef9c44] font-semibold">
            4 Varian Unggulan
          </span>
          <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-white mt-1">
            Manfaat &amp; Detail Setiap Varian
          </h2>
          <p className="text-xs sm:text-[13px] text-white/65 mt-1.5">
            Pilih varian di bawah ini untuk melihat manfaat, komposisi bahan segar, dan rekomendasi penyajiannya.
          </p>
        </div>

        {/* Compact 4-Variant Selector Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-w-2xl mx-auto mb-6">
          {products.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectVariant(idx)}
                className={`product-thumb flex items-center gap-2.5 p-2 text-left cursor-pointer ${
                  isActive ? 'active' : ''
                }`}
              >
                <div className="w-9 h-9 rounded-lg bg-black/30 flex items-center justify-center p-1 shrink-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="max-h-7 w-auto object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <p className={`text-xs font-semibold truncate ${isActive ? 'text-white' : 'text-white/80'}`}>
                    {item.name}
                  </p>
                  <p className="text-[10px] text-[#ef9c44] truncate">{item.badge}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Compact Detailed Variant Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeProduct.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className={`rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-md p-5 sm:p-6 lg:p-7 ${
              isLight ? 'shadow-[0_18px_42px_rgba(30,38,22,0.08)]' : 'shadow-[0_20px_50px_rgba(0,0,0,0.45)]'
            }`}
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              {/* Left — Product Visual */}
              <div className="lg:col-span-4 flex flex-col items-center justify-center text-center">
                <div className="relative w-full h-44 sm:h-52 flex items-center justify-center">
                  <div
                    className="absolute inset-6 rounded-full blur-3xl opacity-65"
                    style={{ background: cardGlow }}
                  />
                  <img
                    src={activeProduct.image}
                    alt={activeProduct.name}
                    className={`relative z-10 max-h-40 sm:max-h-48 w-auto object-contain ${
                      isLight
                        ? 'drop-shadow-[0_12px_20px_rgba(40,32,16,0.22)]'
                        : 'drop-shadow-[0_14px_24px_rgba(0,0,0,0.7)]'
                    }`}
                  />
                </div>
              </div>

              {/* Right — Benefits, Ingredients & Extra Info */}
              <div className="lg:col-span-8 space-y-4">
                <div>
                  <h3 className="font-serif-display text-xl sm:text-2xl font-semibold text-white">
                    {activeProduct.name}
                  </h3>
                  <p className="text-xs font-medium text-[#ef9c44] mt-0.5">
                    {activeProduct.tagline}
                  </p>
                  <p className="text-xs sm:text-[13px] text-white/75 leading-relaxed mt-2">
                    {activeProduct.description}
                  </p>
                </div>

                {/* Manfaat Utama */}
                <div>
                  <h4 className="text-[11px] uppercase tracking-[0.16em] text-white/55 font-semibold mb-2">
                    Manfaat Utama
                  </h4>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {activeProduct.benefits.map((benefit) => (
                      <li
                        key={benefit}
                        className="flex items-start gap-2 p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]"
                      >
                        <FiCheckCircle className="text-[#6fb34c] shrink-0 mt-0.5" size={14} />
                        <span className="text-[11.5px] sm:text-xs text-white/80 leading-snug">
                          {benefit}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Komposisi & Momen Penyajian */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-white/[0.08]">
                  <div>
                    <h4 className="text-[11px] uppercase tracking-[0.16em] text-white/55 font-semibold mb-2">
                      Komposisi Bahan Segar
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {activeProduct.ingredients.map((ing) => (
                        <span
                          key={ing}
                          className="px-2 py-0.5 rounded-full text-[10.5px] bg-white/[0.06] border border-white/[0.08] text-white/80"
                        >
                          {ing}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-start gap-2 text-[11.5px] text-white/75">
                      <FiHeart className="text-[#ef9c44] shrink-0 mt-0.5" size={13} />
                      <span>
                        <strong className="text-white">Cocok Untuk:</strong> {activeProduct.bestFor}
                      </span>
                    </div>
                    <div className="flex items-start gap-2 text-[11.5px] text-white/75">
                      <FiClock className="text-[#ef9c44] shrink-0 mt-0.5" size={13} />
                      <span>
                        <strong className="text-white">Penyajian:</strong> {activeProduct.servingInfo}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

export default VariantsDetailSection;
