import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, MessageCircle, Bookmark, Send } from 'lucide-react';
import { SHADES } from '../config/brand';

interface PecheOverlayProps {
  onAddToBag: () => void;
}

export const PecheOverlay: React.FC<PecheOverlayProps> = ({ onAddToBag }) => {
  const [liked, setLiked] = useState(true);
  const [layeredFinish, setLayeredFinish] = useState(false);

  return (
    <section
      id="peche"
      className="relative min-h-[160vh] w-full flex items-center px-5 sm:px-8 md:px-12 py-28 pointer-events-none"
    >
      <div className="sticky top-24 w-full max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 items-center gap-10">
        {/* Spacer on left for balance */}
        <div className="hidden md:block md:col-span-2" />

        {/* Centre: Mock Instagram-style social post card */}
        <motion.div
          initial={{ opacity: 0, y: 26, rotate: -2 }}
          whileInView={{ opacity: 1, y: 0, rotate: -1.5 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="md:col-span-5 pointer-events-auto mx-auto w-full max-w-[330px] bg-[#FAF8F5] rounded-2xl shadow-[0_28px_60px_-15px_rgba(59,36,24,0.22)] border border-[#3B2418]/8 overflow-hidden text-[#3B2418]"
        >
          {/* Card header */}
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#E68A6E] to-[#F7C5B0] flex items-center justify-center font-display font-bold text-[10px] text-[#3B2418]">
                jj
              </div>
              <div>
                <p className="text-xs font-semibold leading-none">jj.cosmetics</p>
                <p className="font-mono-label text-[8px] opacity-55 mt-0.5">PARIS — STUDIO</p>
              </div>
            </div>
            <span className="font-mono-label text-[9px] opacity-50">•••</span>
          </div>

          {/* Swatch / Editorial Visual */}
          <div
            className="relative h-64 w-full flex items-center justify-center transition-colors duration-500"
            style={{
              background: layeredFinish
                ? 'radial-gradient(circle at 40% 35%, #F6C3AF 0%, #DF785B 70%, #B8523A 100%)'
                : 'radial-gradient(circle at 40% 35%, #FCE0D4 0%, #F2B8A0 65%, #E68A6E 100%)',
            }}
          >
            <span className="font-mono-label text-[9px] text-[#3B2418]/65 bg-[#FAF8F5]/75 backdrop-blur-xs px-3 py-1 rounded-full">
              {layeredFinish ? '2 COATS — NECTAR' : '1 COAT — SHEER WASH'}
            </span>
          </div>

          {/* Social actions */}
          <div className="px-4 pt-3 pb-4">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => setLiked((v) => !v)}
                  data-cursor="hover"
                  aria-label="Like post"
                  className="transition-transform active:scale-125"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      liked ? 'fill-[#B81332] text-[#B81332]' : 'text-[#3B2418]'
                    }`}
                  />
                </button>
                <MessageCircle className="w-4 h-4 opacity-80" />
                <Send className="w-4 h-4 opacity-80" />
              </div>
              <Bookmark className="w-4 h-4 opacity-80" />
            </div>
            <p className="text-[11px] leading-snug">
              <span className="font-semibold mr-1.5">jj.cosmetics</span>
              sun-warmed white peach in a single swipe. no mirror needed.
            </p>
          </div>
        </motion.div>

        {/* Right: Big headline "Pêche", description, toggle, and "Shop pêche" pill */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="md:col-span-5 text-[#3B2418] pointer-events-auto"
        >
          <span className="font-mono-label text-[10px] opacity-65 block mb-2">
            {SHADES.peche.label}
          </span>
          <h2 className="font-display font-black text-6xl sm:text-7xl md:text-8xl tracking-[-0.05em] leading-[0.88] mb-5">
            Pêche
          </h2>
          <p className="text-sm sm:text-base text-[#3B2418]/80 max-w-sm leading-relaxed mb-6">
            {SHADES.peche.description}
          </p>

          {/* Finish toggle + Shop pêche pill */}
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onAddToBag}
              data-cursor="hover"
              className="px-6 py-3 rounded-full bg-[#3B2418] text-[#F4F2EE] font-mono-label text-[10px] hover:bg-[#2A170E] transition-colors"
            >
              Shop pêche — €{SHADES.peche.price}
            </button>

            <button
              type="button"
              onClick={() => setLayeredFinish((v) => !v)}
              data-cursor="hover"
              className="flex items-center gap-2.5 px-3.5 py-2 rounded-full border border-[#3B2418]/25 text-[11px] lowercase"
            >
              <span
                className={`w-7 h-4 rounded-full p-0.5 transition-colors flex items-center ${
                  layeredFinish ? 'bg-[#3B2418] justify-end' : 'bg-[#3B2418]/20 justify-start'
                }`}
              >
                <span className="w-3 h-3 rounded-full bg-[#F4F2EE]" />
              </span>
              <span>{layeredFinish ? 'layered nectar' : 'sheer wash'}</span>
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
