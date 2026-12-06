import React from 'react';
import { motion } from 'framer-motion';
import { SHADES } from '../config/brand';

interface CacaoMeltOverlayProps {
  onAddToBag: () => void;
}

export const CacaoMeltOverlay: React.FC<CacaoMeltOverlayProps> = ({ onAddToBag }) => {
  const lines = [
    'Cold-pressed cacao butter',
    'meets sheer espresso pigment.',
    'Zero stickiness. Pure melt.',
  ];

  return (
    <section
      id="cacao-melt"
      className="relative min-h-[160vh] w-full flex items-center px-5 sm:px-8 md:px-12 py-28 pointer-events-none"
    >
      <div className="sticky top-1/3 w-full max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-end justify-between gap-10">
        <div className="max-w-md text-[#F4F2EE]">
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.4 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="font-mono-label text-[10px] text-[#E4C3A3] block mb-4"
          >
            {SHADES.cacao.label}
          </motion.span>

          <h2 className="font-display font-extrabold text-4xl sm:text-5xl md:text-6xl leading-[0.95] tracking-[-0.05em] mb-6">
            {lines.map((line, i) => (
              <span key={line} className="block overflow-hidden">
                <motion.span
                  initial={{ y: '110%', opacity: 0 }}
                  whileInView={{ y: '0%', opacity: 1 }}
                  viewport={{ once: false, amount: 0.35 }}
                  transition={{
                    duration: 0.85,
                    delay: i * 0.1,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="block"
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h2>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.4 }}
            transition={{ duration: 0.8, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="text-sm sm:text-base text-[#F4F2EE]/80 max-w-sm leading-relaxed mb-7"
          >
            {SHADES.cacao.description}
          </motion.p>

          <button
            type="button"
            onClick={onAddToBag}
            data-cursor="hover"
            className="pointer-events-auto inline-flex items-center gap-3 px-6 py-3 rounded-full bg-[#F4F2EE] text-[#3B2418] font-mono-label text-[10px] hover:bg-[#E4C3A3] transition-colors"
          >
            <span>Add cacao — €{SHADES.cacao.price}</span>
          </button>
        </div>

        <div className="hidden md:block text-right text-[#F4F2EE]/65">
          <p className="font-mono-label text-[10px]">FINISH</p>
          <p className="font-display font-semibold text-lg tracking-tight text-[#F4F2EE]">
            Velvet Ganache Glaze
          </p>
        </div>
      </div>
    </section>
  );
};
