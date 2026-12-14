"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useState, type ReactNode } from "react";
import { Monitor, Moon, Pause, Play, Sun } from "lucide-react";
import { pointer, setCameraStop, store, useStore } from "@/lib/store";
import { chapters } from "./tour";
import { StudioComputer } from "./StudioComputer";

const OfficeCanvas = dynamic(() => import("./scene/OfficeCanvas"), { ssr: false });

class CanvasBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function useTour(caseView: boolean) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    let frame = 0;
    let positions: number[] = [];
    const sections = chapters.map(({ id }) => document.getElementById(id));
    const measure = () => {
      const viewport = window.innerHeight;
      positions = sections.map((section, index) =>
        section ? section.getBoundingClientRect().top + window.scrollY + (index ? viewport * 0.16 : 0) : 0,
      );
      queue();
    };
    const update = () => {
      frame = 0;
      const y = window.scrollY + (caseView ? 0 : window.innerHeight * 0.25);
      if (caseView) {
        setCameraStop(0.78 + Math.min(window.scrollY / window.innerHeight, 1) * 0.22);
        return;
      }
      const first = positions.findIndex((position, index) => index > 0 && y < position);
      const index = first === -1 ? positions.length - 1 : first - 1;
      const span = positions[index + 1] - positions[index];
      const fraction = span > 0 ? Math.max(0, Math.min(1, (y - positions[index]) / span)) : 0;
      // Hold the intended shot while visitors are reading, then move toward the next chapter.
      const transition = Math.max(0, (fraction - 0.57) / 0.43);
      setCameraStop(index + transition);
      const current = transition > 0.5 ? index + 1 : index;
      setActive(current);
      store.set({ active: current });
    };
    function queue() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    measure();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", measure);
      cancelAnimationFrame(frame);
    };
  }, [caseView]);

  return active;
}

export function Office({ caseSlug }: { caseSlug?: string } = {}) {
  const [supported, setSupported] = useState(false);
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const day = useStore((state) => state.theme === "day");
  const [computer, setComputer] = useState(false);
  const active = useTour(!!caseSlug);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let webgl = false;
    try {
      const context = document.createElement("canvas").getContext("webgl2");
      webgl = !!context;
      context?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {}
    const syncMotion = () => {
      store.set({ reducedMotion: motion.matches });
      setPaused(motion.matches);
    };
    const syncVisible = () => setVisible(!document.hidden);
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.set(event.clientX / window.innerWidth * 2 - 1, 1 - event.clientY / window.innerHeight * 2);
    };
    const resetPointer = () => pointer.set(0, 0);
    const readyFrame = window.requestAnimationFrame(() => {
      syncMotion();
      syncVisible();
      setSupported(webgl);
    });
    if (caseSlug) store.set({ hoveredProject: caseSlug });
    motion.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", syncVisible);
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("mouseleave", resetPointer);
    return () => {
      window.cancelAnimationFrame(readyFrame);
      document.documentElement.classList.remove("monitor-hover");
      motion.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncVisible);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("mouseleave", resetPointer);
      store.set({ hoveredProject: null, hoveredSkill: null, active: 0, theme: "night" });
    };
  }, [caseSlug]);

  useEffect(() => {
    if (!computer && active !== 1 && !caseSlug) return;
    if (store.get().github) return;
    const controller = new AbortController();
    fetch("/api/v1/github", { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((payload) => { if (payload?.data) store.set({ github: payload.data }); })
      .catch(() => {});
    return () => controller.abort();
  }, [active, computer, caseSlug]);

  const onReady = useCallback(() => setReady(true), []);
  const onUnavailable = useCallback(() => setReady(false), []);
  const onComputer = useCallback(() => setComputer(true), []);
  const closeComputer = useCallback(() => setComputer(false), []);

  const toggleLighting = useCallback(() => {
    store.set({ theme: store.get().theme === "night" ? "day" : "night" });
  }, []);

  function toggleMotion() {
    if (!paused) setReady(false);
    store.set({ reducedMotion: !paused });
    setPaused(!paused);
  }

  return (
    <>
      <div className="office-world" data-chapter={active} data-live={ready && !paused} aria-hidden="true">
        {supported && !paused && (
          <CanvasBoundary>
            <div className={`office-canvas ${ready ? "is-ready" : ""}`}>
              <OfficeCanvas active={visible && !computer} onReady={onReady} onUnavailable={onUnavailable} onComputer={onComputer} onLighting={toggleLighting} />
            </div>
          </CanvasBoundary>
        )}
      </div>
      {!caseSlug && (
        <nav className="chapter-rail" aria-label="Office tour">
          {chapters.map(({ id, label }, index) => (
            <a key={id} href={`#${id}`} aria-current={index === active ? "location" : undefined} title={label}>
              <span>{label}</span><i aria-hidden="true" />
            </a>
          ))}
        </nav>
      )}
      <div className="studio-controls" role="group" aria-label="Studio controls">
        <button type="button" onClick={onComputer}><Monitor size={17} aria-hidden="true" /><span>Open computer</span></button>
        {supported && <button type="button" onClick={toggleMotion} aria-label={paused ? "Enable 3D motion" : "Pause 3D motion"} title={paused ? "Enable 3D motion" : "Pause 3D motion"}>
          {paused ? <Play size={17} aria-hidden="true" /> : <Pause size={17} aria-hidden="true" />}
        </button>}
        {supported && !paused && <button type="button" onClick={toggleLighting} aria-label={day ? "Switch to night lighting" : "Switch to day lighting"} title={day ? "Night lighting" : "Day lighting"}>
          {day ? <Moon size={17} aria-hidden="true" /> : <Sun size={17} aria-hidden="true" />}
        </button>}
      </div>
      <StudioComputer open={computer} onClose={closeComputer} />
    </>
  );
}
