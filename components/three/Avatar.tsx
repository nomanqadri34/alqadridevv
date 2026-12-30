'use client';
import React, { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useLoader } from '@react-three/fiber';
import { Float, Html, PresentationControls, RoundedBox, useGLTF } from '@react-three/drei';
import { site } from '@/lib/site';
import { journey } from '@/lib/store/experience';
import { playTone } from '@/lib/sound';

export type AvatarProps = {
  position?: [number, number, number];
  scale?: number;
  /** Enable full 360° drag-to-rotate controls on the Hero avatar. */
  interactive360?: boolean;
};

/**
 * Optional external GLB loader (used when `site.avatarModel` is set to `/models/avatar.glb`).
 * Supports Draco & Meshopt compressed models automatically via `@react-three/drei`'s `useGLTF`.
 */
function GlbAvatarMesh({ url }: { url: string }) {
  const { scene } = useGLTF(url, true, true);
  const cloned = useMemo(() => scene.clone(), [scene]);
  return <primitive object={cloned} position={[0, -1.1, 0]} scale={1.25} />;
}

/**
 * Stylized 3D Portrait Medallion + Bust Sculpture with 360° rotation,
 * breathing idle animation, cursor tracking, and orbital golden rings.
 * Uses the high-resolution stylized 3D render of Mohd Noman Qadri on the front
 * and an engraved metallic cyber-emblem on the reverse so rotating 360° looks
 * intentional and bespoke from every angle.
 */
export default function Avatar({
  position = [1.55, 0.05, 0],
  scale = 1,
  interactive360 = true,
}: AvatarProps) {
  const rootRef = useRef<THREE.Group>(null);
  const bustRef = useRef<THREE.Group>(null);
  const ringOuterRef = useRef<THREE.Mesh>(null);
  const ringInnerRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const portraitTex = useLoader(THREE.TextureLoader, '/textures/portrait.webp');
  useMemo(() => {
    portraitTex.colorSpace = THREE.SRGBColorSpace;
    portraitTex.anisotropy = 8;
    portraitTex.needsUpdate = true;
  }, [portraitTex]);

  // Subtle relief displacement map derived from the portrait texture itself
  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (bustRef.current) {
      // Subtle idle breathing
      bustRef.current.position.y = Math.sin(t * 1.7) * 0.055;
      // Head / bust follows cursor smoothly
      const targetRotY = journey.pointer.x * 0.38;
      const targetRotX = -journey.pointer.y * 0.22;
      bustRef.current.rotation.y = THREE.MathUtils.damp(bustRef.current.rotation.y, targetRotY, 4, delta);
      bustRef.current.rotation.x = THREE.MathUtils.damp(bustRef.current.rotation.x, targetRotX, 4, delta);
    }
    if (ringOuterRef.current) {
      ringOuterRef.current.rotation.z = t * 0.22;
      ringOuterRef.current.rotation.x = Math.sin(t * 0.5) * 0.18;
    }
    if (ringInnerRef.current) {
      ringInnerRef.current.rotation.y = -t * 0.35;
      ringInnerRef.current.rotation.z = Math.cos(t * 0.4) * 0.25;
    }
  });

  const content = (
    <group
      ref={bustRef}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'grab';
        playTone('hover');
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {site.avatarModel ? (
        <GlbAvatarMesh url={site.avatarModel} />
      ) : (
        <group>
          {/* Sculpted Obsidian & Brushed-Gold Frame */}
          <RoundedBox args={[2.18, 2.72, 0.22]} radius={0.22} smoothness={6} castShadow receiveShadow>
            <meshPhysicalMaterial
              color="#111218"
              metalness={0.85}
              roughness={0.18}
              clearcoat={1}
              clearcoatRoughness={0.12}
            />
          </RoundedBox>

          {/* Gold Rim Bezel */}
          <RoundedBox args={[2.24, 2.78, 0.16]} radius={0.24} smoothness={6}>
            <meshStandardMaterial
              color="#f59e0b"
              metalness={0.95}
              roughness={0.2}
              emissive="#f59e0b"
              emissiveIntensity={hovered ? 0.35 : 0.15}
            />
          </RoundedBox>

          {/* Front: Stylized 3D Portrait of Mohd Noman Qadri with subtle curvature */}
          <mesh position={[0, 0, 0.118]}>
            <planeGeometry args={[2.0, 2.54, 32, 32]} />
            <meshStandardMaterial
              map={portraitTex}
              roughness={0.28}
              metalness={0.08}
            />
          </mesh>

          {/* Back (visible when rotated 180° in 360° mode): Portrait + golden core crest */}
          <mesh position={[0, 0, -0.118]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[2.0, 2.54]} />
            <meshStandardMaterial
              map={portraitTex}
              roughness={0.32}
              metalness={0.15}
            />
          </mesh>

          {/* Reverse-side glowing geometric holo-crest */}
          <mesh position={[0, 0, -0.125]} rotation={[0, Math.PI, 0]}>
            <ringGeometry args={[0.62, 0.68, 48]} />
            <meshBasicMaterial color="#fbbf24" toneMapped={false} />
          </mesh>
        </group>
      )}

      {/* Orbital Gyroscope Rings (360° visual depth cues) */}
      <mesh ref={ringOuterRef} scale={hovered ? 1.04 : 1}>
        <torusGeometry args={[1.75, 0.018, 16, 96]} />
        <meshStandardMaterial
          color="#fbbf24"
          metalness={0.9}
          roughness={0.15}
          emissive="#f59e0b"
          emissiveIntensity={0.8}
          toneMapped={false}
        />
      </mesh>

      <mesh ref={ringInnerRef} rotation={[Math.PI / 3, 0.4, 0]}>
        <torusGeometry args={[1.95, 0.01, 12, 96]} />
        <meshStandardMaterial
          color="#38bdf8"
          metalness={0.8}
          roughness={0.2}
          emissive="#38bdf8"
          emissiveIntensity={0.6}
          toneMapped={false}
        />
      </mesh>

      {/* Interactive 360° Badge Pill */}
      {interactive360 && (
        <Html position={[0, -1.62, 0.2]} center distanceFactor={6} zIndexRange={[10, 0]}>
          <div className="pointer-events-none select-none flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-950/85 border border-amber-400/40 text-[11px] font-medium text-amber-300 shadow-lg backdrop-blur-md whitespace-nowrap">
            <span className="inline-block w-2 h-2 rounded-full bg-amber-400 animate-ping" />
            Drag 360° · Interactive 3D Portrait
          </div>
        </Html>
      )}
    </group>
  );

  return (
    <group ref={rootRef} position={position} scale={scale}>
      {/* Floating Studio Pedestal / Platform */}
      <group position={[0, -1.85, 0]}>
        <mesh receiveShadow castShadow>
          <cylinderGeometry args={[1.65, 1.95, 0.22, 64]} />
          <meshStandardMaterial color="#0f1016" metalness={0.85} roughness={0.22} />
        </mesh>
        {/* Glowing Neon Platform Rim */}
        <mesh position={[0, 0.115, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.52, 1.64, 64]} />
          <meshBasicMaterial color="#f59e0b" toneMapped={false} />
        </mesh>
        <mesh position={[0, -0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.82, 1.9, 64]} />
          <meshBasicMaterial color="#fbbf24" toneMapped={false} />
        </mesh>
      </group>

      <Float speed={1.6} rotationIntensity={0.12} floatIntensity={0.25}>
        {interactive360 ? (
          <PresentationControls
            global={false}
            cursor={true}
            snap={false}
            speed={1.6}
            zoom={1}
            rotation={[0, -0.18, 0]}
            polar={[-Math.PI / 4, Math.PI / 4]}
            azimuth={[-Infinity, Infinity]}
          >
            {content}
          </PresentationControls>
        ) : (
          content
        )}
      </Float>
    </group>
  );
}

