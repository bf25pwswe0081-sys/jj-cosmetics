import React from 'react';
import { PRODUCTS, ProductItem } from '../config/products';

interface BestsellersCarouselProps {
  onOpenProduct: (product: ProductItem) => void;
  onAddToBag: (product: ProductItem) => void;
}

export const BestsellersCarousel: React.FC<BestsellersCarouselProps> = ({
  onOpenProduct,
  onAddToBag,
}) => {
  const bestsellers = PRODUCTS.filter((p) => p.tags.includes('bestseller'));

  return (
    <section
      aria-label="Bestsellers"
      className="relative w-full px-5 sm:px-8 md:px-12 py-20 text-[#3B2418]"
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="font-mono-label text-[10px] opacity-55 block mb-2">
              MOST LOVED
            </span>
            <h3 className="font-display font-black text-3xl sm:text-4xl lowercase tracking-[-0.04em]">
              bestsellers
            </h3>
          </div>
        </div>

        <div className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory">
          {bestsellers.map((product) => (
            <div
              key={product.id}
              className="snap-start w-64 shrink-0 bg-[#FAF8F5]/90 border border-[#3B2418]/10 rounded-3xl p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono-label text-[9px] opacity-50">
                    {product.category}
                  </span>
                  <span className="font-mono-label text-[10px]">€{product.price}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenProduct(product)}
                  data-cursor="hover"
                  className="w-full h-28 rounded-2xl mb-4 flex items-center justify-center"
                  style={{
                    background: `radial-gradient(circle at 35% 35%, ${product.shades[0].hex}30, ${product.shades[0].hex}80)`,
                  }}
                >
                  <span
                    className="w-9 h-9 rounded-full border border-white/50 shadow-sm"
                    style={{ backgroundColor: product.shades[0].hex }}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenProduct(product)}
                  className="text-left"
                >
                  <h4 className="font-display font-bold text-lg lowercase tracking-tight">
                    {product.name}
                  </h4>
                </button>
                <p className="text-xs opacity-70 mt-1 line-clamp-2">{product.description}</p>
              </div>

              <button
                type="button"
                onClick={() => onAddToBag(product)}
                data-cursor="hover"
                className="mt-5 w-full py-2.5 rounded-full bg-[#3B2418] text-[#F4F2EE] font-mono-label text-[9px] hover:bg-[#2A170E] transition-colors"
              >
                Add to bag
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
