import * as THREE from 'three';
import { PALETTE } from '../../config/worldConfig';
import {
  getOakWoodTexture,
  getPlasterTexture,
  getTravertineTextures,
} from '../textures/proceduralTextures';

let cachedLibrary = null;

/**
 * Reusable PBR material library shared across the entire architectural world.
 * Prevents duplicate shader compilations and guarantees consistent tactile lighting response.
 */
export function getMaterialLibrary(textureSize = 512) {
  if (cachedLibrary) return cachedLibrary;

  const travertine = getTravertineTextures(textureSize, [8, 8]);
  const plasterTex = getPlasterTexture(textureSize, [2, 2]);
  const oakTex = getOakWoodTexture(textureSize, [1, 1]);

  cachedLibrary = {
    travertineFloor: new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      map: travertine.map,
      roughnessMap: travertine.roughnessMap,
      bumpMap: travertine.bumpMap,
      bumpScale: 0.015,
      roughness: 0.42,
      metalness: 0.04,
    }),
    plasterWall: new THREE.MeshStandardMaterial({
      color: PALETTE.plaster,
      map: plasterTex,
      bumpMap: plasterTex,
      bumpScale: 0.008,
      roughness: 0.86,
      metalness: 0.02,
    }),
    ivoryMatte: new THREE.MeshStandardMaterial({
      color: PALETTE.ivoryLight,
      roughness: 0.72,
      metalness: 0.02,
    }),
    naturalOak: new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      map: oakTex,
      bumpMap: oakTex,
      bumpScale: 0.03,
      roughness: 0.38,
      metalness: 0.04,
    }),
    walnutDark: new THREE.MeshStandardMaterial({
      color: PALETTE.walnut,
      roughness: 0.36,
      metalness: 0.06,
    }),
    brushedBrass: new THREE.MeshStandardMaterial({
      color: PALETTE.brass,
      roughness: 0.24,
      metalness: 0.86,
    }),
    orangeAccent: new THREE.MeshPhysicalMaterial({
      color: PALETTE.orange,
      roughness: 0.24,
      metalness: 0.12,
      clearcoat: 0.65,
      clearcoatRoughness: 0.18,
    }),
    architecturalGlass: new THREE.MeshPhysicalMaterial({
      color: '#FFFFFF',
      transmission: 0.88,
      opacity: 1,
      transparent: true,
      thickness: 0.28,
      ior: 1.5,
      roughness: 0.08,
      metalness: 0.02,
      envMapIntensity: 1.25,
    }),
    frostedGlass: new THREE.MeshPhysicalMaterial({
      color: '#FCFBF8',
      transmission: 0.62,
      transparent: true,
      thickness: 0.4,
      ior: 1.45,
      roughness: 0.35,
      metalness: 0,
    }),
  };

  return cachedLibrary;
}

export function disposeMaterialLibrary() {
  if (!cachedLibrary) return;
  Object.values(cachedLibrary).forEach((m) => m?.dispose?.());
  cachedLibrary = null;
}
