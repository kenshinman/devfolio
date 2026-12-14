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
  position: [number, number, number];
  target: [number, number, number];
  /** Positive values shift the subject toward the right edge. */
  framing: number;
};

export const STOPS: Stop[] = [
  { position: [3.9, 2.8, 3.7], target: [0.05, 1.27, -2.03], framing: 0.20 },
  { position: [0.85, 1.68, 0.60], target: [-0.26, 1.11, -2.26], framing: -0.24 },
  { position: [-0.58, 1.70, -0.45], target: [-4.43, 1.60, -1.13], framing: 0.22 },
  { position: [3.63, 1.76, 0.62], target: [2.91, 1.35, -2.82], framing: -0.22 },
  { position: [1.73, 1.85, -0.20], target: [0.35, 0.95, -2.23], framing: 0.22 },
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
