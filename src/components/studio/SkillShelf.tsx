"use client";

import { store, useStore } from "@/lib/store";

export function SkillShelf({ skills }: { skills: { name: string; color: string }[] }) {
  const selected = useStore((state) => state.hoveredSkill);
  return (
    <ul className="skill-shelf" aria-label="Core toolkit">
      {skills.map(({ name, color }) => (
        <li key={name}>
          <button
            type="button"
            onPointerEnter={(event) => { if (event.pointerType === "mouse") store.set({ hoveredSkill: name }); }}
            onPointerLeave={(event) => { if (event.pointerType === "mouse") store.set({ hoveredSkill: null }); }}
            onFocus={() => store.set({ hoveredSkill: name })}
            onBlur={() => store.set({ hoveredSkill: null })}
            onClick={() => store.set({ hoveredSkill: name })}
            aria-pressed={selected === name}
          >
            <i style={{ background: color }} aria-hidden="true" />{name}
          </button>
        </li>
      ))}
    </ul>
  );
}
