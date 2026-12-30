'use client';
import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Float, RoundedBox } from '@react-three/drei';
import { useExperience } from '@/lib/store/experience';

/**
 * Island 7 — Contact:
 * 3D metallic-gold envelope & holographic letter that opens and glows when
 * the user focuses any field in the Contact form, and performs a launch pulse
 * when a message is sent.
 */
export default function ContactObject3D({ position = [0, -6.0, -52] as [number, number, number] }) {
  const formFocused = useExperience((s) => s.formFocused);
  const formSent = useExperience((s) => s.formSent);

  const groupRef = useRef<THREE.Group>(null);
  const flapRef = useRef<THREE.Group>(null);
  const letterRef = useRef<THREE.Mesh>(null);
  const lastSentRef = useRef(formSent);
  const launchBoostRef = useRef(0);

  // Triangle geometry for the envelope top flap
  const flapGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-1.15, 0);
    shape.lineTo(1.15, 0);
    shape.lineTo(0, -0.78);
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: false });
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (formSent !== lastSentRef.current) {
      lastSentRef.current = formSent;
      launchBoostRef.current = 1.0;
    }
    launchBoostRef.current = THREE.MathUtils.damp(launchBoostRef.current, 0, 3, delta);

    if (flapRef.current) {
      // Open flap when form is focused or just submitted
      const targetFlapRot = formFocused || launchBoostRef.current > 0.1 ? -Math.PI * 0.82 : -0.15;
      flapRef.current.rotation.x = THREE.MathUtils.damp(flapRef.current.rotation.x, targetFlapRot, 6, delta);
    }
    if (letterRef.current) {
      const targetY = formFocused ? 0.52 : 0.02;
      letterRef.current.position.y = THREE.MathUtils.damp(
        letterRef.current.position.y,
        targetY + launchBoostRef.current * 0.8,
        6,
        delta,
      );
    }
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(t * 0.8) * 0.25 + launchBoostRef.current * Math.PI * 2;
      const s = 1 + (formFocused ? 0.08 : 0) + launchBoostRef.current * 0.25;
      groupRef.current.scale.setScalar(THREE.MathUtils.damp(groupRef.current.scale.x, s, 6, delta));
    }
  });

  return (
    <group position={position}>
      <Float speed={1.8} rotationIntensity={0.2} floatIntensity={0.3}>
        <group ref={groupRef} position={[-1.6, 0.2, 0]} rotation={[0.1, 0.35, 0]}>
          {/* Envelope Body */}
          <RoundedBox args={[2.35, 1.5, 0.16]} radius={0.08} smoothness={4} castShadow>
            <meshPhysicalMaterial
              color="#151722"
              metalness={0.85}
              roughness={0.2}
              clearcoat={1}
              emissive="#f59e0b"
              emissiveIntensity={formFocused ? 0.45 : 0.12}
            />
          </RoundedBox>

          {/* Gold Trim Seal */}
          <mesh position={[0, -0.05, 0.09]}>
            <cylinderGeometry args={[0.18, 0.18, 0.03, 32]} />
            <meshStandardMaterial
              color="#fbbf24"
              metalness={0.95}
              roughness={0.15}
              emissive="#f59e0b"
              emissiveIntensity={0.8}
              toneMapped={false}
            />
          </mesh>

          {/* Rising Holographic Letter Sheet */}
          <mesh ref={letterRef} position={[0, 0.02, 0]}>
            <boxGeometry args={[1.95, 1.15, 0.03]} />
            <meshStandardMaterial
              color="#fef3c7"
              emissive="#fbbf24"
              emissiveIntensity={formFocused ? 0.85 : 0.25}
              roughness={0.2}
            />
          </mesh>

          {/* Hinged Top Flap */}
          <group ref={flapRef} position={[0, 0.74, 0.06]}>
            <mesh geometry={flapGeo}>
              <meshStandardMaterial
                color="#f59e0b"
                metalness={0.9}
                roughness={0.2}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        </group>
      </Float>
    </group>
  );
}

