"use client";

import { useEffect, useState } from "react";
import { RoundedBox } from "@react-three/drei";
import { content } from "@/content";
import { useStore } from "@/lib/store";
import type { GithubSummary, Project } from "@/content/schema";
import { palette, useCanvasTexture } from "./shared";

const TOP = 0.775;
const MONO = '"Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
const SANS = '"Geist", ui-sans-serif, system-ui, sans-serif';

function Monitor({
  position,
  rotationY,
  size,
  children,
  onOpen,
}: {
  position: [number, number, number];
  rotationY: number;
  size: [number, number];
  children: React.ReactNode;
  onOpen: () => void;
}) {
  const [w, h] = size;
  const centerY = position[1] - TOP;
  return (
    <group position={[position[0], TOP, position[2]]} rotation-y={rotationY}>
      <mesh position={[0, 0.008, 0.02]} castShadow>
        <boxGeometry args={[0.22, 0.016, 0.16]} />
        <meshStandardMaterial color={palette.metal} metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0, centerY / 2, -0.02]} castShadow>
        <boxGeometry args={[0.04, centerY, 0.025]} />
        <meshStandardMaterial color={palette.metal} metalness={0.6} roughness={0.35} />
      </mesh>
      <group position={[0, centerY, 0]}>
        <RoundedBox args={[w + 0.03, h + 0.03, 0.025]} radius={0.008} castShadow>
          <meshStandardMaterial color={palette.screenBezel} roughness={0.4} />
        </RoundedBox>
        <mesh
          position={[0, 0, 0.0131]}
          onClick={(event) => { event.stopPropagation(); onOpen(); }}
          onPointerOver={(event) => { event.stopPropagation(); document.documentElement.classList.add("monitor-hover"); }}
          onPointerOut={() => document.documentElement.classList.remove("monitor-hover")}
        >
          <planeGeometry args={[w, h]} />
          {children}
        </mesh>
      </group>
    </group>
  );
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

type Tok = [string, string];
const C = { kw: "#c792ea", id: "#82aaff", str: "#c3e88d", key: "#f78c6c", punc: "#89ddff", com: "#676e95", txt: "#d6deeb" };

function codeFor(p: Project | null): Tok[][] {
  if (!p) {
    const { profile } = content;
    return [
      [["// hello.tsx", C.com]],
      [["export const ", C.kw], ["kehinde", C.id], [" = {", C.punc]],
      [["  role", C.key], [": ", C.punc], [`"${profile.role}"`, C.str], [",", C.punc]],
      [["  based", C.key], [": ", C.punc], [`"${profile.location}"`, C.str], [",", C.punc]],
      [["  years", C.key], [": ", C.punc], [`${profile.yearsExperience}`, C.key], ["+", C.punc], [",", C.punc]],
      [["  loves", C.key], [": [", C.punc], ['"React"', C.str], [", ", C.punc], ['"TS"', C.str], [", ", C.punc], ['"3D"', C.str], ["],", C.punc]],
      [["};", C.punc]],
      [],
      [["// click the monitor to open it", C.com]],
    ];
  }
  const id = p.slug.replace(/-(\w)/g, (_, c) => c.toUpperCase());
  return [
    [[`// projects/${p.slug}.tsx`, C.com]],
    [["export const ", C.kw], [id, C.id], [" = {", C.punc]],
    [["  role", C.key], [": ", C.punc], [`"${p.role.slice(0, 30)}${p.role.length > 30 ? "…" : ""}"`, C.str], [",", C.punc]],
    [["  period", C.key], [": ", C.punc], [`"${p.period}"`, C.str], [",", C.punc]],
    [["  where", C.key], [": ", C.punc], [`"${p.location}"`, C.str], [",", C.punc]],
    [["  stack", C.key], [": [", C.punc]],
    ...p.stack.slice(0, 5).map((s): Tok[] => [["    ", C.txt], [`"${s}"`, C.str], [",", C.punc]]),
    [["  ],", C.punc]],
    [["};", C.punc]],
  ];
}

function MainScreen({ onOpen }: { onOpen: () => void }) {
  const active = useStore((s) => s.active);
  const hovered = useStore((s) => s.hoveredProject);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (active !== 1 || hovered) return;
    const id = setInterval(() => setTick((t) => t + 1), 3500);
    return () => clearInterval(id);
  }, [active, hovered]);

  const { projects } = content;
  const project =
    (hovered && projects.find((p) => p.slug === hovered)) ||
    (active === 1 ? projects[tick % projects.length] : null);

  const tex = useCanvasTexture(
    1024,
    592,
    (ctx, w, h) => {
      ctx.fillStyle = "#14151f";
      ctx.fillRect(0, 0, w, h);
      // title bar
      ctx.fillStyle = "#1d1f2e";
      ctx.fillRect(0, 0, w, 40);
      ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(24 + i * 22, 20, 7, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = "#14151f";
      ctx.fillRect(100, 6, 220, 34);
      ctx.fillStyle = "#c7cbe0";
      ctx.font = `20px ${MONO}`;
      ctx.fillText(project ? `${project.slug}.tsx` : "hello.tsx", 118, 30);

      // code
      const lines = codeFor(project);
      ctx.font = `24px ${MONO}`;
      lines.forEach((toks, i) => {
        const y = 92 + i * 36;
        ctx.fillStyle = "#3b3f58";
        ctx.fillText(String(i + 1).padStart(2, " "), 20, y);
        let x = 70;
        for (const [t, c] of toks) {
          ctx.fillStyle = c;
          ctx.fillText(t, x, y);
          x += ctx.measureText(t).width;
        }
      });

      // right panel
      const px = 600;
      const accent = project?.accent ?? palette.accent;
      const g = ctx.createLinearGradient(px, 40, w, h);
      g.addColorStop(0, accent);
      g.addColorStop(1, "#14151f");
      ctx.fillStyle = g;
      ctx.globalAlpha = 0.9;
      ctx.fillRect(px, 40, w - px, h - 40);
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#fff";
      ctx.font = `bold 52px ${SANS}`;
      const title = project?.name ?? "Kehinde";
      wrap(ctx, title, w - px - 60).forEach((l, i) => ctx.fillText(l, px + 30, 130 + i * 58));
      ctx.font = `26px ${SANS}`;
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      wrap(ctx, project?.tagline ?? content.profile.role, w - px - 60).forEach((l, i) =>
        ctx.fillText(l, px + 30, 250 + i * 34),
      );
      if (project) {
        ctx.font = `22px ${MONO}`;
        ctx.fillStyle = "rgba(255,255,255,0.7)";
        ctx.fillText(`${(tick % projects.length) + 1}/${projects.length}`, px + 30, h - 30);
      }
    },
    [project?.slug, tick],
  );

  return (
    <Monitor position={[-0.45, 1.13, -2.35]} rotationY={0.12} size={[0.9, 0.52]} onOpen={onOpen}>
      <meshBasicMaterial map={tex} toneMapped={false} />
    </Monitor>
  );
}

function TerminalScreen({ onOpen }: { onOpen: () => void }) {
  const gh = useStore((s) => s.github);
  const [blink, setBlink] = useState(true);
  useEffect(() => {
    const id = setInterval(() => setBlink((b) => !b), 600);
    return () => clearInterval(id);
  }, []);

  const tex = useCanvasTexture(
    1024,
    614,
    (ctx, w, h) => {
      ctx.fillStyle = "#0a0d0a";
      ctx.fillRect(0, 0, w, h);
      ctx.font = `24px ${MONO}`;
      let y = 44;
      const line = (t: string, c = "#9cffb0") => {
        ctx.fillStyle = c;
        ctx.fillText(t, 24, y);
        y += 34;
      };
      line("kehinde@office ~ % curl -s /api/v1/github | jq .data", "#e6e6e6");
      drawGithub(gh, line);
      ctx.fillStyle = "#e6e6e6";
      if (blink) ctx.fillRect(24, h - 50, 14, 26);
    },
    [gh, blink],
  );

  return (
    <Monitor position={[0.62, 1.1, -2.32]} rotationY={-0.25} size={[0.7, 0.42]} onOpen={onOpen}>
      <meshBasicMaterial map={tex} toneMapped={false} />
    </Monitor>
  );
}

function drawGithub(
  gh: GithubSummary | null,
  line: (t: string, c?: string) => void,
) {
  if (!gh) {
    line("  ➜  ~/portfolio", "#ffd479");
    line("  next.js   ·   typescript   ·   three.js");
    line("");
    line("  $ curl /api/v1/projects", "#9ad7ff");
    line("  HTTP/2 200", "#e6e6e6");
    return;
  }
  line(`{ "login": "${gh.login}", "repos": ${gh.publicRepos}, "followers": ${gh.followers} }`, "#ffd479");
  line("");
  line("languages", "#6a8f72");
  const max = Math.max(...gh.languages.map((l) => l.count), 1);
  for (const l of gh.languages.slice(0, 4)) {
    const bar = "█".repeat(Math.max(1, Math.round((l.count / max) * 18)));
    line(`  ${l.name.padEnd(12)} ${bar} ${l.count}`);
  }
  line("");
  line("recently pushed", "#6a8f72");
  for (const r of gh.recentRepos.slice(0, 4)) line(`  ▸ ${r.name}`, "#c8f7d2");
}

export function Monitors({ onOpen }: { onOpen: () => void }) {
  return (
    <group>
      <MainScreen onOpen={onOpen} />
      <TerminalScreen onOpen={onOpen} />
    </group>
  );
}
