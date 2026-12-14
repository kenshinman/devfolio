"use client";

import { useEffect, useLayoutEffect, useMemo } from "react";
import * as THREE from "three";

/** 0 = night, 1 = day. Eased every frame by <Lights/>, read by anything theme-aware. */
export const themeMix = { v: 0 };

export const palette = {
  wall: "#24354b",
  wallTrim: "#20233a",
  floor: "#5a3d2b",
  deskTop: "#c99a6b",
  metal: "#1c1e29",
  accent: "#ff7a45",
  screenBezel: "#0d0f16",
  rug: "#294459",
};

export type Stop = {
  id: string;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
};

/** Camera stops, in the same order as the page sections. */
export const STOPS: Stop[] = [
  { id: "hero", label: "Office", position: [3.2, 2.56, 2.75], target: [0.05, 1.15, -2.03] },
  { id: "work", label: "Monitor", position: [0.7, 1.63, -0.20], target: [-0.10, 1.04, -2.20] },
  { id: "experience", label: "Whiteboard", position: [-1.15, 1.65, -1.6], target: [-4.44, 1.6, -1.6] },
  { id: "skills", label: "Bookshelf", position: [3.30, 1.74, 0.78], target: [2.91, 1.35, -2.82] },
  { id: "github", label: "Terminal", position: [0.66, 1.18, -0.66], target: [1.06, 1.1, -2.21] },
  { id: "contact", label: "Desk", position: [1.5, 1.6, -0.45], target: [0.5, 0.85, -2.0] },
];

/** Draws into a 2D canvas and exposes it as a texture. Redraws when deps change. */
export function useCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  deps: unknown[],
) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, [width, height]);

  useLayoutEffect(() => {
    const canvas = texture.image as HTMLCanvasElement;
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, width, height);
    draw(ctx, width, height);
    // Canvas textures are updated imperatively after each drawing.
    // eslint-disable-next-line react-hooks/immutability
    texture.needsUpdate = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [texture, ...deps]);

  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

/** Synchronous version for textures that never change. */
export function makeCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d")!, width, height);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Deterministic PRNG so the room looks the same on every load. */
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
