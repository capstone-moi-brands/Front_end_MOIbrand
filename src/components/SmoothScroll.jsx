import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

// Membungkus halaman dengan Lenis. Lenis memakai scroll native (bukan transform),
// jadi drag scrollbar, keyboard, dan find-in-page tetap bekerja tanpa glitch.
function SmoothScroll({ children }) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return undefined;

    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.1,
      smoothWheel: true,
    });

    return () => lenis.destroy();
  }, []);

  return children;
}

export default SmoothScroll;
