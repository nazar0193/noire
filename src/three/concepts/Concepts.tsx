import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { MeshTransmissionMaterial } from '@react-three/drei';
import { PRODUCTS, type Product } from '../../data/products';
import { StudioLights } from '../Stage';
import { Bottle, BOTTLE_CENTER_Y } from '../Bottle';

/**
 * Dev-only bottle concept board (/concepts). Three silhouette studies built as
 * real 3D prototypes so they can be judged in glass, light and liquid rather
 * than as sketches. Nothing here is used by the storefront.
 */

type V2 = [number, number];
type Look = Product['look'];

// ---------- geometry helpers -------------------------------------------------

function toShape(pts: V2[]) {
  const s = new THREE.Shape();
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  return s;
}

function extrude(shape: THREE.Shape, depth: number, bevel: number, bevelT = bevel, segs = 10) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevelT,
    bevelSegments: segs,
    curveSegments: 64,
  });
  g.translate(0, 0, -depth / 2);
  g.computeVertexNormals();
  return g;
}

/** Scale an outline toward a point: a cheap but even-looking inner cavity. */
function inset(pts: V2[], sx: number, sy: number, cx: number, cy: number, lift = 0): V2[] {
  return pts.map(([x, y]) => [cx + (x - cx) * sx, cy + (y - cy) * sy + lift]);
}

// ---------- labels -----------------------------------------------------------

function labelTex(opts: {
  w: number;
  h: number;
  form: 'rect' | 'arch' | 'foil';
  product: Product;
  vertical?: boolean;
}) {
  const { w, h, form, product, vertical } = opts;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d')!;
  const ink = form === 'foil' ? '#e9dcc0' : product.look.label === 'ink' ? '#e7dcc7' : '#1c1916';
  const paper = product.look.label === 'ink' ? '#171513' : '#ece4d6';

  if (form !== 'foil') {
    x.fillStyle = paper;
    x.beginPath();
    if (form === 'arch') {
      const r = w / 2;
      x.moveTo(0, h);
      x.lineTo(0, r);
      x.arc(r, r, r, Math.PI, 0);
      x.lineTo(w, h);
    } else x.rect(0, 0, w, h);
    x.closePath();
    x.fill();
    // hairline frame
    x.strokeStyle = ink;
    x.globalAlpha = 0.45;
    x.lineWidth = 2;
    x.beginPath();
    const m = w * 0.06;
    if (form === 'arch') {
      const r = w / 2 - m;
      x.moveTo(m, h - m);
      x.lineTo(m, w / 2);
      x.arc(w / 2, w / 2, r, Math.PI, 0);
      x.lineTo(w - m, h - m);
      x.closePath();
    } else x.rect(m, m, w - m * 2, h - m * 2);
    x.stroke();
    x.globalAlpha = 1;
  }

  x.fillStyle = ink;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  const serif = "'Cormorant Garamond', serif";
  const sans = "'Inter Tight Variable', 'Inter Tight', sans-serif";

  if (vertical) {
    // Column: name runs up the flacon, like a spine.
    x.save();
    x.translate(w / 2, h * 0.56);
    x.rotate(-Math.PI / 2);
    x.font = `400 ${w * 0.3}px ${serif}`;
    x.fillText(product.name.toUpperCase(), 0, 0, h * 0.8);
    x.restore();
    x.font = `italic 400 ${w * 0.3}px ${serif}`;
    x.fillText(`Nº${product.number}`, w / 2, h * 0.12);
    x.font = `500 ${w * 0.075}px ${sans}`;
    x.fillText('N O I R É', w / 2, h * 0.92);
    return finish(c);
  }

  const cy = form === 'arch' ? h * 0.56 : h * 0.5;
  x.font = `500 ${w * 0.07}px ${sans}`;
  x.fillText('N  O  I  R  É', w / 2, cy - h * 0.25);
  x.font = `italic 300 ${w * 0.22}px ${serif}`;
  x.fillText(`Nº${product.number}`, w / 2, cy - h * 0.03);
  x.font = `400 ${w * 0.075}px ${serif}`;
  x.fillText(product.name.toUpperCase().split('').join(' '), w / 2, cy + h * 0.15, w * 0.86);
  x.font = `500 ${w * 0.04}px ${sans}`;
  x.globalAlpha = 0.7;
  x.fillText(product.concentration.toUpperCase(), w / 2, cy + h * 0.27);
  return finish(c);
}

function finish(c: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// ---------- shared materials ------------------------------------------------

function Glass({ look, thickness = 0.5 }: { look: Look; thickness?: number }) {
  const tint = useMemo(() => new THREE.Color('#ffffff').lerp(new THREE.Color(look.glass), 0.22), [look.glass]);
  return (
    <MeshTransmissionMaterial
      backside
      backsideThickness={0.4}
      thickness={thickness}
      samples={10}
      resolution={1024}
      transmission={1}
      roughness={0.03}
      ior={1.5}
      chromaticAberration={0.05}
      anisotropicBlur={0.02}
      distortion={0}
      clearcoat={1}
      clearcoatRoughness={0.03}
      color={tint}
      attenuationColor={look.glass}
      attenuationDistance={1.4}
      envMapIntensity={1.2}
    />
  );
}

function Liquid({ geometry, look, fillY }: { geometry: THREE.BufferGeometry; look: Look; fillY: number }) {
  // Horizontal cut in the group's space: the juice keeps a level surface
  // that follows the silhouette, whatever its shape.
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, -1, 0), fillY), [fillY]);
  return (
    <mesh geometry={geometry}>
      <meshPhysicalMaterial
        color={look.liquid}
        roughness={0.08}
        clearcoat={1}
        emissive={look.liquid}
        emissiveIntensity={0.28}
        transparent
        opacity={0.9}
        side={THREE.DoubleSide}
        clippingPlanes={[plane]}
      />
    </mesh>
  );
}

// ---------- Concept I · L'Accent ----------------------------------------------

const ACC = { w: 0.56, lo: 1.02, hi: 1.38, depth: 0.3, bevel: 0.07 };

function Accent({ product }: { product: Product }) {
  const look = product.look;
  const { body, liquid, bar, label } = useMemo(() => {
    const { w, lo, hi } = ACC;
    const outer: V2[] = [
      [-w / 2, 0],
      [w / 2, 0],
      [w / 2, hi],
      [-w / 2, lo],
    ];
    const inner = inset(outer, 0.82, 0.8, 0, (lo + hi) / 4, 0.12);
    // The cap is the accent itself: a bar of patinated bronze lying on the cut.
    const t = 0.1;
    const over = 0.16;
    const k = (hi - lo) / w;
    const x0 = -0.06;
    const x1 = w / 2 + over;
    const y = (xx: number) => lo + (xx + w / 2) * k + 0.075;
    const barPts: V2[] = [
      [x0, y(x0)],
      [x1, y(x1)],
      [x1, y(x1) + t],
      [x0, y(x0) + t],
    ];
    return {
      body: extrude(toShape(outer), ACC.depth, ACC.bevel, ACC.bevel, 16),
      liquid: extrude(toShape(inner), ACC.depth * 0.72, 0.02),
      bar: extrude(toShape(barPts), 0.24, 0.025, 0.025, 6),
      label: labelTex({ w: 300, h: 760, form: 'rect', product, vertical: true }),
    };
  }, [product]);
  const front = ACC.depth / 2 + ACC.bevel + 0.003;
  return (
    <group position={[0, -0.78, 0]}>
      <mesh geometry={body}>
        <Glass look={look} thickness={0.45} />
      </mesh>
      <Liquid geometry={liquid} look={look} fillY={-0.78 + 0.98} />
      <mesh position={[-0.13, 0.56, front]}>
        <planeGeometry args={[0.15, 0.38]} />
        <meshStandardMaterial map={label} roughness={0.85} />
      </mesh>
      <mesh position={[0.12, ACC.lo + (0.12 + ACC.w / 2) * ((ACC.hi - ACC.lo) / ACC.w) + 0.02, 0]}>
        <cylinderGeometry args={[0.05, 0.06, 0.12, 32]} />
        <meshPhysicalMaterial color="#cfc6b6" metalness={1} roughness={0.18} />
      </mesh>
      <mesh geometry={bar}>
        <meshPhysicalMaterial color="#3b302a" metalness={1} roughness={0.32} clearcoat={0.5} clearcoatRoughness={0.25} />
      </mesh>
    </group>
  );
}

// ---------- Concept II · Le Cairn ---------------------------------------------

function pebble(a: number, b: number, n: number, lean: number, heavy: number, steps = 96): V2[] {
  const pts: V2[] = [];
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const c = Math.cos(t);
    const s = Math.sin(t);
    let x = a * Math.sign(c) * Math.pow(Math.abs(c), 2 / n);
    let y = b * Math.sign(s) * Math.pow(Math.abs(s), 2 / n);
    if (y < 0) y *= heavy;
    x += y * lean;
    pts.push([x, y]);
  }
  return pts;
}

function Cairn({ product }: { product: Product }) {
  const look = product.look;
  const { body, liquid, stone, label } = useMemo(() => {
    const outer = pebble(0.46, 0.36, 2.5, 0.12, 1.12);
    const inner = inset(outer, 0.86, 0.8, 0, 0, 0.03);
    // The stopper: a smaller, darker stone set off-centre, as if placed by hand.
    const st = pebble(0.2, 0.1, 2.3, -0.15, 1.0, 64);
    return {
      body: extrude(toShape(outer), 0.16, 0.17, 0.2, 32),
      liquid: extrude(toShape(inner), 0.14, 0.12, 0.14, 20),
      stone: extrude(toShape(st), 0.1, 0.07, 0.08, 20),
      label: labelTex({ w: 640, h: 360, form: 'foil', product }),
    };
  }, [product]);
  const top = 0.36 + 0.17;
  return (
    <group position={[0, -0.18, 0]}>
      <mesh geometry={body}>
        <Glass look={look} thickness={0.7} />
      </mesh>
      <Liquid geometry={liquid} look={look} fillY={-0.18 + 0.12} />
      <mesh position={[0.02, 0.02, 0.18 + 0.003]}>
        <planeGeometry args={[0.56, 0.315]} />
        <meshStandardMaterial map={label} transparent roughness={0.3} metalness={0.6} />
      </mesh>
      <mesh position={[0.1, top + 0.03, 0]}>
        <cylinderGeometry args={[0.055, 0.065, 0.07, 32]} />
        <meshPhysicalMaterial color="#cfc6b6" metalness={1} roughness={0.2} />
      </mesh>
      <mesh geometry={stone} position={[0.12, top + 0.2, 0]} rotation={[0, 0, -0.08]}>
        <meshPhysicalMaterial color="#161412" roughness={0.42} clearcoat={0.35} clearcoatRoughness={0.4} sheen={0.3} sheenColor="#6b5d4c" />
      </mesh>
    </group>
  );
}

// ---------- Concept III · L'Arche ---------------------------------------------

function archPts(w: number, springH: number, steps = 64): V2[] {
  const r = w / 2;
  const pts: V2[] = [
    [-r, 0],
    [r, 0],
    [r, springH],
  ];
  for (let i = 1; i < steps; i++) {
    const a = (i / steps) * Math.PI;
    pts.push([Math.cos(a) * r, springH + Math.sin(a) * r]);
  }
  pts.push([-r, springH]);
  return pts;
}

const ARC = { w: 0.84, spring: 0.74, depth: 0.34, bevel: 0.04 };

function Arche({ product }: { product: Product }) {
  const look = product.look;
  const { body, liquid, label } = useMemo(() => {
    const outer = archPts(ARC.w, ARC.spring);
    const inner = inset(outer, 0.84, 0.84, 0, 0.5, 0.06);
    return {
      body: extrude(toShape(outer), ARC.depth, ARC.bevel, ARC.bevel, 16),
      liquid: extrude(toShape(inner), ARC.depth * 0.74, 0.02),
      label: labelTex({ w: 480, h: 600, form: 'arch', product }),
    };
  }, [product]);
  const top = ARC.spring + ARC.w / 2 + ARC.bevel;
  const front = ARC.depth / 2 + ARC.bevel + 0.003;
  return (
    <group position={[0, -0.78, 0]}>
      <mesh geometry={body}>
        <Glass look={look} thickness={0.42} />
      </mesh>
      {/* Filled to the spring line: the arch above stays an empty window of light. */}
      <Liquid geometry={liquid} look={look} fillY={-0.78 + ARC.spring - 0.02} />
      <mesh position={[0, 0.4, front]}>
        <planeGeometry args={[0.4, 0.5]} />
        <meshStandardMaterial map={label} transparent roughness={0.85} />
      </mesh>
      <mesh position={[0, top + 0.03, 0]}>
        <cylinderGeometry args={[0.06, 0.07, 0.07, 40]} />
        <meshPhysicalMaterial color="#cfc6b6" metalness={1} roughness={0.16} />
      </mesh>
      <mesh position={[0, top + 0.21, 0]}>
        <sphereGeometry args={[0.15, 64, 48]} />
        <meshPhysicalMaterial color="#2a2420" roughness={0.06} transmission={0.6} thickness={0.3} ior={1.5} clearcoat={1} />
      </mesh>
    </group>
  );
}

// ---------- stage ------------------------------------------------------------

function Backdrop({ color }: { color: string }) {
  const uniforms = useMemo(() => ({ uColor: { value: new THREE.Color(color) } }), [color]);
  return (
    <mesh position={[0, 0.2, -3.5]} scale={[20, 16, 1]}>
      <planeGeometry />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader="varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} "
        fragmentShader={`uniform vec3 uColor; varying vec2 vUv;
          void main(){ float d=length((vUv-vec2(0.5,0.47))*vec2(1.0,1.15)); float pool=exp(-d*d*28.0);
          gl_FragColor=vec4(uColor*(0.55+0.75*pool+0.25*(1.0-d*2.0)),1.0);}`}
      />
    </mesh>
  );
}

function Turn({ yaw, spin, children }: { yaw: number; spin: boolean; children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  const extra = useRef(0);
  useFrame((_, dt) => {
    if (!g.current) return;
    if (spin) extra.current += dt * 0.5;
    g.current.rotation.y = THREE.MathUtils.damp(g.current.rotation.y, yaw + extra.current, 6, dt);
  });
  return <group ref={g}>{children}</group>;
}

const CONCEPTS = [
  { id: 'accent', no: 'I', name: "L'Accent", line: 'A glass column cut at the angle of the É. The stopper is the accent.', C: Accent },
  { id: 'cairn', no: 'II', name: 'Le Cairn', line: 'A palm-sized stone of glass, with a darker stone set upon it by hand.', C: Cairn },
  { id: 'arche', no: 'III', name: "L'Arche", line: 'A doorway of heavy glass. Filled to the spring of the arch; above it, light.', C: Arche },
] as const;

const SYMBOLS: Record<string, React.ReactNode> = {
  accent: (
    <svg viewBox="0 0 40 40" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.4">
      <path d="M14 36V15l12-4v25z" />
      <path d="M13 11.5 29 6.5" strokeWidth="3" />
    </svg>
  ),
  cairn: (
    <svg viewBox="0 0 40 40" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.4">
      <path d="M6 27c0-6 6-9 14-9s14 3 14 9-6 9-14 9S6 33 6 27z" />
      <ellipse cx="23" cy="12" rx="6" ry="3.2" fill="currentColor" />
    </svg>
  ),
  arche: (
    <svg viewBox="0 0 40 40" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.4">
      <path d="M10 37V20a10 10 0 0 1 20 0v17z" />
      <circle cx="20" cy="5.5" r="3" fill="currentColor" />
    </svg>
  ),
};

const VIEWS = { front: 0, 'three-quarter': -0.62, profile: -Math.PI / 2 } as const;

/** ?final=1 — the production flacon, three colourways, for look development. */
function Final({ yaw }: { yaw: number }) {
  const ids = (new URLSearchParams(location.search).get('ids') ?? 'p02,p01,p07').split(',');
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${ids.length}, 1fr)`, gap: 12, padding: 12, background: '#111' }}>
      {ids.map((id) => {
        const p = PRODUCTS.find((x) => x.id === id)!;
        return (
          <div key={id} style={{ aspectRatio: '3 / 4' }}>
            <Canvas dpr={2} camera={{ position: [0, 0.2, 5.2], fov: 26 }} gl={{ antialias: true }}
              onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; }}>
              <Suspense fallback={null}>
                <Backdrop color={p.look.backdrop} />
                <StudioLights rim={p.look.rim} />
                <Turn yaw={yaw} spin={false}>
                  <Bottle product={p} quality="high" position={[0, -BOTTLE_CENTER_Y, 0]} />
                </Turn>
              </Suspense>
            </Canvas>
          </div>
        );
      })}
    </div>
  );
}

export default function Concepts() {
  const q = new URLSearchParams(location.search);
  if (q.get('final')) return <Final yaw={Number(q.get('yaw') ?? -0.35)} />;
  return <Board />;
}

function Board() {
  const [fontsReady, setFontsReady] = useState(false);
  const [view, setView] = useState<keyof typeof VIEWS>('three-quarter');
  const [spin, setSpin] = useState(false);
  const [pid, setPid] = useState('p02');
  const product = PRODUCTS.find((p) => p.id === pid)!;

  useEffect(() => {
    Promise.all([
      document.fonts.load("italic 300 40px 'Cormorant Garamond'"),
      document.fonts.load("400 40px 'Cormorant Garamond'"),
      document.fonts.load("500 20px 'Inter Tight Variable'"),
    ]).finally(() => setFontsReady(true));
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: '#121110', color: '#eee6d8', padding: '2rem 2.5rem', fontFamily: 'var(--sans)' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', gap: '2rem', marginBottom: '1.5rem' }}>
        <div>
          <p className="eyebrow dim">NOIRÉ · Flacon studies · not for publication</p>
          <h1 className="serif" style={{ fontSize: '2.6rem', fontWeight: 300, marginTop: '0.4rem' }}>
            Three silhouettes
          </h1>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', fontSize: '0.8rem' }}>
          {(Object.keys(VIEWS) as (keyof typeof VIEWS)[]).map((v) => (
            <button key={v} className="concept-btn" aria-pressed={view === v} onClick={() => setView(v)}>
              {v}
            </button>
          ))}
          <button className="concept-btn" aria-pressed={spin} onClick={() => setSpin((s) => !s)}>
            rotate
          </button>
          <span style={{ width: '1rem' }} />
          {['p01', 'p02', 'p08'].map((id) => (
            <button key={id} className="concept-btn" aria-pressed={pid === id} onClick={() => setPid(id)}>
              {PRODUCTS.find((p) => p.id === id)!.name}
            </button>
          ))}
        </div>
      </header>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.25rem' }}>
        {CONCEPTS.map(({ id, no, name, line, C }) => (
          <figure key={id} style={{ margin: 0 }}>
            <div style={{ aspectRatio: '3 / 4', borderRadius: 2, overflow: 'hidden', background: '#1b1815' }}>
              {fontsReady && (
                <Canvas
                  dpr={[1, 2]}
                  camera={{ position: [0, 0.15, 5.2], fov: 26 }}
                  gl={{ antialias: true, localClippingEnabled: true } as THREE.WebGLRendererParameters & { localClippingEnabled: boolean }}
                  onCreated={({ gl }) => {
                    gl.localClippingEnabled = true;
                    gl.toneMapping = THREE.ACESFilmicToneMapping;
                    gl.toneMappingExposure = 1.05;
                  }}
                >
                  <Suspense fallback={null}>
                    <Backdrop color="#6a584a" />
                    <StudioLights rim={product.look.rim} />
                    <Turn yaw={VIEWS[view]} spin={spin}>
                      <C product={product} />
                    </Turn>
                  </Suspense>
                </Canvas>
              )}
            </div>
            <figcaption style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '0.25rem 1rem', marginTop: '1rem', alignItems: 'center' }}>
              <span style={{ gridRow: 'span 2', color: '#c6b38e' }}>{SYMBOLS[id]}</span>
              <span className="serif" style={{ fontSize: '1.6rem' }}>
                <i style={{ color: '#c6b38e' }}>{no}.</i> {name}
              </span>
              <span style={{ fontSize: '0.85rem', opacity: 0.7 }}>{line}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      <style>{`.concept-btn{border:1px solid rgba(238,230,216,.25);padding:.45rem .9rem;border-radius:99px;text-transform:capitalize;color:inherit}
        .concept-btn[aria-pressed=true]{background:#eee6d8;color:#121110}`}</style>
    </div>
  );
}
