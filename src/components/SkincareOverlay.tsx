import React from 'react';
import { motion } from 'framer-motion';

interface SkincareOverlayProps {
  onSelectProduct: () => void;
}

export const SkincareOverlay: React.FC<SkincareOverlayProps> = ({ onSelectProduct }) => {
  return (
    <section
      id="skincare"
      className="relative min-h-[160vh] w-full flex items-center px-5 sm:px-8 md:px-12 py-28 pointer-events-none"
    >
      <div className="sticky top-1/3 w-full max-w-6xl mx-auto flex justify-end">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-md text-[#3B2418] text-left md:text-right"
        >
          <span className="font-mono-label text-[10px] opacity-60 block mb-3">
            SKIN — 04 / CLINICAL BARRIER
          </span>
          <h2 className="font-display font-black text-5xl sm:text-6xl md:text-7xl tracking-[-0.05em] leading-[0.9] lowercase mb-4">
            dew &amp; barrier care
          </h2>
          <p className="text-sm sm:text-base text-[#3B2418]/80 max-w-sm md:ml-auto leading-relaxed mb-6">
            frosted-glass hydrating serum, whipped ceramide cream, and mineral veil spf 50.
          </p>
          <button
            type="button"
            onClick={onSelectProduct}
            data-cursor="hover"
            className="pointer-events-auto px-6 py-3 rounded-full bg-[#3B2418] text-[#F4F2EE] font-mono-label text-[10px] hover:bg-[#2A170E] transition-colors"
          >
            Explore skincare — from €36
          </button>
        </motion.div>
      </div>
    </section>
  );
};
