import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { SHADES, ShadeId } from './config/brand';
import { PRODUCTS, ProductItem } from './config/products';
import { NavCategoryId } from './config/navigation';
import { useMouseParallaxListener } from './hooks/useMouseParallax';
import { useReducedMotion } from './hooks/useReducedMotion';
import { scrollToSection, useScrollTimeline } from './hooks/useScrollTimeline';
import { scrollState } from './state/scrollStore';
import { CustomCursor } from './components/CustomCursor';
import { Navbar } from './components/Navbar';
import { Preloader } from './components/Preloader';
import { IntroOverlay } from './components/IntroOverlay';
import { HeroOverlay } from './components/HeroOverlay';
import { CacaoMeltOverlay } from './components/CacaoMeltOverlay';
import { PecheOverlay } from './components/PecheOverlay';
import { FramboiseOverlay } from './components/FramboiseOverlay';
import { BagOverlay } from './components/BagOverlay';
import { CollectionIntro } from './components/CollectionIntro';
import { LipstickOverlay } from './components/LipstickOverlay';
import { LipBalmOverlay } from './components/LipBalmOverlay';
import { EyeshadowOverlay } from './components/EyeshadowOverlay';
import { SkincareOverlay } from './components/SkincareOverlay';
import { NailsOverlay } from './components/NailsOverlay';
import { FacePowderOverlay } from './components/FacePowderOverlay';
import { ToolsOverlay } from './components/ToolsOverlay';
import { GiftSetsOverlay } from './components/GiftSetsOverlay';
import { CollectionGrid } from './components/CollectionGrid';
import { ShadeFinder } from './components/ShadeFinder';
import { NewArrivalsMarquee } from './components/NewArrivalsMarquee';
import { BestsellersCarousel } from './components/BestsellersCarousel';
import { ProductDetailDrawer } from './components/ProductDetailDrawer';
import { WishlistDrawer } from './components/WishlistDrawer';
import { CategoryPageOverlay } from './components/CategoryPageOverlay';
import { FooterOverlay } from './components/FooterOverlay';
import { CartDrawer, CartItem } from './components/CartDrawer';

const CanvasStage = lazy(() =>
  import('./scenes/CanvasStage').then((m) => ({ default: m.CanvasStage }))
);

const CART_STORAGE_KEY = 'jj_cosmetics_bag_v1';
const WISHLIST_STORAGE_KEY = 'jj_cosmetics_wishlist_v1';

function getInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [
    {
      key: 'tint-cacao',
      name: 'cocoa lip tint',
      shadeName: 'cocoa',
      hex: SHADES.cacao.hex,
      price: SHADES.cacao.price,
      qty: 1,
    },
    {
      key: 'tint-peche',
      name: 'peach lip tint',
      shadeName: 'peach',
      hex: SHADES.peche.hex,
      price: SHADES.peche.price,
      qty: 1,
    },
    {
      key: 'tint-framboise',
      name: 'raspberry lip tint',
      shadeName: 'raspberry',
      hex: SHADES.framboise.hex,
      price: SHADES.framboise.price,
      qty: 1,
    },
  ];
}

function getInitialWishlist(): string[] {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

export function App() {
  const bgRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [activeShade, setActiveShade] = useState<ShadeId>('cacao');
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>(getInitialCart);
  const [wishlistIds, setWishlistIds] = useState<string[]>(getInitialWishlist);
  const [detailState, setDetailState] = useState<{
    product: ProductItem | null;
    shadeId?: string;
  }>({ product: null });
  const [activeCategoryPage, setActiveCategoryPage] = useState<{
    categoryId: NavCategoryId | null;
    subcategory?: string | null;
  }>({ categoryId: null });

  useMouseParallaxListener();
  useScrollTimeline({ bgContainerRef: bgRef, reducedMotion });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // ignore
    }
  }, [wishlistIds]);

  const handleSelectShade = (shade: ShadeId) => {
    setActiveShade(shade);
    scrollState.activeShade = shade;
  };

  const handleJumpToShade = (shade: ShadeId) => {
    handleSelectShade(shade);
    const map: Record<ShadeId, string> = {
      cacao: 'cacao-melt',
      peche: 'peche',
      framboise: 'framboise',
    };
    scrollToSection(map[shade]);
  };

  const addItemToCart = (newItem: Omit<CartItem, 'qty'>, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.key === newItem.key);
      if (existing) {
        return prev.map((item) =>
          item.key === newItem.key ? { ...item, qty: item.qty + qty } : item
        );
      }
      return [...prev, { ...newItem, qty }];
    });
    setCartOpen(true);
  };

  const handleAddShade = (shadeId: ShadeId) => {
    const shade = SHADES[shadeId];
    addItemToCart({
      key: `tint-${shadeId}`,
      name: `${shade.name} lip tint`,
      shadeName: shade.name,
      hex: shade.hex,
      price: shade.price,
    });
  };

  const handleAddProduct = (product: ProductItem, shadeId: string, qty = 1) => {
    const shade = product.shades.find((s) => s.id === shadeId) ?? product.shades[0];
    addItemToCart(
      {
        key: `${product.id}-${shade.id}`,
        name: product.name,
        shadeName: shade.name,
        hex: shade.hex,
        price: product.bundle ? product.bundle.bundlePrice : product.price,
        isBundle: Boolean(product.bundle),
      },
      qty
    );
  };

  const handleAddSetToBag = (items: { product: ProductItem; shadeId: string }[]) => {
    items.forEach(({ product, shadeId }) => {
      const shade = product.shades.find((s) => s.id === shadeId) ?? product.shades[0];
      setCart((prev) => {
        const key = `${product.id}-${shade.id}`;
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i));
        }
        return [
          ...prev,
          {
            key,
            name: product.name,
            shadeName: shade.name,
            hex: shade.hex,
            price: product.price,
            qty: 1,
          },
        ];
      });
    });
    setCartOpen(true);
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const handleShopKit = () => {
    setCart([
      {
        key: 'tint-cacao',
        name: 'cocoa lip tint',
        shadeName: 'cocoa',
        hex: SHADES.cacao.hex,
        price: SHADES.cacao.price,
        qty: 1,
      },
      {
        key: 'tint-peche',
        name: 'peach lip tint',
        shadeName: 'peach',
        hex: SHADES.peche.hex,
        price: SHADES.peche.price,
        qty: 1,
      },
      {
        key: 'tint-framboise',
        name: 'raspberry lip tint',
        shadeName: 'raspberry',
        hex: SHADES.framboise.hex,
        price: SHADES.framboise.price,
        qty: 1,
      },
    ]);
    setCartOpen(true);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const handleRemove = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);

  return (
    <div
      ref={bgRef}
      className="relative min-h-screen bg-[#F4F2EE] text-[#3B2418] transition-colors duration-100"
    >
      <Preloader />
      <CustomCursor />

      {/* Subtle film grain overlay */}
      <div className="fixed inset-0 z-50 film-grain pointer-events-none" aria-hidden="true" />

      {/* Sticky full-viewport WebGL Canvas */}
      <Suspense fallback={null}>
        <CanvasStage />
      </Suspense>

      {/* Navigation */}
      <Navbar
        onNavigate={scrollToSection}
        activeCategory={activeCategoryPage.categoryId}
        onSelectCategory={(categoryId, subcategory) =>
          setActiveCategoryPage({ categoryId, subcategory })
        }
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        onOpenCart={() => setCartOpen(true)}
        onOpenWishlist={() => setWishlistOpen(true)}
        onSelectProduct={(product) => setDetailState({ product })}
      />

      {/* Intro torn-paper curtain overlay */}
      <IntroOverlay onPullDown={() => scrollToSection('hero')} />

      {/* Continuous Scroll Story */}
      <main id="scroll-story" className="relative z-20">
        {/* 0. INTRO GATE */}
        <div id="intro-gate" className="h-[100dvh] w-full pointer-events-none" />

        {/* 1. HERO — "JJ" (cacao) */}
        <HeroOverlay
          activeShade={activeShade}
          onSelectShade={handleSelectShade}
          onJumpToShade={handleJumpToShade}
        />

        {/* 2. CACAO MELT */}
        <CacaoMeltOverlay onAddToBag={() => handleAddShade('cacao')} />

        {/* 3. PÊCHE */}
        <PecheOverlay onAddToBag={() => handleAddShade('peche')} />

        {/* 4. FRAMBOISE */}
        <FramboiseOverlay onAddToBag={() => handleAddShade('framboise')} />

        {/* 5. IT'S IN THE BAG */}
        <BagOverlay onShopKit={handleShopKit} />

        {/* 5b. THE COLLECTION CHAPTER */}
        <CollectionIntro onSelectProduct={(product) => setDetailState({ product })} />

        <LipstickOverlay
          onSelectProduct={() => setDetailState({ product: PRODUCTS[0] })}
        />

        <LipBalmOverlay
          onSelectProduct={() =>
            setDetailState({ product: PRODUCTS.find((p) => p.id === 'honey-balm-tin')! })
          }
        />

        <EyeshadowOverlay
          onSelectProduct={() =>
            setDetailState({ product: PRODUCTS.find((p) => p.id === 'studio-palette')! })
          }
        />

        <SkincareOverlay
          onSelectProduct={() =>
            setDetailState({ product: PRODUCTS.find((p) => p.id === 'hydrating-serum')! })
          }
        />

        <NailsOverlay
          onSelectProduct={() =>
            setDetailState({ product: PRODUCTS.find((p) => p.id === 'nail-polish')! })
          }
        />

        <FacePowderOverlay
          onSelectProduct={() =>
            setDetailState({ product: PRODUCTS.find((p) => p.id === 'loose-setting-powder')! })
          }
        />

        <ToolsOverlay
          onSelectProduct={() =>
            setDetailState({ product: PRODUCTS.find((p) => p.id === 'brush-set')! })
          }
        />

        <GiftSetsOverlay
          onSelectProduct={() =>
            setDetailState({ product: PRODUCTS.find((p) => p.id === 'cacao-kit')! })
          }
        />

        <CollectionGrid
          onOpenProduct={(product, shadeId) => setDetailState({ product, shadeId })}
          onAddToBag={(product, shadeId) => handleAddProduct(product, shadeId, 1)}
          wishlistIds={wishlistIds}
          onToggleWishlist={handleToggleWishlist}
        />

        <ShadeFinder
          onOpenProduct={(product, shadeId) => setDetailState({ product, shadeId })}
          onAddSetToBag={handleAddSetToBag}
        />

        <NewArrivalsMarquee
          onSelectProduct={(product) => setDetailState({ product })}
        />

        <BestsellersCarousel
          onOpenProduct={(product) => setDetailState({ product })}
          onAddToBag={(product) => handleAddProduct(product, product.shades[0].id, 1)}
        />

        {/* 6. FOOTER / CTA */}
        <FooterOverlay />
      </main>

      <CategoryPageOverlay
        categoryId={activeCategoryPage.categoryId}
        initialSubcategory={activeCategoryPage.subcategory}
        onClose={() => setActiveCategoryPage({ categoryId: null })}
        onOpenProduct={(product) => setDetailState({ product })}
        onAddToBag={(product) => handleAddProduct(product, product.shades[0].id, 1)}
        wishlistIds={wishlistIds}
        onToggleWishlist={handleToggleWishlist}
      />

      <ProductDetailDrawer
        product={detailState.product}
        initialShadeId={detailState.shadeId}
        onClose={() => setDetailState({ product: null })}
        onSelectRelated={(rel) => setDetailState({ product: rel })}
        onAddToBag={handleAddProduct}
      />

      <WishlistDrawer
        open={wishlistOpen}
        onClose={() => setWishlistOpen(false)}
        wishlistIds={wishlistIds}
        onRemove={handleToggleWishlist}
        onMoveToBag={(product) => handleAddProduct(product, product.shades[0].id, 1)}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemove}
        onClearCart={() => setCart([])}
        onAddUpsell={(product) => handleAddProduct(product, product.shades[0].id, 1)}
      />
    </div>
  );
}

export default App;
