"use client";

import { useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ACESFilmicToneMapping } from "three";
import { Room } from "./Room";
import { Desk } from "./Desk";
import { Monitors } from "./Monitors";
import { Bookshelf, Clock, Poster, Whiteboard } from "./Wall";
import { CameraRig, Lights } from "./Rig";
import { STOPS } from "./shared";

function FrameStatus({ onReady, onUnavailable }: { onReady: () => void; onUnavailable: () => void }) {
  const gl = useThree((state) => state.gl);
  const rendered = useRef(false);
  useFrame(() => {
    if (rendered.current) return;
    rendered.current = true;
    window.requestAnimationFrame(onReady);
  });
  useEffect(() => {
    const canvas = gl.domElement;
    const lost = (event: Event) => {
      event.preventDefault();
      rendered.current = false;
      onUnavailable();
    };
    canvas.addEventListener("webglcontextlost", lost);
    return () => canvas.removeEventListener("webglcontextlost", lost);
  }, [gl, onUnavailable]);
  return null;
}

export default function OfficeCanvas({ active, onReady, onUnavailable }: {
  active: boolean;
  onReady: () => void;
  onUnavailable: () => void;
}) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.35]}
      frameloop={active ? "always" : "never"}
      camera={{ fov: 44, near: 0.07, far: 45, position: STOPS[0].position }}
      gl={{ antialias: true, powerPreference: "default" }}
      onCreated={({ gl, camera }) => {
        gl.toneMapping = ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.2;
        camera.lookAt(...STOPS[0].target);
      }}
    >
      <FrameStatus onReady={onReady} onUnavailable={onUnavailable} />
      <Lights />
      <CameraRig />
      <Room />
      <Desk />
      <Monitors />
      <Whiteboard />
      <Bookshelf />
      <Clock />
      <Poster />
    </Canvas>
  );
}
