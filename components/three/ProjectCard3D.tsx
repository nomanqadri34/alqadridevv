'use client';
import React, { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useLoader } from '@react-three/fiber';
import { Float, Html, RoundedBox } from '@react-three/drei';
import { useRouter } from 'next/navigation';
import { devices3D, type Project } from '@/lib/data/projects';
import { journey } from '@/lib/store/experience';
import { playTone } from '@/lib/sound';

export type ProjectCard3DProps = {
  project: Project;
  position: [number, number, number];
  rotation?: [number, number, number];
};

/**
 * Single 3D Device Mockup (Laptop or Smartphone Showcase) mapped with real
 * WebP screenshot textures, tilt-on-hover, cursor parallax, and click-to-open
 * the project's dedicated `/projects/[slug]` case study route.
 */
export function ProjectCard3D({ project, position, rotation = [0, 0, 0] }: ProjectCard3DProps) {
  const router = useRouter();
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const tex = useLoader(THREE.TextureLoader, project.texture || '/textures/projects/pjbite.webp');
  useMemo(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
  }, [tex]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const targetScale = hovered ? 1.09 : 1.0;
    const s = THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 7, delta);
    groupRef.current.scale.setScalar(s);

    // Subtle tilt-on-hover + parallax
    const targetRotY = rotation[1] + (hovered ? journey.pointer.x * 0.28 : journey.pointer.x * 0.08);
    const targetRotX = rotation[0] + (hovered ? -journey.pointer.y * 0.18 : 0);
    groupRef.current.rotation.y = THREE.MathUtils.damp(groupRef.current.rotation.y, targetRotY, 6, delta);
    groupRef.current.rotation.x = THREE.MathUtils.damp(groupRef.current.rotation.x, targetRotX, 6, delta);
  });

  const isPhoneShowcase = project.device === 'phone';

  return (
    <Float speed={1.5} rotationIntensity={0.08} floatIntensity={0.22}>
      <group
        ref={groupRef}
        position={position}
        rotation={rotation}
        onClick={(e) => {
          e.stopPropagation();
          playTone('click');
          router.push(`/projects/${project.slug}`);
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
        {isPhoneShowcase ? (
          /* Hamaal Triple-Screen Mobile Showcase Frame */
          <group>
            <RoundedBox args={[2.15, 1.38, 0.08]} radius={0.08} smoothness={4} castShadow>
              <meshStandardMaterial
                color="#12131c"
                metalness={0.9}
                roughness={0.18}
                emissive="#f59e0b"
                emissiveIntensity={hovered ? 0.35 : 0.08}
              />
            </RoundedBox>
            <mesh position={[0, 0, 0.045]}>
              <planeGeometry args={[2.02, 1.26]} />
              <meshBasicMaterial map={tex} />
            </mesh>
          </group>
        ) : (
          /* 3D Laptop Device Mockup */
          <group>
            {/* Screen Lid */}
            <RoundedBox args={[2.05, 1.32, 0.06]} radius={0.05} smoothness={4} castShadow>
              <meshStandardMaterial
                color="#151621"
                metalness={0.88}
                roughness={0.2}
                emissive="#f59e0b"
                emissiveIntensity={hovered ? 0.32 : 0.06}
              />
            </RoundedBox>
            <mesh position={[0, 0, 0.034]}>
              <planeGeometry args={[1.92, 1.2]} />
              <meshBasicMaterial map={tex} />
            </mesh>
            {/* Keyboard Base Deck */}
            <RoundedBox
              args={[2.15, 0.06, 1.15]}
              radius={0.025}
              smoothness={4}
              position={[0, -0.68, 0.52]}
              rotation={[0.08, 0, 0]}
            >
              <meshStandardMaterial color="#1f202e" metalness={0.85} roughness={0.25} />
            </RoundedBox>
          </group>
        )}

        {/* Floating Label Pill */}
        <Html position={[0, -0.98, 0.25]} center distanceFactor={8}>
          <div
            className={`pointer-events-none px-3 py-1 rounded-full border text-[11px] font-semibold transition-all whitespace-nowrap ${
              hovered
                ? 'bg-amber-500 text-black border-amber-300 shadow-lg scale-105'
                : 'bg-zinc-950/85 text-zinc-200 border-white/15'
            }`}
          >
            {project.title.split('—')[0].trim()} · {hovered ? 'Open Case Study →' : project.device === 'phone' ? 'Flutter App' : 'Next.js'}
          </div>
        </Html>
      </group>
    </Float>
  );
}

/**
 * Island 4 — Projects Showcase Gallery:
 * Displays featured client & AI/mobile builds in a semi-circular 3D stage.
 */
export default function ProjectsIsland3D({ position = [8.0, -3.2, -25] as [number, number, number] }) {
  const layout: { pos: [number, number, number]; rot: [number, number, number] }[] = [
    { pos: [-2.6, 0.55, 0.3], rot: [0, 0.28, 0] },
    { pos: [0, 0.72, -0.25], rot: [0, 0, 0] },
    { pos: [2.6, 0.55, 0.3], rot: [0, -0.28, 0] },
    { pos: [-1.45, -1.05, 0.55], rot: [0, 0.16, 0] },
    { pos: [1.45, -1.05, 0.55], rot: [0, -0.16, 0] },
  ];

  return (
    <group position={position}>
      {devices3D.slice(0, 5).map((project, idx) => {
        const slot = layout[idx] || layout[0];
        return <ProjectCard3D key={project.slug} project={project} position={slot.pos} rotation={slot.rot} />;
      })}
    </group>
  );
}

