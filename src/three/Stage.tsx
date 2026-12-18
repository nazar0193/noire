import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';

/**
 * Procedural studio lighting. No HDR files are fetched: the environment map
 * is built from emissive light cards, like a photographer's softboxes.
 */
export function StudioLights({ rim = '#f3e6cc', warm = '#ffd9a8', intensity = 1 }: {
  rim?: string;
  warm?: string;
  intensity?: number;
}) {
  return (
    <>
      <Environment resolution={256} frames={1} environmentIntensity={intensity}>
        <color attach="background" args={['#050505']} />
        {/* Key softbox, high and slightly left */}
        <Lightformer form="rect" intensity={3.2} color="#fff7ea" position={[-3, 4, 3]} scale={[4, 6, 1]} target={[0, 0, 0]} />
        {/* Long vertical strips: the classic glass-bottle edge highlights */}
        <Lightformer form="rect" intensity={6} color={rim} position={[-4.5, 0.5, -1]} scale={[0.5, 9, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={5} color={rim} position={[4.5, 0.5, -1]} scale={[0.4, 9, 1]} target={[0, 0, 0]} />
        {/* Warm fill from below / behind */}
        <Lightformer form="ring" intensity={2.2} color={warm} position={[0, -3, -4]} scale={4} target={[0, 0, 0]} />
        {/* Top strip for the cap */}
        <Lightformer form="rect" intensity={2.5} color="#ffffff" position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[6, 1, 1]} />
        {/* Faint front card so the label is never in shadow */}
        <Lightformer form="rect" intensity={0.9} color="#fff2e0" position={[0, 0.5, 6]} scale={[5, 3, 1]} target={[0, 0, 0]} />
      </Environment>
      <ambientLight intensity={0.12} />
      <directionalLight position={[-2.5, 4, 3]} intensity={1.6} color="#fff1dc" />
      <spotLight position={[3, 3, -3]} angle={0.5} penumbra={1} intensity={30} color={rim} />
    </>
  );
}

const smokeVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const smokeFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform vec3 uGlow;
  uniform float uOpacity;
  uniform vec2 uPointer;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x),
               mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    mat2 r = mat2(0.8, -0.6, 0.6, 0.8);
    for (int i = 0; i < 5; i++) { v += a * noise(p); p = r * p * 2.03; a *= 0.5; }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    vec2 p = (uv - 0.5) * vec2(2.2, 1.6);
    float t = uTime * 0.035;

    // Domain-warped smoke rising slowly
    vec2 q = vec2(fbm(p * 1.4 + vec2(0.0, -t * 2.0)), fbm(p * 1.4 + vec2(5.2, 1.3 - t * 1.6)));
    vec2 r = vec2(fbm(p * 1.2 + 3.0 * q + vec2(1.7, 9.2) + uPointer * 0.15), fbm(p + 3.0 * q + vec2(8.3, 2.8)));
    float smoke = fbm(p * 1.1 + 2.6 * r + vec2(0.0, -t * 3.0));
    // Soft-capped density: the smoke should breathe, never flare past the flacon.
    smoke = smoothstep(0.42, 1.0, smoke);
    smoke = smoke / (1.0 + smoke * 0.8);

    // Halo of light behind the bottle
    float d = length((uv - vec2(0.5, 0.52)) * vec2(1.0, 1.25));
    float glow = exp(-d * d * 7.0);

    float vignette = smoothstep(1.05, 0.25, length(uv - 0.5) * 1.6);
    // Hard guarantee the plane's rectangle never shows on very wide frames.
    vignette *= smoothstep(0.0, 0.2, uv.x) * smoothstep(1.0, 0.8, uv.x) * smoothstep(0.0, 0.2, uv.y) * smoothstep(1.0, 0.8, uv.y);
    vec3 col = uGlow * glow * 0.85 + uColor * smoke * (0.32 + glow * 0.7);
    float alpha = (glow * 0.85 + smoke * 0.5) * vignette * uOpacity;
    gl_FragColor = vec4(col, alpha);
  }
`;

/** Slow, domain-warped smoke with a light halo — sits behind the bottle. */
export function Smoke({
  color = '#c6b38e',
  glow = '#5a4d3a',
  opacity = 1,
  scale = [9, 7] as [number, number],
  position = [0, 0.3, -2.2] as [number, number, number],
}: {
  color?: string;
  glow?: string;
  opacity?: number;
  scale?: [number, number];
  position?: [number, number, number];
}) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uGlow: { value: new THREE.Color(glow) },
      uOpacity: { value: opacity },
      uPointer: { value: new THREE.Vector2() },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  // Targets are parsed once per prop change, not every frame.
  const target = useMemo(() => ({ color: new THREE.Color(color), glow: new THREE.Color(glow) }), [color, glow]);
  useFrame((state, dt) => {
    if (!mat.current) return;
    const u = mat.current.uniforms;
    u.uTime.value += dt;
    u.uPointer.value.lerp(state.pointer, 0.03);
    const k = 1 - Math.pow(0.05, dt); // frame-rate independent ease
    (u.uColor.value as THREE.Color).lerp(target.color, k);
    (u.uGlow.value as THREE.Color).lerp(target.glow, k);
    u.uOpacity.value = THREE.MathUtils.lerp(u.uOpacity.value, opacity, 0.05);
  });
  return (
    <mesh position={position}>
      <planeGeometry args={[scale[0], scale[1]]} />
      <shaderMaterial
        ref={mat}
        vertexShader={smokeVertex}
        fragmentShader={smokeFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}

/** Dust motes drifting through the light. */
export function Dust({ count = 260, color = '#e6d6b4', spread = [6, 4, 3] as [number, number, number] }) {
  const ref = useRef<THREE.Points>(null);
  const { positions, seeds } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * spread[0];
      positions[i * 3 + 1] = (Math.random() - 0.5) * spread[1];
      positions[i * 3 + 2] = (Math.random() - 0.5) * spread[2];
      seeds[i] = Math.random();
    }
    return { positions, seeds };
  }, [count, spread]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(color) }, uPx: { value: Math.min(window.devicePixelRatio, 2) } },
        vertexShader: /* glsl */ `
          attribute float aSeed;
          uniform float uTime;
          uniform float uPx;
          varying float vAlpha;
          void main() {
            vec3 p = position;
            float t = uTime * (0.04 + aSeed * 0.05);
            p.y += mod(t + aSeed * 4.0, 4.0) - 2.0;
            p.x += sin(uTime * 0.2 + aSeed * 30.0) * 0.12;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = (2.0 + aSeed * 5.0) * uPx * (3.0 / -mv.z);
            float twinkle = 0.5 + 0.5 * sin(uTime * (0.6 + aSeed) + aSeed * 50.0);
            vAlpha = (0.15 + 0.55 * twinkle) * smoothstep(2.0, 1.2, abs(p.y));
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor;
          varying float vAlpha;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float a = smoothstep(0.5, 0.0, d);
            gl_FragColor = vec4(uColor, a * vAlpha);
          }`,
      }),
    [color],
  );

  useFrame((_, dt) => {
    material.uniforms.uTime.value += dt;
  });

  return (
    <points ref={ref} material={material}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
      </bufferGeometry>
    </points>
  );
}

/** A glossy black plinth that catches a reflection of the bottle's base. */
export function Plinth({ y = -0.65, color = '#0e0d0c' }: { y?: number; color?: string }) {
  return (
    <mesh position={[0, y - 0.15, 0]} receiveShadow>
      <cylinderGeometry args={[1.25, 1.3, 0.3, 96]} />
      <meshPhysicalMaterial color={color} roughness={0.22} metalness={0.2} clearcoat={1} clearcoatRoughness={0.08} envMapIntensity={0.7} />
    </mesh>
  );
}

/** Cheap, artefact-free soft shadow: a radial gradient on a floor quad. */
export function SoftShadow({ y = -0.95, scale = [2.4, 1.1] as [number, number], opacity = 0.6 }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uOpacity: { value: opacity } },
        vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
        fragmentShader: `
          uniform float uOpacity; varying vec2 vUv;
          void main(){
            vec2 p = (vUv - 0.5) * 2.0;
            float d = length(p);
            float core = smoothstep(0.55, 0.0, length(p * vec2(1.25, 1.6)));
            float a = smoothstep(1.0, 0.0, d) * 0.55 + core * 0.6;
            gl_FragColor = vec4(0.0, 0.0, 0.0, a * uOpacity);
          }`,
      }),
    [opacity],
  );
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, y, 0]} scale={[scale[0], scale[1], 1]} material={material} renderOrder={-1}>
      <planeGeometry />
    </mesh>
  );
}
