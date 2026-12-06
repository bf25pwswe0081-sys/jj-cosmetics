import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Search, SlidersHorizontal, Star, X } from 'lucide-react';
import { PRODUCTS, ProductCategory, ProductItem, ProductTag } from '../config/products';
import { MiniProductViewer } from './MiniProductViewer';

interface CollectionGridProps {
  onOpenProduct: (product: ProductItem, shadeId: string) => void;
  onAddToBag: (product: ProductItem, shadeId: string) => void;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest' | 'rating';

const CATEGORIES: ('All' | ProductCategory)[] = [
  'All',
  'Lips',
  'Eyes',
  'Face',
  'Nails',
  'Skin',
  'Tools',
  'Sets',
];

const TAG_FILTERS: ProductTag[] = ['new', 'bestseller', 'vegan'];

export const CollectionGrid: React.FC<CollectionGridProps> = ({
  onOpenProduct,
  onAddToBag,
  wishlistIds,
  onToggleWishlist,
}) => {
  const [category, setCategory] = useState<'All' | ProductCategory>('All');
  const [subcategory, setSubcategory] = useState<string>('all');
  const [activeTags, setActiveTags] = useState<ProductTag[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(9);
  const [selectedShades, setSelectedShades] = useState<Record<string, string>>({});
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Dynamic subcategories based on selected category
  const subcategories = useMemo(() => {
    if (category === 'All') return [];
    const subs = Array.from(
      new Set(PRODUCTS.filter((p) => p.category === category).map((p) => p.subcategory))
    );
    return subs;
  }, [category]);

  const handleCategoryChange = (cat: 'All' | ProductCategory) => {
    setCategory(cat);
    setSubcategory('all');
    setVisibleCount(9);
  };

  const toggleTag = (tag: ProductTag) => {
    setActiveTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = PRODUCTS.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (subcategory !== 'all' && p.subcategory !== subcategory) return false;
      if (activeTags.length > 0 && !activeTags.every((t) => p.tags.includes(t))) {
        return false;
      }
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.description.toLowerCase().includes(q) &&
        !p.category.toLowerCase().includes(q) &&
        !p.shades.some((s) => s.name.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'newest') {
      return [...list].sort((a, b) => (b.tags.includes('new') ? 1 : 0) - (a.tags.includes('new') ? 1 : 0));
    }
    if (sortBy === 'rating') return [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [category, subcategory, activeTags, search, sortBy]);

  const displayedProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;

  return (
    <section
      id="collection-grid"
      aria-label="Shop the JJ collection"
      className="relative w-full px-5 sm:px-8 md:px-12 py-24 text-[#3B2418]"
    >
      <div className="max-w-6xl mx-auto">
        {/* Header + Search & Sort */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <span className="font-mono-label text-[10px] opacity-55 block mb-2">
              SHOP THE COMPLETE RANGE ({filteredProducts.length})
            </span>
            <h3 className="font-display font-black text-3xl sm:text-4xl md:text-5xl tracking-[-0.04em] lowercase">
              all essentials
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Instant Search */}
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 absolute left-3.5 opacity-50 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="search shade or product..."
                aria-label="Search products"
                className="pl-9 pr-4 py-2 rounded-full bg-[#FAF8F5] border border-[#3B2418]/15 text-xs placeholder:text-[#3B2418]/45 focus:outline-none focus:border-[#3B2418] w-56 sm:w-64"
              />
            </div>

            {/* Sort Select */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort products"
              className="px-4 py-2 rounded-full bg-[#FAF8F5] border border-[#3B2418]/15 font-mono-label text-[10px] focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="newest">Newest</option>
              <option value="rating">Top Rated</option>
            </select>

            {/* Mobile Filter Sheet Trigger */}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="sm:hidden inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#3B2418]/20 font-mono-label text-[10px]"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" /> Filters
            </button>
          </div>
        </div>

        {/* Desktop Category Tabs, Subcategories, and Tag Chips */}
        <div className="hidden sm:flex flex-col gap-3 mb-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Product categories">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleCategoryChange(cat)}
                    data-cursor="hover"
                    className={`px-4 py-1.5 rounded-full font-mono-label text-[10px] transition-colors ${
                      active
                        ? 'bg-[#3B2418] text-[#F4F2EE]'
                        : 'border border-[#3B2418]/20 text-[#3B2418]/70 hover:border-[#3B2418]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              {TAG_FILTERS.map((tag) => {
                const active = activeTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    data-cursor="hover"
                    className={`px-3 py-1 rounded-full font-mono-label text-[9px] transition-colors ${
                      active
                        ? 'bg-[#B81332] text-[#F4F2EE]'
                        : 'bg-[#FAF8F5] border border-[#3B2418]/15 text-[#3B2418]/70'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {subcategories.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="font-mono-label text-[9px] opacity-45 mr-1">TYPE:</span>
              {['all', ...subcategories].map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setSubcategory(sub)}
                  data-cursor="hover"
                  className={`px-3 py-1 rounded-full text-[11px] lowercase transition-colors ${
                    subcategory === sub
                      ? 'bg-[#3B2418]/12 font-semibold text-[#3B2418]'
                      : 'text-[#3B2418]/60 hover:text-[#3B2418]'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Grid */}
        {displayedProducts.length === 0 ? (
          <div className="py-20 text-center border border-dashed border-[#3B2418]/20 rounded-3xl">
            <p className="font-display font-bold text-xl lowercase">no products match your filter</p>
            <button
              type="button"
              onClick={() => {
                setCategory('All');
                setSubcategory('all');
                setActiveTags([]);
                setSearch('');
              }}
              className="mt-4 px-5 py-2 rounded-full bg-[#3B2418] text-[#F4F2EE] font-mono-label text-[10px]"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedProducts.map((product) => {
              const activeShadeId = selectedShades[product.id] ?? product.shades[0].id;
              const activeShade =
                product.shades.find((s) => s.id === activeShadeId) ?? product.shades[0];
              const isWished = wishlistIds.includes(product.id);

              return (
                <motion.article
                  key={product.id}
                  layout
                  onMouseEnter={() => setHoveredId(product.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className="group bg-[#FAF8F5]/90 border border-[#3B2418]/10 rounded-3xl p-6 flex flex-col justify-between transition-shadow hover:shadow-xl"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-label text-[9px] opacity-50">
                          {product.category}
                        </span>
                        {product.tags[0] && (
                          <span className="font-mono-label text-[8px] px-2 py-0.5 rounded-full bg-[#3B2418]/8">
                            {product.tags[0]}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono-label text-[11px]">€{product.price}</span>
                        <button
                          type="button"
                          onClick={() => onToggleWishlist(product.id)}
                          aria-label={isWished ? 'Remove from wishlist' : 'Save to wishlist'}
                          data-cursor="hover"
                          className="p-1 rounded-full hover:scale-110 transition-transform"
                        >
                          <Heart
                            className={`w-4 h-4 ${
                              isWished ? 'fill-[#B81332] text-[#B81332]' : 'text-[#3B2418]/50'
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    {/* Lazy-loaded Mini 3D Viewer */}
                    <div
                      onClick={() => onOpenProduct(product, activeShade.id)}
                      data-cursor="hover"
                      data-cursor-label="view"
                      className="cursor-pointer my-2"
                    >
                      <MiniProductViewer
                        product={product}
                        shadeHex={activeShade.hex}
                        hovered={hoveredId === product.id}
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenProduct(product, activeShade.id)}
                        data-cursor="hover"
                        className="text-left"
                      >
                        <h4 className="font-display font-bold text-xl lowercase tracking-tight group-hover:opacity-75 transition-opacity">
                          {product.name}
                        </h4>
                      </button>
                      <span className="inline-flex items-center gap-1 font-mono-label text-[9px] opacity-60">
                        <Star className="w-3 h-3 fill-[#3B2418]" /> {product.rating.toFixed(1)}
                      </span>
                    </div>
                    <p className="text-xs text-[#3B2418]/70 mt-1.5 leading-relaxed">
                      {product.description}
                    </p>
                  </div>

                  <div className="pt-5 mt-5 border-t border-[#3B2418]/10 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {product.shades.slice(0, 6).map((shade) => {
                        const selected = shade.id === activeShade.id;
                        return (
                          <button
                            key={shade.id}
                            type="button"
                            onClick={() =>
                              setSelectedShades((prev) => ({
                                ...prev,
                                [product.id]: shade.id,
                              }))
                            }
                            aria-label={`Select shade ${shade.name}`}
                            data-cursor="hover"
                            className="w-4 h-4 rounded-full transition-transform hover:scale-125"
                            style={{
                              backgroundColor: shade.hex,
                              boxShadow: selected
                                ? `0 0 0 2px #FAF8F5, 0 0 0 3.5px #3B2418`
                                : 'none',
                            }}
                          />
                        );
                      })}
                      {product.shades.length > 6 && (
                        <span className="font-mono-label text-[9px] opacity-55 ml-1">
                          +{product.shades.length - 6}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onAddToBag(product, activeShade.id)}
                      data-cursor="hover"
                      className="px-4 py-2 rounded-full bg-[#3B2418] text-[#F4F2EE] font-mono-label text-[9px] shrink-0 hover:bg-[#2A170E] transition-colors"
                    >
                      Add to bag
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        {/* Load More Pagination */}
        {hasMore && (
          <div className="mt-12 flex justify-center">
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + 9)}
              data-cursor="hover"
              className="px-8 py-3.5 rounded-full border border-[#3B2418] text-[#3B2418] font-mono-label text-[10px] hover:bg-[#3B2418] hover:text-[#F4F2EE] transition-colors"
            >
              Load more ({filteredProducts.length - visibleCount} remaining)
            </button>
          </div>
        )}
      </div>

      {/* Full-screen Mobile Filter Sheet */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 bg-[#F4F2EE] p-6 flex flex-col justify-between overflow-y-auto"
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#3B2418]/10">
                <span className="font-display font-bold text-xl lowercase">filters</span>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                  className="p-2"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="mt-6 space-y-6">
                <div>
                  <span className="font-mono-label text-[10px] opacity-55 block mb-2">CATEGORY</span>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => handleCategoryChange(cat)}
                        className={`px-4 py-1.5 rounded-full font-mono-label text-[10px] ${
                          category === cat
                            ? 'bg-[#3B2418] text-[#F4F2EE]'
                            : 'border border-[#3B2418]/20'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="font-mono-label text-[10px] opacity-55 block mb-2">TAGS</span>
                  <div className="flex flex-wrap gap-2">
                    {TAG_FILTERS.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleTag(tag)}
                        className={`px-4 py-1.5 rounded-full font-mono-label text-[10px] ${
                          activeTags.includes(tag)
                            ? 'bg-[#B81332] text-[#F4F2EE]'
                            : 'border border-[#3B2418]/20'
                        }`}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="w-full py-3.5 rounded-full bg-[#3B2418] text-[#F4F2EE] font-mono-label text-[10px]"
            >
              Show {filteredProducts.length} products
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
