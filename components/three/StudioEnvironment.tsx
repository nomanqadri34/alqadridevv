'use client';
import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { Bloom, DepthOfField, EffectComposer, Noise, Vignette } from '@react-three/postprocessing';
import type { Tier } from '@/lib/store/experience';
import { WAYPOINTS } from './waypoints';

/**
 * Instanced particle field spanning the entire 3D scroll corridor.
 * Uses a single draw call (`instancedMesh`) for 320 glowing motes.
 */
function InstancedParticles({ count = 320 }: { count?: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() => {
    const arr: { x: number; y: number; z: number; s: number; speed: number; phase: number }[] = [];
    // Deterministic pseudo-random distribution along the Z corridor (4..-60)
    let seed = 42;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < count; i++) {
      arr.push({
        x: (rand() - 0.5) * 28,
        y: (rand() - 0.5) * 14 - (i / count) * 6,
        z: 4 - rand() * 64,
        s: 0.025 + rand() * 0.055,
        speed: 0.35 + rand() * 0.65,
        phase: rand() * Math.PI * 2,
      });
    }
    return arr;
  }, [count]);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.getElapsedTime();
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      dummy.position.set(p.x, p.y + Math.sin(t * p.speed + p.phase) * 0.25, p.z);
      dummy.scale.setScalar(p.s);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <dodecahedronGeometry args={[1, 0]} />
      <meshBasicMaterial color="#fbbf24" transparent opacity={0.65} toneMapped={false} />
    </instancedMesh>
  );
}

/**
 * Glowing energy filament connecting the 7 floating islands along the scroll path.
 */
function IslandConnectorTube() {
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      WAYPOINTS.map((w) => new THREE.Vector3(w.islandPos[0], w.islandPos[1] - 1.4, w.islandPos[2])),
    );
    return new THREE.TubeGeometry(curve, 140, 0.022, 8, false);
  }, []);

  return (
    <mesh geometry={geo}>
      <meshBasicMaterial color="#f59e0b" transparent opacity={0.28} />
    </mesh>
  );
}

export default function StudioEnvironment({ tier }: { tier: Tier }) {
  return (
    <>
      <color attach="background" args={['#07080d']} />
      <fog attach="fog" args={['#07080d', 10, 32]} />

      {/* Soft Studio Key, Fill & Rim Lights */}
      <ambientLight intensity={0.45} />
      <directionalLight position={[6, 8, 6]} intensity={1.35} color="#fff7ed" />
      <directionalLight position={[-6, 3, -4]} intensity={0.65} color="#38bdf8" />
      <pointLight position={[2, 2, 3]} intensity={1.2} color="#f59e0b" distance={16} />

      {/* Procedural Studio HDRI (zero external network fetch) */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={3.2}
          color="#fbbf24"
          scale={[8, 4, 1]}
          position={[5, 4, 3]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.0}
          color="#38bdf8"
          scale={[8, 4, 1]}
          position={[-6, 3, -2]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.8}
          color="#ffffff"
          scale={[6, 6, 1]}
          position={[0, 6, 0]}
          target={[0, 0, 0]}
        />
      </Environment>

      <InstancedParticles count={tier === 'high' ? 320 : 180} />
      <IslandConnectorTube />

      {/* Post-processing: selective Bloom + subtle DepthOfField (high tier) + Film Grain + Vignette */}
      <EffectComposer multisampling={0}>
        <Bloom
          mipmapBlur
          luminanceThreshold={0.82}
          luminanceSmoothing={0.25}
          intensity={tier === 'high' ? 0.65 : 0.45}
        />
        {tier === 'high' ? (
          <DepthOfField focusDistance={0.015} focalLength={0.045} bokehScale={1.35} height={360} />
        ) : (
          <></>
        )}
        <Noise opacity={0.022} />
        <Vignette eskil={false} offset={0.15} darkness={0.75} />
      </EffectComposer>
    </>
  );
}

