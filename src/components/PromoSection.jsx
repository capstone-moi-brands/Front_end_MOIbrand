import { motion } from 'framer-motion';
import { FiTag } from 'react-icons/fi';

const formatIDR = (val) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(val);

function PromoSection({ promos, onClaimPromo }) {
  return (
    <section
      id="promo"
      className="relative py-24 px-6 sm:px-10 lg:px-16 bg-[#0a0c07] border-t border-white/[0.06] overflow-hidden"
    >
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[360px] rounded-full bg-[#e88a2e]/[0.06] blur-[120px] pointer-events-none" />

      <div className="relative max-w-[1440px] mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.22em] text-[#e88a2e] font-semibold">
            <FiTag size={13} /> Penawaran Spesial
          </span>
          <h2 className="font-serif-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-white mt-2">
            Promo Kesegaran Hari Ini
          </h2>
          <p className="text-sm text-white/65 mt-3">
            Paket bundling favorit untuk menemani aktivitas kerja, olahraga, dan santai kamu.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {promos.map((promo, idx) => (
            <motion.div
              key={promo.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="rounded-2xl p-7 bg-white/[0.035] border border-white/10 hover:border-[#e88a2e]/50 backdrop-blur-md flex flex-col justify-between transition-all duration-300"
            >
              <div>
                <span
                  className="inline-block px-3 py-1 rounded-full text-[11px] font-bold tracking-wider text-white mb-4"
                  style={{ backgroundColor: promo.accent }}
                >
                  {promo.tag}
                </span>
                <h3 className="font-serif-display text-2xl font-semibold text-white mb-1">
                  {promo.title}
                </h3>
                <p className="text-xs font-medium text-[#ef9c44] mb-3">{promo.subtitle}</p>
                <p className="text-sm text-white/65 leading-relaxed mb-6">
                  {promo.description}
                </p>
              </div>

              <div className="pt-5 border-t border-white/[0.08] flex items-center justify-between">
                <div>
                  <span className="text-xs text-white/40 line-through block">
                    {formatIDR(promo.originalPrice)}
                  </span>
                  <span className="text-xl font-bold text-white">
                    {formatIDR(promo.promoPrice)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onClaimPromo(promo)}
                  className="btn-orange px-5 py-2.5 rounded-full text-xs font-semibold text-white cursor-pointer"
                >
                  Klaim Paket
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default PromoSection;
