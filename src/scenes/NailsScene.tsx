import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { scrollState } from '../state/scrollStore';
import { mouseState } from '../hooks/useMouseParallax';
import { computeSineWavePositions } from '../utils/waveLayout';

const NAIL_PALETTE = ['#B81332', '#E68A6E', '#4A2B1B', '#DEC4A2', '#1B1D29'];

/**
 * NAILS HERO 3D SCENE
 * - Nail polish bottles in a colour-wall row
 * - Center brush lifts, thick drop falls and splashes into a glossy swatch
 */
export const NailsScene: React.FC = () => {
  const rootRef = useRef<THREE.Group>(null);
  const bottleRefs = useRef<(THREE.Group | null)[]>([]);
  const brushCapRef = useRef<THREE.Group>(null);
  const dropRef = useRef<THREE.Mesh>(null);
  const splashRef = useRef<THREE.Mesh>(null);
  const { viewport } = useThree();
  const isMobile = viewport.width < 5.5;

  useFrame((state) => {
    if (!rootRef.current) return;
    const p = scrollState.nails;
    const active = p > 0.02 && p < 0.98;
    rootRef.current.visible = active;
    if (!active) return;

    const t = state.clock.elapsedTime;
    rootRef.current.rotation.y = mouseState.x * 0.14;
    rootRef.current.rotation.x = mouseState.y * 0.08;

    const lift = THREE.MathUtils.smoothstep(p, 0.1, 0.4);
    if (brushCapRef.current) {
      brushCapRef.current.position.y = 0.35 + lift * 0.95;
      brushCapRef.current.rotation.z = lift * 0.18;
    }

    const dropPhase = (p * 1.8 + t * 0.25) % 1;
    if (dropRef.current) {
      dropRef.current.visible = lift > 0.2;
      dropRef.current.position.y = THREE.MathUtils.lerp(0.65, -0.85, dropPhase);
      dropRef.current.scale.set(0.09, 0.14, 0.09);
    }

    if (splashRef.current) {
      const splashScale = 0.5 + THREE.MathUtils.smoothstep(p, 0.35, 0.85) * 1.4;
      splashRef.current.scale.set(splashScale, 0.05, splashScale * 0.7);
    }

    const wave = computeSineWavePositions({
      count: NAIL_PALETTE.length,
      progress: p * Math.PI * 1.6 + t * 0.4,
      centerX: 0,
      baseY: 0,
      baseZ: 0.1,
      amplitude: isMobile ? 0.14 : 0.24,
      phase: 1.0,
      spacingX: isMobile ? 0.72 : 1.08,
      spacingY: 0.08,
      minGapX: isMobile ? 0.68 : 0.96,
      minGapY: 0.55,
    });
    bottleRefs.current.forEach((el, i) => {
      if (!el || !wave[i]) return;
      el.position.set(wave[i].x, wave[i].y, wave[i].z);
    });
  });

  return (
    <group ref={rootRef} visible={false} scale={isMobile ? 0.72 : 1.0}>
      {NAIL_PALETTE.map((hex, i) => {
        const isCenter = i === 2;
        return (
          <group
            key={hex}
            ref={(el) => {
              bottleRefs.current[i] = el;
            }}
            position={[(i - 2) * 1.08, 0, 0.1 + i * 0.14]}
          >
            <mesh position={[0, -0.35, 0]} castShadow>
              <boxGeometry args={[0.56, 0.78, 0.42]} />
              <meshPhysicalMaterial color={hex} roughness={0.1} clearcoat={1} />
            </mesh>
            {isCenter ? (
              <group ref={brushCapRef} position={[0, 0.35, 0]}>
                <mesh castShadow>
                  <cylinderGeometry args={[0.15, 0.17, 0.58, 24]} />
                  <meshStandardMaterial color="#3B2418" roughness={0.35} />
                </mesh>
                <mesh position={[0, -0.42, 0]}>
                  <cylinderGeometry args={[0.02, 0.02, 0.35, 12]} />
                  <meshStandardMaterial color="#222" />
                </mesh>
              </group>
            ) : (
              <mesh position={[0, 0.35, 0]} castShadow>
                <cylinderGeometry args={[0.15, 0.17, 0.58, 24]} />
                <meshStandardMaterial color="#3B2418" roughness={0.35} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Falling drop */}
      <mesh ref={dropRef} position={[0, 0.4, 0.45]}>
        <sphereGeometry args={[1, 20, 20]} />
        <meshPhysicalMaterial color="#B81332" roughness={0.08} clearcoat={1} />
      </mesh>

      {/* Glossy splash swatch */}
      <mesh ref={splashRef} position={[0, -0.95, 0.45]} receiveShadow>
        <cylinderGeometry args={[0.6, 0.65, 1, 36]} />
        <meshPhysicalMaterial color="#B81332" roughness={0.08} clearcoat={1} />
      </mesh>
    </group>
  );
};
