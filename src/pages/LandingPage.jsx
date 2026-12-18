import { useState, useEffect, useCallback, useRef } from 'react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import VariantsDetailSection from '../components/VariantsDetailSection';
import AboutMoiSection from '../components/AboutMoiSection';
import TeamSection from '../components/TeamSection';
import products from '../data/products';
import SmoothScroll from '../components/SmoothScroll';
import { useAuth } from '../context/AuthContext';

function LandingPage() {
  const { user, signOut } = useAuth();

  // Default ke index 2 ('Kopi Buah') agar tampilan awal sesuai mockup hero utama
  const [activeIndex, setActiveIndex] = useState(2);
  const [isAutoPlay, setIsAutoPlay] = useState(true);
  const resumeTimerRef = useRef(null);

  const nextSlide = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % products.length);
  }, []);

  // Auto-play lembut setiap 6 detik saat user tidak sedang berpindah manual
  useEffect(() => {
    if (!isAutoPlay) return undefined;
    const interval = setInterval(nextSlide, 6000);
    return () => clearInterval(interval);
  }, [isAutoPlay, nextSlide]);

  // Navigasi panah keyboard
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev + 1) % products.length);
        setIsAutoPlay(false);
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev - 1 + products.length) % products.length);
        setIsAutoPlay(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, []);

  const handleSelectProduct = useCallback((index) => {
    setActiveIndex(index);
    setIsAutoPlay(false);
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => setIsAutoPlay(true), 12000);
  }, []);

  const handleSignOut = useCallback(async () => {
    await signOut();
  }, [signOut]);

  return (
    <SmoothScroll>
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#0a0d07] text-white">
      <Navbar user={user} onSignOut={handleSignOut} />

      <main>
        <Hero
          products={products}
          activeIndex={activeIndex}
          onThumbnailClick={handleSelectProduct}
        />

        <VariantsDetailSection
          products={products}
          activeIndex={activeIndex}
          onSelectVariant={handleSelectProduct}
        />

        <AboutMoiSection />

        <TeamSection />
      </main>
    </div>
    </SmoothScroll>
  );
}

export default LandingPage;
