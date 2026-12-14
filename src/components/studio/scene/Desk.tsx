"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { useStore } from "@/lib/store";
import { palette, seeded } from "./shared";

export const DESK = { x: 0, z: -2.2, w: 2.6, d: 0.9, top: 0.75 };
const TOP = DESK.top + 0.025; // surface height

function DeskBody() {
  const legs: [number, number][] = [
    [-DESK.w / 2 + 0.08, -DESK.d / 2 + 0.08],
    [DESK.w / 2 - 0.08, -DESK.d / 2 + 0.08],
    [-DESK.w / 2 + 0.08, DESK.d / 2 - 0.08],
    [DESK.w / 2 - 0.08, DESK.d / 2 - 0.08],
  ];
  return (
    <group position={[DESK.x, 0, DESK.z]}>
      <RoundedBox args={[DESK.w, 0.05, DESK.d]} radius={0.015} position={[0, DESK.top, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={palette.deskTop} roughness={0.55} />
      </RoundedBox>
      {legs.map(([x, z], i) => (
        <mesh key={i} position={[x, DESK.top / 2, z]} castShadow>
          <boxGeometry args={[0.05, DESK.top, 0.05]} />
          <meshStandardMaterial color={palette.metal} metalness={0.6} roughness={0.4} />
        </mesh>
      ))}
      {/* drawer unit */}
      <mesh position={[DESK.w / 2 - 0.35, 0.33, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.5, 0.62, DESK.d - 0.15]} />
        <meshStandardMaterial color="#e6e1d8" roughness={0.7} />
      </mesh>
      {[0.5, 0.3, 0.1].map((y) => (
        <mesh key={y} position={[DESK.w / 2 - 0.35, y + 0.02, DESK.d / 2 - 0.07]}>
          <boxGeometry args={[0.16, 0.02, 0.02]} />
          <meshStandardMaterial color={palette.metal} />
        </mesh>
      ))}
    </group>
  );
}

function Keyboard() {
  return (
    <group position={[-0.25, TOP, -1.95]}>
      <RoundedBox args={[0.46, 0.02, 0.15]} radius={0.006} castShadow>
        <meshStandardMaterial color="#2c2f3d" />
      </RoundedBox>
      <mesh position={[0, 0.012, 0]}>
        <boxGeometry args={[0.43, 0.006, 0.12]} />
        <meshStandardMaterial color="#d8d8e0" />
      </mesh>
      {/* mouse */}
      <mesh position={[0.36, 0.01, 0.02]} scale={[1, 0.5, 1.4]} castShadow>
        <sphereGeometry args={[0.03, 16, 12]} />
        <meshStandardMaterial color="#2c2f3d" />
      </mesh>
    </group>
  );
}

function Lamp({ onLighting }: { onLighting: () => void }) {
  return (
    <group
      position={[-1.12, TOP, -2.45]}
      rotation-y={0.5}
      onClick={(event) => { event.stopPropagation(); onLighting(); }}
      onPointerOver={() => document.documentElement.classList.add("monitor-hover")}
      onPointerOut={() => document.documentElement.classList.remove("monitor-hover")}
    >
      <mesh castShadow>
        <cylinderGeometry args={[0.08, 0.09, 0.02, 24]} />
        <meshStandardMaterial color={palette.metal} metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0.06, 0.22, 0]} rotation-z={-0.35} castShadow>
        <cylinderGeometry args={[0.008, 0.008, 0.46]} />
        <meshStandardMaterial color={palette.accent} />
      </mesh>
      <mesh position={[0.2, 0.42, 0]} rotation-z={0.9} castShadow>
        <cylinderGeometry args={[0.008, 0.008, 0.3]} />
        <meshStandardMaterial color={palette.accent} />
      </mesh>
      <group position={[0.32, 0.46, 0]} rotation-z={-2.4}>
        <mesh castShadow>
          <coneGeometry args={[0.08, 0.12, 24, 1, true]} />
          <meshStandardMaterial color={palette.accent} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -0.03, 0]}>
          <sphereGeometry args={[0.03, 12, 12]} />
          <meshBasicMaterial color="#fff2c4" toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

function Steam() {
  const group = useRef<THREE.Group>(null);
  const reduced = useStore((s) => s.reducedMotion);
  const puffs = useMemo(() => {
    const rnd = seeded(5);
    return Array.from({ length: 6 }, (_, i) => ({ offset: i / 6, x: (rnd() - 0.5) * 0.02 }));
  }, []);
  useFrame(({ clock }) => {
    if (!group.current || reduced) return;
    group.current.children.forEach((c, i) => {
      const p = (clock.elapsedTime * 0.25 + puffs[i].offset) % 1;
      c.position.set(puffs[i].x + Math.sin(p * 6 + i) * 0.012, p * 0.22, 0);
      c.scale.setScalar(0.4 + p * 1.2);
      ((c as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.25;
    });
  });
  return (
    <group ref={group}>
      {puffs.map((_, i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.015, 8, 8]} />
          <meshBasicMaterial color="#ffffff" transparent depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

function Mug() {
  return (
    <group position={[0.42, TOP, -1.9]}>
      <mesh position={[0, 0.05, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.036, 0.1, 24]} />
        <meshStandardMaterial color={palette.accent} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.095, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.035, 24]} />
        <meshStandardMaterial color="#3b2416" roughness={0.2} />
      </mesh>
      <mesh position={[0.045, 0.05, 0]} rotation-y={Math.PI / 2}>
        <torusGeometry args={[0.025, 0.008, 8, 16, Math.PI]} />
        <meshStandardMaterial color={palette.accent} />
      </mesh>
      <group position={[0, 0.11, 0]}>
        <Steam />
      </group>
    </group>
  );
}

function Phone() {
  const screen = useRef<THREE.MeshBasicMaterial>(null);
  const active = useStore((s) => s.active);
  useFrame(({ clock }) => {
    if (!screen.current) return;
    // Phone lights up and pulses on the contact stop.
    const on = active === 5 ? 0.6 + Math.sin(clock.elapsedTime * 3) * 0.4 : 0.15;
    screen.current.color.setRGB(0.15 + on * 0.6, 0.2 + on * 0.5, 0.35 + on * 0.6);
  });
  return (
    <group position={[0.7, TOP + 0.006, -1.85]} rotation-y={-0.4}>
      <RoundedBox args={[0.075, 0.01, 0.15]} radius={0.004} castShadow>
        <meshStandardMaterial color="#111" />
      </RoundedBox>
      <mesh position={[0, 0.0055, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[0.066, 0.138]} />
        <meshBasicMaterial ref={screen} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Notebook() {
  return (
    <group position={[0.95, TOP, -2.0]} rotation-y={0.25}>
      <mesh position={[0, 0.008, 0]} castShadow>
        <boxGeometry args={[0.2, 0.016, 0.28]} />
        <meshStandardMaterial color="#2f80ed" />
      </mesh>
      <mesh position={[0.05, 0.02, 0]} rotation={[0, 0.4, Math.PI / 2]}>
        <cylinderGeometry args={[0.005, 0.005, 0.16]} />
        <meshStandardMaterial color="#f2c94c" />
      </mesh>
    </group>
  );
}

function Succulent({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.05, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.045, 0.1, 20]} />
        <meshStandardMaterial color="#e8e1d5" />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={i}
          position={[Math.cos(i * 1.26) * 0.025, 0.12, Math.sin(i * 1.26) * 0.025]}
          rotation={[Math.sin(i * 1.26) * 0.6, 0, -Math.cos(i * 1.26) * 0.6]}
          castShadow
        >
          <coneGeometry args={[0.02, 0.08, 6]} />
          <meshStandardMaterial color="#4f9a6a" flatShading />
        </mesh>
      ))}
    </group>
  );
}

function FloorPlant() {
  const leaves = useMemo(() => {
    const rnd = seeded(9);
    return Array.from({ length: 14 }, () => ({
      y: 0.6 + rnd() * 0.8,
      a: rnd() * Math.PI * 2,
      tilt: 0.4 + rnd() * 0.7,
      s: 0.7 + rnd() * 0.5,
    }));
  }, []);
  return (
    <group position={[-3.9, 0, -2.5]}>
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.22, 0.17, 0.44, 24]} />
        <meshStandardMaterial color="#c0643f" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.7, 0]}>
        <cylinderGeometry args={[0.015, 0.02, 0.9]} />
        <meshStandardMaterial color="#5b4630" />
      </mesh>
      {leaves.map((l, i) => (
        <group key={i} position={[0, l.y, 0]} rotation={[0, l.a, l.tilt]}>
          <mesh position={[0, 0.18 * l.s, 0]} scale={[0.6 * l.s, 1.4 * l.s, 0.12]} castShadow>
            <sphereGeometry args={[0.13, 10, 8]} />
            <meshStandardMaterial color={i % 2 ? "#3f8f5a" : "#2f7a4a"} roughness={0.7} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Chair() {
  return (
    <group position={[-0.1, 0, -1.25]} rotation-y={Math.PI + 0.35}>
      {/* base star */}
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[Math.cos(i * 1.256) * 0.17, 0.05, Math.sin(i * 1.256) * 0.17]} rotation-y={-i * 1.256}>
          <boxGeometry args={[0.34, 0.03, 0.04]} />
          <meshStandardMaterial color={palette.metal} metalness={0.5} />
        </mesh>
      ))}
      <mesh position={[0, 0.27, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.42]} />
        <meshStandardMaterial color={palette.metal} metalness={0.7} roughness={0.3} />
      </mesh>
      <RoundedBox args={[0.5, 0.08, 0.48]} radius={0.03} position={[0, 0.5, 0]} castShadow>
        <meshStandardMaterial color="#363a52" roughness={0.9} />
      </RoundedBox>
      <RoundedBox args={[0.48, 0.55, 0.07]} radius={0.03} position={[0, 0.85, -0.24]} rotation-x={-0.1} castShadow>
        <meshStandardMaterial color="#363a52" roughness={0.9} />
      </RoundedBox>
      <mesh position={[0, 0.98, -0.2]} rotation-x={-0.1}>
        <boxGeometry args={[0.3, 0.04, 0.02]} />
        <meshStandardMaterial color={palette.accent} />
      </mesh>
    </group>
  );
}

export function Desk({ onLighting }: { onLighting: () => void }) {
  return (
    <group>
      <DeskBody />
      <Keyboard />
      <Lamp onLighting={onLighting} />
      <Mug />
      <Phone />
      <Notebook />
      <Succulent position={[1.15, TOP, -2.5]} />
      <FloorPlant />
      <Chair />
    </group>
  );
}
