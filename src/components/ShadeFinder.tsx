import React, { useMemo, useState } from 'react';
import { PRODUCTS, ProductItem } from '../config/products';

type SkinTone = 'fair' | 'light' | 'tan' | 'deep';
type Undertone = 'warm' | 'cool' | 'neutral';

interface ShadeFinderProps {
  onOpenProduct: (product: ProductItem, shadeId: string) => void;
  onAddSetToBag: (items: { product: ProductItem; shadeId: string }[]) => void;
}

export const ShadeFinder: React.FC<ShadeFinderProps> = ({
  onOpenProduct,
  onAddSetToBag,
}) => {
  const [tone, setTone] = useState<SkinTone>('light');
  const [undertone, setUndertone] = useState<Undertone>('warm');

  const recommendations = useMemo(() => {
    const foundation = PRODUCTS.find((p) => p.id === 'silk-foundation')!;
    const powder = PRODUCTS.find((p) => p.id === 'loose-setting-powder')!;
    const blush = PRODUCTS.find((p) => p.id === 'blush-compact')!;
    const lipstick = PRODUCTS.find((p) => p.id === 'velvet-lipstick')!;

    const toneIdx = { fair: 0, light: 1, tan: 2, deep: 3 }[tone];
    const blushIdx = undertone === 'warm' ? 0 : undertone === 'cool' ? 1 : 2;
    const lipIdx =
      tone === 'deep'
        ? undertone === 'cool'
          ? 4
          : 0
        : undertone === 'warm'
          ? 1
          : undertone === 'cool'
            ? 2
            : 3;

    return [
      { role: 'Foundation', product: foundation, shade: foundation.shades[toneIdx] },
      { role: 'Powder', product: powder, shade: powder.shades[toneIdx] },
      { role: 'Blush', product: blush, shade: blush.shades[blushIdx] },
      { role: 'Lipstick', product: lipstick, shade: lipstick.shades[lipIdx] },
    ];
  }, [tone, undertone]);

  return (
    <section
      id="shade-finder"
      aria-label="Find your shade"
      className="relative w-full px-5 sm:px-8 md:px-12 py-20 text-[#3B2418]"
    >
      <div className="max-w-6xl mx-auto bg-[#FAF8F5]/90 border border-[#3B2418]/10 rounded-3xl p-7 sm:p-12">
        <div className="flex flex-col lg:flex-row justify-between gap-10">
          <div className="max-w-md">
            <span className="font-mono-label text-[10px] opacity-55 block mb-2">
              INTERACTIVE SHADE MATCH
            </span>
            <h3 className="font-display font-black text-3xl sm:text-4xl lowercase tracking-[-0.04em] mb-3">
              find your shade
            </h3>
            <p className="text-xs sm:text-sm text-[#3B2418]/75 mb-7">
              Select your skin tone and undertone to generate a tailored 4-piece complexion &amp; lip edit.
            </p>

            {/* Skin Tone */}
            <div className="mb-5">
              <span className="font-mono-label text-[9px] opacity-55 block mb-2">SKIN TONE</span>
              <div className="flex flex-wrap gap-2">
                {(['fair', 'light', 'tan', 'deep'] as SkinTone[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTone(t)}
                    data-cursor="hover"
                    className={`px-4 py-1.5 rounded-full font-mono-label text-[10px] ${
                      tone === t
                        ? 'bg-[#3B2418] text-[#F4F2EE]'
                        : 'border border-[#3B2418]/20 hover:border-[#3B2418]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Undertone */}
            <div>
              <span className="font-mono-label text-[9px] opacity-55 block mb-2">UNDERTONE</span>
              <div className="flex flex-wrap gap-2">
                {(['warm', 'cool', 'neutral'] as Undertone[]).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setUndertone(u)}
                    data-cursor="hover"
                    className={`px-4 py-1.5 rounded-full font-mono-label text-[10px] ${
                      undertone === u
                        ? 'bg-[#3B2418] text-[#F4F2EE]'
                        : 'border border-[#3B2418]/20 hover:border-[#3B2418]'
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Live Recommended Set */}
          <div className="flex-1 flex flex-col justify-between">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {recommendations.map(({ role, product, shade }) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => onOpenProduct(product, shade.id)}
                  data-cursor="hover"
                  className="p-4 rounded-2xl bg-[#F4F2EE] border border-[#3B2418]/10 text-left hover:border-[#3B2418] transition-colors"
                >
                  <span className="font-mono-label text-[8px] opacity-50 block mb-2">
                    {role}
                  </span>
                  <span
                    className="w-8 h-8 rounded-full block mb-3 border border-[#3B2418]/15"
                    style={{ backgroundColor: shade.hex }}
                  />
                  <p className="font-display font-bold text-sm lowercase leading-tight">
                    {shade.name}
                  </p>
                  <p className="text-[11px] opacity-65 lowercase truncate mt-0.5">
                    {product.name}
                  </p>
                </button>
              ))}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() =>
                  onAddSetToBag(
                    recommendations.map((r) => ({ product: r.product, shadeId: r.shade.id }))
                  )
                }
                data-cursor="hover"
                className="px-6 py-3 rounded-full bg-[#3B2418] text-[#F4F2EE] font-mono-label text-[10px] hover:bg-[#2A170E] transition-colors"
              >
                Add matched edit to bag
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
