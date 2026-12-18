import React, { Suspense, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Text, useGLTF } from '@react-three/drei';
import { LipTube } from '../components/LipTube';
import { BRAND, MODEL_PATHS, SHADES } from '../config/brand';
import { scrollState } from '../state/scrollStore';
import { mouseState } from '../hooks/useMouseParallax';
import { computeSineWavePositions } from '../utils/waveLayout';

function GLBToteBag({ path }: { path: string }) {
  const { scene } = useGLTF(path);
  return <primitive object={scene.clone()} />;
}

/**
 * Generates a crisp thermal paper receipt texture with barcode, line items,
 * "-15%" promo line, and "Total €82.00".
 */
function createReceiptTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 820;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FAF8F4';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#3B2418';
    ctx.textAlign = 'center';
    ctx.font = '900 54px "Inter Tight", sans-serif';
    ctx.fillText('JJ', canvas.width / 2, 74);

    ctx.font = '500 16px "IBM Plex Mono", monospace';
    ctx.fillText('JJ COSMETICS — PARIS / SEOUL', canvas.width / 2, 108);
    ctx.fillText('--------------------------------', canvas.width / 2, 145);

    ctx.textAlign = 'left';
    const items = [
      ['01  BR-01 COCOA TINT', '€28.00'],
      ['01  BR-02 PEACH TINT', '€28.00'],
      ['01  BR-03 RASPBERRY', '€28.00'],
      ['01  JJ TOTE BAG', '€12.50'],
      ['PROMO: TRIO KIT (-15%)', '-€14.50'],
    ];

    let y = 195;
    items.forEach(([name, price]) => {
      ctx.font = '500 18px "IBM Plex Mono", monospace';
      ctx.fillText(name, 42, y);
      ctx.textAlign = 'right';
      ctx.fillText(price, canvas.width - 42, y);
      ctx.textAlign = 'left';
      y += 48;
    });

    ctx.textAlign = 'center';
    ctx.fillText('--------------------------------', canvas.width / 2, y + 10);

    ctx.textAlign = 'left';
    ctx.font = '800 30px "Inter Tight", sans-serif';
    ctx.fillText('Total', 42, y + 72);
    ctx.textAlign = 'right';
    ctx.fillText('€82.00', canvas.width - 42, y + 72);

    // Barcode bars
    const barY = y + 135;
    let barX = 76;
    for (let i = 0; i < 46; i++) {
      const w = (i % 3 === 0 ? 6 : i % 2 === 0 ? 3 : 2);
      if (i % 2 === 0) {
        ctx.fillRect(barX, barY, w, 90);
      }
      barX += w + 4;
    }

    ctx.textAlign = 'center';
    ctx.font = '400 14px "IBM Plex Mono", monospace';
    ctx.fillText('THANK YOU FOR MELTING WITH US', canvas.width / 2, barY + 130);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 5. "IT'S IN THE BAG"
 * - 3D brown shopping tote with rope handles and "brune" logo swaying gently
 * - Tubes drop into the bag as you scroll
 * - Cloth-bent paper receipt slides down from the top and drifts across
 */
export const BagScene: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const bagRef = useRef<THREE.Group>(null);
  const receiptRef = useRef<THREE.Mesh>(null);
  const tube1Ref = useRef<THREE.Group>(null);
  const tube2Ref = useRef<THREE.Group>(null);
  const tube3Ref = useRef<THREE.Group>(null);

  const { viewport } = useThree();
  const isMobile = viewport.width < 5.5;

  const receiptTex = useMemo(() => createReceiptTexture(), []);

  // Subdivided geometry for cloth-like receipt bend
  const receiptGeo = useMemo(() => new THREE.PlaneGeometry(1.15, 1.85, 16, 24), []);
  const basePositions = useMemo(
    () => new Float32Array(receiptGeo.attributes.position.array),
    [receiptGeo]
  );

  const ropeCurveLeft = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.42, 0.95, 0.36),
        new THREE.Vector3(-0.32, 1.52, 0.38),
        new THREE.Vector3(0.32, 1.52, 0.38),
        new THREE.Vector3(0.42, 0.95, 0.36),
      ]),
    []
  );

  const ropeCurveRight = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.42, 0.95, -0.36),
        new THREE.Vector3(-0.32, 1.52, -0.38),
        new THREE.Vector3(0.32, 1.52, -0.38),
        new THREE.Vector3(0.42, 0.95, -0.36),
      ]),
    []
  );

  useFrame((state) => {
    if (!groupRef.current) return;
    const p = scrollState.bag;
    const active = p > 0.02 && p < 0.98;
    groupRef.current.visible = active;
    if (!active) return;

    const t = state.clock.elapsedTime;
    const mx = mouseState.x;
    const my = mouseState.y;

    // Tote bag strictly on the right side
    if (bagRef.current) {
      bagRef.current.position.set(
        (isMobile ? 0.65 : 1.75) + mx * 0.1,
        (isMobile ? -0.55 : -0.35) + Math.sin(t * 1.1) * 0.04 + my * 0.06,
        -0.1
      );
      bagRef.current.rotation.set(
        my * 0.06,
        -0.28 + Math.sin(t * 0.8) * 0.06 + mx * 0.16,
        Math.sin(t * 1.2) * 0.025
      );
      const s = isMobile ? 0.66 : 0.94;
      bagRef.current.scale.setScalar(s);
    }

    // Lipsticks float along a smooth sine-wave above the bag with collision protection
    const dropProgress = THREE.MathUtils.smoothstep(p, 0.15, 0.65);
    const wave = computeSineWavePositions({
      count: 3,
      progress: p * Math.PI * 1.4 + t * 0.4,
      centerX: 0,
      baseY: THREE.MathUtils.lerp(2.7, 1.05, dropProgress),
      baseZ: 0.15,
      amplitude: isMobile ? 0.14 : 0.22,
      phase: 1.25,
      spacingX: 0.56,
      spacingY: 0.08,
      minGapX: 0.52,
      minGapY: 0.45,
    });

    [tube1Ref, tube2Ref, tube3Ref].forEach((ref, i) => {
      if (!ref.current || !wave[i]) return;
      ref.current.position.set(wave[i].x, wave[i].y, wave[i].z);
      ref.current.rotation.set(0.08, t * 0.35 + i * 0.5, 0);
      ref.current.scale.setScalar(0.48);
    });

    // Bill / Receipt stays strictly on its own dedicated left side — never crosses the bag or lipsticks
    if (receiptRef.current) {
      const rP = THREE.MathUtils.smoothstep(p, 0.1, 0.85);
      receiptRef.current.position.set(
        (isMobile ? -0.85 : -1.75) + mx * 0.1,
        THREE.MathUtils.lerp(2.4, -0.45, rP) + my * 0.08,
        0.55
      );
      receiptRef.current.rotation.set(0.1, 0.16, -0.06 + Math.sin(t) * 0.03);

      // Animate cloth wave in vertices
      const posAttr = receiptGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const bx = basePositions[i * 3];
        const by = basePositions[i * 3 + 1];
        const wave =
          Math.sin(by * 3.2 + t * 2.4) * 0.08 +
          Math.cos(bx * 2.5 + t * 1.8) * 0.04;
        posAttr.setZ(i, wave);
      }
      posAttr.needsUpdate = true;
      receiptGeo.computeVertexNormals();
    }
  });

  return (
    <group ref={groupRef} visible={false}>
      <group ref={bagRef}>
        {MODEL_PATHS.toteBag ? (
          <Suspense fallback={null}>
            <GLBToteBag path={MODEL_PATHS.toteBag} />
          </Suspense>
        ) : (
          <>
            {/* Matte cardboard shopping tote body */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[1.65, 1.9, 0.82]} />
              <meshStandardMaterial
                color={BRAND.ink}
                roughness={0.85}
                metalness={0.02}
              />
            </mesh>

            {/* Top folded rim */}
            <mesh position={[0, 0.93, 0]}>
              <boxGeometry args={[1.67, 0.08, 0.84]} />
              <meshStandardMaterial color="#2D1A10" roughness={0.88} />
            </mesh>

            {/* "JJ" logo on front */}
            <Text
              position={[0, 0.05, 0.415]}
              fontSize={0.48}
              letterSpacing={-0.06}
              color={BRAND.baseBg}
              anchorX="center"
              anchorY="middle"
              fontWeight={900}
            >
              JJ
            </Text>

            {/* Rope handles */}
            <mesh castShadow>
              <tubeGeometry args={[ropeCurveLeft, 24, 0.024, 12, false]} />
              <meshStandardMaterial color="#DEC9A8" roughness={0.75} />
            </mesh>
            <mesh castShadow>
              <tubeGeometry args={[ropeCurveRight, 24, 0.024, 12, false]} />
              <meshStandardMaterial color="#DEC9A8" roughness={0.75} />
            </mesh>
          </>
        )}

        {/* Tubes dropping into the bag */}
        <LipTube ref={tube1Ref} color={SHADES.cacao.hex} capColor={SHADES.cacao.capHex} />
        <LipTube ref={tube2Ref} color={SHADES.peche.hex} capColor={SHADES.peche.capHex} />
        <LipTube ref={tube3Ref} color={SHADES.framboise.hex} capColor={SHADES.framboise.capHex} />
      </group>

      {/* Cloth-bent paper receipt */}
      <mesh ref={receiptRef} geometry={receiptGeo} castShadow>
        <meshStandardMaterial
          map={receiptTex}
          roughness={0.85}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};
