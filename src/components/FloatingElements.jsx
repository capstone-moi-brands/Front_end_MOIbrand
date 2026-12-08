import { AnimatePresence, motion, useTransform } from 'framer-motion';

function FloatingItem({ item, index, mouseX, mouseY, isProductSpecific }) {
  const depth = item.depth ?? 1;
  const xParallax = useTransform(mouseX, [-1, 1], [-14 * depth, 14 * depth]);
  const yParallax = useTransform(mouseY, [-1, 1], [-12 * depth, 12 * depth]);

  const floatDuration = 4.6 + (index % 4) * 1.1;
  const baseRotate = item.rotate ?? 0;

  return (
    <motion.div
      className="absolute pointer-events-none select-none"
      style={{
        ...item.pos,
        width: `${item.size}px`,
        height: `${item.size}px`,
        x: xParallax,
        y: yParallax,
      }}
      initial={
        isProductSpecific
          ? { opacity: 0, scale: 0.45, y: 40, rotate: baseRotate - 25 }
          : { opacity: 0, scale: 0.8 }
      }
      animate={{
        opacity: item.opacity ?? 0.96,
        scale: 1,
        y: 0,
        rotate: baseRotate,
      }}
      exit={
        isProductSpecific
          ? { opacity: 0, scale: 0.55, y: -35, rotate: baseRotate + 20 }
          : { opacity: 0 }
      }
      transition={{
        duration: isProductSpecific ? 0.65 : 0.8,
        delay: item.delay ?? 0,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <motion.img
        src={item.src}
        alt={item.alt}
        draggable={false}
        className="w-full h-full object-contain drop-shadow-[0_12px_20px_rgba(0,0,0,0.55)]"
        style={{
          filter: item.blur ? `blur(${item.blur}px)` : undefined,
        }}
        animate={{
          y: [0, -10 - (index % 3) * 4, 0],
          x: [0, (index % 2 === 0 ? 1 : -1) * 5, 0],
          rotate: [0, (index % 2 === 0 ? 1 : -1) * 6, 0],
        }}
        transition={{
          duration: floatDuration,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: (index * 0.35) % 2,
        }}
      />
    </motion.div>
  );
}

function FloatingElements({ sharedGarnishes, productGarnishes, productId, mouseX, mouseY }) {
  return (
    <>
      {/* Background & peripheral ambient bokeh garnishes */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-[5] hidden sm:block">
        {sharedGarnishes.map((item, idx) => (
          <FloatingItem
            key={`shared-${idx}`}
            item={item}
            index={idx}
            mouseX={mouseX}
            mouseY={mouseY}
            isProductSpecific={false}
          />
        ))}
      </div>

      {/* Product-specific animated garnishes */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-[25]">
        <AnimatePresence>
          {productGarnishes.map((item, idx) => (
            <FloatingItem
              key={`${productId}-garnish-${idx}`}
              item={item}
              index={idx + 3}
              mouseX={mouseX}
              mouseY={mouseY}
              isProductSpecific
            />
          ))}
        </AnimatePresence>
      </div>
    </>
  );
}

export default FloatingElements;
