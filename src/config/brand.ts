export type ShadeId = 'cacao' | 'peche' | 'framboise';

export interface ShadeConfig {
  id: ShadeId;
  name: string;
  label: string;
  code: string;
  hex: string;
  capHex: string;
  bgHex: string;
  accentHex: string;
  price: number;
  tagline: string;
  description: string;
}

export const BRAND = {
  parent: 'JJ',
  line: 'JJ',
  baseBg: '#F4F2EE',
  ink: '#3B2418',
  caramelBg: '#E4C3A3',
  cacaoDeep: '#2A170E',
  pecheBg: '#F2B8A0',
  framboiseBg: '#F4A9B8',
  framboiseType: '#B81332',
};

export const SHADES: Record<ShadeId, ShadeConfig> = {
  cacao: {
    id: 'cacao',
    name: 'cacao',
    label: '01/03 — Cacao',
    code: 'BR-01',
    hex: '#4A2B1B',
    capHex: '#2B1810',
    bgHex: '#E4C3A3',
    accentHex: '#3B2418',
    price: 28,
    tagline: 'Roasted espresso-bean glaze with a sheer cocoa stain.',
    description:
      'Melts on contact like dark ganache. Buildable sheer-to-velvet tint with cold-pressed cacao butter.',
  },
  peche: {
    id: 'peche',
    name: 'pêche',
    label: '02/03 — Pêche',
    code: 'BR-02',
    hex: '#E68A6E',
    capHex: '#D67B60',
    bgHex: '#F2B8A0',
    accentHex: '#3B2418',
    price: 28,
    tagline: 'Sun-warmed white peach nectar with a dewy plush finish.',
    description:
      'Soft-focus apricot warmth that blurs lip lines and leaves a natural, bitten-fruit flush.',
  },
  framboise: {
    id: 'framboise',
    name: 'framboise',
    label: '03/03 — Framboise',
    code: 'BR-03',
    hex: '#B81332',
    capHex: '#8E0D26',
    bgHex: '#F4A9B8',
    accentHex: '#B81332',
    price: 28,
    tagline: 'Bitten-berry red that lasts through every coffee.',
    description:
      'Saturated crushed-raspberry pigment suspended in a weightless serum-oil cushion.',
  },
};

/**
 * ONE-LINE .GLB MODEL SWAP:
 * Drop your .glb files into /public/models/ and replace `null` with the path string,
 * e.g. `lipTube: '/models/brune-tube.glb'`.
 * Leave as `null` to use the built-in procedural 3D primitives.
 */
export const MODEL_PATHS = {
  lipTube: null as string | null,
  hangTag: null as string | null,
  toteBag: null as string | null,
};
