import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { X, Plus, Minus, ChevronDown, Star } from 'lucide-react';
import { PRODUCTS, ProductItem } from '../config/products';
import { ProductModel3D } from './ProductModel3D';
import { useDevicePerformance } from '../hooks/useDevicePerformance';

interface ProductDetailDrawerProps {
  product: ProductItem | null;
  initialShadeId?: string;
  onClose: () => void;
  onSelectRelated: (product: ProductItem) => void;
  onAddToBag: (product: ProductItem, shadeId: string, qty: number) => void;
}

export const ProductDetailDrawer: React.FC<ProductDetailDrawerProps> = ({
  product,
  initialShadeId,
  onClose,
  onSelectRelated,
  onAddToBag,
}) => {
  const [shadeId, setShadeId] = useState<string>('');
  const [selectedFinish, setSelectedFinish] = useState<string>('');
  const [selectedPanIndex, setSelectedPanIndex] = useState<number>(0);
  const [qty, setQty] = useState(1);
  const [openAccordion, setOpenAccordion] = useState<'details' | 'ingredients' | null>('details');
  const { isMobile, dpr } = useDevicePerformance();

  useEffect(() => {
    if (product) {
      const initial =
        product.shades.find((s) => s.id === initialShadeId) ?? product.shades[0];
      setShadeId(initial.id);
      setSelectedFinish(initial.finish ?? 'satin');
      setSelectedPanIndex(0);
      setQty(1);
    }
  }, [product, initialShadeId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && product) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  const activeShade =
    product?.shades.find((s) => s.id === shadeId) ?? product?.shades[0];

  const finishes = useMemo(() => {
    if (!product) return [];
    return Array.from(new Set(product.shades.map((s) => s.finish).filter(Boolean))) as string[];
  }, [product]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return PRODUCTS.filter((p) => p.id !== product.id && p.category !== product.category).slice(
      0,
      3
    );
  }, [product]);

  const panNames = [
    'matte cream', 'soft gold shimmer', 'dusty mauve',
    'warm peach', 'cacao suede', 'terracotta',
    'espresso', 'bitten raspberry', 'deep cacao',
  ];

  return (
    <AnimatePresence>
      {product && activeShade && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-[#3B2418]/30 backdrop-blur-xs"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={product.name}
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.98 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-3 sm:inset-8 md:inset-10 z-50 bg-[#F4F2EE] text-[#3B2418] rounded-3xl shadow-2xl border border-[#3B2418]/10 overflow-hidden grid grid-cols-1 lg:grid-cols-12"
          >
            <button
              type="button"
              onClick={onClose}
              data-cursor="hover"
              aria-label="Close product details"
              className="absolute top-5 right-5 z-20 p-2.5 rounded-full bg-[#FAF8F5] hover:bg-[#3B2418] hover:text-[#F4F2EE] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Left: Rotatable 3D model */}
            <div className="lg:col-span-6 h-64 lg:h-full bg-[#ECE7E0] relative">
              <Canvas
                dpr={dpr}
                camera={{ position: [0, 0.4, 3.6], fov: 36 }}
                gl={{ alpha: true, antialias: true }}
              >
                <ambientLight intensity={0.65} color="#FFF8F2" />
                <directionalLight position={[4, 6, 4]} intensity={1.6} color="#FFF3E6" />
                <Environment resolution={128} frames={1}>
                  <Lightformer
                    form="rect"
                    intensity={2}
                    color="#FFF8F0"
                    scale={[8, 4, 1]}
                    position={[0, 4, 3]}
                    rotation={[Math.PI / 3, 0, 0]}
                  />
                </Environment>
                <Suspense fallback={null}>
                  <ProductModel3D
                    product={product}
                    shadeHex={activeShade.hex}
                    scale={1.2}
                    simplified={isMobile}
                  />
                </Suspense>
                <OrbitControls
                  enableZoom={false}
                  enablePan={false}
                  minPolarAngle={Math.PI / 4}
                  maxPolarAngle={(Math.PI * 3) / 4}
                />
              </Canvas>
              <span className="absolute bottom-4 left-1/2 -translate-x-1/2 font-mono-label text-[9px] opacity-50 pointer-events-none">
                DRAG TO ROTATE
              </span>
            </div>

            {/* Right: Info, shades, finish, palette pans, accordions, complete the look */}
            <div className="lg:col-span-6 p-6 sm:p-9 flex flex-col justify-between overflow-y-auto">
              <div>
                <div className="flex items-center justify-between gap-4 pr-10">
                  <span className="font-mono-label text-[10px] opacity-55">
                    {product.category} · {product.size} · €{product.price}.00
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono-label text-[10px]">
                    <Star className="w-3 h-3 fill-[#3B2418]" /> {product.rating.toFixed(1)} (128 reviews)
                  </span>
                </div>

                <h2 className="font-display font-black text-3xl sm:text-4xl lowercase tracking-tight mt-1">
                  {product.name}
                </h2>
                <p className="text-sm text-[#3B2418]/75 mt-2.5 leading-relaxed">
                  {product.description}
                </p>

                {/* Live Shade Picker */}
                <div className="mt-6">
                  <span className="font-mono-label text-[10px] opacity-60 block mb-2">
                    SHADE — {activeShade.name}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {product.shades.map((s) => {
                      const active = s.id === activeShade.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            setShadeId(s.id);
                            if (s.finish) setSelectedFinish(s.finish);
                          }}
                          data-cursor="hover"
                          className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs lowercase transition-all ${
                            active
                              ? 'border-[#3B2418] bg-[#3B2418] text-[#F4F2EE]'
                              : 'border-[#3B2418]/20 hover:border-[#3B2418]'
                          }`}
                        >
                          <span
                            className="w-3 h-3 rounded-full border border-white/40"
                            style={{ backgroundColor: s.hex }}
                          />
                          <span>{s.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Finish Selector */}
                {finishes.length > 0 && (
                  <div className="mt-5">
                    <span className="font-mono-label text-[10px] opacity-60 block mb-2">
                      FINISH
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {finishes.map((fin) => (
                        <button
                          key={fin}
                          type="button"
                          onClick={() => setSelectedFinish(fin)}
                          className={`px-3 py-1 rounded-full font-mono-label text-[9px] border ${
                            selectedFinish === fin
                              ? 'border-[#3B2418] bg-[#3B2418]/10'
                              : 'border-[#3B2418]/15 opacity-60'
                          }`}
                        >
                          {fin}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Clickable Pan View for Palettes */}
                {product.modelConfig.shape === 'palette' && product.modelConfig.panColors && (
                  <div className="mt-6 p-4 rounded-2xl bg-[#FAF8F5] border border-[#3B2418]/10">
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-mono-label text-[9px] opacity-55">PALETTE PANS</span>
                      <span className="font-mono-label text-[10px] text-[#3B2418]">
                        {panNames[selectedPanIndex] ?? `pan 0${selectedPanIndex + 1}`}
                      </span>
                    </div>
                    <div className="grid grid-cols-9 gap-1.5">
                      {product.modelConfig.panColors.map((hex, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setSelectedPanIndex(i)}
                          aria-label={`Inspect pan ${panNames[i] ?? i + 1}`}
                          className={`h-7 rounded-full transition-transform ${
                            selectedPanIndex === i ? 'scale-110 ring-2 ring-[#3B2418]' : ''
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Accordions */}
                <div className="mt-6 border-t border-[#3B2418]/10 divide-y divide-[#3B2418]/10">
                  {(['details', 'ingredients'] as const).map((key) => {
                    const isOpen = openAccordion === key;
                    return (
                      <div key={key} className="py-3">
                        <button
                          type="button"
                          onClick={() => setOpenAccordion(isOpen ? null : key)}
                          data-cursor="hover"
                          className="w-full flex items-center justify-between font-mono-label text-[10px]"
                        >
                          <span>{key}</span>
                          <ChevronDown
                            className={`w-4 h-4 transition-transform ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <p className="text-xs text-[#3B2418]/75 mt-2 leading-relaxed">
                            {key === 'details' ? product.details : product.ingredients}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Complete the look */}
                <div className="mt-6">
                  <span className="font-mono-label text-[10px] opacity-55 block mb-2.5">
                    COMPLETE THE LOOK
                  </span>
                  <div className="grid grid-cols-3 gap-2.5">
                    {relatedProducts.map((rel) => (
                      <button
                        key={rel.id}
                        type="button"
                        onClick={() => onSelectRelated(rel)}
                        data-cursor="hover"
                        className="p-2.5 rounded-2xl bg-[#FAF8F5] border border-[#3B2418]/10 text-left hover:border-[#3B2418] transition-colors"
                      >
                        <span
                          className="w-4 h-4 rounded-full block mb-1.5"
                          style={{ backgroundColor: rel.shades[0].hex }}
                        />
                        <p className="font-display font-bold text-xs lowercase truncate">
                          {rel.name}
                        </p>
                        <p className="font-mono-label text-[9px] opacity-55">€{rel.price}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Quantity stepper + Add to bag */}
              <div className="pt-5 mt-5 border-t border-[#3B2418]/10 flex items-center gap-4">
                <div className="flex items-center border border-[#3B2418]/25 rounded-full px-3.5 py-2.5 gap-4">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    data-cursor="hover"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono-label text-xs tabular-nums">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    data-cursor="hover"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onAddToBag(product, activeShade.id, qty);
                    onClose();
                  }}
                  data-cursor="hover"
                  className="flex-1 py-3.5 rounded-full bg-[#3B2418] text-[#F4F2EE] font-mono-label text-[10px] hover:bg-[#2A170E] transition-colors"
                >
                  Add to bag — €{(product.price * qty).toFixed(2)}
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
