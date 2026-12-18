import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { scrollState } from '../state/scrollStore';
import { mouseState } from '../hooks/useMouseParallax';
import { LipTube } from '../components/LipTube';
import { SHADES } from '../config/brand';
import { computeSineWavePositions } from '../utils/waveLayout';

/**
 * GIFT SETS 3D SCENE
 * - Branded gift box opens as you scroll
 * - Products rise out of the box in staggered motion with sparkle particles
 */
export const GiftSetsScene: React.FC = () => {
  const rootRef = useRef<THREE.Group>(null);
  const lidRef = useRef<THREE.Mesh>(null);
  const item1Ref = useRef<THREE.Group>(null);
  const item2Ref = useRef<THREE.Group>(null);
  const item3Ref = useRef<THREE.Group>(null);
  const sparklesRef = useRef<THREE.InstancedMesh>(null);

  const { viewport } = useThree();
  const isMobile = viewport.width < 5.5;
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    if (!rootRef.current) return;
    const p = scrollState.giftSets;
    const active = p > 0.02 && p < 0.98;
    rootRef.current.visible = active;
    if (!active) return;

    const t = state.clock.elapsedTime;
    rootRef.current.rotation.y = mouseState.x * 0.14;
    rootRef.current.rotation.x = mouseState.y * 0.08;

    const open = THREE.MathUtils.smoothstep(p, 0.1, 0.45);
    if (lidRef.current) {
      lidRef.current.position.set(0, 0.35 + open * 0.95, -0.35 * open);
      lidRef.current.rotation.x = -open * 0.55;
    }

    const rise = THREE.MathUtils.smoothstep(p, 0.22, 0.72);
    const wave = computeSineWavePositions({
      count: 3,
      progress: p * Math.PI * 1.5 + t * 0.45,
      centerX: 0,
      baseY: -0.1 + rise * 1.2,
      baseZ: 0.1,
      amplitude: isMobile ? 0.18 : 0.28,
      phase: 1.3,
      spacingX: isMobile ? 0.68 : 0.92,
      spacingY: 0.1,
      minGapX: 0.62,
      minGapY: 0.5,
    });

    [item1Ref, item2Ref, item3Ref].forEach((ref, i) => {
      if (!ref.current || !wave[i]) return;
      ref.current.position.set(wave[i].x, wave[i].y, wave[i].z);
      ref.current.rotation.y = (i % 2 === 0 ? 1 : -1) * t * 0.35;
    });

    if (sparklesRef.current) {
      for (let i = 0; i < 16; i++) {
        const angle = (i / 16) * Math.PI * 2 + t * 0.4;
        const r = 0.9 + (i % 3) * 0.4;
        dummy.position.set(
          Math.cos(angle) * r,
          0.3 + open * 1.0 + Math.sin(t * 2 + i) * 0.25,
          Math.sin(angle) * r
        );
        dummy.scale.setScalar(0.035 * open);
        dummy.updateMatrix();
        sparklesRef.current.setMatrixAt(i, dummy.matrix);
      }
      sparklesRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={rootRef} visible={false} scale={isMobile ? 0.72 : 1.0}>
      {/* Gift box base */}
      <mesh position={[0, -0.25, 0]} castShadow>
        <boxGeometry args={[1.9, 0.75, 1.25]} />
        <meshStandardMaterial color="#3B2418" roughness={0.65} />
      </mesh>
      <mesh ref={lidRef} position={[0, 0.35, 0]} castShadow>
        <boxGeometry args={[1.96, 0.16, 1.32]} />
        <meshStandardMaterial color="#DEC9A8" roughness={0.4} metalness={0.35} />
      </mesh>

      <group ref={item1Ref}>
        <LipTube color={SHADES.cacao.hex} scale={0.55} />
      </group>
      <group ref={item2Ref}>
        <LipTube color={SHADES.peche.hex} scale={0.55} />
      </group>
      <group ref={item3Ref}>
        <LipTube color={SHADES.framboise.hex} scale={0.55} />
      </group>

      <instancedMesh ref={sparklesRef} args={[undefined, undefined, 16]}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#DEC9A8" metalness={0.9} roughness={0.1} />
      </instancedMesh>
    </group>
  );
};
