"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode, PointerEvent } from "react";
import { store } from "@/lib/store";

export function ProjectTile({ slug, name, category, impact, children }: {
  slug: string; name: string; category: string; impact: string; children: ReactNode;
}) {
  function tilt(event: PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const element = event.currentTarget;
    const bounds = element.getBoundingClientRect();
    element.style.setProperty("--tilt-x", `${(0.5 - (event.clientY - bounds.top) / bounds.height) * 8}deg`);
    element.style.setProperty("--tilt-y", `${((event.clientX - bounds.left) / bounds.width - 0.5) * 8}deg`);
  }

  function reset(event: PointerEvent<HTMLAnchorElement>) {
    event.currentTarget.style.removeProperty("--tilt-x");
    event.currentTarget.style.removeProperty("--tilt-y");
    store.set({ hoveredProject: null });
  }

  return (
    <Link
      href={`/projects/${slug}`}
      className="project-link"
      aria-label={`Read the ${name} case study`}
      onPointerEnter={() => store.set({ hoveredProject: slug })}
      onPointerMove={tilt}
      onPointerLeave={reset}
      onFocus={() => store.set({ hoveredProject: slug })}
      onBlur={() => store.set({ hoveredProject: null })}
    >
      {children}
      <div className="project-body">
        <div><p className="project-category">{category}</p><h3>{name}</h3></div>
        <span className="project-arrow"><ArrowUpRight size={19} aria-hidden="true" /></span>
      </div>
      <p className="project-impact">{impact}</p>
    </Link>
  );
}
