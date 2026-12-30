import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { AnimatePresence, motion } from 'framer-motion';
import * as THREE from 'three';

const CORE_PROJECTS = [
  {
    id: 'portfolio',
    index: '01',
    title: 'Interactive 3D Portfolio',
    category: 'WEB EXPERIENCE',
    thumbTitle: '3D',
    thumbColor: '#F15A24',
    desc: 'A personal digital world exploring React Three Fiber, GSAP, Lenis smooth scrolling, kinetic typography, and interactive 3D architecture.',
    stack: ['REACT', 'VITE', 'THREE.JS', 'GSAP'],
    href: 'https://github.com/balamurali/3d-portfolio',
  },
  {
    id: 'civicai',
    index: '02',
    title: 'CivicAI Smart City',
    category: 'CIVIC TECH · IN DEV',
    thumbTitle: 'AI',
    thumbColor: '#FF8657',
    desc: 'Citizen-focused complaint submission and real-time tracking flows with clean administrative management views.',
    stack: ['REACT', 'NODE.JS', 'MONGODB'],
    href: 'https://github.com/balamurali/civicai',
  },
  {
    id: 'todo',
    index: '03',
    title: 'Focus Todo & Tasks',
    category: 'PRODUCTIVITY APP',
    thumbTitle: 'OK',
    thumbColor: '#E59F4E',
    desc: 'Responsive task manager with priorities, status controls, and quick filtering built for everyday productivity.',
    stack: ['REACT', 'NODE.JS', 'MONGODB'],
    href: 'https://github.com/balamurali/todo-management-app',
  },
];

// Six balanced cards around the 3D ring mirroring the iconic FOLLOW ART reference
const RING_ITEMS = [
  { ...CORE_PROJECTS[0], key: 'p1' },
  { ...CORE_PROJECTS[1], key: 'p2' },
  { ...CORE_PROJECTS[2], key: 'p3' },
  { ...CORE_PROJECTS[0], key: 'p4', index: '04' },
  { ...CORE_PROJECTS[1], key: 'p5', index: '05' },
  { ...CORE_PROJECTS[2], key: 'p6', index: '06' },
];

function createProjectCardTexture(project) {
  const w = 512;
  const h = 640;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  // Sleek obsidian matte-black card surface
  ctx.fillStyle = '#0D0C0B';
  ctx.fillRect(0, 0, w, h);

  // Fine hairline border
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 3;
  ctx.strokeRect(2, 2, w - 4, h - 4);

  // Bold white title (top-left, matching reference card layout)
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 42px "Space Grotesk", Arial, sans-serif';
  const words = project.title.split(' ');
  let line = '';
  let y = 78;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > w - 80) {
      ctx.fillText(line, 40, y);
      line = word;
      y += 50;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 40, y);

  // Thin divider rule
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(40, 212, w - 80, 2);

  // Category & Index
  ctx.fillStyle = '#FF8657';
  ctx.font = '600 18px "DM Mono", monospace';
  ctx.fillText(`${project.index} / ${project.category}`, 40, 250);

  // Crisp square visual thumbnail bottom-right (reference signature motif!)
  const tx = w - 210;
  const ty = 290;
  const ts = 170;
  ctx.fillStyle = project.thumbColor;
  ctx.fillRect(tx, ty, ts, ts);

  ctx.fillStyle = '#0D0C0B';
  ctx.font = '900 88px "Anton", Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(project.thumbTitle, tx + ts / 2, ty + ts / 2 + 6);

  // Tech tags bottom-left
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.font = '600 17px "DM Mono", monospace';
  project.stack.slice(0, 3).forEach((s, i) => {
    ctx.fillText(s, 40, 326 + i * 32);
  });

  // Footer CTA
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 18px "DM Mono", monospace';
  ctx.fillText('INSPECT ↗', 40, h - 46);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function ProjectCard3D({ project, angle, radius, onSelect, hasDraggedRef }) {
  const tex = useMemo(() => createProjectCardTexture(project), [project]);
  const [hovered, setHovered] = useState(false);

  useEffect(() => () => tex.dispose(), [tex]);

  const x = Math.sin(angle) * radius;
  const z = Math.cos(angle) * radius;

  return (
    <group
      position={[x, 0, z]}
      rotation={[0, angle, 0]}
      scale={hovered ? 1.06 : 1.0}
      onClick={(e) => {
        e.stopPropagation();
        if (!hasDraggedRef.current) onSelect(project);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'grab';
      }}
    >
      {/* Card thickness slab */}
      <mesh>
        <boxGeometry args={[1.96, 2.46, 0.06]} />
        <meshStandardMaterial color="#181615" roughness={0.4} metalness={0.3} />
      </mesh>
      {/* Front printed artwork face */}
      <mesh position={[0, 0, 0.032]}>
        <planeGeometry args={[1.94, 2.44]} />
        <meshStandardMaterial map={tex} roughness={0.38} />
      </mesh>
      {/* Back printed artwork face so cards look complete from behind too */}
      <mesh position={[0, 0, -0.032]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[1.94, 2.44]} />
        <meshStandardMaterial map={tex} roughness={0.38} />
      </mesh>
    </group>
  );
}

function CarouselRing({ rotRef, velRef, draggingRef, onSelect, hasDraggedRef }) {
  const groupRef = useRef();
  const radius = 3.55;

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!groupRef.current) return;

    if (!draggingRef.current) {
      // Smooth continuous slow auto-rotate + natural drag inertia decay!
      const autoSpeed = 0.2;
      velRef.current += (autoSpeed - velRef.current) * dt * 2.2;
      rotRef.current += velRef.current * dt;
    }

    groupRef.current.rotation.y = rotRef.current;
  });

  return (
    <group rotation={[0.16, 0, 0.14]} position={[0, -0.22, -0.2]}>
      <group ref={groupRef}>
        {RING_ITEMS.map((project, idx) => {
          const angle = (idx / RING_ITEMS.length) * Math.PI * 2;
          return (
            <ProjectCard3D
              key={project.key}
              project={project}
              angle={angle}
              radius={radius}
              onSelect={onSelect}
              hasDraggedRef={hasDraggedRef}
            />
          );
        })}
      </group>
    </group>
  );
}

/**
 * Reference-Matched 3D Rotating Projects Carousel:
 * - Vibrant orange editorial backdrop with oversized bold white "SELECTED WORK" type behind cards
 * - Real 3D tilted circle of sleek matte-black project cards auto-rotating slowly
 * - Hold & drag anywhere to manually spin the carousel with smooth momentum
 * - Click any card to inspect full details & open GitHub repository
 */
export function ProjectsCarousel3D() {
  const rotRef = useRef(0.25);
  const velRef = useRef(0.2);
  const draggingRef = useRef(false);
  const hasDraggedRef = useRef(false);
  const lastXRef = useRef(0);
  const [selected, setSelected] = useState(null);

  const onPointerDown = (e) => {
    draggingRef.current = true;
    hasDraggedRef.current = false;
    lastXRef.current = e.clientX;
    velRef.current = 0;
  };

  const onPointerMove = (e) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    if (Math.abs(dx) > 3) hasDraggedRef.current = true;
    const deltaRot = dx * 0.0065;
    rotRef.current += deltaRot;
    velRef.current = deltaRot * 52;
    lastXRef.current = e.clientX;
  };

  const onPointerUp = () => {
    draggingRef.current = false;
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <section
      id="work"
      aria-label="Selected Work"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
      className="relative flex h-[74vh] min-h-[490px] w-full cursor-grab select-none flex-col justify-between overflow-hidden bg-gradient-to-br from-[#FF763A] via-[#F25A1E] to-[#DC430B] active:cursor-grabbing md:h-[92vh] md:min-h-[620px]"
    >
      {/* Top minimal header */}
      <div className="pointer-events-none relative z-20 flex items-center justify-between px-6 py-6 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-white/90 md:px-10">
        <span>05 / SELECTED WORK</span>
        <span>IDEAS MADE TANGIBLE</span>
      </div>

      {/* GIANT BOLD WHITE BACKGROUND TYPOGRAPHY — RIGHT BEHIND THE 3D CAROUSEL */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden px-4"
      >
        <h2 className="whitespace-nowrap text-center font-display text-[20vw] uppercase leading-[0.82] tracking-[-0.03em] text-white md:text-[18vw]">
          SELECTED
          <br className="md:hidden" /> WORK
        </h2>
      </div>

      {/* Live 3D Tilted Project Card Ring */}
      <div className="absolute inset-0 z-10">
        <Canvas
          dpr={[1, 1.45]}
          camera={{
            position: [0, 0.2, typeof window !== 'undefined' && window.innerWidth < 768 ? 11.4 : 8.2],
            fov: 42,
            near: 0.1,
            far: 40,
          }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            outputColorSpace: THREE.SRGBColorSpace,
          }}
        >
          <ambientLight intensity={1.35} />
          <directionalLight position={[-4, 6, 8]} intensity={1.6} color="#FFFFFF" />
          <directionalLight position={[5, -3, 4]} intensity={0.8} color="#FFE0CC" />
          <CarouselRing
            rotRef={rotRef}
            velRef={velRef}
            draggingRef={draggingRef}
            onSelect={setSelected}
            hasDraggedRef={hasDraggedRef}
          />
        </Canvas>
      </div>

      {/* Bottom interaction hint */}
      <div className="pointer-events-none relative z-20 flex flex-wrap items-center justify-between gap-4 px-6 py-6 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-white/90 md:px-10">
        <span>AUTO-ROTATING · DRAG TO SPIN MANUALLY</span>
        <span className="rounded-full bg-black/80 px-4 py-1.5 text-[10px] text-white">
          CLICK ANY CARD TO OPEN ↗
        </span>
      </div>

      {/* Project Detail Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 flex cursor-default items-center justify-center bg-black/50 p-6 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.96 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg rounded-3xl border border-white/15 bg-[#110F0D] p-8 text-[#FCFBF8] shadow-2xl md:p-10"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close project"
                className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-xl text-white transition hover:border-[#F15A24] hover:text-[#F15A24]"
              >
                ×
              </button>
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#FF8657]">
                {selected.index} / {selected.category}
              </span>
              <h3 className="mt-3 font-display text-4xl uppercase tracking-tight text-white md:text-5xl">
                {selected.title}
              </h3>
              <p className="mt-4 text-base font-medium leading-relaxed text-white/80">
                {selected.desc}
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {selected.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full bg-white/10 px-3 py-1 font-mono text-[10px] font-bold tracking-[0.14em] text-white"
                  >
                    {tech}
                  </span>
                ))}
              </div>
              <a
                href={selected.href}
                target="_blank"
                rel="noreferrer"
                className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#F15A24] px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.2em] text-white transition hover:bg-[#ff6e3a]"
              >
                VIEW REPOSITORY ↗
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
