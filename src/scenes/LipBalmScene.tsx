import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { scrollState } from '../state/scrollStore';
import { mouseState } from '../hooks/useMouseParallax';
import { useDevicePerformance } from '../hooks/useDevicePerformance';

/**
 * LIP BALM 3D SCENE
 * - Round tin & slim stick float in soft honey-coloured light
 * - Tin lid unscrews & lifts; glossy balm catches a moving highlight
 * - Instanced honey droplets & glossy blobs drift in parallax
 */
export const LipBalmScene: React.FC = () => {
  const rootRef = useRef<THREE.Group>(null);
  const tinGroupRef = useRef<THREE.Group>(null);
  const tinLidRef = useRef<THREE.Mesh>(null);
  const stickRef = useRef<THREE.Group>(null);
  const dropletsRef = useRef<THREE.InstancedMesh>(null);

  const { viewport } = useThree();
  const { isMobile } = useDevicePerformance();
  const dropletCount = isMobile ? 10 : 20;

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const dropletData = useMemo(
    () =>
      Array.from({ length: dropletCount }, (_, i) => ({
        x: ((i % 5) - 2) * (isMobile ? 0.75 : 1.35) + Math.sin(i) * 0.3,
        y: ((i % 4) - 1.5) * 0.9,
        z: -1.2 + (i % 4) * 0.75,
        scale: 0.08 + (i % 4) * 0.045,
        speed: 0.5 + (i % 3) * 0.25,
      })),
    [dropletCount, isMobile]
  );

  useEffect(() => {
    if (!dropletsRef.current) return;
    dropletsRef.current.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  }, []);

  useFrame((state) => {
    if (!rootRef.current) return;
    const p = scrollState.lipBalm;
    const active = p > 0.02 && p < 0.98;
    rootRef.current.visible = active;
    if (!active) return;

    const t = state.clock.elapsedTime;
    const mx = mouseState.x;
    const my = mouseState.y;

    // Tin unscrews & lifts lid
    const unscrew = THREE.MathUtils.smoothstep(p, 0.15, 0.6);
    if (tinGroupRef.current) {
      tinGroupRef.current.position.set(
        (isMobile ? -0.3 : -0.65) + mx * 0.15,
        -0.15 + Math.sin(t * 1.0) * 0.06 + my * 0.08,
        0.4
      );
      tinGroupRef.current.rotation.set(0.45 + my * 0.12, t * 0.25 + mx * 0.2, 0.08);
      tinGroupRef.current.scale.setScalar(isMobile ? 0.75 : 1.05);
    }

    if (tinLidRef.current) {
      tinLidRef.current.position.set(unscrew * 0.55, 0.14 + unscrew * 0.75, -unscrew * 0.15);
      tinLidRef.current.rotation.set(unscrew * 0.45, unscrew * Math.PI * 2, -unscrew * 0.4);
    }

    // Slim stick floats beside the tin
    if (stickRef.current) {
      stickRef.current.position.set(
        (isMobile ? 0.65 : 1.25) + mx * 0.18,
        0.2 + Math.cos(t * 1.15) * 0.08 + my * 0.1,
        0.65
      );
      stickRef.current.rotation.set(0.2 + my * 0.1, -t * 0.3 + mx * 0.22, -0.32);
      stickRef.current.scale.setScalar(isMobile ? 0.8 : 1.05);
    }

    // Instanced honey droplets drifting in parallax
    if (dropletsRef.current) {
      dropletData.forEach((d, i) => {
        dummy.position.set(
          d.x + mx * 0.2 * (d.z > 0 ? 1.3 : 0.7),
          d.y + Math.sin(t * d.speed + i) * 0.18 + (p - 0.5) * 1.4,
          d.z
        );
        dummy.scale.set(d.scale, d.scale * 1.25, d.scale);
        dummy.rotation.set(t * 0.3 + i, t * 0.2, 0);
        dummy.updateMatrix();
        dropletsRef.current!.setMatrixAt(i, dummy.matrix);
      });
      dropletsRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={rootRef} visible={false}>
      {/* Pool of soft honey-coloured light */}
      <pointLight position={[0, 1.5, 2]} intensity={2.4} color="#FFD88A" distance={8} />

      {/* Round tin */}
      <group ref={tinGroupRef}>
        <mesh position={[0, -0.1, 0]} castShadow>
          <cylinderGeometry args={[0.72, 0.7, 0.32, 48]} />
          <meshStandardMaterial color="#DEC9A8" metalness={0.82} roughness={0.24} />
        </mesh>
        {/* Glossy honey balm surface */}
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.66, 0.66, 0.04, 48]} />
          <meshPhysicalMaterial
            color="#E8B85C"
            roughness={0.05}
            clearcoat={1}
            clearcoatRoughness={0.03}
            reflectivity={1}
          />
        </mesh>
        {/* Unscrewing lid */}
        <mesh ref={tinLidRef} position={[0, 0.14, 0]} castShadow>
          <cylinderGeometry args={[0.73, 0.73, 0.12, 48]} />
          <meshStandardMaterial color="#3B2418" metalness={0.4} roughness={0.45} />
        </mesh>
      </group>

      {/* Slim balm stick */}
      <group ref={stickRef}>
        <mesh position={[0, -0.35, 0]} castShadow>
          <cylinderGeometry args={[0.15, 0.15, 1.35, 36]} />
          <meshStandardMaterial color="#F4F2EE" roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.45, 0]} castShadow>
          <cylinderGeometry args={[0.12, 0.13, 0.32, 32]} />
          <meshPhysicalMaterial color="#E8B85C" roughness={0.08} clearcoat={1} />
        </mesh>
        <mesh position={[0, 0.61, 0]}>
          <sphereGeometry args={[0.12, 24, 16]} />
          <meshPhysicalMaterial color="#E8B85C" roughness={0.08} clearcoat={1} />
        </mesh>
      </group>

      {/* Instanced honey droplets */}
      <instancedMesh ref={dropletsRef} args={[undefined, undefined, dropletCount]}>
        <sphereGeometry args={[1, 20, 20]} />
        <meshPhysicalMaterial
          color="#E8B85C"
          roughness={0.06}
          clearcoat={1}
          clearcoatRoughness={0.04}
        />
      </instancedMesh>
    </group>
  );
};
