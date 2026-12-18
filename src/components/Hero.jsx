import { useEffect } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { FiInstagram } from "react-icons/fi";
import { FaTiktok } from "react-icons/fa";
import FloatingElements from "./FloatingElements";
import ProductThumbnails from "./ProductThumbnails";
import { sharedAmbientGarnishes } from "../data/products";
import { useTheme } from "../context/ThemeContext";

function Hero({ products, activeIndex, onThumbnailClick }) {
  const { isLight } = useTheme();
  const product = products[activeIndex];
  const heroBg = isLight
    ? product.lightBgGradient || product.bgGradient
    : product.bgGradient;
  const heroSpot = isLight
    ? product.lightSpotlightColor || product.spotlightColor
    : product.spotlightColor;

  // Smooth spring-damped mouse parallax
  const rawMouseX = useMotionValue(0);
  const rawMouseY = useMotionValue(0);
  const mouseX = useSpring(rawMouseX, { stiffness: 75, damping: 22 });
  const mouseY = useSpring(rawMouseY, { stiffness: 75, damping: 22 });

  const watermarkParallaxX = useTransform(mouseX, [-1, 1], [-8, 8]);
  const watermarkParallaxY = useTransform(mouseY, [-1, 1], [-5, 5]);

  useEffect(() => {
    const handleMouseMove = (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      rawMouseX.set(nx);
      rawMouseY.set(ny);
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [rawMouseX, rawMouseY]);

  return (
    <section
      id="home"
      className="relative min-h-screen lg:h-screen lg:min-h-[600px] lg:max-h-[960px] w-full flex items-center overflow-hidden bg-[#0a0d07]"
    >
      {/* Crossfading moody background gradient */}
      <AnimatePresence>
        <motion.div
          key={`${product.id}-${isLight ? "light" : "dark"}-bg`}
          className="absolute inset-0 z-0"
          style={{ background: heroBg }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.75, ease: "easeInOut" }}
        />
      </AnimatePresence>

      {/* Subtle golden atmospheric mist & sparkle glow at lower-left/center */}
      <div
        className="absolute -bottom-16 left-[10%] w-[520px] h-[300px] rounded-full pointer-events-none z-[1] animate-mist blur-[70px]"
        style={{ background: heroSpot }}
      />

      {/* Giant Background Watermark Text with smooth horizontal video-style glide */}
      <motion.div
        className="absolute inset-x-0 top-[15%] sm:top-[16%] lg:top-[15%] flex items-center justify-center z-[2] overflow-hidden pointer-events-none"
        style={{ x: watermarkParallaxX, y: watermarkParallaxY }}
      >
        <div className="relative w-full h-[12vw] min-h-[80px] max-h-[200px] flex items-center justify-center">
          <AnimatePresence>
            <motion.span
              key={`${product.id}-watermark`}
              className="watermark-text absolute text-center"
              initial={{ opacity: 0, x: 110 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -110 }}
              transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
            >
              {product.watermark}
            </motion.span>
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Floating Garnish Images (Shared Bokeh + Product-Specific) */}
      <FloatingElements
        sharedGarnishes={sharedAmbientGarnishes}
        productGarnishes={product.garnishes}
        productId={product.id}
        mouseX={mouseX}
        mouseY={mouseY}
      />

      {/* Main 3-Column Content */}
      <div className="relative z-20 w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 pt-20 pb-6 lg:py-0">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-4 items-center lg:h-[calc(100vh-80px)] lg:max-h-[820px]">
          {/* LEFT — Title, Description & CTA */}
          <div className="lg:col-span-4 flex flex-col justify-center lg:mt-10 order-2 lg:order-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${product.id}-text`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <h1
                  className={`font-serif-display font-semibold text-white leading-[1.14] tracking-[-0.01em] mb-4 whitespace-pre-line ${
                    isLight
                      ? "drop-shadow-[0_2px_12px_rgba(255,255,255,0.6)]"
                      : "drop-shadow-[0_4px_20px_rgba(0,0,0,0.4)]"
                  }`}
                  style={{ fontSize: "clamp(1.75rem, 2.75vw, 2.85rem)" }}
                >
                  {product.title}
                </h1>
                <p className="text-[12.5px] sm:text-[13px] xl:text-[14px] text-white/75 leading-[1.6] max-w-[350px]">
                  {product.description}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* CENTER — Hero Product Stage with Video-Style Overlapping Rise-Up Transition */}
          <div className="lg:col-span-4 flex items-end justify-center relative h-[280px] sm:h-[340px] lg:h-[min(68vh,480px)] order-1 lg:order-2">
            {/* Soft spotlight glow behind product */}
            <motion.div
              key={`${product.id}-halo`}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7 }}
              className="absolute bottom-[10%] w-[240px] sm:w-[300px] h-[210px] rounded-full blur-[65px] pointer-events-none"
              style={{ background: heroSpot }}
            />

            {/* Ground shadow under cup/bowl */}
            <div
              className={`absolute bottom-[3%] w-[190px] sm:w-[240px] h-[30px] rounded-full blur-xl pointer-events-none z-[12] transition-colors duration-500 ${
                isLight ? "bg-[#3d311f]/25" : "bg-black/75"
              }`}
            />

            {/* Overlapping AnimatePresence without mode="wait" so incoming cup rises IN FRONT of receding cup */}
            <div className="relative w-full h-full flex items-end justify-center pb-2 sm:pb-3">
              <AnimatePresence initial={false}>
                <motion.div
                  key={`${product.id}-hero-img`}
                  className="absolute inset-x-0 bottom-2 sm:bottom-3 flex items-end justify-center"
                  style={{ zIndex: 18 }}
                  initial={{ opacity: 0, y: 145, scale: 0.88 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    zIndex: 20,
                    transition: {
                      duration: 0.72,
                      ease: [0.22, 1, 0.36, 1],
                    },
                  }}
                  exit={{
                    opacity: 0,
                    y: 50,
                    scale: 0.84,
                    zIndex: 10,
                    transition: {
                      duration: 0.52,
                      ease: [0.4, 0, 0.2, 1],
                    },
                  }}
                >
                  <motion.img
                    src={product.image}
                    alt={product.name}
                    draggable={false}
                    animate={{ y: [0, -6, 0] }}
                    transition={{
                      duration: 4.8,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className={`${
                      product.imageType === "cup"
                        ? "h-[260px] sm:h-[320px] lg:h-[min(62vh,440px)] w-auto object-contain select-none"
                        : "w-[230px] sm:w-[290px] lg:w-[min(27vw,375px)] h-auto object-contain select-none mb-2 lg:mb-4"
                    } ${
                      isLight
                        ? "drop-shadow-[0_18px_28px_rgba(45,35,18,0.22)]"
                        : "drop-shadow-[0_24px_38px_rgba(0,0,0,0.7)]"
                    }`}
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* RIGHT — Varian Utama Kami + 4 Thumbnails */}
          <div className="lg:col-span-4 flex flex-col justify-center items-start lg:pl-4 lg:mt-10 order-3">
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 0.75,
                delay: 0.15,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="w-full"
            >
              <h2 className="font-serif-display italic text-[1.3rem] sm:text-[1.5rem] font-medium text-[#f4f1ea] mb-2 tracking-wide">
                Varian Utama Kami
              </h2>
              <p className="text-[12px] sm:text-[12.5px] text-white/75 leading-[1.55] mb-5 max-w-[320px]">
                Small-batch ingredients over crystal-clear ice. Refreshing,
                smooth and made to order.
              </p>

              <ProductThumbnails
                products={products}
                activeIndex={activeIndex}
                onSelect={onThumbnailClick}
              />
            </motion.div>
          </div>
        </div>
      </div>

      {/* Bottom Right Social Icons */}
      <motion.div
        className="absolute bottom-4 right-6 sm:bottom-6 sm:right-10 lg:right-14 flex items-center gap-5 z-30"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.35 }}
      >
        <a
          href="https://www.instagram.com/moifresh.id/"
          target="_blank"
          rel="noreferrer"
          aria-label="Instagram MOI Fresh"
          className="text-white/60 hover:text-white transition-colors duration-200"
        >
          <FiInstagram size={19} />
        </a>
        <a
          href="https://www.tiktok.com/@moibrands"
          target="_blank"
          rel="noreferrer"
          aria-label="TikTok MOI Fresh"
          className="text-white/60 hover:text-white transition-colors duration-200"
        >
          <FaTiktok size={17} />
        </a>
      </motion.div>
    </section>
  );
}

export default Hero;
