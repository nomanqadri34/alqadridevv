'use client';
import React, { Suspense, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { AdaptiveDpr, PerformanceMonitor, Preload } from '@react-three/drei';
import { journey, useExperience, type Tier } from '@/lib/store/experience';
import { cameraSpline, lookAtSpline } from './waypoints';
import StudioEnvironment from './StudioEnvironment';
import Avatar from './Avatar';
import WorkspaceIsland from './WorkspaceIsland';
import SkillOrbit from './SkillOrbit';
import ProjectsIsland3D from './ProjectCard3D';
import ResearchMonument3D from './ResearchMonument3D';
import ServiceTiles3D from './ServiceTiles3D';
import ContactObject3D from './ContactObject3D';

/**
 * Smooth spline camera rig:
 * Interpolates the camera position and lookAt target along the 7 island
 * waypoints based on `journey.t` (0..6) and applies subtle cursor parallax.
 */
function CameraRig() {
  const smoothTRef = useRef(0);
  const desiredPos = useRef(new THREE.Vector3());
  const desiredLook = useRef(new THREE.Vector3());
  const currentLook = useRef(new THREE.Vector3(-1.15, 0.15, 0));
  const readyMarkedRef = useRef(false);
  const setSceneReady = useExperience((s) => s.setSceneReady);

  useFrame((state, delta) => {
    if (!readyMarkedRef.current) {
      readyMarkedRef.current = true;
      setSceneReady(true);
    }

    const maxIndex = 6;
    const clamped = THREE.MathUtils.clamp(journey.t / maxIndex, 0, 1);
    smoothTRef.current = THREE.MathUtils.damp(smoothTRef.current, clamped, 4.5, delta);

    cameraSpline.getPointAt(smoothTRef.current, desiredPos.current);
    lookAtSpline.getPointAt(smoothTRef.current, desiredLook.current);

    // Subtle pointer parallax
    desiredPos.current.x += journey.pointer.x * 0.32;
    desiredPos.current.y += journey.pointer.y * 0.18;

    state.camera.position.lerp(desiredPos.current, 1 - Math.exp(-6 * delta));
    currentLook.current.lerp(desiredLook.current, 1 - Math.exp(-6 * delta));
    state.camera.lookAt(currentLook.current);
  });

  return null;
}

export default function Scene({ tier }: { tier: Tier }) {
  const setTier = useExperience((s) => s.setTier);
  const [tabVisible, setTabVisible] = useState(true);
  const [eventSourceEl, setEventSourceEl] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setEventSourceEl(document.body);
    const onVis = () => setTabVisible(document.visibilityState === 'visible');
    const onMove = (e: PointerEvent) => {
      journey.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      journey.pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  const maxDpr = tier === 'high' ? 1.75 : 1.35;

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none select-none"
      aria-hidden="true"
    >
      <Canvas
        dpr={[1, maxDpr]}
        frameloop={tabVisible ? 'always' : 'never'}
        camera={{ fov: 46, near: 0.1, far: 90, position: [0, 0.35, 5.4] }}
        gl={{
          antialias: tier === 'high',
          powerPreference: 'high-performance',
          alpha: false,
          stencil: false,
        }}
        eventSource={eventSourceEl ?? undefined}
        eventPrefix="client"
      >
        <PerformanceMonitor
          onDecline={() => {
            if (tier === 'high') setTier('medium');
          }}
        />
        <AdaptiveDpr pixelated />

        <Suspense fallback={null}>
          <StudioEnvironment tier={tier} />
          <CameraRig />

          {/* Island 1: Hero Avatar (360° interactive) */}
          <Avatar position={[1.55, 0.05, 0]} scale={1} interactive360 />

          {/* Island 2: About Workspace + Avatar */}
          <WorkspaceIsland />

          {/* Island 3: Skills Orbit */}
          <SkillOrbit />

          {/* Island 4: Projects 3D Devices */}
          <ProjectsIsland3D />

          {/* Island 5: Published Research Monument */}
          <ResearchMonument3D />

          {/* Island 6: Services Interactive Tiles */}
          <ServiceTiles3D />

          {/* Island 7: Contact 3D Envelope */}
          <ContactObject3D />

          <Preload all />
        </Suspense>
      </Canvas>
    </div>
  );
}

