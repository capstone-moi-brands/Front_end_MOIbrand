import { motion } from 'framer-motion';

import logoSaladMoi from '../assets/images/logo_salad_moi.png';
import logoHolaJus from '../assets/images/logo_hola_jus.png';
import logoKopiBuah from '../assets/images/logo_kopi_buah.png';
import logoEatfit from '../assets/images/logo_eatfit.png';

const BRAND_ITEMS = [
  {
    name: 'Salad MOI',
    logo: logoSaladMoi,
    text: (
      <>
        <strong className="text-white">Salad MOI</strong> dari MOI Fresh adalah salad buah segar
        dengan saus rumahan khas MOI—sederhana, mengenyangkan, dan mudah dinikmati setiap hari.
      </>
    ),
  },
  {
    name: 'Hola Jus',
    logo: logoHolaJus,
    text: (
      <>
        <strong className="text-white">Hola Jus</strong> dari MOI Fresh menghadirkan jus dan
        smoothies dingin dari buah asli pilihan—segar, praktis, dan mudah dinikmati setiap hari.
      </>
    ),
  },
  {
    name: 'Kopi Buah',
    logo: logoKopiBuah,
    text: (
      <>
        <strong className="text-white">Kopi Buah</strong> dari MOI Fresh menghadirkan cara baru
        ngopi dengan perpaduan kopi dan buah asli—ringan, segar, dan jadi pilihan baru yang berbeda
        di Indonesia.
      </>
    ),
  },
  {
    name: 'EATFIT',
    logo: logoEatfit,
    text: (
      <>
        <strong className="text-white">EATFIT</strong> menghadirkan makanan hangat harian dengan
        rasa familiar, porsi seimbang, dan informasi kalori yang transparan—pilihan makan enak yang
        lebih baik setiap hari.
      </>
    ),
  },
];

function AboutMoiSection() {
  return (
    <section
      id="tentang-moi"
      className="relative py-16 px-6 sm:px-10 lg:px-14 bg-gradient-to-b from-[#080a06] via-[#0e120a] to-[#070805] border-t border-white/[0.06] overflow-hidden"
    >
      <div className="absolute top-1/3 right-0 w-[440px] h-[320px] rounded-full bg-[#e88a2e]/[0.06] blur-[120px] pointer-events-none" />

      <div className="relative max-w-[920px] mx-auto space-y-12">
        {/* Part 1: Intro */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
        >
          <span className="text-[11px] uppercase tracking-[0.22em] text-[#ef9c44] font-semibold">
            Tentang MOI
          </span>
          <h2 className="font-serif-display text-2xl sm:text-3xl lg:text-[2.15rem] font-semibold text-white leading-snug mt-1.5">
            MOI adalah rumah pilihan makan dan minum harian yang lebih baik.
          </h2>
          <p className="text-xs sm:text-sm text-white/75 leading-relaxed mt-3 max-w-2xl">
            Melalui lebih dari <strong className="text-white">100 outlet</strong>, MOI menghadirkan
            pilihan makan dan minum harian melalui Store{' '}
            <strong className="text-white">MOI Fresh</strong> dan{' '}
            <strong className="text-white">EATFIT</strong>—sederhana, konsisten, dan mudah dijalani
            setiap hari.
          </p>
        </motion.div>

        {/* Part 2: Pilihan Harian yang Lebih Baik */}
        <div className="pt-8 border-t border-white/10">
          <h3 className="font-serif-display text-xl sm:text-2xl font-semibold text-white mb-6">
            Pilihan Harian yang Lebih Baik
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {BRAND_ITEMS.map((item, idx) => (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                className="rounded-2xl bg-white/[0.04] border border-white/10 p-5 backdrop-blur-md flex flex-col gap-4"
              >
                <div className="h-20 rounded-xl bg-white/[0.94] border border-black/[0.06] flex items-center justify-center p-3">
                  <img
                    src={item.logo}
                    alt={item.name}
                    className="max-h-14 max-w-[140px] w-auto object-contain"
                  />
                </div>
                <p className="text-xs sm:text-[13px] text-white/75 leading-relaxed">
                  {item.text}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Part 3: Dari Modal 3 Juta ke 100+ Outlet */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="pt-8 border-t border-white/10 space-y-4"
        >
          <h3 className="font-serif-display text-xl sm:text-2xl font-semibold text-white">
            Dari Modal 3 Juta ke 100+ Outlet
          </h3>

          <div className="space-y-3.5 text-xs sm:text-sm text-white/75 leading-relaxed">
            <p>
              MOI lahir dari langkah kecil: modal <strong className="text-white">3 juta rupiah</strong>,
              dimulai dari <strong className="text-white">kontrakan semasa kuliah</strong>, dengan
              keyakinan sederhana bahwa pilihan makan dan minum yang lebih baik harus bisa terasa
              dekat, enak, dan mudah dijalani.
            </p>
            <p>
              Dari awal yang sederhana itu, MOI terus bertumbuh bersama pelanggan, tim, dan mitra
              yang percaya pada perjalanan ini. Hari ini, melalui{' '}
              <strong className="text-white">MOI Fresh</strong> dan{' '}
              <strong className="text-white">EATFIT</strong>, MOI telah hadir di lebih dari{' '}
              <strong className="text-white">100 outlet</strong> untuk menemani pilihan makan dan
              minum harian masyarakat Indonesia.
            </p>
            <p>
              Bagi kami, MOI bukan tentang perubahan hidup yang drastis. MOI adalah tentang pilihan
              kecil yang lebih baik, dilakukan setiap hari, dengan cara yang sederhana dan
              konsisten.
            </p>
            <p className="text-white/90">
              Karena kami percaya, perubahan besar selalu dimulai dari{' '}
              <strong className="text-[#ef9c44]">#LangkahKecil</strong>.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default AboutMoiSection;
