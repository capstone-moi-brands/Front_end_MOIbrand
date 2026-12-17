import kopiBuahImg from '../assets/images/kopi-buah.png';
import saladMoiImg from '../assets/images/salad-moi.png';
import holaJusImg from '../assets/images/hola-jus.png';
import eatfitImg from '../assets/images/eatfit.png';

import iceImg from '../assets/images/garnish_ice.png';
import mintImg from '../assets/images/garnish_mint.png';
import beanImg from '../assets/images/garnish_coffee_bean.png';
import strawberryImg from '../assets/images/garnish_strawberry.png';
import orangeImg from '../assets/images/garnish_orange.png';
import kiwiImg from '../assets/images/garnish_kiwi.png';
import dragonFruitImg from '../assets/images/garnish_dragon_fruit.png';
import broccoliImg from '../assets/images/garnish_broccoli.png';
import carrotImg from '../assets/images/garnish_carrot.png';

export const garnishImages = {
  ice: iceImg,
  mint: mintImg,
  bean: beanImg,
  strawberry: strawberryImg,
  orange: orangeImg,
  kiwi: kiwiImg,
  dragonFruit: dragonFruitImg,
  broccoli: broccoliImg,
  carrot: carrotImg,
};

// Ordered left-to-right matching the 4 reference thumbnail slots:
// 1. Salad MOI, 2. Hola Jus, 3. Kopi Buah, 4. EATFIT
const products = [
  {
    id: 'salad-moi',
    name: 'Salad MOI',
    watermark: 'SALAD MOI',
    title: 'Salad Buah &\nKesegaran Alami',
    description:
      'Nikmati kesegaran salad buah kaya serat dari MOI Fresh dengan topping buah segar melimpah dan keju gurih yang menggugah selera.',
    price: 28000,
    calories: '240 kcal',
    badge: 'High Fiber',
    tagline: 'Kaya Serat, Segar & Mengenyangkan',
    benefits: [
      'Membantu melancarkan pencernaan berkat kandungan serat tinggi dari buah-buahan segar.',
      'Kaya vitamin C dan antioksidan alami untuk menjaga daya tahan tubuh.',
      'Memberikan energi tahan lama dan rasa kenyang lebih stabil tanpa rasa begah.',
      'Kombinasi keju gurih dan saus creamy ringan menambah asupan kalsium dan protein.',
    ],
    ingredients: ['Kiwi Segar', 'Stroberi', 'Anggur Merah', 'Jeruk Manis', 'Keju Cheddar', 'Yogurt Dressing'],
    bestFor: 'Camilan sehat siang hari, menu diet seimbang, atau pengganti dessert.',
    servingInfo: 'Disajikan dingin dalam bowl higienis 350 ml.',
    image: saladMoiImg,
    imageType: 'bowl',
    spotlightColor: 'rgba(130, 148, 42, 0.24)',
    lightSpotlightColor: 'rgba(244, 114, 30, 0.22)',
    bgGradient:
      'radial-gradient(ellipse 68% 60% at 24% 88%, rgba(112, 68, 18, 0.56) 0%, transparent 62%), radial-gradient(ellipse 65% 55% at 72% 24%, rgba(34, 52, 18, 0.65) 0%, transparent 64%), linear-gradient(145deg, #0b1108 0%, #15180c 48%, #070705 100%)',
    lightBgGradient:
      'radial-gradient(ellipse 66% 58% at 22% 88%, rgba(244, 114, 30, 0.22) 0%, transparent 62%), radial-gradient(ellipse 65% 56% at 76% 22%, rgba(77, 96, 128, 0.2) 0%, transparent 64%), radial-gradient(ellipse 42% 44% at 50% 58%, rgba(0, 174, 239, 0.08) 0%, transparent 72%), linear-gradient(145deg, #F6EDE4 0%, #E9D9CA 50%, #E3D0BF 100%)',
    garnishes: [
      { src: kiwiImg, alt: 'Kiwi', pos: { bottom: '16%', left: '36%' }, size: 68, rotate: -22, delay: 0.05, depth: 1.2 },
      { src: strawberryImg, alt: 'Strawberry', pos: { bottom: '10%', left: '39%' }, size: 62, rotate: -14, delay: 0.1, depth: 1.4 },
      { src: strawberryImg, alt: 'Strawberry Slice', pos: { bottom: '5%', left: '43%' }, size: 58, rotate: 28, delay: 0.14, depth: 1.6 },
      { src: orangeImg, alt: 'Orange', pos: { bottom: '16%', left: '57%' }, size: 68, rotate: 18, delay: 0.08, depth: 1.1 },
      { src: iceImg, alt: 'Ice Cube', pos: { bottom: '9%', left: '58%' }, size: 60, rotate: 15, delay: 0.16, depth: 1.5 },
      { src: mintImg, alt: 'Mint Leaf', pos: { bottom: '2%', left: '16%' }, size: 78, rotate: -35, blur: 1.5, delay: 0.12, depth: 1.8 },
    ],
  },
  {
    id: 'hola-jus',
    name: 'Hola Jus',
    watermark: 'HOLA JUS',
    title: 'Jus Buah Naga &\nKesegaran Alami',
    description:
      'Rasakan kesegaran jus buah naga merah segar dari Hola Jus di MOI Fresh, kaya akan vitamin dan serat alami untuk menemani harimu.',
    price: 22000,
    calories: '165 kcal',
    badge: '100% Pure Fruit',
    tagline: 'Antioksidan Tinggi dari Buah Naga Merah Asli',
    benefits: [
      'Sumber antioksidan betasianin alami untuk membantu melawan radikal bebas dan menjaga kesehatan kulit.',
      'Membantu hidrasi tubuh sekaligus menyegarkan tenggorokan secara alami.',
      'Kaya zat besi, magnesium, dan vitamin B untuk mendukung metabolisme harian.',
      'Bebas pewarna sintetis — warna magenta pekat berasal 100% dari buah naga merah segar.',
    ],
    ingredients: ['Buah Naga Merah Asli', 'Madu Alami', 'Crystal-Clear Ice', 'Perasan Lemon Segar'],
    bestFor: 'Penyegar setelah aktivitas luar ruangan, olahraga, atau booster vitamin harian.',
    servingInfo: 'Cup 450 ml cold-pressed & freshly blended.',
    image: holaJusImg,
    imageType: 'cup',
    spotlightColor: 'rgba(182, 24, 92, 0.28)',
    lightSpotlightColor: 'rgba(244, 114, 30, 0.2)',
    bgGradient:
      'radial-gradient(ellipse 65% 58% at 24% 88%, rgba(110, 62, 16, 0.56) 0%, transparent 62%), radial-gradient(ellipse 65% 55% at 72% 24%, rgba(36, 48, 20, 0.6) 0%, transparent 64%), radial-gradient(ellipse 38% 42% at 50% 62%, rgba(156, 20, 74, 0.25) 0%, transparent 70%), linear-gradient(145deg, #0b1108 0%, #16140c 48%, #070705 100%)',
    lightBgGradient:
      'radial-gradient(ellipse 65% 58% at 22% 88%, rgba(244, 114, 30, 0.2) 0%, transparent 62%), radial-gradient(ellipse 65% 56% at 76% 22%, rgba(77, 96, 128, 0.22) 0%, transparent 64%), radial-gradient(ellipse 40% 42% at 50% 62%, rgba(219, 74, 134, 0.14) 0%, transparent 70%), linear-gradient(145deg, #F6EDE4 0%, #E9D9CA 50%, #E5D2C3 100%)',
    garnishes: [
      { src: dragonFruitImg, alt: 'Dragon Fruit Left', pos: { bottom: '12%', left: '39%' }, size: 98, rotate: -26, delay: 0.06, depth: 0.9 },
      { src: dragonFruitImg, alt: 'Dragon Fruit Top Left', pos: { bottom: '33%', left: '38%' }, size: 58, rotate: 32, delay: 0.12, depth: 1.3 },
      { src: dragonFruitImg, alt: 'Dragon Fruit Right', pos: { bottom: '18%', left: '55%' }, size: 94, rotate: 24, delay: 0.08, depth: 0.9 },
      { src: dragonFruitImg, alt: 'Dragon Fruit Top Right', pos: { bottom: '38%', left: '58%' }, size: 52, rotate: -18, delay: 0.16, depth: 1.4 },
      { src: kiwiImg, alt: 'Kiwi Slice', pos: { bottom: '14%', left: '35%' }, size: 58, rotate: -16, delay: 0.1, depth: 1.3 },
      { src: mintImg, alt: 'Mint Leaf', pos: { bottom: '2%', left: '16%' }, size: 78, rotate: -30, blur: 1.5, delay: 0.14, depth: 1.8 },
    ],
  },
  {
    id: 'kopi-buah',
    name: 'Kopi Buah',
    watermark: 'Kopi Buah',
    title: 'Kopi Buah &\nKesegaran Alami',
    description:
      'Kopi Buah dari MOI Fresh menghadirkan cara baru ngopi dengan perpaduan kopi dan buah asli—ringan, segar, dan jadi pilihan baru yang berbeda di Indonesia.',
    price: 25000,
    calories: '140 kcal',
    badge: 'Signature Blend',
    tagline: 'Perpaduan Unik Kopi Pilihan & Sari Buah Segar',
    benefits: [
      'Memberikan dorongan fokus dan energi alami tanpa rasa enek atau terlalu berat di lambung.',
      'Sensasi rasa asam-manis buah asli berpadu dengan aroma kopi yang bersih dan menyegarkan.',
      'Lebih rendah kalori dibanding kopi susu kekinian yang tinggi krimer dan gula.',
      'Cocok untuk penikmat kopi maupun pemula yang ingin mencoba pengalaman ngopi baru.',
    ],
    ingredients: ['House Espresso Blend', 'Irisan Jeruk Segar', 'Stroberi Segar', 'Nektar Buah', 'Crystal Ice'],
    bestFor: 'Teman kerja, kuliah, meeting pagi, atau penyemangat sore hari.',
    servingInfo: 'Cup 400 ml diracik fresh over crystal-clear ice.',
    image: kopiBuahImg,
    imageType: 'cup',
    spotlightColor: 'rgba(180, 92, 28, 0.34)',
    lightSpotlightColor: 'rgba(244, 114, 30, 0.24)',
    bgGradient:
      'radial-gradient(ellipse 68% 60% at 24% 88%, rgba(124, 68, 16, 0.62) 0%, transparent 62%), radial-gradient(ellipse 65% 55% at 72% 24%, rgba(30, 48, 18, 0.65) 0%, transparent 64%), radial-gradient(ellipse 36% 42% at 50% 60%, rgba(155, 62, 18, 0.28) 0%, transparent 72%), linear-gradient(145deg, #0b1108 0%, #17130b 48%, #070705 100%)',
    lightBgGradient:
      'radial-gradient(ellipse 68% 60% at 22% 88%, rgba(244, 114, 30, 0.24) 0%, transparent 62%), radial-gradient(ellipse 65% 55% at 76% 22%, rgba(77, 96, 128, 0.22) 0%, transparent 64%), radial-gradient(ellipse 38% 42% at 50% 60%, rgba(0, 174, 239, 0.09) 0%, transparent 72%), linear-gradient(145deg, #F6EDE4 0%, #E9D9CA 50%, #E2CFC0 100%)',
    garnishes: [
      { src: mintImg, alt: 'Mint Behind Cup', pos: { bottom: '18%', left: '57%' }, size: 78, rotate: 24, delay: 0.06, depth: 0.9 },
      { src: iceImg, alt: 'Ice Cube Left', pos: { bottom: '15%', left: '34%' }, size: 54, rotate: -18, delay: 0.1, depth: 1.3 },
      { src: beanImg, alt: 'Coffee Bean Lower Right', pos: { bottom: '14%', left: '62%' }, size: 38, rotate: 42, delay: 0.14, depth: 1.2 },
      { src: orangeImg, alt: 'Orange Accent', pos: { bottom: '42%', left: '35%' }, size: 56, rotate: -25, blur: 0.5, delay: 0.12, depth: 1.1 },
    ],
  },
  {
    id: 'eatfit',
    name: 'EATFIT',
    watermark: 'EATFIT',
    title: 'Makanan Sehat\n& Kaya Nutrisi',
    description:
      'Nikmati semangkuk penuh nutrisi seimbang dari EATFIT di MOI Fresh, perpaduan pas protein berkualitas dan serat alami untuk mendukung pola hidup sehatmu.',
    price: 38000,
    calories: '460 kcal',
    badge: 'High Protein',
    tagline: 'Nutrisi Lengkap: Protein, Serat & Karbohidrat Kompleks',
    benefits: [
      'Tinggi protein dari dada ayam panggang dan telur rebus untuk pemulihan dan massa otot.',
      'Menggunakan nasi merah sebagai karbohidrat kompleks agar energi lepas perlahan dan tidak mudah lapar.',
      'Dilengkapi brokoli, buncis, dan wortel kukus untuk memenuhi kebutuhan vitamin dan mineral harian.',
      'Porsi terukur dan seimbang untuk mendukung program hidup sehat maupun fitness.',
    ],
    ingredients: ['Dada Ayam Panggang', 'Nasi Merah', 'Telur Rebus', 'Brokoli', 'Wortel', 'Buncis Segar'],
    bestFor: 'Makan siang sehat di kantor, menu post-workout, atau makan malam bernutrisi.',
    servingInfo: 'Kraft bowl ramah lingkungan 550 gr, siap santap.',
    image: eatfitImg,
    imageType: 'bowl',
    spotlightColor: 'rgba(176, 122, 32, 0.3)',
    lightSpotlightColor: 'rgba(244, 114, 30, 0.22)',
    bgGradient:
      'radial-gradient(ellipse 68% 60% at 24% 88%, rgba(138, 86, 20, 0.6) 0%, transparent 62%), radial-gradient(ellipse 65% 55% at 72% 24%, rgba(32, 50, 18, 0.65) 0%, transparent 64%), linear-gradient(145deg, #0b1108 0%, #16140b 48%, #070705 100%)',
    lightBgGradient:
      'radial-gradient(ellipse 68% 60% at 22% 88%, rgba(244, 114, 30, 0.22) 0%, transparent 62%), radial-gradient(ellipse 65% 55% at 76% 22%, rgba(77, 96, 128, 0.2) 0%, transparent 64%), radial-gradient(ellipse 40% 42% at 50% 58%, rgba(0, 174, 239, 0.08) 0%, transparent 72%), linear-gradient(145deg, #F6EDE4 0%, #E9D9CA 50%, #E2CFC0 100%)',
    garnishes: [
      { src: broccoliImg, alt: 'Broccoli Top Left', pos: { bottom: '46%', left: '36%' }, size: 60, rotate: -18, delay: 0.06, depth: 1.1 },
      { src: broccoliImg, alt: 'Broccoli Bottom Left', pos: { bottom: '11%', left: '35%' }, size: 76, rotate: 16, delay: 0.1, depth: 1.4 },
      { src: broccoliImg, alt: 'Broccoli Bottom Center', pos: { bottom: '8%', left: '51%' }, size: 56, rotate: -24, delay: 0.14, depth: 1.2 },
      { src: carrotImg, alt: 'Carrot Right', pos: { bottom: '15%', left: '57%' }, size: 84, rotate: 38, delay: 0.08, depth: 1.3 },
      { src: carrotImg, alt: 'Carrot Left', pos: { bottom: '8%', left: '39%' }, size: 80, rotate: -48, delay: 0.12, depth: 1.2 },
      { src: iceImg, alt: 'Ice Cube', pos: { bottom: '9%', left: '58%' }, size: 60, rotate: 10, delay: 0.16, depth: 1.5 },
      { src: kiwiImg, alt: 'Kiwi Hint', pos: { bottom: '18%', left: '34%' }, size: 54, rotate: -20, delay: 0.15, depth: 1.0 },
      { src: strawberryImg, alt: 'Strawberry Right', pos: { bottom: '56%', left: '90%' }, size: 52, rotate: 22, delay: 0.18, depth: 1.6 },
      { src: mintImg, alt: 'Mint Leaf', pos: { bottom: '2%', left: '16%' }, size: 78, rotate: -30, blur: 1.5, delay: 0.14, depth: 1.8 },
    ],
  },
];

export const sharedAmbientGarnishes = [
  { src: iceImg, alt: 'Foreground Ice Cube', pos: { top: '14%', left: '-1.5%' }, size: 96, rotate: 18, blur: 3.2, depth: 2.2, opacity: 0.88 },
  { src: mintImg, alt: 'Top Mint Leaf', pos: { top: '-2%', left: '49%' }, size: 84, rotate: 35, blur: 1.6, depth: 1.8, opacity: 0.9 },
  { src: beanImg, alt: 'Top Right Coffee Bean', pos: { top: '4%', right: '0.5%' }, size: 74, rotate: 38, blur: 2.8, depth: 2.1, opacity: 0.85 },
  { src: strawberryImg, alt: 'Upper Left Strawberry', pos: { top: '12%', left: '32%' }, size: 36, rotate: -22, blur: 0.6, depth: 1.1, opacity: 0.92 },
  { src: mintImg, alt: 'Mid Left Mint', pos: { top: '28%', left: '32%' }, size: 70, rotate: -38, blur: 0, depth: 1.3, opacity: 0.95 },
  { src: iceImg, alt: 'Upper Right Ice Small', pos: { top: '15%', left: '66%' }, size: 34, rotate: 22, blur: 0.4, depth: 1.0, opacity: 0.85 },
  { src: beanImg, alt: 'Right Mid Coffee Bean', pos: { top: '30%', left: '67%' }, size: 52, rotate: -24, blur: 0.5, depth: 1.2, opacity: 0.9 },
  { src: beanImg, alt: 'Bottom Left Coffee Bean', pos: { bottom: '-3%', left: '14%' }, size: 112, rotate: 45, blur: 3.5, depth: 2.4, opacity: 0.88 },
  { src: beanImg, alt: 'Bottom Right Coffee Bean', pos: { bottom: '-4%', left: '72%' }, size: 88, rotate: -18, blur: 3.2, depth: 2.3, opacity: 0.85 },
];

export const promos = [
  {
    id: 'morning-boost',
    tag: 'HEMAT 20%',
    title: 'Morning Energy Combo',
    subtitle: 'Kopi Buah + EATFIT Bowl',
    description: 'Kombinasi kopi buah segar dan nutrisi protein lengkap untuk memulai hari lebih produktif.',
    originalPrice: 63000,
    promoPrice: 50000,
    items: ['kopi-buah', 'eatfit'],
    accent: '#e88a2e',
  },
  {
    id: 'fresh-vitamin',
    tag: 'BEST SELLER',
    title: 'Vitamin Glow Duo',
    subtitle: 'Salad MOI + Hola Jus',
    description: 'Asupan serat, vitamin C, dan antioksidan alami dari buah pilihan terbaik setiap hari.',
    originalPrice: 50000,
    promoPrice: 41000,
    items: ['salad-moi', 'hola-jus'],
    accent: '#d6336c',
  },
  {
    id: 'all-fresh-pack',
    tag: 'OFFICE PACK',
    title: 'MOI Complete Quartet',
    subtitle: '4 Varian Lengkap MOI Fresh',
    description: 'Nikmati keempat signature kami sekaligus untuk berbagi bersama tim atau keluarga.',
    originalPrice: 113000,
    promoPrice: 92000,
    items: ['salad-moi', 'hola-jus', 'kopi-buah', 'eatfit'],
    accent: '#7ea832',
  },
];

export default products;
