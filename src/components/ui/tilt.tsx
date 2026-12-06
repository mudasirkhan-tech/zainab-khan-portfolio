"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";

/** Tilts toward the mouse pointer (mouse only, never on touch). The tilt itself is CSS: it reads --rx and --ry. */
export function Tilt({ children, className = "", max = 7, as: Tag = "div" }: { children: ReactNode; className?: string; max?: number; as?: "div" | "li" | "article" }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--ry", `${(x * max).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${(-y * max).toFixed(2)}deg`);
  };
  const leave = () => {
    ref.current?.style.setProperty("--ry", "0deg");
    ref.current?.style.setProperty("--rx", "0deg");
  };
  const T = Tag as "div";
  return (
    <T ref={ref} className={className} onPointerMove={move} onPointerLeave={leave}>
      {children}
    </T>
  );
}
