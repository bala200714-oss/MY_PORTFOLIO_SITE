import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { motion } from 'framer-motion';
import * as THREE from 'three';

const JOURNEY_ITEMS = [
  {
    period: 'CURRENT',
    title: 'B.Sc. Computer Science',
    sub: 'SACRED HEART COLLEGE OF ARTS AND SCIENCE, DINDIGUL · MKU',
    desc: 'Building a foundation in computer science, programming, software concepts and web technologies.',
    kind: 'EDUCATION',
  },
  {
    period: 'JUN — JUL 2026',
    title: 'Web Development Intern',
    sub: 'OS2 STUDIO · OFFLINE INTERNSHIP',
    desc: 'Hands-on frontend practice with HTML5, CSS3, JavaScript, React.js and responsive web development.',
    kind: 'EXPERIENCE',
  },
  {
    period: '2026',
    title: 'CivicAI Project Exploration',
    sub: 'SMART CITY / CIVIC INNOVATION',
    desc: 'Worked on citizen-facing complaint flows, issue categorization and status-tracking interface concepts.',
    kind: 'PROJECT',
  },
  {
    period: 'ONGOING',
    title: 'Creative Web & Interactive UI',
    sub: 'EXPERIMENT · LEARN · REPEAT',
    desc: 'Exploring modern React patterns, canvas interactions, motion design and full-stack development.',
    kind: 'GROWTH',
  },
];

/**
 * Rejouice-Inspired 3D Smart Titanium/Chrome Ring with Transparent Inner Sensor Core:
 * - Outer polished brushed titanium/chrome band reflecting crisp softboxes
 * - Dark recessed inner circuit track with tiny glowing gold, orange & emerald sensor nodes
 * - Clear beveled crystal glass inner liner
 * - Rolls smoothly in 3D along a zigzag path driven directly by section scroll progress!
 */
function RollingRing3D({ progressRef }) {
  const ringRef = useRef();

  const { outerBandGeo, innerCoreGeo, glassLinerGeo, nodes, cleanup, mats } = useMemo(() => {
    // Sleek wide outer titanium band using LatheGeometry for authentic rounded chamfered shoulders
    const pts = [
      new THREE.Vector2(0.86, -0.42),
      new THREE.Vector2(0.98, -0.42),
      new THREE.Vector2(1.06, -0.32),
      new THREE.Vector2(1.08, 0.0),
      new THREE.Vector2(1.06, 0.32),
      new THREE.Vector2(0.98, 0.42),
      new THREE.Vector2(0.86, 0.42),
      new THREE.Vector2(0.84, 0.36),
      new THREE.Vector2(0.84, -0.36),
      new THREE.Vector2(0.86, -0.42),
    ];
    const outer = new THREE.LatheGeometry(pts, 64);
    outer.rotateX(Math.PI / 2);

    // Dark recessed inner circuit ring band
    const core = new THREE.CylinderGeometry(0.825, 0.825, 0.64, 48, 1, true);
    core.rotateX(Math.PI / 2);

    // Clear sapphire glass inner liner
    const glass = new THREE.CylinderGeometry(0.79, 0.79, 0.7, 48, 1, true);
    glass.rotateX(Math.PI / 2);

    // Micro sensor dots & gold/orange/emerald PCB chips around the inner circumference
    const sensorNodes = [];
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      const zOff = (i % 3 - 1) * 0.14;
      const color =
        i % 5 === 0 ? '#FF7A24' : i % 3 === 0 ? '#32D28B' : i % 2 === 0 ? '#E8C574' : '#FFFFFF';
      sensorNodes.push({
        pos: [Math.cos(a) * 0.81, Math.sin(a) * 0.81, zOff],
        color,
        scale: i % 5 === 0 ? 0.065 : 0.036,
      });
    }

    const materials = {
      chrome: new THREE.MeshPhysicalMaterial({
        color: '#E6E9ED',
        metalness: 0.96,
        roughness: 0.09,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        envMapIntensity: 1.5,
      }),
      pcb: new THREE.MeshStandardMaterial({
        color: '#181D1B',
        metalness: 0.65,
        roughness: 0.4,
        side: THREE.DoubleSide,
      }),
      glass: new THREE.MeshPhysicalMaterial({
        color: '#FFFFFF',
        transmission: 0.85,
        transparent: true,
        opacity: 0.65,
        thickness: 0.25,
        ior: 1.52,
        roughness: 0.05,
        side: THREE.DoubleSide,
      }),
      rimOrange: new THREE.MeshStandardMaterial({
        color: '#F15A24',
        emissive: '#F15A24',
        emissiveIntensity: 0.65,
        metalness: 0.4,
        roughness: 0.25,
      }),
    };

    return {
      outerBandGeo: outer,
      innerCoreGeo: core,
      glassLinerGeo: glass,
      nodes: sensorNodes,
      mats: materials,
      cleanup: () => {
        outer.dispose();
        core.dispose();
        glass.dispose();
        Object.values(materials).forEach((m) => m.dispose());
      },
    };
  }, []);

  useEffect(() => cleanup, [cleanup]);

  useFrame(({ clock }, delta) => {
    if (!ringRef.current) return;
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    const p = progressRef.current;

    // Roll energetically proportionally to scroll progress + subtle living wobble
    const targetRotZ = -p * Math.PI * 5.2 + Math.sin(t * 0.6) * 0.08;
    const targetRotY = Math.sin(p * Math.PI * 3.0) * 0.72 + 0.42;
    const targetRotX = Math.cos(p * Math.PI * 2.0) * 0.35 + 0.18;

    ringRef.current.rotation.z = THREE.MathUtils.damp(ringRef.current.rotation.z, targetRotZ, 5.0, dt);
    ringRef.current.rotation.y = THREE.MathUtils.damp(ringRef.current.rotation.y, targetRotY, 4.5, dt);
    ringRef.current.rotation.x = THREE.MathUtils.damp(ringRef.current.rotation.x, targetRotX, 4.5, dt);
  });

  return (
    <group ref={ringRef} scale={1.15}>
      <mesh geometry={outerBandGeo} material={mats.chrome} />
      <mesh geometry={innerCoreGeo} material={mats.pcb} />
      <mesh geometry={glassLinerGeo} material={mats.glass} />

      {/* Subtle warm orange precision accent bevel rings */}
      <mesh position={[0, 0, 0.35]} material={mats.rimOrange}>
        <torusGeometry args={[0.83, 0.018, 12, 64]} />
      </mesh>
      <mesh position={[0, 0, -0.35]} material={mats.rimOrange}>
        <torusGeometry args={[0.83, 0.018, 12, 64]} />
      </mesh>

      {/* Tiny glowing internal sensor LEDs & metallic chips */}
      {nodes.map((n, idx) => (
        <mesh key={idx} position={n.pos}>
          <sphereGeometry args={[n.scale, 12, 12]} />
          <meshStandardMaterial
            color={n.color}
            emissive={n.color}
            emissiveIntensity={1.6}
            roughness={0.2}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Scroll-Linked Zigzag Journey Section:
 * - Alternating left/right cards connected by a curved orange zigzag SVG path
 * - Real 3D chrome-and-glass smart ring rolls & travels along the zigzag path as you scroll!
 */
export function JourneyZigzag3D() {
  const sectionRef = useRef(null);
  const ringWrapRef = useRef(null);
  const pathFillRef = useRef(null);
  const progressRef = useRef(0);

  useEffect(() => {
    let raf = 0;

    const update = () => {
      const el = sectionRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight;
        // Smooth progress 0 -> 1 across the height of the journey timeline
        const raw = (vh * 0.65 - rect.top) / Math.max(rect.height - vh * 0.25, 1);
        const clamped = Math.max(0, Math.min(1, raw));
        progressRef.current += (clamped - progressRef.current) * 0.14;
        const p = progressRef.current;

        // Draw SVG zigzag line proportionally
        if (pathFillRef.current) {
          const total = pathFillRef.current.getTotalLength();
          pathFillRef.current.style.strokeDasharray = `${total}`;
          pathFillRef.current.style.strokeDashoffset = `${total * (1 - p)}`;
        }

        // Move the 3D rolling ring smoothly along the exact zigzag path between cards!
        if (ringWrapRef.current) {
          const isMobile = window.innerWidth < 768;
          const xSwing = isMobile ? 0 : Math.sin(p * Math.PI * 3.0) * 175;
          const yPx = p * Math.max(el.offsetHeight - 190, 220);
          ringWrapRef.current.style.transform = `translate3d(calc(-50% + ${xSwing.toFixed(
            1
          )}px), ${yPx.toFixed(1)}px, 0)`;
        }
      }
      raf = requestAnimationFrame(update);
    };

    raf = requestAnimationFrame(update);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div ref={sectionRef} className="relative py-12">
      {/* Subtle curved orange SVG zigzag path flowing between the cards (desktop) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 600 1000"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-y-8 left-1/2 hidden h-[calc(100%-4rem)] w-[420px] -translate-x-1/2 md:block"
      >
        <path
          d="M 300 20 C 520 150, 520 230, 300 340 C 80 450, 80 550, 300 660 C 520 770, 520 850, 300 980"
          fill="none"
          stroke="rgba(241, 90, 36, 0.16)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          ref={pathFillRef}
          d="M 300 20 C 520 150, 520 230, 300 340 C 80 450, 80 550, 300 660 C 520 770, 520 850, 300 980"
          fill="none"
          stroke="#F15A24"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>

      {/* Rolling 3D Chrome & Glass Ring travelling smoothly along the zigzag on scroll */}
      <div
        ref={ringWrapRef}
        className="pointer-events-none absolute left-1/2 top-0 z-20 h-28 w-28 opacity-90 will-change-transform md:h-52 md:w-52 md:opacity-100"
        style={{ transform: 'translate3d(-50%, 0px, 0)' }}
      >
        <Canvas
          dpr={[1, 1.45]}
          camera={{ position: [0, 0, 4.1], fov: 38 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            outputColorSpace: THREE.SRGBColorSpace,
          }}
        >
          <ambientLight intensity={1.1} />
          <directionalLight position={[-4, 6, 6]} intensity={2.4} color="#FFFFFF" />
          <directionalLight position={[5, -2, 4]} intensity={1.4} color="#FFD2B0" />
          <Environment resolution={128} frames={1}>
            <Lightformer form="rect" intensity={3.0} color="#FFFFFF" position={[0, 6, 4]} scale={[12, 4, 1]} />
            <Lightformer form="rect" intensity={2.2} color="#FF9E66" position={[-6, -2, 3]} scale={[6, 6, 1]} />
            <Lightformer form="ring" intensity={2.0} color="#FFFFFF" position={[6, 2, -2]} scale={6} />
          </Environment>
          <RollingRing3D progressRef={progressRef} />
        </Canvas>
      </div>

      {/* Alternating Zigzag Milestone Cards */}
      <div className="relative z-10 space-y-12 md:space-y-20">
        {JOURNEY_ITEMS.map((item, idx) => {
          const isLeft = idx % 2 === 0;
          return (
            <div
              key={item.title}
              className={`grid items-center gap-6 md:grid-cols-12 ${
                isLeft ? '' : 'md:text-left'
              }`}
            >
              <motion.article
                initial={{ opacity: 0, x: isLeft ? -28 : 28 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className={`rounded-3xl border border-[#171513]/10 bg-[#FCFBF8]/95 p-7 shadow-[0_24px_60px_-24px_rgba(23,21,19,0.14)] backdrop-blur-md md:col-span-5 md:p-8 ${
                  isLeft ? 'md:col-start-1' : 'md:col-start-8'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#F15A24]">
                    {item.period}
                  </span>
                  <span className="rounded-full bg-[#EFEAE0] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#3D3731]">
                    {item.kind}
                  </span>
                </div>
                <h3 className="mt-4 font-sans text-2xl font-extrabold text-[#171513]">
                  {item.title}
                </h3>
                <p className="mt-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6E655B]">
                  {item.sub}
                </p>
                <p className="mt-4 text-base font-medium leading-relaxed text-[#3D3731]">
                  {item.desc}
                </p>
              </motion.article>
            </div>
          );
        })}
      </div>
    </div>
  );
}
