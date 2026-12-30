import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useScrollState } from '../core/scroll/ScrollManager';

const VERTEX_SHADER = `
  attribute vec3 aTarget;
  attribute vec3 aScatter;
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aPhase;

  uniform float uTime;
  uniform float uAssemble;
  uniform float uDisperse;
  uniform float uPixelRatio;
  uniform vec2 uMouse;
  uniform float uMouseActive;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vOrangeMix;

  void main() {
    vColor = aColor;

    float stagger = clamp((uAssemble - aPhase * 0.28) / 0.72, 0.0, 1.0);
    float easeJoin = 1.0 - pow(1.0 - stagger, 3.0);

    vec3 pos = mix(aScatter, aTarget, easeJoin);

    float dEase = uDisperse * uDisperse;
    pos += (aScatter - aTarget * 0.3) * dEase * 1.1;

    float breathe = (0.008 + (1.0 - easeJoin) * 0.12);
    pos.x += sin(uTime * 1.1 + aPhase * 6.2831) * breathe;
    pos.y += cos(uTime * 0.9 + aPhase * 6.2831) * breathe;
    pos.z += sin(uTime * 0.8 + aPhase * 4.7) * breathe * 1.4;

    if (uMouseActive > 0.01 && uDisperse < 0.7) {
      vec2 diff = pos.xy - uMouse;
      float dist = length(diff);
      float radius = 0.9;
      if (dist < radius) {
        float f = 1.0 - dist / radius;
        float force = f * f * 0.52 * uMouseActive;
        vec2 dir = dist > 0.001 ? diff / dist : vec2(0.0, 1.0);
        pos.xy += dir * force;
        pos.z += force * 1.3;
      }
    }

    // Vibrant 3D orange particles flying in & shattering on scroll -> fade gently away once sharp photo locks!
    vOrangeMix = clamp((1.0 - easeJoin) * 0.9 + dEase * 0.9, 0.0, 1.0);

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    float sizeMult = 1.0 + (1.0 - easeJoin) * 0.65 + dEase * 0.5;
    gl_PointSize = clamp(aSize * sizeMult * uPixelRatio * (11.0 / max(-mvPos.z, 0.8)), 3.2, 22.0);

    // Fade particles completely out once the crystal-clear portrait locks (re-appear on scroll disperse!)
    float settledOut = 1.0 - smoothstep(0.68, 0.98, easeJoin) * (1.0 - dEase);
    vAlpha = clamp((0.6 + easeJoin * 0.4) * settledOut * (1.0 - dEase * 0.4), 0.0, 1.0);

    gl_Position = projectionMatrix * mvPos;
  }
`;

const FRAGMENT_SHADER = `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vOrangeMix;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.14, d);

    vec3 vibrantOrange = vec3(0.945, 0.353, 0.141); // #F15A24
    vec3 warmGlow = vec3(1.0, 0.56, 0.32);          // #FF8F52

    vec3 col = mix(vColor, mix(vibrantOrange, warmGlow, soft), vOrangeMix);
    gl_FragColor = vec4(col, soft * vAlpha);
  }
`;

/**
 * Full Original Portrait with Soft Feathered Fade + 3D Orange Particle Entry/Scroll Transition:
 * - No harsh polygon cutout! The original high-resolution photograph fills the right side
 *   and fades smoothly & naturally into the warm ivory background so the face is 100% clear.
 * - On entry, thousands of vibrant 3D orange particles fly in across the portrait and coalesce
 *   seamlessly into the sharp photograph (zero messy dots covering the face at rest!).
 * - On scroll, the sharp portrait transitions cleanly back into dispersing 3D orange particles.
 */
export function PortraitParticles({ src, reveal = false, isMobile = false, reducedMotion = false }) {
  const containerRef = useRef(null);
  const imageWrapRef = useRef(null);
  const revealRef = useRef(reveal);
  const { scrollState } = useScrollState();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    revealRef.current = reveal;
  }, [reveal]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let rafId = 0;
    let disposed = false;
    let renderer;
    let scene;
    let camera;
    let geometry;
    let material;
    let points;
    const imageObj = new Image();
    imageObj.crossOrigin = 'anonymous';
    imageObj.src = src;

    const build = (img) => {
      if (disposed || !container) return;
      setReady(true);

      const width = window.innerWidth;
      const height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.35 : 1.75);

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(38, width / Math.max(height, 1), 0.1, 40);
      camera.position.set(0, 0, isMobile ? 7.8 : 6.6);

      try {
        renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        });
      } catch {
        return;
      }

      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height);
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      container.appendChild(renderer.domElement);

      // Sample center-focused portrait region (natural elliptical feathering, no hard edges!)
      const aspect = img.naturalWidth / img.naturalHeight;
      const sampleW = isMobile ? 110 : 170;
      const sampleH = Math.round(sampleW / aspect);
      const off = document.createElement('canvas');
      off.width = sampleW;
      off.height = sampleH;
      const ctx = off.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, sampleW, sampleH);
      const data = ctx.getImageData(0, 0, sampleW, sampleH).data;

      const targets = [];
      const scatters = [];
      const colors = [];
      const sizes = [];
      const phases = [];

      const worldH = isMobile ? 4.4 : 5.45;
      const worldW = worldH * aspect;
      const offsetX = isMobile ? 0.0 : 1.45;
      const offsetY = isMobile ? 0.55 : -0.25;

      for (let y = 0; y < sampleH; y += 2) {
        for (let x = 0; x < sampleW; x += 2) {
          const nx = x / sampleW;
          const ny = y / sampleH;

          // Natural elliptical density falloff matching the feathered portrait mask
          const dx = (nx - 0.52) / 0.42;
          const dy = (ny - 0.52) / 0.56;
          if (dx * dx + dy * dy > 1.0) continue;

          const i = (y * sampleW + x) * 4;
          const r = data[i] / 255;
          const g = data[i + 1] / 255;
          const b = data[i + 2] / 255;
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;

          const wx = (nx - 0.5) * worldW + offsetX;
          const wy = (0.5 - ny) * worldH + offsetY;
          const wz = lum * 0.28 - 0.1;

          targets.push(wx, wy, wz);

          const ang = Math.random() * Math.PI * 2;
          const rad = 1.2 + Math.random() * 3.8;
          scatters.push(
            wx + Math.cos(ang) * rad * 0.9,
            wy + Math.sin(ang) * rad * 0.65,
            wz + (Math.random() - 0.2) * 3.8
          );

          colors.push(r, g, b);
          sizes.push((isMobile ? 4.0 : 3.8) + Math.random() * 1.1);
          phases.push(Math.random());
        }
      }

      geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(targets, 3));
      geometry.setAttribute('aTarget', new THREE.Float32BufferAttribute(targets, 3));
      geometry.setAttribute('aScatter', new THREE.Float32BufferAttribute(scatters, 3));
      geometry.setAttribute('aColor', new THREE.Float32BufferAttribute(colors, 3));
      geometry.setAttribute('aSize', new THREE.Float32BufferAttribute(sizes, 1));
      geometry.setAttribute('aPhase', new THREE.Float32BufferAttribute(phases, 1));

      material = new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        uniforms: {
          uTime: { value: 0 },
          uAssemble: { value: reducedMotion ? 1.0 : 0.0 },
          uDisperse: { value: 0.0 },
          uPixelRatio: { value: dpr },
          uMouse: { value: new THREE.Vector2(99, 99) },
          uMouseActive: { value: 0.0 },
        },
        transparent: true,
        depthWrite: false,
      });

      points = new THREE.Points(geometry, material);
      scene.add(points);

      const targetMouse = new THREE.Vector2(0, 0);
      let mouseActive = 0;
      let targetActive = 0;

      const updateMouse = (clientX, clientY) => {
        const ndcX = (clientX / window.innerWidth) * 2 - 1;
        const ndcY = -(clientY / window.innerHeight) * 2 + 1;
        const vec = new THREE.Vector3(ndcX, ndcY, 0.5).unproject(camera);
        const dir = vec.sub(camera.position).normalize();
        const dist = -camera.position.z / dir.z;
        const pos = camera.position.clone().add(dir.multiplyScalar(dist));
        targetMouse.set(pos.x, pos.y);
        targetActive = 1.0;
      };

      const onPointerMove = (e) => updateMouse(e.clientX, e.clientY);
      const onTouchMove = (e) => {
        if (e.touches[0]) updateMouse(e.touches[0].clientX, e.touches[0].clientY);
      };
      const onPointerLeave = () => {
        targetActive = 0.0;
      };

      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('touchmove', onTouchMove, { passive: true });
      window.addEventListener('pointerout', onPointerLeave, { passive: true });

      const onResize = () => {
        if (!renderer || !camera) return;
        const w = window.innerWidth;
        const h = window.innerHeight;
        camera.aspect = w / Math.max(h, 1);
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', onResize, { passive: true });

      const clock = new THREE.Clock();
      let assembleVal = reducedMotion ? 1.0 : 0.0;

      const render = () => {
        if (disposed) return;
        const dt = Math.min(clock.getDelta(), 0.05);
        const t = clock.getElapsedTime();

        if (revealRef.current && assembleVal < 1.0) {
          assembleVal = Math.min(1.0, assembleVal + dt * 0.72);
        }

        const p = scrollState.current.progress;
        const disperseTarget = Math.min(1, Math.max(0, p / 0.55));
        const curDisperse = THREE.MathUtils.lerp(
          material.uniforms.uDisperse.value,
          disperseTarget,
          0.1
        );

        mouseActive += (targetActive - mouseActive) * 0.08;
        material.uniforms.uTime.value = t;
        material.uniforms.uAssemble.value = assembleVal;
        material.uniforms.uDisperse.value = curDisperse;
        material.uniforms.uMouse.value.lerp(targetMouse, 0.14);
        material.uniforms.uMouseActive.value = mouseActive;

        // Smoothly reveal the crystal-clear feathered portrait as the 3D orange particles join
        if (imageWrapRef.current) {
          const joinOpacity = Math.max(0, Math.min(1, (assembleVal - 0.45) / 0.42));
          const scrollFade = Math.max(0, 1 - curDisperse * 2.1);
          imageWrapRef.current.style.opacity = (joinOpacity * scrollFade).toFixed(3);
          const scale = 1.0 + (1 - joinOpacity) * 0.035;
          imageWrapRef.current.style.transform = `scale(${scale.toFixed(4)})`;
        }

        renderer.render(scene, camera);
        rafId = requestAnimationFrame(render);
      };

      render();

      return () => {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('touchmove', onTouchMove);
        window.removeEventListener('pointerout', onPointerLeave);
        window.removeEventListener('resize', onResize);
      };
    };

    let cleanupListeners;
    if (imageObj.complete && imageObj.naturalWidth) {
      cleanupListeners = build(imageObj);
    } else {
      imageObj.onload = () => {
        cleanupListeners = build(imageObj);
      };
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      cleanupListeners?.();
      geometry?.dispose();
      material?.dispose();
      if (renderer) {
        renderer.dispose();
        renderer.domElement?.remove();
      }
    };
  }, [src, isMobile, reducedMotion, scrollState]);

  return (
    <>
      {/* Full original high-resolution portrait with smooth, natural ivory edge fade */}
      <div
        ref={imageWrapRef}
        className="hero-portrait-natural pointer-events-none fixed inset-y-0 right-0 z-[2] w-full opacity-0 will-change-[opacity,transform] md:w-[74vw]"
        aria-hidden={!ready}
      >
        <img
          src={src}
          alt="Bala Murali"
          className="h-full w-full object-cover object-[56%_18%]"
          style={{
            filter: 'contrast(1.04) saturate(1.02) brightness(1.02)',
          }}
        />
      </div>

      {/* 3D orange particles flying in to join the portrait & scattering out on scroll */}
      <div
        ref={containerRef}
        className="pointer-events-none fixed inset-0 z-[3]"
        aria-label="3D orange particle transition"
      />
    </>
  );
}
