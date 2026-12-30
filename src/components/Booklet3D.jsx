import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, ContactShadows } from '@react-three/drei';
import { AnimatePresence, motion } from 'framer-motion';
import * as THREE from 'three';

/* =========================================================
   Booklet Spread Content (Bala's Real Data Printed on Pages)
   ========================================================= */
const COVER_DATA = {
  kicker: 'THE STORY OF',
  title: 'BALA',
  title2: 'MURALI',
  sub: 'VOL. 01 — PERSONAL ARCHIVE',
};

const SPREADS = [
  {
    left: {
      pageNum: '01',
      kicker: 'CHAPTER 01 · WHO I AM',
      heading: 'Curious mind.\nCreative maker.',
      body: 'I am Bala Murali, a Computer Science student and frontend developer from Tamil Nadu. I love turning ideas into responsive, tactile, and memorable web experiences where engineering meets visual storytelling.',
      footer: 'DINDIGUL · TAMIL NADU',
    },
    right: {
      pageNum: '02',
      kicker: 'PHILOSOPHY',
      heading: 'Build with\nintention.',
      body: 'My goal is simple: make useful things feel considered, clear, and a little unexpected. Every interaction, transition, and line of code should have a clear purpose.',
      stats: [
        ['01', 'CURIOUS'],
        ['∞', 'IDEAS'],
        ['100%', 'INTENTION'],
      ],
      footer: 'PERSONAL ARCHIVE · 2026',
    },
  },
  {
    left: {
      pageNum: '03',
      kicker: 'CHAPTER 02 · EDUCATION',
      heading: 'B.Sc. Computer\nScience',
      body: 'Sacred Heart College of Arts and Science, Dindigul — affiliated with Madurai Kamaraj University. Building deep foundations in programming, software concepts, and modern web technologies.',
      footer: 'FOUNDATIONS & LOGIC',
    },
    right: {
      pageNum: '04',
      kicker: 'EXPERIENCE',
      heading: 'OS2 Studio\nInternship',
      body: 'Web Development Intern (Jun — Jul 2026 · Offline). Hands-on frontend practice crafting responsive user interfaces using HTML5, CSS3, JavaScript, and React.js.',
      footer: 'JUN — JUL 2026',
    },
  },
  {
    left: {
      pageNum: '05',
      kicker: 'CHAPTER 03 · PROJECTS',
      heading: 'Ideas made\ntangible.',
      body: '• Interactive 3D Developer Portfolio (React, Three.js, GSAP)\n• CivicAI — Smart City Complaint App (React, Node.js, MongoDB)\n• Todo & Task Management App (React, Node.js, MongoDB)',
      footer: 'SELECTED WORK',
    },
    right: {
      pageNum: '06',
      kicker: 'THE TOOLKIT',
      heading: 'Code, Light\n& Motion.',
      body: 'Frontend: HTML5, CSS3, JavaScript, React.js\nLanguages: Java, Python\nCreative UI: Three.js, R3F, GSAP, Framer Motion, Tailwind CSS, Lenis',
      footer: 'BALA200714@GMAIL.COM',
    },
  },
];

/* =========================================================
   High-Res Procedural Leather Cover & Printed Paper Page Textures
   ========================================================= */
function createCoverTexture() {
  const w = 640;
  const h = 840;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  // Rich warm cognac leather gradient
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#7E4D2D');
  g.addColorStop(0.5, '#643A20');
  g.addColorStop(1, '#3F2312');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Subtle leather grain speckles
  for (let i = 0; i < 6500; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,220,185,0.04)' : 'rgba(20,10,5,0.06)';
    ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
  }

  // Gold foil double border frame
  ctx.strokeStyle = 'rgba(222, 179, 108, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 42, w - 84, h - 84);
  ctx.lineWidth = 1;
  ctx.strokeRect(54, 54, w - 108, h - 108);

  // Kicker
  ctx.fillStyle = '#E5BE7E';
  ctx.font = '500 22px "DM Mono", monospace';
  ctx.fillText(COVER_DATA.kicker, 82, 138);

  // Bold embossed title
  ctx.fillStyle = '#FAF5EC';
  ctx.font = '900 116px "Anton", Impact, sans-serif';
  ctx.fillText(COVER_DATA.title, 80, 390);
  ctx.fillText(COVER_DATA.title2, 80, 505);

  // Vibrant orange square accent dot tucked crisply beside MURALI
  ctx.fillStyle = '#F15A24';
  ctx.fillRect(408, 480, 24, 24);

  // Bottom rule & volume line
  ctx.fillStyle = 'rgba(229, 190, 126, 0.5)';
  ctx.fillRect(82, 668, w - 164, 2);
  ctx.fillStyle = '#E5BE7E';
  ctx.font = '500 20px "DM Mono", monospace';
  ctx.fillText(COVER_DATA.sub, 82, 718);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createPageTexture(pageData, isLeft) {
  const w = 640;
  const h = 840;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  // Warm cream archival paper
  ctx.fillStyle = '#FCF9F2';
  ctx.fillRect(0, 0, w, h);

  // Subtle gutter shadow near spine
  const gx = isLeft ? w - 95 : 0;
  const gg = ctx.createLinearGradient(gx, 0, isLeft ? w : 95, 0);
  if (isLeft) {
    gg.addColorStop(0, 'rgba(60,40,20,0)');
    gg.addColorStop(1, 'rgba(60,40,20,0.14)');
  } else {
    gg.addColorStop(0, 'rgba(60,40,20,0.14)');
    gg.addColorStop(1, 'rgba(60,40,20,0)');
  }
  ctx.fillStyle = gg;
  ctx.fillRect(gx, 0, 95, h);

  // Fine paper fibers
  for (let i = 0; i < 2500; i++) {
    ctx.fillStyle = 'rgba(130, 110, 88, 0.035)';
    ctx.fillRect(Math.random() * w, Math.random() * h, 2, 1);
  }

  // Kicker & orange rule
  ctx.fillStyle = '#F15A24';
  ctx.fillRect(68, 72, 48, 5);
  ctx.fillStyle = '#6E655B';
  ctx.font = '500 18px "DM Mono", monospace';
  ctx.fillText(pageData.kicker, 68, 118);

  // Heading
  ctx.fillStyle = '#171513';
  ctx.font = '700 54px "Instrument Serif", Georgia, serif';
  let y = 198;
  pageData.heading.split('\n').forEach((ln) => {
    ctx.fillText(ln, 68, y);
    y += 62;
  });

  // Body copy with clean line wrap & explicit newlines
  ctx.fillStyle = '#3D3731';
  ctx.font = '400 23px "DM Sans", Arial, sans-serif';
  y += 38;
  const paragraphs = pageData.body.split('\n');
  for (const para of paragraphs) {
    const words = para.split(' ');
    let line = '';
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > w - 136) {
        ctx.fillText(line, 68, y);
        line = word;
        y += 36;
      } else {
        line = test;
      }
    }
    if (line) {
      ctx.fillText(line, 68, y);
      y += 42;
    }
  }

  // Optional stats row on spread 1 right page
  if (pageData.stats) {
    y = Math.max(y + 42, 570);
    ctx.strokeStyle = 'rgba(23,21,19,0.12)';
    ctx.beginPath();
    ctx.moveTo(68, y - 34);
    ctx.lineTo(w - 68, y - 34);
    ctx.stroke();

    pageData.stats.forEach(([val, lbl], i) => {
      const sx = 68 + i * 172;
      ctx.fillStyle = '#171513';
      ctx.font = '700 48px "Anton", sans-serif';
      ctx.fillText(val, sx, y + 18);
      ctx.fillStyle = '#F15A24';
      ctx.font = '500 14px "DM Mono", monospace';
      ctx.fillText(lbl, sx, y + 48);
    });
  }

  // Footer rule & page number
  ctx.fillStyle = 'rgba(23,21,19,0.1)';
  ctx.fillRect(68, h - 98, w - 136, 1.5);
  ctx.fillStyle = '#8C8175';
  ctx.font = '500 16px "DM Mono", monospace';
  ctx.fillText(pageData.footer, 68, h - 62);
  ctx.fillStyle = '#171513';
  ctx.textAlign = 'right';
  ctx.fillText(pageData.pageNum, w - 68, h - 62);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/* =========================================================
   Real 3D Hardcover Booklet Mesh With Hinged Flipping Cover & Pages
   ========================================================= */
function BookletMesh({ isOpen, spreadIndex, interactive, onToggleOpen }) {
  const rootRef = useRef();
  const coverPivotRef = useRef();
  const pageRefs = [useRef(), useRef()];

  const { coverTex, pageTextures, materials, cleanup } = useMemo(() => {
    const cTex = createCoverTexture();
    const pTex = SPREADS.map((sp) => ({
      left: createPageTexture(sp.left, true),
      right: createPageTexture(sp.right, false),
    }));

    const mats = {
      leather: new THREE.MeshStandardMaterial({ color: '#5A341C', roughness: 0.62, metalness: 0.08 }),
      paperEdge: new THREE.MeshStandardMaterial({ color: '#EFE9DC', roughness: 0.9, metalness: 0 }),
      gold: new THREE.MeshStandardMaterial({ color: '#CFA156', roughness: 0.25, metalness: 0.85 }),
      ribbon: new THREE.MeshStandardMaterial({ color: '#F15A24', roughness: 0.55 }),
    };

    return {
      coverTex: cTex,
      pageTextures: pTex,
      materials: mats,
      cleanup: () => {
        cTex.dispose();
        pTex.forEach((p) => {
          p.left.dispose();
          p.right.dispose();
        });
        Object.values(mats).forEach((m) => m.dispose());
      },
    };
  }, []);

  useEffect(() => cleanup, [cleanup]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    if (rootRef.current) {
      // Shift center gracefully when opened so both left & right pages stay dead-center!
      const targetX = isOpen ? 0.98 : 0.0;
      const targetRotX = isOpen ? 0.22 : 0.08 + Math.sin(t * 0.6) * 0.03;
      const targetRotY = isOpen ? 0.0 : -0.32 + Math.sin(t * 0.45) * 0.06;
      const targetScale = interactive ? (isOpen ? 1.0 : 1.04) : 1.0;

      rootRef.current.position.x = THREE.MathUtils.damp(rootRef.current.position.x, targetX, 4.5, dt);
      rootRef.current.rotation.x = THREE.MathUtils.damp(rootRef.current.rotation.x, targetRotX, 4.5, dt);
      rootRef.current.rotation.y = THREE.MathUtils.damp(rootRef.current.rotation.y, targetRotY, 4.5, dt);
      rootRef.current.position.y = Math.sin(t * 0.9) * 0.04;
      const s = THREE.MathUtils.damp(rootRef.current.scale.x, targetScale, 5.0, dt);
      rootRef.current.scale.setScalar(s);
    }

    // Front cover flips smoothly open (-172°) revealing printed pages inside!
    if (coverPivotRef.current) {
      const targetCover = isOpen ? -Math.PI * 0.97 : 0;
      coverPivotRef.current.rotation.y = THREE.MathUtils.damp(
        coverPivotRef.current.rotation.y,
        targetCover,
        4.2,
        dt
      );
    }

    // Inner pages smoothly flip left/right to split onto the selected spread!
    pageRefs.forEach((ref, i) => {
      if (!ref.current) return;
      const shouldTurnLeft = isOpen && i < spreadIndex;
      const targetRot = shouldTurnLeft ? -Math.PI * 0.955 + i * 0.015 : 0.01 * i;
      ref.current.rotation.y = THREE.MathUtils.damp(ref.current.rotation.y, targetRot, 4.6, dt);
    });
  });

  const bookW = 2.02;
  const bookH = 2.66;

  return (
    <group
      ref={rootRef}
      onClick={(e) => {
        if (!interactive && onToggleOpen) {
          e.stopPropagation();
          onToggleOpen();
        }
      }}
    >
      {/* Back hardcover board */}
      <mesh position={[0, 0, -0.14]} castShadow receiveShadow material={materials.leather}>
        <boxGeometry args={[bookW + 0.1, bookH + 0.1, 0.07]} />
      </mesh>

      {/* Rounded leather spine binding on the left edge */}
      <mesh position={[-bookW / 2 - 0.04, 0, 0]} castShadow material={materials.leather}>
        <boxGeometry args={[0.14, bookH + 0.1, 0.34]} />
      </mesh>

      {/* Thick stacked cream paper block inside book */}
      <mesh position={[0.02, 0, -0.02]} castShadow receiveShadow material={materials.paperEdge}>
        <boxGeometry args={[bookW - 0.02, bookH - 0.02, 0.2]} />
      </mesh>

      {/* Orange ribbon bookmark peeking below bottom edge */}
      <mesh position={[0.16, -bookH / 2 - 0.16, 0.0]} material={materials.ribbon}>
        <boxGeometry args={[0.1, 0.36, 0.02]} />
      </mesh>

      {/* Static final spread right page sitting atop page block (Spread 3 Right) */}
      <mesh position={[0.02, 0, 0.082]}>
        <planeGeometry args={[bookW - 0.06, bookH - 0.06]} />
        <meshStandardMaterial map={pageTextures[2].right} roughness={0.82} />
      </mesh>

      {/* ====== FLIPPING INNER PAGES (Split left & right revealing Bala's data!) ====== */}
      {[0, 1].map((idx) => (
        <group
          key={idx}
          ref={pageRefs[idx]}
          position={[-bookW / 2, 0, 0.095 - idx * 0.012]}
        >
          {/* Front face of page leaf (shows Spread idx Right) */}
          <mesh position={[bookW / 2, 0, 0.004]}>
            <planeGeometry args={[bookW - 0.06, bookH - 0.06]} />
            <meshStandardMaterial map={pageTextures[idx].right} roughness={0.84} />
          </mesh>
          {/* Back face of page leaf (shows NEXT spread's Left page when flipped!) */}
          <mesh position={[bookW / 2, 0, -0.004]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[bookW - 0.06, bookH - 0.06]} />
            <meshStandardMaterial map={pageTextures[idx + 1].left} roughness={0.84} />
          </mesh>
        </group>
      ))}

      {/* ====== HINGED 3D FRONT HARDCOVER (Pivot on spine!) ====== */}
      <group ref={coverPivotRef} position={[-bookW / 2 - 0.04, 0, 0.145]}>
        <mesh position={[bookW / 2 + 0.04, 0, 0]} castShadow receiveShadow material={materials.leather}>
          <boxGeometry args={[bookW + 0.1, bookH + 0.1, 0.07]} />
        </mesh>
        {/* Front leather cover foil art */}
        <mesh position={[bookW / 2 + 0.04, 0, 0.038]}>
          <planeGeometry args={[bookW + 0.06, bookH + 0.06]} />
          <meshStandardMaterial map={coverTex} roughness={0.55} />
        </mesh>
        {/* Inside front cover = Spread 0 Left page (Chapter 01: Who I Am) */}
        <mesh position={[bookW / 2 + 0.04, 0, -0.038]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[bookW - 0.04, bookH - 0.04]} />
          <meshStandardMaterial map={pageTextures[0].left} roughness={0.84} />
        </mesh>
        {/* Brass corner protectors seated flush right on the cover corners */}
        <mesh position={[bookW + 0.015, bookH / 2 - 0.015, 0.002]} material={materials.gold}>
          <boxGeometry args={[0.13, 0.13, 0.076]} />
        </mesh>
        <mesh position={[bookW + 0.015, -bookH / 2 + 0.015, 0.002]} material={materials.gold}>
          <boxGeometry args={[0.13, 0.13, 0.076]} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Interactive 3D Hardcover Booklet:
 * - In Section 01: real 3D thick leather-bound booklet rotating gently with soft shadows
 * - Hover/Click -> Opens into a FULL-SCREEN interactive 3D open-book spread!
 * - Click Prev/Next (or arrow buttons) -> physically flips the 3D pages to split & show all your data!
 */
export function Booklet3D() {
  const [modalOpen, setModalOpen] = useState(false);
  const [spreadIndex, setSpreadIndex] = useState(0);

  useEffect(() => {
    const onKey = (e) => {
      if (!modalOpen) return;
      if (e.key === 'Escape') setModalOpen(false);
      if (e.key === 'ArrowRight') setSpreadIndex((i) => Math.min(SPREADS.length - 1, i + 1));
      if (e.key === 'ArrowLeft') setSpreadIndex((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen]);

  return (
    <div className="flex flex-col items-center">
      <span className="mb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-[#6E655B]">
        ARTIFACT_001 · 3D STORYBOOK
      </span>

      {/* Inline 3D Closed Hardcover Preview (Click or hover button to expand full-page!) */}
      <button
        type="button"
        onClick={() => {
          setSpreadIndex(0);
          setModalOpen(true);
        }}
        className="group relative h-[360px] w-full max-w-[340px] cursor-pointer overflow-hidden rounded-3xl transition-transform duration-300 hover:scale-[1.03]"
        aria-label="Open interactive 3D booklet"
      >
        <Canvas
          shadows
          dpr={[1, 1.85]}
          camera={{ position: [0, 0.25, 5.1], fov: 36 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            outputColorSpace: THREE.SRGBColorSpace,
          }}
        >
          <ambientLight intensity={0.95} />
          <directionalLight position={[-4, 6, 5]} intensity={2.0} castShadow color="#FFF6EA" />
          <Environment resolution={128} frames={1}>
            <Lightformer form="rect" intensity={1.8} color="#FFFFFF" position={[0, 6, 4]} scale={[10, 6, 1]} />
          </Environment>
          <BookletMesh isOpen={false} spreadIndex={0} interactive={false} />
          <ContactShadows position={[0, -1.65, 0]} opacity={0.32} scale={6} blur={2.4} far={4} />
        </Canvas>
      </button>

      <button
        type="button"
        onClick={() => {
          setSpreadIndex(0);
          setModalOpen(true);
        }}
        className="mt-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#F15A24] transition-opacity hover:opacity-75"
      >
        CLICK TO OPEN FULL BOOKLET ↗
      </button>

      {/* FULL-SCREEN INTERACTIVE 3D OPEN BOOKLET MODAL */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#F7F5EF]/95 backdrop-blur-xl"
          >
            {/* Top Bar */}
            <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-6 py-5 md:px-10">
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#6E655B]">
                BALA MURALI · ARCHIVE · SPREAD {spreadIndex + 1} / {SPREADS.length}
              </span>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full border border-[#171513]/15 bg-[#FCFBF8] px-5 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#171513] transition hover:border-[#F15A24] hover:text-[#F15A24]"
              >
                Close Book ×
              </button>
            </div>

            {/* Full-viewport 3D open flipping booklet */}
            <div className="h-full w-full">
              <Canvas
                shadows
                dpr={[1, 1.5]}
                camera={{
                  position: [0, 0.35, typeof window !== 'undefined' && window.innerWidth < 768 ? 9.2 : 5.4],
                  fov: 38,
                }}
                gl={{
                  antialias: true,
                  alpha: true,
                  powerPreference: 'high-performance',
                  toneMapping: THREE.ACESFilmicToneMapping,
                  outputColorSpace: THREE.SRGBColorSpace,
                }}
              >
                <ambientLight intensity={1.1} />
                <directionalLight position={[-4, 7, 6]} intensity={2.2} castShadow color="#FFF7EC" />
                <directionalLight position={[5, 3, 4]} intensity={0.85} color="#FFFFFF" />
                <Environment resolution={128} frames={1}>
                  <Lightformer form="rect" intensity={1.8} color="#FFFFFF" position={[0, 6, 4]} scale={[12, 6, 1]} />
                </Environment>
                <BookletMesh isOpen={true} spreadIndex={spreadIndex} interactive={true} />
                <ContactShadows position={[0, -1.75, 0]} opacity={0.28} scale={9} blur={2.6} far={4} />
              </Canvas>
            </div>

            {/* Bottom Page Turn Controls */}
            <div className="absolute bottom-8 z-10 flex items-center gap-4">
              <button
                type="button"
                disabled={spreadIndex === 0}
                onClick={() => setSpreadIndex((i) => Math.max(0, i - 1))}
                className="rounded-full border border-[#171513]/15 bg-[#FCFBF8] px-6 py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#171513] shadow-md transition hover:border-[#F15A24] hover:text-[#F15A24] disabled:cursor-not-allowed disabled:opacity-35"
              >
                ← Prev Page
              </button>
              <button
                type="button"
                disabled={spreadIndex === SPREADS.length - 1}
                onClick={() => setSpreadIndex((i) => Math.min(SPREADS.length - 1, i + 1))}
                className="rounded-full bg-[#F15A24] px-6 py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-white shadow-md transition hover:bg-[#ff6d38] disabled:cursor-not-allowed disabled:opacity-35"
              >
                Next Page →
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
