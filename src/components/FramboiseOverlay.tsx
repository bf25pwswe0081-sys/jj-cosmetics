import React from 'react';
import { motion } from 'framer-motion';
import { SHADES } from '../config/brand';

interface FramboiseOverlayProps {
  onAddToBag: () => void;
}

export const FramboiseOverlay: React.FC<FramboiseOverlayProps> = ({ onAddToBag }) => {
  return (
    <section
      id="framboise"
      className="relative min-h-[160vh] w-full flex flex-col justify-end px-5 sm:px-8 md:px-12 pb-14 pt-28 pointer-events-none"
    >
      <div className="sticky bottom-12 w-full flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        {/* Bottom-left spec label */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-xs text-[#3B2418]"
        >
          <p className="font-mono-label text-[10px] text-[#B81332] mb-2">
            03/03 — RASPBERRY
          </p>
          <p className="text-sm sm:text-base font-medium leading-snug">
            03/03 — Raspberry. Bitten-berry red that lasts through every coffee.
          </p>
        </motion.div>

        <button
          type="button"
          onClick={onAddToBag}
          data-cursor="hover"
          className="pointer-events-auto self-start sm:self-end px-6 py-3 rounded-full bg-[#B81332] text-[#F4F2EE] font-mono-label text-[10px] hover:bg-[#8E0D26] transition-colors"
        >
          Add framboise — €{SHADES.framboise.price}
        </button>
      </div>
    </section>
  );
};
