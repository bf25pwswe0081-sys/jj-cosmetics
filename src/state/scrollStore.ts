import { ShadeId } from '../config/brand';

export interface ScrollState {
  /** Global normalized scroll progress [0..1] */
  progress: number;
  /** Intro curtain tear progress [0..1] */
  introTear: number;
  /** Section-specific normalized progresses [0..1] */
  hero: number;
  cacao: number;
  peche: number;
  framboise: number;
  bag: number;
  collectionIntro: number;
  lipstick: number;
  lipBalm: number;
  eyeshadow: number;
  skincare: number;
  nails: number;
  facePowder: number;
  tools: number;
  giftSets: number;
  footer: number;
  /** Whether user has scrolled past the intro gate */
  entered: boolean;
  /** Currently highlighted shade */
  activeShade: ShadeId;
}

export const scrollState: ScrollState = {
  progress: 0,
  introTear: 0,
  hero: 0,
  cacao: 0,
  peche: 0,
  framboise: 0,
  bag: 0,
  collectionIntro: 0,
  lipstick: 0,
  lipBalm: 0,
  eyeshadow: 0,
  skincare: 0,
  nails: 0,
  facePowder: 0,
  tools: 0,
  giftSets: 0,
  footer: 0,
  entered: false,
  activeShade: 'cacao',
};
