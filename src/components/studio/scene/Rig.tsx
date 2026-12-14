"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { pointer, scroll, store, useStore } from "@/lib/store";
import { STOPS, themeMix } from "./shared";

const smooth = (t: number) => t * t * (3 - 2 * t);

/** Moves the camera between STOPS based on scroll, with damping and pointer parallax. */
export function CameraRig() {
  const reduced = useStore((s) => s.reducedMotion);
  const lookAt = useRef(new THREE.Vector3(...STOPS[0].target));
  const framed = useRef({ x: NaN, y: NaN, width: 0, height: 0 });
  const vectors = useRef({ p: new THREE.Vector3(), t: new THREE.Vector3(), a: new THREE.Vector3(), b: new THREE.Vector3() });

  useFrame((state, dt) => {
    const { camera, size } = state;
    const tmp = vectors.current;
    const aspect = size.width / size.height;
    const pull = aspect < 0.9 ? 1.17 : 1;
    const cam = camera as THREE.PerspectiveCamera;
    const fov = aspect < 1.05 ? 53 : 43;
    if (cam.fov !== fov) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }

    const s = THREE.MathUtils.clamp(scroll.stop, 0, STOPS.length - 1);
    const i = Math.min(Math.floor(s), STOPS.length - 2);
    const f = smooth(s - i);
    const A = STOPS[i];
    const B = STOPS[i + 1];
    const horizontal = aspect < 1.05 ? 0 : THREE.MathUtils.lerp(A.framing, B.framing, f);
    const x = Math.round(-horizontal * size.width);
    const y = aspect < 1.05 ? Math.round(-0.18 * size.height) : 0;
    const view = framed.current;
    if (view.x !== x || view.y !== y || view.width !== size.width || view.height !== size.height) {
      cam.setViewOffset(size.width, size.height, x, y, size.width, size.height);
      framed.current = { x, y, width: size.width, height: size.height };
    }

    tmp.t.set(...A.target).lerp(tmp.b.set(...B.target), f);
    tmp.p.set(...A.position).lerp(tmp.a.set(...B.position), f);
    // pull back on narrow screens so the subject stays in frame
    tmp.p.sub(tmp.t).multiplyScalar(pull).add(tmp.t);

    if (!reduced) {
      tmp.p.x += pointer.x * 0.27;
      tmp.p.y += pointer.y * 0.16;
    }

    if (reduced) {
      camera.position.copy(tmp.p);
      lookAt.current.copy(tmp.t);
    } else {
      const k = 1 - Math.exp(-dt * 4);
      camera.position.lerp(tmp.p, k);
      lookAt.current.lerp(tmp.t, k);
    }
    camera.lookAt(lookAt.current);
  });

  return null;
}

const NIGHT = { bg: new THREE.Color("#152437"), amb: new THREE.Color("#a2bbed") };
const DAY = { bg: new THREE.Color("#c9d6ec"), amb: new THREE.Color("#ffffff") };

/** All scene lighting. Eases between night and day. */
export function Lights() {
  const theme = useStore((s) => s.theme);
  const amb = useRef<THREE.AmbientLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const lamp = useRef<THREE.PointLight>(null);
  const glowA = useRef<THREE.PointLight>(null);
  const glowB = useRef<THREE.PointLight>(null);
  const bg = useRef(new THREE.Color(NIGHT.bg));

  useFrame(({ scene }, dt) => {
    const goal = theme === "day" ? 1 : 0;
    const k = store.get().reducedMotion ? 1 : 1 - Math.exp(-dt * 3);
    themeMix.v += (goal - themeMix.v) * k;
    const t = themeMix.v;

    bg.current.copy(NIGHT.bg).lerp(DAY.bg, t);
    scene.background = bg.current;
    if (amb.current) {
      amb.current.intensity = 0.59 + t * 0.42;
      amb.current.color.copy(NIGHT.amb).lerp(DAY.amb, t);
    }
    if (hemi.current) hemi.current.intensity = 0.64 + t * 0.65;
    if (sun.current) {
      sun.current.intensity = 1.15 + t * 2.35;
      sun.current.color.setRGB(0.55 + t * 0.45, 0.65 + t * 0.3, 1 - t * 0.1);
    }
    if (lamp.current) lamp.current.intensity = 7.5 * (1 - t) + 0.5;
    if (glowA.current) glowA.current.intensity = 1.2 * (1 - t) + 0.2;
    if (glowB.current) glowB.current.intensity = 0.8 * (1 - t) + 0.1;
  });

  return (
    <>
      <ambientLight ref={amb} />
      <hemisphereLight ref={hemi} args={["#bcd3ff", "#5a3d2b", 0.3]} />
      {/* through the window */}
      <directionalLight
        ref={sun}
        position={[-3, 5.5, -8]}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-camera-near={1}
        shadow-camera-far={20}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />
      <pointLight ref={lamp} position={[-0.84, 1.18, -2.55]} color="#ffb766" distance={5} decay={1.6} castShadow shadow-mapSize={[512, 512]} />
      <pointLight ref={glowA} position={[-0.45, 1.13, -1.9]} color="#9db4ff" distance={2.2} decay={2} />
      <pointLight ref={glowB} position={[0.55, 1.1, -1.95]} color="#8dffb0" distance={1.8} decay={2} />
      {/* fill for the bookshelf and whiteboard */}
      <pointLight position={[2.6, 2.6, -1.2]} color="#a8d5ff" intensity={3.2} distance={5} decay={1.6} />
      <pointLight position={[-3.2, 2.6, -1]} color="#ffe6c4" intensity={1.0} distance={3.5} decay={1.6} />
    </>
  );
}
