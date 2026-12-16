import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { LipTube } from '../components/LipTube';
import { SHADES } from '../config/brand';
import { scrollState } from '../state/scrollStore';
import { mouseState } from '../hooks/useMouseParallax';
import { createChocolateSwirlMaterial } from '../shaders/chocolateSwirlShader';
import { useDevicePerformance } from '../hooks/useDevicePerformance';

interface ShardData {
  pos: [number, number, number];
  rot: [number, number, number];
  scale: [number, number, number];
  speed: number;
  depthFactor: number;
  color: string;
}

/**
 * 2. CACAO MELT
 * - Animated marbled melted-chocolate shader backdrop
 * - Chunky 3D chocolate shards & flakes drifting with multi-depth parallax
 * - Single Cacao LipTube mid-frame
 */
export const CacaoMeltScene: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const tubeRef = useRef<THREE.Group>(null);
  const shardRefs = useRef<(THREE.Mesh | null)[]>([]);
  const { viewport } = useThree();
  const { isMobile } = useDevicePerformance();

  const swirlMat = useMemo(() => createChocolateSwirlMaterial(), []);

  const shards: ShardData[] = useMemo(() => {
    const count = isMobile ? 10 : 18;
    const palette = ['#2B160C', '#3B2418', '#52301E', '#6B3E26'];
    return Array.from({ length: count }, (_, i) => {
      const z = THREE.MathUtils.lerp(-2.4, -0.4, (i % 5) / 4);
      const angle = (i / count) * Math.PI * 2;
      const radius = 2.15 + (i % 3) * 0.95;
      return {
        pos: [
          Math.cos(angle) * radius * (isMobile ? 0.65 : 1.05),
          ((i % 7) - 3) * 0.75,
          z,
        ],
        rot: [i * 0.7, i * 1.1, i * 0.4],
        scale: [
          0.16 + (i % 3) * 0.08,
          0.22 + (i % 4) * 0.09,
          0.045 + (i % 2) * 0.03,
        ],
        speed: 0.4 + (i % 5) * 0.16,
        depthFactor: z > 0 ? 1.4 : 0.6,
        color: palette[i % palette.length],
      };
    });
  }, [isMobile]);

  useFrame((state) => {
    if (!groupRef.current) return;

    const p = scrollState.cacao; // 0..1 across section
    const active = p > 0.02 && p < 0.98;
    groupRef.current.visible = active;
    if (!active) return;

    // Smooth bell-curve opacity for shader backdrop
    const bell = Math.sin(THREE.MathUtils.clamp(p, 0, 1) * Math.PI);
    const opacity = THREE.MathUtils.clamp(bell * 1.45, 0, 0.94);

    swirlMat.uniforms.uTime.value = state.clock.elapsedTime;
    swirlMat.uniforms.uOpacity.value = opacity;
    swirlMat.uniforms.uMouse.value.set(mouseState.x, mouseState.y);

    const t = state.clock.elapsedTime;

    // Single Cacao LipTube mid-frame
    if (tubeRef.current) {
      const enterY = THREE.MathUtils.lerp(-2.2, 0.0, Math.min(p * 2.2, 1));
      const exitY = p > 0.7 ? (p - 0.7) * 4.5 : 0;
      tubeRef.current.position.set(
        mouseState.x * 0.15,
        enterY + exitY + Math.sin(t * 1.1) * 0.07,
        0.35
      );
      tubeRef.current.rotation.set(
        0.18 + mouseState.y * 0.15,
        t * 0.45 + p * Math.PI * 0.8 + mouseState.x * 0.25,
        -0.2 + Math.sin(t * 0.7) * 0.06
      );
      const s = (isMobile ? 0.82 : 1.12) * THREE.MathUtils.clamp(bell * 1.6, 0.3, 1);
      tubeRef.current.scale.setScalar(s);
    }

    // Parallax chocolate shards
    shardRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const d = shards[i];
      const driftY = (p - 0.5) * 3.8 * d.depthFactor;
      mesh.position.set(
        d.pos[0] + mouseState.x * 0.25 * d.depthFactor,
        d.pos[1] + driftY + Math.sin(t * d.speed + i) * 0.12,
        d.pos[2]
      );
      mesh.rotation.set(
        d.rot[0] + t * 0.25 * d.speed + p * 1.5,
        d.rot[1] + t * 0.32 * d.speed,
        d.rot[2] + p * 0.8
      );
    });
  });

  return (
    <group ref={groupRef} visible={false}>
      {/* Marbled melted chocolate backdrop plane */}
      <mesh position={[0, 0, -4.5]} scale={[viewport.width * 2.4, viewport.height * 2.4, 1]}>
        <planeGeometry args={[1, 1, 1, 1]} />
        <primitive object={swirlMat} attach="material" />
      </mesh>

      {/* Single mid-frame Cacao tube */}
      <LipTube
        ref={tubeRef}
        color={SHADES.cacao.hex}
        capColor={SHADES.cacao.capHex}
      />

      {/* Chunky 3D chocolate shards & flakes */}
      {shards.map((s, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            shardRefs.current[idx] = el;
          }}
          position={s.pos}
          rotation={s.rot}
          scale={s.scale}
          castShadow
        >
          <dodecahedronGeometry args={[1, 0]} />
          <meshPhysicalMaterial
            color={s.color}
            roughness={s.depthFactor < 1 ? 0.52 : 0.28}
            metalness={0.05}
            clearcoat={s.depthFactor > 1 ? 0.65 : 0.15}
            clearcoatRoughness={0.22}
          />
        </mesh>
      ))}
    </group>
  );
};
