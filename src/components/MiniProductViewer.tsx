import React, { Suspense, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { ProductItem } from '../config/products';
import { ProductModel3D } from './ProductModel3D';
import { useDevicePerformance } from '../hooks/useDevicePerformance';

interface MiniProductViewerProps {
  product: ProductItem;
  shadeHex: string;
  hovered: boolean;
}

const RotatingModel: React.FC<{
  product: ProductItem;
  shadeHex: string;
  hovered: boolean;
  isMobile: boolean;
}> = ({ product, shadeHex, hovered, isMobile }) => {
  const ref = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!ref.current) return;
    const speed = hovered ? 1.8 : 0.35;
    ref.current.rotation.y += Math.min(delta, 0.05) * speed;
  });

  return (
    <ProductModel3D
      ref={ref}
      product={product}
      shadeHex={shadeHex}
      scale={0.95}
      simplified={isMobile}
    />
  );
};

export const MiniProductViewer: React.FC<MiniProductViewerProps> = ({
  product,
  shadeHex,
  hovered,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const { isMobile, dpr } = useDevicePerformance();

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '120px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="w-full h-56 relative">
      {inView ? (
        <Canvas
          dpr={dpr}
          camera={{ position: [0, 0.3, 3.2], fov: 36 }}
          gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        >
          <ambientLight intensity={0.65} color="#FFF8F2" />
          <directionalLight position={[3, 5, 4]} intensity={1.5} color="#FFF3E6" />
          <Environment resolution={128} frames={1}>
            <Lightformer
              form="rect"
              intensity={2}
              color="#FFF8F0"
              scale={[8, 4, 1]}
              position={[0, 4, 3]}
              rotation={[Math.PI / 3, 0, 0]}
            />
          </Environment>
          <Suspense fallback={null}>
            <RotatingModel
              product={product}
              shadeHex={shadeHex}
              hovered={hovered}
              isMobile={isMobile}
            />
          </Suspense>
        </Canvas>
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <span
            className="w-10 h-10 rounded-full opacity-40"
            style={{ backgroundColor: shadeHex }}
          />
        </div>
      )}
    </div>
  );
};
