import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { LipTube } from '../components/LipTube';
import { SHADES } from '../config/brand';
import { scrollState } from '../state/scrollStore';
import { mouseState } from '../hooks/useMouseParallax';
import { computeSineWavePositions } from '../utils/waveLayout';

/**
 * 6. FOOTER / CTA
 * Three tubes settle into a final composed editorial still.
 */
export const FooterScene: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const tubeRefs = useRef<(THREE.Group | null)[]>([]);
  const { viewport } = useThree();
  const isMobile = viewport.width < 5.5;

  useFrame((state) => {
    if (!groupRef.current) return;
    const p = scrollState.footer;
    const active = p > 0.08;
    groupRef.current.visible = active;
    if (!active) return;

    const t = state.clock.elapsedTime;
    const settle = THREE.MathUtils.smoothstep(p, 0.1, 0.7);
    groupRef.current.position.set(
      mouseState.x * 0.1,
      THREE.MathUtils.lerp(-1.4, 0.35, settle) + Math.sin(t * 0.8) * 0.03,
      0
    );
    groupRef.current.rotation.y = mouseState.x * 0.12;
    groupRef.current.rotation.x = mouseState.y * 0.06;
    groupRef.current.scale.setScalar(isMobile ? 0.62 : 0.85);

    const wave = computeSineWavePositions({
      count: 3,
      progress: p * Math.PI + t * 0.35,
      centerX: 0,
      baseY: 0,
      baseZ: 0.1,
      amplitude: isMobile ? 0.12 : 0.2,
      phase: 1.2,
      spacingX: 1.15,
      spacingY: 0.08,
      minGapX: 0.95,
      minGapY: 0.6,
    });
    tubeRefs.current.forEach((el, i) => {
      if (!el || !wave[i]) return;
      el.position.set(wave[i].x, wave[i].y, wave[i].z);
    });
  });

  return (
    <group ref={groupRef} visible={false}>
      <LipTube
        ref={(el) => {
          tubeRefs.current[0] = el;
        }}
        color={SHADES.cacao.hex}
        capColor={SHADES.cacao.capHex}
        position={[-1.15, 0, 0.1]}
        rotation={[0.08, 0.3, 0.12]}
      />
      <LipTube
        ref={(el) => {
          tubeRefs.current[1] = el;
        }}
        color={SHADES.peche.hex}
        capColor={SHADES.peche.capHex}
        position={[0, 0.15, 0.24]}
        rotation={[-0.05, -0.2, 0]}
      />
      <LipTube
        ref={(el) => {
          tubeRefs.current[2] = el;
        }}
        color={SHADES.framboise.hex}
        capColor={SHADES.framboise.capHex}
        position={[1.15, 0, 0.38]}
        rotation={[0.08, -0.35, -0.12]}
      />
    </group>
  );
};
