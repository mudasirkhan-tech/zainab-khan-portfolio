"use client";

import { useEffect, useRef, useState } from "react";
import { BrainCircuit, Briefcase, Code2, GraduationCap, Rocket, Sparkles, Terminal, type LucideIcon } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { Ribbons } from "@/components/ui/ribbons";
import { SectionHeading } from "@/components/ui/section-heading";
import { journey } from "@/data/journey";

const ICONS: LucideIcon[] = [Terminal, GraduationCap, Code2, BrainCircuit, Briefcase, Sparkles, Rocket];
const W = 1200;
const H = 480;
const N = journey.length;
/** Nodes sit alternately on crests (card above) and troughs (card below), so cards never cover the path. */
const NODES = Array.from({ length: N }, (_, i) => ({ x: 110 + (i * (W - 220)) / (N - 1), y: i % 2 === 0 ? 190 : 320 }));
const PATH = (() => {
  const all = [{ x: 30, y: 255 }, ...NODES, { x: W - 30, y: 255 }];
  let d = `M${all[0].x} ${all[0].y}`;
  for (let i = 1; i < all.length; i++) {
    const a = all[i - 1];
    const b = all[i];
    const m = (b.x - a.x) / 2;
    d += ` C${a.x + m} ${a.y} ${b.x - m} ${b.y} ${b.x} ${b.y}`;
  }
  return d;
})();

/** Desktop: a flowing curved energy path. A light travels along it, lights each numbered node and then its card. */
function Curve() {
  const root = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const glow = useRef<SVGGElement>(null);
  const draw = useRef<SVGPathElement>(null);
  const [pts, setPts] = useState<{ x: number; y: number }[]>([]);
  const [lit, setLit] = useState(0);
  const pts2 = useRef<{ x: number; y: number }[]>([]);

  useEffect(() => {
    const p = path.current;
    if (!p) return;
    const len = p.getTotalLength();
    pts2.current = NODES;
    setPts(NODES);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = root.current;
    if (!el) return;
    let raf = 0;
    let started = false;
    const run = () => {
      if (started) return;
      started = true;
      if (still) {
        draw.current?.setAttribute("stroke-dashoffset", "0");
        setLit(N);
        return;
      }
      const t0 = performance.now();
      const DUR = 7000;
      const tick = (now: number) => {
        const k = Math.min(1, (now - t0) / DUR);
        const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        const at = len * e * 1;
        draw.current?.setAttribute("stroke-dashoffset", String(1 - e));
        const q = p.getPointAtLength(at);
        const q0 = q;
        glow.current?.setAttribute("transform", `translate(${q.x} ${q.y})`);
        const count = pts2.current.filter((q) => q.x <= q0.x + 4).length;
        setLit((c) => (c === count ? c : count));
        if (k < 1) raf = requestAnimationFrame(tick);
        else glow.current?.setAttribute("opacity", "0");
      };
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => e.isIntersecting && run(), { threshold: 0.3 });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={root} className="jr-curve hidden lg:block" style={{ aspectRatio: `${W} / ${H}` }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
        <defs>
          <radialGradient id="jr-orb" cx="0.35" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.55" stopColor="#efe3d8" />
            <stop offset="1" stopColor="#9a8473" />
          </radialGradient>
        </defs>
        <path ref={path} d={PATH} className="jr-flow" stroke="#a58d7c" strokeOpacity="0.28" strokeWidth="14" />
        <path d={PATH} className="jr-flow" stroke="#fff" strokeOpacity="0.55" strokeWidth="3" strokeDasharray="3 9" />
        <path ref={draw} d={PATH} pathLength={1} strokeDasharray="1" strokeDashoffset="1" className="jr-flow" stroke="#fffaf5" strokeWidth="5" style={{ filter: "drop-shadow(0 0 8px #fff) drop-shadow(0 4px 6px rgb(121 99 82 / 0.4))" }} />
        <path d={PATH} className="jr-flow" stroke="#796352" strokeOpacity="0.35" strokeWidth="1.5" transform="translate(0 7)" />
        {[0, 1, 2].map((k) => (
          <circle key={k} r="3" fill="#fff" opacity="0.9" style={{ filter: "drop-shadow(0 0 5px #fff)" }}>
            <animateMotion dur="9s" begin={`${-k * 3}s`} repeatCount="indefinite" path={PATH} />
          </circle>
        ))}
        <g ref={glow} transform="translate(30 255)">
          <circle r="22" fill="#fff" opacity="0.55" />
          <circle r="10" fill="url(#jr-orb)" stroke="#fff" />
        </g>
        {pts.map((q, i) => (
          <g key={i} className={`jr-node ${lit > i ? "on" : ""}`} transform={`translate(${q.x} ${q.y})`}>
            {lit > i && <circle r="16" fill="none" stroke="#fff" strokeWidth="2"><animate attributeName="r" values="16;34" dur="3.4s" repeatCount="indefinite" /><animate attributeName="opacity" values="0.9;0" dur="3.4s" repeatCount="indefinite" /></circle>}
            <circle r="17" fill="url(#sc-dark)" stroke="#fff" strokeWidth="2.5" />
            <text textAnchor="middle" y="5" fontSize="13" fontWeight="600" fill="#fffaf5" fontFamily="Outfit, sans-serif">{String(i + 1).padStart(2, "0")}</text>
          </g>
        ))}
      </svg>
      {pts.map((q, i) => {
        const Icon = ICONS[i % ICONS.length];
        const up = i % 2 === 0;
        return (
          <div key={i} className={`jr-mcard card3d ${lit > i ? "on" : ""}`} style={{ left: `${(q.x / W) * 100}%`, top: `${(q.y / H) * 100}%`, ["--fd" as string]: `${-i * 0.9}s`, translate: `-50% ${up ? "calc(-100% - 30px)" : "30px"}`, position: "absolute", width: "min(12.8rem, 15.5%)", minWidth: "11.6rem" }}>
            <div className="flex items-start gap-2.5 p-3">
              <span className="skill-ic !size-9 !rounded-lg"><Icon aria-hidden className="!size-4" /></span>
              <div>
                <h3 className="text-[0.92rem] font-semibold leading-tight text-ink">{journey[i].title}</h3>
                <p className="mt-1 text-[0.76rem] leading-snug text-cocoa">{journey[i].text}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Phone and tablet: the same flowing style as a compact vertical timeline. */
function Vertical() {
  return (
    <ol className="relative mx-auto grid max-w-xl gap-4 lg:hidden">
      <span aria-hidden className="absolute bottom-4 left-[1.05rem] top-4 w-[3px] rounded bg-linear-to-b from-white via-taupe/60 to-white shadow-[0_0_10px_#fff]" />
      {journey.map((j, i) => {
        const Icon = ICONS[i % ICONS.length];
        return (
          <li key={j.title} className="relative pl-12">
            <span className="absolute left-0 top-3 grid size-[2.2rem] place-items-center rounded-full border-2 border-white bg-linear-to-br from-taupe to-coffee text-[0.7rem] font-semibold text-ivory shadow-lg">{String(i + 1).padStart(2, "0")}</span>
            <Reveal className="card3d p-3.5">
              <div className="flex items-start gap-3">
                <span className="skill-ic !size-9 !rounded-lg"><Icon aria-hidden className="!size-4" /></span>
                <div>
                  <h3 className="text-[0.98rem] font-semibold leading-tight text-ink">{j.title}</h3>
                  <p className="mt-1 text-[0.84rem] leading-snug text-cocoa">{j.text}</p>
                </div>
              </div>
            </Reveal>
          </li>
        );
      })}
    </ol>
  );
}

export function Journey() {
  return (
    <section id="journey" className="sec relative">
      <div aria-hidden className="sec-bg">
        <div className="sec-orb left-[-12rem] top-20" />
        <Ribbons variant="band" />
      </div>
      <div className="wrap mx-auto max-w-[68rem] px-5">
        <SectionHeading eyebrow="Journey" title="My Professional" accent="Journey" text="Where I started and where I am heading." />
        <div className="mt-5">
          <Curve />
          <Vertical />
        </div>
      </div>
    </section>
  );
}
