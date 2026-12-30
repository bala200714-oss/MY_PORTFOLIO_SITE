import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls, MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Generates procedural cracked dark basalt/obsidian armor PBR textures
 * matching the weathered stone-metal surface of the reference BM sculpture.
 */
function createCrackedArmorTextures(size = 512) {
  const albedo = document.createElement('canvas');
  const bump = document.createElement('canvas');
  albedo.width = bump.width = size;
  albedo.height = bump.height = size;
  const actx = albedo.getContext('2d');
  const bctx = bump.getContext('2d');

  actx.fillStyle = '#26292E';
  actx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  // Subtle metallic micro-grain & tonal patches
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 8 + Math.random() * 44;
    const shade = 26 + Math.floor(Math.random() * 34);
    const g = actx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${shade}, ${shade + 2}, ${shade + 5}, 0.24)`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    actx.fillStyle = g;
    actx.fillRect(x - r, y - r, r * 2, r * 2);

    const bShade = 95 + Math.floor(Math.random() * 75);
    const bg = bctx.createRadialGradient(x, y, 0, x, y, r);
    bg.addColorStop(0, `rgba(${bShade},${bShade},${bShade},0.22)`);
    bg.addColorStop(1, 'rgba(128,128,128,0)');
    bctx.fillStyle = bg;
    bctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Sharp angular stone-metal fracture lines
  const drawCrack = (sx, sy, len, angle, depth) => {
    let x = sx;
    let y = sy;
    actx.beginPath();
    bctx.beginPath();
    actx.moveTo(x, y);
    bctx.moveTo(x, y);
    const steps = 6 + Math.floor(Math.random() * 6);
    for (let i = 0; i < steps; i++) {
      angle += (Math.random() - 0.5) * 0.9;
      x += Math.cos(angle) * (len / steps);
      y += Math.sin(angle) * (len / steps);
      actx.lineTo(x, y);
      bctx.lineTo(x, y);
    }
    actx.strokeStyle = `rgba(10, 11, 13, ${0.55 - depth * 0.15})`;
    actx.lineWidth = Math.max(1, 2.6 - depth * 0.7);
    actx.stroke();

    bctx.strokeStyle = `rgba(18, 18, 18, ${0.75 - depth * 0.2})`;
    bctx.lineWidth = Math.max(1, 3.0 - depth * 0.7);
    bctx.stroke();

    // Fine bright bevel edge next to each crack
    bctx.strokeStyle = 'rgba(215, 215, 215, 0.22)';
    bctx.lineWidth = 1;
    bctx.stroke();
  };

  for (let i = 0; i < 24; i++) {
    drawCrack(
      Math.random() * size,
      Math.random() * size,
      90 + Math.random() * 140,
      Math.random() * Math.PI * 2,
      i % 2
    );
  }

  const map = new THREE.CanvasTexture(albedo);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.repeat.set(0.32, 0.32);

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(0.32, 0.32);

  return { map, bumpMap };
}

/* =========================================================
   Exact Letter B Vector Geometry (Matched to Reference Photo)
   ========================================================= */
function makeBOuterShape(inset = 0) {
  const s = new THREE.Shape();
  const i = inset;
  s.moveTo(-1.02 + i, -1.35 + i);
  s.lineTo(0.28 - i * 0.3, -1.35 + i);
  s.bezierCurveTo(0.95 - i, -1.35 + i, 1.18 - i, -0.96, 1.18 - i, -0.58);
  s.bezierCurveTo(1.18 - i, -0.18, 0.94 - i, 0.01, 0.56 - i * 0.8, 0.06);
  s.bezierCurveTo(0.88 - i, 0.14, 1.07 - i, 0.36, 1.07 - i, 0.72);
  s.bezierCurveTo(1.07 - i, 1.14 - i, 0.82 - i, 1.35 - i, 0.22, 1.35 - i);
  s.lineTo(-1.02 + i, 1.35 - i);
  s.closePath();

  const h = i * 0.78;
  // Upper D-shaped counter hole
  const topHole = new THREE.Path();
  topHole.moveTo(-0.34 - h, 0.30 - h);
  topHole.lineTo(0.14 + h, 0.30 - h);
  topHole.bezierCurveTo(0.46 + h, 0.30 - h, 0.55 + h, 0.45, 0.55 + h, 0.63);
  topHole.bezierCurveTo(0.55 + h, 0.82, 0.46 + h, 0.95 + h, 0.14 + h, 0.95 + h);
  topHole.lineTo(-0.34 - h, 0.95 + h);
  topHole.closePath();
  s.holes.push(topHole);

  // Lower D-shaped counter hole
  const botHole = new THREE.Path();
  botHole.moveTo(-0.34 - h, -0.95 - h);
  botHole.lineTo(0.24 + h, -0.95 - h);
  botHole.bezierCurveTo(0.56 + h, -0.95 - h, 0.64 + h, -0.78, 0.64 + h, -0.58);
  botHole.bezierCurveTo(0.64 + h, -0.38, 0.56 + h, -0.24 + h, 0.24 + h, -0.24 + h);
  botHole.lineTo(-0.34 - h, -0.24 + h);
  botHole.closePath();
  s.holes.push(botHole);

  return s;
}

/* Segmented Glossy White Ceramic Armor Plates for Letter B */
function makeBWhitePlates() {
  // 1. Upper-right curved white arch plate
  const topArch = new THREE.Shape();
  topArch.moveTo(0.22, 1.35);
  topArch.bezierCurveTo(0.84, 1.35, 1.07, 1.12, 1.07, 0.72);
  topArch.bezierCurveTo(1.07, 0.44, 0.96, 0.24, 0.72, 0.14);
  topArch.lineTo(0.58, 0.34);
  topArch.bezierCurveTo(0.75, 0.42, 0.82, 0.56, 0.82, 0.72);
  topArch.bezierCurveTo(0.82, 0.96, 0.66, 1.10, 0.22, 1.10);
  topArch.closePath();

  // 2. Lower-right curved white arch plate
  const botArch = new THREE.Shape();
  botArch.moveTo(0.68, -0.02);
  botArch.bezierCurveTo(1.04, -0.14, 1.18, -0.38, 1.18, -0.62);
  botArch.bezierCurveTo(1.18, -1.04, 0.94, -1.35, 0.28, -1.35);
  botArch.lineTo(-0.18, -1.35);
  botArch.lineTo(-0.08, -1.10);
  botArch.lineTo(0.28, -1.10);
  botArch.bezierCurveTo(0.72, -1.10, 0.90, -0.88, 0.90, -0.60);
  botArch.bezierCurveTo(0.90, -0.40, 0.80, -0.26, 0.56, -0.18);
  botArch.closePath();

  // 3. Left upper angled white armor wedge
  const leftUpper = new THREE.Shape();
  leftUpper.moveTo(-1.02, 0.46);
  leftUpper.lineTo(-0.74, 0.32);
  leftUpper.lineTo(-0.74, -0.04);
  leftUpper.lineTo(-1.02, -0.22);
  leftUpper.closePath();

  // 4. Left lower angled white trim
  const leftTopCap = new THREE.Shape();
  leftTopCap.moveTo(-1.02, 1.35);
  leftTopCap.lineTo(-0.42, 1.35);
  leftTopCap.lineTo(-0.48, 1.12);
  leftTopCap.lineTo(-0.80, 1.12);
  leftTopCap.lineTo(-0.80, 0.58);
  leftTopCap.lineTo(-1.02, 0.68);
  leftTopCap.closePath();

  // 5. Left bottom crisp corner white bracket
  const leftBot = new THREE.Shape();
  leftBot.moveTo(-1.02, -0.42);
  leftBot.lineTo(-0.76, -0.28);
  leftBot.lineTo(-0.76, -1.08);
  leftBot.lineTo(-0.32, -1.10);
  leftBot.lineTo(-0.40, -1.35);
  leftBot.lineTo(-1.02, -1.35);
  leftBot.closePath();

  return [topArch, botArch, leftUpper, leftTopCap, leftBot];
}

/* =========================================================
   Exact Letter M Vector Geometry (Matched to Reference Photo)
   ========================================================= */
function makeMOuterShape(inset = 0) {
  const s = new THREE.Shape();
  const i = inset;
  s.moveTo(-1.26 + i, -1.35 + i);
  s.lineTo(-1.26 + i, 1.35 - i);
  s.lineTo(-0.56 - i * 0.3, 1.35 - i);
  s.lineTo(0.0, -0.18 + i * 0.5);
  s.lineTo(0.56 + i * 0.3, 1.35 - i);
  s.lineTo(1.26 - i, 1.35 - i);
  s.lineTo(1.26 - i, -1.35 + i);
  s.lineTo(0.68 + i * 0.5, -1.35 + i);
  s.lineTo(0.68 + i * 0.5, 0.32);
  s.lineTo(0.20 + i * 0.25, -0.96 + i);
  s.lineTo(-0.20 - i * 0.25, -0.96 + i);
  s.lineTo(-0.68 - i * 0.5, 0.32);
  s.lineTo(-0.68 - i * 0.5, -1.35 + i);
  s.closePath();
  return s;
}

/* Segmented Glossy White Ceramic Armor Plates for Letter M */
function makeMWhitePlates() {
  // 1. Left leg vertical crisp white face plate
  const leftLeg = new THREE.Shape();
  leftLeg.moveTo(-1.26, -1.35);
  leftLeg.lineTo(-0.92, -1.35);
  leftLeg.lineTo(-0.92, -0.22);
  leftLeg.lineTo(-1.26, -0.02);
  leftLeg.closePath();

  // 2. Left diagonal upper arm white plate
  const leftDiag = new THREE.Shape();
  leftDiag.moveTo(-0.82, 1.35);
  leftDiag.lineTo(-0.54, 1.35);
  leftDiag.lineTo(-0.08, 0.14);
  leftDiag.lineTo(-0.26, -0.12);
  leftDiag.closePath();

  // 3. Right diagonal upper peak white armor arm (prominent in reference!)
  const rightDiag = new THREE.Shape();
  rightDiag.moveTo(0.56, 1.35);
  rightDiag.lineTo(1.26, 1.35);
  rightDiag.lineTo(1.26, 0.88);
  rightDiag.lineTo(0.92, 0.68);
  rightDiag.lineTo(0.74, 1.05);
  rightDiag.lineTo(0.10, -0.68);
  rightDiag.lineTo(-0.14, -0.68);
  rightDiag.closePath();

  // 4. Right lower leg white ceramic armor plate
  const rightLeg = new THREE.Shape();
  rightLeg.moveTo(0.90, -1.35);
  rightLeg.lineTo(1.26, -1.35);
  rightLeg.lineTo(1.26, 0.60);
  rightLeg.lineTo(0.92, 0.36);
  rightLeg.closePath();

  return [leftLeg, leftDiag, rightDiag, rightLeg];
}

/**
 * Builds a precision multi-slice armored letter matching the reference sculpture.
 */
function DetailedArmoredLetter({
  outerFn,
  whitePlatesFn,
  position,
  mats,
}) {
  const meshes = useMemo(() => {
    const out = [];
    const addExtrude = (shape, depth, z, bevelSize, bevelThick, mat, key) => {
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: bevelSize > 0,
        bevelSize,
        bevelThickness: bevelThick,
        bevelSegments: 4,
        curveSegments: 32,
      });
      geo.translate(0, 0, -depth / 2 + z);
      out.push({ geo, mat, key });
    };

    // 1. Far rear stepped structural rib plate
    addExtrude(outerFn(0.0), 0.14, -0.52, 0.02, 0.02, mats.ribDark, 'ribBack');
    // 2. Recessed thin metal gap collar
    addExtrude(outerFn(0.03), 0.12, -0.36, 0.015, 0.015, mats.gunmetal, 'ribGap1');
    // 3. Second stepped rear rib slice
    addExtrude(outerFn(0.0), 0.16, -0.20, 0.024, 0.024, mats.ribDark, 'ribMid');
    // 4. Main deep cracked-obsidian armored body
    addExtrude(outerFn(0.015), 0.44, 0.10, 0.026, 0.026, mats.obsidian, 'body');
    // 5. Blazing glowing neon orange recessed inner seam frame
    addExtrude(outerFn(0.0), 0.11, 0.30, 0.016, 0.018, mats.orangeNeon, 'neonSeam');
    // 6. Front beveled cracked-obsidian face armor
    addExtrude(outerFn(0.085), 0.13, 0.35, 0.026, 0.028, mats.obsidianFront, 'frontArmor');

    // 7. Crisp glossy white ceramic chamfered armor plates seated cleanly over edges
    whitePlatesFn().forEach((plate, idx) => {
      addExtrude(plate, 0.145, 0.37, 0.02, 0.024, mats.ceramicWhite, `white-${idx}`);
    });

    return out;
  }, [outerFn, whitePlatesFn, mats]);

  useEffect(() => {
    return () => {
      meshes.forEach((m) => m.geo.dispose());
    };
  }, [meshes]);

  return (
    <group position={position}>
      {meshes.map((item) => (
        <mesh
          key={item.key}
          geometry={item.geo}
          material={item.mat}
          castShadow
          receiveShadow
        />
      ))}
    </group>
  );
}

const RIBBON_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RIBBON_FRAG = `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uIntensity;
  varying vec2 vUv;

  void main() {
    float f = fract(vUv.x * 2.0 - uTime * uSpeed);
    float band = smoothstep(0.0, 0.38, f) * smoothstep(1.0, 0.42, f);
    float hotCore = pow(band, 1.7);
    float edge = 1.0 - abs(vUv.y - 0.5) * 2.0;

    vec3 deepOrange = vec3(1.0, 0.38, 0.06);
    vec3 warmWhite = vec3(1.0, 0.94, 0.80);
    vec3 color = mix(deepOrange, warmWhite, hotCore * pow(edge, 1.3) * 0.92);

    float alpha = (0.34 + hotCore * 0.66) * pow(edge, 0.85) * uIntensity;
    gl_FragColor = vec4(color, alpha);
  }
`;

function EnergyRibbons() {
  const mat1Ref = useRef();
  const mat2Ref = useRef();
  const mat3Ref = useRef();

  const { g1, g2, g3 } = useMemo(() => {
    const makeEllipse = (rx, ry, rz, tube) => {
      const pts = [];
      for (let i = 0; i <= 84; i++) {
        const a = (i / 84) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * rx, Math.sin(a) * ry, Math.sin(a) * rz));
      }
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 120, tube, 8, true);
    };
    return {
      g1: makeEllipse(3.55, 1.25, 1.55, 0.032),
      g2: makeEllipse(3.25, 1.08, 1.65, 0.018),
      g3: makeEllipse(3.40, 1.38, 1.35, 0.014),
    };
  }, []);

  useEffect(() => {
    return () => {
      g1.dispose();
      g2.dispose();
      g3.dispose();
    };
  }, [g1, g2, g3]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (mat1Ref.current) mat1Ref.current.uniforms.uTime.value = t;
    if (mat2Ref.current) mat2Ref.current.uniforms.uTime.value = t + 1.4;
    if (mat3Ref.current) mat3Ref.current.uniforms.uTime.value = t + 2.8;
  });

  return (
    <group>
      <mesh geometry={g1} rotation={[0.34, 0.24, 0.28]}>
        <shaderMaterial
          ref={mat1Ref}
          vertexShader={RIBBON_VERT}
          fragmentShader={RIBBON_FRAG}
          uniforms={{ uTime: { value: 0 }, uSpeed: { value: 0.42 }, uIntensity: { value: 0.95 } }}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh geometry={g2} rotation={[-0.28, -0.18, -0.22]}>
        <shaderMaterial
          ref={mat2Ref}
          vertexShader={RIBBON_VERT}
          fragmentShader={RIBBON_FRAG}
          uniforms={{ uTime: { value: 0 }, uSpeed: { value: -0.35 }, uIntensity: { value: 0.78 } }}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh geometry={g3} rotation={[0.52, -0.1, 0.14]}>
        <shaderMaterial
          ref={mat3Ref}
          vertexShader={RIBBON_VERT}
          fragmentShader={RIBBON_FRAG}
          uniforms={{ uTime: { value: 0 }, uSpeed: { value: 0.28 }, uIntensity: { value: 0.56 } }}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

/* Floating Faceted Crystal & Obsidian Shards Matching Reference Corners */
function FloatingShards({ crystalMat, obsidianMat }) {
  const groupRef = useRef();
  const shards = useMemo(
    () => [
      { pos: [-2.85, 0.85, 0.8], rot: [0.4, 0.9, 0.2], scale: [0.16, 0.24, 0.12], crystal: true },
      { pos: [-2.95, -0.82, 0.5], rot: [1.1, 0.3, 0.7], scale: [0.22, 0.16, 0.15], crystal: true },
      { pos: [-1.15, 1.92, -0.2], rot: [0.3, 1.4, 0.5], scale: [0.16, 0.22, 0.1], crystal: true },
      { pos: [1.65, 1.82, 0.45], rot: [0.8, 0.5, -0.4], scale: [0.18, 0.28, 0.12], crystal: true },
      { pos: [3.15, 0.18, 0.65], rot: [0.5, 1.2, 0.9], scale: [0.2, 0.14, 0.12], crystal: false },
      { pos: [2.85, -0.58, -0.25], rot: [1.2, 0.6, 0.3], scale: [0.24, 0.15, 0.14], crystal: false },
      { pos: [3.1, -0.95, 0.95], rot: [0.2, 0.8, 1.1], scale: [0.14, 0.18, 0.1], crystal: true },
    ],
    []
  );

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((child, idx) => {
      child.position.y = shards[idx].pos[1] + Math.sin(t * 0.85 + idx * 1.3) * 0.055;
      child.rotation.y = shards[idx].rot[1] + t * 0.12 * (idx % 2 ? 1 : -1);
    });
  });

  return (
    <group ref={groupRef}>
      {shards.map((s, idx) => (
        <mesh
          key={idx}
          position={s.pos}
          rotation={s.rot}
          scale={s.scale}
          material={s.crystal ? crystalMat : obsidianMat}
        >
          <octahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  );
}

function BMSceneContent({ controlsRef }) {
  const { mats, cleanup } = useMemo(() => {
    const tex = createCrackedArmorTextures(512);
    const materials = {
      ribDark: new THREE.MeshStandardMaterial({
        color: '#202328',
        metalness: 0.82,
        roughness: 0.34,
      }),
      gunmetal: new THREE.MeshStandardMaterial({
        color: '#343942',
        metalness: 0.86,
        roughness: 0.28,
      }),
      obsidian: new THREE.MeshStandardMaterial({
        color: '#24272C',
        map: tex.map,
        bumpMap: tex.bumpMap,
        bumpScale: 0.06,
        metalness: 0.65,
        roughness: 0.44,
      }),
      obsidianFront: new THREE.MeshPhysicalMaterial({
        color: '#292C32',
        map: tex.map,
        bumpMap: tex.bumpMap,
        bumpScale: 0.075,
        metalness: 0.68,
        roughness: 0.32,
        clearcoat: 0.38,
        clearcoatRoughness: 0.24,
      }),
      ceramicWhite: new THREE.MeshPhysicalMaterial({
        color: '#F3F4F6',
        metalness: 0.06,
        roughness: 0.14,
        clearcoat: 0.92,
        clearcoatRoughness: 0.1,
      }),
      orangeNeon: new THREE.MeshStandardMaterial({
        color: '#FF8A2B',
        emissive: '#FF5E08',
        emissiveIntensity: 2.65,
        roughness: 0.16,
        metalness: 0.08,
        toneMapped: false,
      }),
      crystal: new THREE.MeshPhysicalMaterial({
        color: '#FFFFFF',
        transmission: 0.86,
        transparent: true,
        thickness: 0.45,
        ior: 1.55,
        roughness: 0.06,
        metalness: 0.05,
        envMapIntensity: 1.6,
      }),
    };
    return {
      mats: materials,
      cleanup: () => {
        tex.map.dispose();
        tex.bumpMap.dispose();
        Object.values(materials).forEach((m) => m.dispose());
      },
    };
  }, []);

  useEffect(() => cleanup, [cleanup]);

  return (
    <>
      <color attach="background" args={['#0B0D10']} />
      <fog attach="fog" args={['#0B0D10', 11, 28]} />

      {/* Studio & cyber-architectural lighting matching reference image contrast */}
      <hemisphereLight args={['#DDE6F0', '#2E180B', 0.95]} />
      <directionalLight
        position={[-5, 7, 8]}
        intensity={2.9}
        color="#FFFFFF"
        castShadow
        shadow-mapSize={[2048, 2048]}
      />
      <directionalLight position={[6, 3.5, -4]} intensity={1.65} color="#CFE0F5" />
      <pointLight position={[0, -1.0, 2.2]} intensity={24} distance={10} decay={2} color="#FF731E" />
      <pointLight position={[-1.4, 0.2, 2.0]} intensity={12} distance={7} decay={2} color="#FF8833" />
      <pointLight position={[1.4, 0.2, 2.0]} intensity={12} distance={7} decay={2} color="#FF8833" />

      {/* Procedural glossy studio reflections */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.6} color="#FFFFFF" position={[-6, 6, 4]} scale={[10, 6, 1]} />
        <Lightformer form="rect" intensity={1.8} color="#DCE8F8" position={[8, 4, -2]} scale={[8, 6, 1]} />
        <Lightformer form="ring" intensity={2.4} color="#FF7D2E" position={[0, -3, 2]} scale={8} />
      </Environment>

      {/* Main Monumental BM Sculpture */}
      <group position={[0, 0.1, 0]} rotation={[0, -0.34, 0]}>
        <DetailedArmoredLetter
          outerFn={makeBOuterShape}
          whitePlatesFn={makeBWhitePlates}
          position={[-1.32, 0, 0]}
          mats={mats}
        />
        <DetailedArmoredLetter
          outerFn={makeMOuterShape}
          whitePlatesFn={makeMWhitePlates}
          position={[1.32, 0, 0]}
          mats={mats}
        />
        <EnergyRibbons />
        <FloatingShards crystalMat={mats.crystal} obsidianMat={mats.obsidianFront} />
      </group>

      {/* Reflective dark studio floor catching real glowing orange reflections */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.255, 0]} receiveShadow>
        <planeGeometry args={[28, 28]} />
        <MeshReflectorMaterial
          blur={[260, 80]}
          resolution={512}
          mixBlur={0.85}
          mixStrength={1.65}
          roughness={0.34}
          depthScale={0.5}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#13161B"
          metalness={0.65}
        />
      </mesh>

      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        minDistance={3.6}
        maxDistance={12.0}
        maxPolarAngle={Math.PI / 2 - 0.03}
        target={[0, 0.08, 0]}
        enableDamping
        dampingFactor={0.06}
      />
    </>
  );
}

/**
 * Interactive 3D BM Sculpture Showcase — Exact Reference Match!
 * Drag to orbit 360°, scroll to zoom, and compare side-by-side with your reference image.
 */
export function BMModel3DShowcase() {
  const controlsRef = useRef(null);

  const resetView = () => {
    if (!controlsRef.current) return;
    controlsRef.current.object.position.set(0.35, 0.45, 7.6);
    controlsRef.current.target.set(0, 0.08, 0);
    controlsRef.current.update();
  };

  return (
    <div
      className="fixed inset-0 z-50"
      style={{
        background: 'radial-gradient(circle at 50% 42%, #232830 0%, #101216 58%, #07080A 100%)',
      }}
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0.35, 0.45, 7.6], fov: 38, near: 0.1, far: 60 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.18,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
      >
        <BMSceneContent controlsRef={controlsRef} />
      </Canvas>

      {/* Minimal inspection controls */}
      <div className="pointer-events-none fixed inset-x-0 top-0 flex items-center justify-between px-6 py-5 md:px-10">
        <div className="flex items-center gap-3">
          <span className="h-2 w-2 rounded-full bg-[#FF6B1A]" />
          <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-white/80">
            3D BM Model Preview
          </span>
        </div>
        <button
          type="button"
          onClick={resetView}
          className="pointer-events-auto rounded-full border border-white/15 bg-white/5 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-white/80 backdrop-blur-md transition hover:border-[#FF6B1A] hover:text-[#FF8A2B]"
        >
          Reset Angle
        </button>
      </div>

      <div className="pointer-events-none fixed inset-x-0 bottom-6 flex justify-center">
        <span className="rounded-full border border-white/10 bg-black/35 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-white/55 backdrop-blur-md">
          Drag to rotate 360° · Scroll to zoom
        </span>
      </div>
    </div>
  );
}
