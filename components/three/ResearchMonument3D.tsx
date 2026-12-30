'use client';
import React, { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useLoader } from '@react-three/fiber';
import { Float, Html, RoundedBox } from '@react-three/drei';
import { useRouter } from 'next/navigation';
import { research } from '@/lib/data/research';
import { playTone } from '@/lib/sound';

/**
 * Island 5 — Published Research Paper Monument:
 * Displays the official IJSAT Certificate of Publication (IJSAT11585, DOI:
 * 10.71097/IJSAT.v17.i3.11585) in a floating gold-trimmed monolith with
 * orbiting RAG/ML knowledge nodes.
 */
export default function ResearchMonument3D({ position = [-7.0, -4.0, -34] as [number, number, number] }) {
  const router = useRouter();
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const certTex = useLoader(THREE.TextureLoader, '/textures/certificate.webp');
  useMemo(() => {
    certTex.colorSpace = THREE.SRGBColorSpace;
    certTex.anisotropy = 8;
    certTex.needsUpdate = true;
  }, [certTex]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.25;
    }
    if (groupRef.current) {
      const targetScale = hovered ? 1.06 : 1.0;
      const s = THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 6, delta);
      groupRef.current.scale.setScalar(s);
    }
  });

  return (
    <group position={position}>
      {/* Pedestal */}
      <mesh position={[0, -1.7, 0]} receiveShadow>
        <cylinderGeometry args={[2.2, 2.5, 0.25, 64]} />
        <meshStandardMaterial color="#0e1018" metalness={0.85} roughness={0.22} />
      </mesh>
      <mesh position={[0, -1.56, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.05, 2.18, 64]} />
        <meshBasicMaterial color="#f59e0b" toneMapped={false} />
      </mesh>

      <Float speed={1.5} rotationIntensity={0.12} floatIntensity={0.25}>
        <group
          ref={groupRef}
          rotation={[0, 0.22, 0]}
          onClick={(e) => {
            e.stopPropagation();
            playTone('click');
            router.push('/#research');
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
            document.body.style.cursor = 'pointer';
            playTone('hover');
          }}
          onPointerOut={() => {
            setHovered(false);
            document.body.style.cursor = 'auto';
          }}
        >
          {/* Gold-Bezel Certificate Slab */}
          <RoundedBox args={[2.95, 2.15, 0.14]} radius={0.1} smoothness={4} castShadow>
            <meshStandardMaterial
              color="#f59e0b"
              metalness={0.92}
              roughness={0.18}
              emissive="#f59e0b"
              emissiveIntensity={hovered ? 0.45 : 0.16}
            />
          </RoundedBox>

          {/* Front & Back Certificate Texture */}
          <mesh position={[0, 0, 0.075]}>
            <planeGeometry args={[2.76, 1.96]} />
            <meshBasicMaterial map={certTex} />
          </mesh>
          <mesh position={[0, 0, -0.075]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[2.76, 1.96]} />
            <meshBasicMaterial map={certTex} />
          </mesh>

          {/* Halo Ring */}
          <mesh ref={ringRef} position={[0, 0, -0.1]}>
            <torusGeometry args={[1.95, 0.014, 16, 96]} />
            <meshBasicMaterial color="#fbbf24" toneMapped={false} />
          </mesh>

          <Html position={[0, -1.32, 0.1]} center distanceFactor={7}>
            <div className="pointer-events-none px-3 py-1 rounded-full bg-zinc-950/90 border border-amber-400/50 text-[11px] font-semibold text-amber-300 whitespace-nowrap">
              {research.paperId} · Impact Factor 9.88 · Click to Read Paper
            </div>
          </Html>
        </group>
      </Float>
    </group>
  );
}

