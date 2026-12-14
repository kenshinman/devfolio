"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { content } from "@/content";
import { store, useStore } from "@/lib/store";
import { makeCanvasTexture, palette, seeded } from "./shared";

const MARKER = '"Marker Felt", "Comic Sans MS", "Chalkboard SE", cursive';
const COLORS = ["#e5484d", "#2f80ed", "#27ae60", "#9b51e0", "#f2994a"];

/** Whiteboard on the left wall with a hand-drawn career timeline. */
export function Whiteboard() {
  const tex = useMemo(
    () =>
      makeCanvasTexture(1200, 650, (ctx, w, h) => {
        ctx.fillStyle = "#f7f7f2";
        ctx.fillRect(0, 0, w, h);
        // faint smudges
        const rnd = seeded(21);
        for (let i = 0; i < 12; i++) {
          ctx.fillStyle = `rgba(120,130,150,${0.03 + rnd() * 0.03})`;
          ctx.beginPath();
          ctx.ellipse(rnd() * w, rnd() * h, 60 + rnd() * 120, 20 + rnd() * 40, rnd(), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "#1f2937";
        ctx.font = `bold 54px ${MARKER}`;
        ctx.fillText("career.timeline()", 50, 80);

        const exp = [...content.experience].reverse(); // oldest first
        const y0 = 330;
        const x0 = 70;
        const x1 = w - 70;
        // wobbly axis
        ctx.strokeStyle = "#1f2937";
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        for (let x = x0; x <= x1; x += 40) ctx.lineTo(x, y0 + Math.sin(x * 0.05) * 2);
        ctx.stroke();
        // arrow
        ctx.beginPath();
        ctx.moveTo(x1, y0);
        ctx.lineTo(x1 - 22, y0 - 14);
        ctx.moveTo(x1, y0);
        ctx.lineTo(x1 - 22, y0 + 14);
        ctx.stroke();

        const year = (s: string) => Number(s.slice(0, 4)) + (Number(s.slice(5, 7)) - 1) / 12;
        const minY = year(exp[0].start);
        const maxY = 2026;
        const px = (v: number) => x0 + 20 + ((v - minY) / (maxY - minY)) * (x1 - x0 - 60);

        exp.forEach((e, i) => {
          const c = COLORS[i % COLORS.length];
          const a = px(year(e.start));
          const b = px(e.end ? year(e.end) : maxY);
          ctx.strokeStyle = c;
          ctx.lineWidth = 14;
          ctx.globalAlpha = 0.7;
          ctx.beginPath();
          ctx.moveTo(a + 6, y0);
          ctx.lineTo(b - 6, y0);
          ctx.stroke();
          ctx.globalAlpha = 1;
          const up = i % 2 === 0;
          const ty = up ? y0 - 70 : y0 + 90;
          ctx.fillStyle = c;
          ctx.font = `bold 34px ${MARKER}`;
          const cx = (a + b) / 2;
          ctx.textAlign = "center";
          ctx.fillText(e.company, cx, ty);
          ctx.font = `24px ${MARKER}`;
          ctx.fillStyle = "#374151";
          ctx.fillText(e.title.split("(")[0].trim().slice(0, 28), cx, ty + (up ? -36 : 32));
          ctx.textAlign = "left";
        });

        // years
        ctx.fillStyle = "#6b7280";
        ctx.font = `22px ${MARKER}`;
        for (const y of [2014, 2017, 2021, 2025]) {
          const x = px(y);
          ctx.fillRect(x - 1.5, y0 - 10, 3, 20);
          ctx.fillText(String(y), x - 24, y0 + 40);
        }
        // doodle
        ctx.strokeStyle = palette.accent;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(w - 120, 90, 34, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = palette.accent;
        ctx.font = `bold 26px ${MARKER}`;
        ctx.fillText("next?", w - 152, 98);
        ctx.fillStyle = "#1f2937";
        ctx.font = `26px ${MARKER}`;
        ctx.fillText("✓ ship  ✓ mentor  ✓ measure  ✓ repeat", 50, h - 50);
      }),
    [],
  );

  return (
    <group position={[-4.47, 1.65, -1.05]} rotation-y={Math.PI / 2}>
      <mesh castShadow>
        <boxGeometry args={[2.5, 1.4, 0.04]} />
        <meshStandardMaterial color="#b9bec8" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0, 0.021]}>
        <planeGeometry args={[2.4, 1.3]} />
        <meshStandardMaterial map={tex} roughness={0.35} />
      </mesh>
      {/* marker tray */}
      <mesh position={[0, -0.72, 0.05]}>
        <boxGeometry args={[0.8, 0.03, 0.08]} />
        <meshStandardMaterial color="#9aa0aa" metalness={0.5} />
      </mesh>
      {COLORS.slice(0, 3).map((c, i) => (
        <mesh key={c} position={[-0.2 + i * 0.14, -0.695, 0.05]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.012, 0.012, 0.12, 10]} />
          <meshStandardMaterial color={c} />
        </mesh>
      ))}
    </group>
  );
}

/** Book on the shelf. Slides out when hovered here or on the matching HTML chip. */
function Book({
  name,
  color,
  position,
  size,
}: {
  name: string;
  color: string;
  position: [number, number, number];
  size: [number, number, number];
}) {
  const ref = useRef<THREE.Group>(null);
  const hovered = useStore((s) => s.hoveredSkill === name);
  const tex = useMemo(
    () =>
      makeCanvasTexture(64, 256, (ctx, w, h) => {
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "rgba(0,0,0,0.25)";
        ctx.fillRect(0, 18, w, 6);
        ctx.fillRect(0, h - 24, w, 6);
        const light = new THREE.Color(color).getHSL({ h: 0, s: 0, l: 0 }).l > 0.6;
        ctx.save();
        ctx.translate(w / 2 + 8, h / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillStyle = light ? "#111" : "#fff";
        ctx.font = "bold 22px ui-sans-serif, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(name, 0, 0, h - 60);
        ctx.restore();
      }),
    [name, color],
  );

  useFrame((_, dt) => {
    if (!ref.current) return;
    const k = 1 - Math.exp(-dt * 12);
    ref.current.position.z += ((hovered ? 0.16 : 0) - ref.current.position.z) * k;
    ref.current.position.y += ((hovered ? 0.07 : 0) - ref.current.position.y) * k;
    ref.current.rotation.z += ((hovered ? 0.18 : 0) - ref.current.rotation.z) * k;
  });

  return (
    <group position={position}>
      <group ref={ref}>
        <mesh
          position={[0, size[1] / 2, 0]}
          castShadow
          onPointerOver={(e) => {
            e.stopPropagation();
            store.set({ hoveredSkill: name });
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            if (store.get().hoveredSkill === name) store.set({ hoveredSkill: null });
            document.body.style.cursor = "";
          }}
        >
          <boxGeometry args={size} />
          {/* +z face is the spine */}
          <meshStandardMaterial attach="material-0" color={color} />
          <meshStandardMaterial attach="material-1" color={color} />
          <meshStandardMaterial attach="material-2" color="#f3efe4" />
          <meshStandardMaterial attach="material-3" color="#f3efe4" />
          <meshStandardMaterial attach="material-4" map={tex} emissive={color} emissiveIntensity={hovered ? 0.9 : 0} />
          <meshStandardMaterial attach="material-5" color={color} />
        </mesh>
      </group>
    </group>
  );
}

export function Bookshelf() {
  const W = 1.8;
  const H = 2.2;
  const D = 0.36;
  const shelves = 4;
  const gap = (H - 0.1) / shelves;

  const books = useMemo(() => {
    const rnd = seeded(77);
    const list = content.skills;
    const perShelf = Math.ceil(list.length / shelves);
    return list.map((s, i) => {
      const shelf = Math.floor(i / perShelf);
      const idx = i % perShelf;
      const width = 0.07 + rnd() * 0.035;
      const height = 0.26 + rnd() * 0.12;
      return { ...s, shelf, idx, width, height };
    });
  }, []);

  // lay books out left-to-right per shelf
  const placed = useMemo(() => {
    const cursor = new Array(shelves).fill(-W / 2 + 0.12);
    return books.map((b) => {
      const x = cursor[b.shelf] + b.width / 2;
      cursor[b.shelf] += b.width + 0.008;
      return { ...b, x, y: 0.05 + b.shelf * gap + 0.02 };
    });
  }, [books, gap]);

  const wood = "#7a5236";
  return (
    <group position={[3.2, 0, -2.8]}>
      {/* sides, top, back */}
      <mesh position={[-W / 2, H / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.04, H, D]} />
        <meshStandardMaterial color={wood} />
      </mesh>
      <mesh position={[W / 2, H / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.04, H, D]} />
        <meshStandardMaterial color={wood} />
      </mesh>
      <mesh position={[0, H / 2, -D / 2 + 0.01]} receiveShadow>
        <boxGeometry args={[W, H, 0.02]} />
        <meshStandardMaterial color="#5c3d28" />
      </mesh>
      {Array.from({ length: shelves + 1 }, (_, i) => (
        <mesh key={i} position={[0, 0.03 + i * gap, 0]} castShadow receiveShadow>
          <boxGeometry args={[W, 0.035, D]} />
          <meshStandardMaterial color={wood} />
        </mesh>
      ))}
      {/* warm LED strip under each shelf */}
      {Array.from({ length: shelves }, (_, i) => (
        <mesh key={`led-${i}`} position={[0, 0.01 + (i + 1) * gap, D / 2 - 0.03]}>
          <boxGeometry args={[W - 0.06, 0.008, 0.01]} />
          <meshBasicMaterial color="#ffc27a" toneMapped={false} />
        </mesh>
      ))}
      <pointLight position={[0, H * 0.75, 0.6]} color="#ffcf96" intensity={2.2} distance={3} decay={1.4} />
      <pointLight position={[0, H * 0.3, 0.6]} color="#ffcf96" intensity={1.4} distance={2.5} decay={1.4} />
      {placed.map((b) => (
        <Book key={b.name} name={b.name} color={b.color} position={[b.x, b.y, 0.0]} size={[b.width, b.height, 0.24]} />
      ))}
      {/* decor: globe + small frame on the right end of shelves */}
      <group position={[W / 2 - 0.22, 0.05 + gap * 2 + 0.02, 0]}>
        <mesh position={[0, 0.14, 0]} castShadow>
          <sphereGeometry args={[0.1, 24, 16]} />
          <meshStandardMaterial color="#3a86c8" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.04, 0.06, 0.04, 16]} />
          <meshStandardMaterial color="#c9a26b" metalness={0.6} roughness={0.3} />
        </mesh>
      </group>
      <group position={[W / 2 - 0.25, 0.05 + gap * 3 + 0.02, -0.05]} rotation-x={-0.15}>
        <mesh position={[0, 0.12, 0]} castShadow>
          <boxGeometry args={[0.2, 0.24, 0.02]} />
          <meshStandardMaterial color="#1c1e29" />
        </mesh>
        <mesh position={[0, 0.12, 0.011]}>
          <planeGeometry args={[0.16, 0.2]} />
          <meshStandardMaterial color={palette.accent} />
        </mesh>
      </group>
    </group>
  );
}

/** Wall clock showing the visitor's real local time. */
export function Clock() {
  const hour = useRef<THREE.Group>(null);
  const minute = useRef<THREE.Group>(null);
  const second = useRef<THREE.Group>(null);
  const face = useMemo(
    () =>
      makeCanvasTexture(256, 256, (ctx, w) => {
        ctx.fillStyle = "#f4f1ea";
        ctx.beginPath();
        ctx.arc(w / 2, w / 2, w / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#222";
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          ctx.save();
          ctx.translate(w / 2 + Math.sin(a) * 104, w / 2 - Math.cos(a) * 104);
          ctx.rotate(a);
          ctx.fillRect(-3, -10, 6, i % 3 === 0 ? 22 : 12);
          ctx.restore();
        }
      }),
    [],
  );

  useFrame(() => {
    const d = new Date();
    const s = d.getSeconds() + d.getMilliseconds() / 1000;
    const m = d.getMinutes() + s / 60;
    const h = (d.getHours() % 12) + m / 60;
    if (second.current) second.current.rotation.z = -(s / 60) * Math.PI * 2;
    if (minute.current) minute.current.rotation.z = -(m / 60) * Math.PI * 2;
    if (hour.current) hour.current.rotation.z = -(h / 12) * Math.PI * 2;
  });

  const hand = (len: number, width: number, color: string, z: number, ref: React.RefObject<THREE.Group | null>) => (
    <group ref={ref} position={[0, 0, z]}>
      <mesh position={[0, len / 2 - 0.02, 0]}>
        <boxGeometry args={[width, len, 0.004]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  );

  return (
    <group position={[1.6, 2.4, -2.98]}>
      <mesh rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.24, 0.24, 0.04, 40]} />
        <meshStandardMaterial color="#1c1e29" />
      </mesh>
      <mesh position={[0, 0, 0.021]}>
        <circleGeometry args={[0.215, 40]} />
        <meshStandardMaterial map={face} />
      </mesh>
      <group position={[0, 0, 0.03]}>
        {hand(0.11, 0.016, "#222", 0, hour)}
        {hand(0.17, 0.01, "#222", 0.004, minute)}
        {hand(0.19, 0.004, palette.accent, 0.008, second)}
      </group>
    </group>
  );
}

/** Framed poster to the left of the window. */
export function Poster() {
  const tex = useMemo(
    () =>
      makeCanvasTexture(300, 400, (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, "#ff7a45");
        g.addColorStop(1, "#9b51e0");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#fff";
        ctx.font = "bold 64px ui-sans-serif, system-ui, sans-serif";
        ctx.fillText("ship", 30, 140);
        ctx.fillText("it.", 30, 210);
        ctx.font = "20px ui-monospace, monospace";
        ctx.fillText("git push origin main", 30, h - 40);
      }),
    [],
  );
  return (
    <group position={[-3.5, 1.85, -2.98]}>
      <mesh>
        <boxGeometry args={[0.66, 0.86, 0.03]} />
        <meshStandardMaterial color="#111" />
      </mesh>
      <mesh position={[0, 0, 0.016]}>
        <planeGeometry args={[0.58, 0.78]} />
        <meshStandardMaterial map={tex} />
      </mesh>
    </group>
  );
}
