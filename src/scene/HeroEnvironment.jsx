import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useScrollState } from '../core/scroll/ScrollManager';

const DUST_VERT = `
  attribute float aSize;
  attribute float aAlpha;
  attribute vec3 aColor;
  uniform float uPixelRatio;
  uniform float uTime;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    vAlpha = aAlpha;
    vec3 p = position;
    p.y += sin(uTime * 0.25 + position.x * 0.6) * 0.18;
    p.x += cos(uTime * 0.2 + position.z * 0.4) * 0.14;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = clamp(aSize * uPixelRatio * (110.0 / max(-mv.z, 1.0)), 1.0, 14.0);
    gl_Position = projectionMatrix * mv;
  }
`;

const DUST_FRAG = `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float glow = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vColor, glow * vAlpha);
  }
`;

const BEAM_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const BEAM_FRAG = `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    float radial = smoothstep(0.5, 0.0, abs(vUv.x - 0.5));
    float vertical = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.12, vUv.y);
    float pulse = 0.85 + 0.15 * sin(uTime * 0.45 + vUv.y * 2.5);
    float alpha = radial * radial * vertical * uOpacity * pulse;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

const TRAIL_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const TRAIL_FRAG = `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uSpeed;
  varying vec2 vUv;

  void main() {
    float wave = sin((vUv.x - uTime * uSpeed) * 6.28318 * 1.4);
    float streak = smoothstep(0.2, 0.98, wave);
    float ends = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
    gl_FragColor = vec4(uColor, streak * ends * 0.26);
  }
`;

/**
 * Minimal, bright, atmospheric 3D hero environment:
 * - Warm ivory spatial fog & depth
 * - Subtle volumetric orange light beams (custom GLSL)
 * - Floating depth-aware micro-particles with soft glow
 * - Delicate organic orange light trails drifting across depth
 * - Pointer parallax & scroll camera journey
 *
 * Strictly zero rotating circles, generic spheres, or random spinning primitives.
 */
export function HeroEnvironment({ deviceTier }) {
  const { scrollState } = useScrollState();
  const pointer = useRef({ x: 0, y: 0 });
  const lookTarget = useMemo(() => new THREE.Vector3(0, 0, -4), []);

  const dustMatRef = useRef();
  const beamMatRef1 = useRef();
  const beamMatRef2 = useRef();
  const trailMatRef1 = useRef();
  const trailMatRef2 = useRef();
  const trailGroupRef = useRef();

  const { dustGeo, trailGeo1, trailGeo2 } = useMemo(() => {
    const count = deviceTier.tier === 'mobile' ? 360 : 900;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const size = new Float32Array(count);
    const alpha = new Float32Array(count);

    const orange = new THREE.Color('#F15A24');
    const peach = new THREE.Color('#FFB185');
    const charcoal = new THREE.Color('#3B3530');

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 26;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 14;
      pos[i * 3 + 2] = -22 + Math.random() * 28;

      const r = Math.random();
      const c = r > 0.58 ? orange : r > 0.26 ? peach : charcoal;
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;

      size[i] = 0.08 + Math.random() * 0.19;
      alpha[i] = 0.16 + Math.random() * 0.42;
    }

    const dg = new THREE.BufferGeometry();
    dg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    dg.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    dg.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    dg.setAttribute('aAlpha', new THREE.BufferAttribute(alpha, 1));

    const curve1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-11, -2.5, -9),
      new THREE.Vector3(-4, 0.8, -6),
      new THREE.Vector3(2.5, -0.6, -3),
      new THREE.Vector3(9.5, 2.2, -7),
    ]);
    const curve2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-9, 3.2, -12),
      new THREE.Vector3(-2, 1.2, -8),
      new THREE.Vector3(4.5, -1.8, -5),
      new THREE.Vector3(11, -0.2, -10),
    ]);

    return {
      dustGeo: dg,
      trailGeo1: new THREE.TubeGeometry(curve1, 64, 0.028, 6, false),
      trailGeo2: new THREE.TubeGeometry(curve2, 64, 0.022, 6, false),
    };
  }, [deviceTier.tier]);

  useEffect(() => {
    const onMove = (e) => {
      pointer.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      dustGeo.dispose();
      trailGeo1.dispose();
      trailGeo2.dispose();
    };
  }, [dustGeo, trailGeo1, trailGeo2]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const p = scrollState.current.progress;
    const { x: px, y: py } = pointer.current;

    if (dustMatRef.current && !deviceTier.reducedMotion) {
      dustMatRef.current.uniforms.uTime.value = t;
    }
    if (beamMatRef1.current) beamMatRef1.current.uniforms.uTime.value = t;
    if (beamMatRef2.current) beamMatRef2.current.uniforms.uTime.value = t + 2.4;
    if (trailMatRef1.current) trailMatRef1.current.uniforms.uTime.value = t;
    if (trailMatRef2.current) trailMatRef2.current.uniforms.uTime.value = t + 1.8;

    if (trailGroupRef.current && !deviceTier.reducedMotion) {
      trailGroupRef.current.position.y = Math.sin(t * 0.25) * 0.25 + p * 1.4;
    }

    // Subtle atmospheric camera drift responding to mouse & scroll
    const targetZ = THREE.MathUtils.lerp(9.5, 4.2, p);
    const targetX = px * 0.55;
    const targetY = -py * 0.32 + p * 0.4;

    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, targetX, 2.8, dt);
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, targetY, 2.8, dt);
    state.camera.position.z = THREE.MathUtils.damp(state.camera.position.z, targetZ, 2.5, dt);

    lookTarget.set(px * 0.12, p * 0.15, -6);
    state.camera.lookAt(lookTarget);
  });

  return (
    <>
      <color attach="background" args={['#F7F5EF']} />
      <fog attach="fog" args={['#F7F5EF', 10, 34]} />

      <ambientLight intensity={1.1} color="#FFFBF4" />
      <directionalLight position={[6, 9, 6]} intensity={1.25} color="#FFF3E5" />
      <pointLight position={[5.5, 1.5, -2]} intensity={24} distance={22} decay={2} color="#FF7A3D" />

      {/* Volumetric-style warm orange atmospheric light beams */}
      <mesh position={[3.8, 1.5, -7]} rotation={[0, -0.25, -0.38]}>
        <planeGeometry args={[7.5, 18]} />
        <shaderMaterial
          ref={beamMatRef1}
          vertexShader={BEAM_VERT}
          fragmentShader={BEAM_FRAG}
          uniforms={{
            uColor: { value: new THREE.Color('#FF955E') },
            uOpacity: { value: 0.14 },
            uTime: { value: 0 },
          }}
          transparent
          depthWrite={false}
          blending={THREE.NormalBlending}
        />
      </mesh>

      <mesh position={[-4.5, 2.2, -11]} rotation={[0, 0.2, 0.42]}>
        <planeGeometry args={[6.5, 16]} />
        <shaderMaterial
          ref={beamMatRef2}
          vertexShader={BEAM_VERT}
          fragmentShader={BEAM_FRAG}
          uniforms={{
            uColor: { value: new THREE.Color('#F15A24') },
            uOpacity: { value: 0.085 },
            uTime: { value: 0 },
          }}
          transparent
          depthWrite={false}
          blending={THREE.NormalBlending}
        />
      </mesh>

      {/* Delicate floating orange light trails */}
      <group ref={trailGroupRef}>
        <mesh geometry={trailGeo1}>
          <shaderMaterial
            ref={trailMatRef1}
            vertexShader={TRAIL_VERT}
            fragmentShader={TRAIL_FRAG}
            uniforms={{
              uTime: { value: 0 },
              uColor: { value: new THREE.Color('#F15A24') },
              uSpeed: { value: 0.11 },
            }}
            transparent
            depthWrite={false}
          />
        </mesh>
        <mesh geometry={trailGeo2}>
          <shaderMaterial
            ref={trailMatRef2}
            vertexShader={TRAIL_VERT}
            fragmentShader={TRAIL_FRAG}
            uniforms={{
              uTime: { value: 0 },
              uColor: { value: new THREE.Color('#FF8E54') },
              uSpeed: { value: 0.085 },
            }}
            transparent
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Depth-aware floating micro-particles */}
      <points geometry={dustGeo}>
        <shaderMaterial
          ref={dustMatRef}
          vertexShader={DUST_VERT}
          fragmentShader={DUST_FRAG}
          uniforms={{
            uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.8) },
            uTime: { value: 0 },
          }}
          transparent
          depthWrite={false}
        />
      </points>
    </>
  );
}

