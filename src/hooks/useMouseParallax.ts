import { useEffect } from 'react';

export const mouseState = {
  x: 0,
  y: 0,
  targetX: 0,
  targetY: 0,
};

/**
 * Registers a single global pointer listener that updates `mouseState`
 * without triggering React re-renders. R3F components read `mouseState` in `useFrame`.
 */
export function useMouseParallaxListener() {
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      mouseState.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseState.targetY = -((e.clientY / window.innerHeight) * 2 - 1);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, []);
}
