import { PRODUCTS, ProductItem } from './products';

export type NavCategoryId =
  | 'makeup'
  | 'skincare'
  | 'hair-care'
  | 'perfumes'
  | 'beauty-tools'
  | 'sale';

export interface NavCategoryConfig {
  id: NavCategoryId;
  label: string;
  isAccent?: boolean;
  bannerTitle: string;
  bannerSubtitle: string;
  subcategories: string[];
  featuredProductId: string;
  featuredLabel: string;
}

export const NAV_CATEGORIES: NavCategoryConfig[] = [
  {
    id: 'makeup',
    label: 'Makeup',
    bannerTitle: 'Luxury Makeup',
    bannerSubtitle: 'Weightless cocoa-infused pigments for lips, eyes, and complexion.',
    subcategories: ['Lipsticks', 'Foundation', 'Concealer', 'Eyeshadow', 'Mascara', 'Blush'],
    featuredProductId: 'velvet-lipstick',
    featuredLabel: 'Best-selling Velvet Bullet',
  },
  {
    id: 'skincare',
    label: 'Skincare',
    bannerTitle: 'Clinical Skincare',
    bannerSubtitle: 'Barrier-repairing serums, whipped ceramides, and mineral SPF 50.',
    subcategories: ['Cleansers', 'Serums', 'Moisturizers', 'Sunscreen', 'Face Masks'],
    featuredProductId: 'hydrating-serum',
    featuredLabel: 'Hyaluronic Dew Serum',
  },
  {
    id: 'hair-care',
    label: 'Hair Care',
    bannerTitle: 'Botanical Hair Care',
    bannerSubtitle: 'Silk-gloss oils, repairing masks, and weightless finishing rituals.',
    subcategories: ['Shampoo', 'Conditioner', 'Hair Oils', 'Styling'],
    featuredProductId: 'body-lotion',
    featuredLabel: 'Cocoa & Fig Silk Ritual',
  },
  {
    id: 'perfumes',
    label: 'Perfumes',
    bannerTitle: 'Fine Fragrances',
    bannerSubtitle: 'Warm roasted cocoa, white peach nectar, and crushed amber.',
    subcategories: ['Women', 'Men', 'Unisex', 'Gift Sets'],
    featuredProductId: 'cacao-kit',
    featuredLabel: 'Signature Gift Collection',
  },
  {
    id: 'beauty-tools',
    label: 'Beauty Tools',
    bannerTitle: 'Studio Beauty Tools',
    bannerSubtitle: 'Hand-sculpted vegan brushes, plush sponges, and pocket mirrors.',
    subcategories: ['Brushes', 'Sponges', 'Hair Tools', 'Mirrors'],
    featuredProductId: 'brush-set',
    featuredLabel: '5-Piece Studio Brush Roll',
  },
  {
    id: 'sale',
    label: 'Sale',
    isAccent: true,
    bannerTitle: 'Seasonal Archive & Bundles',
    bannerSubtitle: 'Curated sets at -15% savings and studio favorites under €20.',
    subcategories: ['All Sale', 'Under $20', 'Bundles', 'Clearance'],
    featuredProductId: 'full-face-set',
    featuredLabel: '-15% Full Face Edit',
  },
];

export function getBrandForProduct(product: ProductItem): 'JJ Makeup' | 'JJ Clinical' | 'JJ Atelier' {
  if (product.category === 'Skin') return 'JJ Clinical';
  if (product.category === 'Tools' || product.category === 'Sets') return 'JJ Atelier';
  return 'JJ Makeup';
}

export function getProductsForNavCategory(
  categoryId: NavCategoryId,
  subcategory?: string | null
): ProductItem[] {
  let list: ProductItem[] = [];

  if (categoryId === 'makeup') {
    list = PRODUCTS.filter((p) =>
      ['Lips', 'Eyes', 'Face', 'Nails'].includes(p.category)
    );
  } else if (categoryId === 'skincare') {
    list = PRODUCTS.filter((p) => p.category === 'Skin');
  } else if (categoryId === 'beauty-tools') {
    list = PRODUCTS.filter((p) => p.category === 'Tools');
  } else if (categoryId === 'sale') {
    list = PRODUCTS.filter((p) => p.category === 'Sets' || p.price <= 22);
  } else if (categoryId === 'hair-care') {
    list = PRODUCTS.filter((p) =>
      ['body-lotion', 'cuticle-oil-pen', 'hydrating-serum', 'balancing-toner'].includes(p.id)
    );
  } else if (categoryId === 'perfumes') {
    list = PRODUCTS.filter((p) =>
      ['cacao-kit', 'glow-set', 'full-face-set', 'setting-spray'].includes(p.id)
    );
  }

  if (subcategory && subcategory !== 'All Sale') {
    const q = subcategory.toLowerCase();
    const subMatches = list.filter((p) => {
      if (q === 'under $20') return p.price <= 22;
      if (q === 'bundles') return Boolean(p.bundle);
      if (q === 'clearance') return p.price <= 24;
      if (q === 'lipsticks') return p.subcategory === 'lipstick' || p.subcategory === 'liquid';
      if (q === 'moisturizers') return p.subcategory === 'moisturisers';
      if (q === 'sunscreen') return p.subcategory === 'spf';
      if (q === 'face masks') return p.subcategory === 'masks';
      if (q === 'eyeshadow') return p.subcategory === 'palettes' || p.subcategory === 'singles';
      return (
        p.subcategory.includes(q.replace(/s$/, '')) ||
        p.name.toLowerCase().includes(q.replace(/s$/, '')) ||
        p.description.toLowerCase().includes(q.replace(/s$/, ''))
      );
    });
    if (subMatches.length > 0) return subMatches;
  }

  return list;
}
