import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { HeroEnvironment } from './HeroEnvironment';
import { SceneErrorBoundary } from '../core/performance/SceneErrorBoundary';

/**
 * Persistent full-viewport R3F Canvas shell.
 * Stage 2 mounts the bright ivory atmospheric HeroEnvironment.
 */
export function WorldCanvas({ deviceTier }) {
  return (
    <SceneErrorBoundary>
      <div className="pointer-events-none fixed inset-0 z-0">
        <Canvas
          dpr={deviceTier.dpr}
          camera={{ position: [0, 0, 9.5], fov: 42, near: 0.1, far: 80 }}
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.06,
            outputColorSpace: THREE.SRGBColorSpace,
          }}
        >
          <HeroEnvironment deviceTier={deviceTier} />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
