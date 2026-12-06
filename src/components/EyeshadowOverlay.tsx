import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { scrollState } from '../state/scrollStore';

interface EyeshadowOverlayProps {
  onSelectProduct: () => void;
}

export const EyeshadowOverlay: React.FC<EyeshadowOverlayProps> = ({ onSelectProduct }) => {
  const swatchRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    let rafId = 0;
    const sync = () => {
      if (swatchRef.current) {
        const p = Math.min(Math.max((scrollState.eyeshadow - 0.45) / 0.45, 0), 1);
        swatchRef.current.style.strokeDashoffset = String(1100 * (1 - p));
      }
      rafId = requestAnimationFrame(sync);
    };
    rafId = requestAnimationFrame(sync);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <section
      id="eyeshadow"
      className="relative min-h-[160vh] w-full flex items-center px-5 sm:px-8 md:px-12 py-28 pointer-events-none overflow-hidden"
    >
      {/* Colour swatch left by the swiping brush */}
      <svg
        viewBox="0 0 1000 220"
        className="fixed inset-x-0 top-1/2 -translate-y-1/2 w-full h-auto pointer-events-none opacity-35"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="eye-swatch" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6D432E" />
            <stop offset="55%" stopColor="#C49692" />
            <stop offset="100%" stopColor="#D8B77C" />
          </linearGradient>
        </defs>
        <path
          ref={swatchRef}
          d="M -20 120 Q 320 40, 560 130 T 1040 90"
          fill="none"
          stroke="url(#eye-swatch)"
          strokeWidth="38"
          strokeLinecap="round"
          strokeDasharray="1100"
          strokeDashoffset="1100"
        />
      </svg>

      <div className="sticky top-1/3 w-full max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-md text-[#3B2418]"
        >
          <span className="font-mono-label text-[10px] opacity-60 block mb-3">
            EYES — 03 / NINE-PAN COMPACT
          </span>
          <h2 className="font-display font-black text-5xl sm:text-6xl md:text-7xl tracking-[-0.05em] leading-[0.9] lowercase mb-4">
            nine-pan studio palette
          </h2>
          <p className="text-sm sm:text-base text-[#3B2418]/80 max-w-sm leading-relaxed mb-6">
            warm browns, peach, raspberry, soft gold shimmer, and matte cream in a hinged compact.
          </p>
          <button
            type="button"
            onClick={onSelectProduct}
            data-cursor="hover"
            className="pointer-events-auto px-6 py-3 rounded-full bg-[#3B2418] text-[#F4F2EE] font-mono-label text-[10px] hover:bg-[#2A170E] transition-colors"
          >
            Shop palette — €54
          </button>
        </motion.div>
      </div>
    </section>
  );
};
