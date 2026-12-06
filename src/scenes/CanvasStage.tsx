import React, { lazy, Suspense, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { useDevicePerformance } from '../hooks/useDevicePerformance';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { scrollState } from '../state/scrollStore';
import { mouseState } from '../hooks/useMouseParallax';
import { IntroScene } from './IntroScene';
import { HeroScene } from './HeroScene';
import { CacaoMeltScene } from './CacaoMeltScene';
import { PecheScene } from './PecheScene';
import { FramboiseScene } from './FramboiseScene';
import { BagScene } from './BagScene';
import { FooterScene } from './FooterScene';

const LipstickScene = lazy(() =>
  import('./LipstickScene').then((m) => ({ default: m.LipstickScene }))
);
const LipBalmScene = lazy(() =>
  import('./LipBalmScene').then((m) => ({ default: m.LipBalmScene }))
);
const EyeshadowScene = lazy(() =>
  import('./EyeshadowScene').then((m) => ({ default: m.EyeshadowScene }))
);
const SkincareScene = lazy(() =>
  import('./SkincareScene').then((m) => ({ default: m.SkincareScene }))
);
const NailsScene = lazy(() =>
  import('./NailsScene').then((m) => ({ default: m.NailsScene }))
);
const FacePowderScene = lazy(() =>
  import('./FacePowderScene').then((m) => ({ default: m.FacePowderScene }))
);
const ToolsScene = lazy(() =>
  import('./ToolsScene').then((m) => ({ default: m.ToolsScene }))
);
const GiftSetsScene = lazy(() =>
  import('./GiftSetsScene').then((m) => ({ default: m.GiftSetsScene }))
);

interface CanvasStageProps {
  children?: React.ReactNode;
}

/**
 * Smoothly interpolates camera position and subtle mouse look-at
 * across the entire scroll story.
 */
const CameraRig: React.FC<{ reducedMotion: boolean }> = ({ reducedMotion }) => {
  const targetPos = useRef(new THREE.Vector3(0, 0, 6.2));

  useFrame(({ camera }) => {
    const p = scrollState.progress;
    const mx = reducedMotion ? 0 : mouseState.x * 0.18;
    const my = reducedMotion ? 0 : mouseState.y * 0.12;

    // Gentle cinematic camera drift along the scroll story
    const camZ = THREE.MathUtils.lerp(6.2, 5.6, Math.sin(p * Math.PI));
    const camY = THREE.MathUtils.lerp(0.1, -0.15, p);

    targetPos.current.set(mx, camY + my, camZ);
    camera.position.lerp(targetPos.current, 0.06);
    camera.lookAt(mx * 0.25, my * 0.2, 0);
  });

  return null;
};

export const CanvasStage: React.FC<CanvasStageProps> = ({ children }) => {
  const { dpr, isMobile } = useDevicePerformance();
  const reducedMotion = useReducedMotion();

  return (
    <div className="fixed inset-0 z-10 pointer-events-none">
      <Canvas
        shadows
        dpr={dpr}
        camera={{ position: [0, 0, 6.2], fov: isMobile ? 48 : 38, near: 0.1, far: 100 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
      >
        {/* Soft studio key + fill + rim lighting */}
        <ambientLight intensity={0.45} color="#FFF8F2" />

        {/* Warm key light */}
        <directionalLight
          position={[4, 6, 5]}
          intensity={1.7}
          color="#FFF3E6"
          castShadow
          shadow-mapSize-width={isMobile ? 512 : 1024}
          shadow-mapSize-height={isMobile ? 512 : 1024}
        />

        {/* Cool-rose rim light for glossy tube highlights */}
        <spotLight
          position={[-5, 3, -3]}
          angle={0.55}
          penumbra={0.85}
          intensity={2.2}
          color="#FFE3DC"
        />

        {/* Bottom bounce fill */}
        <pointLight position={[0, -4, 3]} intensity={0.65} color="#F2D2BE" />

        {/* Zero-network procedural Studio HDRI via Lightformers */}
        <Environment resolution={256} frames={1}>
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#FFF8F0"
            scale={[10, 4, 1]}
            position={[0, 5, 3]}
            rotation={[Math.PI / 3, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.6}
            color="#FFE6DA"
            scale={[6, 8, 1]}
            position={[-6, 1, 2]}
            rotation={[0, Math.PI / 2, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.8}
            color="#FFFDF9"
            scale={[5, 8, 1]}
            position={[6, 2, 1]}
            rotation={[0, -Math.PI / 2, 0]}
          />
          <Lightformer
            form="ring"
            intensity={1.1}
            color="#F4C7B8"
            scale={4}
            position={[0, -4, 2]}
            rotation={[-Math.PI / 2, 0, 0]}
          />
        </Environment>

        <CameraRig reducedMotion={reducedMotion} />

        <Suspense fallback={null}>
          <IntroScene />
          <HeroScene />
          <CacaoMeltScene />
          <PecheScene />
          <FramboiseScene />
          <BagScene />
          <LipstickScene />
          <LipBalmScene />
          <EyeshadowScene />
          <SkincareScene />
          <NailsScene />
          <FacePowderScene />
          <ToolsScene />
          <GiftSetsScene />
          <FooterScene />
          {children}
        </Suspense>

        {!isMobile && (
          <ContactShadows
            position={[0, -2.15, 0]}
            opacity={0.28}
            scale={12}
            blur={2.4}
            far={4}
            color="#3B2418"
          />
        )}
      </Canvas>
    </div>
  );
};
