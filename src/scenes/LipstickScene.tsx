import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { scrollState } from '../state/scrollStore';
import { mouseState } from '../hooks/useMouseParallax';
import { SHADES } from '../config/brand';
import { computeSineWavePositions } from '../utils/waveLayout';

const BulletTube: React.FC<{
  color: string;
  capRef?: React.RefObject<THREE.Mesh>;
  bulletRef?: React.RefObject<THREE.Group>;
  groupRef?: React.RefObject<THREE.Group>;
  position?: [number, number, number];
  scale?: number;
}> = ({ color, capRef, bulletRef, groupRef, position = [0, 0, 0], scale = 1 }) => (
  <group ref={groupRef} position={position} scale={scale}>
    {/* Matte metallic-brown lower barrel */}
    <mesh position={[0, -0.5, 0]} castShadow>
      <cylinderGeometry args={[0.25, 0.25, 1.05, 40]} />
      <meshStandardMaterial color="#4B2F22" metalness={0.55} roughness={0.42} />
    </mesh>
    {/* Champagne twist collar */}
    <mesh position={[0, 0.08, 0]}>
      <cylinderGeometry args={[0.22, 0.22, 0.16, 40]} />
      <meshStandardMaterial color="#DEC9A8" metalness={0.85} roughness={0.22} />
    </mesh>
    {/* Twist-up bullet */}
    <group ref={bulletRef} position={[0, 0.16, 0]}>
      <mesh position={[0, 0.26, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.18, 0.54, 36]} />
        <meshPhysicalMaterial
          color={color}
          roughness={0.28}
          clearcoat={0.45}
          clearcoatRoughness={0.2}
        />
      </mesh>
      <mesh position={[0, 0.53, 0]} rotation={[0.45, 0, 0]} scale={[1, 0.65, 1]}>
        <sphereGeometry args={[0.16, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial color={color} roughness={0.28} clearcoat={0.45} />
      </mesh>
    </group>
    {/* Lift-off matte metallic-brown cap */}
    <mesh ref={capRef} position={[0, 0.58, 0]} castShadow>
      <cylinderGeometry args={[0.255, 0.255, 1.12, 40]} />
      <meshStandardMaterial color="#3B2418" metalness={0.5} roughness={0.44} />
    </mesh>
  </group>
);

/**
 * LIPSTICK 3D SCENE
 * - Upright tube: cap lifts off, bullet twists up
 * - Three shades (Cacao, Pêche, Framboise) rotate in a ring around the camera
 */
export const LipstickScene: React.FC = () => {
  const rootRef = useRef<THREE.Group>(null);
  const heroTubeRef = useRef<THREE.Group>(null);
  const heroCapRef = useRef<THREE.Mesh>(null);
  const heroBulletRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Group>(null);
  const shadeRefs = useRef<(THREE.Group | null)[]>([]);

  const { viewport } = useThree();
  const isMobile = viewport.width < 5.5;

  useFrame((state) => {
    if (!rootRef.current) return;
    const p = scrollState.lipstick;
    const active = p > 0.02 && p < 0.98;
    rootRef.current.visible = active;
    if (!active) return;

    const t = state.clock.elapsedTime;
    const mx = mouseState.x;
    const my = mouseState.y;

    // Phase 1 (0..0.45): cap lifts off, bullet twists up
    const capLift = THREE.MathUtils.smoothstep(p, 0.1, 0.35);
    const bulletTwist = THREE.MathUtils.smoothstep(p, 0.22, 0.48);

    if (heroCapRef.current) {
      heroCapRef.current.position.y = 0.58 + capLift * 2.6;
      heroCapRef.current.rotation.z = capLift * 0.25;
      heroCapRef.current.visible = capLift < 0.96;
    }

    if (heroBulletRef.current) {
      heroBulletRef.current.position.y = 0.0 + bulletTwist * 0.34;
      heroBulletRef.current.rotation.y = bulletTwist * Math.PI * 2;
    }

    if (heroTubeRef.current) {
      const ringMix = THREE.MathUtils.smoothstep(p, 0.42, 0.5);
      heroTubeRef.current.position.set(
        mx * 0.12,
        -0.1 + Math.sin(t * 1.1) * 0.05 + my * 0.08,
        THREE.MathUtils.lerp(0.6, -0.4, ringMix)
      );
      heroTubeRef.current.rotation.y = t * 0.35 + mx * 0.25;
      heroTubeRef.current.scale.setScalar((isMobile ? 0.58 : 0.78) * (1 - ringMix));
      heroTubeRef.current.visible = ringMix < 0.98;
    }

    // Phase 2 (0.52..1): 3 shades float along a smooth, collision-free sine wave
    if (ringRef.current) {
      const ringIn = THREE.MathUtils.smoothstep(p, 0.52, 0.68);
      ringRef.current.visible = ringIn > 0.02;
      ringRef.current.scale.setScalar(ringIn * (isMobile ? 0.54 : 0.72));
      ringRef.current.rotation.set(0.08 + my * 0.06, mx * 0.12, 0);

      const wave = computeSineWavePositions({
        count: 3,
        progress: (p - 0.52) * Math.PI * 2.4 + t * 0.5,
        centerX: 0,
        baseY: 0,
        baseZ: 0,
        amplitude: isMobile ? 0.25 : 0.45,
        phase: 1.4,
        spacingX: isMobile ? 1.15 : 1.75,
        spacingY: isMobile ? 0.16 : 0.25,
        minGapX: isMobile ? 1.0 : 1.45,
        minGapY: 0.85,
      });

      shadeRefs.current.forEach((el, i) => {
        if (!el || !wave[i]) return;
        el.position.set(wave[i].x, wave[i].y, wave[i].z);
        el.rotation.set(0.12, t * 0.35 + i * 0.9, 0.06);
      });
    }
  });

  return (
    <group ref={rootRef} visible={false}>
      <BulletTube
        groupRef={heroTubeRef}
        capRef={heroCapRef}
        bulletRef={heroBulletRef}
        color={SHADES.cacao.hex}
      />

      <group ref={ringRef} visible={false}>
        {[SHADES.cacao.hex, SHADES.peche.hex, SHADES.framboise.hex].map((hex, i) => (
          <group
            key={hex}
            ref={(el) => {
              shadeRefs.current[i] = el;
            }}
          >
              {/* Uncapped bullet */}
              <mesh position={[0, -0.45, 0]} castShadow>
                <cylinderGeometry args={[0.24, 0.24, 1.0, 32]} />
                <meshStandardMaterial color="#4B2F22" metalness={0.55} roughness={0.42} />
              </mesh>
              <mesh position={[0, 0.1, 0]}>
                <cylinderGeometry args={[0.21, 0.21, 0.14, 32]} />
                <meshStandardMaterial color="#DEC9A8" metalness={0.85} roughness={0.22} />
              </mesh>
              <mesh position={[0, 0.44, 0]} castShadow>
                <cylinderGeometry args={[0.15, 0.17, 0.54, 32]} />
                <meshPhysicalMaterial color={hex} roughness={0.28} clearcoat={0.45} />
              </mesh>
            </group>
        ))}
      </group>
    </group>
  );
};
