import { forwardRef, useMemo } from 'react';
import * as THREE from 'three';
import { MeshTransmissionMaterial } from '@react-three/drei';
import type { ThreeElements } from '@react-three/fiber';
import type { Product } from '../data/products';
import { labelTexture, LABEL_ASPECT } from './label';

/**
 * The NOIRÉ flacon: a heavy, bevelled slab of glass with a thick sculpted
 * base, a polished collar and a fluted, brushed champagne cap.
 * Everything is procedural — no external model is loaded.
 */

const BODY = { w: 1.0, h: 1.3, d: 0.5, r: 0.07, bevel: 0.045 };
const BASE_GLASS = 0.24; // glass thickness at the bottom
const WALL = 0.085;
const CAP = { r: 0.235, h: 0.46, flutes: 28 };

function roundedRectShape(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function slab(w: number, h: number, d: number, r: number, bevel: number, segments = 8) {
  const g = new THREE.ExtrudeGeometry(roundedRectShape(w - bevel * 2, h - bevel * 2, r), {
    depth: d - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: segments,
    curveSegments: 24,
  });
  g.center();
  g.computeVertexNormals();
  return g;
}

function flutedCap() {
  const g = new THREE.CylinderGeometry(CAP.r, CAP.r, CAP.h, 224, 1, false);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const rad = Math.hypot(v.x, v.z);
    if (rad < 1e-4) continue;
    const a = Math.atan2(v.z, v.x);
    // Rounded flutes: a soft scallop rather than a sharp sawtooth
    const k = Math.pow(Math.abs(Math.cos((a * CAP.flutes) / 2)), 0.7);
    const nr = rad * (1 - 0.045 * (1 - k));
    pos.setXYZ(i, (v.x / rad) * nr, v.y, (v.z / rad) * nr);
  }
  g.computeVertexNormals();
  return g;
}

let shared: {
  body: THREE.ExtrudeGeometry;
  cap: THREE.CylinderGeometry;
  capTop: THREE.CylinderGeometry;
  collar: THREE.CylinderGeometry;
  neck: THREE.CylinderGeometry;
} | null = null;

function geometries() {
  if (!shared) {
    shared = {
      body: slab(BODY.w, BODY.h, BODY.d, BODY.r, BODY.bevel),
      cap: flutedCap(),
      capTop: new THREE.CylinderGeometry(CAP.r * 0.93, CAP.r * 0.93, 0.012, 96),
      collar: new THREE.CylinderGeometry(0.145, 0.16, 0.07, 64),
      neck: new THREE.CylinderGeometry(0.1, 0.1, 0.06, 48),
    };
  }
  return shared;
}

const liquidGeoCache = new Map<number, THREE.ExtrudeGeometry>();
function liquidGeometry(fill: number) {
  const key = Math.round(fill * 100);
  let g = liquidGeoCache.get(key);
  if (!g) {
    const cavityH = BODY.h - BASE_GLASS - WALL;
    g = slab(BODY.w - WALL * 2, cavityH * fill, BODY.d - WALL * 2, 0.035, 0.02, 4);
    liquidGeoCache.set(key, g);
  }
  return g;
}

export type BottleQuality = 'ultra' | 'high' | 'medium' | 'low';

type Props = {
  product: Product;
  ml?: number;
  quality?: BottleQuality;
} & Omit<ThreeElements['group'], 'ref'>;

export const Bottle = forwardRef<THREE.Group, Props>(function Bottle(
  { product, ml = 100, quality = 'high', ...group },
  ref,
) {
  const g = geometries();
  const look = product.look;
  const label = useMemo(() => labelTexture(product, ml), [product, ml]);

  const cavityH = BODY.h - BASE_GLASS - WALL;
  const liquidH = cavityH * look.fill;
  const liquidY = -BODY.h / 2 + BASE_GLASS + liquidH / 2;

  const glassTint = useMemo(
    () => new THREE.Color('#ffffff').lerp(new THREE.Color(look.glass), 0.28),
    [look.glass],
  );

  const labelH = 0.62;
  const labelW = labelH * LABEL_ASPECT;
  const front = BODY.d / 2 + 0.0025;

  const samples = quality === 'ultra' ? 16 : quality === 'high' ? 8 : quality === 'medium' ? 5 : 3;
  // 'ultra' (studio renders) samples at full canvas resolution
  const resolution = quality === 'ultra' ? undefined : quality === 'high' ? 1024 : quality === 'medium' ? 512 : 256;

  return (
    <group ref={ref} {...group}>
      {/* Glass body */}
      <mesh geometry={g.body} castShadow>
        <MeshTransmissionMaterial
          backside
          backsideThickness={0.35}
          thickness={0.42}
          samples={samples}
          resolution={resolution}
          transmission={1}
          roughness={0.035}
          ior={1.52}
          chromaticAberration={0.045}
          anisotropicBlur={0.02}
          distortion={0}
          distortionScale={0.25}
          temporalDistortion={0}
          clearcoat={1}
          clearcoatRoughness={0.04}
          color={glassTint}
          attenuationColor={look.glass}
          attenuationDistance={1.1}
          envMapIntensity={1.15}
        />
      </mesh>

      {/* Juice — opaque-ish so the glass refracts it convincingly */}
      <mesh geometry={liquidGeometry(look.fill)} position={[0, liquidY, 0]}>
        <meshPhysicalMaterial
          color={look.liquid}
          roughness={0.06}
          metalness={0}
          clearcoat={1}
          clearcoatRoughness={0.1}
          sheen={0.4}
          sheenColor={look.rim}
          emissive={look.liquid}
          emissiveIntensity={0.32}
          transparent
          opacity={0.88}
        />
      </mesh>

      {/* Label, front and a plain back so it never reads mirrored through glass */}
      <mesh position={[0, -0.06, front]}>
        <planeGeometry args={[labelW, labelH]} />
        <meshStandardMaterial map={label} roughness={0.82} metalness={0} envMapIntensity={0.6} />
      </mesh>
      <mesh position={[0, -0.06, front - 0.001]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[labelW, labelH]} />
        <meshStandardMaterial
          color={look.label === 'ink' ? '#1a1816' : '#e9e1d3'}
          roughness={0.9}
        />
      </mesh>

      {/* Neck & collar */}
      <mesh geometry={g.neck} position={[0, BODY.h / 2 + 0.02, 0]}>
        <meshPhysicalMaterial color="#d9d4ca" metalness={1} roughness={0.12} />
      </mesh>
      <mesh geometry={g.collar} position={[0, BODY.h / 2 + 0.075, 0]}>
        <meshPhysicalMaterial color="#b8a37d" metalness={1} roughness={0.14} clearcoat={0.6} />
      </mesh>

      {/* Fluted cap */}
      <group position={[0, BODY.h / 2 + 0.11 + CAP.h / 2, 0]}>
        <mesh geometry={g.cap} castShadow>
          <meshPhysicalMaterial
            color="#c9b48d"
            metalness={1}
            roughness={0.3}
            anisotropy={0.7}
            anisotropyRotation={Math.PI / 2}
            clearcoat={0.35}
            clearcoatRoughness={0.25}
            envMapIntensity={1.3}
          />
        </mesh>
        <mesh geometry={g.capTop} position={[0, CAP.h / 2 + 0.003, 0]}>
          <meshPhysicalMaterial color="#e2d3b2" metalness={1} roughness={0.08} envMapIntensity={1.4} />
        </mesh>
      </group>
    </group>
  );
});

/** Overall height of the flacon, for framing cameras. */
export const BOTTLE_HEIGHT = BODY.h + 0.11 + CAP.h;
export const BOTTLE_CENTER_Y = (-BODY.h / 2 + (BODY.h / 2 + 0.11 + CAP.h)) / 2;
