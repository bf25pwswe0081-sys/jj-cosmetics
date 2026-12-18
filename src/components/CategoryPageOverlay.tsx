import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Heart, Star, X } from 'lucide-react';
import { ProductItem } from '../config/products';
import {
  getBrandForProduct,
  getProductsForNavCategory,
  NAV_CATEGORIES,
  NavCategoryId,
} from '../config/navigation';

interface CategoryPageOverlayProps {
  categoryId: NavCategoryId | null;
  initialSubcategory?: string | null;
  onClose: () => void;
  onOpenProduct: (product: ProductItem) => void;
  onAddToBag: (product: ProductItem) => void;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
}

type PriceFilter = 'all' | 'under-25' | '25-50' | 'over-50';
type BrandFilter = 'all' | 'JJ Makeup' | 'JJ Clinical' | 'JJ Atelier';
type SortBy = 'featured' | 'price-asc' | 'price-desc' | 'rating';

export const CategoryPageOverlay: React.FC<CategoryPageOverlayProps> = ({
  categoryId,
  initialSubcategory,
  onClose,
  onOpenProduct,
  onAddToBag,
  wishlistIds,
  onToggleWishlist,
}) => {
  const [subcategory, setSubcategory] = useState<string | null>(initialSubcategory ?? null);
  const [priceFilter, setPriceFilter] = useState<PriceFilter>('all');
  const [brandFilter, setBrandFilter] = useState<BrandFilter>('all');
  const [sortBy, setSortBy] = useState<SortBy>('featured');

  const config = NAV_CATEGORIES.find((c) => c.id === categoryId) ?? null;

  useEffect(() => {
    setSubcategory(initialSubcategory ?? null);
    setPriceFilter('all');
    setBrandFilter('all');
    setSortBy('featured');
  }, [categoryId, initialSubcategory]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && categoryId) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [categoryId, onClose]);

  const products = useMemo(() => {
    if (!categoryId) return [];
    let list = getProductsForNavCategory(categoryId, subcategory);

    if (priceFilter === 'under-25') list = list.filter((p) => p.price < 25);
    if (priceFilter === '25-50') list = list.filter((p) => p.price >= 25 && p.price <= 50);
    if (priceFilter === 'over-50') list = list.filter((p) => p.price > 50);

    if (brandFilter !== 'all') {
      list = list.filter((p) => getBrandForProduct(p) === brandFilter);
    }

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') return [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [categoryId, subcategory, priceFilter, brandFilter, sortBy]);

  return (
    <AnimatePresence>
      {config && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={config.bannerTitle}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-40 pt-20 bg-[#F4F2EE] text-[#3B2418] overflow-y-auto"
        >
          {/* Category Banner */}
          <div className="border-b border-[#3B2418]/10 bg-gradient-to-b from-[#FAF8F5] to-[#F4F2EE] px-5 sm:px-8 md:px-12 py-10">
            <div className="max-w-6xl mx-auto">
              <div className="flex items-center justify-between mb-6">
                <button
                  type="button"
                  onClick={onClose}
                  data-cursor="hover"
                  className="inline-flex items-center gap-2 font-mono-label text-[10px] opacity-70 hover:opacity-100 transition-opacity"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to experience
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close category page"
                  className="p-2 rounded-full hover:bg-[#3B2418]/5"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <span className="font-mono-label text-[10px] text-[#B8860B] block mb-2">
                JJ MAKEUP — {config.label.toUpperCase()}
              </span>
              <h1 className="font-serif-luxury font-bold text-4xl sm:text-5xl md:text-6xl tracking-tight">
                {config.bannerTitle}
              </h1>
              <p className="text-sm sm:text-base text-[#3B2418]/75 mt-2 max-w-xl">
                {config.bannerSubtitle}
              </p>

              {/* Subcategory Pills */}
              <div className="flex flex-wrap gap-2 mt-6">
                <button
                  type="button"
                  onClick={() => setSubcategory(null)}
                  className={`px-4 py-1.5 rounded-full font-mono-label text-[10px] transition-colors ${
                    !subcategory
                      ? 'bg-[#3B2418] text-[#F4F2EE]'
                      : 'border border-[#3B2418]/20 hover:border-[#3B2418]'
                  }`}
                >
                  All
                </button>
                {config.subcategories.map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => setSubcategory(sub)}
                    className={`px-4 py-1.5 rounded-full font-mono-label text-[10px] transition-colors ${
                      subcategory === sub
                        ? 'bg-[#3B2418] text-[#F4F2EE]'
                        : 'border border-[#3B2418]/20 hover:border-[#3B2418]'
                    }`}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Filters & Product Grid */}
          <div className="max-w-6xl mx-auto px-5 sm:px-8 md:px-12 py-10">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-[#3B2418]/10">
              <span className="font-mono-label text-[10px] opacity-60">
                {products.length} {products.length === 1 ? 'PRODUCT' : 'PRODUCTS'}
              </span>

              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={priceFilter}
                  onChange={(e) => setPriceFilter(e.target.value as PriceFilter)}
                  aria-label="Filter by price"
                  className="px-3.5 py-2 rounded-full bg-[#FAF8F5] border border-[#3B2418]/15 font-mono-label text-[10px]"
                >
                  <option value="all">Price: All</option>
                  <option value="under-25">Under €25</option>
                  <option value="25-50">€25 – €50</option>
                  <option value="over-50">€50+</option>
                </select>

                <select
                  value={brandFilter}
                  onChange={(e) => setBrandFilter(e.target.value as BrandFilter)}
                  aria-label="Filter by brand"
                  className="px-3.5 py-2 rounded-full bg-[#FAF8F5] border border-[#3B2418]/15 font-mono-label text-[10px]"
                >
                  <option value="all">Brand: All</option>
                  <option value="JJ Makeup">JJ Makeup</option>
                  <option value="JJ Clinical">JJ Clinical</option>
                  <option value="JJ Atelier">JJ Atelier</option>
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortBy)}
                  aria-label="Sort products"
                  className="px-3.5 py-2 rounded-full bg-[#FAF8F5] border border-[#3B2418]/15 font-mono-label text-[10px]"
                >
                  <option value="featured">Sort by: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pb-16">
              {products.map((product) => {
                const wished = wishlistIds.includes(product.id);
                return (
                  <article
                    key={product.id}
                    className="bg-[#FAF8F5] border border-[#3B2418]/10 rounded-3xl p-6 flex flex-col justify-between hover:shadow-lg transition-shadow"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-mono-label text-[9px] opacity-55">
                          {getBrandForProduct(product)}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono-label text-[11px]">€{product.price}</span>
                          <button
                            type="button"
                            onClick={() => onToggleWishlist(product.id)}
                            aria-label="Toggle wishlist"
                          >
                            <Heart
                              className={`w-4 h-4 ${
                                wished ? 'fill-[#B81332] text-[#B81332]' : 'text-[#3B2418]/45'
                              }`}
                            />
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onOpenProduct(product)}
                        className="w-full h-36 rounded-2xl mb-4 flex items-center justify-center"
                        style={{
                          background: `radial-gradient(circle at 35% 35%, ${product.shades[0].hex}30, ${product.shades[0].hex}85)`,
                        }}
                      >
                        <span
                          className="w-12 h-12 rounded-full border border-white/50 shadow-sm"
                          style={{ backgroundColor: product.shades[0].hex }}
                        />
                      </button>

                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenProduct(product)}
                          className="text-left"
                        >
                          <h2 className="font-display font-bold text-xl lowercase tracking-tight">
                            {product.name}
                          </h2>
                        </button>
                        <span className="inline-flex items-center gap-1 font-mono-label text-[9px] opacity-60">
                          <Star className="w-3 h-3 fill-[#3B2418]" /> {product.rating.toFixed(1)}
                        </span>
                      </div>
                      <p className="text-xs text-[#3B2418]/70 mt-1.5 leading-relaxed">
                        {product.description}
                      </p>
                    </div>

                    <div className="pt-5 mt-5 border-t border-[#3B2418]/10 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        {product.shades.slice(0, 5).map((s) => (
                          <span
                            key={s.id}
                            className="w-3.5 h-3.5 rounded-full border border-[#3B2418]/15"
                            style={{ backgroundColor: s.hex }}
                          />
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => onAddToBag(product)}
                        className="px-4 py-2 rounded-full bg-[#3B2418] text-[#F4F2EE] font-mono-label text-[9px] hover:bg-[#2A170E] transition-colors"
                      >
                        Add to bag
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
