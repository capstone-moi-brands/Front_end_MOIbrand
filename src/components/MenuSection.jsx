import { motion } from 'framer-motion';
import { FiPlus, FiArrowUpRight } from 'react-icons/fi';

const formatIDR = (val) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(val);

function MenuSection({ products, activeIndex, onSelectHero, onAddToCart }) {
  return (
    <section
      id="menu"
      className="relative py-24 px-6 sm:px-10 lg:px-16 bg-gradient-to-b from-[#070705] via-[#0d1109] to-[#0a0c07] border-t border-white/[0.06]"
    >
      <div className="max-w-[1440px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <span className="text-xs uppercase tracking-[0.22em] text-[#e88a2e] font-semibold">
              Koleksi Pilihan
            </span>
            <h2 className="font-serif-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-white mt-2">
              Menu Utama MOI Fresh
            </h2>
          </div>
          <p className="text-sm text-white/65 max-w-md leading-relaxed">
            Dibuat segar setiap pesanan dengan bahan alami pilihan, tanpa pemanis buatan, dan penuh nutrisi.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((item, idx) => {
            const isHighlighted = idx === activeIndex;
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                className={`group relative rounded-2xl p-6 flex flex-col justify-between backdrop-blur-md transition-all duration-300 border ${
                  isHighlighted
                    ? 'bg-white/[0.07] border-[#e88a2e]/70 shadow-[0_0_32px_rgba(232,138,46,0.16)]'
                    : 'bg-white/[0.03] border-white/10 hover:border-white/25 hover:bg-white/[0.05]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] mb-4">
                    <span className="px-2.5 py-1 rounded-full bg-white/[0.07] text-[#ef9c44] font-medium">
                      {item.badge}
                    </span>
                    <span className="text-white/50">{item.calories}</span>
                  </div>

                  <div
                    onClick={() => {
                      onSelectHero(idx);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="relative h-52 flex items-center justify-center mb-5 cursor-pointer"
                  >
                    <div
                      className="absolute inset-8 rounded-full blur-2xl opacity-50 group-hover:opacity-80 transition-opacity"
                      style={{ background: item.spotlightColor }}
                    />
                    <img
                      src={item.image}
                      alt={item.name}
                      className="relative z-10 max-h-48 w-auto object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.65)] transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>

                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-serif-display text-xl font-semibold text-white">
                      {item.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectHero(idx);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      title="Lihat di Showcase"
                      className="text-white/40 hover:text-[#e88a2e] transition-colors cursor-pointer"
                    >
                      <FiArrowUpRight size={18} />
                    </button>
                  </div>

                  <p className="text-xs text-white/65 leading-relaxed line-clamp-3 mb-6">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-white/[0.08]">
                  <div>
                    <span className="text-[11px] text-white/45 block">Harga</span>
                    <span className="text-base font-bold text-white">
                      {formatIDR(item.price)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAddToCart(item)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#e88a2e] hover:bg-[#f1973d] text-white text-xs font-semibold transition-all cursor-pointer shadow-[0_4px_16px_rgba(232,138,46,0.3)]"
                  >
                    <FiPlus size={14} />
                    Pesan
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default MenuSection;
