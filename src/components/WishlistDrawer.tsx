import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2 } from 'lucide-react';
import { PRODUCTS, ProductItem } from '../config/products';

interface WishlistDrawerProps {
  open: boolean;
  onClose: () => void;
  wishlistIds: string[];
  onRemove: (id: string) => void;
  onMoveToBag: (product: ProductItem) => void;
}

export const WishlistDrawer: React.FC<WishlistDrawerProps> = ({
  open,
  onClose,
  wishlistIds,
  onRemove,
  onMoveToBag,
}) => {
  const items = PRODUCTS.filter((p) => wishlistIds.includes(p.id));

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-[#3B2418]/25 backdrop-blur-xs"
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Saved wishlist"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-[#F4F2EE] text-[#3B2418] p-7 sm:p-9 flex flex-col border-l border-[#3B2418]/10 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-6 border-b border-[#3B2418]/10">
              <div>
                <span className="font-mono-label text-[10px] opacity-55 block">SAVED ITEMS</span>
                <h2 className="font-display font-extrabold text-2xl lowercase tracking-tight">
                  your wishlist
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                data-cursor="hover"
                aria-label="Close wishlist"
                className="p-2 rounded-full hover:bg-[#3B2418]/5 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="py-16 text-center">
                <p className="font-mono-label text-[11px] opacity-50">NO SAVED ITEMS YET</p>
                <p className="text-sm opacity-70 mt-2">
                  Tap the heart icon on any product card to save it here.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[#3B2418]/10 mt-2 overflow-y-auto">
                {items.map((product) => (
                  <li key={product.id} className="py-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className="w-6 h-6 rounded-full shrink-0 border border-[#3B2418]/15"
                        style={{ backgroundColor: product.shades[0].hex }}
                      />
                      <div>
                        <p className="font-display font-bold text-sm lowercase">{product.name}</p>
                        <p className="font-mono-label text-[9px] opacity-55">€{product.price}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onMoveToBag(product)}
                        data-cursor="hover"
                        className="px-3 py-1.5 rounded-full bg-[#3B2418] text-[#F4F2EE] font-mono-label text-[9px]"
                      >
                        Add
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemove(product.id)}
                        aria-label="Remove from wishlist"
                        className="p-1 opacity-50 hover:opacity-100"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
