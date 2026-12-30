'use client';
import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Float, RoundedBox } from '@react-three/drei';
import Avatar from './Avatar';

/**
 * Island 2 — About Me:
 * Stylized 3D workspace (architectural desk, ultrawide monitor with glowing
 * code bars, angled laptop, smartphone on stand, and floating island base)
 * paired beside the 3D avatar.
 */
export default function WorkspaceIsland({ position = [7.5, -1.2, -7.5] as [number, number, number] }) {
  const screenGlowRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (screenGlowRef.current) {
      screenGlowRef.current.emissiveIntensity = 0.65 + Math.sin(t * 2.2) * 0.15;
    }
  });

  return (
    <group position={position}>
      {/* Floating Island Base */}
      <mesh position={[0, -1.55, 0]} receiveShadow>
        <cylinderGeometry args={[3.4, 2.8, 0.35, 64]} />
        <meshStandardMaterial color="#0d0f17" metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position={[0, -1.36, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.22, 3.36, 64]} />
        <meshBasicMaterial color="#f59e0b" toneMapped={false} />
      </mesh>

      {/* Avatar standing beside the workspace */}
      <Avatar position={[-1.55, 0.35, 0.15]} scale={0.72} interactive360={false} />

      {/* 3D Developer Desk + Devices */}
      <Float speed={1.4} rotationIntensity={0.08} floatIntensity={0.18}>
        <group position={[1.15, -0.35, 0]} rotation={[0, -0.32, 0]}>
          {/* Desk tabletop */}
          <RoundedBox args={[2.8, 0.12, 1.35]} radius={0.04} smoothness={4} castShadow receiveShadow>
            <meshStandardMaterial color="#181924" metalness={0.65} roughness={0.3} />
          </RoundedBox>
          {/* Gold front trim */}
          <mesh position={[0, 0, 0.68]}>
            <boxGeometry args={[2.76, 0.025, 0.02]} />
            <meshBasicMaterial color="#f59e0b" toneMapped={false} />
          </mesh>

          {/* Desk Legs */}
          <mesh position={[-1.15, -0.55, 0]} castShadow>
            <boxGeometry args={[0.1, 1.0, 1.1]} />
            <meshStandardMaterial color="#0f1018" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[1.15, -0.55, 0]} castShadow>
            <boxGeometry args={[0.1, 1.0, 1.1]} />
            <meshStandardMaterial color="#0f1018" metalness={0.85} roughness={0.2} />
          </mesh>

          {/* Ultrawide Center Monitor */}
          <group position={[0, 0.68, -0.25]}>
            <RoundedBox args={[1.65, 0.92, 0.06]} radius={0.03} smoothness={4} castShadow>
              <meshStandardMaterial color="#0b0c12" metalness={0.9} roughness={0.15} />
            </RoundedBox>
            {/* Glowing Screen */}
            <mesh position={[0, 0, 0.035]}>
              <planeGeometry args={[1.55, 0.82]} />
              <meshStandardMaterial
                ref={screenGlowRef}
                color="#0f172a"
                emissive="#f59e0b"
                emissiveIntensity={0.65}
                roughness={0.2}
              />
            </mesh>
            {/* Monitor Stand */}
            <mesh position={[0, -0.54, -0.04]}>
              <boxGeometry args={[0.14, 0.28, 0.08]} />
              <meshStandardMaterial color="#27272a" metalness={0.85} roughness={0.2} />
            </mesh>
            <mesh position={[0, -0.62, 0.04]}>
              <boxGeometry args={[0.55, 0.03, 0.32]} />
              <meshStandardMaterial color="#27272a" metalness={0.85} roughness={0.2} />
            </mesh>
          </group>

          {/* Open Laptop on Left */}
          <group position={[-0.85, 0.08, 0.18]} rotation={[0, 0.35, 0]}>
            <RoundedBox args={[0.68, 0.03, 0.46]} radius={0.01} smoothness={2}>
              <meshStandardMaterial color="#27272a" metalness={0.85} roughness={0.22} />
            </RoundedBox>
            <group position={[0, 0.22, -0.22]} rotation={[-0.25, 0, 0]}>
              <RoundedBox args={[0.68, 0.44, 0.025]} radius={0.01} smoothness={2}>
                <meshStandardMaterial color="#18181b" metalness={0.9} roughness={0.18} />
              </RoundedBox>
              <mesh position={[0, 0, 0.015]}>
                <planeGeometry args={[0.62, 0.38]} />
                <meshBasicMaterial color="#38bdf8" toneMapped={false} />
              </mesh>
            </group>
          </group>

          {/* Smartphone on Right (Flutter / Mobile Dev) */}
          <group position={[0.92, 0.2, 0.22]} rotation={[-0.35, -0.35, 0]}>
            <RoundedBox args={[0.24, 0.46, 0.03]} radius={0.03} smoothness={4}>
              <meshStandardMaterial color="#18181b" metalness={0.9} roughness={0.15} />
            </RoundedBox>
            <mesh position={[0, 0, 0.018]}>
              <planeGeometry args={[0.21, 0.41]} />
              <meshBasicMaterial color="#fbbf24" toneMapped={false} />
            </mesh>
          </group>
        </group>
      </Float>
    </group>
  );
}

