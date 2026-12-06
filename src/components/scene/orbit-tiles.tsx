"use client";

import { useEffect, useRef, type ReactNode } from "react";

export interface OrbitItem {
  key: string;
  node: ReactNode;
  /** Own orbit lane: 0 is the inner ring, 1 the outer ring. */
  lane?: 0 | 1;
}

/**
 * Glass tiles that revolve around the centre of their box along tilted ellipses.
 * They stay upright, grow in the foreground and shrink and dim in the background.
 * One requestAnimationFrame loop, paused offscreen and in hidden tabs; frozen for reduced motion.
 */
export function OrbitTiles({ items, kx = 0.46, ky = 0.2, tilt = -8, period = 28, activeKey, onSelect, className = "" }: { items: OrbitItem[]; kx?: number; ky?: number; tilt?: number; period?: number; activeKey?: string | null; onSelect?: (k: string | null) => void; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const els = useRef<(HTMLDivElement | null)[]>([]);
  const slow = useRef(1);

  useEffect(() => {
    const root = box.current;
    if (!root) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let on = true;
    let phase = 0;
    let last = performance.now();
    const place = () => {
      const w = root.clientWidth;
      const h = root.clientHeight;
      const cx = w / 2;
      const cy = h / 2;
      const a = (tilt * Math.PI) / 180;
      items.forEach((it, i) => {
        const el = els.current[i];
        if (!el) return;
        const lane = it.lane ?? 0;
        const same = items.filter((x) => (x.lane ?? 0) === lane);
        const idx = same.indexOf(it);
        const t = (idx / same.length) * Math.PI * 2 + phase * (lane ? -0.8 : 1) + lane * 0.6;
        const rx = w * (kx + lane * 0.04);
        const ry = h * (ky + lane * 0.07);
        const x0 = Math.cos(t) * rx;
        const y0 = Math.sin(t) * ry;
        const x = cx + x0 * Math.cos(a) - y0 * Math.sin(a);
        const y = cy + x0 * Math.sin(a) + y0 * Math.cos(a);
        const depth = (Math.sin(t) + 1) / 2; // 1 = in front
        const s = 0.78 + depth * 0.34;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${s.toFixed(3)})`;
        el.style.zIndex = String(Math.round(depth * 10));
        el.style.opacity = String(0.7 + depth * 0.3);
      });
    };
    const loop = (now: number) => {
      raf = 0;
      if (!on) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      phase += ((Math.PI * 2) / period) * dt * slow.current;
      place();
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (raf || still) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    place();
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting && !document.hidden;
      if (on) start();
    });
    io.observe(root);
    const vis = () => {
      on = !document.hidden;
      if (on) start();
    };
    document.addEventListener("visibilitychange", vis);
    const ro = new ResizeObserver(place);
    ro.observe(root);
    return () => {
      on = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", vis);
    };
  }, [items, kx, ky, tilt, period]);

  return (
    <div ref={box} className={`orbit-tiles ${className}`} onPointerEnter={() => (slow.current = 0.12)} onPointerLeave={() => (slow.current = 1)}>
      {items.map((it, i) => (
        <div
          key={it.key}
          ref={(n) => {
            els.current[i] = n;
          }}
          className={`orbit-tile ${activeKey === it.key ? "is-on" : ""}`}
          onPointerEnter={() => onSelect?.(it.key)}
          onPointerLeave={() => onSelect?.(null)}
        >
          {it.node}
        </div>
      ))}
    </div>
  );
}
