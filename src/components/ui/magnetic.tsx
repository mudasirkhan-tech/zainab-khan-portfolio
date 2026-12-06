"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";

/** A button that leans a little toward the mouse pointer (desktop only). */
export function Magnetic({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const move = (e: PointerEvent<HTMLSpanElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = e.clientX - (r.left + r.width / 2);
    const y = e.clientY - (r.top + r.height / 2);
    el.style.transform = `translate3d(${(x * 0.14).toFixed(1)}px, ${(y * 0.22).toFixed(1)}px, 0)`;
  };
  const leave = () => {
    if (ref.current) ref.current.style.transform = "";
  };
  return (
    <span ref={ref} className={`inline-block transition-transform duration-300 ease-out ${className}`} onPointerMove={move} onPointerLeave={leave}>
      {children}
    </span>
  );
}
