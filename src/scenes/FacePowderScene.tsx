import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { scrollState } from '../state/scrollStore';
import { mouseState } from '../hooks/useMouseParallax';
import { useDevicePerformance } from '../hooks/useDevicePerformance';

/**
 * FACE & POWDER HERO 3D SCENE
 * - Loose powder jar opens & billows instanced powder particles
 * - Brush swirls above the jar
 * - Foundation pump bottles sit across a gradient of skin tones
 */
export const FacePowderScene: React.FC = () => {
  const rootRef = useRef<THREE.Group>(null);
  const jarLidRef = useRef<THREE.Mesh>(null);
  const brushRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.InstancedMesh>(null);
  const { viewport } = useThree();
  const { isMobile } = useDevicePerformance();

  const count = isMobile ? 20 : 42;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        angle: (i * 2.39996) % (Math.PI * 2),
        radius: 0.2 + (i % 5) * 0.16,
        speed: 0.35 + (i % 4) * 0.15,
      })),
    [count]
  );

  useFrame((state) => {
    if (!rootRef.current) return;
    const p = scrollState.facePowder;
    const active = p > 0.02 && p < 0.98;
    rootRef.current.visible = active;
    if (!active) return;

    const t = state.clock.elapsedTime;
    rootRef.current.rotation.y = mouseState.x * 0.12;
    rootRef.current.rotation.x = mouseState.y * 0.06;

    const open = THREE.MathUtils.smoothstep(p, 0.1, 0.45);
    if (jarLidRef.current) {
      jarLidRef.current.position.set(open * 0.6, 0.25 + open * 0.75, -open * 0.2);
      jarLidRef.current.rotation.set(open * 0.4, 0, -open * 0.5);
    }

    if (brushRef.current) {
      const swirl = p * Math.PI * 2.5;
      brushRef.current.position.set(Math.cos(swirl) * 0.35, 0.55, Math.sin(swirl) * 0.35);
      brushRef.current.rotation.set(0.25, swirl, -0.35);
    }

    if (particlesRef.current) {
      const puff = THREE.MathUtils.smoothstep(p, 0.25, 0.85);
      seeds.forEach((s, i) => {
        dummy.position.set(
          Math.cos(s.angle + t * 0.4) * s.radius * (0.6 + puff * 1.4),
          0.1 + puff * (0.4 + (i % 4) * 0.25) + Math.sin(t * s.speed + i) * 0.08,
          Math.sin(s.angle + t * 0.4) * s.radius * (0.6 + puff * 1.4)
        );
        dummy.scale.setScalar(0.032 * Math.sin(puff * Math.PI) + 0.002);
        dummy.updateMatrix();
        particlesRef.current!.setMatrixAt(i, dummy.matrix);
      });
      particlesRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const foundationTones = ['#F1DEC9', '#DEC1A4', '#C29168', '#764830'];

  return (
    <group ref={rootRef} visible={false} scale={isMobile ? 0.72 : 1.0}>
      {/* Loose powder jar */}
      <group position={[-0.6, -0.25, 0.3]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.7, 0.64, 0.56, 36]} />
          <meshStandardMaterial color="#F3EAE0" roughness={0.35} />
        </mesh>
        <mesh ref={jarLidRef} position={[0, 0.25, 0]} castShadow>
          <cylinderGeometry args={[0.72, 0.72, 0.14, 36]} />
          <meshStandardMaterial color="#3B2418" roughness={0.45} />
        </mesh>
        <group ref={brushRef}>
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.04, 0.05, 0.9, 16]} />
            <meshStandardMaterial color="#3B2418" />
          </mesh>
          <mesh position={[0, -0.05, 0]}>
            <coneGeometry args={[0.16, 0.28, 20]} />
            <meshStandardMaterial color="#DFC5B4" roughness={0.85} />
          </mesh>
        </group>
        <instancedMesh ref={particlesRef} args={[undefined, undefined, count]}>
          <sphereGeometry args={[1, 8, 8]} />
          <meshStandardMaterial color="#F7EFE6" transparent opacity={0.7} roughness={1} />
        </instancedMesh>
      </group>

      {/* Foundation bottles on skin-tone gradient */}
      {foundationTones.map((hex, i) => (
        <group key={hex} position={[0.75 + i * 0.58, -0.15, -0.25 - i * 0.15]} scale={0.72}>
          <mesh castShadow>
            <cylinderGeometry args={[0.34, 0.32, 1.2, 28]} />
            <meshPhysicalMaterial color={hex} roughness={0.25} clearcoat={0.6} />
          </mesh>
          <mesh position={[0, 0.68, 0]}>
            <cylinderGeometry args={[0.15, 0.18, 0.2, 20]} />
            <meshStandardMaterial color="#3B2418" />
          </mesh>
        </group>
      ))}
    </group>
  );
};
