import { Suspense, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import type { MotionValue } from 'motion/react';
import type { Product } from '../data/products';
import { Bottle, BOTTLE_CENTER_Y, type BottleQuality } from './Bottle';
import { Dust, SoftShadow, Smoke, StudioLights } from './Stage';
import { deviceQuality, dprRange, prefersReducedMotion } from './quality';

type Props = {
  product: Product;
  /** 0 → 1 as the hero scrolls out of view. */
  progress: MotionValue<number>;
  onReady?: () => void;
};

function Rig({ product, progress, quality }: { product: Product; progress: MotionValue<number>; quality: BottleQuality }) {
  const pivot = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const { size } = useThree();
  const reduced = prefersReducedMotion();
  const swap = useRef({ from: product.id, t: 1 });
  const [shown, setShown] = useState(product);

  // When the featured product changes, whirl the bottle and swap mid-turn.
  useEffect(() => {
    if (product.id === swap.current.from) return;
    swap.current = { from: product.id, t: 0 };
  }, [product.id]);

  // Portrait screens: shrink the flacon and drop it between headline and copy.
  const aspect = size.width / size.height;
  const fit = aspect < 1 ? THREE.MathUtils.clamp(aspect * 1.05, 0.5, 0.92) : 1;
  const drop = aspect < 1 ? -0.08 * (1 - aspect) : 0;

  useFrame((state, dt) => {
    if (!pivot.current || !spin.current) return;
    const p = progress.get();
    const t = state.clock.elapsedTime;

    // Swap animation: one fast revolution with an ease
    const s = swap.current;
    if (s.t < 1) {
      s.t = Math.min(1, s.t + dt / 1.1);
      if (s.t > 0.5 && shown.id !== product.id) setShown(product);
    }
    const whirl = s.t < 1 ? easeInOut(s.t) * Math.PI * 2 : 0;

    const idle = reduced ? 0 : Math.sin(t * 0.35) * 0.32 + t * 0.0;
    const px = state.pointer.x;
    const py = state.pointer.y;

    const targetY = idle + px * 0.45 + p * Math.PI * 0.9 + whirl;
    const targetX = -py * 0.12 + p * 0.25;
    spin.current.rotation.y = THREE.MathUtils.damp(spin.current.rotation.y, targetY, s.t < 1 ? 12 : 3, dt);
    spin.current.rotation.x = THREE.MathUtils.damp(spin.current.rotation.x, targetX, 3, dt);

    const float = reduced ? 0 : Math.sin(t * 0.8) * 0.035;
    pivot.current.position.y = float + p * 1.2 + drop;
    pivot.current.position.x = THREE.MathUtils.damp(pivot.current.position.x, px * 0.06, 2, dt);
    const scale = fit * (1 - p * 0.18);
    pivot.current.scale.setScalar(scale);
  });

  return (
    <group ref={pivot}>
      <group ref={spin}>
        {/* Turn about the flacon's centre, not its base */}
        <Bottle product={shown} quality={quality} position={[0, -BOTTLE_CENTER_Y, 0]} />
      </group>
      <SoftShadow y={-BOTTLE_CENTER_Y - 0.02} opacity={0.75} />
    </group>
  );
}

function easeInOut(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function ReadySignal({ onReady }: { onReady?: () => void }) {
  const frames = useRef(0);
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    frames.current++;
    // A few frames in, the transmission buffers are warm and the shot looks right.
    if (frames.current > 4) {
      done.current = true;
      onReady?.();
    }
  });
  return null;
}

export default function HeroScene({ product, progress, onReady }: Props) {
  const [quality, setQuality] = useState<BottleQuality>(deviceQuality);
  const [active, setActive] = useState(true);
  const host = useRef<HTMLDivElement>(null);

  // Stop rendering entirely when the hero is off-screen.
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: '80px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={host} style={{ position: 'absolute', inset: 0 }}>
      <Canvas
        frameloop={active ? 'always' : 'never'}
        dpr={dprRange(quality)}
        camera={{ position: [0, 0.05, 5.4], fov: 30, near: 0.1, far: 40 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
        }}
      >
        <PerformanceMonitor
          onDecline={() => setQuality((q) => (q === 'high' ? 'medium' : 'low'))}
          flipflops={2}
        />
        <color attach="background" args={['#121110']} />
        <Suspense fallback={null}>
          <StudioLights rim={product.look.rim} />
          <Smoke color={product.look.rim} glow={product.look.glass} opacity={0.85} />
          <Dust count={quality === 'low' ? 120 : 260} color="#e6d6b4" />
          <Rig product={product} progress={progress} quality={quality} />
          <ReadySignal onReady={onReady} />
        </Suspense>
      </Canvas>
    </div>
  );
}
