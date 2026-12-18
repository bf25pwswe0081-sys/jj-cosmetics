import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { scrollState } from '../state/scrollStore';
import { mouseState } from '../hooks/useMouseParallax';
import { computeSineWavePositions } from '../utils/waveLayout';

/**
 * TOOLS HERO 3D SCENE
 * - Brushes fan out in an arc and rotate with soft depth
 * - Beauty sponge & lash curler float beside them
 */
export const ToolsScene: React.FC = () => {
  const rootRef = useRef<THREE.Group>(null);
  const brushRefs = useRef<(THREE.Group | null)[]>([]);
  const { viewport } = useThree();
  const isMobile = viewport.width < 5.5;

  useFrame((state) => {
    if (!rootRef.current) return;
    const p = scrollState.tools;
    const active = p > 0.02 && p < 0.98;
    rootRef.current.visible = active;
    if (!active) return;

    const t = state.clock.elapsedTime;
    rootRef.current.rotation.y = mouseState.x * 0.16 + (p - 0.5) * 0.6;
    rootRef.current.rotation.x = mouseState.y * 0.1;

    const fan = THREE.MathUtils.smoothstep(p, 0.1, 0.65);
    const wave = computeSineWavePositions({
      count: 5,
      progress: p * Math.PI * 1.4 + t * 0.4,
      centerX: -0.2,
      baseY: 0,
      baseZ: 0.1,
      amplitude: isMobile ? 0.1 : 0.16,
      phase: 0.9,
      spacingX: 0.32 + fan * 0.26,
      spacingY: 0.06,
      minGapX: 0.32,
      minGapY: 0.4,
    });

    brushRefs.current.forEach((b, i) => {
      if (!b || !wave[i]) return;
      const offset = i - 2;
      b.position.set(wave[i].x, wave[i].y, wave[i].z);
      b.rotation.z = -offset * (0.05 + fan * 0.16);
    });
  });

  return (
    <group ref={rootRef} visible={false} scale={isMobile ? 0.72 : 1.0}>
      {[0, 1, 2, 3, 4].map((i) => (
        <group
          key={i}
          ref={(el) => {
            brushRefs.current[i] = el;
          }}
        >
          <mesh position={[0, -0.35, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.055, 1.15, 20]} />
            <meshStandardMaterial color="#3B2418" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.052, 0.048, 0.2, 20]} />
            <meshStandardMaterial color="#DEC9A8" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.55, 0]}>
            <coneGeometry args={[0.11, 0.32, 20]} />
            <meshStandardMaterial color="#DFC5B4" roughness={0.85} />
          </mesh>
        </group>
      ))}

      {/* Beauty sponge */}
      <group position={[1.75, -0.3, -0.4]} scale={0.7}>
        <mesh position={[0, -0.15, 0]} castShadow>
          <sphereGeometry args={[0.45, 24, 20]} />
          <meshStandardMaterial color="#6D432E" roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.25, 0]} castShadow>
          <coneGeometry args={[0.38, 0.6, 24]} />
          <meshStandardMaterial color="#6D432E" roughness={0.92} />
        </mesh>
      </group>
    </group>
  );
};
