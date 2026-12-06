import React from 'react';
import { motion } from 'framer-motion';
import { SHADES, ShadeId } from '../config/brand';

interface HeroOverlayProps {
  activeShade: ShadeId;
  onSelectShade: (shade: ShadeId) => void;
  onJumpToShade: (shade: ShadeId) => void;
}

export const HeroOverlay: React.FC<HeroOverlayProps> = ({
  activeShade,
  onSelectShade,
  onJumpToShade,
}) => {
  const shadeList: ShadeId[] = ['cacao', 'peche', 'framboise'];

  return (
    <section
      id="hero"
      className="relative min-h-[150vh] w-full flex flex-col justify-between px-5 sm:px-8 md:px-12 pt-24 pb-12 pointer-events-none"
    >
      {/* Sticky viewport layer for hero editorial copy */}
      <div className="sticky top-24 w-full flex flex-col md:flex-row md:items-start justify-between gap-8">
        {/* Top-left small headline */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-xs sm:max-w-sm"
        >
          <p className="font-mono-label text-[10px] text-[#3B2418]/60 mb-3">
            COLLECTION 01 — MELTING LIP TINT
          </p>
          <h1 className="font-display font-bold text-2xl sm:text-3xl md:text-[34px] leading-[1.04] tracking-[-0.04em] text-[#3B2418]">
            Lip tint that melts like the things you crave.
          </h1>
        </motion.div>

        {/* Right side: small vertical list of shade options */}
        <div className="pointer-events-auto flex flex-col items-start md:items-end gap-2.5 self-start md:self-auto">
          <span className="font-mono-label text-[9px] text-[#3B2418]/50 mb-1">
            SHADES
          </span>
          {shadeList.map((id) => {
            const shade = SHADES[id];
            const isSelected = activeShade === id;
            return (
              <button
                key={id}
                type="button"
                onMouseEnter={() => onSelectShade(id)}
                onClick={() => {
                  onSelectShade(id);
                  onJumpToShade(id);
                }}
                data-cursor="hover"
                className="group flex items-center gap-2.5 text-left md:text-right transition-opacity"
              >
                <span
                  className="w-2.5 h-2.5 rounded-full transition-transform duration-300 group-hover:scale-125"
                  style={{
                    backgroundColor: shade.hex,
                    boxShadow: isSelected ? `0 0 0 2px #F4F2EE, 0 0 0 3.5px ${shade.hex}` : 'none',
                  }}
                />
                <span
                  className={`text-xs sm:text-sm lowercase tracking-tight transition-all duration-300 ${
                    isSelected
                      ? 'text-[#3B2418] font-semibold translate-x-0'
                      : 'text-[#3B2418]/55 group-hover:text-[#3B2418]'
                  }`}
                >
                  {shade.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Accessible screen-reader wordmark */}
      <span className="sr-only">JJ lip tint</span>
    </section>
  );
};
