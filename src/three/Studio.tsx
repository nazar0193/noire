import { Suspense, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useThree } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import { PRODUCTS, type Product } from '../data/products';
import { Bottle, BOTTLE_CENTER_Y } from './Bottle';
import { StudioLights } from './Stage';

/**
 * Dev-only "photo studio". Renders each flacon on a seamless sweep in a few
 * set-ups and posts the frames to the dev server (see vite.config.ts), which
 * writes them to public/renders. Run by visiting /studio with `npm run dev`.
 */

type Shot = 'hero' | 'angle' | 'detail' | 'card' | 'set' | 'og';

const SHOTS: Record<Shot, { w: number; h: number; cam: [number, number, number]; look: [number, number, number]; fov: number; yaw: number }> = {
  // Le Cairn is short and broad: the card turns it to show the lens profile, the
  // angle shot goes nearly side-on (the silhouette's second face), the detail is the stone.
  card: { w: 900, h: 1200, cam: [0, 0.32, 5.5], look: [0, 0.04, 0], fov: 26, yaw: -0.48 },
  hero: { w: 1200, h: 1500, cam: [0, 0.18, 5.0], look: [0, 0.02, 0], fov: 28, yaw: 0 },
  angle: { w: 1200, h: 1500, cam: [0.9, 0.42, 4.7], look: [0, 0.02, 0], fov: 28, yaw: 1.2 },
  detail: { w: 1200, h: 1500, cam: [0.55, 0.95, 2.35], look: [0.08, 0.42, 0], fov: 28, yaw: -0.35 },
  // The Discovery Set: eight small flacons standing in a black case, seen from above-front.
  set: { w: 1200, h: 1500, cam: [0, 4.6, 5.0], look: [0, -0.45, 0], fov: 30, yaw: 0 },
  // Social card (1200×630): three flacons, room on the left for the wordmark.
  og: { w: 1200, h: 630, cam: [0.3, 0.3, 6.2], look: [0.3, 0.05, 0], fov: 24, yaw: 0 },
};

function Backdrop({ color }: { color: string }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  return (
    <mesh position={[0, 0.2, -3.5]} scale={[20, 16, 1]}>
      <planeGeometry />
      <shaderMaterial
        ref={mat}
        uniforms={{ uColor: { value: new THREE.Color(color) } }}
        vertexShader={`varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} `}
        fragmentShader={`
          uniform vec3 uColor; varying vec2 vUv;
          float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
          void main(){
            float d = length((vUv-vec2(0.5,0.47))*vec2(1.0,1.15));
            float pool = exp(-d*d*28.0);
            vec3 c = uColor * (0.55 + 0.75*pool + 0.25*(1.0 - d*2.0));
            c += (h(vUv*900.0)-0.5)*0.012;
            gl_FragColor = vec4(c, 1.0);
          }`}
      />
    </mesh>
  );
}

function Shooter({ queue, onDone }: { queue: { p: Product; shot: Shot }[]; onDone: (log: string[]) => void }) {
  const { gl, camera, setSize, advance } = useThree();
  const [i, setI] = useState(0);
  const log = useRef<string[]>([]);
  const item = queue[i];

  useEffect(() => {
    if (!item) {
      onDone(log.current);
      return;
    }
    const s = SHOTS[item.shot];
    setSize(s.w, s.h);
    gl.setPixelRatio(2); // supersample, downscaled on capture
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = s.fov;
    cam.aspect = s.w / s.h;
    cam.position.set(...s.cam);
    cam.lookAt(...s.look);
    cam.updateProjectionMatrix();

    let cancelled = false;
    // Let the transmission buffers settle over a few frames before capturing.
    let n = 0;
    const tick = () => {
      if (cancelled) return;
      advance(performance.now());
      if (++n < 30) {
        requestAnimationFrame(tick);
        return;
      }
      const out = document.createElement('canvas');
      out.width = s.w;
      out.height = s.h;
      const ctx = out.getContext('2d')!;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(gl.domElement, 0, 0, s.w, s.h);
      if (item.shot === 'og') drawOgType(ctx, s.w, s.h);
      const data = item.shot === 'og' ? out.toDataURL('image/jpeg', 0.9) : out.toDataURL('image/webp', 0.88);
      const name = item.shot === 'set' ? 'discovery-set.webp' : item.shot === 'og' ? 'og-noire.jpg' : `${item.p.slug}-${item.shot}.webp`;
      fetch('/__studio/save', { method: 'POST', body: JSON.stringify({ name, data }) })
        .then((r) => r.text())
        .then((t) => {
          log.current.push(`${name}: ${t}`);
          setI((x) => x + 1);
        });
    };
    requestAnimationFrame(tick);
    return () => {
      cancelled = true;
    };
  }, [i, item, gl, camera, setSize, advance, onDone]);

  if (!item) return null;
  const s = SHOTS[item.shot];
  if (item.shot === 'set') return <SetScene />;
  if (item.shot === 'og') return <OgScene />;
  return (
    <>
      <Backdrop color={item.p.look.backdrop} />
      <StudioLights rim={item.p.look.rim} />
      <group position={[0, -BOTTLE_CENTER_Y + 0.0, 0]} rotation={[0, s.yaw, 0]}>
        <Bottle key={item.p.id} product={item.p} quality="ultra" />
      </group>
      <ContactShadows position={[0, -BOTTLE_CENTER_Y - 0.005, 0]} opacity={0.6} scale={5} blur={2.2} far={1.4} resolution={1024} />
    </>
  );
}

const BY = (slug: string) => PRODUCTS.find((p) => p.slug === slug)!;

function SetScene() {
  const W = 2.9;
  const D = 1.5;
  return (
    <>
      <Backdrop color="#2a2420" />
      <StudioLights rim="#f0dcc0" />
      <mesh position={[0, -0.63, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#2a2420" roughness={1} />
      </mesh>
      <group position={[0, -0.55, 0]}>
        {/* the case: black lacquer tray with an ivory-felt floor */}
        <mesh position={[0, -0.06, 0]}>
          <boxGeometry args={[W, 0.12, D]} />
          <meshPhysicalMaterial color="#141210" roughness={0.35} clearcoat={0.8} clearcoatRoughness={0.2} />
        </mesh>
        <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[W - 0.12, D - 0.12]} />
          <meshStandardMaterial color="#cbbfac" roughness={0.95} />
        </mesh>
        {/* lacquered walls all round; the front one low so the flacons show */}
        {([
          [-W / 2 + 0.03, 0.1, 0, 0.06, 0.2, D],
          [W / 2 - 0.03, 0.1, 0, 0.06, 0.2, D],
          [0, 0.1, -D / 2 + 0.03, W, 0.2, 0.06],
          [0, 0.04, D / 2 - 0.03, W, 0.08, 0.06],
        ] as const).map(([x, y, z, w, h, d], i) => (
          <mesh key={i} position={[x, y, z]}>
            <boxGeometry args={[w, h, d]} />
            <meshPhysicalMaterial color="#141210" roughness={0.45} clearcoat={0.6} clearcoatRoughness={0.3} />
          </mesh>
        ))}
        {PRODUCTS.map((p, i) => {
          const row = Math.floor(i / 4);
          const col = i % 4;
          return (
            <Bottle
              key={p.id}
              product={p}
              ml={2}
              quality="high"
              scale={0.42}
              position={[-1.04 + col * 0.69, 0, -0.3 + row * 0.62]}
              rotation={[0, -0.25, 0]}
            />
          );
        })}
      </group>
      <ContactShadows position={[0, -0.62, 0]} opacity={0.7} scale={8} blur={2.4} far={1.2} resolution={1024} />
    </>
  );
}

function OgScene() {
  const trio = ['silence', 'after-hours', 'black-orchid'].map(BY);
  return (
    <>
      <Backdrop color="#1c1815" />
      <StudioLights rim="#f0b77c" />
      {trio.map((p, i) => (
        <group key={p.id} position={[0.78 + i * 0.75, -BOTTLE_CENTER_Y * 0.62 - 0.1, -i * 0.3]} rotation={[0, -0.4 + i * 0.15, 0]} scale={0.62}>
          <Bottle product={p} quality="ultra" />
        </group>
      ))}
      <ContactShadows position={[0, -BOTTLE_CENTER_Y * 0.62 - 0.105, 0]} opacity={0.6} scale={9} blur={2.2} far={1.4} resolution={1024} />
    </>
  );
}

/** The social card's type: drawn on the captured frame with the site's own web fonts. */
function drawOgType(ctx: CanvasRenderingContext2D, _w: number, h: number) {
  ctx.fillStyle = '#ede6da';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '400 96px "Cormorant Garamond"';
  const word = 'NOIRE';
  let x = 84;
  const y = h / 2 + 10;
  const track = 22;
  for (const ch of word) {
    ctx.fillText(ch, x, y);
    const cw = ctx.measureText(ch).width;
    if (ch === 'E' && x > 0) {
      // the accent: a hairline at 28°
      ctx.save();
      ctx.strokeStyle = '#c6b38e';
      ctx.lineWidth = 3;
      ctx.translate(x + cw * 0.55, y - 86);
      ctx.rotate((-28 * Math.PI) / 180);
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(14, 0);
      ctx.stroke();
      ctx.restore();
    }
    x += cw + track;
  }
  ctx.font = 'italic 300 34px "Cormorant Garamond"';
  ctx.fillStyle = 'rgba(237,230,218,0.82)';
  ctx.fillText('The Art of Scent', 88, y + 58);
  ctx.font = '500 15px "Inter Tight Variable"';
  ctx.fillStyle = 'rgba(237,230,218,0.55)';
  const tag = 'MAISON DE PARFUM  ·  EIGHT COMPOSITIONS';
  let tx = 90;
  for (const ch of tag) {
    ctx.fillText(ch, tx, y + 108);
    tx += ctx.measureText(ch).width + 2.2;
  }
}

// The social card draws with the site's web fonts; make sure they are ready.
if (typeof document !== 'undefined') {
  for (const f of ['400 96px "Cormorant Garamond"', 'italic 300 34px "Cormorant Garamond"', '500 15px "Inter Tight Variable"']) void document.fonts.load(f);
}

export default function Studio() {
  const [log, setLog] = useState<string[] | null>(null);
  const [only] = useState(() => new URLSearchParams(location.search).get('only'));
  const extra = (['set', 'og'] as Shot[]).filter((s) => !only || only === s).map((shot) => ({ p: PRODUCTS[0], shot }));
  const queue = [
    ...PRODUCTS.filter((p) => !only || p.slug === only).flatMap((p) =>
      (['card', 'hero', 'angle', 'detail'] as Shot[]).map((shot) => ({ p, shot })),
    ),
    ...extra,
  ];

  return (
    <div style={{ padding: 24, background: '#111', minHeight: '100vh', color: '#eee', fontFamily: 'monospace' }}>
      <p id="studio-status">{log ? `DONE ${log.length} renders` : `Rendering ${queue.length} shots…`}</p>
      {log && <pre>{log.join('\n')}</pre>}
      {!log && (
        <div style={{ width: 900, height: 1200 }}>
          <Canvas
            frameloop="never"
            gl={{ preserveDrawingBuffer: true, antialias: true }}
            dpr={1}
            onCreated={({ gl }) => {
              gl.toneMapping = THREE.ACESFilmicToneMapping;
              gl.toneMappingExposure = 1.0;
            }}
          >
            <Suspense fallback={null}>
              <Shooter queue={queue} onDone={setLog} />
            </Suspense>
          </Canvas>
        </div>
      )}
    </div>
  );
}
