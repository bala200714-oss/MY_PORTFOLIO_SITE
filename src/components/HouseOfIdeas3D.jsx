import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, Html } from '@react-three/drei';
import { AnimatePresence, motion } from 'framer-motion';
import * as THREE from 'three';

/* =========================================================
   Room Content & Framed Wall Information
   ========================================================= */
const ROOMS = [
  {
    id: 'education',
    num: 'ROOM 01',
    label: 'EDUCATION',
    x: -3.25,
    accent: '#E86A2C',
    wallTint: '#F4EEE4',
    frames: [
      {
        id: 'edu-degree',
        title: 'B.Sc. Computer Science',
        subtitle: 'SACRED HEART COLLEGE · DINDIGUL',
        body: 'Pursuing B.Sc. Computer Science at Sacred Heart College of Arts and Science, Dindigul, affiliated with Madurai Kamaraj University. Building strong foundations in algorithms, programming, software engineering, and modern web technologies.',
      },
      {
        id: 'edu-core',
        title: 'Core Foundations',
        subtitle: 'JAVA · PYTHON · WEB',
        body: 'Focused on structured problem solving, data concepts, clean UI engineering, and turning classroom fundamentals into tactile, working digital products.',
      },
      {
        id: 'edu-mindset',
        title: 'Learning by Building',
        subtitle: 'ALWAYS CURIOUS',
        body: 'Every assignment, prototype, and late-night UI experiment adds another layer of craft. Curiosity is the engine behind every project in this house.',
      },
    ],
  },
  {
    id: 'craft',
    num: 'ROOM 02',
    label: 'MY CRAFT',
    x: 0.0,
    accent: '#F15A24',
    wallTint: '#F1EBE1',
    frames: [
      {
        id: 'craft-frontend',
        title: 'Frontend Engineering',
        subtitle: 'REACT · THREE.JS · MOTION',
        body: 'I specialize in combining clean React architecture with GSAP, Framer Motion, Lenis smooth scrolling, and interactive Three.js 3D scenes that feel intentional and responsive.',
      },
      {
        id: 'craft-design',
        title: 'Visual Storytelling',
        subtitle: 'TYPOGRAPHY · LIGHT · DEPTH',
        body: 'Strong interfaces live in the details: balanced editorial typography, believable lighting and shadow, tactile materials, and animations with a clear purpose.',
      },
      {
        id: 'craft-intern',
        title: 'OS2 Studio Internship',
        subtitle: 'JUN — JUL 2026',
        body: 'Offline Web Development Internship applying HTML5, CSS3, JavaScript, React.js, and responsive design workflows to real-world web interfaces.',
      },
    ],
  },
  {
    id: 'future',
    num: 'ROOM 03',
    label: 'THE FUTURE',
    x: 3.25,
    accent: '#D94F1E',
    wallTint: '#EFEAE2',
    frames: [
      {
        id: 'fut-fullstack',
        title: 'Full-Stack Mastery',
        subtitle: 'REACT · NODE.JS · MONGODB',
        body: 'Expanding beyond frontend craft into scalable APIs, databases, and complete production architectures demonstrated through CivicAI and task-management systems.',
      },
      {
        id: 'fut-3d',
        title: 'Spatial Web Worlds',
        subtitle: 'WEBGL · R3F · SHADERS',
        body: 'Pushing the web past flat templates into realistic, atmospheric, interactive 3D experiences that remain fast and accessible on desktop and mobile.',
      },
      {
        id: 'fut-collab',
        title: 'Open to Good Ideas',
        subtitle: 'LET\'S BUILD SOMETHING',
        body: 'Always excited to collaborate on ambitious creative web projects, internships, and developer teams that care deeply about design and engineering quality.',
      },
    ],
  },
];

/* =========================================================
   Procedural PBR Textures (Wood Grain, Plaster, Floor, Wall Frames)
   ========================================================= */
function createWoodTextures(size = 512) {
  const albedo = document.createElement('canvas');
  const bump = document.createElement('canvas');
  albedo.width = bump.width = size;
  albedo.height = bump.height = size;
  const actx = albedo.getContext('2d');
  const bctx = bump.getContext('2d');

  const g = actx.createLinearGradient(0, 0, size, 0);
  g.addColorStop(0, '#5E3820');
  g.addColorStop(0.28, '#875434');
  g.addColorStop(0.54, '#6A4024');
  g.addColorStop(0.8, '#95603C');
  g.addColorStop(1, '#4E2E19');
  actx.fillStyle = g;
  actx.fillRect(0, 0, size, size);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 200; i++) {
    const x = Math.random() * size;
    const amp = 2 + Math.random() * 6;
    const phase = Math.random() * Math.PI * 2;
    actx.beginPath();
    bctx.beginPath();
    actx.moveTo(x, 0);
    bctx.moveTo(x, 0);
    for (let y = 0; y <= size; y += 16) {
      const dx = Math.sin(y * 0.015 + phase) * amp;
      actx.lineTo(x + dx, y);
      bctx.lineTo(x + dx, y);
    }
    actx.strokeStyle =
      Math.random() > 0.45
        ? `rgba(34, 18, 8, ${0.06 + Math.random() * 0.14})`
        : `rgba(210, 155, 110, ${0.04 + Math.random() * 0.08})`;
    actx.lineWidth = 0.8 + Math.random() * 2.2;
    actx.stroke();

    bctx.strokeStyle = 'rgba(40,40,40,0.22)';
    bctx.lineWidth = 1.2;
    bctx.stroke();
  }

  const map = new THREE.CanvasTexture(albedo);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = 8;

  return { map, bumpMap };
}

function createPlasterTexture(size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#F2EDE4';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 4000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const s = 1 + Math.random() * 4;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,254,250,0.08)' : 'rgba(170,154,132,0.06)';
    ctx.fillRect(x, y, s, s);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

function createFrameArtTexture(frame, accent) {
  const w = 768;
  const h = 960;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  // Crisp warm museum matte paper background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  // Subtle double gallery border
  ctx.strokeStyle = 'rgba(23,21,19,0.16)';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, w - 72, h - 72);

  // Orange accent bar
  ctx.fillStyle = accent;
  ctx.fillRect(78, 96, 88, 9);

  // Subtitle kicker (bolder & larger)
  ctx.fillStyle = '#4A4239';
  ctx.font = '700 24px "DM Mono", monospace';
  ctx.fillText(frame.subtitle, 78, 160);

  // Title (bold, large, crisp)
  ctx.fillStyle = '#110F0D';
  ctx.font = '800 66px "Space Grotesk", Arial, sans-serif';
  const words = frame.title.split(' ');
  let line = '';
  let y = 264;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > w - 156) {
      ctx.fillText(line, 78, y);
      line = word;
      y += 78;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 78, y);

  // Body preview text (larger & darker for instant legibility)
  ctx.fillStyle = '#2B251F';
  ctx.font = '600 30px "DM Sans", Arial, sans-serif';
  const bWords = frame.body.split(' ');
  line = '';
  y += 88;
  for (const word of bWords) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > w - 156) {
      ctx.fillText(line, 78, y);
      line = word;
      y += 46;
      if (y > h - 165) break;
    } else {
      line = test;
    }
  }
  if (line && y <= h - 165) ctx.fillText(line, 78, y);

  // Footer CTA inside the frame
  ctx.fillStyle = accent;
  ctx.font = '700 26px "DM Mono", monospace';
  ctx.fillText('CLICK TO READ ↗', 78, h - 86);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/* =========================================================
   Single Realistic Framed Wall Artwork Inside the House Room
   ========================================================= */
function WallFrame({ frame, position, rotation = [0, 0, 0], accent, frameMat, brassMat, onSelect }) {
  const [hovered, setHovered] = useState(false);
  const artTex = useMemo(() => createFrameArtTexture(frame, accent), [frame, accent]);

  useEffect(() => () => artTex.dispose(), [artTex]);

  return (
    <group
      position={position}
      rotation={rotation}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(frame);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'default';
      }}
      scale={hovered ? 1.04 : 1}
    >
      {/* Outer dark walnut molded frame (larger & clearer) */}
      <mesh castShadow material={frameMat}>
        <boxGeometry args={[1.82, 2.24, 0.09]} />
      </mesh>
      {/* Inner brass fillet trim */}
      <mesh position={[0, 0, 0.028]} material={brassMat}>
        <boxGeometry args={[1.66, 2.08, 0.045]} />
      </mesh>
      {/* Printed museum artwork canvas */}
      <mesh position={[0, 0, 0.056]}>
        <planeGeometry args={[1.58, 2.0]} />
        <meshStandardMaterial
          map={artTex}
          roughness={0.45}
          emissive="#FFFFFF"
          emissiveIntensity={hovered ? 0.22 : 0.08}
        />
      </mesh>
    </group>
  );
}

/* =========================================================
   Realistic Architectural Door + Frame + Sconce + Interior House Room
   ========================================================= */
function DoorAssembly({
  room,
  isOpen,
  isActive,
  onEnterRoom,
  onSelectFrame,
  mats,
}) {
  const doorPivotRef = useRef();
  const [hovered, setHovered] = useState(false);

  // Smooth physical door swing inward (hinged on left jamb)
  useFrame((_, delta) => {
    if (!doorPivotRef.current) return;
    const targetRot = isOpen ? -1.48 : hovered ? -0.14 : 0;
    doorPivotRef.current.rotation.y = THREE.MathUtils.damp(
      doorPivotRef.current.rotation.y,
      targetRot,
      4.2,
      Math.min(delta, 0.05)
    );
  });

  const doorW = 1.62;
  const doorH = 3.04;

  return (
    <group position={[room.x, 0, 0]}>
      {/* Warm architectural stone threshold step at base */}
      <mesh position={[0, 0.05, 0.14]} receiveShadow castShadow material={mats.stone}>
        <boxGeometry args={[1.86, 0.1, 0.56]} />
      </mesh>

      {/* Deep outer molded architrave door jamb casing */}
      {/* Left jamb */}
      <mesh position={[-0.90, doorH / 2 + 0.08, 0.04]} castShadow receiveShadow material={mats.frameWood}>
        <boxGeometry args={[0.2, doorH + 0.16, 0.34]} />
      </mesh>
      {/* Right jamb */}
      <mesh position={[0.90, doorH / 2 + 0.08, 0.04]} castShadow receiveShadow material={mats.frameWood}>
        <boxGeometry args={[0.2, doorH + 0.16, 0.34]} />
      </mesh>
      {/* Top lintel header molding */}
      <mesh position={[0, doorH + 0.22, 0.07]} castShadow receiveShadow material={mats.frameWood}>
        <boxGeometry args={[2.16, 0.22, 0.44]} />
      </mesh>
      {/* Brass room plaque mounted above doorway */}
      <mesh position={[0, doorH + 0.52, 0.05]} material={mats.brass}>
        <boxGeometry args={[0.92, 0.22, 0.04]} />
      </mesh>
      <Html
        position={[0, doorH + 0.52, 0.08]}
        center
        distanceFactor={8}
        style={{ pointerEvents: 'none', opacity: isActive ? 0 : 1, transition: 'opacity 0.3s' }}
      >
        <div className="whitespace-nowrap font-mono text-[9px] font-semibold tracking-[0.2em] text-[#2A190D]">
          {room.num}
        </div>
      </Html>

      {/* Exterior wall sconce mounted beside each door casting warm glow */}
      <group position={[1.18, 2.05, 0.12]}>
        <mesh material={mats.brass}>
          <boxGeometry args={[0.12, 0.34, 0.1]} />
        </mesh>
        <mesh position={[0, 0.19, 0.06]} material={mats.sconceBulb}>
          <boxGeometry args={[0.14, 0.12, 0.12]} />
        </mesh>
        <pointLight
          position={[0, 0.16, 0.28]}
          intensity={3.8}
          distance={5.5}
          decay={2}
          color="#FFD19B"
        />
      </group>

      {/* ====== HINGED 3D REAL WOODEN DOOR LEAF (Pivot on LEFT jamb) ====== */}
      <group
        ref={doorPivotRef}
        position={[-doorW / 2, 0.1, 0.08]}
        onClick={(e) => {
          e.stopPropagation();
          onEnterRoom(room.id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (!isActive) {
            setHovered(true);
            document.body.style.cursor = 'pointer';
          }
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'default';
        }}
      >
        {/* Main thick solid oak slab */}
        <mesh position={[doorW / 2, doorH / 2, 0]} castShadow receiveShadow material={mats.doorWood}>
          <boxGeometry args={[doorW, doorH, 0.1]} />
        </mesh>

        {/* Three horizontal shaker rails + two vertical stiles creating deep realistic molding */}
        {[-0.08, 0.92, -0.96].map((ry, i) => (
          <mesh key={i} position={[doorW / 2, doorH / 2 + ry, 0.055]} material={mats.frameWood}>
            <boxGeometry args={[1.08, 0.09, 0.03]} />
          </mesh>
        ))}

        {/* Raised upper beveled panel */}
        <mesh position={[doorW / 2, doorH * 0.66, 0.055]} castShadow material={mats.doorPanel}>
          <boxGeometry args={[0.96, 0.92, 0.032]} />
        </mesh>
        <mesh position={[doorW / 2, doorH * 0.66, 0.072]} material={mats.doorWood}>
          <boxGeometry args={[0.84, 0.78, 0.022]} />
        </mesh>

        {/* Raised lower beveled panel */}
        <mesh position={[doorW / 2, doorH * 0.25, 0.055]} castShadow material={mats.doorPanel}>
          <boxGeometry args={[0.96, 0.86, 0.032]} />
        </mesh>
        <mesh position={[doorW / 2, doorH * 0.25, 0.072]} material={mats.doorWood}>
          <boxGeometry args={[0.84, 0.72, 0.022]} />
        </mesh>

        {/* 3 Real brass hinge barrels on the left edge */}
        {[0.45, 1.35, 2.25].map((hy, idx) => (
          <mesh key={idx} position={[0.02, hy, 0.06]} material={mats.brass}>
            <cylinderGeometry args={[0.026, 0.026, 0.14, 16]} />
          </mesh>
        ))}

        {/* Turned brass backplate + architectural lever handle + keyhole */}
        <group position={[doorW - 0.18, 1.18, 0.065]}>
          <mesh material={mats.brass}>
            <boxGeometry args={[0.09, 0.28, 0.02]} />
          </mesh>
          {/* Lever stem */}
          <mesh position={[0, 0.04, 0.045]} rotation={[Math.PI / 2, 0, 0]} material={mats.brass}>
            <cylinderGeometry args={[0.022, 0.022, 0.09, 16]} />
          </mesh>
          {/* Lever grip bar */}
          <mesh position={[-0.075, 0.04, 0.08]} rotation={[0, 0, Math.PI / 2]} material={mats.brass}>
            <cylinderGeometry args={[0.018, 0.018, 0.18, 16]} />
          </mesh>
          {/* Dark keyhole */}
          <mesh position={[0, -0.07, 0.014]}>
            <cylinderGeometry args={[0.012, 0.012, 0.01, 12]} />
            <meshBasicMaterial color="#17120E" />
          </mesh>
        </group>

        {/* Subtle label below handle when outside */}
        <Html
          position={[doorW / 2, -0.26, 0.12]}
          center
          distanceFactor={8}
          style={{ pointerEvents: 'none', opacity: isActive ? 0 : 1, transition: 'opacity 0.25s' }}
        >
          <div className="whitespace-nowrap rounded-full bg-[#171513]/85 px-3 py-1 font-mono text-[9px] uppercase tracking-[0.2em] text-[#FCFBF8]">
            {room.label} ↗
          </div>
        </Html>
      </group>

      {/* ====== INTERIOR HOUSE ROOM (Mounted ONLY for the active open room -> ZERO overlapping walls or clipping frames!) ====== */}
      {isOpen && (
        <group position={[0, 0, -4.2]}>
          {/* Interior warm oak floor */}
          <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={mats.interiorFloor}>
            <planeGeometry args={[10.4, 8.6]} />
          </mesh>
          {/* Ceiling */}
          <mesh position={[0, 4.65, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.plaster}>
            <planeGeometry args={[10.4, 8.6]} />
          </mesh>
          {/* Bright gallery lighting illuminating all 3 wall frames crisply */}
          <pointLight position={[0, 3.85, -0.8]} intensity={28} distance={16} decay={2} color="#FFF9F0" />
          {/* Back wall */}
          <mesh position={[0, 2.32, -4.25]} receiveShadow>
            <boxGeometry args={[10.4, 4.7, 0.14]} />
            <meshStandardMaterial color={room.wallTint} roughness={0.86} />
          </mesh>
          {/* Left wall */}
          <mesh position={[-5.15, 2.32, 0]} receiveShadow>
            <boxGeometry args={[0.14, 4.7, 8.6]} />
            <meshStandardMaterial color={room.wallTint} roughness={0.86} />
          </mesh>
          {/* Right wall */}
          <mesh position={[5.15, 2.32, 0]} receiveShadow>
            <boxGeometry args={[0.14, 4.7, 8.6]} />
            <meshStandardMaterial color={room.wallTint} roughness={0.86} />
          </mesh>
          {/* Wooden baseboard skirting */}
          <mesh position={[0, 0.14, -4.16]} material={mats.frameWood}>
            <boxGeometry args={[10.2, 0.28, 0.05]} />
          </mesh>

          {/* ====== 3 GENEROUSLY SPACED, CRYSTAL-CLEAR FRAMED PLAQUES ====== */}
          <WallFrame
            frame={room.frames[0]}
            position={[-2.65, 2.15, -4.1]}
            accent={room.accent}
            frameMat={mats.frameWood}
            brassMat={mats.brass}
            onSelect={onSelectFrame}
          />
          <WallFrame
            frame={room.frames[1]}
            position={[0.0, 2.15, -4.1]}
            accent={room.accent}
            frameMat={mats.frameWood}
            brassMat={mats.brass}
            onSelect={onSelectFrame}
          />
          <WallFrame
            frame={room.frames[2]}
            position={[2.65, 2.15, -4.1]}
            accent={room.accent}
            frameMat={mats.frameWood}
            brassMat={mats.brass}
            onSelect={onSelectFrame}
          />
        </group>
      )}
    </group>
  );
}

/* Camera Controller Flying Smoothly From Outside -> Through Door -> Inside Room */
function HouseCameraRig({ activeRoomId }) {
  const lookTarget = useMemo(() => new THREE.Vector3(0, 1.55, 0), []);
  const desiredPos = useMemo(() => new THREE.Vector3(0, 1.85, 8.2), []);
  const desiredLook = useMemo(() => new THREE.Vector3(0, 1.55, 0), []);

  useFrame(({ camera, size }, delta) => {
    const dt = Math.min(delta, 0.05);
    const activeRoom = ROOMS.find((r) => r.id === activeRoomId);
    const isNarrow = size.width < 768;

    if (activeRoom) {
      // Pull back cleanly on narrow phones so ALL 3 crisp wall frames remain visible!
      desiredPos.set(activeRoom.x, 2.1, isNarrow ? 1.4 : -1.6);
      desiredLook.set(activeRoom.x, 2.12, -8.3);
    } else {
      desiredPos.set(0, 2.05, isNarrow ? 11.4 : 7.35);
      desiredLook.set(0, 1.72, 0);
    }

    camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredPos.x, 3.2, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredPos.y, 3.2, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredPos.z, 2.8, dt);

    lookTarget.x = THREE.MathUtils.damp(lookTarget.x, desiredLook.x, 3.6, dt);
    lookTarget.y = THREE.MathUtils.damp(lookTarget.y, desiredLook.y, 3.6, dt);
    lookTarget.z = THREE.MathUtils.damp(lookTarget.z, desiredLook.z, 3.6, dt);

    camera.lookAt(lookTarget);
  });

  return null;
}

function HouseScene({ activeRoomId, onEnterRoom, onSelectFrame }) {
  const { mats, cleanup } = useMemo(() => {
    const wood = createWoodTextures(512);
    const plasterTex = createPlasterTexture(512);

    const materials = {
      plaster: new THREE.MeshStandardMaterial({
        color: '#F3EDE3',
        map: plasterTex,
        roughness: 0.88,
        metalness: 0.02,
      }),
      stone: new THREE.MeshStandardMaterial({
        color: '#DCD4C8',
        roughness: 0.62,
        metalness: 0.04,
      }),
      interiorFloor: new THREE.MeshStandardMaterial({
        color: '#B8926E',
        map: wood.map,
        roughness: 0.52,
        metalness: 0.04,
      }),
      doorWood: new THREE.MeshStandardMaterial({
        color: '#FFFFFF',
        map: wood.map,
        bumpMap: wood.bumpMap,
        bumpScale: 0.035,
        roughness: 0.42,
        metalness: 0.05,
      }),
      doorPanel: new THREE.MeshStandardMaterial({
        color: '#E6D6C6',
        map: wood.map,
        bumpMap: wood.bumpMap,
        bumpScale: 0.028,
        roughness: 0.38,
        metalness: 0.05,
      }),
      frameWood: new THREE.MeshStandardMaterial({
        color: '#462A18',
        roughness: 0.4,
        metalness: 0.06,
      }),
      brass: new THREE.MeshStandardMaterial({
        color: '#CFA156',
        roughness: 0.24,
        metalness: 0.88,
      }),
      sconceBulb: new THREE.MeshStandardMaterial({
        color: '#FFF4DF',
        emissive: '#FFC985',
        emissiveIntensity: 1.6,
        roughness: 0.2,
      }),
    };

    return {
      mats: materials,
      cleanup: () => {
        wood.map.dispose();
        wood.bumpMap.dispose();
        plasterTex.dispose();
        Object.values(materials).forEach((m) => m.dispose());
      },
    };
  }, []);

  useEffect(() => cleanup, [cleanup]);

  return (
    <>
      <color attach="background" args={['#EFEAE0']} />
      <fog attach="fog" args={['#EFEAE0', 12, 26]} />

      <hemisphereLight args={['#FFFFFF', '#D5C7B4', 1.25]} />
      <directionalLight
        position={[-6, 9, 8]}
        intensity={2.1}
        color="#FFF5E8"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={6}
        shadow-camera-bottom={-3}
        shadow-bias={-0.0003}
      />

      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.0} color="#FFFFFF" position={[0, 8, 6]} scale={[16, 6, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#FFE5C8" position={[-8, 3, 2]} scale={[6, 6, 1]} />
      </Environment>

      {/* Exterior architectural plaster hallway floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2.5]} receiveShadow material={mats.stone}>
        <planeGeometry args={[26, 12]} />
      </mesh>

      {/* Architectural facade wall segments BETWEEN the three doorways (real open cutouts!) */}
      <mesh position={[-5.95, 2.1, 0]} receiveShadow castShadow material={mats.plaster}>
        <boxGeometry args={[3.9, 4.2, 0.3]} />
      </mesh>
      <mesh position={[-1.62, 2.1, 0]} receiveShadow castShadow material={mats.plaster}>
        <boxGeometry args={[1.76, 4.2, 0.3]} />
      </mesh>
      <mesh position={[1.62, 2.1, 0]} receiveShadow castShadow material={mats.plaster}>
        <boxGeometry args={[1.76, 4.2, 0.3]} />
      </mesh>
      <mesh position={[5.95, 2.1, 0]} receiveShadow castShadow material={mats.plaster}>
        <boxGeometry args={[3.9, 4.2, 0.3]} />
      </mesh>
      {/* Continuous top plaster wall lintel across all doorways */}
      <mesh position={[0, 3.85, 0]} receiveShadow castShadow material={mats.plaster}>
        <boxGeometry args={[16, 1.35, 0.3]} />
      </mesh>

      {/* Exterior wooden baseboard skirting */}
      <mesh position={[0, 0.08, 0.16]} material={mats.frameWood}>
        <boxGeometry args={[16, 0.16, 0.04]} />
      </mesh>

      {/* All 3 Realistic Doors + Their Walk-In Interior Gallery Rooms */}
      {ROOMS.map((room) => (
        <DoorAssembly
          key={room.id}
          room={room}
          isOpen={activeRoomId === room.id}
          isActive={Boolean(activeRoomId)}
          onEnterRoom={onEnterRoom}
          onSelectFrame={onSelectFrame}
          mats={mats}
        />
      ))}

      <HouseCameraRig activeRoomId={activeRoomId} />
    </>
  );
}

/**
 * Interactive 3D House of Ideas:
 * - Real multi-panel wooden doors with brass handles, hinges, casings & warm wall sconces
 * - Click any door -> swings open -> camera enters straight INSIDE the house room!
 * - Inside the room -> 3 clickable framed wall plaques revealing Bala's portfolio stories
 * - Clean "Exit Room" button flies smoothly back out through the doorway & closes the door
 */
export function HouseOfIdeas3D() {
  const [activeRoomId, setActiveRoomId] = useState(null);
  const [selectedFrame, setSelectedFrame] = useState(null);
  const activeRoom = ROOMS.find((r) => r.id === activeRoomId);

  return (
    <div className="relative">
      <div className="relative h-[74vh] min-h-[500px] w-full overflow-hidden rounded-3xl border border-[#171513]/10 bg-[#EFEAE0] shadow-[0_36px_90px_-28px_rgba(23,21,19,0.22)]">
        <Canvas
          shadows="percentage"
          dpr={[1, 1.45]}
          camera={{ position: [0, 1.9, 8.4], fov: 42, near: 0.1, far: 45 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.06,
            outputColorSpace: THREE.SRGBColorSpace,
          }}
        >
          <HouseScene
            activeRoomId={activeRoomId}
            onEnterRoom={(id) => setActiveRoomId(id)}
            onSelectFrame={(frame) => setSelectedFrame(frame)}
          />
        </Canvas>

        {/* Top overlay HUD inside the house canvas */}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-5 md:p-7">
          {activeRoom ? (
            <button
              type="button"
              onClick={() => {
                setSelectedFrame(null);
                setActiveRoomId(null);
              }}
              className="pointer-events-auto rounded-full border border-[#171513]/15 bg-[#FCFBF8]/90 px-5 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#171513] shadow-lg backdrop-blur-md transition hover:border-[#F15A24] hover:text-[#F15A24]"
            >
              ← Exit {activeRoom.label}
            </button>
          ) : (
            <span className="rounded-full bg-[#FCFBF8]/80 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#6E655B] backdrop-blur-md">
              Click any door to step inside
            </span>
          )}

          {activeRoom && (
            <span className="rounded-full bg-[#171513]/80 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#FCFBF8] backdrop-blur-md">
              Click a framed plaque on the wall
            </span>
          )}
        </div>
      </div>

      {/* Close-up Reading Modal when clicking a Framed Wall Plaque inside the room */}
      <AnimatePresence>
        {selectedFrame && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedFrame(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.96 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg rounded-3xl border-[6px] border-[#462A18] bg-[#FCFBF8] p-8 shadow-2xl md:p-10"
            >
              <button
                type="button"
                onClick={() => setSelectedFrame(null)}
                aria-label="Close frame"
                className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-[#171513]/15 text-xl text-[#171513] transition hover:border-[#F15A24] hover:text-[#F15A24]"
              >
                ×
              </button>
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#F15A24]">
                {selectedFrame.subtitle}
              </span>
              <h3 className="mt-3 font-editorial text-4xl leading-tight text-[#171513]">
                {selectedFrame.title}
              </h3>
              <p className="mt-5 text-sm leading-relaxed text-[#3D3731] md:text-base">
                {selectedFrame.body}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
