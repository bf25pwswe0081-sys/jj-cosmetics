import React from 'react';
import { motion } from 'framer-motion';
import { PRODUCTS, ProductItem } from '../config/products';

interface NewArrivalsMarqueeProps {
  onSelectProduct: (product: ProductItem) => void;
}

export const NewArrivalsMarquee: React.FC<NewArrivalsMarqueeProps> = ({ onSelectProduct }) => {
  const newItems = PRODUCTS.filter((p) => p.tags.includes('new'));
  const loop = [...newItems, ...newItems];

  return (
    <div className="w-full overflow-hidden border-y border-[#3B2418]/12 py-4 bg-[#FAF8F5]/60">
      <motion.div
        animate={{ x: ['0%', '-50%'] }}
        transition={{ duration: 28, ease: 'linear', repeat: Infinity }}
        className="flex items-center gap-10 w-max px-6"
      >
        {loop.map((item, idx) => (
          <button
            key={`${item.id}-${idx}`}
            type="button"
            onClick={() => onSelectProduct(item)}
            data-cursor="hover"
            className="flex items-center gap-3 shrink-0 group"
          >
            <span className="font-mono-label text-[9px] text-[#B81332]">NEW</span>
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: item.shades[0].hex }}
            />
            <span className="font-display font-bold text-sm lowercase tracking-tight group-hover:opacity-65 transition-opacity">
              {item.name}
            </span>
            <span className="font-mono-label text-[9px] opacity-45">€{item.price}</span>
          </button>
        ))}
      </motion.div>
    </div>
  );
};
