import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { scrollState } from '../state/scrollStore';
import { mouseState } from '../hooks/useMouseParallax';
import { useDevicePerformance } from '../hooks/useDevicePerformance';

const PAN_COLORS = [
  '#F2EAE0', // matte cream
  '#D8B77C', // soft gold shimmer
  '#C49692', // dusty mauve
  '#E68A6E', // peach
  '#6D432E', // warm cacao
  '#9E5B48', // terracotta brown
  '#4A2B1B', // espresso
  '#B81332', // raspberry
  '#3B2418', // deep brown
];

/**
 * EYESHADOW PALETTE 3D SCENE
 * - Starts top-down closed, lid swings open in 3D
 * - 9 pans pop up with staggered springy motion
 * - Instanced powder-puff dust particles burst gently
 * - 3D brush swipes across a pan
 */
export const EyeshadowScene: React.FC = () => {
  const rootRef = useRef<THREE.Group>(null);
  const compactRef = useRef<THREE.Group>(null);
  const lidRef = useRef<THREE.Group>(null);
  const panRefs = useRef<(THREE.Mesh | null)[]>([]);
  const brushRef = useRef<THREE.Group>(null);
  const dustRef = useRef<THREE.InstancedMesh>(null);

  const { viewport } = useThree();
  const { isMobile } = useDevicePerformance();
  const dustCount = isMobile ? 18 : 36;
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const dustSeeds = useMemo(
    () =>
      Array.from({ length: dustCount }, (_, i) => ({
        panIndex: i % 9,
        angle: (i * 2.39996) % (Math.PI * 2),
        radius: 0.1 + (i % 5) * 0.08,
        speed: 0.4 + (i % 4) * 0.2,
      })),
    [dustCount]
  );

  useFrame((state) => {
    if (!rootRef.current) return;
    const p = scrollState.eyeshadow;
    const active = p > 0.02 && p < 0.98;
    rootRef.current.visible = active;
    if (!active) return;

    const t = state.clock.elapsedTime;
    const mx = mouseState.x;
    const my = mouseState.y;

    // Compact tilts from top-down closed -> angled open
    if (compactRef.current) {
      const tilt = THREE.MathUtils.smoothstep(p, 0.08, 0.42);
      compactRef.current.position.set(
        mx * 0.14,
        -0.15 + Math.sin(t * 0.9) * 0.04 + my * 0.08,
        0.2
      );
      compactRef.current.rotation.set(
        THREE.MathUtils.lerp(1.45, 0.55, tilt) + my * 0.08,
        -0.25 + mx * 0.18,
        0.1
      );
      compactRef.current.scale.setScalar(isMobile ? 0.72 : 1.02);
    }

    // Hinged lid swings open
    if (lidRef.current) {
      const openP = THREE.MathUtils.smoothstep(p, 0.12, 0.45);
      lidRef.current.rotation.x = THREE.MathUtils.lerp(0, -1.85, openP);
    }

    // 9 pans pop up one by one
    panRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const start = 0.28 + i * 0.032;
      const localP = THREE.MathUtils.clamp((p - start) / 0.16, 0, 1);
      // Springy overshoot
      const spring =
        localP < 1
          ? Math.sin(localP * Math.PI * 1.35) * 0.14 + localP * 0.06
          : 0.06;
      mesh.position.y = 0.06 + spring;
    });

    // Brush swipes across center pan
    if (brushRef.current) {
      const swipeP = THREE.MathUtils.smoothstep(p, 0.52, 0.85);
      brushRef.current.visible = swipeP > 0.01 && swipeP < 0.99;
      brushRef.current.position.set(
        THREE.MathUtils.lerp(-1.1, 1.1, swipeP),
        0.38 - Math.sin(swipeP * Math.PI) * 0.18,
        0.25
      );
      brushRef.current.rotation.set(0.3, 0, -0.55 + swipeP * 0.35);
    }

    // Powder-puff particles
    if (dustRef.current) {
      const burst = THREE.MathUtils.smoothstep(p, 0.35, 0.8);
      dustSeeds.forEach((d, i) => {
        const row = Math.floor(d.panIndex / 3) - 1;
        const col = (d.panIndex % 3) - 1;
        const lift = burst * (0.35 + (i % 3) * 0.22);
        dummy.position.set(
          col * 0.44 + Math.cos(d.angle + t * 0.5) * d.radius * (1 + burst),
          0.12 + lift + Math.sin(t * d.speed + i) * 0.05,
          row * 0.44 + Math.sin(d.angle + t * 0.5) * d.radius * (1 + burst)
        );
        const s = 0.028 * Math.sin(burst * Math.PI);
        dummy.scale.setScalar(Math.max(0.001, s));
        dummy.updateMatrix();
        dustRef.current!.setMatrixAt(i, dummy.matrix);
      });
      dustRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={rootRef} visible={false}>
      <group ref={compactRef}>
        {/* Base compact */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.62, 0.12, 1.62]} />
          <meshStandardMaterial color="#3B2418" roughness={0.42} metalness={0.18} />
        </mesh>

        {/* 9 eyeshadow pans */}
        {PAN_COLORS.map((hex, i) => {
          const row = Math.floor(i / 3) - 1;
          const col = (i % 3) - 1;
          return (
            <mesh
              key={i}
              ref={(el) => {
                panRefs.current[i] = el;
              }}
              position={[col * 0.44, 0.06, row * 0.44]}
              castShadow
            >
              <cylinderGeometry args={[0.16, 0.16, 0.04, 28]} />
              <meshStandardMaterial
                color={hex}
                roughness={i === 1 ? 0.25 : 0.6}
                metalness={i === 1 ? 0.55 : 0.05}
              />
            </mesh>
          );
        })}

        {/* Hinged lid */}
        <group ref={lidRef} position={[0, 0.06, -0.81]}>
          <mesh position={[0, 0.03, 0.81]} castShadow>
            <boxGeometry args={[1.62, 0.08, 1.62]} />
            <meshStandardMaterial color="#3B2418" roughness={0.42} metalness={0.18} />
          </mesh>
          {/* Inner mirror */}
          <mesh position={[0, -0.012, 0.81]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.4, 1.4]} />
            <meshStandardMaterial color="#EAE6E1" metalness={0.95} roughness={0.08} />
          </mesh>
        </group>

        {/* Swiping eyeshadow brush */}
        <group ref={brushRef} visible={false}>
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.025, 0.032, 0.9, 16]} />
            <meshStandardMaterial color="#3B2418" roughness={0.35} />
          </mesh>
          <mesh position={[0, -0.02, 0]}>
            <cylinderGeometry args={[0.035, 0.028, 0.14, 16]} />
            <meshStandardMaterial color="#DEC9A8" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[0, -0.14, 0]}>
            <coneGeometry args={[0.065, 0.18, 16]} />
            <meshStandardMaterial color="#C49692" roughness={0.85} />
          </mesh>
        </group>

        {/* Instanced powder-puff dust */}
        <instancedMesh ref={dustRef} args={[undefined, undefined, dustCount]}>
          <sphereGeometry args={[1, 8, 8]} />
          <meshStandardMaterial color="#E9D6D2" transparent opacity={0.75} roughness={1} />
        </instancedMesh>
      </group>
    </group>
  );
};
