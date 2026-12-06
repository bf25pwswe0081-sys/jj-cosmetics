import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Text, useGLTF } from '@react-three/drei';
import { BRAND, MODEL_PATHS } from '../config/brand';
import { scrollState } from '../state/scrollStore';
import { mouseState } from '../hooks/useMouseParallax';

export const introDragState = {
  /** Normalized pull [0..1] from pointer drag on the intro tag */
  pull: 0,
  isDragging: false,
  snapped: false,
};

function GLBHangTag({ path }: { path: string }) {
  const { scene } = useGLTF(path);
  return <primitive object={scene.clone()} />;
}

/**
 * Generates a soft blurred radial/box shadow texture for the wall behind the tag.
 */
function createSoftShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const grad = ctx.createRadialGradient(128, 160, 20, 128, 160, 120);
    grad.addColorStop(0, 'rgba(59, 36, 24, 0.22)');
    grad.addColorStop(0.55, 'rgba(59, 36, 24, 0.10)');
    grad.addColorStop(1, 'rgba(59, 36, 24, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * 0. INTRO / LOADER 3D Hang-Tag
 * Sized dynamically to 18% of viewport height (clamped 110px–190px; 22% on mobile portrait),
 * 0.72:1 portrait ratio, hanging at 38% from top with a thin string from y=top.
 */
export const IntroScene: React.FC = () => {
  const rootRef = useRef<THREE.Group>(null);
  const tagGroupRef = useRef<THREE.Group>(null);
  const stringMeshRef = useRef<THREE.Mesh>(null);
  const shadowMeshRef = useRef<THREE.Mesh>(null);

  const { size, camera } = useThree();

  const spring = useRef({
    rotZ: 0,
    velZ: 0,
    rotX: 0,
    velX: 0,
  });

  const shadowTex = useMemo(() => createSoftShadowTexture(), []);

  // Normalized unit-height (h = 1.0, w = 0.72) portrait tag shape
  const tagShape = useMemo(() => {
    const h = 1.0;
    const w = 0.72;
    const r = 0.045;
    const shape = new THREE.Shape();
    shape.moveTo(-w / 2 + r, -h / 2);
    shape.lineTo(w / 2 - r, -h / 2);
    shape.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    shape.lineTo(w / 2, h / 2 - r);
    shape.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    shape.lineTo(-w / 2 + r, h / 2);
    shape.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    shape.lineTo(-w / 2, -h / 2 + r);
    shape.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);

    // Small eyelet hole near top
    const hole = new THREE.Path();
    hole.absarc(0, h / 2 - 0.11, 0.036, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    return shape;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const tear = Math.max(scrollState.introTear, introDragState.pull);

    if (!rootRef.current || !tagGroupRef.current) return;

    const visible = scrollState.introTear < 0.98;
    rootRef.current.visible = visible;
    if (!visible) return;

    // Smooth mouse parallax
    mouseState.x += (mouseState.targetX - mouseState.x) * 0.08;
    mouseState.y += (mouseState.targetY - mouseState.y) * 0.08;

    // Compute exact visible world height at tag depth (z = 2.0)
    const tagZ = 2.0;
    const persp = camera as THREE.PerspectiveCamera;
    const distance = Math.max(persp.position.z - tagZ, 1.5);
    const fovRad = THREE.MathUtils.degToRad(persp.fov || 38);
    const visibleHeight = 2 * Math.tan(fovRad / 2) * distance;

    // Viewport-relative unit & clamped tag height (110px..190px)
    const unit = size.height / 100;
    const isMobilePortrait = size.width < 640 && size.height > size.width;
    const targetPct = isMobilePortrait ? 22 : 18;
    const clampedPxHeight = THREE.MathUtils.clamp(targetPct * unit, 110, 190);
    const worldTagHeight = visibleHeight * (clampedPxHeight / size.height);

    // Centre of tag at 38% from top edge (+0.5 * visibleHeight is top)
    const topEdgeY = visibleHeight * 0.5;
    const baseTagCenterY = (0.5 - 0.38) * visibleHeight;

    // Drop/pull offset
    const pullOffset = tear * visibleHeight * 0.85;
    const currentTagY = baseTagCenterY - pullOffset;

    // Pendulum spring physics
    const t = state.clock.elapsedTime;
    const targetRotZ = Math.sin(t * 1.1) * 0.035 + mouseState.x * 0.14;
    const targetRotX = Math.cos(t * 0.85) * 0.025 - mouseState.y * 0.09;

    const stiffness = 26;
    const damping = 4.4;
    const s = spring.current;

    s.velZ = (s.velZ + (targetRotZ - s.rotZ) * stiffness * dt) * Math.exp(-damping * dt);
    s.rotZ += s.velZ * dt;

    s.velX = (s.velX + (targetRotX - s.rotX) * stiffness * dt) * Math.exp(-damping * dt);
    s.rotX += s.velX * dt;

    tagGroupRef.current.position.set(
      Math.sin(s.rotZ) * worldTagHeight * 0.65,
      currentTagY,
      tagZ
    );
    tagGroupRef.current.scale.setScalar(worldTagHeight);
    tagGroupRef.current.rotation.set(
      s.rotX,
      mouseState.x * 0.22 + tear * 0.6,
      s.rotZ
    );

    // String from top edge (y = topEdgeY) to tag's hole
    if (stringMeshRef.current) {
      const holeWorldY = currentTagY + worldTagHeight * 0.39;
      const stringLength = Math.max(topEdgeY - holeWorldY, 0.01);
      const midY = (topEdgeY + holeWorldY) / 2;
      const pxThickness = (1.25 / size.height) * visibleHeight;

      stringMeshRef.current.visible = !introDragState.snapped && scrollState.introTear < 0.65;
      stringMeshRef.current.position.set(
        tagGroupRef.current.position.x * 0.5,
        midY,
        tagZ - 0.01
      );
      stringMeshRef.current.scale.set(pxThickness, stringLength, pxThickness);
      stringMeshRef.current.rotation.z = -s.rotZ * 0.35;
    }

    // Soft blurred shadow offset slightly right and down behind the tag
    if (shadowMeshRef.current) {
      shadowMeshRef.current.position.set(
        tagGroupRef.current.position.x + worldTagHeight * 0.07,
        currentTagY - worldTagHeight * 0.06,
        tagZ - 0.08
      );
      shadowMeshRef.current.scale.set(worldTagHeight * 1.15, worldTagHeight * 1.38, 1);
      const mat = shadowMeshRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.68 * (1 - tear);
    }
  });

  return (
    <group ref={rootRef}>
      {/* Thin string from top edge */}
      <mesh ref={stringMeshRef}>
        <cylinderGeometry args={[0.5, 0.5, 1, 8]} />
        <meshStandardMaterial color="#9A8C82" roughness={0.85} />
      </mesh>

      {/* Soft blurred wall shadow */}
      <mesh ref={shadowMeshRef}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} opacity={0.65} />
      </mesh>

      {/* Hang-tag body (normalized unit height = 1.0, width = 0.72) */}
      <group ref={tagGroupRef}>
        {MODEL_PATHS.hangTag ? (
          <GLBHangTag path={MODEL_PATHS.hangTag} />
        ) : (
          <>
            <mesh position={[0, 0, -0.012]}>
              <extrudeGeometry
                args={[
                  tagShape,
                  {
                    depth: 0.024,
                    bevelEnabled: true,
                    bevelSegments: 2,
                    steps: 1,
                    bevelSize: 0.008,
                    bevelThickness: 0.008,
                  },
                ]}
              />
              <meshStandardMaterial color={BRAND.ink} roughness={0.86} metalness={0.02} />
            </mesh>

            {/* Small loop of string / eyelet at hole */}
            <mesh position={[0, 0.39, 0]}>
              <torusGeometry args={[0.042, 0.007, 10, 24]} />
              <meshStandardMaterial color="#DEC9A8" metalness={0.75} roughness={0.3} />
            </mesh>

            {/* Tiny "JJ" wordmark */}
            <Text
              position={[0, -0.02, 0.022]}
              fontSize={0.18}
              letterSpacing={-0.06}
              color={BRAND.baseBg}
              anchorX="center"
              anchorY="middle"
              fontWeight={900}
            >
              JJ
            </Text>

            {/* Very small spec lines */}
            <Text
              position={[0, -0.34, 0.022]}
              fontSize={0.032}
              letterSpacing={0.14}
              color="#C9B7AA"
              anchorX="center"
              anchorY="middle"
            >
              COSMETICS · 01
            </Text>
          </>
        )}
      </group>
    </group>
  );
};
