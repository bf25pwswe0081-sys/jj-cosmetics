import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { scrollState } from '../state/scrollStore';
import { mouseState } from '../hooks/useMouseParallax';
import { useDevicePerformance } from '../hooks/useDevicePerformance';

function createCreamSwirlTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#F5F0E6';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#E5DDD0';
    ctx.lineWidth = 10;
    for (let r = 18; r < 115; r += 22) {
      ctx.beginPath();
      ctx.arc(128, 128, r, 0, Math.PI * 1.65);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * SKINCARE 3D SCENE
 * - Clinical-luxe frosted glass serum bottle in shallow gel plane with caustic ripples
 * - Dropper lifts & a single drop falls in slow motion
 * - Moisturiser jar opens to show creamy swirl texture + SPF 50 tube
 */
export const SkincareScene: React.FC = () => {
  const rootRef = useRef<THREE.Group>(null);
  const dropperRef = useRef<THREE.Group>(null);
  const dropRef = useRef<THREE.Mesh>(null);
  const jarLidRef = useRef<THREE.Mesh>(null);
  const ripple1Ref = useRef<THREE.Mesh>(null);
  const ripple2Ref = useRef<THREE.Mesh>(null);

  const { viewport } = useThree();
  const { isMobile } = useDevicePerformance();
  const creamTex = useMemo(() => createCreamSwirlTexture(), []);

  useFrame((state) => {
    if (!rootRef.current) return;
    const p = scrollState.skincare;
    const active = p > 0.02 && p < 0.98;
    rootRef.current.visible = active;
    if (!active) return;

    const t = state.clock.elapsedTime;
    const mx = mouseState.x;
    const my = mouseState.y;

    rootRef.current.rotation.y = mx * 0.1;
    rootRef.current.rotation.x = my * 0.06;

    // Dropper lifts
    const lift = THREE.MathUtils.smoothstep(p, 0.1, 0.45);
    if (dropperRef.current) {
      dropperRef.current.position.y = 0.42 + lift * 0.85;
    }

    // Single slow-motion drop falls
    if (dropRef.current) {
      const fall = ((p * 2.2 + t * 0.25) % 1);
      dropRef.current.position.y = THREE.MathUtils.lerp(0.85, -0.75, fall);
      dropRef.current.scale.set(0.055, 0.075, 0.055);
      dropRef.current.visible = lift > 0.25;
    }

    // Moisturiser jar opens
    if (jarLidRef.current) {
      const open = THREE.MathUtils.smoothstep(p, 0.2, 0.6);
      jarLidRef.current.position.set(open * 0.45, 0.26 + open * 0.55, -open * 0.2);
      jarLidRef.current.rotation.set(open * 0.35, 0, -open * 0.45);
    }

    // Caustic ripples on shallow gel plane (disabled on mobile for 60fps)
    if (!isMobile && ripple1Ref.current && ripple2Ref.current) {
      const s1 = 1 + ((t * 0.45) % 1.4);
      const s2 = 1 + (((t * 0.45) + 0.7) % 1.4);
      ripple1Ref.current.scale.setScalar(s1);
      ripple2Ref.current.scale.setScalar(s2);
    }
  });

  return (
    <group ref={rootRef} visible={false} scale={isMobile ? 0.72 : 1.0}>
      {/* Frosted glass serum bottle */}
      <group position={[-0.75, 0, 0.2]}>
        <mesh position={[0, -0.25, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.42, 1.15, 40]} />
          {isMobile ? (
            <meshStandardMaterial color="#DCE4D2" roughness={0.35} transparent opacity={0.85} />
          ) : (
            <meshPhysicalMaterial
              color="#DCE4D2"
              roughness={0.38}
              transmission={0.68}
              thickness={0.7}
              ior={1.48}
              clearcoat={0.8}
            />
          )}
        </mesh>

        {/* Lifting dropper */}
        <group ref={dropperRef} position={[0, 0.42, 0]}>
          <mesh>
            <cylinderGeometry args={[0.19, 0.22, 0.22, 32]} />
            <meshStandardMaterial color="#DEC9A8" metalness={0.82} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.26, 0]}>
            <capsuleGeometry args={[0.12, 0.22, 12, 24]} />
            <meshStandardMaterial color="#F4F2EE" roughness={0.6} />
          </mesh>
          <mesh position={[0, -0.45, 0]}>
            <cylinderGeometry args={[0.028, 0.018, 0.75, 16]} />
            <meshPhysicalMaterial color="#FFFFFF" roughness={0.1} transmission={0.8} />
          </mesh>
        </group>

        {/* Falling slow-motion droplet */}
        <mesh ref={dropRef}>
          <sphereGeometry args={[1, 20, 20]} />
          <meshPhysicalMaterial color="#EEF4E8" roughness={0.05} clearcoat={1} />
        </mesh>
      </group>

      {/* Wide barrier-repair moisturiser jar */}
      <group position={[0.9, -0.35, -0.1]}>
        <mesh position={[0, -0.1, 0]} castShadow>
          <cylinderGeometry args={[0.68, 0.62, 0.56, 44]} />
          <meshPhysicalMaterial color="#F4F2EE" roughness={0.28} clearcoat={0.7} />
        </mesh>
        {/* Creamy swirl texture */}
        <mesh position={[0, 0.19, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.6, 40]} />
          <meshStandardMaterial map={creamTex} roughness={0.35} />
        </mesh>
        <mesh ref={jarLidRef} position={[0, 0.26, 0]} castShadow>
          <cylinderGeometry args={[0.7, 0.7, 0.15, 44]} />
          <meshStandardMaterial color="#3B2418" roughness={0.48} />
        </mesh>
      </group>

      {/* Optional SPF 50 tinted sunscreen tube */}
      <group position={[1.85, 0.1, -0.65]} rotation={[0.15, -0.4, -0.22]} scale={0.72}>
        <mesh position={[0, 0.08, 0]} scale={[1, 1, 0.65]} castShadow>
          <cylinderGeometry args={[0.34, 0.22, 1.3, 32]} />
          <meshPhysicalMaterial color="#D6AD8D" roughness={0.38} clearcoat={0.4} />
        </mesh>
        <mesh position={[0, -0.68, 0]}>
          <cylinderGeometry args={[0.2, 0.22, 0.26, 28]} />
          <meshStandardMaterial color="#3B2418" roughness={0.45} />
        </mesh>
      </group>

      {/* Shallow water / gel plane + caustic ripples */}
      <mesh position={[0, -0.95, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[4.2, 48]} />
        <meshPhysicalMaterial
          color="#DCE4D2"
          roughness={0.08}
          clearcoat={1}
          transparent
          opacity={0.45}
        />
      </mesh>
      {!isMobile && (
        <>
          <mesh ref={ripple1Ref} position={[-0.75, -0.93, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.65, 0.68, 48]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={0.35} />
          </mesh>
          <mesh ref={ripple2Ref} position={[-0.75, -0.93, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.9, 0.92, 48]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={0.22} />
          </mesh>
        </>
      )}
    </group>
  );
};
