"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * The portrait builds itself from many small blocks the first time it scrolls into view: they arrive from all around,
 * turn as they travel, and land in place until the sharp photo is complete. It plays once, on one canvas that is cleared
 * when it ends. The real photo is always in the page, so nothing is lost without JavaScript or with reduced motion.
 */
export function BlockPortrait({ src, alt, sizes, position = "50% 30%" }: { src: string; alt: string; sizes: string; position?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const cvs = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = box.current;
    const cv = cvs.current;
    if (!el || !cv || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let dead = false;
    let started = false;
    const small = innerWidth < 700;
    const cols = small ? 10 : 14;
    const rows = small ? 11 : 15;

    const img = new window.Image();
    const loaded = new Promise<boolean>((res) => {
      img.onload = () => res(true);
      img.onerror = () => res(false);
    });
    img.src = src;
    el.dataset.frag = "armed";

    const run = async () => {
      if (!(await loaded) || dead) {
        el.dataset.frag = "done";
        return;
      }
      const cw = el.clientWidth;
      const ch = el.clientHeight;
      const padX = cw * 0.85;
      const padY = ch * 0.55;
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      cv.style.cssText = `left:${-padX}px;top:${-padY}px;width:${cw + padX * 2}px;height:${ch + padY * 2}px`;
      cv.width = Math.round((cw + padX * 2) * dpr);
      cv.height = Math.round((ch + padY * 2) * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const [px, py] = position.split(" ").map((v) => parseFloat(v) / 100);
      const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const sw = cw / scale;
      const sh = ch / scale;
      const sx = (img.naturalWidth - sw) * px;
      const sy = (img.naturalHeight - sh) * py;
      const tw = cw / cols;
      const th = ch / rows;
      const tiles = Array.from({ length: cols * rows }, (_, k) => {
        const c = k % cols;
        const r = (k / cols) | 0;
        const a = Math.random() * 6.2832;
        const far = (0.55 + Math.random() * 0.7) * Math.max(padX, padY);
        return {
          x: c * tw,
          y: r * th,
          ox: Math.cos(a) * far,
          oy: Math.sin(a) * far * 0.8,
          rot: (Math.random() - 0.5) * 2.4,
          delay: Math.random() * 900 + (c + r) * 18,
          dur: 1000 + Math.random() * 500,
        };
      });
      const total = Math.max(...tiles.map((t) => t.delay + t.dur));
      el.dataset.frag = "running";
      const t0 = performance.now();
      const frame = (now: number) => {
        if (dead) return;
        const T = now - t0;
        ctx.clearRect(0, 0, cw + padX * 2, ch + padY * 2);
        for (const t of tiles) {
          const p = clamp01((T - t.delay) / t.dur);
          if (p <= 0) continue;
          const e = easeOut(p);
          const k = 1 - e;
          ctx.save();
          ctx.globalAlpha = Math.min(1, p * 4);
          ctx.translate(padX + t.x + tw / 2 + t.ox * k, padY + t.y + th / 2 + t.oy * k);
          ctx.rotate(t.rot * k);
          ctx.scale(0.7 + 0.3 * e, 0.7 + 0.3 * e);
          ctx.drawImage(img, sx + (t.x / cw) * sw, sy + (t.y / ch) * sh, sw / cols, sh / rows, -tw / 2 - 0.4, -th / 2 - 0.4, tw + 0.8, th + 0.8);
          ctx.restore();
        }
        if (T < total + 60) raf = requestAnimationFrame(frame);
        else {
          el.dataset.frag = "done";
          window.setTimeout(() => {
            ctx.clearRect(0, 0, cv.width, cv.height);
            cv.width = cv.height = 1;
          }, 700);
        }
      };
      raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || started) return;
        started = true;
        io.disconnect();
        void run();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      el.dataset.frag = "done";
    };
  }, [src, position]);

  return (
    <div ref={box} className="frag absolute inset-0">
      <Image src={src} alt={alt} fill sizes={sizes} className="frag-img object-cover" style={{ objectPosition: position }} />
      <canvas ref={cvs} aria-hidden className="frag-cv pointer-events-none absolute" />
    </div>
  );
}
