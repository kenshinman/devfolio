"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { makeCanvasTexture, palette, seeded, themeMix, useCanvasTexture } from "./shared";

const WALL_H = 4.45;
const BACK_Z = -3.05;
const LEFT_X = -4.55;
// Window hole in the back wall
const WIN = { x0: -2.5, x1: 0.1, y0: 1.1, y1: 2.7 };

function Floor() {
  const tex = useMemo(() => {
    const t = makeCanvasTexture(512, 512, (ctx, w, h) => {
      const rnd = seeded(7);
      const rows = 8;
      const rh = h / rows;
      for (let r = 0; r < rows; r++) {
        let x = -rnd() * 200;
        while (x < w) {
          const len = 160 + rnd() * 180;
          const l = 30 + rnd() * 8;
          ctx.fillStyle = `hsl(24, 32%, ${l}%)`;
          ctx.fillRect(x, r * rh, len, rh);
          ctx.strokeStyle = "rgba(0,0,0,0.35)";
          ctx.lineWidth = 2;
          ctx.strokeRect(x, r * rh, len, rh);
          // grain
          ctx.strokeStyle = "rgba(0,0,0,0.08)";
          for (let g = 0; g < 4; g++) {
            const gy = r * rh + rnd() * rh;
            ctx.beginPath();
            ctx.moveTo(x, gy);
            ctx.bezierCurveTo(x + len / 3, gy + 3, x + (2 * len) / 3, gy - 3, x + len, gy);
            ctx.stroke();
          }
          x += len;
        }
      }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 3);
    return t;
  }, []);

  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0.5]} receiveShadow>
      <planeGeometry args={[9.1, 7.2]} />
      <meshStandardMaterial map={tex} roughness={0.75} />
    </mesh>
  );
}

function WallBox({ x0, x1, y0, y1 }: { x0: number; x1: number; y0: number; y1: number }) {
  return (
    <mesh position={[(x0 + x1) / 2, (y0 + y1) / 2, BACK_Z]} receiveShadow>
      <boxGeometry args={[x1 - x0, y1 - y0, 0.1]} />
      <meshStandardMaterial color={palette.wall} roughness={0.95} />
    </mesh>
  );
}

function Walls() {
  return (
    <group>
      <WallBox x0={LEFT_X} x1={WIN.x0} y0={0} y1={WALL_H} />
      <WallBox x0={WIN.x1} x1={4.55} y0={0} y1={WALL_H} />
      <WallBox x0={WIN.x0} x1={WIN.x1} y0={0} y1={WIN.y0} />
      <WallBox x0={WIN.x0} x1={WIN.x1} y0={WIN.y1} y1={WALL_H} />
      {/* left wall */}
      <mesh position={[LEFT_X, WALL_H / 2, 0.5]} receiveShadow>
        <boxGeometry args={[0.1, WALL_H, 7.2]} />
        <meshStandardMaterial color={palette.wall} roughness={0.95} />
      </mesh>
      <mesh position={[4.55, WALL_H / 2, -2.42]} receiveShadow>
        <boxGeometry args={[0.12, WALL_H, 1.3]} />
        <meshStandardMaterial color={palette.wall} roughness={0.95} />
      </mesh>
      <group position={[2.55, 1.54, BACK_Z + 0.075]}>
        {Array.from({ length: 9 }, (_, i) => (
          <mesh key={i} position={[(i - 4) * 0.115, 0, 0]} receiveShadow>
            <boxGeometry args={[0.043, 2.69, 0.045]} />
            <meshStandardMaterial color={i % 3 === 0 ? "#294057" : "#22384d"} roughness={0.85} />
          </mesh>
        ))}
      </group>
      {/* baseboards */}
      <mesh position={[0, 0.06, BACK_Z + 0.06]}>
        <boxGeometry args={[9.1, 0.12, 0.03]} />
        <meshStandardMaterial color={palette.wallTrim} />
      </mesh>
      <mesh position={[LEFT_X + 0.06, 0.06, 0.5]}>
        <boxGeometry args={[0.03, 0.12, 7.2]} />
        <meshStandardMaterial color={palette.wallTrim} />
      </mesh>
    </group>
  );
}

function WindowFrame() {
  const cx = (WIN.x0 + WIN.x1) / 2;
  const cy = (WIN.y0 + WIN.y1) / 2;
  const w = WIN.x1 - WIN.x0;
  const h = WIN.y1 - WIN.y0;
  const frame = "#151724";
  return (
    <group position={[cx, cy, BACK_Z]}>
      {[
        [0, h / 2, w + 0.1, 0.08],
        [0, -h / 2, w + 0.1, 0.08],
        [-w / 2, 0, 0.08, h],
        [w / 2, 0, 0.08, h],
        [0, 0, 0.05, h],
        [0, 0, w, 0.05],
      ].map(([x, y, sw, sh], i) => (
        <mesh key={i} position={[x, y, 0.02]}>
          <boxGeometry args={[sw, sh, 0.14]} />
          <meshStandardMaterial color={frame} roughness={0.6} />
        </mesh>
      ))}
      {/* sill */}
      <mesh position={[0, -h / 2 - 0.04, 0.12]} castShadow receiveShadow>
        <boxGeometry args={[w + 0.3, 0.05, 0.3]} />
        <meshStandardMaterial color="#d9d4cc" />
      </mesh>
    </group>
  );
}

/** Sky + city skyline outside the window. Night/day textures cross-fade. */
function Outside() {
  const nightSky = useCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#112643");
      g.addColorStop(0.55, "#456283");
      g.addColorStop(1, "#ffb784");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      const rnd = seeded(3);
      for (let i = 0; i < 80; i++) {
        ctx.fillStyle = `rgba(255,255,255,${0.3 + rnd() * 0.7})`;
        ctx.fillRect(rnd() * w, rnd() * h * 0.55, 1.2, 1.2);
      }
    },
    [],
  );
  const daySky = useCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#5aa7ff");
      g.addColorStop(1, "#d7ecff");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    },
    [],
  );
  const windows = useMemo(
    () =>
      makeCanvasTexture(128, 256, (ctx, w, h) => {
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, w, h);
      const rnd = seeded(11);
      for (let y = 6; y < h; y += 12) {
        for (let x = 6; x < w; x += 12) {
          if (rnd() > 0.55) {
            ctx.fillStyle = rnd() > 0.3 ? "#ffd38a" : "#9ad7ff";
            ctx.fillRect(x, y, 6, 7);
          }
        }
      }
      }),
    [],
  );

  const buildings = useMemo(() => {
    const rnd = seeded(42);
    return Array.from({ length: 22 }, (_, i) => {
      const w = 0.6 + rnd() * 1.2;
      const h = 1.8 + rnd() * 4.2;
      return {
        x: -9 + i * 0.85 + rnd() * 0.4,
        z: -7 - rnd() * 5,
        w,
        h,
        d: 0.6 + rnd(),
        map: (() => {
          const t = windows.clone();
          t.wrapS = t.wrapT = THREE.RepeatWrapping;
          t.repeat.set(w / 0.7, h / 1.4);
          t.needsUpdate = true;
          return t;
        })(),
      };
    });
  }, [windows]);

  const nightMat = useRef<THREE.MeshBasicMaterial>(null);
  const bldgMats = useRef<THREE.MeshStandardMaterial[]>([]);

  useFrame(() => {
    const t = themeMix.v;
    if (nightMat.current) nightMat.current.opacity = 1 - t;
    for (const m of bldgMats.current) {
      if (!m) continue;
      m.emissiveIntensity = 0.9 * (1 - t);
      m.color.setScalar(0.12 + t * 0.45);
    }
  });

  return (
    <group>
      <mesh position={[-1.2, 3, -14]}>
        <planeGeometry args={[40, 22]} />
        <meshBasicMaterial map={daySky} toneMapped={false} />
      </mesh>
      <mesh position={[-1.2, 3, -13.9]}>
        <planeGeometry args={[40, 22]} />
        <meshBasicMaterial ref={nightMat} map={nightSky} transparent toneMapped={false} />
      </mesh>
      <group position={[-5.95, 1.3, -10.3]}>
        <mesh position={[0, 0.97, 0]}>
          <cylinderGeometry args={[0.064, 0.14, 3.8, 9]} />
          <meshStandardMaterial color="#6c879b" roughness={0.9} />
        </mesh>
        <mesh position={[0, 2.37, 0]}>
          <cylinderGeometry args={[0.28, 0.25, 0.17, 16]} />
          <meshStandardMaterial color="#485c72" emissive="#ff673d" emissiveIntensity={0.34} />
        </mesh>
        <mesh position={[0, 2.51, 0]}>
          <cylinderGeometry args={[0.22, 0.27, 0.105, 16]} />
          <meshBasicMaterial color="#ffd5aa" />
        </mesh>
        <mesh position={[0, 3.14, 0]}>
          <cylinderGeometry args={[0.024, 0.049, 1.15, 9]} />
          <meshStandardMaterial color="#758a9e" />
        </mesh>
        <mesh position={[0, 3.74, 0]}>
          <sphereGeometry args={[0.037, 8, 6]} />
          <meshBasicMaterial color="#ff845d" />
        </mesh>
      </group>
      {/* moon */}
      <mesh position={[-4.5, 7, -13.5]}>
        <circleGeometry args={[0.6, 32]} />
        <meshBasicMaterial color="#fff6dc" toneMapped={false} />
      </mesh>
      {buildings.map((b, i) => (
        <mesh key={i} position={[b.x, b.h / 2 - 2, b.z]}>
          <boxGeometry args={[b.w, b.h, b.d]} />
          <meshStandardMaterial
            ref={(m) => {
              if (m) bldgMats.current[i] = m;
            }}
            color="#1b1d2b"
            emissive="#ffffff"
            emissiveMap={b.map}
            emissiveIntensity={1.6}
            roughness={1}
          />
        </mesh>
      ))}
    </group>
  );
}

function Rug() {
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.005, -1.0]} receiveShadow>
      <circleGeometry args={[1.5, 48]} />
      <meshStandardMaterial color={palette.rug} roughness={1} />
    </mesh>
  );
}

export function Room() {
  return (
    <group>
      <Floor />
      <Walls />
      <WindowFrame />
      <Outside />
      <Rug />
    </group>
  );
}
