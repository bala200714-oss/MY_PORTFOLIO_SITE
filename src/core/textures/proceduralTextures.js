import * as THREE from 'three';

/**
 * Deterministic PRNG so procedural PBR textures render identically across loads.
 */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const textureCache = new Map();

function configureTexture(canvas, { repeat = [1, 1], srgb = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.anisotropy = 8;
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Creates a reusable procedural travertine / honed ivory marble texture pair.
 */
export function getTravertineTextures(size = 512, repeat = [6, 6]) {
  const key = `travertine-${size}-${repeat.join('x')}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const rand = mulberry32(101);
  const colorCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  colorCanvas.width = roughCanvas.width = size;
  colorCanvas.height = roughCanvas.height = size;

  const ctx = colorCanvas.getContext('2d');
  const rctx = roughCanvas.getContext('2d');

  ctx.fillStyle = '#EFEAE0';
  ctx.fillRect(0, 0, size, size);
  rctx.fillStyle = '#5c5c5c';
  rctx.fillRect(0, 0, size, size);

  // Subtle horizontal mineral strata
  for (let i = 0; i < 160; i++) {
    const y = rand() * size;
    const h = 1 + rand() * 5;
    const alpha = 0.025 + rand() * 0.055;
    const shade = rand() > 0.45 ? '210, 198, 180' : '255, 253, 248';
    ctx.fillStyle = `rgba(${shade}, ${alpha})`;
    ctx.fillRect(0, y, size, h);

    const rShade = rand() > 0.5 ? 140 : 75;
    rctx.fillStyle = `rgba(${rShade},${rShade},${rShade},${alpha * 1.8})`;
    rctx.fillRect(0, y, size, h);
  }

  // Fine architectural tile joints (2x2 grid)
  ctx.strokeStyle = 'rgba(130, 118, 102, 0.22)';
  ctx.lineWidth = 2;
  rctx.strokeStyle = 'rgba(220, 220, 220, 0.8)';
  rctx.lineWidth = 2;

  for (const offset of [0, size / 2]) {
    ctx.beginPath();
    ctx.moveTo(0, offset);
    ctx.lineTo(size, offset);
    ctx.moveTo(offset, 0);
    ctx.lineTo(offset, size);
    ctx.stroke();

    rctx.beginPath();
    rctx.moveTo(0, offset);
    rctx.lineTo(size, offset);
    rctx.moveTo(offset, 0);
    rctx.lineTo(offset, size);
    rctx.stroke();
  }

  const pair = {
    map: configureTexture(colorCanvas, { repeat, srgb: true }),
    roughnessMap: configureTexture(roughCanvas, { repeat, srgb: false }),
    bumpMap: configureTexture(roughCanvas, { repeat, srgb: false }),
  };

  textureCache.set(key, pair);
  return pair;
}

/**
 * Creates a reusable procedural warm architectural plaster texture.
 */
export function getPlasterTexture(size = 512, repeat = [2, 2]) {
  const key = `plaster-${size}-${repeat.join('x')}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const rand = mulberry32(202);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#F5F1E9';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 4500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1 + rand() * 4;
    const light = rand() > 0.5;
    ctx.fillStyle = light ? 'rgba(255,254,250,0.06)' : 'rgba(175,162,145,0.045)';
    ctx.fillRect(x, y, r, r);
  }

  const tex = configureTexture(canvas, { repeat, srgb: true });
  textureCache.set(key, tex);
  return tex;
}

/**
 * Creates a reusable procedural oak wood grain texture for doors, frames, and cabinetry.
 */
export function getOakWoodTexture(size = 512, repeat = [1, 1]) {
  const key = `oak-${size}-${repeat.join('x')}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const rand = mulberry32(303);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, size, 0);
  grad.addColorStop(0, '#704429');
  grad.addColorStop(0.28, '#9D6742');
  grad.addColorStop(0.55, '#7E4F31');
  grad.addColorStop(0.82, '#AD7850');
  grad.addColorStop(1, '#613922');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 160; i++) {
    const y = rand() * size;
    const amp = 1.5 + rand() * 7;
    const phase = rand() * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= size; x += 12) {
      ctx.lineTo(x, y + Math.sin(x * 0.014 + phase) * amp);
    }
    ctx.strokeStyle =
      rand() > 0.45
        ? `rgba(42, 22, 12, ${0.03 + rand() * 0.08})`
        : `rgba(235, 185, 140, ${0.03 + rand() * 0.06})`;
    ctx.lineWidth = 0.6 + rand() * 1.8;
    ctx.stroke();
  }

  const tex = configureTexture(canvas, { repeat, srgb: true });
  textureCache.set(key, tex);
  return tex;
}

export function disposeAllProceduralTextures() {
  for (const entry of textureCache.values()) {
    if (entry instanceof THREE.Texture) {
      entry.dispose();
    } else if (entry && typeof entry === 'object') {
      Object.values(entry).forEach((t) => t?.dispose?.());
    }
  }
  textureCache.clear();
}
