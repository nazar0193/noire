import { Suspense, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import type { Product } from '../data/products';
import { Bottle, BOTTLE_CENTER_Y, type BottleQuality } from './Bottle';
import { Dust, SoftShadow, Smoke, StudioLights } from './Stage';
import { deviceQuality, dprRange, prefersReducedMotion } from './quality';

/**
 * Interactive flacon for the product page. Drag (or swipe) to turn it with
 * inertia; when left alone it drifts back into a slow showroom rotation.
 */

type DragState = { down: boolean; lastX: number; lastY: number; vel: number; yaw: number; pitch: number; idleAt: number };

function Turntable({ product, ml, quality, drag }: { product: Product; ml: number; quality: BottleQuality; drag: React.MutableRefObject<DragState> }) {
  const spin = useRef<THREE.Group>(null);
  const reduced = prefersReducedMotion();

  useFrame((state, dt) => {
    const d = drag.current;
    const g = spin.current;
    if (!g) return;
    if (!d.down) {
      d.yaw += d.vel;
      d.vel *= Math.pow(0.04, dt); // inertia decay
      const idle = state.clock.elapsedTime - d.idleAt > 2.2;
      if (idle && !reduced) d.yaw += dt * 0.28;
      d.pitch = THREE.MathUtils.damp(d.pitch, 0, 2, dt);
    }
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, d.yaw, 10, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, d.pitch, 8, dt);
    g.position.y = reduced ? 0 : Math.sin(state.clock.elapsedTime * 0.8) * 0.025;
  });

  return (
    <group ref={spin}>
      <Bottle product={product} ml={ml} quality={quality} position={[0, -BOTTLE_CENTER_Y, 0]} />
    </group>
  );
}

/** Pull the camera back on narrow frames so the whole flacon (≈1.9 units wide when turned) stays in view. */
function CameraFit() {
  const { camera, size } = useThree();
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const aspect = size.width / size.height;
    const vfov = THREE.MathUtils.degToRad(cam.fov);
    const needH = 2.35 / (2 * Math.tan(vfov / 2));
    const needW = 1.9 / (2 * Math.tan(vfov / 2) * aspect);
    cam.position.z = Math.max(5.2, needH, needW);
    cam.updateProjectionMatrix();
  }, [camera, size.width, size.height]);
  return null;
}

function ClockSync({ drag }: { drag: React.MutableRefObject<DragState> }) {
  // Expose the r3f clock so pointer handlers can stamp idle time.
  useFrame((state) => {
    (drag.current as DragState & { now?: number }).now = state.clock.elapsedTime;
  });
  return null;
}

export default function ProductViewer({ product, ml, background }: { product: Product; ml: number; background: string }) {
  const [quality, setQuality] = useState<BottleQuality>(deviceQuality);
  const [active, setActive] = useState(true);
  const host = useRef<HTMLDivElement>(null);
  const drag = useRef<DragState>({ down: false, lastX: 0, lastY: 0, vel: 0, yaw: -0.35, pitch: 0, idleAt: 0 });

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const now = () => (drag.current as DragState & { now?: number }).now ?? 0;

  const onDown = (e: React.PointerEvent) => {
    const d = drag.current;
    d.down = true;
    d.lastX = e.clientX;
    d.lastY = e.clientY;
    d.vel = 0;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.down) return;
    const dx = (e.clientX - d.lastX) * 0.0085;
    const dy = (e.clientY - d.lastY) * 0.004;
    d.lastX = e.clientX;
    d.lastY = e.clientY;
    d.yaw += dx;
    d.vel = dx * 0.9;
    d.pitch = THREE.MathUtils.clamp(d.pitch + dy, -0.35, 0.35);
  };
  const onUp = () => {
    drag.current.down = false;
    drag.current.idleAt = now();
  };

  return (
    <div
      ref={host}
      className="viewer"
      data-cursor="Drag"
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onPointerLeave={onUp}
      style={{ position: 'absolute', inset: 0, touchAction: 'pan-y' }}
    >
      <Canvas
        frameloop={active ? 'always' : 'never'}
        dpr={dprRange(quality)}
        camera={{ position: [0, 0.15, 5.2], fov: 30 }}
        gl={{ antialias: true, alpha: false }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
        }}
      >
        <color attach="background" args={[background]} />
        <PerformanceMonitor onDecline={() => setQuality((q) => (q === 'high' ? 'medium' : 'low'))} />
        <Suspense fallback={null}>
          <StudioLights rim={product.look.rim} />
          <Smoke color={product.look.rim} glow={product.look.glass} opacity={0.7} position={[0, 0.2, -2.4]} />
          <Dust count={quality === 'low' ? 90 : 180} />
          <Turntable product={product} ml={ml} quality={quality} drag={drag} />
          <SoftShadow y={-BOTTLE_CENTER_Y - 0.03} />
          <ClockSync drag={drag} />
          <CameraFit />
        </Suspense>
      </Canvas>
    </div>
  );
}
