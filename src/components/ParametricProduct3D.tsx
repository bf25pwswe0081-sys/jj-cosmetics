import React, { forwardRef, Suspense } from 'react';
import * as THREE from 'three';
import { useGLTF } from '@react-three/drei';
import { MaterialPreset, ProductItem } from '../config/products';
import { LipTube } from './LipTube';

interface ParametricProduct3DProps {
  product: ProductItem;
  shadeHex?: string;
  scale?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  simplified?: boolean;
}

function GLBOverride({ path }: { path: string }) {
  const { scene } = useGLTF(path);
  return <primitive object={scene.clone()} />;
}

function MaterialFromPreset({
  color,
  preset,
  simplified,
}: {
  color: string;
  preset: MaterialPreset;
  simplified?: boolean;
}) {
  if (preset === 'glass' && !simplified) {
    return (
      <meshPhysicalMaterial
        color={color}
        roughness={0.22}
        transmission={0.62}
        thickness={0.65}
        ior={1.48}
        clearcoat={0.9}
      />
    );
  }
  if (preset === 'metal') {
    return <meshStandardMaterial color={color} metalness={0.78} roughness={0.24} />;
  }
  if (preset === 'glossy') {
    return (
      <meshPhysicalMaterial
        color={color}
        roughness={0.14}
        clearcoat={1}
        clearcoatRoughness={0.08}
      />
    );
  }
  return <meshStandardMaterial color={color} roughness={0.58} metalness={0.08} />;
}

/**
 * Reusable Parametric Product Factory:
 * Generates 3D models from `product.modelConfig` across all categories
 * (tubes, bottles, jars, compacts, pencils, wands, sprays, tools, gift boxes).
 */
export const ParametricProduct3D = forwardRef<THREE.Group, ParametricProduct3DProps>(
  function ParametricProduct3D(
    { product, shadeHex, scale = 1, position = [0, 0, 0], rotation = [0, 0, 0], simplified = false },
    ref
  ) {
    const color = shadeHex ?? product.shades[0]?.hex ?? product.modelConfig.bodyColor;
    const { shape, capColor, materialPreset, panColors } = product.modelConfig;

    if (product.glbPath) {
      return (
        <group ref={ref} position={position} rotation={rotation} scale={scale}>
          <Suspense fallback={null}>
            <GLBOverride path={product.glbPath} />
          </Suspense>
        </group>
      );
    }

    switch (shape) {
      case 'lip-tint':
        return (
          <LipTube
            ref={ref}
            color={color}
            capColor={capColor}
            scale={scale}
            position={position}
            rotation={rotation}
          />
        );

      case 'lipstick':
        return (
          <group ref={ref} position={position} rotation={rotation} scale={scale}>
            <mesh position={[0, -0.45, 0]} castShadow>
              <cylinderGeometry args={[0.25, 0.25, 1.05, 36]} />
              <meshStandardMaterial color="#4B2F22" metalness={0.55} roughness={0.42} />
            </mesh>
            <mesh position={[0, 0.14, 0]}>
              <cylinderGeometry args={[0.22, 0.22, 0.16, 36]} />
              <meshStandardMaterial color="#DEC9A8" metalness={0.85} roughness={0.22} />
            </mesh>
            <mesh position={[0, 0.48, 0]} castShadow>
              <cylinderGeometry args={[0.16, 0.18, 0.54, 32]} />
              <meshPhysicalMaterial color={color} roughness={0.28} clearcoat={0.4} />
            </mesh>
            <mesh position={[0, 0.75, 0]} rotation={[0.45, 0, 0]} scale={[1, 0.65, 1]}>
              <sphereGeometry args={[0.16, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshPhysicalMaterial color={color} roughness={0.28} clearcoat={0.4} />
            </mesh>
          </group>
        );

      case 'wand-tube':
        return (
          <group ref={ref} position={position} rotation={rotation} scale={scale}>
            <mesh position={[0, -0.35, 0]} castShadow>
              <cylinderGeometry args={[0.18, 0.17, 1.05, 36]} />
              <MaterialFromPreset color={color} preset={materialPreset} simplified={simplified} />
            </mesh>
            <mesh position={[0, 0.45, 0]} castShadow>
              <cylinderGeometry args={[0.19, 0.19, 0.55, 36]} />
              <meshStandardMaterial color={capColor} roughness={0.35} metalness={0.25} />
            </mesh>
          </group>
        );

      case 'pencil':
        return (
          <group ref={ref} position={position} rotation={[0.15, rotation[1], -0.35]} scale={scale}>
            <mesh position={[0, -0.1, 0]} castShadow>
              <cylinderGeometry args={[0.075, 0.075, 1.65, 24]} />
              <meshStandardMaterial color={color} roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.84, 0]}>
              <coneGeometry args={[0.075, 0.24, 24]} />
              <meshStandardMaterial color="#DFC9B2" roughness={0.75} />
            </mesh>
            <mesh position={[0, 0.96, 0]}>
              <coneGeometry args={[0.025, 0.08, 16]} />
              <meshStandardMaterial color={color} roughness={0.35} />
            </mesh>
            <mesh position={[0, -0.96, 0]}>
              <cylinderGeometry args={[0.077, 0.077, 0.12, 24]} />
              <meshStandardMaterial color={capColor} metalness={0.8} roughness={0.25} />
            </mesh>
          </group>
        );

      case 'balm-tin':
        return (
          <group ref={ref} position={position} rotation={rotation} scale={scale}>
            <mesh position={[0, -0.1, 0]} castShadow>
              <cylinderGeometry args={[0.72, 0.7, 0.34, 40]} />
              <meshStandardMaterial color="#DEC9A8" metalness={0.78} roughness={0.28} />
            </mesh>
            <mesh position={[0, 0.06, 0]}>
              <cylinderGeometry args={[0.66, 0.66, 0.04, 40]} />
              <meshPhysicalMaterial color={color} roughness={0.08} clearcoat={1} />
            </mesh>
            <mesh position={[0.45, 0.48, -0.1]} rotation={[0.35, 0.2, -0.45]} castShadow>
              <cylinderGeometry args={[0.73, 0.73, 0.12, 40]} />
              <meshStandardMaterial color={capColor} metalness={0.35} roughness={0.5} />
            </mesh>
          </group>
        );

      case 'balm-stick':
        return (
          <group ref={ref} position={position} rotation={rotation} scale={scale}>
            <mesh position={[0, -0.35, 0]} castShadow>
              <cylinderGeometry args={[0.15, 0.15, 1.35, 32]} />
              <meshStandardMaterial color={product.modelConfig.bodyColor} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.45, 0]} castShadow>
              <cylinderGeometry args={[0.12, 0.13, 0.32, 28]} />
              <meshPhysicalMaterial color={color} roughness={0.1} clearcoat={1} />
            </mesh>
            <mesh position={[0, 0.61, 0]}>
              <sphereGeometry args={[0.12, 20, 14]} />
              <meshPhysicalMaterial color={color} roughness={0.1} clearcoat={1} />
            </mesh>
          </group>
        );

      case 'jar':
        return (
          <group ref={ref} position={position} rotation={rotation} scale={scale}>
            <mesh position={[0, -0.15, 0]} castShadow>
              <cylinderGeometry args={[0.68, 0.62, 0.62, 40]} />
              <MaterialFromPreset color="#F4F2EE" preset={materialPreset} simplified={simplified} />
            </mesh>
            <mesh position={[0, 0.18, 0]}>
              <cylinderGeometry args={[0.6, 0.6, 0.05, 36]} />
              <meshStandardMaterial color={color} roughness={0.35} />
            </mesh>
            <mesh position={[0.35, 0.48, -0.15]} rotation={[0.25, 0, -0.35]} castShadow>
              <cylinderGeometry args={[0.7, 0.7, 0.16, 40]} />
              <meshStandardMaterial color={capColor} roughness={0.5} />
            </mesh>
          </group>
        );

      case 'compact':
        return (
          <group ref={ref} position={position} rotation={[0.45, rotation[1], rotation[2]]} scale={scale}>
            <mesh castShadow>
              <cylinderGeometry args={[0.68, 0.68, 0.14, 40]} />
              <meshStandardMaterial color={capColor} roughness={0.45} metalness={0.2} />
            </mesh>
            <mesh position={[0, 0.075, 0]}>
              <cylinderGeometry args={[0.56, 0.56, 0.03, 36]} />
              <meshStandardMaterial color={color} roughness={0.45} />
            </mesh>
            <group position={[0, 0.07, -0.68]} rotation={[-1.65, 0, 0]}>
              <mesh position={[0, 0, 0.68]} castShadow>
                <cylinderGeometry args={[0.68, 0.68, 0.08, 40]} />
                <meshStandardMaterial color={capColor} roughness={0.45} />
              </mesh>
            </group>
          </group>
        );

      case 'palette': {
        const colors = panColors ?? [
          '#F2EAE0', '#D8B77C', '#C49692',
          '#B87A62', color, '#8E4A3B',
          '#6D432E', '#B81332', '#3B2418',
        ];
        return (
          <group ref={ref} position={position} rotation={[0.45, rotation[1], rotation[2]]} scale={scale}>
            <mesh castShadow>
              <boxGeometry args={[1.5, 0.12, 1.5]} />
              <meshStandardMaterial color="#3B2418" roughness={0.45} metalness={0.15} />
            </mesh>
            {colors.slice(0, 9).map((hex, i) => {
              const row = Math.floor(i / 3) - 1;
              const col = (i % 3) - 1;
              return (
                <mesh key={i} position={[col * 0.42, 0.07, row * 0.42]}>
                  <cylinderGeometry args={[0.15, 0.15, 0.04, 24]} />
                  <meshStandardMaterial color={hex} roughness={0.55} metalness={i === 1 ? 0.4 : 0.05} />
                </mesh>
              );
            })}
            <group position={[0, 0.06, -0.75]} rotation={[-1.75, 0, 0]}>
              <mesh position={[0, 0, 0.75]} castShadow>
                <boxGeometry args={[1.5, 0.08, 1.5]} />
                <meshStandardMaterial color="#3B2418" roughness={0.45} />
              </mesh>
            </group>
          </group>
        );
      }

      case 'serum':
        return (
          <group ref={ref} position={position} rotation={rotation} scale={scale}>
            <mesh position={[0, -0.25, 0]} castShadow>
              <cylinderGeometry args={[0.42, 0.42, 1.15, 36]} />
              <MaterialFromPreset color={color} preset={materialPreset} simplified={simplified} />
            </mesh>
            <mesh position={[0, 0.42, 0]}>
              <cylinderGeometry args={[0.19, 0.22, 0.22, 28]} />
              <meshStandardMaterial color="#DEC9A8" metalness={0.8} roughness={0.22} />
            </mesh>
            <mesh position={[0, 0.68, 0]}>
              <capsuleGeometry args={[0.12, 0.22, 12, 20]} />
              <meshStandardMaterial color="#F4F2EE" roughness={0.65} />
            </mesh>
          </group>
        );

      case 'pump-bottle':
        return (
          <group ref={ref} position={position} rotation={rotation} scale={scale}>
            <mesh position={[0, -0.2, 0]} castShadow>
              <cylinderGeometry args={[0.38, 0.36, 1.35, 36]} />
              <MaterialFromPreset color={color} preset={materialPreset} simplified={simplified} />
            </mesh>
            <mesh position={[0, 0.56, 0]}>
              <cylinderGeometry args={[0.16, 0.2, 0.22, 28]} />
              <meshStandardMaterial color={capColor} roughness={0.35} />
            </mesh>
            <mesh position={[0.12, 0.72, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.04, 0.04, 0.32, 16]} />
              <meshStandardMaterial color={capColor} roughness={0.35} />
            </mesh>
          </group>
        );

      case 'polish-bottle':
        return (
          <group ref={ref} position={position} rotation={rotation} scale={scale}>
            <mesh position={[0, -0.35, 0]} castShadow>
              <boxGeometry args={[0.62, 0.82, 0.46]} />
              <MaterialFromPreset color={color} preset="glossy" simplified={simplified} />
            </mesh>
            <mesh position={[0, 0.35, 0]} castShadow>
              <cylinderGeometry args={[0.16, 0.18, 0.62, 28]} />
              <meshStandardMaterial color={capColor} roughness={0.35} />
            </mesh>
          </group>
        );

      case 'spray-bottle':
        return (
          <group ref={ref} position={position} rotation={rotation} scale={scale}>
            <mesh position={[0, -0.15, 0]} castShadow>
              <cylinderGeometry args={[0.3, 0.3, 1.55, 36]} />
              <MaterialFromPreset color={color} preset={materialPreset} simplified={simplified} />
            </mesh>
            <mesh position={[0, 0.75, 0]}>
              <cylinderGeometry args={[0.14, 0.16, 0.26, 28]} />
              <meshStandardMaterial color={capColor} metalness={0.65} roughness={0.25} />
            </mesh>
          </group>
        );

      case 'spf':
        return (
          <group ref={ref} position={position} rotation={rotation} scale={scale}>
            <mesh position={[0, 0.08, 0]} scale={[1, 1, 0.65]} castShadow>
              <cylinderGeometry args={[0.36, 0.22, 1.35, 32]} />
              <meshPhysicalMaterial color={color} roughness={0.38} clearcoat={0.4} />
            </mesh>
            <mesh position={[0, -0.72, 0]}>
              <cylinderGeometry args={[0.2, 0.22, 0.28, 28]} />
              <meshStandardMaterial color={capColor} roughness={0.45} />
            </mesh>
          </group>
        );

      case 'brush-set':
        return (
          <group ref={ref} position={position} rotation={rotation} scale={scale}>
            {[-0.36, -0.18, 0, 0.18, 0.36].map((x, i) => (
              <group key={i} position={[x, 0, 0]} rotation={[0, 0, -x * 0.35]}>
                <mesh position={[0, -0.3, 0]} castShadow>
                  <cylinderGeometry args={[0.04, 0.05, 0.95, 16]} />
                  <meshStandardMaterial color={color} roughness={0.4} />
                </mesh>
                <mesh position={[0, 0.24, 0]}>
                  <cylinderGeometry args={[0.045, 0.042, 0.16, 16]} />
                  <meshStandardMaterial color={capColor} metalness={0.85} roughness={0.2} />
                </mesh>
                <mesh position={[0, 0.44, 0]}>
                  <coneGeometry args={[0.09, 0.26, 16]} />
                  <meshStandardMaterial color="#DFC5B4" roughness={0.85} />
                </mesh>
              </group>
            ))}
          </group>
        );

      case 'sponge':
        return (
          <group ref={ref} position={position} rotation={rotation} scale={scale}>
            <mesh position={[0, -0.15, 0]} castShadow>
              <sphereGeometry args={[0.48, 32, 24]} />
              <meshStandardMaterial color={color} roughness={0.92} />
            </mesh>
            <mesh position={[0, 0.28, 0]} castShadow>
              <coneGeometry args={[0.42, 0.65, 32]} />
              <meshStandardMaterial color={color} roughness={0.92} />
            </mesh>
          </group>
        );

      case 'curler':
        return (
          <group ref={ref} position={position} rotation={rotation} scale={scale}>
            <mesh position={[0, 0.4, 0]} rotation={[0, 0, Math.PI / 2]}>
              <torusGeometry args={[0.35, 0.035, 12, 28, Math.PI]} />
              <meshStandardMaterial color={color} metalness={0.85} roughness={0.22} />
            </mesh>
            <mesh position={[-0.22, -0.25, 0]} rotation={[0, 0, 0.12]}>
              <cylinderGeometry args={[0.03, 0.03, 1.0, 16]} />
              <meshStandardMaterial color={color} metalness={0.85} roughness={0.22} />
            </mesh>
            <mesh position={[0.22, -0.25, 0]} rotation={[0, 0, -0.12]}>
              <cylinderGeometry args={[0.03, 0.03, 1.0, 16]} />
              <meshStandardMaterial color={color} metalness={0.85} roughness={0.22} />
            </mesh>
          </group>
        );

      case 'gift-box':
      default:
        return (
          <group ref={ref} position={position} rotation={[0.25, rotation[1], rotation[2]]} scale={scale}>
            <mesh position={[0, -0.15, 0]} castShadow>
              <boxGeometry args={[1.35, 0.75, 1.05]} />
              <meshStandardMaterial color={color} roughness={0.65} />
            </mesh>
            <mesh position={[0, 0.35, -0.15]} rotation={[-0.25, 0, 0]} castShadow>
              <boxGeometry args={[1.42, 0.16, 1.12]} />
              <meshStandardMaterial color={capColor} roughness={0.55} />
            </mesh>
          </group>
        );
    }
  }
);
