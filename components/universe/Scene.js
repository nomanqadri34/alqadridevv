'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { useUniverse } from './store';
import { ITEMS, WALL } from './items';
import { makeCardTexture, curvedPanelGeometry } from './cardTexture';
import Character from './Character';

const damp = THREE.MathUtils.damp;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const introT = () => useUniverse.getState().intro.t;
/** 0 = top view of the wall (the "donut"), 1 = standing inside at eye level. */
export const descent = () => easeInOut(seg(introT(), 0.45, 1));

export const MOUND_TOP = 0.5;

/* ---------------- Deep-space dome ---------------- */
function Dome() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `varying vec3 vP; void main(){
          float h = vP.y;
          vec3 deep = vec3(0.008,0.012,0.024), navy = vec3(0.03,0.06,0.11), cyan = vec3(0.0,0.55,0.7);
          vec3 col = mix(navy, deep, smoothstep(0.0, 0.7, abs(h)));
          col += cyan * exp(-abs(h - 0.05) * 9.0) * 0.12;
          gl_FragColor = vec4(col, 1.0);
        }`,
      }),
    [],
  );
  return (
    <mesh material={mat}>
      <sphereGeometry args={[60, 32, 16]} />
    </mesh>
  );
}

/* ---------------- Code-rain wall behind the panels ---------------- */
function Backing({ reducedMotion }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        uniforms: { uTop: { value: WALL.top }, uTime: { value: 0 } },
        vertexShader: `varying vec3 vW; void main(){ vW = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `uniform float uTop; uniform float uTime; varying vec3 vW;
          float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
          void main(){
            float y = vW.y + uTop * 0.5;                       // 0 .. top
            float u = (atan(vW.z, vW.x) / 6.2831853 + 0.5) * 240.0;
            float col = floor(u);
            float rows = y * 8.0;
            float speed = 0.5 + h1(vec2(col, 1.0)) * 1.2;
            float cell = floor(rows + uTime * speed * 3.0);
            vec2 f = vec2(fract(u), fract(rows + uTime * speed * 3.0));
            // glyph made of lit sub-blocks, changing now and then
            vec2 g = floor(f * vec2(3.0, 5.0));
            float flick = floor(uTime * 1.5 + h1(vec2(col, cell)) * 8.0);
            float bit = step(0.5, h1(vec2(col * 3.0 + g.x, cell * 7.0 + g.y + flick * 0.37)));
            float inside = step(0.16, f.x) * step(f.x, 0.84) * step(0.12, f.y) * step(f.y, 0.88);
            // falling trail: brightest at the head
            float len = 14.0 + h1(vec2(col, 3.0)) * 26.0;
            float t = fract((cell + h1(vec2(col, 5.0)) * 97.0) / len);
            float trail = pow(t, 4.0) * step(0.35, h1(vec2(col, floor((cell + h1(vec2(col, 5.0)) * 97.0) / len))));
            vec3 base = vec3(0.006, 0.014, 0.026);
            vec3 green = vec3(0.12, 0.95, 0.62), cyan = vec3(0.09, 0.88, 1.0);
            vec3 glyph = mix(cyan, green, h1(vec2(col, 9.0)));
            float lit = bit * inside * trail;
            vec3 c = base + glyph * lit * 0.55 + vec3(0.8, 1.0, 1.0) * lit * step(0.97, t) * 0.4;
            // soft cyan wash around eye level, dark top and bottom
            c += vec3(0.0, 0.2, 0.28) * exp(-pow((y / uTop - 0.4) * 2.6, 2.0)) * 0.35;
            c *= smoothstep(0.0, 0.08, y / uTop) * (1.0 - smoothstep(0.9, 1.0, y / uTop) * 0.8);
            gl_FragColor = vec4(c, 1.0);
          }`,
      }),
    [],
  );
  useFrame((_, dt) => {
    mat.uniforms.uTime.value += dt * (reducedMotion ? 0.15 : 1);
  });
  useEffect(() => () => mat.dispose(), [mat]);
  return (
    <mesh material={mat} position-y={WALL.top / 2}>
      <cylinderGeometry args={[WALL.radius + 0.25, WALL.radius + 0.25, WALL.top, 96, 1, true]} />
    </mesh>
  );
}

/* ---------------- Grid floor + tech platform the character stands on ---------------- */
function Ground() {
  const groundMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        extensions: { derivatives: true },
        vertexShader: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `varying vec2 vP; void main(){
          float r = length(vP);
          vec2 q = vP * 1.4;
          vec2 g = abs(fract(q - 0.5) - 0.5) / fwidth(q);
          float line = 1.0 - min(min(g.x, g.y), 1.0);
          float ring = 1.0 - min(abs(fract(r * 0.5) - 0.5) / fwidth(r * 0.5), 1.0);
          float fade = 1.0 - smoothstep(2.0, 7.5, r);
          vec3 base = vec3(0.01, 0.016, 0.028);
          vec3 c = base + vec3(0.05, 0.6, 0.75) * line * 0.22 * fade + vec3(0.1, 0.9, 1.0) * ring * 0.12 * fade;
          c += vec3(0.0, 0.12, 0.16) * exp(-r * 0.9);
          gl_FragColor = vec4(c, 1.0);
        }`,
      }),
    [],
  );
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} material={groundMat}>
        <circleGeometry args={[WALL.radius + 0.3, 96]} />
      </mesh>
      {/* stepped metal platform, top at MOUND_TOP */}
      <mesh position-y={0.12}>
        <cylinderGeometry args={[1.62, 1.72, 0.24, 6]} />
        <meshStandardMaterial color="#0c1422" metalness={0.75} roughness={0.38} flatShading />
      </mesh>
      <mesh position-y={0.37}>
        <cylinderGeometry args={[1.3, 1.4, 0.26, 6]} />
        <meshStandardMaterial color="#111b2c" metalness={0.75} roughness={0.32} flatShading />
      </mesh>
      {/* glowing edges */}
      <mesh position-y={0.245} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
        <ringGeometry args={[1.56, 1.62, 6]} />
        <meshBasicMaterial color="#16E0FF" toneMapped={false} />
      </mesh>
      <mesh position-y={MOUND_TOP + 0.002} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
        <ringGeometry args={[1.22, 1.3, 6]} />
        <meshBasicMaterial color="#16E0FF" toneMapped={false} />
      </mesh>
      <mesh position-y={MOUND_TOP + 0.003} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.55, 0.58, 48]} />
        <meshBasicMaterial color="#2bf5a8" transparent opacity={0.7} toneMapped={false} />
      </mesh>
    </>
  );
}

/* ---------------- Floating data particles ---------------- */
function Dust({ mobile }) {
  const geo = useMemo(() => {
    const n = mobile ? 160 : 420;
    const p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * (WALL.radius - 0.4);
      p.set([Math.cos(a) * r, Math.random() * WALL.top, Math.sin(a) * r], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    return g;
  }, [mobile]);
  const ref = useRef();
  useFrame((s, dt) => {
    if (!ref.current) return;
    ref.current.rotation.y += dt * 0.02;
    ref.current.position.y = Math.sin(s.clock.elapsedTime * 0.2) * 0.15;
  });
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial size={0.035} color="#7df9e0" transparent opacity={0.5} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

/* ---------------- One curved panel on the wall ---------------- */
function Panel({ item, index, onLoaded, mobile }) {
  const [tex, setTex] = useState(null);
  // geometry centred on the panel itself, so scaling grows it in place
  const geo = useMemo(() => curvedPanelGeometry(WALL.w, WALL.h, WALL.radius, 24).translate(0, 0, WALL.radius), []);
  const ref = useRef();
  const mat = useRef();
  const edge = useRef();
  const [hover, setHover] = useState(false);

  useEffect(() => {
    let alive = true;
    makeCardTexture(item, { width: mobile ? 512 : 768, aspect: WALL.w / WALL.h }).then((t) => {
      if (!alive) return t.dispose();
      setTex(t);
      onLoaded();
    });
    return () => {
      alive = false;
    };
  }, [item, mobile, onLoaded]);
  useEffect(() => () => tex?.dispose(), [tex]);
  useEffect(() => () => geo.dispose(), [geo]);

  useFrame((_, dt) => {
    const st = useUniverse.getState();
    const g = ref.current;
    if (!g) return;
    const active = st.index === index && st.phase === 'world';
    const opened = st.open === item;
    const target = opened ? 1.18 : active ? 1.08 : hover ? 1.03 : 1;
    const pull = opened ? 1.6 : active ? 0.55 : hover ? 0.15 : 0;
    g.scale.setScalar(damp(g.scale.x, target, 6, dt));
    g.position.z = damp(g.position.z, -WALL.radius + pull, 5, dt);
    if (mat.current) mat.current.opacity = damp(mat.current.opacity, st.phase === 'world' && !active ? 0.82 : 1, 4, dt);
    if (edge.current) edge.current.opacity = damp(edge.current.opacity, active ? 0.9 : hover ? 0.35 : 0, 6, dt);
  });

  const onClick = (e) => {
    e.stopPropagation();
    const st = useUniverse.getState();
    if (st.dragMoved || st.phase !== 'world') return;
    if (st.index === index) st.activate(item);
    else st.go(index);
  };

  return (
    <group rotation-y={-item.col * WALL.colStep}>
      <group ref={ref} position={[0, WALL.rowY[item.row], -WALL.radius]}>
        {/* outline glow of the focused panel */}
        <mesh geometry={geo} scale={[1.035, 1.06, 1]} position-z={-0.02}>
          <meshBasicMaterial ref={edge} color={item.accent} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
        <mesh
          geometry={geo}
          onClick={onClick}
          onPointerOver={(e) => (e.stopPropagation(), setHover(true), (document.body.style.cursor = 'pointer'))}
          onPointerOut={() => (setHover(false), (document.body.style.cursor = ''))}
        >
          <meshBasicMaterial ref={mat} map={tex} transparent toneMapped={false} side={THREE.DoubleSide} visible={!!tex} />
        </mesh>
      </group>
    </group>
  );
}

/* ---------------- The cylinder wall of panels ---------------- */
function Wall({ onLoaded, mobile, focus }) {
  const ref = useRef();
  useFrame((s, dt) => {
    const st = useUniverse.getState();
    const g = ref.current;
    if (!g) return;
    const col = ITEMS[st.index].col;
    const intro = 1 - descent();
    // during the intro the wall turns slowly; afterwards it follows the focused column (+ live drag)
    const target = focus + col * WALL.colStep + st.drag + intro * (s.clock.elapsedTime * 0.08 - 0.9);
    g.rotation.y = st.phase === 'world' ? damp(g.rotation.y, target, st.drag ? 16 : 3.4, dt) : target;
  });
  return (
    <group ref={ref}>
      {ITEMS.map((item, i) => (
        <Panel key={item.id} item={item} index={i} onLoaded={onLoaded} mobile={mobile} />
      ))}
    </group>
  );
}

/* ---------------- Camera: top view "donut" → descent → eye level ---------------- */
const vA = new THREE.Vector3();
const vB = new THREE.Vector3();
function CameraRig({ mobile }) {
  const { camera, pointer, size } = useThree();
  const inspect = useUniverse((s) => s.inspect);
  const look = useRef(new THREE.Vector3(0, 0, 0));
  const aspect = size.width / size.height;
  const home = mobile
    ? { pos: [0, 2.0, 5.0], look: [0, 2.4, -6], fov: 70 }
    : { pos: [0, 1.85, 4.1], look: [1.2, 2.35, -6], fov: 56 };
  // high enough that the whole wall reads as a ring of tiles
  const topY = WALL.top + (aspect < 1 ? 15 : 9.5);
  useFrame((_, dt) => {
    const st = useUniverse.getState();
    if (st.inspect) return;
    const k = descent();
    const rowOffset = WALL.rowY[ITEMS[st.index].row] - WALL.rowY[1];
    const px = home.pos[0] + pointer.x * (mobile ? 0.05 : 0.22) * k;
    const py = home.pos[1] + pointer.y * (mobile ? 0.03 : 0.1) * k;
    const pz = home.pos[2] - (st.open ? 0.5 : 0);
    // path: straight down first, then forward to the eye-level spot
    vA.set(THREE.MathUtils.lerp(0, px, k), THREE.MathUtils.lerp(topY, py, k), THREE.MathUtils.lerp(0.35, pz, Math.pow(k, 0.6)));
    if (st.phase === 'world') camera.position.lerp(vA, 1 - Math.exp(-3.5 * dt));
    else camera.position.copy(vA);
    vB.set(home.look[0] * k, THREE.MathUtils.lerp(0, home.look[1] + rowOffset * 0.6, k), home.look[2] * k);
    if (st.phase === 'world') look.current.lerp(vB, 1 - Math.exp(-3 * dt));
    else look.current.copy(vB);
    camera.fov = THREE.MathUtils.lerp(mobile ? 64 : 50, home.fov, k);
    camera.updateProjectionMatrix();
    camera.lookAt(look.current);
  });
  return inspect ? (
    <OrbitControls
      makeDefault
      target={[0, MOUND_TOP + 0.95, 0]}
      enablePan={false}
      enableDamping
      minDistance={1.8}
      maxDistance={WALL.radius - 1.2}
      minPolarAngle={Math.PI * 0.2}
      maxPolarAngle={Math.PI * 0.52}
    />
  ) : null;
}

export default function Scene({ mobile, quality, onLoaded }) {
  const focus = mobile ? 0 : -0.28; // focused column sits just right of the character on desktop
  return (
    <>
      <color attach="background" args={['#04070d']} />
      <fog attach="fog" args={['#050a14', 14, 40]} />
      <hemisphereLight args={['#9fd8ff', '#05070c', 0.75]} />
      <directionalLight position={[3, 6, 5]} intensity={1.6} color="#d6ecff" />
      <pointLight position={[0, 3, -4]} intensity={14} distance={14} color="#16E0FF" />
      <Dome />
      <Backing reducedMotion={useUniverse((st) => st.reducedMotion)} />
      <Ground />
      <Dust mobile={mobile} />
      <Wall onLoaded={onLoaded} mobile={mobile} focus={focus} />
      <Character onLoaded={onLoaded} baseY={MOUND_TOP} />
      <CameraRig mobile={mobile} />
      {quality === 'high' && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.45} luminanceThreshold={0.75} luminanceSmoothing={0.2} />
          <Vignette eskil={false} offset={0.25} darkness={0.75} />
        </EffectComposer>
      )}
    </>
  );
}
