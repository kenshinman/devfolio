"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Box, LampDesk, Monitor, Moon, Sun, LibraryBig } from "lucide-react";
import { setCameraStop, store } from "@/lib/store";

const OfficeCanvas = dynamic(() => import("./scene/OfficeCanvas"), { ssr: false });
const viewpoints = [
  { label: "Room", icon: Box, stop: 0 },
  { label: "Desk", icon: Monitor, stop: 1 },
  { label: "Bookshelf", icon: LibraryBig, stop: 3 },
];

class CanvasBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function Office() {
  const [supported, setSupported] = useState(false);
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const [view, setView] = useState(0);
  const [day, setDay] = useState(false);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const canvas = document.createElement("canvas");
    let webgl = false;
    try {
      const context = canvas.getContext("webgl2");
      webgl = !!context;
      context?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {}
    const update = () => {
      store.set({ reducedMotion: motion.matches });
      setSupported(webgl && !motion.matches);
      if (motion.matches) setReady(false);
    };
    update();
    motion.addEventListener("change", update);

    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (stage.current) observer.observe(stage.current);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", update);
    };
  }, []);

  const onReady = useCallback(() => setReady(true), []);
  const onUnavailable = useCallback(() => setReady(false), []);

  function selectView(index: number) {
    setView(index);
    setCameraStop(viewpoints[index].stop);
  }

  useEffect(() => {
    if (view !== 1 || store.get().github) return;
    const controller = new AbortController();
    fetch("/api/v1/github", { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((payload) => { if (payload?.data) store.set({ github: payload.data }); })
      .catch(() => {});
    return () => controller.abort();
  }, [view]);

  function toggleLighting() {
    const next = !day;
    setDay(next);
    store.set({ theme: next ? "day" : "night" });
  }

  return (
    <section className="office" aria-label="Kehinde’s interactive 3D office">
      <div className="office-caption">
        <span><LampDesk size={17} aria-hidden="true" /> The Office</span>
        <span className="office-status"><i aria-hidden="true" /> {ready ? "Live 3D" : "3D study"}</span>
      </div>
      <div ref={stage} className="office-viewport">
        {supported && (
          <CanvasBoundary>
            <div className={`office-canvas ${ready ? "is-ready" : ""}`} aria-hidden="true">
              <OfficeCanvas active={visible} onReady={onReady} onUnavailable={onUnavailable} />
            </div>
          </CanvasBoundary>
        )}
      </div>
      <div className="office-controls">
        <div className="office-views" role="group" aria-label="Camera views">
          {viewpoints.map(({ label, icon: Icon }, index) => (
            <button type="button" key={label} disabled={!ready} aria-pressed={view === index} onClick={() => selectView(index)}>
              <Icon size={15} aria-hidden="true" /><span>{label}</span>
            </button>
          ))}
        </div>
        <button type="button" className="office-lighting" disabled={!ready} aria-label={day ? "Switch to night lighting" : "Switch to day lighting"} title={day ? "Night lighting" : "Day lighting"} onClick={toggleLighting}>
          {day ? <Moon size={17} aria-hidden="true" /> : <Sun size={17} aria-hidden="true" />}
        </button>
      </div>
    </section>
  );
}
