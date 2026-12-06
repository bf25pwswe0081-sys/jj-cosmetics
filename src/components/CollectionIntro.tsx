import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { PRODUCTS, ProductItem } from '../config/products';

interface CollectionIntroProps {
  onSelectProduct: (product: ProductItem) => void;
}

export const CollectionIntro: React.FC<CollectionIntroProps> = ({ onSelectProduct }) => {
  const stripRef = useRef<HTMLDivElement>(null);

  return (
    <section
      id="collection-intro"
      className="relative min-h-[95vh] w-full flex flex-col justify-center px-5 sm:px-8 md:px-12 py-24 text-[#3B2418] overflow-hidden"
    >
      <div className="max-w-6xl mx-auto w-full mb-12">
        <span className="font-mono-label text-[10px] opacity-55 block mb-3">
          CHAPTER 02 — EXPANDED RANGE
        </span>
        <h2 className="font-display font-black text-[15vw] sm:text-[13vw] md:text-[11vw] leading-[0.84] tracking-[-0.06em] lowercase">
          the collection
        </h2>
      </div>

      {/* Draggable horizontal strip of floating product thumbnails */}
      <div ref={stripRef} className="w-full overflow-hidden cursor-grab active:cursor-grabbing">
        <motion.div
          drag="x"
          dragConstraints={{ left: -520, right: 0 }}
          dragElastic={0.12}
          className="flex gap-5 px-5 sm:px-8 md:px-12 w-max"
        >
          {PRODUCTS.map((product, i) => (
            <motion.button
              key={product.id}
              type="button"
              onClick={() => onSelectProduct(product)}
              whileHover={{ y: -6 }}
              data-cursor="hover"
              data-cursor-label="drag"
              className="w-48 sm:w-56 shrink-0 text-left bg-[#FAF8F5]/85 backdrop-blur-xs border border-[#3B2418]/10 rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono-label text-[9px] opacity-50">
                  0{i + 1} / {product.category}
                </span>
                <span className="font-mono-label text-[10px]">€{product.price}</span>
              </div>
              <div
                className="w-full h-24 rounded-xl mb-3 flex items-center justify-center"
                style={{
                  background: `radial-gradient(circle at 40% 35%, ${product.shades[0].hex}33, ${product.shades[0].hex}88)`,
                }}
              >
                <span
                  className="w-8 h-8 rounded-full shadow-inner border border-white/40"
                  style={{ backgroundColor: product.shades[0].hex }}
                />
              </div>
              <p className="font-display font-bold text-base lowercase tracking-tight">
                {product.name}
              </p>
            </motion.button>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
