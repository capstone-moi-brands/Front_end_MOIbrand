import { motion } from 'framer-motion';

function ProductThumbnails({ products, activeIndex, onSelect }) {
  return (
    <div className="grid grid-cols-4 gap-2 sm:gap-3 w-full max-w-[350px]">
      {products.map((product, index) => {
        const isActive = activeIndex === index;
        return (
          <motion.button
            key={product.id}
            type="button"
            onClick={() => onSelect(index)}
            aria-pressed={isActive}
            aria-label={`Pilih varian ${product.name}`}
            className={`product-thumb flex flex-col items-center justify-between p-2 h-[86px] sm:h-[96px] cursor-pointer ${
              isActive ? 'active' : ''
            }`}
            animate={{ scale: isActive ? 1.04 : 1 }}
            whileHover={{ scale: isActive ? 1.05 : 1.04 }}
            whileTap={{ scale: 0.96 }}
            transition={{ duration: 0.25 }}
          >
            <div className="w-full flex-1 flex items-center justify-center overflow-hidden">
              <img
                src={product.image}
                alt={product.name}
                draggable={false}
                className={`max-h-[48px] sm:max-h-[56px] w-auto object-contain transition-transform duration-300 ${
                  isActive ? 'scale-105' : 'opacity-90'
                }`}
              />
            </div>
            <span
              className={`mt-1 text-[10.5px] sm:text-[11.5px] font-medium text-center leading-tight whitespace-nowrap transition-colors duration-200 ${
                isActive ? 'text-white' : 'text-white/75'
              }`}
            >
              {product.name}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}

export default ProductThumbnails;
