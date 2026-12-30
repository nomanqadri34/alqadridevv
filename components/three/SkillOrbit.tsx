'use client';
import React, { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Float, Html, RoundedBox } from '@react-three/drei';
import { SVGLoader } from 'three-stdlib';
import { techIcons, type TechIcon } from '@/lib/data/techIcons';
import { playTone } from '@/lib/sound';

type OrbitNodeProps = {
  icon: TechIcon;
  index: number;
  total: number;
};

/**
 * Single orbiting 3D tech node:
 * Extrudes the brand's actual SVG vector path into a 3D mesh mounted on a
 * metallic glass puck, with hover scale, emissive bloom, and HTML tooltip.
 */
function OrbitNode({ icon, index, total }: OrbitNodeProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  // Build extruded 3D geometry from the SVG path string once per icon
  const extrudedGeo = useMemo(() => {
    try {
      const loader = new SVGLoader();
      const svgData = loader.parse(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${icon.viewBox} ${icon.viewBox}"><path d="${icon.path}" /></svg>`,
      );
      const shapes: THREE.Shape[] = [];
      for (const p of svgData.paths) {
        const s = p.toShapes();
        shapes.push(...s);
      }
      if (shapes.length === 0) return null;
      const geo = new THREE.ExtrudeGeometry(shapes, {
        depth: 2.2,
        bevelEnabled: true,
        bevelThickness: 0.45,
        bevelSize: 0.35,
        bevelSegments: 2,
        curveSegments: 6,
      });
      geo.center();
      const s = 0.38 / icon.viewBox;
      geo.scale(s, -s, s);
      return geo;
    } catch {
      return null;
    }
  }, [icon.path, icon.viewBox]);

  // Distribute nodes across two inclined orbital rings
  const ring = index % 2;
  const angleOffset = (index / total) * Math.PI * 2;
  const radius = ring === 0 ? 2.55 : 3.35;
  const yTilt = ring === 0 ? 0.42 : -0.48;

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime() * (ring === 0 ? 0.28 : -0.22) + angleOffset;
    const x = Math.cos(t) * radius;
    const z = Math.sin(t) * radius;
    const y = Math.sin(t * 2) * yTilt;

    groupRef.current.position.set(x, y, z);
    // Always face toward the camera for legibility
    groupRef.current.lookAt(state.camera.position);

    const targetScale = hovered ? 1.38 : 1.0;
    const s = THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 8, delta);
    groupRef.current.scale.setScalar(s);
  });

  return (
    <group
      ref={groupRef}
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
      {/* Metallic Puck Backing */}
      <RoundedBox args={[0.68, 0.68, 0.12]} radius={0.14} smoothness={4}>
        <meshStandardMaterial
          color="#12131c"
          metalness={0.85}
          roughness={0.2}
          emissive={icon.color}
          emissiveIntensity={hovered ? 0.55 : 0.12}
        />
      </RoundedBox>

      {/* Extruded 3D Brand Logo */}
      {extrudedGeo && (
        <mesh geometry={extrudedGeo} position={[0, 0, 0.08]}>
          <meshStandardMaterial
            color={icon.color}
            emissive={icon.color}
            emissiveIntensity={hovered ? 1.4 : 0.65}
            metalness={0.4}
            roughness={0.25}
            toneMapped={false}
          />
        </mesh>
      )}

      {/* Floating Tooltip on Hover */}
      {hovered && (
        <Html position={[0, 0.58, 0]} center distanceFactor={7}>
          <div className="pointer-events-none px-3 py-1 rounded-full bg-zinc-950/95 border border-amber-400/60 text-xs font-semibold text-white shadow-xl whitespace-nowrap">
            {icon.name}
          </div>
        </Html>
      )}
    </group>
  );
}

/**
 * Island 3 — Skills:
 * Central glowing AI/Full-Stack icosahedron reactor core surrounded by 14
 * orbiting 3D extruded technology icons.
 */
export default function SkillOrbit({ position = [-7.5, -2.2, -16] as [number, number, number] }) {
  const coreRef = useRef<THREE.Mesh>(null);
  const cageRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (coreRef.current) {
      coreRef.current.rotation.y = t * 0.45;
      coreRef.current.rotation.x = t * 0.25;
    }
    if (cageRef.current) {
      cageRef.current.rotation.y = -t * 0.3;
      cageRef.current.rotation.z = t * 0.2;
    }
  });

  return (
    <group position={position}>
      {/* Central Glowing Core */}
      <Float speed={2} rotationIntensity={0.3} floatIntensity={0.35}>
        <mesh ref={coreRef}>
          <icosahedronGeometry args={[0.78, 1]} />
          <meshStandardMaterial
            color="#f59e0b"
            emissive="#f59e0b"
            emissiveIntensity={1.25}
            metalness={0.85}
            roughness={0.15}
            toneMapped={false}
          />
        </mesh>
        <mesh ref={cageRef}>
          <icosahedronGeometry args={[1.05, 1]} />
          <meshStandardMaterial color="#fbbf24" wireframe transparent opacity={0.45} />
        </mesh>
      </Float>

      {/* Orbital Guide Rings */}
      <mesh rotation={[Math.PI / 2.2, 0.15, 0]}>
        <torusGeometry args={[2.55, 0.008, 12, 96]} />
        <meshBasicMaterial color="#f59e0b" transparent opacity={0.35} />
      </mesh>
      <mesh rotation={[Math.PI / 1.8, -0.18, 0]}>
        <torusGeometry args={[3.35, 0.008, 12, 96]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.28} />
      </mesh>

      {/* 14 Extruded 3D Tech Icons */}
      {techIcons.map((icon, idx) => (
        <OrbitNode key={icon.id} icon={icon} index={idx} total={techIcons.length} />
      ))}
    </group>
  );
}

