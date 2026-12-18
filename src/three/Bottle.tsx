import { forwardRef, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { MeshTransmissionMaterial } from '@react-three/drei';
import { useThree, type ThreeElements } from '@react-three/fiber';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { DecalGeometry } from 'three/addons/geometries/DecalGeometry.js';
import type { Product } from '../data/products';
import { foilTexture, FOIL_ASPECT } from './foil';

/**
 * LE CAIRN, the NOIRÉ flacon.
 *
 * A palm-sized stone of heavy glass, weighted low and leaning a little, with a
 * smaller stone of black ceramic set on it as the stopper, tilted at exactly the
 * angle of the accent on the É (28°). Cairns are the oldest memory markers we
 * have; the flacon is the house's idea made into an object.
 *
 * Everything is procedural: superellipsoid surfaces built from a sphere, a
 * level liquid surface cut by a clipping plane, the name printed on the glass
 * with a projected decal. No external model is loaded.
 */

/** The accent on the É, in degrees. Shared with the CSS wordmark and the SVG marks. */
export const ACCENT_DEG = 28;
const ACCENT = THREE.MathUtils.degToRad(ACCENT_DEG);

export type Pebble = {
  a: number; // half width
  b: number; // half height (upper half)
  c: number; // half depth
  pxy: number; // <1 squarer silhouette, 1 = ellipse
  pz: number; // <1 flatter faces
  heavy: number; // lower half is this much fuller
  lean: number; // top drifts right by this fraction of height
  taper: number; // narrower towards the top
  keel?: number; // extra depth towards the base, so it stands like a stone
};

const BODY: Pebble = { a: 0.7, b: 0.53, c: 0.27, pxy: 0.76, pz: 0.86, heavy: 1.12, lean: 0.07, taper: 0.07, keel: 0.22 };
/** Glass is thick: ~0.17 at the base, ~0.12 in the walls, ~0.1 front and back. */
const CAVITY: Pebble = { ...BODY, a: BODY.a - 0.13, b: BODY.b - 0.14, c: BODY.c - 0.1, pxy: 0.84, pz: 0.95, heavy: 1.02 };
const CAVITY_BASE = 0.17;
const STONE: Pebble = { a: 0.3, b: 0.105, c: 0.13, pxy: 0.8, pz: 0.85, heavy: 0.86, lean: -0.08, taper: -0.04 };
const COLLAR = { r: 0.078, h: 0.075 };

const sgnPow = (v: number, p: number) => Math.sign(v) * Math.pow(Math.abs(v), p);

/** Point on a deformed unit sphere: superellipsoid with weight, lean and taper. */
function pebblePoint(s: Pebble, x: number, y: number, z: number, out: THREE.Vector3) {
  let Y = s.b * sgnPow(y, s.pxy);
  if (Y < 0) Y *= s.heavy;
  const t = 1 - s.taper * (Y / s.b);
  const X = s.a * sgnPow(x, s.pxy) * t + Y * s.lean;
  const keel = Y < 0 ? 1 + (s.keel ?? 0) * (-Y / (s.b * s.heavy)) : 1 - (s.keel ?? 0) * 0.35 * (Y / s.b);
  const Z = s.c * sgnPow(z, s.pz) * t * keel;
  return out.set(X, Y, Z);
}

export function pebbleGeometry(s: Pebble, w = 192, h = 144) {
  const g = new THREE.SphereGeometry(1, w, h);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    pebblePoint(s, pos.getX(i), pos.getY(i), pos.getZ(i), v);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  // Weld the sphere's seam so normals are continuous: no highlight seam.
  g.deleteAttribute('normal');
  g.deleteAttribute('uv');
  const merged = mergeVertices(g, 1e-5);
  merged.computeVertexNormals();
  merged.computeBoundingBox();
  g.dispose();
  return merged;
}

/** Horizontal cross-section of a pebble at a given height (relative to its centre). */
function sectionShape(s: Pebble, yRel: number, shrink = 0.985) {
  // Invert Y = b·sgnPow(y, pxy) (and the heavy factor below the equator).
  const yy = yRel < 0 ? yRel / s.heavy : yRel;
  const u = THREE.MathUtils.clamp(sgnPow(yy / s.b, 1 / s.pxy), -0.999, 0.999);
  const r = Math.sqrt(1 - u * u);
  const shape = new THREE.Shape();
  const v = new THREE.Vector3();
  const N = 128;
  for (let i = 0; i <= N; i++) {
    const th = (i / N) * Math.PI * 2;
    pebblePoint(s, r * Math.cos(th), u, r * Math.sin(th), v);
    const px = v.x * shrink;
    const pz = v.z * shrink;
    if (i === 0) shape.moveTo(px, -pz);
    else shape.lineTo(px, -pz);
  }
  return shape;
}

// Shared geometry (built once; every flacon on the site uses the same form).
let shared: {
  body: THREE.BufferGeometry;
  cavity: THREE.BufferGeometry;
  stone: THREE.BufferGeometry;
  collar: THREE.CylinderGeometry;
  bodyMinY: number;
} | null = null;

function geometries() {
  if (!shared) {
    const body = pebbleGeometry(BODY);
    const cavity = pebbleGeometry(CAVITY, 128, 96);
    const stone = pebbleGeometry(STONE, 128, 96);
    // Base of the flacon sits at y = 0.
    const bodyMinY = body.boundingBox!.min.y;
    body.translate(0, -bodyMinY, 0);
    cavity.translate(0, -cavity.boundingBox!.min.y + CAVITY_BASE, 0);
    shared = {
      body,
      cavity,
      stone,
      collar: new THREE.CylinderGeometry(COLLAR.r, COLLAR.r * 1.12, COLLAR.h, 64, 1),
      bodyMinY,
    };
  }
  return shared;
}

const BODY_H = BODY.b + BODY.b * BODY.heavy;
const NECK_X = BODY.b * BODY.lean + 0.06;
const NECK_Y = BODY_H - 0.012;
const STONE_LIFT = STONE.b * STONE.heavy * 0.92;

/** Overall height of the flacon (base at y = 0), for framing cameras. */
export const BOTTLE_HEIGHT = NECK_Y + COLLAR.h + STONE_LIFT + STONE.a * Math.sin(ACCENT) + STONE.b * Math.cos(ACCENT);
export const BOTTLE_CENTER_Y = BOTTLE_HEIGHT / 2;
export const BOTTLE_WIDTH = BODY.a * 2;

// A whisper of surface grain for the ceramic stone (shared, built once).
let grain: THREE.CanvasTexture | null = null;
function grainTexture() {
  if (grain) return grain;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d')!;
  const img = x.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = 118 + Math.random() * 30;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = n;
    img.data[i + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  grain = new THREE.CanvasTexture(c);
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  grain.repeat.set(3, 3);
  return grain;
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
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    gl.localClippingEnabled = true; // the juice is cut level by a clipping plane
  }, [gl]);

  const g = geometries();
  const look = product.look;
  const extrait = product.concentration === 'Extrait de Parfum';
  // Print colour follows the juice: ink on pale juices, champagne foil on dark ones.
  const pale = useMemo(() => {
    const c = new THREE.Color(look.liquid);
    return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b > 0.25; // linear-light luminance
  }, [look.liquid]);

  // ---- juice: level surface, follows the cavity whatever the flacon does ----
  const cavityTop = CAVITY_BASE + (CAVITY.b + CAVITY.b * CAVITY.heavy);
  const fillY = CAVITY_BASE + (cavityTop - CAVITY_BASE) * look.fill;
  const cavityCentreY = CAVITY_BASE + CAVITY.b * CAVITY.heavy;
  const meniscus = useMemo(() => {
    const geo = new THREE.ShapeGeometry(sectionShape(CAVITY, fillY - cavityCentreY), 1);
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, [fillY, cavityCentreY]);

  const localPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, -1, 0), fillY + 0.001), [fillY]);
  const worldPlane = useMemo(() => new THREE.Plane(), []);
  const liquidRef = useRef<THREE.Mesh>(null);
  useEffect(() => {
    const m = liquidRef.current;
    if (!m) return;
    m.onBeforeRender = () => {
      worldPlane.copy(localPlane).applyMatrix4(m.matrixWorld);
    };
  }, [localPlane, worldPlane]);

  // Pale juices are nearly clear; dark ones dense. Real perfume is never milky.
  const juice = useMemo(() => {
    const c = new THREE.Color(look.liquid);
    const lum = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
    return { opacity: THREE.MathUtils.lerp(0.9, 0.3, THREE.MathUtils.smoothstep(lum, 0.15, 0.8)), glow: pale ? 0.05 : 0.26 };
  }, [look.liquid, pale]);

  // ---- print on the glass (projected so it hugs the curved face) ----
  const print = useMemo(() => {
    const host = new THREE.Mesh(g.body);
    host.updateMatrixWorld();
    const h = 0.5;
    const cy = 0.5;
    const yRel = cy + g.bodyMinY; // height relative to the pebble centre
    const pos = new THREE.Vector3(yRel * BODY.lean, cy, BODY.c);
    return new DecalGeometry(host, pos, new THREE.Euler(0, 0, 0), new THREE.Vector3(h * FOIL_ASPECT, h, 0.5));
  }, [g]);
  const foil = useMemo(() => foilTexture(product, ml), [product, ml]);
  // The glass refracts whatever the transmission pass sees; the print sits on the
  // surface, so it must not appear in that pass or it reads twice.
  const hideFromGlass = useMemo(
    () => (r: THREE.WebGLRenderer, _s: THREE.Scene, _c: THREE.Camera, _g: THREE.BufferGeometry, m: THREE.Material) => {
      (m as THREE.MeshPhysicalMaterial).opacity = r.getRenderTarget() ? 0 : 1;
    },
    [],
  );

  const glassTint = useMemo(() => new THREE.Color('#ffffff').lerp(new THREE.Color(look.glass), 0.2), [look.glass]);
  const samples = quality === 'ultra' ? 16 : quality === 'high' ? 8 : quality === 'medium' ? 5 : 3;
  const resolution = quality === 'ultra' ? undefined : quality === 'high' ? 1024 : quality === 'medium' ? 512 : 256;

  return (
    <group ref={ref} {...group}>
      {/* Heavy glass. Thick + short attenuation: the edges deepen in tone like real cast glass. */}
      <mesh geometry={g.body} castShadow>
        <MeshTransmissionMaterial
          backside
          backsideThickness={0.5}
          thickness={0.75}
          samples={samples}
          resolution={resolution}
          transmission={1}
          roughness={0.02}
          ior={1.52}
          chromaticAberration={0.04}
          anisotropicBlur={0.008}
          distortion={0}
          temporalDistortion={0}
          clearcoat={1}
          clearcoatRoughness={0.02}
          color={glassTint}
          attenuationColor={look.glass}
          attenuationDistance={pale ? 2.4 : 0.9}
          specularIntensity={1}
          envMapIntensity={1.25}
        />
      </mesh>

      {/* Juice */}
      <mesh ref={liquidRef} geometry={g.cavity}>
        <meshPhysicalMaterial
          color={look.liquid}
          roughness={0.05}
          clearcoat={1}
          emissive={look.liquid}
          emissiveIntensity={juice.glow}
          transparent
          opacity={juice.opacity}
          clippingPlanes={[worldPlane]}
          depthWrite={false}
        />
      </mesh>
      <mesh geometry={meniscus} position={[0, fillY, 0]}>
        <meshPhysicalMaterial
          color={look.liquid}
          roughness={0.02}
          metalness={0.1}
          emissive={look.liquid}
          emissiveIntensity={juice.glow * 0.8}
          transparent
          opacity={Math.min(1, juice.opacity + 0.05)}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* The name, printed on the glass: champagne foil on dark juices, ink on pale ones */}
      <mesh geometry={print} renderOrder={2} onBeforeRender={hideFromGlass}>
        <meshPhysicalMaterial
          map={foil}
          color={pale ? '#1d1a17' : '#d9c49a'}
          metalness={pale ? 0 : 0.85}
          roughness={pale ? 0.6 : 0.28}
          transparent
          alphaTest={0.04}
          polygonOffset
          polygonOffsetFactor={-4}
          depthWrite={false}
          envMapIntensity={1.4}
        />
      </mesh>

      {/* Collar: a short ring of polished champagne metal */}
      <mesh geometry={g.collar} position={[NECK_X, NECK_Y + COLLAR.h / 2, 0]}>
        <meshPhysicalMaterial color="#cdb98f" metalness={1} roughness={0.16} clearcoat={0.5} envMapIntensity={1.3} />
      </mesh>

      {/* The stone: black ceramic, set at the angle of the accent. Matte for Eaux de Parfum, polished for Extraits. */}
      <group position={[NECK_X, NECK_Y + COLLAR.h, 0]} rotation={[0, 0, ACCENT]}>
        <mesh geometry={g.stone} position={[0, STONE_LIFT, 0]} castShadow>
          <meshPhysicalMaterial
            color="#131210"
            roughness={extrait ? 0.16 : 0.58}
            roughnessMap={grainTexture()}
            bumpMap={grainTexture()}
            bumpScale={extrait ? 0.4 : 1.2}
            clearcoat={extrait ? 0.9 : 0.15}
            clearcoatRoughness={extrait ? 0.08 : 0.5}
            sheen={extrait ? 0.15 : 0.45}
            sheenRoughness={0.6}
            sheenColor={look.rim}
            envMapIntensity={1.7}
          />
        </mesh>
      </group>
    </group>
  );
});
