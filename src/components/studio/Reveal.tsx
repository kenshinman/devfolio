"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function Reveal({ as: Tag = "div", className, children }: {
  as?: "div" | "article";
  className?: string;
  children: ReactNode;
}) {
  const element = useRef<HTMLElement>(null);

  useEffect(() => {
    const target = element.current;
    if (!target || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      target.animate(
        [{ transform: "translateY(15px)", opacity: 0.72 }, { transform: "translateY(0)", opacity: 1 }],
        { duration: 580, easing: "cubic-bezier(.2,.7,.2,1)" },
      );
      observer.disconnect();
    }, { threshold: 0.14 });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return <Tag ref={(node) => { element.current = node; }} className={className}>{children}</Tag>;
}
