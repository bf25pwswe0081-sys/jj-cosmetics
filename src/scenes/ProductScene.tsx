import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { mouseState } from '../hooks/useMouseParallax';
import { scrollState } from '../state/scrollStore';

export type ScrollSectionKey =
  | 'collectionIntro'
  | 'lipstick'
  | 'lipBalm'
  | 'eyeshadow'
  | 'skincare';

interface ProductSceneProps {
  sectionKey: ScrollSectionKey;
  children: (progress: number, elapsedTime: number) => React.ReactNode;
}

/**
 * Shared ProductScene wrapper for all Collection 3D chapters:
 * - Reads `scrollState[sectionKey]` and only renders when near viewport
 * - Applies smooth mouse parallax to the inner group
 * - Reuses the global CanvasStage studio lighting, HDRI & film grain
 */
export const ProductScene: React.FC<ProductSceneProps> = ({ sectionKey, children }) => {
  const groupRef = useRef<THREE.Group>(null);
  const progressRef = useRef(0);
  const timeRef = useRef(0);

  useFrame((state) => {
    const p = scrollState[sectionKey];
    progressRef.current = p;
    timeRef.current = state.clock.elapsedTime;

    if (!groupRef.current) return;
    const active = p > 0.02 && p < 0.98;
    groupRef.current.visible = active;
    if (!active) return;

    // Gentle global parallax on the chapter rig
    groupRef.current.position.x = THREE.MathUtils.lerp(
      groupRef.current.position.x,
      mouseState.x * 0.14,
      0.08
    );
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      mouseState.y * 0.08,
      0.08
    );
  });

  return <group ref={groupRef}>{children(progressRef.current, timeRef.current)}</group>;
};
