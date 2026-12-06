import React, { useState } from 'react';
import { Heart, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShadeId } from '../config/brand';
import { PRODUCTS, ProductCategory, ProductItem } from '../config/products';

interface NavbarProps {
  onNavigate: (sectionId: string) => void;
  cartCount: number;
  wishlistCount: number;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onSelectProduct: (product: ProductItem) => void;
  activeShade: ShadeId;
}

const MEGA_CATEGORIES: { label: string; category: ProductCategory; targetId: string }[] = [
  { label: 'lips', category: 'Lips', targetId: 'lipstick' },
  { label: 'eyes', category: 'Eyes', targetId: 'eyeshadow' },
  { label: 'face', category: 'Face', targetId: 'face-powder' },
  { label: 'nails', category: 'Nails', targetId: 'nails' },
  { label: 'skin', category: 'Skin', targetId: 'skincare' },
  { label: 'tools', category: 'Tools', targetId: 'tools' },
];

export const Navbar: React.FC<NavbarProps> = ({
  onNavigate,
  cartCount,
  wishlistCount,
  onOpenCart,
  onOpenWishlist,
  onSelectProduct,
  activeShade,
}) => {
  const [openMenu, setOpenMenu] = useState<ProductCategory | null>(null);

  const shadeLinks: { id: string; label: string; shade: ShadeId }[] = [
    { id: 'cacao-melt', label: 'cacao', shade: 'cacao' },
    { id: 'peche', label: 'pêche', shade: 'peche' },
    { id: 'framboise', label: 'framboise', shade: 'framboise' },
  ];

  const menuProducts = openMenu
    ? PRODUCTS.filter((p) => p.category === openMenu).slice(0, 4)
    : [];

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
      onMouseLeave={() => setOpenMenu(null)}
      className="fixed top-0 left-0 right-0 z-40 px-5 sm:px-8 md:px-12 py-5 pointer-events-none"
    >
      <div className="flex items-center justify-between">
        {/* Top-left: JJ wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('hero')}
          data-cursor="hover"
          className="pointer-events-auto group flex items-baseline gap-2 text-[#3B2418] focus:outline-none"
        >
          <span className="font-display font-black text-xl sm:text-2xl tracking-[-0.06em] leading-none">
            JJ
          </span>
          <span className="font-mono-label text-[9px] opacity-50 group-hover:opacity-100 transition-opacity">
            cosmetics
          </span>
        </button>

        {/* Top-right: shade links + mega-menu category links + wishlist & cart */}
        <nav className="pointer-events-auto flex items-center gap-3.5 sm:gap-6 text-[#3B2418]">
          <div className="flex items-center gap-3 sm:gap-4">
            {shadeLinks.map((item) => {
              const isActive = item.shade === activeShade;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  data-cursor="hover"
                  className={`relative text-[11px] sm:text-xs lowercase tracking-wide transition-opacity duration-300 ${
                    isActive ? 'opacity-100 font-semibold' : 'opacity-60 hover:opacity-100'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-dot"
                      className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#3B2418]"
                    />
                  )}
                </button>
              );
            })}

            <span className="hidden md:inline-block w-[1px] h-3 bg-[#3B2418]/20" />

            {MEGA_CATEGORIES.map((item) => (
              <button
                key={item.label}
                type="button"
                onMouseEnter={() => setOpenMenu(item.category)}
                onClick={() => {
                  setOpenMenu(null);
                  onNavigate(item.targetId);
                }}
                data-cursor="hover"
                className="hidden md:inline-block text-xs lowercase tracking-wide opacity-65 hover:opacity-100 transition-opacity"
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Wishlist button */}
          <button
            type="button"
            onClick={onOpenWishlist}
            data-cursor="hover"
            aria-label="Open wishlist"
            className="relative flex items-center gap-1 text-[#3B2418] opacity-80 hover:opacity-100 transition-opacity"
          >
            <Heart className="w-4 h-4 stroke-[1.6]" />
            {wishlistCount > 0 && (
              <span className="font-mono-label text-[9px] bg-[#B81332] text-[#F4F2EE] rounded-full w-4 h-4 flex items-center justify-center leading-none">
                {wishlistCount}
              </span>
            )}
          </button>

          {/* Cart button */}
          <button
            type="button"
            onClick={onOpenCart}
            data-cursor="hover"
            aria-label="Open shopping bag"
            className="relative flex items-center gap-1.5 text-[#3B2418] opacity-85 hover:opacity-100 transition-opacity"
          >
            <ShoppingBag className="w-4 h-4 stroke-[1.6]" />
            {cartCount > 0 && (
              <motion.span
                key={cartCount}
                initial={{ scale: 0.6 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 450, damping: 16 }}
                className="font-mono-label text-[9px] bg-[#3B2418] text-[#F4F2EE] rounded-full w-4 h-4 flex items-center justify-center leading-none"
              >
                {cartCount}
              </motion.span>
            )}
          </button>
        </nav>
      </div>

      {/* Mega-menu Dropdown */}
      <AnimatePresence>
        {openMenu && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-auto mt-4 mx-auto max-w-4xl bg-[#FAF8F5]/95 backdrop-blur-md border border-[#3B2418]/10 rounded-3xl p-6 shadow-2xl hidden md:block"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="font-mono-label text-[10px] opacity-55">
                {openMenu} COLLECTION
              </span>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  onNavigate('collection-grid');
                }}
                className="font-mono-label text-[9px] underline"
              >
                View all {openMenu}
              </button>
            </div>
            <div className="grid grid-cols-4 gap-4">
              {menuProducts.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    onSelectProduct(p);
                  }}
                  data-cursor="hover"
                  className="p-3 rounded-2xl bg-[#F4F2EE] hover:bg-[#ECE7E0] text-left transition-colors"
                >
                  <span
                    className="w-6 h-6 rounded-full block mb-2.5 border border-[#3B2418]/15"
                    style={{ backgroundColor: p.shades[0].hex }}
                  />
                  <p className="font-display font-bold text-sm lowercase truncate">{p.name}</p>
                  <p className="font-mono-label text-[9px] opacity-55 mt-0.5">€{p.price}</p>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};
