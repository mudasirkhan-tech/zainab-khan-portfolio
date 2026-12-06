"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { ArrowRight, BrainCircuit, Code2, Layers, Play } from "lucide-react";
import { HeroDust } from "@/components/hero/hero-dust";
import { Intro } from "@/components/hero/intro";
import { BrandIcon } from "@/components/ui/brand-icons";
import { Ribbons } from "@/components/ui/ribbons";
import { activeSocials, siteConfig } from "@/config/site";
import { introStart } from "@/lib/intro-clock";

/** When the cream scene hands over to the hero (ms after the first paint). Everything before this is CSS and canvas in intro.tsx. */
const GATHER_AT = 6600;
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * Thousands of small blocks fly in from all over the screen and settle into the hero photograph, pixel by pixel.
 * It reads the photograph's colours, draws on one canvas, and resolves when the last block has landed.
 */
function formPicture(cv: HTMLCanvasElement, panel: HTMLElement, weak: boolean, isDead: () => boolean): Promise<void> {
  return new Promise((resolve) => {
    const ctx = cv.getContext("2d");
    const img = new window.Image();
    img.onerror = () => resolve();
    img.onload = () => {
      if (!ctx || isDead()) return resolve();
      const W = innerWidth;
      const H = innerHeight;
      const dpr = Math.min(devicePixelRatio || 1, weak ? 1.25 : 2);
      cv.style.width = `${W}px`;
      cv.style.height = `${H}px`;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const r = panel.getBoundingClientRect();
      const step = Math.max(4, Math.sqrt((r.width * r.height) / (weak ? 4200 : 9000)));
      const cols = Math.max(8, Math.floor(r.width / step));
      const rows = Math.max(8, Math.floor(r.height / step));
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (!octx) return resolve();
      octx.drawImage(img, 0, 0, cols, rows);
      const px = octx.getImageData(0, 0, cols, rows).data;
      const cw = r.width / cols;
      const ch = r.height / rows;

      type P = { sx: number; sy: number; tx: number; ty: number; col: string; delay: number; dur: number; curl: number };
      const list: P[] = [];
      let maxEnd = 0;
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const k = (j * cols + i) * 4;
          const a = Math.random() * 6.2832;
          const rad = (0.2 + Math.random() * 0.8) * Math.max(W, H) * 0.62;
          const delay = Math.random() * 1000 + (i / cols) * 500;
          const dur = 1300 + Math.random() * 800;
          maxEnd = Math.max(maxEnd, delay + dur);
          list.push({
            sx: W / 2 + Math.cos(a) * rad,
            sy: H / 2 + Math.sin(a) * rad * 0.7,
            tx: r.left + (i + 0.5) * cw,
            ty: r.top + (j + 0.5) * ch,
            col: `rgb(${px[k]},${px[k + 1]},${px[k + 2]})`,
            delay,
            dur,
            curl: (Math.random() - 0.5) * 140,
          });
        }
      }
      const size = Math.max(cw, ch) * 0.95;
      const t0 = performance.now();
      const frame = (now: number) => {
        if (isDead()) return resolve();
        const T = now - t0;
        ctx.clearRect(0, 0, W, H);
        for (const p of list) {
          const q = clamp01((T - p.delay) / p.dur);
          if (q <= 0) continue;
          const e = 1 - Math.pow(1 - q, 3);
          const bend = (1 - e) * Math.sin(q * Math.PI) * p.curl;
          const dx = p.tx - p.sx;
          const dy = p.ty - p.sy;
          const len = Math.hypot(dx, dy) || 1;
          const x = p.sx + dx * e - (dy / len) * bend;
          const y = p.sy + dy * e + (dx / len) * bend;
          ctx.globalAlpha = Math.min(1, q * 5);
          ctx.fillStyle = p.col;
          const s = size * (0.45 + 0.55 * e);
          ctx.fillRect(x - s / 2, y - s / 2, s, s);
        }
        ctx.globalAlpha = 1;
        if (T < maxEnd + 80) requestAnimationFrame(frame);
        else resolve();
      };
      requestAnimationFrame(frame);
    };
    img.src = siteConfig.images.heroSmall;
  });
}

const ORBIT = "M970 330 A470 150 0 1 1 30 330 A470 150 0 1 1 970 330";

/** One half of the orbit ring: the upper half passes behind the photo frame, the lower half in front of it. */
function OrbitHalf({ layer }: { layer: "back" | "front" }) {
  const clip = layer === "back" ? "hero-orbit-top" : "hero-orbit-bot";
  return (
    <svg className={`orbit orbit-${layer}`} viewBox="0 0 1000 640" aria-hidden="true">
      <defs>
        <radialGradient id={`hsph-${layer}`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.45" stopColor="#d8c6b7" />
          <stop offset="1" stopColor="#6b5545" />
        </radialGradient>
        <clipPath id={clip}>{layer === "back" ? <rect x="-200" y="-200" width="1400" height="530" /> : <rect x="-200" y="330" width="1400" height="600" />}</clipPath>
      </defs>
      <g transform="rotate(-9 500 330)" clipPath={`url(#${clip})`}>
        <path d={ORBIT} className="orbit-line" />
        <path d={ORBIT} className="orbit-glow" />
        <ellipse cx="500" cy="330" rx="470" ry="150" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="6" />
        <g>
          <circle r="16" fill="#fff" opacity="0.55" />
          <circle r="9" fill={`url(#hsph-${layer})`} stroke="#fff" strokeOpacity="0.6" strokeWidth="0.8" />
          <animateMotion dur="14s" repeatCount="indefinite" begin="-1.1s" path={ORBIT} />
        </g>
      </g>
    </svg>
  );
}

function Pedestal() {
  return (
    <svg className="hero-pedestal" viewBox="0 0 1000 250" aria-hidden="true">
      <defs>
        <linearGradient id="ped-a" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#a58d7c" />
          <stop offset="0.18" stopColor="#e8dbcf" />
          <stop offset="0.38" stopColor="#fffaf5" />
          <stop offset="0.6" stopColor="#c9b5a5" />
          <stop offset="0.82" stopColor="#e8dbcf" />
          <stop offset="1" stopColor="#8a7261" />
        </linearGradient>
        <linearGradient id="ped-b" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffaf5" />
          <stop offset="1" stopColor="#bba89a" />
        </linearGradient>
        <radialGradient id="ped-s" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#49382d" stopOpacity="0.38" />
          <stop offset="1" stopColor="#49382d" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="500" cy="190" rx="500" ry="52" fill="url(#ped-s)" />
      {/* wide lower disc */}
      <path d="M20 150 A480 46 0 0 1 980 150 L980 172 A480 46 0 0 1 20 172 Z" fill="url(#ped-a)" />
      <ellipse cx="500" cy="150" rx="480" ry="46" fill="url(#ped-b)" />
      <ellipse cx="500" cy="150" rx="480" ry="46" fill="none" stroke="#fff" strokeWidth="2" strokeOpacity="0.9" />
      {/* upper disc */}
      <path d="M120 96 A380 38 0 0 1 880 96 L880 130 A380 38 0 0 1 120 130 Z" fill="url(#ped-a)" />
      <ellipse cx="500" cy="96" rx="380" ry="38" fill="url(#ped-b)" />
      <ellipse cx="500" cy="96" rx="380" ry="38" fill="none" stroke="#fff" strokeWidth="2" strokeOpacity="0.95" />
      <ellipse cx="500" cy="100" rx="330" ry="26" fill="none" stroke="#a58d7c" strokeOpacity="0.45" />
    </svg>
  );
}

const WORDS = [
  { text: "Zainab", cls: "name-zainab" },
  { text: "Khan", cls: "name-khan" },
];
const TILES = [
  { icon: BrainCircuit, label: "AI Solutions" },
  { icon: Code2, label: "Product Development" },
  { icon: Layers, label: "Digital Innovation" },
];

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const pcv = useRef<HTMLCanvasElement>(null);

  // the intro hand-over
  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.intro !== "run") return;
    const cv = pcv.current;
    const pn = panel.current;
    if (!cv || !pn) return;
    const start = introStart();
    const weak = (navigator.hardwareConcurrency || 4) <= 4 || matchMedia("(pointer: coarse)").matches;
    let dead = false;
    let finished = false;
    const timers: number[] = [];

    const finish = () => {
      if (finished) return;
      finished = true;
      html.dataset.intro = "reveal";
      html.style.overflow = "";
      try {
        sessionStorage.setItem(siteConfig.introSeenKey, "1");
      } catch {
        /* storage blocked: the intro just plays again next time */
      }
      timers.push(window.setTimeout(() => delete html.dataset.intro, 1800));
    };
    const gather = async () => {
      if (finished || dead) return;
      html.dataset.intro = "gather";
      await formPicture(cv, pn, weak, () => dead || finished);
      if (!dead) finish();
    };
    timers.push(window.setTimeout(gather, Math.max(0, GATHER_AT - (performance.now() - start))));

    const btn = root.current?.querySelector<HTMLButtonElement>("[data-skip]");
    btn?.addEventListener("click", finish);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && finish();
    addEventListener("keydown", onKey);
    return () => {
      dead = true;
      timers.forEach(clearTimeout);
      btn?.removeEventListener("click", finish);
      removeEventListener("keydown", onKey);
      if (finished) html.style.overflow = "";
    };
  }, []);

  // pointer parallax (mouse only)
  useEffect(() => {
    const el = root.current;
    const st = stage.current;
    if (!el || !st || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let nx = 0;
    let ny = 0;
    const apply = () => {
      raf = 0;
      st.style.setProperty("--px", nx.toFixed(3));
      st.style.setProperty("--py", ny.toFixed(3));
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const leave = () => {
      nx = ny = 0;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  const replay = () => {
    try {
      sessionStorage.removeItem(siteConfig.introSeenKey);
    } catch {
      /* ignore */
    }
    // Full page navigation is intentional to replay the cinematic intro.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    location.assign("/home?intro=1");
  };

  let li = 0;
  return (
    <section ref={root} id="home" className="hero relative isolate overflow-hidden">
      <Intro />
      <canvas ref={pcv} aria-hidden className="zk-pcv" />
      <button type="button" data-skip className="zk-skip">
        Skip intro
      </button>

      <div aria-hidden className="hero-bg">
        <Ribbons variant="hero" />
        <i className="hero-vignette" />
      </div>
      <HeroDust />

      <div className="relative z-[2] mx-auto grid min-h-[min(100svh,50rem)] w-full max-w-[88rem] items-center gap-8 px-5 pb-16 pt-24 lg:grid-cols-[0.9fr_1.1fr] lg:gap-4 lg:px-10 lg:pt-20">
        <div className="order-2 lg:order-1">
          <p className="rv flex items-center gap-4" style={{ ["--d" as string]: "0s" }}>
            <span className="pill !px-4 !py-1.5 text-[0.85rem]"><i className="size-2.5 rounded-full bg-mocha" />{siteConfig.title}</span>
            <span className="hero-line" />
          </p>
          <h1 aria-label={siteConfig.name} className="mt-4 title-3d text-[clamp(3rem,6.2vw,4.9rem)] leading-[1] tracking-tight">
            {WORDS.map((w, wi) => (
              <span key={w.text} className={`${w.cls} inline-block ${wi ? "ml-[0.22em]" : ""}`} aria-hidden>
                {w.text.split("").map((ch) => (
                  <span key={li} className="rv nm inline-block" style={{ ["--d" as string]: `${0.15 + 0.06 * li++}s` }}>
                    {ch}
                  </span>
                ))}
              </span>
            ))}
          </h1>
          <p className="rv mt-3 flex items-center gap-3 font-semibold uppercase tracking-[0.28em] text-coffee text-[clamp(1.05rem,2.2vw,1.5rem)]" style={{ ["--d" as string]: "0.5s" }}>
            <span className="hero-line" />
            {siteConfig.role}
            <span className="hero-line" />
          </p>
          <h2 className="rv mt-4 max-w-[34rem] text-[clamp(1.15rem,2vw,1.55rem)] font-normal leading-snug text-ink" style={{ ["--d" as string]: "0.55s" }}>
            {siteConfig.tagline.replace("Building Intelligent Digital Experiences Through AI, Technology & Innovation.", "Building Intelligent Digital Experiences Through AI, Technology & Innovation")}
          </h2>
          <p className="rv mt-3 max-w-[32rem] text-[0.95rem] leading-relaxed text-cocoa" style={{ ["--d" as string]: "0.62s" }}>{siteConfig.intro}</p>
          <div className="rv mt-5 flex flex-wrap gap-3" style={{ ["--d" as string]: "0.7s" }}>
            <a href="#projects" className="btn-dark">
              View My Projects <ArrowRight className="size-4" />
            </a>
            <button type="button" onClick={replay} className="btn-line">
              <Play className="size-4 fill-current" /> Watch Intro
            </button>
          </div>
          <ul className="mt-6 flex gap-3 sm:gap-4">
            {TILES.map((t, i) => (
              <li key={t.label} className="rv" style={{ ["--d" as string]: `${0.85 + i * 0.12}s` }}>
                <div className="hero-tile glass glass-edge">
                  <t.icon aria-hidden />
                  <span>{t.label}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="order-1 lg:order-2">
          <div ref={stage} className="hero-stage">
            <div className="hero-float">
              <div className="relative">
                <OrbitHalf layer="back" />
                <div className="hero-tilt relative z-[1]">
                  <i aria-hidden className="hero-layer l1" />
                  <i aria-hidden className="hero-layer l2" />
                  <div className="hero-glass">
                    <div ref={panel} className="hero-photo">
                      <Image src={siteConfig.images.hero} alt="Zainab Khan at her AI engineer desk" fill priority sizes="(min-width: 1024px) 54vw, 94vw" className="hero-img object-cover" />
                    </div>
                  </div>
                </div>
                <OrbitHalf layer="front" />
              </div>
            </div>
            <Pedestal />
          </div>
        </div>
      </div>

      <div className="rv absolute inset-x-0 bottom-6 z-[3] mx-auto flex w-full max-w-[88rem] items-center justify-between px-5 lg:px-10" style={{ ["--d" as string]: "1.1s" }}>
        <a href="#about" className="hidden items-center gap-3 text-sm text-cocoa sm:flex">
          <span className="grid h-10 w-6 place-items-start justify-center rounded-full border border-coffee/40 pt-2">
            <i className="scroll-wheel" />
          </span>
          Scroll to explore
        </a>
        <ul className="ml-auto flex gap-3">
          {activeSocials.map((s) => (
            <li key={s.id}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="social-dot">
                <BrandIcon id={s.id as "github"} className="size-5" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
