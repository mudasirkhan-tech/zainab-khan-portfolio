"use client";

import { useEffect, useRef } from "react";

/** A few dozen soft ivory and taupe motes drifting slowly behind the hero. Pauses off screen and in hidden tabs. */
export function HeroDust() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const weak = (navigator.hardwareConcurrency || 4) <= 4 || matchMedia("(pointer: coarse)").matches;
    const n = weak ? 22 : 46;
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = false;
    const dpr = Math.min(devicePixelRatio || 1, weak ? 1.25 : 2);
    type M = { x: number; y: number; r: number; v: number; s: number; ph: number; warm: boolean };
    const ms: M[] = [];
    const size = () => {
      const b = cv.getBoundingClientRect();
      w = b.width;
      h = b.height;
      cv.width = Math.max(1, Math.round(w * dpr));
      cv.height = Math.max(1, Math.round(h * dpr));
    };
    size();
    for (let i = 0; i < n; i++) ms.push({ x: Math.random(), y: Math.random(), r: 0.8 + Math.random() * 2.2, v: 0.008 + Math.random() * 0.02, s: 0.6 + Math.random() * 0.8, ph: Math.random() * 6.28, warm: Math.random() < 0.5 });

    const draw = (t: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      for (const m of ms) {
        const y = (((m.y - (reduce ? 0 : t * 0.00001 * m.v * 100)) % 1) + 1) % 1;
        const x = m.x + Math.sin(t * 0.0004 * m.s + m.ph) * 0.012;
        const tw = reduce ? 0.7 : 0.45 + 0.4 * Math.sin(t * 0.0013 * m.s + m.ph);
        ctx.fillStyle = m.warm ? `rgba(121,99,82,${0.45 * tw})` : `rgba(255,255,255,${0.95 * tw})`;
        ctx.beginPath();
        ctx.arc(x * w, y * h, m.r, 0, 6.2832);
        ctx.fill();
      }
    };
    const loop = (t: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      draw(t);
      if (!reduce) raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) { draw(performance.now()); start(); }
    });
    io.observe(cv);
    const ro = new ResizeObserver(() => { size(); if (visible) draw(performance.now()); });
    ro.observe(cv);
    document.addEventListener("visibilitychange", start);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); document.removeEventListener("visibilitychange", start); };
  }, []);

  return <canvas ref={ref} aria-hidden className="hero-dust" />;
}
