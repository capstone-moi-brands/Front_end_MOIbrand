import { FiInstagram } from 'react-icons/fi';
import { FaTiktok } from 'react-icons/fa';

const CURRENT_YEAR = new Date().getFullYear();

const pillars = [
  {
    title: 'Buah & Bahan Asli 100%',
    desc: 'Setiap cangkir dan mangkuk diracik dari buah segar pilihan tanpa perisa sintetis.',
  },
  {
    title: 'Small-Batch & Made to Order',
    desc: 'Diproses segar sesaat setelah dipesan agar kesegaran, tekstur, dan nutrisinya tetap optimal.',
  },
  {
    title: 'Seimbang untuk Gaya Hidup Aktif',
    desc: 'Dari kopi buah unik hingga makanan tinggi protein EATFIT untuk menemani rutinitas sehat.',
  },
];

function AboutSection() {
  return (
    <footer
      id="tentang-kami"
      className="relative py-20 px-6 sm:px-10 lg:px-16 bg-gradient-to-b from-[#0a0c07] to-[#050604] border-t border-white/[0.06]"
    >
      <div className="max-w-[1440px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-14 border-b border-white/[0.08]">
          <div className="lg:col-span-5">
            <span className="text-xs uppercase tracking-[0.22em] text-[#e88a2e] font-semibold">
              Tentang Kami
            </span>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-white mt-2 mb-4">
              Filosofi Kesegaran MOI Fresh
            </h2>
            <p className="text-sm text-white/65 leading-relaxed max-w-md">
              MOI Fresh lahir dari keinginan menghadirkan minuman dan makanan sehat yang terasa nikmat, modern, dan jujur dari bahan-bahan alami terbaik Indonesia.
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-5">
            {pillars.map((pillar) => (
              <div
                key={pillar.title}
                className="p-5 rounded-2xl bg-white/[0.03] border border-white/[0.08]"
              >
                <h3 className="font-serif-display text-lg font-semibold text-[#f4f1ea] mb-2">
                  {pillar.title}
                </h3>
                <p className="text-xs text-white/60 leading-relaxed">{pillar.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/45">
          <p>© {CURRENT_YEAR} MOI Fresh. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-white/60 hover:text-white transition-colors"
            >
              <FiInstagram size={15} /> @moifresh.id
            </a>
            <a
              href="https://tiktok.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-white/60 hover:text-white transition-colors"
            >
              <FaTiktok size={14} /> @moifresh.id
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default AboutSection;
