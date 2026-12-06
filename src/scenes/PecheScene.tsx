import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { LipTube } from '../components/LipTube';
import { SHADES } from '../config/brand';
import { scrollState } from '../state/scrollStore';
import { mouseState } from '../hooks/useMouseParallax';
import { useDevicePerformance } from '../hooks/useDevicePerformance';

/**
 * 3. PÊCHE (peach)
 * - Pêche LipTube tilting out of the centre social card
 * - Subsurface-gloss peach 3D spheres floating around with soft shadows
 */
export const PecheScene: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const tubeRef = useRef<THREE.Group>(null);
  const sphereRefs = useRef<(THREE.Mesh | null)[]>([]);
  const { viewport } = useThree();
  const { isMobile } = useDevicePerformance();

  const spheres = useMemo(() => {
    const count = isMobile ? 6 : 11;
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      const r = (isMobile ? 1.3 : 2.3) + (i % 3) * 0.55;
      return {
        pos: [
          Math.cos(angle) * r,
          Math.sin(angle * 1.3) * 1.25,
          -1.2 + (i % 4) * 0.65,
        ] as [number, number, number],
        radius: 0.16 + (i % 4) * 0.08,
        speed: 0.6 + (i % 3) * 0.25,
        color: i % 2 === 0 ? '#F7A484' : '#EE8D6E',
      };
    });
  }, [isMobile]);

  useFrame((state) => {
    if (!groupRef.current) return;
    const p = scrollState.peche;
    const active = p > 0.03 && p < 0.97;
    groupRef.current.visible = active;
    if (!active) return;

    const t = state.clock.elapsedTime;
    const mx = mouseState.x;
    const my = mouseState.y;

    // Tube tilts out of the centre social card
    if (tubeRef.current) {
      const slideIn = THREE.MathUtils.smoothstep(p, 0.08, 0.45);
      const slideOut = THREE.MathUtils.smoothstep(p, 0.72, 0.98);
      const scaleFactor = (isMobile ? 0.72 : 0.96) * (1 - slideOut * 0.35);

      tubeRef.current.position.set(
        (isMobile ? 0.1 : -0.05) + mx * 0.18 + (1 - slideIn) * -0.8,
        0.15 + Math.sin(t * 1.2) * 0.08 + my * 0.12 + slideOut * 1.8,
        1.15
      );
      tubeRef.current.rotation.set(
        0.38 + my * 0.14,
        -0.35 + t * 0.25 + mx * 0.2,
        -0.52 + Math.sin(t * 0.8) * 0.05
      );
      tubeRef.current.scale.setScalar(scaleFactor);
    }

    // Floating peach spheres
    sphereRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const s = spheres[i];
      mesh.position.set(
        s.pos[0] + mx * 0.22 * (s.pos[2] > 0 ? 1.3 : 0.7),
        s.pos[1] + Math.sin(t * s.speed + i) * 0.18 + (p - 0.5) * 1.8,
        s.pos[2]
      );
    });
  });

  return (
    <group ref={groupRef} visible={false}>
      <LipTube
        ref={tubeRef}
        color={SHADES.peche.hex}
        capColor={SHADES.peche.capHex}
      />

      {spheres.map((s, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            sphereRefs.current[idx] = el;
          }}
          position={s.pos}
          castShadow
          receiveShadow
        >
          <sphereGeometry args={[s.radius, 32, 32]} />
          <meshPhysicalMaterial
            color={s.color}
            roughness={0.28}
            metalness={0.02}
            clearcoat={0.75}
            clearcoatRoughness={0.18}
            sheen={0.8}
            sheenRoughness={0.4}
            sheenColor="#FFD8C4"
          />
        </mesh>
      ))}
    </group>
  );
};
