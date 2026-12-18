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

type Shot = 'hero' | 'angle' | 'detail' | 'card';

const SHOTS: Record<Shot, { w: number; h: number; cam: [number, number, number]; look: [number, number, number]; fov: number; yaw: number }> = {
  // Le Cairn is short and broad: the card turns it to show the lens profile, the
  // angle shot goes nearly side-on (the silhouette's second face), the detail is the stone.
  card: { w: 900, h: 1200, cam: [0, 0.32, 5.5], look: [0, 0.04, 0], fov: 26, yaw: -0.48 },
  hero: { w: 1200, h: 1500, cam: [0, 0.18, 5.0], look: [0, 0.02, 0], fov: 28, yaw: 0 },
  angle: { w: 1200, h: 1500, cam: [0.9, 0.42, 4.7], look: [0, 0.02, 0], fov: 28, yaw: 1.2 },
  detail: { w: 1200, h: 1500, cam: [0.55, 0.95, 2.35], look: [0.08, 0.42, 0], fov: 28, yaw: -0.35 },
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
      const data = out.toDataURL('image/webp', 0.88);
      const name = `${item.p.slug}-${item.shot}.webp`;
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

export default function Studio() {
  const [log, setLog] = useState<string[] | null>(null);
  const [only] = useState(() => new URLSearchParams(location.search).get('only'));
  const queue = PRODUCTS.filter((p) => !only || p.slug === only).flatMap((p) =>
    (['card', 'hero', 'angle', 'detail'] as Shot[]).map((shot) => ({ p, shot })),
  );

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
