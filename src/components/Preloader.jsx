import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Generates subtle brushed anodized metal grain textures for realistic physical light catch.
 */
function createBrushedMetalTextures(size = 512) {
  const albedo = document.createElement('canvas');
  const rough = document.createElement('canvas');
  const bump = document.createElement('canvas');
  albedo.width = rough.width = bump.width = size;
  albedo.height = rough.height = bump.height = size;

  const actx = albedo.getContext('2d');
  const rctx = rough.getContext('2d');
  const bctx = bump.getContext('2d');

  actx.fillStyle = '#33363C';
  actx.fillRect(0, 0, size, size);
  rctx.fillStyle = '#6B6B6B';
  rctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  // Fine horizontal machined brushed metal streaks
  for (let y = 0; y < size; y++) {
    const delta = (Math.random() - 0.5) * 18;
    const base = Math.round(52 + delta);
    actx.fillStyle = `rgb(${base}, ${base + 2}, ${base + 5})`;
    actx.fillRect(0, y, size, 1);

    const rv = Math.round(105 + (Math.random() - 0.5) * 34);
    rctx.fillStyle = `rgb(${rv}, ${rv}, ${rv})`;
    rctx.fillRect(0, y, size, 1);

    const bv = Math.round(128 + (Math.random() - 0.5) * 28);
    bctx.fillStyle = `rgb(${bv}, ${bv}, ${bv})`;
    bctx.fillRect(0, y, size, 1);
  }

  // Soft tonal panel wear for believable physical depth
  for (let i = 0; i < 60; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const rad = 24 + Math.random() * 64;
    const g = actx.createRadialGradient(x, y, 0, x, y, rad);
    const v = 40 + Math.floor(Math.random() * 32);
    g.addColorStop(0, `rgba(${v},${v + 1},${v + 3},0.16)`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    actx.fillStyle = g;
    actx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }

  const configure = (canvas, srgb) => {
    const t = new THREE.CanvasTexture(canvas);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(0.4, 0.4);
    t.anisotropy = 8;
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    return t;
  };

  return {
    map: configure(albedo, true),
    roughnessMap: configure(rough, false),
    bumpMap: configure(bump, false),
  };
}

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
  const topHole = new THREE.Path();
  topHole.moveTo(-0.34 - h, 0.30 - h);
  topHole.lineTo(0.14 + h, 0.30 - h);
  topHole.bezierCurveTo(0.46 + h, 0.30 - h, 0.55 + h, 0.45, 0.55 + h, 0.63);
  topHole.bezierCurveTo(0.55 + h, 0.82, 0.46 + h, 0.95 + h, 0.14 + h, 0.95 + h);
  topHole.lineTo(-0.34 - h, 0.95 + h);
  topHole.closePath();
  s.holes.push(topHole);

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

function makeBWhitePlates() {
  const topArch = new THREE.Shape();
  topArch.moveTo(0.22, 1.35);
  topArch.bezierCurveTo(0.84, 1.35, 1.07, 1.12, 1.07, 0.72);
  topArch.bezierCurveTo(1.07, 0.44, 0.96, 0.24, 0.72, 0.14);
  topArch.lineTo(0.58, 0.34);
  topArch.bezierCurveTo(0.75, 0.42, 0.82, 0.56, 0.82, 0.72);
  topArch.bezierCurveTo(0.82, 0.96, 0.66, 1.10, 0.22, 1.10);
  topArch.closePath();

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

  const leftUpper = new THREE.Shape();
  leftUpper.moveTo(-1.02, 0.46);
  leftUpper.lineTo(-0.74, 0.32);
  leftUpper.lineTo(-0.74, -0.04);
  leftUpper.lineTo(-1.02, -0.22);
  leftUpper.closePath();

  const leftTopCap = new THREE.Shape();
  leftTopCap.moveTo(-1.02, 1.35);
  leftTopCap.lineTo(-0.42, 1.35);
  leftTopCap.lineTo(-0.48, 1.12);
  leftTopCap.lineTo(-0.80, 1.12);
  leftTopCap.lineTo(-0.80, 0.58);
  leftTopCap.lineTo(-1.02, 0.68);
  leftTopCap.closePath();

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

function makeMWhitePlates() {
  const leftLeg = new THREE.Shape();
  leftLeg.moveTo(-1.26, -1.35);
  leftLeg.lineTo(-0.92, -1.35);
  leftLeg.lineTo(-0.92, -0.22);
  leftLeg.lineTo(-1.26, -0.02);
  leftLeg.closePath();

  const leftDiag = new THREE.Shape();
  leftDiag.moveTo(-0.82, 1.35);
  leftDiag.lineTo(-0.54, 1.35);
  leftDiag.lineTo(-0.08, 0.14);
  leftDiag.lineTo(-0.26, -0.12);
  leftDiag.closePath();

  const rightDiag = new THREE.Shape();
  rightDiag.moveTo(0.56, 1.35);
  rightDiag.lineTo(1.26, 1.35);
  rightDiag.lineTo(1.26, 0.88);
  rightDiag.lineTo(0.92, 0.68);
  rightDiag.lineTo(0.74, 1.05);
  rightDiag.lineTo(0.10, -0.68);
  rightDiag.lineTo(-0.14, -0.68);
  rightDiag.closePath();

  const rightLeg = new THREE.Shape();
  rightLeg.moveTo(0.90, -1.35);
  rightLeg.lineTo(1.26, -1.35);
  rightLeg.lineTo(1.26, 0.60);
  rightLeg.lineTo(0.92, 0.36);
  rightLeg.closePath();

  return [leftLeg, leftDiag, rightDiag, rightLeg];
}

function buildRealisticLetter(outerFn, whitePlatesFn, mats, disposables) {
  const group = new THREE.Group();

  const addLayer = (shape, depth, z, bevelSize, bevelThick, mat) => {
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: bevelSize > 0,
      bevelSize,
      bevelThickness: bevelThick,
      bevelSegments: 3,
      curveSegments: 20,
    });
    geo.translate(0, 0, -depth / 2 + z);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    disposables.push(geo);
  };

  // Multi-slice machined architectural monolith
  addLayer(outerFn(0.0), 0.14, -0.48, 0.038, 0.038, mats.ribDark);
  addLayer(outerFn(0.032), 0.11, -0.34, 0.028, 0.028, mats.brushedMetal);
  addLayer(outerFn(0.0), 0.15, -0.20, 0.038, 0.038, mats.ribDark);
  addLayer(outerFn(0.015), 0.42, 0.10, 0.046, 0.046, mats.graphite);
  addLayer(outerFn(0.0), 0.095, 0.29, 0.026, 0.028, mats.anodizedOrange);
  addLayer(outerFn(0.088), 0.125, 0.35, 0.045, 0.048, mats.graphiteFront);

  whitePlatesFn().forEach((plate) => {
    addLayer(plate, 0.135, 0.368, 0.036, 0.038, mats.ceramicAlabaster);
  });

  return group;
}

const WAVE_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const WAVE_FRAG = `
  uniform float uProgress;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    float dist = length((vUv - 0.5) * 2.0);
    float radius = uProgress * 0.96;
    float thickness = mix(0.075, 0.022, uProgress);
    float ring = smoothstep(thickness, 0.0, abs(dist - radius));
    float halo = smoothstep(0.16, 0.0, abs(dist - radius)) * 0.22;
    vec3 col = vec3(0.92, 0.34, 0.12);
    gl_FragColor = vec4(col, (ring + halo) * uOpacity);
  }
`;

/**
 * Light-Theme Photorealistic Studio 3D BM Preloader:
 * - Warm sunlit ivory museum backdrop (#F7F5EF -> #EAE3D6) matching the landing page
 * - True RoomEnvironment IBL softbox reflections -> realistic brushed titanium, ceramic & copper-orange
 * - No outer rings, no shards, no particles
 * - B (left) & M (right) glide together -> rubber collision wobble -> one clean orange wave -> B-hole zoom portal
 */
export function Preloader({ onComplete, onReadyToReveal, reducedMotion = false, isMobile = false }) {
  const wrapperRef = useRef(null);
  const mountRef = useRef(null);
  const doneRef = useRef(false);
  const revealFiredRef = useRef(false);
  const [hidden, setHidden] = useState(false);

  const finishImmediately = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    if (!revealFiredRef.current) {
      revealFiredRef.current = true;
      onReadyToReveal?.();
    }
    setHidden(true);
    setTimeout(() => onComplete?.(), 220);
  };

  useEffect(() => {
    const container = mountRef.current;
    const wrapper = wrapperRef.current;
    if (!container || !wrapper) return;

    if (reducedMotion) {
      onReadyToReveal?.();
      const t = setTimeout(() => onComplete?.(), 240);
      return () => clearTimeout(t);
    }

    const width = window.innerWidth;
    const height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.4 : 1.85);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / Math.max(height, 1), 0.1, 60);
    const startCamZ = isMobile ? 11.4 : 8.4;
    camera.position.set(0.0, 0.28, startCamZ);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      finishImmediately();
      return;
    }

    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Real studio softbox IBL reflections via RoomEnvironment (zero network downloads!)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.92;

    // Bright museum daylight lighting
    scene.add(new THREE.HemisphereLight('#FFFFFF', '#E6DCCD', 1.35));

    const sunKey = new THREE.DirectionalLight('#FFF6EA', 2.45);
    sunKey.position.set(-5.2, 7.8, 7.2);
    sunKey.castShadow = true;
    sunKey.shadow.mapSize.set(512, 512);
    sunKey.shadow.camera.left = -8;
    sunKey.shadow.camera.right = 8;
    sunKey.shadow.camera.top = 6;
    sunKey.shadow.camera.bottom = -4;
    sunKey.shadow.bias = -0.0003;
    sunKey.shadow.normalBias = 0.025;
    sunKey.shadow.radius = 4;
    scene.add(sunKey);

    const rim = new THREE.DirectionalLight('#F4EFE6', 1.0);
    rim.position.set(6, 3, -5);
    scene.add(rim);

    const impactLight = new THREE.PointLight('#FF6E24', 0, 10, 2);
    impactLight.position.set(0, 0.1, 1.4);
    scene.add(impactLight);

    const tex = createBrushedMetalTextures(256);
    const mats = {
      ribDark: new THREE.MeshStandardMaterial({
        color: '#2B2F36',
        metalness: 0.78,
        roughness: 0.34,
      }),
      brushedMetal: new THREE.MeshStandardMaterial({
        color: '#4F5560',
        map: tex.map,
        roughnessMap: tex.roughnessMap,
        bumpMap: tex.bumpMap,
        bumpScale: 0.02,
        metalness: 0.85,
        roughness: 0.3,
      }),
      graphite: new THREE.MeshPhysicalMaterial({
        color: '#23262C',
        map: tex.map,
        roughnessMap: tex.roughnessMap,
        bumpMap: tex.bumpMap,
        bumpScale: 0.025,
        metalness: 0.72,
        roughness: 0.34,
        clearcoat: 0.35,
        clearcoatRoughness: 0.28,
      }),
      graphiteFront: new THREE.MeshPhysicalMaterial({
        color: '#1C1F24',
        map: tex.map,
        roughnessMap: tex.roughnessMap,
        bumpMap: tex.bumpMap,
        bumpScale: 0.028,
        metalness: 0.74,
        roughness: 0.28,
        clearcoat: 0.48,
        clearcoatRoughness: 0.22,
      }),
      // Replaces invisible white-on-white plates with rich satin anodized orange armor!
      ceramicAlabaster: new THREE.MeshPhysicalMaterial({
        color: '#F15A24',
        metalness: 0.24,
        roughness: 0.26,
        clearcoat: 0.75,
        clearcoatRoughness: 0.16,
      }),
      // Warm metallic champagne-gold inner bevel seam for crisp separation against graphite & orange
      anodizedOrange: new THREE.MeshPhysicalMaterial({
        color: '#E9CFA8',
        metalness: 0.78,
        roughness: 0.22,
        clearcoat: 0.65,
        clearcoatRoughness: 0.18,
        emissive: '#FF8642',
        emissiveIntensity: 0.18,
      }),
    };

    const disposables = [];
    const letterB = buildRealisticLetter(makeBOuterShape, makeBWhitePlates, mats, disposables);
    const letterM = buildRealisticLetter(makeMOuterShape, makeMWhitePlates, mats, disposables);

    const group = new THREE.Group();
    scene.add(group);
    group.add(letterB, letterM);

    // One clean, refined orange ripple wave on collision
    const waveGeo = new THREE.PlaneGeometry(8.5, 8.5);
    const waveMat = new THREE.ShaderMaterial({
      vertexShader: WAVE_VERT,
      fragmentShader: WAVE_FRAG,
      uniforms: { uProgress: { value: 0 }, uOpacity: { value: 0 } },
      transparent: true,
      depthWrite: false,
    });
    const wave = new THREE.Mesh(waveGeo, waveMat);
    wave.position.set(0.02, 0.0, -0.08);
    scene.add(wave);

    // Realistic grounded contact shadow directly beneath B and M on the light ivory floor
    const shadowFloorGeo = new THREE.PlaneGeometry(24, 14);
    const shadowFloorMat = new THREE.ShadowMaterial({ opacity: 0.2, color: '#3A3127' });
    const shadowFloor = new THREE.Mesh(shadowFloorGeo, shadowFloorMat);
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.y = -1.39;
    shadowFloor.receiveShadow = true;
    scene.add(shadowFloor);

    const restBX = -1.24;
    const restMX = 1.28;
    const holeWorldPos = new THREE.Vector3(restBX + 0.1, 0.62, 0.0);
    const projVec = new THREE.Vector3();

    const startTime = performance.now();
    const T_IMPACT = 0.52;
    const T_ZOOM = 1.38;
    const T_END = 2.15;

    let rafId = 0;

    const animate = (now) => {
      if (doneRef.current) return;
      const t = (now - startTime) / 1000;

      if (t < T_IMPACT) {
        const u = t / T_IMPACT;
        const rush = u * u * 0.78 + u * 0.22;
        letterB.position.x = THREE.MathUtils.lerp(-6.2, restBX, rush);
        letterM.position.x = THREE.MathUtils.lerp(6.2, restMX, rush);
        letterB.rotation.set(0, THREE.MathUtils.lerp(0.32, 0.05, rush), 0);
        letterM.rotation.set(0, THREE.MathUtils.lerp(-0.32, -0.05, rush), 0);
      } else if (t < T_ZOOM) {
        const dt = t - T_IMPACT;
        const wobble = Math.exp(-dt * 4.4) * Math.sin(dt * 18.0);
        const squash = Math.exp(-dt * 5.0) * Math.cos(dt * 18.0);

        const sX = 1.0 - squash * 0.22;
        const sY = 1.0 + squash * 0.19;
        const sZ = 1.0 + squash * 0.18;
        letterB.scale.set(Math.max(0.73, sX), Math.min(1.25, sY), Math.min(1.23, sZ));
        letterM.scale.set(Math.max(0.73, sX), Math.min(1.25, sY), Math.min(1.23, sZ));

        const recoil = Math.abs(wobble) * 0.25;
        letterB.position.x = restBX - recoil;
        letterM.position.x = restMX + recoil;

        letterB.rotation.set(wobble * 0.04, 0.05 * Math.exp(-dt * 5), wobble * 0.085);
        letterM.rotation.set(wobble * 0.04, -0.05 * Math.exp(-dt * 5), -wobble * 0.085);

        const shake = Math.exp(-dt * 10) * 0.08;
        camera.position.x = Math.sin(dt * 46) * shake;
        camera.position.y = 0.28 + Math.cos(dt * 40) * shake * 0.6;

        impactLight.intensity = Math.exp(-dt * 4.5) * 14.0;
        mats.anodizedOrange.emissiveIntensity = 0.18 + Math.exp(-dt * 3.8) * 0.72;

        const wp = Math.min(1, dt / 0.85);
        waveMat.uniforms.uProgress.value = 1 - Math.pow(1 - wp, 2.3);
        waveMat.uniforms.uOpacity.value = (1 - wp) * 0.52;

        group.rotation.y = Math.sin(dt * 1.1) * 0.09;
      } else {
        if (!revealFiredRef.current) {
          revealFiredRef.current = true;
          onReadyToReveal?.();
        }

        const pu = Math.min(1, (t - T_ZOOM) / (T_END - T_ZOOM));
        const zoom = pu * pu * pu;

        letterB.scale.set(1, 1, 1);
        letterM.scale.set(1, 1, 1);
        letterB.rotation.set(0, 0, 0);
        letterM.rotation.set(0, 0, 0);
        group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, 0, 0.22);
        waveMat.uniforms.uOpacity.value = 0;

        camera.position.x = THREE.MathUtils.lerp(0, holeWorldPos.x, Math.min(1, pu * 1.45));
        camera.position.y = THREE.MathUtils.lerp(0.28, holeWorldPos.y, Math.min(1, pu * 1.45));
        camera.position.z = THREE.MathUtils.lerp(startCamZ, 0.35, zoom);

        projVec.copy(holeWorldPos).project(camera);
        const cx = ((projVec.x * 0.5 + 0.5) * 100).toFixed(2);
        const cy = ((-projVec.y * 0.5 + 0.5) * 100).toFixed(2);
        const holeRadius = Math.pow(pu, 2.2) * 165;

        const maskVal = `radial-gradient(circle at ${cx}% ${cy}%, transparent 0%, transparent ${holeRadius.toFixed(
          2
        )}%, black ${(holeRadius + 4.5).toFixed(2)}%)`;
        wrapper.style.webkitMaskImage = maskVal;
        wrapper.style.maskImage = maskVal;
        wrapper.style.opacity = pu > 0.74 ? String(Math.max(0, 1 - (pu - 0.74) / 0.26)) : '1';
      }

      renderer.render(scene, camera);

      if (t >= T_END) {
        doneRef.current = true;
        onComplete?.();
        return;
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      disposables.forEach((g) => g.dispose());
      tex.map.dispose();
      tex.roughnessMap.dispose();
      tex.bumpMap.dispose();
      Object.values(mats).forEach((m) => m.dispose());
      waveGeo.dispose();
      waveMat.dispose();
      shadowFloorGeo.dispose();
      shadowFloorMat.dispose();
      envRT.dispose();
      roomEnv.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement?.remove();
    };
  }, [isMobile, reducedMotion]);

  return (
    <div
      ref={wrapperRef}
      className={`fixed inset-0 z-50 transition-opacity duration-300 ${
        hidden ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 42%, #FCFBF8 0%, #F4EFE6 56%, #E7DED0 100%)',
      }}
      aria-label="Loading Bala Murali"
    >
      <div ref={mountRef} className="absolute inset-0" aria-hidden="true" />
      <button
        type="button"
        onClick={finishImmediately}
        className="absolute bottom-7 right-7 z-10 font-mono text-[10px] uppercase tracking-[0.22em] text-[#171513]/45 transition-colors hover:text-[#F15A24] md:bottom-10 md:right-12"
      >
        Skip ↗
      </button>
    </div>
  );
}
