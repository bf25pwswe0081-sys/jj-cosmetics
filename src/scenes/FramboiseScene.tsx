import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { LipTube } from '../components/LipTube';
import { BRAND, SHADES } from '../config/brand';
import { scrollState } from '../state/scrollStore';
import { mouseState } from '../hooks/useMouseParallax';
import { useDevicePerformance } from '../hooks/useDevicePerformance';

function createFramboiseTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = BRAND.framboiseType;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 220px "Inter Tight", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText('FRAMBOISE', canvas.width / 2, canvas.height / 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Procedural glossy raspberry cluster made of drupelet spheres.
 */
const Raspberry: React.FC<{
  position: [number, number, number];
  scale?: number;
  groupRef: (el: THREE.Group | null) => void;
}> = ({ position, scale = 1, groupRef }) => {
  const drupelets = useMemo(() => {
    const pts: [number, number, number][] = [];
    const rings = [
      { y: -0.14, r: 0.08, count: 5 },
      { y: -0.04, r: 0.12, count: 7 },
      { y: 0.07, r: 0.11, count: 6 },
      { y: 0.16, r: 0.06, count: 4 },
    ];
    rings.forEach((ring, ri) => {
      for (let i = 0; i < ring.count; i++) {
        const a = (i / ring.count) * Math.PI * 2 + ri * 0.4;
        pts.push([Math.cos(a) * ring.r, ring.y, Math.sin(a) * ring.r]);
      }
    });
    return pts;
  }, []);

  return (
    <group ref={groupRef} position={position} scale={scale}>
      {drupelets.map((p, i) => (
        <mesh key={i} position={p} castShadow>
          <sphereGeometry args={[0.062, 16, 16]} />
          <meshPhysicalMaterial
            color="#A90F2E"
            roughness={0.14}
            metalness={0.04}
            clearcoat={1}
            clearcoatRoughness={0.06}
            sheen={0.5}
            sheenColor="#FF7A95"
          />
        </mesh>
      ))}
    </group>
  );
};

export const FramboiseScene: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const textRef = useRef<THREE.Mesh>(null);
  const tubeRef = useRef<THREE.Group>(null);
  const berryRefs = useRef<(THREE.Group | null)[]>([]);
  const { viewport } = useThree();
  const { isMobile } = useDevicePerformance();

  const textTex = useMemo(() => createFramboiseTexture(), []);

  useEffect(() => {
    document.fonts?.ready.then(() => {
      const fresh = createFramboiseTexture();
      textTex.image = fresh.image;
      textTex.needsUpdate = true;
    });
  }, [textTex]);

  const berries = useMemo(() => {
    const count = isMobile ? 5 : 9;
    return Array.from({ length: count }, (_, i) => ({
      angleOffset: (i / count) * Math.PI * 2,
      radiusX: (isMobile ? 1.4 : 2.8) + (i % 3) * 0.55,
      radiusY: 1.05 + (i % 2) * 0.55,
      z: i % 2 === 0 ? 0.75 : -0.65,
      scale: 0.75 + (i % 3) * 0.25,
      speed: 0.35 + (i % 4) * 0.12,
    }));
  }, [isMobile]);

  useFrame((state) => {
    if (!groupRef.current) return;
    const p = scrollState.framboise;
    const active = p > 0.03 && p < 0.97;
    groupRef.current.visible = active;
    if (!active) return;

    const t = state.clock.elapsedTime;
    const mx = mouseState.x;
    const my = mouseState.y;

    if (textRef.current) {
      const s = isMobile ? 0.42 : 0.72;
      textRef.current.scale.set(s, s, 1);
      textRef.current.position.set(mx * 0.06, my * 0.05, 0);
      const mat = textRef.current.material as THREE.MeshBasicMaterial;
      const bell = Math.sin(THREE.MathUtils.clamp(p, 0, 1) * Math.PI);
      mat.opacity = THREE.MathUtils.clamp(bell * 1.8, 0, 1);
    }

    // Red tube slides across the headline, weaving behind left letters & in front of right letters
    if (tubeRef.current) {
      const xPos = THREE.MathUtils.lerp(-2.2, 2.2, p) * (isMobile ? 0.62 : 1);
      const zWeave = Math.sin(p * Math.PI * 1.4 - 0.5) * 0.75;
      tubeRef.current.position.set(
        xPos + mx * 0.12,
        Math.sin(t * 1.1) * 0.1 + my * 0.08,
        zWeave
      );
      tubeRef.current.rotation.set(
        0.25 + my * 0.12,
        t * 0.4 + p * 2.2,
        -Math.PI / 3 + Math.sin(p * Math.PI) * 0.25
      );
      tubeRef.current.scale.setScalar(isMobile ? 0.62 : 0.82);
    }

    // Orbiting glossy raspberries
    berryRefs.current.forEach((berry, i) => {
      if (!berry) return;
      const b = berries[i];
      const a = b.angleOffset + t * b.speed + p * 1.4;
      berry.position.set(
        Math.cos(a) * b.radiusX + mx * 0.2,
        Math.sin(a * 1.2) * b.radiusY + Math.sin(t + i) * 0.12 + my * 0.15,
        b.z
      );
      berry.rotation.set(t * 0.5 + i, t * 0.7, i);
    });
  });

  return (
    <group ref={groupRef} visible={false}>
      {/* Giant "FRAMBOISE" plane at z = 0 */}
      <mesh ref={textRef} position={[0, 0, 0]}>
        <planeGeometry args={[10.5, 2.62]} />
        <meshBasicMaterial
          map={textTex}
          transparent
          alphaTest={0.05}
          depthWrite={true}
          toneMapped={false}
        />
      </mesh>

      {/* Red LipTube weaving through the letters */}
      <LipTube
        ref={tubeRef}
        color={SHADES.framboise.hex}
        capColor={SHADES.framboise.capHex}
      />

      {/* Glossy 3D raspberries */}
      {berries.map((b, i) => (
        <Raspberry
          key={i}
          position={[0, 0, b.z]}
          scale={b.scale}
          groupRef={(el) => {
            berryRefs.current[i] = el;
          }}
        />
      ))}
    </group>
  );
};
