import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';

const BOARD_DATA = [
  {
    id: 'education-panel',
    index: 'NOTE / 01',
    titleLine1: 'THE',
    titleLine2: 'LEARNER',
    action: 'EDUCATION ↗',
    x: -2.85,
    baseY: 0.25,
    cordLen: 2.35,
  },
  {
    id: 'craft-panel',
    index: 'NOTE / 02',
    titleLine1: 'THE',
    titleLine2: 'MAKER',
    action: 'MY APPROACH ↗',
    x: 0.0,
    baseY: -0.35,
    cordLen: 2.95,
  },
  {
    id: 'future-panel',
    index: 'NOTE / 03',
    titleLine1: 'THE',
    titleLine2: 'NEXT',
    action: "WHAT'S AHEAD ↗",
    x: 2.85,
    baseY: 0.05,
    cordLen: 2.55,
  },
];

function createBoardTexture(board) {
  const w = 512;
  const h = 600;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  // Warm matte ivory board face
  ctx.fillStyle = '#FCFBF8';
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural border
  ctx.strokeStyle = 'rgba(23,21,19,0.12)';
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, w - 40, h - 40);

  // Orange accent bar
  ctx.fillStyle = '#F15A24';
  ctx.fillRect(48, 62, 54, 6);

  // Note index
  ctx.fillStyle = '#6E655B';
  ctx.font = '500 22px "DM Mono", monospace';
  ctx.fillText(board.index, 48, 114);

  // Bold editorial title
  ctx.fillStyle = '#171513';
  ctx.font = '900 84px "Anton", Impact, sans-serif';
  ctx.fillText(board.titleLine1, 46, 265);
  ctx.fillText(board.titleLine2, 46, 355);

  // Bottom divider & CTA
  ctx.fillStyle = 'rgba(23,21,19,0.12)';
  ctx.fillRect(48, h - 110, w - 96, 2);

  ctx.fillStyle = '#171513';
  ctx.font = '500 20px "DM Mono", monospace';
  ctx.fillText(board.action, 48, h - 62);

  ctx.fillStyle = '#F15A24';
  ctx.font = '700 28px Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('✳', w - 48, h - 59);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Single Physically Hanging 3D Board:
 * - Suspended by a real vertical brass/steel cord from a ceiling mounting bracket
 * - Pull sideways OR downward -> cord physically stretches & board swings
 * - Release -> elastic spring bounce (vertical) + 3D pendulum swing + natural Y twist!
 * - Quick click opens the matching portfolio detail modal
 */
function HangingBoard3D({ board, index, mats, onOpen }) {
  const pivotRef = useRef();
  const boardGroupRef = useRef();
  const cordRef = useRef();
  const faceTex = useMemo(() => createBoardTexture(board), [board]);

  const physics = useRef({
    angZ: 0,
    velZ: 0,
    angY: 0,
    velY: 0,
    pullY: 0,
    velPullY: 0,
    dragging: false,
    moved: false,
    startX: 0,
    startY: 0,
  });

  const [hovered, setHovered] = useState(false);

  useEffect(() => () => faceTex.dispose(), [faceTex]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    const p = physics.current;

    if (!p.dragging) {
      // Gentle living breeze target
      const breezeZ = Math.sin(t * 0.65 + index * 1.9) * 0.028;
      const breezeY = Math.cos(t * 0.48 + index * 1.3) * 0.055;

      // Damped harmonic pendulum & vertical bungee spring
      const kSwing = 32;
      const cSwing = 3.2;
      p.velZ += ((breezeZ - p.angZ) * kSwing - p.velZ * cSwing) * dt;
      p.angZ += p.velZ * dt;

      const kTwist = 24;
      const cTwist = 2.8;
      p.velY += ((breezeY - p.angY) * kTwist - p.velY * cTwist) * dt;
      p.angY += p.velY * dt;

      const kBounce = 58;
      const cBounce = 4.6;
      p.velPullY += ((0 - p.pullY) * kBounce - p.velPullY * cBounce) * dt;
      p.pullY += p.velPullY * dt;
    }

    const totalLen = Math.max(1.2, board.cordLen + p.pullY);

    if (pivotRef.current) {
      pivotRef.current.rotation.z = p.angZ;
      pivotRef.current.rotation.y = p.angY;
    }

    if (cordRef.current) {
      cordRef.current.scale.y = totalLen / board.cordLen;
      cordRef.current.position.y = -totalLen / 2;
    }

    if (boardGroupRef.current) {
      boardGroupRef.current.position.y = -totalLen - 0.92;
      const s = hovered && !p.dragging ? 1.03 : 1.0;
      boardGroupRef.current.scale.setScalar(
        THREE.MathUtils.damp(boardGroupRef.current.scale.x, s, 8, dt)
      );
    }
  });

  const onPointerDown = (e) => {
    e.stopPropagation();
    const p = physics.current;
    p.dragging = true;
    p.moved = false;
    p.startX = e.clientX;
    p.startY = e.clientY;
    p.velZ = 0;
    p.velY = 0;
    p.velPullY = 0;
    document.body.style.cursor = 'grabbing';

    const onMove = (ev) => {
      const dx = ev.clientX - p.startX;
      const dy = ev.clientY - p.startY;
      if (Math.abs(dx) + Math.abs(dy) > 6) p.moved = true;
      p.angZ = Math.max(-0.55, Math.min(0.55, dx * 0.0028));
      p.angY = Math.max(-0.75, Math.min(0.75, dx * 0.0038));
      p.pullY = Math.max(-0.35, Math.min(1.05, dy * 0.0055));
    };

    const onUp = () => {
      p.dragging = false;
      // Add subtle energetic snap impulse proportional to pull displacement
      p.velZ = -p.angZ * 2.1;
      p.velY = -p.angY * 2.2;
      p.velPullY = -p.pullY * 4.0;
      document.body.style.cursor = 'default';
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
  };

  const ceilingY = 2.65;

  return (
    <group position={[board.x, ceilingY, 0]}>
      {/* Ceiling brass mounting canopy */}
      <mesh position={[0, -0.03, 0]} material={mats.brass}>
        <cylinderGeometry args={[0.14, 0.14, 0.08, 24]} />
      </mesh>

      {/* Swinging pendulum pivot directly at ceiling anchor */}
      <group ref={pivotRef}>
        {/* Physical braided brass/steel hanging cord */}
        <mesh ref={cordRef} position={[0, -board.cordLen / 2, 0]} material={mats.cord}>
          <cylinderGeometry args={[0.016, 0.016, board.cordLen, 10]} />
        </mesh>

        {/* Board Assembly hanging from cord tip */}
        <group
          ref={boardGroupRef}
          position={[0, -board.cordLen - 0.92, 0]}
          onPointerDown={onPointerDown}
          onClick={(e) => {
            e.stopPropagation();
            if (!physics.current.moved) onOpen(board.id);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
            if (!physics.current.dragging) document.body.style.cursor = 'grab';
          }}
          onPointerOut={() => {
            setHovered(false);
            if (!physics.current.dragging) document.body.style.cursor = 'default';
          }}
        >
          {/* Brass eyelet ring attaching board to cord */}
          <mesh position={[0, 1.01, 0]} material={mats.brass}>
            <torusGeometry args={[0.075, 0.018, 12, 24]} />
          </mesh>

          {/* Outer thick beveled walnut/graphite frame */}
          <mesh castShadow receiveShadow material={mats.frame}>
            <boxGeometry args={[1.68, 1.98, 0.12]} />
          </mesh>

          {/* Orange side accent stripe inside board thickness */}
          <mesh position={[0, 0, -0.01]} material={mats.orangeTrim}>
            <boxGeometry args={[1.7, 2.0, 0.04]} />
          </mesh>

          {/* Front printed ivory archival face */}
          <mesh position={[0, 0, 0.064]}>
            <planeGeometry args={[1.56, 1.86]} />
            <meshStandardMaterial
              map={faceTex}
              roughness={0.58}
              emissive={hovered ? '#FFF5E8' : '#000000'}
              emissiveIntensity={hovered ? 0.12 : 0}
            />
          </mesh>

          {/* Back face in warm matte graphite */}
          <mesh position={[0, 0, -0.064]} rotation={[0, Math.PI, 0]} material={mats.backFace}>
            <planeGeometry args={[1.56, 1.86]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function HangingScene({ onOpen }) {
  const isSmall = typeof window !== 'undefined' && window.innerWidth < 768;
  const { mats, cleanup } = useMemo(() => {
    const materials = {
      rail: new THREE.MeshStandardMaterial({ color: '#2B2622', metalness: 0.72, roughness: 0.34 }),
      brass: new THREE.MeshStandardMaterial({ color: '#CFA156', metalness: 0.88, roughness: 0.24 }),
      cord: new THREE.MeshStandardMaterial({ color: '#C97B4B', metalness: 0.55, roughness: 0.38 }),
      frame: new THREE.MeshStandardMaterial({ color: '#2B2622', metalness: 0.25, roughness: 0.45 }),
      orangeTrim: new THREE.MeshStandardMaterial({ color: '#F15A24', roughness: 0.3, metalness: 0.15 }),
      backFace: new THREE.MeshStandardMaterial({ color: '#1F1B18', roughness: 0.65 }),
    };
    return {
      mats: materials,
      cleanup: () => Object.values(materials).forEach((m) => m.dispose()),
    };
  }, []);

  useEffect(() => cleanup, [cleanup]);

  return (
    <>
      <ambientLight intensity={1.1} />
      <directionalLight
        position={[-5, 7, 7]}
        intensity={2.2}
        color="#FFF6EA"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[6, 3, -3]} intensity={0.75} color="#FFFFFF" />

      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={1.8} color="#FFFFFF" position={[0, 6, 4]} scale={[14, 5, 1]} />
        <Lightformer form="rect" intensity={1.0} color="#FFE4C8" position={[-6, 2, 2]} scale={[6, 6, 1]} />
      </Environment>

      {/* Architectural ceiling suspension rail holding all 3 boards */}
      <mesh position={[0, 2.7, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.rail}>
        <cylinderGeometry args={[0.045, 0.045, 11.2, 20]} />
      </mesh>

      {BOARD_DATA.map((board, idx) => (
        <HangingBoard3D
          key={board.id}
          board={board}
          index={idx}
          mats={mats}
          onOpen={onOpen}
        />
      ))}

      <ContactShadows position={[0, -2.65, 0]} opacity={0.22} scale={12} blur={2.8} far={6} />
    </>
  );
}

/**
 * Interactive 3D Hanging Boards Section:
 * Pull any board left, right, or straight down -> elastic spring bounce & 3D pendulum swing!
 * Click quickly to open the note detail modal.
 */
export function HangingBoards3D({ onOpenPanel }) {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  return (
    <div className="relative h-[420px] w-full overflow-hidden rounded-3xl sm:h-[500px] md:h-[600px]">
      <Canvas
        shadows
        dpr={[1, 1.45]}
        camera={{ position: [0, -0.1, isMobile ? 12.2 : 8.6], fov: isMobile ? 44 : 40, near: 0.1, far: 40 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
      >
        <HangingScene onOpen={onOpenPanel} />
      </Canvas>
      <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
        <span className="rounded-full bg-[#FCFBF8]/80 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#6E655B] backdrop-blur-md">
          Pull any 3D board to swing &amp; bounce · Click to read
        </span>
      </div>
    </div>
  );
}
