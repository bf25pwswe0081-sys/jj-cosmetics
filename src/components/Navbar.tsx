import React, { useEffect, useState } from 'react';
import { ChevronDown, Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { PRODUCTS, ProductItem } from '../config/products';
import { NAV_CATEGORIES, NavCategoryId } from '../config/navigation';

interface NavbarProps {
  onNavigate: (sectionId: string) => void;
  activeCategory: NavCategoryId | null;
  onSelectCategory: (category: NavCategoryId | null, subcategory?: string | null) => void;
  cartCount: number;
  wishlistCount: number;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onSelectProduct: (product: ProductItem) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onNavigate,
  activeCategory,
  onSelectCategory,
  cartCount,
  wishlistCount,
  onOpenCart,
  onOpenWishlist,
  onSelectProduct,
}) => {
  const [hoveredMenu, setHoveredMenu] = useState<NavCategoryId | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedMobileCat, setExpandedMobileCat] = useState<NavCategoryId | null>('makeup');
  const [accountOpen, setAccountOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const activeDropdown = NAV_CATEGORIES.find((c) => c.id === hoveredMenu) ?? null;
  const featuredProduct = activeDropdown
    ? PRODUCTS.find((p) => p.id === activeDropdown.featuredProductId) ?? PRODUCTS[0]
    : null;

  return (
    <>
      <header
        onMouseLeave={() => setHoveredMenu(null)}
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'py-3 bg-[#F4F2EE]/85 backdrop-blur-md border-b border-[#3B2418]/10 shadow-xs'
            : 'py-5 bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 md:px-10 flex items-center justify-between gap-4">
          {/* Left: Hamburger (mobile) + Luxury Serif JJ Makeup Logo */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-1.5 text-[#3B2418] hover:opacity-70"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => {
                onSelectCategory(null);
                onNavigate('hero');
              }}
              data-cursor="hover"
              className="group flex items-baseline gap-2 text-[#3B2418] focus:outline-none"
            >
              <span className="font-serif-luxury font-bold text-2xl sm:text-[26px] tracking-tight leading-none">
                JJ Makeup
              </span>
              <span className="hidden sm:inline-block w-1.5 h-1.5 rounded-full bg-[#C8A46B]" />
            </button>
          </div>

          {/* Center: Main Menu Categories */}
          <nav
            aria-label="Primary categories"
            className="hidden lg:flex items-center gap-7 text-[#3B2418]"
          >
            {NAV_CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onMouseEnter={() => setHoveredMenu(cat.id)}
                  onFocus={() => setHoveredMenu(cat.id)}
                  onClick={() => {
                    setHoveredMenu(null);
                    onSelectCategory(cat.id);
                  }}
                  data-cursor="hover"
                  className={`relative py-1 text-[13px] font-medium tracking-wide transition-colors duration-200 ${
                    cat.isAccent
                      ? 'text-[#A82039] font-semibold hover:text-[#7E1529]'
                      : isActive
                        ? 'text-[#3B2418]'
                        : 'text-[#3B2418]/75 hover:text-[#3B2418]'
                  }`}
                >
                  {cat.label}
                  {isActive && (
                    <motion.span
                      layoutId="luxury-nav-underline"
                      transition={{ duration: 0.25 }}
                      className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] ${
                        cat.isAccent ? 'bg-[#A82039]' : 'bg-[#C8A46B]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Search, Wishlist, Account, Cart */}
          <div className="flex items-center gap-3.5 sm:gap-5 text-[#3B2418]">
            <button
              type="button"
              onClick={() => {
                onSelectCategory(null);
                onNavigate('collection-grid');
              }}
              aria-label="Search products"
              data-cursor="hover"
              className="p-1 opacity-80 hover:opacity-100 transition-opacity"
            >
              <Search className="w-[18px] h-[18px] stroke-[1.6]" />
            </button>

            <button
              type="button"
              onClick={onOpenWishlist}
              aria-label="Open wishlist"
              data-cursor="hover"
              className="relative p-1 opacity-80 hover:opacity-100 transition-opacity"
            >
              <Heart className="w-[18px] h-[18px] stroke-[1.6]" />
              {wishlistCount > 0 && (
                <span className="font-mono-label text-[9px] bg-[#A82039] text-[#F4F2EE] rounded-full w-4 h-4 flex items-center justify-center absolute -top-1 -right-1.5 leading-none">
                  {wishlistCount}
                </span>
              )}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setAccountOpen((v) => !v)}
                aria-label="Account menu"
                data-cursor="hover"
                className="p-1 opacity-80 hover:opacity-100 transition-opacity"
              >
                <User className="w-[18px] h-[18px] stroke-[1.6]" />
              </button>
              {accountOpen && (
                <div className="absolute right-0 mt-3 w-48 rounded-2xl bg-[#FAF8F5] border border-[#3B2418]/10 shadow-xl p-4 text-left z-50">
                  <p className="font-mono-label text-[9px] text-[#C8A46B]">JJ ATELIER MEMBER</p>
                  <p className="text-xs font-semibold mt-1">Guest Profile</p>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      onOpenWishlist();
                    }}
                    className="mt-3 text-xs opacity-75 hover:opacity-100 block"
                  >
                    Saved Wishlist ({wishlistCount})
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label="Open shopping bag"
              data-cursor="hover"
              className="relative p-1 opacity-85 hover:opacity-100 transition-opacity"
            >
              <ShoppingBag className="w-[18px] h-[18px] stroke-[1.6]" />
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.6 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 16 }}
                  className="font-mono-label text-[9px] bg-[#3B2418] text-[#F4F2EE] rounded-full w-4 h-4 flex items-center justify-center absolute -top-1 -right-1.5 leading-none"
                >
                  {cartCount}
                </motion.span>
              )}
            </button>
          </div>
        </div>

        {/* Desktop Mega-Menu Dropdown (200-300ms smooth transition) */}
        <AnimatePresence>
          {activeDropdown && featuredProduct && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="hidden lg:block max-w-5xl mx-auto mt-3 px-6"
            >
              <div className="bg-[#FAF8F5]/95 backdrop-blur-md border border-[#3B2418]/10 rounded-3xl p-7 shadow-2xl grid grid-cols-12 gap-8">
                <div className="col-span-8">
                  <span className="font-mono-label text-[10px] text-[#C8A46B] block mb-4">
                    {activeDropdown.label.toUpperCase()} SUBCATEGORIES
                  </span>
                  <div className="grid grid-cols-2 gap-y-2.5 gap-x-6">
                    {activeDropdown.subcategories.map((sub) => (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => {
                          setHoveredMenu(null);
                          onSelectCategory(activeDropdown.id, sub);
                        }}
                        data-cursor="hover"
                        className="text-left text-sm text-[#3B2418]/80 hover:text-[#3B2418] hover:translate-x-1 transition-all"
                      >
                        {sub}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Featured Product Preview */}
                <div className="col-span-4 border-l border-[#3B2418]/10 pl-6">
                  <span className="font-mono-label text-[9px] opacity-55 block mb-2.5">
                    FEATURED
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setHoveredMenu(null);
                      onSelectProduct(featuredProduct);
                    }}
                    data-cursor="hover"
                    className="w-full text-left group"
                  >
                    <div
                      className="w-full h-24 rounded-2xl mb-3 flex items-center justify-center"
                      style={{
                        background: `radial-gradient(circle at 35% 35%, ${featuredProduct.shades[0].hex}30, ${featuredProduct.shades[0].hex}85)`,
                      }}
                    >
                      <span
                        className="w-9 h-9 rounded-full border border-white/60 shadow-sm group-hover:scale-110 transition-transform"
                        style={{ backgroundColor: featuredProduct.shades[0].hex }}
                      />
                    </div>
                    <p className="font-display font-bold text-sm lowercase">
                      {featuredProduct.name}
                    </p>
                    <p className="font-mono-label text-[10px] opacity-60 mt-0.5">
                      {activeDropdown.featuredLabel} · €{featuredProduct.price}
                    </p>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Slide-In Side Drawer with Expandable Categories */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-50 bg-[#3B2418]/30 backdrop-blur-xs lg:hidden"
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="fixed top-0 left-0 bottom-0 z-50 w-80 max-w-[85vw] bg-[#F4F2EE] text-[#3B2418] p-6 overflow-y-auto shadow-2xl lg:hidden"
            >
              <div className="flex items-center justify-between pb-5 border-b border-[#3B2418]/10">
                <span className="font-serif-luxury font-bold text-2xl">JJ Makeup</span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="p-2"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="divide-y divide-[#3B2418]/10 mt-2">
                {NAV_CATEGORIES.map((cat) => {
                  const isOpen = expandedMobileCat === cat.id;
                  return (
                    <div key={cat.id} className="py-3.5">
                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => {
                            setMobileOpen(false);
                            onSelectCategory(cat.id);
                          }}
                          className={`font-medium text-base ${
                            cat.isAccent ? 'text-[#A82039]' : 'text-[#3B2418]'
                          }`}
                        >
                          {cat.label}
                        </button>
                        <button
                          type="button"
                          onClick={() => setExpandedMobileCat(isOpen ? null : cat.id)}
                          aria-label={`Expand ${cat.label}`}
                          className="p-1"
                        >
                          <ChevronDown
                            className={`w-4 h-4 transition-transform ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                      </div>

                      {isOpen && (
                        <div className="mt-2.5 pl-3 flex flex-col gap-2">
                          {cat.subcategories.map((sub) => (
                            <button
                              key={sub}
                              type="button"
                              onClick={() => {
                                setMobileOpen(false);
                                onSelectCategory(cat.id, sub);
                              }}
                              className="text-left text-xs text-[#3B2418]/75 hover:text-[#3B2418]"
                            >
                              {sub}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
