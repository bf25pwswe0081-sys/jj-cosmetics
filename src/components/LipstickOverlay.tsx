import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { scrollState } from '../state/scrollStore';

interface LipstickOverlayProps {
  onSelectProduct: () => void;
}

export const LipstickOverlay: React.FC<LipstickOverlayProps> = ({ onSelectProduct }) => {
  const strokeRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    let rafId = 0;
    const sync = () => {
      if (strokeRef.current) {
        const p = Math.min(Math.max((scrollState.lipstick - 0.15) / 0.65, 0), 1);
        const length = 1400;
        strokeRef.current.style.strokeDashoffset = String(length * (1 - p));
      }
      rafId = requestAnimationFrame(sync);
    };
    rafId = requestAnimationFrame(sync);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <section
      id="lipstick"
      className="relative min-h-[160vh] w-full flex items-center px-5 sm:px-8 md:px-12 py-28 pointer-events-none overflow-hidden"
    >
      {/* Big gradient smear/swatch stroke drawing across the screen */}
      <svg
        viewBox="0 0 1200 320"
        className="fixed inset-x-0 top-1/2 -translate-y-1/2 w-full h-auto pointer-events-none opacity-45"
        style={{ display: 'block' }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="lipstick-smear" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#4A2B1B" />
            <stop offset="50%" stopColor="#E68A6E" />
            <stop offset="100%" stopColor="#B81332" />
          </linearGradient>
        </defs>
        <path
          ref={strokeRef}
          d="M -40 210 C 260 90, 480 260, 780 140 C 960 70, 1100 180, 1260 120"
          fill="none"
          stroke="url(#lipstick-smear)"
          strokeWidth="54"
          strokeLinecap="round"
          strokeDasharray="1400"
          strokeDashoffset="1400"
        />
      </svg>

      <div className="sticky top-1/3 w-full max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-md text-[#F4F2EE]"
        >
          <span className="font-mono-label text-[10px] text-[#E4C3A3] block mb-3">
            LIPS — 01 / VELVET BULLET
          </span>
          <h2 className="font-display font-black text-5xl sm:text-6xl md:text-7xl tracking-[-0.05em] leading-[0.9] lowercase mb-4">
            velvet bullet lipstick
          </h2>
          <p className="text-sm sm:text-base text-[#F4F2EE]/80 max-w-sm leading-relaxed mb-6">
            soft-matte metallic-brown bullet with one-swipe pigment in cacao, pêche, and framboise.
          </p>
          <button
            type="button"
            onClick={onSelectProduct}
            data-cursor="hover"
            className="pointer-events-auto px-6 py-3 rounded-full bg-[#F4F2EE] text-[#3B2418] font-mono-label text-[10px] hover:bg-[#E4C3A3] transition-colors"
          >
            Explore shades — €32
          </button>
        </motion.div>
      </div>
    </section>
  );
};
