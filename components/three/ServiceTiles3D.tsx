'use client';
import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Float, Html, RoundedBox } from '@react-three/drei';
import { services } from '@/lib/data/content';
import { playTone } from '@/lib/sound';

const TILE_COLORS = ['#f59e0b', '#38bdf8', '#a855f7', '#22c55e', '#ec4899', '#eab308'];

function ServiceTile({
  service,
  index,
  position,
}: {
  service: (typeof services)[number];
  index: number;
  position: [number, number, number];
}) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const accent = TILE_COLORS[index % TILE_COLORS.length];

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const targetRotY = flipped || hovered ? Math.PI : 0;
    groupRef.current.rotation.y = THREE.MathUtils.damp(groupRef.current.rotation.y, targetRotY, 6, delta);
    const targetScale = hovered ? 1.12 : 1.0;
    const s = THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 7, delta);
    groupRef.current.scale.setScalar(s);
  });

  return (
    <Float speed={1.6} rotationIntensity={0.1} floatIntensity={0.2}>
      <group
        ref={groupRef}
        position={position}
        onClick={(e) => {
          e.stopPropagation();
          setFlipped((f) => !f);
          playTone('click');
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
        <RoundedBox args={[1.55, 1.15, 0.14]} radius={0.12} smoothness={4} castShadow>
          <meshPhysicalMaterial
            color="#131520"
            metalness={0.85}
            roughness={0.2}
            clearcoat={0.9}
            emissive={accent}
            emissiveIntensity={hovered ? 0.45 : 0.12}
          />
        </RoundedBox>

        {/* Glowing Accent Bar */}
        <mesh position={[0, 0.42, 0.075]}>
          <boxGeometry args={[1.1, 0.04, 0.02]} />
          <meshBasicMaterial color={accent} toneMapped={false} />
        </mesh>

        {/* Geometric Emblem on Front */}
        <mesh position={[0, -0.04, 0.08]}>
          <octahedronGeometry args={[0.24, 0]} />
          <meshStandardMaterial
            color={accent}
            emissive={accent}
            emissiveIntensity={0.9}
            metalness={0.7}
            roughness={0.2}
            toneMapped={false}
          />
        </mesh>

        {/* Back side emblem (visible when flipped) */}
        <mesh position={[0, 0, -0.08]} rotation={[0, Math.PI, 0]}>
          <torusGeometry args={[0.26, 0.04, 16, 48]} />
          <meshBasicMaterial color={accent} toneMapped={false} />
        </mesh>

        <Html position={[0, -0.78, 0]} center distanceFactor={8}>
          <div className="pointer-events-none px-2.5 py-0.5 rounded-full bg-zinc-950/90 border border-white/15 text-[11px] font-medium text-zinc-200 whitespace-nowrap">
            {service.title}
          </div>
        </Html>
      </group>
    </Float>
  );
}

/**
 * Island 6 — Services:
 * 6 interactive 3D tiles arranged in a 3×2 floating matrix that flip and
 * expand on hover or click.
 */
export default function ServiceTiles3D({ position = [7.0, -5.0, -43] as [number, number, number] }) {
  const slots: [number, number, number][] = [
    [-2.0, 0.78, 0],
    [0, 0.78, -0.2],
    [2.0, 0.78, 0],
    [-2.0, -0.82, 0],
    [0, -0.82, -0.2],
    [2.0, -0.82, 0],
  ];

  return (
    <group position={position}>
      {services.map((service, i) => (
        <ServiceTile key={service.id} service={service} index={i} position={slots[i]} />
      ))}
    </group>
  );
}

