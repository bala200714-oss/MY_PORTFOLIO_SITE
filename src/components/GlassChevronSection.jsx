import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Generates a razor-sharp CanvasTexture with the vibrant orange background and
 * giant bold editorial black typography ("INNOVATE / WITH / PURPOSE") so Three.js
 * physical glass `transmission` ACTUALLY refracts and distorts the letters in real time!
 */
function createPosterTexture() {
  const w = 1600;
  const h = 900;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Rich vibrant orange studio radial gradient matching the reference poster
  const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 60, w * 0.5, h * 0.5, w * 0.62);
  grad.addColorStop(0, '#FF681F');
  grad.addColorStop(0.55, '#F85410');
  grad.addColorStop(1, '#DC3F05');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Oversized sharp black editorial typography
  ctx.fillStyle = '#0D0B0A';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 220px "Anton", "Impact", "Arial Black", sans-serif';

  ctx.fillText('INNOVATE', w * 0.5, h * 0.25);
  ctx.fillText('WITH', w * 0.5, h * 0.51);
  ctx.fillText('PURPOSE', w * 0.5, h * 0.77);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Builds the thick, softly beveled sculptural 3D Chevron (>) matching the reference.
 */
function createChevronGeometry() {
  const s = new THREE.Shape();
  // Outer right-pointing bold chevron
  s.moveTo(-0.95, 1.38);
  s.lineTo(-0.22, 1.38);
  s.lineTo(1.06, 0.0);
  s.lineTo(-0.22, -1.38);
  s.lineTo(-0.95, -1.38);
  s.lineTo(0.26, 0.0);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.44,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.12,
    bevelSegments: 8,
    curveSegments: 24,
  });
  geo.center();
  return geo;
}

function GlassChevronScene({ dragTargetRef, isDraggingRef }) {
  const meshRef = useRef();
  const posterTex = useMemo(() => createPosterTexture(), []);
  const chevronGeo = useMemo(() => createChevronGeometry(), []);

  useEffect(() => {
    return () => {
      posterTex.dispose();
      chevronGeo.dispose();
    };
  }, [posterTex, chevronGeo]);

  useFrame(({ clock }, delta) => {
    if (!meshRef.current) return;
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    if (!isDraggingRef.current) {
      // Gentle living architectural float & slow rotation when idle
      dragTargetRef.current.y = Math.sin(t * 0.45) * 0.35 + Math.cos(t * 0.25) * 0.12;
      dragTargetRef.current.x = Math.sin(t * 0.32) * 0.16;
    }

    meshRef.current.rotation.x = THREE.MathUtils.damp(
      meshRef.current.rotation.x,
      dragTargetRef.current.x,
      5.5,
      dt
    );
    meshRef.current.rotation.y = THREE.MathUtils.damp(
      meshRef.current.rotation.y,
      dragTargetRef.current.y,
      5.5,
      dt
    );
    meshRef.current.rotation.z = Math.sin(t * 0.35) * 0.05;
    meshRef.current.position.y = Math.sin(t * 0.6) * 0.08;
  });

  return (
    <>
      <ambientLight intensity={1.1} />
      <directionalLight position={[4, 6, 7]} intensity={2.2} color="#FFFFFF" />
      <directionalLight position={[-5, -2, 5]} intensity={1.1} color="#FFD7BE" />

      {/* Studio softbox reflections so glass bevels sparkle sharply */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3.2} color="#FFFFFF" position={[0, 6, 5]} scale={[12, 4, 1]} />
        <Lightformer form="rect" intensity={2.0} color="#FFE4CF" position={[-6, -2, 4]} scale={[6, 8, 1]} />
        <Lightformer form="ring" intensity={1.6} color="#FFFFFF" position={[6, 2, -2]} scale={6} />
      </Environment>

      {/* Background poster plane — REAL optical refraction source behind the glass! */}
      <mesh position={[0, 0, -1.65]}>
        <planeGeometry args={[12.8, 7.2]} />
        <meshBasicMaterial map={posterTex} />
      </mesh>

      {/* Thick optical crystal-glass 3D Chevron bending & distorting the typography behind it */}
      <mesh ref={meshRef} geometry={chevronGeo} position={[0, 0, 0.2]} scale={1.18}>
        <meshPhysicalMaterial
          color="#FFFFFF"
          transmission={1.0}
          transparent
          opacity={1}
          thickness={1.55}
          ior={1.56}
          roughness={0.03}
          metalness={0.0}
          clearcoat={1.0}
          clearcoatRoughness={0.02}
          attenuationColor="#FF7A36"
          attenuationDistance={3.2}
          envMapIntensity={1.6}
        />
      </mesh>
    </>
  );
}

/**
 * Interactive Refractive 3D Glass Chevron Band:
 * Vibrant orange poster + bold black editorial typography ("INNOVATE / WITH / PURPOSE")
 * refracted optically through a thick, hold-and-drag 3D crystal-glass chevron.
 */
export function GlassChevronSection() {
  const dragTargetRef = useRef({ x: 0, y: 0 });
  const isDraggingRef = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  const onPointerDown = (e) => {
    isDraggingRef.current = true;
    setDragging(true);
    lastPointer.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastPointer.current.x;
    const dy = e.clientY - lastPointer.current.y;
    dragTargetRef.current.y += dx * 0.009;
    dragTargetRef.current.x += dy * 0.007;
    dragTargetRef.current.x = Math.max(-1.0, Math.min(1.0, dragTargetRef.current.x));
    lastPointer.current = { x: e.clientX, y: e.clientY };
  };

  const onPointerUp = () => {
    isDraggingRef.current = false;
    setDragging(false);
  };

  return (
    <section
      aria-label="Innovate With Purpose — Interactive 3D Glass Object"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className="relative h-[62vh] min-h-[400px] w-full cursor-grab select-none overflow-hidden bg-[#F85410] active:cursor-grabbing md:h-[86vh] md:min-h-[540px]"
    >
      <Canvas
        dpr={[1, 1.45]}
        camera={{
          position: [0, 0, typeof window !== 'undefined' && window.innerWidth < 768 ? 8.0 : 6.2],
          fov: 40,
          near: 0.1,
          far: 40,
        }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
      >
        <GlassChevronScene dragTargetRef={dragTargetRef} isDraggingRef={isDraggingRef} />
      </Canvas>

      {/* Editorial corner hairline captions */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-6 py-5 font-mono text-[10px] uppercase tracking-[0.22em] text-[#171513]/75 md:px-10">
        <span>VISION / 001</span>
        <span>INTERACTIVE 3D GLASS</span>
      </div>

      {/* Minimal circular HOLD AND DRAG reticle matching reference */}
      <div
        className={`pointer-events-none absolute left-1/2 top-1/2 flex h-28 w-28 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/65 transition-all duration-300 ${
          dragging ? 'scale-90 opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        <span className="font-mono text-[8.5px] uppercase tracking-[0.22em] text-white">
          HOLD &amp; DRAG
        </span>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between px-6 py-5 font-mono text-[10px] uppercase tracking-[0.22em] text-[#171513]/70 md:px-10">
        <span>OPTICAL REFRACTION · IOR 1.56</span>
        <span>SCROLL FOR MORE ↓</span>
      </div>
    </section>
  );
}
