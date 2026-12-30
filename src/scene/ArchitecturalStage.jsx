import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { disposeMaterialLibrary, getMaterialLibrary } from '../core/materials/materialLibrary';
import { disposeAllProceduralTextures } from '../core/textures/proceduralTextures';
import { useScrollState } from '../core/scroll/ScrollManager';

/**
 * Minimal architectural foundation stage verifying:
 * - Procedural PBR travertine floor, plaster plinths, natural oak, brushed brass, glass & orange accent
 * - Real shadows, reflections, ACESFilmic tone mapping
 * - Smooth pointer parallax + Lenis/GSAP scroll-driven camera rig
 *
 * Full portfolio chapters (Booklet, Cloud Gate, House, Interactive Doors, Outro)
 * will be built on top of this verified stage in subsequent phases.
 */
export function ArchitecturalStage({ deviceTier }) {
  const { scrollState } = useScrollState();
  const materials = useMemo(
    () => getMaterialLibrary(deviceTier.textureSize),
    [deviceTier.textureSize]
  );

  const stageRef = useRef();
  const glassPaneRef = useRef();
  const pointerTarget = useRef({ x: 0, y: 0 });
  const lookTarget = useMemo(() => new THREE.Vector3(0, 1.35, 0), []);

  useEffect(() => {
    const onPointerMove = (e) => {
      pointerTarget.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerTarget.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  useEffect(() => {
    return () => {
      disposeMaterialLibrary();
      disposeAllProceduralTextures();
    };
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = scrollState.current.progress;
    const { x: px, y: py } = pointerTarget.current;

    // Gentle scroll-linked architectural camera drift
    const targetZ = THREE.MathUtils.lerp(10.2, 5.8, p);
    const targetY = THREE.MathUtils.lerp(2.05, 1.55, p) - py * 0.25;
    const targetX = px * 0.65 + Math.sin(p * Math.PI) * 0.9;

    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, targetX, 3.2, dt);
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, targetY, 3.2, dt);
    state.camera.position.z = THREE.MathUtils.damp(state.camera.position.z, targetZ, 3.0, dt);

    lookTarget.set(px * 0.12, 1.25 - p * 0.15, 0);
    state.camera.lookAt(lookTarget);

    // Subtle architectural breathing on glass baffle only when motion allowed
    if (glassPaneRef.current && !deviceTier.reducedMotion) {
      glassPaneRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.28) * 0.03 + p * 0.18;
    }
  });

  const glassMat = deviceTier.enableTransmission
    ? materials.architecturalGlass
    : materials.ivoryMatte;

  return (
    <group ref={stageRef}>
      {/* Honed travertine architectural courtyard floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
        material={materials.travertineFloor}
      >
        <planeGeometry args={[56, 56]} />
      </mesh>

      {/* Low sculptural plaster plinth */}
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow material={materials.plasterWall}>
        <boxGeometry args={[4.8, 0.44, 3.0]} />
      </mesh>

      {/* Natural oak architectural sill inlay */}
      <mesh position={[0, 0.455, 0]} castShadow receiveShadow material={materials.naturalOak}>
        <boxGeometry args={[3.9, 0.05, 2.2]} />
      </mesh>

      {/* Rear plaster monolith backdrop wall */}
      <mesh position={[-1.4, 2.1, -1.6]} castShadow receiveShadow material={materials.plasterWall}>
        <boxGeometry args={[5.4, 4.2, 0.28]} />
      </mesh>

      {/* Vibrant orange recessed architectural reveal fin */}
      <mesh position={[1.45, 2.0, -0.65]} castShadow receiveShadow material={materials.orangeAccent}>
        <boxGeometry args={[0.14, 3.6, 1.4]} />
      </mesh>

      {/* Brushed brass threshold strip */}
      <mesh position={[0, 0.015, 2.1]} receiveShadow material={materials.brushedBrass}>
        <boxGeometry args={[5.2, 0.03, 0.06]} />
      </mesh>

      {/* Architectural glass baffle demonstrating realistic transmission & lighting */}
      <mesh
        ref={glassPaneRef}
        position={[-0.2, 1.65, 0.45]}
        castShadow
        material={glassMat}
      >
        <boxGeometry args={[2.2, 2.35, 0.08]} />
      </mesh>

      {/* Structural brass clamp brackets for glass baffle */}
      <mesh position={[-0.95, 0.52, 0.45]} castShadow material={materials.brushedBrass}>
        <boxGeometry args={[0.18, 0.14, 0.18]} />
      </mesh>
      <mesh position={[0.55, 0.52, 0.45]} castShadow material={materials.brushedBrass}>
        <boxGeometry args={[0.18, 0.14, 0.18]} />
      </mesh>
    </group>
  );
}
