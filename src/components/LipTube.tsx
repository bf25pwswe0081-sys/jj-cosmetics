import React, { forwardRef, Suspense } from 'react';
import * as THREE from 'three';
import { useGLTF } from '@react-three/drei';
import { MODEL_PATHS } from '../config/brand';

export interface LipTubeProps {
  /** Tint colour for the lower barrel / product chamber */
  color: string;
  /** Cap colour (defaults to a deeper tone or same shade) */
  capColor?: string;
  /** Optional scale multiplier */
  scale?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  /** Optional custom .glb path (overrides MODEL_PATHS.lipTube) */
  glbPath?: string | null;
}

function GLBLipTube({ path, scale = 1 }: { path: string; scale?: number }) {
  const { scene } = useGLTF(path);
  return <primitive object={scene.clone()} scale={scale} />;
}

/**
 * Procedural luxury lip-tint tube with glossy clearcoat lacquer,
 * brushed champagne collar, and rounded capsule silhouette.
 * To swap in a real .glb model, set `MODEL_PATHS.lipTube` in `src/config/brand.ts`.
 */
export const LipTube = forwardRef<THREE.Group, LipTubeProps>(function LipTube(
  { color, capColor, scale = 1, position = [0, 0, 0], rotation = [0, 0, 0], glbPath },
  ref
) {
  const resolvedGlb = glbPath ?? MODEL_PATHS.lipTube;

  if (resolvedGlb) {
    return (
      <group ref={ref} position={position} rotation={rotation} scale={scale}>
        <Suspense fallback={null}>
          <GLBLipTube path={resolvedGlb} />
        </Suspense>
      </group>
    );
  }

  const resolvedCap = capColor ?? color;

  return (
    <group ref={ref} position={position} rotation={rotation} scale={scale}>
      {/* Lower pigment chamber — glossy lacquered cylinder */}
      <mesh position={[0, -0.45, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.23, 1.35, 48]} />
        <meshPhysicalMaterial
          color={color}
          roughness={0.14}
          metalness={0.04}
          clearcoat={1}
          clearcoatRoughness={0.06}
          reflectivity={0.9}
          envMapIntensity={1.25}
        />
      </mesh>

      {/* Rounded bottom dome */}
      <mesh position={[0, -1.125, 0]} castShadow receiveShadow>
        <sphereGeometry args={[0.23, 36, 24, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        <meshPhysicalMaterial
          color={color}
          roughness={0.14}
          metalness={0.04}
          clearcoat={1}
          clearcoatRoughness={0.06}
          envMapIntensity={1.25}
        />
      </mesh>

      {/* Inner glass/acrylic rim highlight */}
      <mesh position={[0, 0.23, 0]}>
        <cylinderGeometry args={[0.243, 0.243, 0.03, 48]} />
        <meshStandardMaterial color="#F4F2EE" roughness={0.2} metalness={0.1} />
      </mesh>

      {/* Brushed champagne-gold collar */}
      <mesh position={[0, 0.31, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.235, 0.235, 0.14, 48]} />
        <meshStandardMaterial
          color="#DEC9A8"
          metalness={0.88}
          roughness={0.22}
          envMapIntensity={1.4}
        />
      </mesh>

      {/* Upper cap — sleek satin-gloss finish */}
      <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.225, 0.242, 0.96, 48]} />
        <meshPhysicalMaterial
          color={resolvedCap}
          roughness={0.22}
          metalness={0.06}
          clearcoat={0.75}
          clearcoatRoughness={0.14}
          envMapIntensity={1.15}
        />
      </mesh>

      {/* Rounded top cap dome */}
      <mesh position={[0, 1.33, 0]} castShadow receiveShadow>
        <sphereGeometry args={[0.225, 36, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial
          color={resolvedCap}
          roughness={0.22}
          metalness={0.06}
          clearcoat={0.75}
          clearcoatRoughness={0.14}
          envMapIntensity={1.15}
        />
      </mesh>

      {/* Subtle embossed ring on cap */}
      <mesh position={[0, 1.24, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.227, 0.008, 12, 48]} />
        <meshStandardMaterial color="#DEC9A8" metalness={0.85} roughness={0.25} />
      </mesh>
    </group>
  );
});
