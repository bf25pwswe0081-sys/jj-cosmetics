import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, Trash2, Check } from 'lucide-react';
import { PRODUCTS, ProductItem } from '../config/products';

export interface CartItem {
  key: string;
  name: string;
  shadeName: string;
  hex: string;
  price: number;
  qty: number;
  isBundle?: boolean;
}

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (key: string, delta: number) => void;
  onRemove: (key: string) => void;
  onClearCart: () => void;
  onAddUpsell: (product: ProductItem) => void;
}

const FREE_SHIPPING_THRESHOLD = 60;

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemove,
  onClearCart,
  onAddUpsell,
}) => {
  const [checkedOut, setCheckedOut] = useState(false);
  const [promoInput, setPromoInput] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalQty = items.reduce((sum, i) => sum + i.qty, 0);
  const kitOrPromoActive = promoApplied || totalQty >= 3;
  const discount = kitOrPromoActive ? subtotal * 0.15 : 0;
  const total = subtotal - discount;

  const shippingProgress = Math.min((total / FREE_SHIPPING_THRESHOLD) * 100, 100);
  const remainingForFreeShipping = Math.max(FREE_SHIPPING_THRESHOLD - total, 0);

  const upsellProduct = PRODUCTS.find((p) => p.id === 'lip-gloss');

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (promoInput.trim().toUpperCase() === 'BRUNE15') {
      setPromoApplied(true);
    }
  };

  const handleMockCheckout = () => {
    setCheckedOut(true);
    setTimeout(() => {
      setCheckedOut(false);
      onClearCart();
      onClose();
    }, 1500);
  };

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
            aria-label="Shopping bag"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-[#F4F2EE] text-[#3B2418] p-7 sm:p-9 flex flex-col justify-between border-l border-[#3B2418]/10 shadow-2xl"
          >
            <div className="overflow-y-auto pr-1">
              <div className="flex items-center justify-between pb-5 border-b border-[#3B2418]/10">
                <div>
                  <span className="font-mono-label text-[10px] opacity-55 block">YOUR BAG</span>
                  <h2 className="font-display font-extrabold text-2xl tracking-tight">
                    JJ selection
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  data-cursor="hover"
                  aria-label="Close bag"
                  className="p-2 rounded-full hover:bg-[#3B2418]/5 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Free Shipping Progress Bar */}
              <div className="py-4 border-b border-[#3B2418]/10">
                <p className="font-mono-label text-[9px] opacity-70 mb-2">
                  {remainingForFreeShipping === 0
                    ? 'YOU UNLOCKED COMPLIMENTARY EXPRESS SHIPPING'
                    : `ADD €${remainingForFreeShipping.toFixed(2)} MORE FOR FREE SHIPPING (€60+)`}
                </p>
                <div className="w-full h-1.5 bg-[#3B2418]/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#3B2418] transition-all duration-500"
                    style={{ width: `${shippingProgress}%` }}
                  />
                </div>
              </div>

              {items.length === 0 ? (
                <div className="py-16 text-center">
                  <p className="font-mono-label text-[11px] opacity-50">YOUR BAG IS EMPTY</p>
                  <p className="text-sm opacity-70 mt-2">
                    Explore the collection to add lip tints, palettes, or skincare.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-[#3B2418]/10 mt-2">
                  {items.map((item) => (
                    <li key={item.key} className="py-4 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <span
                          className="w-7 h-7 rounded-full shrink-0 border border-[#3B2418]/15"
                          style={{ backgroundColor: item.hex }}
                        />
                        <div>
                          <p className="font-display font-bold text-base lowercase leading-tight">
                            {item.name}
                          </p>
                          <p className="font-mono-label text-[9px] opacity-55 mt-0.5">
                            {item.shadeName} · €{item.price}.00
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="flex items-center border border-[#3B2418]/20 rounded-full px-2 py-1 gap-2.5">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, -1)}
                            data-cursor="hover"
                            aria-label="Decrease quantity"
                            className="opacity-65 hover:opacity-100"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-mono-label text-[11px] tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, 1)}
                            data-cursor="hover"
                            aria-label="Increase quantity"
                            className="opacity-65 hover:opacity-100"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemove(item.key)}
                          data-cursor="hover"
                          aria-label="Remove item"
                          className="opacity-45 hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {/* Upsell line */}
              {upsellProduct && (
                <div className="mt-4 p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#3B2418]/10 flex items-center justify-between gap-3">
                  <div>
                    <span className="font-mono-label text-[8px] opacity-55 block">PAIR WITH</span>
                    <p className="font-display font-bold text-xs lowercase">
                      {upsellProduct.name} — €{upsellProduct.price}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAddUpsell(upsellProduct)}
                    data-cursor="hover"
                    className="px-3.5 py-1.5 rounded-full bg-[#3B2418] text-[#F4F2EE] font-mono-label text-[9px]"
                  >
                    + Add
                  </button>
                </div>
              )}
            </div>

            {items.length > 0 && (
              <div className="pt-5 border-t border-[#3B2418]/10 space-y-3">
                {/* Promo Code */}
                <form onSubmit={handleApplyPromo} className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (try BRUNE15)"
                    aria-label="Promo code"
                    className="flex-1 px-3.5 py-2 rounded-full bg-[#FAF8F5] border border-[#3B2418]/15 text-xs focus:outline-none"
                  />
                  <button
                    type="submit"
                    data-cursor="hover"
                    className="px-4 py-2 rounded-full border border-[#3B2418] font-mono-label text-[9px] hover:bg-[#3B2418] hover:text-[#F4F2EE] transition-colors"
                  >
                    {promoApplied ? 'APPLIED' : 'APPLY'}
                  </button>
                </form>

                <div className="flex justify-between text-xs opacity-70">
                  <span>Subtotal</span>
                  <span>€{subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-xs text-[#B81332]">
                    <span>{promoApplied ? 'Promo BRUNE15 (-15%)' : '-15% on the kit'}</span>
                    <span>-€{discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between font-display font-bold text-lg pt-1">
                  <span>Total</span>
                  <span>€{total.toFixed(2)}</span>
                </div>
                <button
                  type="button"
                  onClick={handleMockCheckout}
                  data-cursor="hover"
                  className="w-full mt-2 py-3.5 rounded-full bg-[#3B2418] text-[#F4F2EE] font-mono-label text-[11px] hover:bg-[#2A170E] transition-colors flex items-center justify-center gap-2"
                >
                  {checkedOut ? (
                    <>
                      <Check className="w-4 h-4" /> ORDER CONFIRMED
                    </>
                  ) : (
                    <>CHECKOUT — €{total.toFixed(2)}</>
                  )}
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
