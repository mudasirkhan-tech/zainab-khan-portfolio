"use client";

import { useEffect, useRef } from "react";
import { Code2, GraduationCap, Layers, Cpu } from "lucide-react";
import { Platform } from "@/components/scene/art";
import { OrbitTiles } from "@/components/scene/orbit-tiles";
import { Ribbons } from "@/components/ui/ribbons";
import { ZK_PATHS, ZkSolid } from "@/components/zk/zk-glyph";
import { siteConfig } from "@/config/site";
import { introStart } from "@/lib/intro-clock";

const NAME = siteConfig.name.toUpperCase().split("");
const ROLE = siteConfig.role.toUpperCase();

/** A slow, deterministic scatter of tiny glints (no Math.random, so the server and the browser agree). */
const TILES = [
  { key: "ai", node: <Cpu aria-hidden className="text-mocha" /> },
  { key: "code", node: <Code2 aria-hidden className="text-mocha" /> },
  { key: "edu", node: <GraduationCap aria-hidden className="text-mocha" /> },
  { key: "stack", node: <Layers aria-hidden className="text-mocha" /> },
];

/** A transparent digital globe: meridians that swell and shrink look like it is turning. */
function Globe() {
  return (
    <svg className="zk-globe" viewBox="0 0 200 200" aria-hidden>
      <circle cx="100" cy="100" r="96" fill="url(#sc-sphere)" stroke="#fff" strokeOpacity="0.85" strokeWidth="1.6" />
      <g fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="0.9">
        {[-60, -30, 0, 30, 60].map((y) => (
          <ellipse key={y} cx="100" cy={100 + y} rx={Math.sqrt(96 * 96 - y * y)} ry="6" strokeDasharray="1 3.4" />
        ))}
        {[0, 1, 2, 3].map((k) => (
          <ellipse key={k} cx="100" cy="100" rx="96" ry="96" strokeDasharray="1 3.4">
            <animate attributeName="rx" values="96;0;96" dur="16s" begin={`${-k * 4}s`} repeatCount="indefinite" />
          </ellipse>
        ))}
      </g>
    </svg>
  );
}

const GLINTS = Array.from({ length: 20 }, (_, i) => ({ x: (i * 47 + 13) % 100, y: (i * 31 + 7) % 78, s: 1.5 + (i % 3), d: (i % 7) * 0.9 }));

function Orbit({ withSpark }: { withSpark?: boolean }) {
  return (
    <g transform="rotate(-16 400 215)">
      <ellipse cx="400" cy="215" rx="285" ry="105" fill="none" stroke="#fff" strokeOpacity="0.85" strokeWidth="7" className="zm-orbit2" />
      <ellipse className="zm-orbit" cx="400" cy="215" rx="285" ry="105" pathLength="1" fill="none" stroke="url(#zkline)" strokeWidth="2.2" />
      <ellipse className="zm-orbit2" cx="400" cy="215" rx="262" ry="92" fill="none" stroke="#7a6252" strokeOpacity="0.5" strokeWidth="1.3" strokeDasharray="1 7" strokeLinecap="round" />
      <ellipse className="zm-orbit3" cx="400" cy="215" rx="318" ry="132" fill="none" stroke="#a58d7c" strokeOpacity="0.45" strokeWidth="1" transform="rotate(30 400 215)" />
      <circle className="zm-dot" r="6.5" fill="url(#zkdot)">
        <animateMotion dur="9s" repeatCount="indefinite" begin="2.7s" path="M685 215 A285 105 0 1 1 115 215 A285 105 0 1 1 685 215" />
      </circle>
      <circle className="zm-dot" r="3.8" fill="url(#zkdot)">
        <animateMotion dur="13s" repeatCount="indefinite" begin="3s" path="M662 215 A262 92 0 1 0 138 215 A262 92 0 1 0 662 215" />
      </circle>
      {withSpark && (
        <g transform="translate(618 95) rotate(16)">
          <g className="zm-spark">
            <circle r="24" fill="url(#zkhalo)" />
            <path d="M0 -26 L4 -4 L26 0 L4 4 L0 26 L-4 4 L-26 0 L-4 -4 Z" fill="#6b5545" />
          </g>
        </g>
      )}
    </g>
  );
}

/**
 * The opening scene: cream silk, a polished floor, the ZK monogram with real thickness, orbit lines, circuit traces,
 * the name and the role. It is plain markup driven by CSS (it starts on the very first paint; the head script sets
 * html[data-intro="run"]). The only script here makes small particles gather into the ZK letters before they fade in.
 */
export function Intro() {
  const box = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const el = box.current;
    const c = cv.current;
    if (html.dataset.intro !== "run" || !el || !c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const start = introStart();
    const BEGIN = 1500; // ms after the first paint: the particles start to travel
    const END = 2900;
    if (performance.now() - start > END - 400) return;
    const weak = (navigator.hardwareConcurrency || 4) <= 4 || matchMedia("(pointer: coarse)").matches;
    const r = el.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, weak ? 1.25 : 2);
    c.width = Math.round(r.width * dpr);
    c.height = Math.round(r.height * dpr);
    const k = r.width / 800;

    // Rasterise the letters once, then pick evenly spaced points inside them as the targets.
    const off = document.createElement("canvas");
    off.width = Math.round(r.width);
    off.height = Math.round(r.height);
    const o = off.getContext("2d", { willReadFrequently: true });
    if (!o) return;
    o.setTransform(k, 0, 0, k, 0, 0);
    o.translate(-62, -18);
    o.transform(1, 0, Math.tan((-5 * Math.PI) / 180), 1, 0, 0);
    for (const d of ZK_PATHS) o.fill(new Path2D(d));
    const data = o.getImageData(0, 0, off.width, off.height).data;
    const step = Math.max(3, Math.round(r.width / (weak ? 120 : 200)));
    type P = { x0: number; y0: number; x1: number; y1: number; d: number; s: number; tone: string };
    const ps: P[] = [];
    for (let y = 0; y < off.height; y += step) {
      for (let x = 0; x < off.width; x += step) {
        if (data[(y * off.width + x) * 4 + 3] < 128) continue;
        const a = Math.random() * 6.2832;
        const rad = (0.5 + Math.random() * 0.9) * Math.max(innerWidth, innerHeight) * 0.5;
        ps.push({ x0: r.width / 2 + Math.cos(a) * rad, y0: r.height / 2 + Math.sin(a) * rad * 0.6, x1: x, y1: y, d: Math.random() * 700, s: step * (0.36 + Math.random() * 0.3), tone: Math.random() < 0.5 ? "#6b5545" : Math.random() < 0.5 ? "#a58d7c" : "#49382d" });
      }
    }
    let raf = 0;
    const frame = () => {
      raf = 0;
      if (document.hidden || html.dataset.intro !== "run") return;
      const T = performance.now() - start - BEGIN;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, r.width, r.height);
      let live = false;
      for (const p of ps) {
        const q = Math.min(1, Math.max(0, (T - p.d) / 1100));
        if (q <= 0) { live = true; continue; }
        const e = 1 - Math.pow(1 - q, 3);
        const bend = Math.sin(q * Math.PI) * (1 - e) * 36;
        ctx.globalAlpha = Math.min(1, q * 3) * (T > END - BEGIN - 250 ? Math.max(0, (END - BEGIN - T) / 250) : 1);
        ctx.fillStyle = p.tone;
        ctx.beginPath();
        ctx.arc(p.x0 + (p.x1 - p.x0) * e + bend, p.y0 + (p.y1 - p.y0) * e - bend, p.s, 0, 6.2832);
        ctx.fill();
        if (q < 1) live = true;
      }
      ctx.globalAlpha = 1;
      if (T < END - BEGIN && live) raf = requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, r.width, r.height);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const t = window.setTimeout(kick, Math.max(0, BEGIN - (performance.now() - start)));
    document.addEventListener("visibilitychange", kick);
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", kick);
    };
  }, []);

  return (
    <div className="zk-intro" aria-hidden="true">
      <div className="zk-bg" />
      <Ribbons variant="right" className="zk-ribbons" />
      <Ribbons variant="left" className="zk-ribbons" />
      <svg className="zk-waves" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
        <g fill="none" stroke="#8d7765" strokeLinecap="round" strokeWidth="3.2" strokeDasharray="0.1 9" opacity="0.55">
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M-60 ${640 + i * 16} C 220 ${520 + i * 18} 420 ${700 + i * 8} 760 ${640 + i * 10}`}>
              <animate attributeName="d" dur={`${12 + i * 2}s`} repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" values={`M-60 ${640 + i * 16} C 220 ${520 + i * 18} 420 ${700 + i * 8} 760 ${640 + i * 10};M-60 ${620 + i * 16} C 240 ${580 + i * 18} 400 ${660 + i * 8} 760 ${660 + i * 10};M-60 ${640 + i * 16} C 220 ${520 + i * 18} 420 ${700 + i * 8} 760 ${640 + i * 10}`} />
            </path>
          ))}
          {[0, 1, 2].map((i) => (
            <path key={`r${i}`} d={`M1660 ${600 + i * 18} C 1400 ${500 + i * 14} 1240 ${650 + i * 10} 960 ${610 + i * 12}`}>
              <animate attributeName="d" dur={`${13 + i * 2}s`} repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" values={`M1660 ${600 + i * 18} C 1400 ${500 + i * 14} 1240 ${650 + i * 10} 960 ${610 + i * 12};M1660 ${580 + i * 18} C 1420 ${560 + i * 14} 1220 ${620 + i * 10} 960 ${630 + i * 12};M1660 ${600 + i * 18} C 1400 ${500 + i * 14} 1240 ${650 + i * 10} 960 ${610 + i * 12}`} />
            </path>
          ))}
        </g>
      </svg>
      {GLINTS.map((g, i) => (
        <i key={i} className="zk-glint" style={{ left: `${g.x}%`, top: `${g.y}%`, width: g.s, height: g.s, animationDelay: `${g.d}s` }} />
      ))}
      <div className="zk-floor">
        {[8, 22, 38, 52, 66, 80, 92].map((l, i) => (
          <i key={l} style={{ left: `${l}%`, animationDelay: `${i * 0.6}s` }} />
        ))}
      </div>

      <div className="zk-stage">
        <div className="zk-mark" ref={box}>
          <Platform className="zk-plat" />
          <Globe />
          <svg viewBox="0 0 800 440">
            <defs>
              <linearGradient id="zkface" x1="0.05" y1="0" x2="0.95" y2="1">
                <stop offset="0" stopColor="#fffaf5" />
                <stop offset="0.3" stopColor="#d8c6b7" />
                <stop offset="0.55" stopColor="#a58d7c" />
                <stop offset="0.78" stopColor="#e8dbcf" />
                <stop offset="1" stopColor="#8a7261" />
              </linearGradient>
              <linearGradient id="zkline" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#8d7765" stopOpacity="0.1" />
                <stop offset="0.3" stopColor="#6b5545" />
                <stop offset="0.8" stopColor="#8d7765" />
                <stop offset="1" stopColor="#8d7765" stopOpacity="0.15" />
              </linearGradient>
              <radialGradient id="zkdot" cx="0.35" cy="0.3" r="0.8">
                <stop offset="0" stopColor="#ffffff" />
                <stop offset="0.5" stopColor="#d8c6b7" />
                <stop offset="1" stopColor="#6b5545" />
              </radialGradient>
              <radialGradient id="zkhalo" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
                <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
              </radialGradient>
              <clipPath id="zkL"><rect x="0" y="0" width="468" height="500" /></clipPath>
              <clipPath id="zkR"><rect x="456" y="0" width="500" height="500" /></clipPath>
              <clipPath id="zkTop"><rect x="-300" y="-300" width="1400" height="515" /></clipPath>
              <clipPath id="zkBot"><rect x="-300" y="215" width="1400" height="600" /></clipPath>
              <clipPath id="zkclip">
                <g transform="translate(-62,-18)">
                  <g transform="skewX(-5)">
                    {ZK_PATHS.map((d, i) => (
                      <path key={i} d={d} />
                    ))}
                  </g>
                </g>
              </clipPath>
            </defs>

            <circle className="zm-halo" cx="400" cy="215" r="250" fill="url(#zkhalo)" />
            <g clipPath="url(#zkTop)"><Orbit /></g>

            <g className="zm-letters">
              <g transform="translate(-62,-18)">
                <g clipPath="url(#zkL)"><g className="zm-z"><ZkSolid face="url(#zkface)" /></g></g>
                <g clipPath="url(#zkR)"><g className="zm-k"><ZkSolid face="url(#zkface)" /></g></g>
              </g>
            </g>
            <g clipPath="url(#zkclip)">
              <g className="zm-sweep">
                <rect x="150" y="90" width="64" height="300" fill="#fff" opacity="0.8" transform="skewX(-18)" />
              </g>
            </g>
            <path className="zm-star" d="M316 209 L321 222 L334 227 L321 232 L316 245 L311 232 L298 227 L311 222 Z" fill="#fff" />

            <g clipPath="url(#zkBot)"><Orbit withSpark /></g>

            <g className="zm-circuit" fill="none" stroke="url(#zkline)" strokeWidth="1.6" strokeLinejoin="round">
              <path pathLength="1" d="M672 198 H726 L742 182 H796" />
              <path pathLength="1" d="M676 210 H736 L752 226 H800" />
              <path pathLength="1" d="M680 222 H716 L730 242 H786" />
              <path pathLength="1" d="M672 234 H700 L712 258 H760" />
            </g>
            <g className="zm-nodes" fill="#fff" stroke="#6b5545" strokeWidth="1.4">
              <circle cx="796" cy="182" r="3.6" />
              <circle cx="800" cy="226" r="3.6" />
              <circle cx="786" cy="242" r="3" />
              <circle cx="760" cy="258" r="3" />
            </g>
          </svg>
          <canvas ref={cv} className="zk-pc" />
          <OrbitTiles items={TILES.map((t, k) => ({ ...t, lane: (k % 2) as 0 | 1 }))} kx={0.5} ky={0.2} tilt={-12} period={22} className="zk-tiles" />
        </div>

        <h2 className="zk-name">
          {NAME.map((ch, i) => (
            <span key={i} style={{ ["--i" as string]: i }}>
              {ch === " " ? " " : ch}
            </span>
          ))}
        </h2>
        <div className="zk-role-row">
          <i />
          <p className="zk-role">{ROLE}</p>
          <i />
        </div>
      </div>
    </div>
  );
}
