import { Environment, Lightformer, ContactShadows } from '@react-three/drei';
import { PALETTE } from '../../config/worldConfig';

/**
 * Reusable architectural lighting rig.
 * - Soft daylight Hemisphere bounce (ivory sky / warm stone ground)
 * - Crisp directional sunlight casting PCF soft shadows
 * - Subtle procedural Environment lightformers (zero external HDR network fetches)
 * - Warm orange practical bounce for architectural depth
 */
export function LightingRig({ shadowMapSize = 2048, isMobile = false }) {
  return (
    <>
      <color attach="background" args={[PALETTE.ivory]} />
      <fog attach="fog" args={[PALETTE.ivory, 18, 58]} />

      <hemisphereLight
        args={[PALETTE.skyTop, PALETTE.warmStone, 1.35]}
        position={[0, 18, 0]}
      />

      <directionalLight
        position={[-9, 14, 10]}
        intensity={2.45}
        color="#FFF5E8"
        castShadow
        shadow-mapSize={[shadowMapSize, shadowMapSize]}
        shadow-camera-near={1}
        shadow-camera-far={48}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
        shadow-bias={-0.0003}
        shadow-normalBias={0.03}
      />

      {/* Cool sky rim fill to separate plaster edges */}
      <directionalLight position={[10, 6, -8]} intensity={0.65} color="#EEF2F8" />

      {/* Warm vibrant orange architectural wash */}
      <pointLight
        position={[4.5, 3.2, 2.5]}
        intensity={18}
        distance={16}
        decay={2}
        color={PALETTE.orangeGlow}
      />

      {/* Procedural studio/courtyard reflections — instant load, no network HDRI */}
      <Environment resolution={isMobile ? 128 : 256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#FFFFFF"
          position={[0, 10, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[24, 24, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#FFF1E2"
          position={[-10, 5, 6]}
          rotation={[0, Math.PI / 3, 0]}
          scale={[12, 8, 1]}
        />
        <Lightformer
          form="ring"
          intensity={1.4}
          color={PALETTE.orangeGlow}
          position={[10, 4, -4]}
          rotation={[0, -Math.PI / 2.2, 0]}
          scale={8}
        />
      </Environment>

      <ContactShadows
        position={[0, 0.002, 0]}
        opacity={0.28}
        scale={22}
        blur={2.2}
        far={8}
        color="#3D3226"
      />
    </>
  );
}
