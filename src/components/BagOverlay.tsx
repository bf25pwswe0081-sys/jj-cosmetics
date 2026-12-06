import React from 'react';
import { motion } from 'framer-motion';

interface BagOverlayProps {
  onShopKit: () => void;
}

export const BagOverlay: React.FC<BagOverlayProps> = ({ onShopKit }) => {
  return (
    <section
      id="bag"
      className="relative min-h-[160vh] w-full flex items-center px-5 sm:px-8 md:px-12 py-28 pointer-events-none"
    >
      <div className="sticky top-1/3 w-full max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-md text-[#3B2418]"
        >
          <span className="font-mono-label text-[10px] opacity-55 block mb-3">
            THE COMPLETE TRIO — 15% OFF
          </span>
          <h2 className="font-display font-black text-5xl sm:text-6xl md:text-7xl tracking-[-0.05em] leading-[0.92] mb-5">
            It&apos;s in the bag.
          </h2>
          <p className="text-sm sm:text-base text-[#3B2418]/75 leading-relaxed mb-7 max-w-sm">
            All three melting lip tints—cacao, pêche, and framboise—packed inside our signature
            cord-handled tote.
          </p>

          <button
            type="button"
            onClick={onShopKit}
            data-cursor="hover"
            className="pointer-events-auto px-7 py-3.5 rounded-full bg-[#3B2418] text-[#F4F2EE] font-mono-label text-[10px] hover:bg-[#2A170E] transition-colors"
          >
            Shop the kit — €82.00
          </button>
        </motion.div>
      </div>
    </section>
  );
};
