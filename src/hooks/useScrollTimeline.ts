import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import * as THREE from 'three';
import { BRAND } from '../config/brand';
import { scrollState } from '../state/scrollStore';

gsap.registerPlugin(ScrollTrigger);

interface ScrollTimelineOptions {
  bgContainerRef: React.RefObject<HTMLDivElement | null>;
  reducedMotion: boolean;
}

/**
 * Sets up Lenis smooth scrolling + a single GSAP ScrollTrigger timeline
 * that drives `scrollState` and smoothly interpolates the full-bleed background colour.
 */
export function useScrollTimeline({ bgContainerRef, reducedMotion }: ScrollTimelineOptions) {
  useEffect(() => {
    const lenis = new Lenis({
      duration: reducedMotion ? 0.1 : 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !reducedMotion,
      touchMultiplier: 1.4,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Expose lenis globally for smooth anchor navigation
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;

    const cBase = new THREE.Color(BRAND.baseBg);
    const cCaramel = new THREE.Color(BRAND.caramelBg);
    const cCacaoDeep = new THREE.Color('#2A170E');
    const cPeche = new THREE.Color(BRAND.pecheBg);
    const cFramboise = new THREE.Color(BRAND.framboiseBg);
    const cHoney = new THREE.Color('#F3D9A4');
    const cMauve = new THREE.Color('#D9C2BE');
    const cSage = new THREE.Color('#E4E8DA');
    const workingColor = new THREE.Color();

    const ctx = gsap.context(() => {
      // Master global progress + background colour interpolation
      ScrollTrigger.create({
        trigger: '#scroll-story',
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          scrollState.progress = p;

          if (!bgContainerRef.current) return;

          // Smooth background colour keyframe blending across all chapters
          if (p < 0.08) {
            workingColor.copy(cBase);
          } else if (p < 0.16) {
            workingColor.copy(cBase).lerp(cCaramel, (p - 0.08) / 0.08);
          } else if (p < 0.24) {
            workingColor.copy(cCaramel).lerp(cCacaoDeep, ((p - 0.16) / 0.08) * 0.85);
          } else if (p < 0.33) {
            workingColor.copy(cCaramel).lerp(cCacaoDeep, 0.85).lerp(cPeche, (p - 0.24) / 0.09);
          } else if (p < 0.42) {
            workingColor.copy(cPeche).lerp(cFramboise, (p - 0.33) / 0.09);
          } else if (p < 0.54) {
            workingColor.copy(cFramboise).lerp(cBase, Math.min((p - 0.42) / 0.06, 1));
          } else if (p < 0.62) {
            workingColor.copy(cBase).lerp(cCacaoDeep, (p - 0.54) / 0.08);
          } else if (p < 0.71) {
            workingColor.copy(cCacaoDeep).lerp(cHoney, (p - 0.62) / 0.09);
          } else if (p < 0.8) {
            workingColor.copy(cHoney).lerp(cMauve, (p - 0.71) / 0.09);
          } else if (p < 0.89) {
            workingColor.copy(cMauve).lerp(cSage, (p - 0.8) / 0.09);
          } else if (p < 0.94) {
            workingColor.copy(cSage).lerp(cBase, (p - 0.89) / 0.05);
          } else {
            workingColor.copy(cBase);
          }

          bgContainerRef.current.style.backgroundColor = `#${workingColor.getHexString()}`;
        },
      });

      // 0. Intro Gate
      ScrollTrigger.create({
        trigger: '#intro-gate',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          scrollState.introTear = self.progress;
          scrollState.entered = self.progress > 0.2;
        },
      });

      // 1. Hero
      ScrollTrigger.create({
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          scrollState.hero = self.progress;
        },
      });

      // 2. Cacao Melt
      ScrollTrigger.create({
        trigger: '#cacao-melt',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          scrollState.cacao = self.progress;
        },
      });

      // 3. Pêche
      ScrollTrigger.create({
        trigger: '#peche',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          scrollState.peche = self.progress;
        },
      });

      // 4. Framboise
      ScrollTrigger.create({
        trigger: '#framboise',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          scrollState.framboise = self.progress;
        },
      });

      // 5. It's in the bag
      ScrollTrigger.create({
        trigger: '#bag',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          scrollState.bag = self.progress;
        },
      });

      // 5b. Collection Intro
      ScrollTrigger.create({
        trigger: '#collection-intro',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          scrollState.collectionIntro = self.progress;
        },
      });

      // 5c. Lipstick
      ScrollTrigger.create({
        trigger: '#lipstick',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          scrollState.lipstick = self.progress;
        },
      });

      // 5d. Lip Balm
      ScrollTrigger.create({
        trigger: '#lip-balm',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          scrollState.lipBalm = self.progress;
        },
      });

      // 5e. Eyeshadow Palette
      ScrollTrigger.create({
        trigger: '#eyeshadow',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          scrollState.eyeshadow = self.progress;
        },
      });

      // 5f. Skincare
      ScrollTrigger.create({
        trigger: '#skincare',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          scrollState.skincare = self.progress;
        },
      });

      // 5g. Nails
      ScrollTrigger.create({
        trigger: '#nails',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          scrollState.nails = self.progress;
        },
      });

      // 5h. Face & Powder
      ScrollTrigger.create({
        trigger: '#face-powder',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          scrollState.facePowder = self.progress;
        },
      });

      // 5i. Tools
      ScrollTrigger.create({
        trigger: '#tools',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          scrollState.tools = self.progress;
        },
      });

      // 5j. Gift Sets
      ScrollTrigger.create({
        trigger: '#gift-sets',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          scrollState.giftSets = self.progress;
        },
      });

      // 6. Footer
      ScrollTrigger.create({
        trigger: '#footer',
        start: 'top bottom',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          scrollState.footer = self.progress;
        },
      });
    });

    return () => {
      ctx.revert();
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, [bgContainerRef, reducedMotion]);
}

export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
  if (!el) return;
  if (lenis) {
    lenis.scrollTo(el, { duration: 1.4 });
  } else {
    el.scrollIntoView({ behavior: 'smooth' });
  }
}
