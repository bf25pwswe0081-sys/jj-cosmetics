import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { LipTube } from '../components/LipTube';
import { SHADES } from '../config/brand';
import { scrollState } from '../state/scrollStore';
import { mouseState } from '../hooks/useMouseParallax';
import { computeSineWavePositions } from '../utils/waveLayout';

/**
 * Generates a crisp high-DPI CanvasTexture for the giant "brune" wordmark
 * so it sits in 3D space at z=0 and lets the lip tubes weave both IN FRONT
 * and BEHIND individual letters with true depth occlusion.
 */
function createWordmarkTexture(text: string, color: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // Use Inter Tight 900 if loaded, fallback to sans-serif
    ctx.font = '900 560px "Inter Tight", -apple-system, BlinkMacSystemFont, sans-serif';
    // Tight editorial tracking
    const chars = text.split('');
    const letterSpacing = -26;
    const widths = chars.map((c) => ctx.measureText(c).width);
    const totalW = widths.reduce((a, b) => a + b, 0) + letterSpacing * (chars.length - 1);
    let x = (canvas.width - totalW) / 2;
    const y = canvas.height * 0.56;
    chars.forEach((c, i) => {
      ctx.fillText(c, x + widths[i] / 2, y);
      x += widths[i] + letterSpacing;
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export const HeroScene: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const wordmarkRef = useRef<THREE.Mesh>(null);
  const nudeTubeRef = useRef<THREE.Group>(null);
  const cacaoTubeRef = useRef<THREE.Group>(null);
  const redTubeRef = useRef<THREE.Group>(null);

  const { viewport } = useThree();
  const isMobile = viewport.width < 5.5;

  const wordmarkTex = useMemo(() => createWordmarkTexture('JJ', '#3B2418'), []);

  // Re-render canvas texture once Google Font "Inter Tight" finishes loading
  useEffect(() => {
    document.fonts?.ready.then(() => {
      const fresh = createWordmarkTexture('JJ', '#3B2418');
      wordmarkTex.image = fresh.image;
      wordmarkTex.needsUpdate = true;
    });
  }, [wordmarkTex]);

  useFrame((state) => {
    if (!groupRef.current) return;

    // Fade/visibility window: visible from introTear > 0.05 until cacao section takes over
    const heroP = scrollState.hero; // 0..1
    const cacaoP = scrollState.cacao; // 0..1
    const isVisible = scrollState.introTear > 0.02 && cacaoP < 0.95;
    groupRef.current.visible = isVisible;
    if (!isVisible) return;

    const t = state.clock.elapsedTime;
    const mx = mouseState.x;
    const my = mouseState.y;

    // Wordmark glued to bottom of viewport, sized cleanly to fit on screen
    if (wordmarkRef.current) {
      const baseScale = isMobile ? 0.38 : 0.62;
      const scrollScale = baseScale * (1 + heroP * 0.45);
      wordmarkRef.current.scale.set(scrollScale, scrollScale, 1);
      wordmarkRef.current.position.y =
        (isMobile ? -1.1 : -1.15) - heroP * 0.25 + my * 0.04;
      wordmarkRef.current.position.x = mx * 0.06;

      const mat = wordmarkRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = THREE.MathUtils.clamp(1 - cacaoP * 1.5, 0, 1);
    }

    const tubeBaseScale = isMobile ? 0.5 : 0.7;

    // Smooth sine-wave layout with collision check (guaranteed non-overlapping)
    const wave = computeSineWavePositions({
      count: 3,
      progress: heroP * Math.PI * 1.6 + t * 0.45,
      centerX: mx * 0.08,
      baseY: -0.4 + heroP * 0.95 + my * 0.06,
      baseZ: 0.35,
      amplitude: isMobile ? 0.26 : 0.42,
      phase: 1.35,
      spacingX: isMobile ? 0.92 : 1.48,
      spacingY: isMobile ? 0.12 : 0.18,
      minGapX: isMobile ? 0.85 : 1.32,
      minGapY: 0.75,
    });

    // 1. Cocoa tube (wave slot 0)
    if (cacaoTubeRef.current) {
      const activeBoost = scrollState.activeShade === 'cacao' ? 0.14 : 0;
      cacaoTubeRef.current.position.set(wave[0].x, wave[0].y, wave[0].z + activeBoost);
      cacaoTubeRef.current.rotation.set(
        -0.1 + heroP * 0.22 + my * 0.08,
        -t * 0.28 + mx * 0.16,
        0.12
      );
      cacaoTubeRef.current.scale.setScalar(tubeBaseScale * 1.02);
    }

    // 2. Peach tube (wave slot 1)
    if (nudeTubeRef.current) {
      const activeBoost = scrollState.activeShade === 'peche' ? 0.14 : 0;
      nudeTubeRef.current.position.set(wave[1].x, wave[1].y, wave[1].z + activeBoost);
      nudeTubeRef.current.rotation.set(
        0.1 + heroP * 0.22 + my * 0.08,
        t * 0.32 + mx * 0.16,
        -0.08
      );
      nudeTubeRef.current.scale.setScalar(tubeBaseScale * (1 - cacaoP * 0.2));
    }

    // 3. Raspberry tube (wave slot 2)
    if (redTubeRef.current) {
      const activeBoost = scrollState.activeShade === 'framboise' ? 0.14 : 0;
      redTubeRef.current.position.set(wave[2].x, wave[2].y, wave[2].z + activeBoost);
      redTubeRef.current.rotation.set(
        0.1 + heroP * 0.22 + my * 0.08,
        t * 0.3 + 1.2 + mx * 0.16,
        0.12
      );
      redTubeRef.current.scale.setScalar(tubeBaseScale * 0.96);
    }
  });

  return (
    <group ref={groupRef}>
      {/* Giant "brune" wordmark plane at z = 0 for true 3D depth interleaving */}
      <mesh ref={wordmarkRef} position={[0, -1.55, 0]}>
        <planeGeometry args={[9.2, 2.88]} />
        <meshBasicMaterial
          map={wordmarkTex}
          transparent
          alphaTest={0.05}
          depthWrite={true}
          toneMapped={false}
        />
      </mesh>

      {/* Three floating lip-tint tubes */}
      <LipTube
        ref={cacaoTubeRef}
        color={SHADES.cacao.hex}
        capColor={SHADES.cacao.capHex}
        position={[-1.85, -0.72, -0.38]}
      />
      <LipTube
        ref={nudeTubeRef}
        color={SHADES.peche.hex}
        capColor={SHADES.peche.capHex}
        position={[-0.22, -0.55, 0.55]}
      />
      <LipTube
        ref={redTubeRef}
        color={SHADES.framboise.hex}
        capColor={SHADES.framboise.capHex}
        position={[1.75, -0.42, 0.42]}
      />
    </group>
  );
};
