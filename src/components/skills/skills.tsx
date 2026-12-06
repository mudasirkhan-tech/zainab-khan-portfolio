"use client";

import { useMemo, useState } from "react";
import { Bot, BrainCircuit, Box, Clapperboard, Code2, Cpu, Film, Globe, Layers, LayoutGrid, Palette, Plug, Smartphone, Sparkles, Terminal, type LucideIcon } from "lucide-react";
import { OrbitTiles, type OrbitItem } from "@/components/scene/orbit-tiles";
import { Platform, Robot } from "@/components/scene/art";
import { BrandIcon, BRAND_COLOR, type BrandIconId } from "@/components/ui/brand-icons";
import { Reveal } from "@/components/ui/reveal";
import { Ribbons } from "@/components/ui/ribbons";
import { SectionHeading } from "@/components/ui/section-heading";
import { projects } from "@/data/projects";
import { skillGroups } from "@/data/skills";

const ICON: Record<string, LucideIcon> = {
  Python: Code2,
  C: Terminal,
  "C++": Cpu,
  "Web Development": Globe,
  "App Development": Smartphone,
  "AI Automation": Bot,
  "AI-powered Solutions": Sparkles,
  "AI Integration": Plug,
  "Machine Learning": BrainCircuit,
  "Video Editing": Film,
  "3D Video Creation": Box,
  "AI-powered Content Creation": Clapperboard,
};
const FILTERS: { id: string; label: string; icon: LucideIcon }[] = [
  { id: "all", label: "All Skills", icon: LayoutGrid },
  { id: "languages", label: "Programming", icon: Code2 },
  { id: "development", label: "Development", icon: Layers },
  { id: "ai", label: "AI & Automation", icon: BrainCircuit },
  { id: "creative", label: "Creative", icon: Palette },
];
const TECH_OF: Record<string, BrandIconId> = { Python: "python", C: "c", "C++": "cplusplus", "Web Development": "react" };
const ORBIT: BrandIconId[] = ["python", "react", "javascript", "cplusplus", "html", "css", "tailwind", "postgresql", "git", "c"];
const SEGMENTS = { Intermediate: 2, Advanced: 3 } as const;

export function Skills() {
  const [filter, setFilter] = useState("all");
  const [hot, setHot] = useState<string | null>(null);
  const all = useMemo(() => skillGroups.flatMap((g) => g.skills.map((s) => ({ ...s, group: g.id }))), []);
  const shown = filter === "all" ? all : all.filter((s) => s.group === filter);
  const half = Math.ceil(shown.length / 2);
  const cols = [shown.slice(0, half), shown.slice(half)];
  const items: OrbitItem[] = useMemo(
    () => ORBIT.map((id, i) => ({ key: id, lane: (i % 2) as 0 | 1, node: <BrandIcon id={id} color={BRAND_COLOR[id]} /> })),
    [],
  );
  const hotTech = hot ? TECH_OF[hot] ?? null : null;

  const card = (s: (typeof all)[number], i: number, side: "l" | "r") => {
    const Icon = ICON[s.name] ?? Code2;
    const seg = s.level ? SEGMENTS[s.level] : 0;
    return (
      <li key={s.name} className={`skill-card card3d glass-edge float-${"abc"[i % 3]}`} style={{ ["--i" as string]: i }} onPointerEnter={() => setHot(s.name)} onPointerLeave={() => setHot(null)} onFocus={() => setHot(s.name)} onBlur={() => setHot(null)} tabIndex={0} data-side={side}>
        <span className="skill-ic">
          <Icon aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-[0.98rem] font-semibold leading-snug text-ink">{s.name}</h3>
          {s.level ? (
            <div className="mt-1.5 flex items-center gap-2.5">
              <div className="bar" role="img" aria-label={`${s.level} level`}>
                {[0, 1, 2].map((k) => (
                  <i key={k} className={k < seg ? "on" : ""} style={{ ["--k" as string]: k }} />
                ))}
              </div>
              <span className="text-[0.7rem] font-medium text-mocha">{s.level}</span>
            </div>
          ) : (
            <p className="mt-0.5 text-[0.78rem] leading-snug text-cocoa">{s.note ?? "Learning and practising"}</p>
          )}
        </div>
      </li>
    );
  };

  return (
    <section id="skills" className="sec relative">
      <div aria-hidden className="sec-bg">
        <div className="sec-orb right-[-12rem] top-20" />
        <Ribbons variant="right" />
      </div>
      <div className="wrap mx-auto max-w-[78rem] px-5">
        <SectionHeading eyebrow="Expertise & Technical Skills" title="My" accent="Skills" text="A blend of AI, development and modern technologies to build intelligent and impactful digital solutions." />

        <Reveal className="mt-4">
          <div className="filters" role="group" aria-label="Filter skills">
            {FILTERS.map((f) => (
              <button key={f.id} type="button" className="filter-chip" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
                <f.icon aria-hidden /> {f.label}
              </button>
            ))}
          </div>
        </Reveal>

        <div className="mt-5 grid items-center gap-3 lg:grid-cols-[1fr_20rem_1fr]">
          <ul key={`l${filter}`} className="relative z-[2] grid gap-2.5">{cols[0].map((s, i) => card(s, i, "l"))}</ul>

          <div className="relative order-first mx-auto h-[18rem] w-full max-w-[20rem] lg:order-none lg:h-[22rem]" aria-hidden>
            <div className="scene-sphere h-[13rem] w-[13rem] -translate-y-[64%]" />
            <div className="scene-ring ring-a h-[16rem] w-[16rem] -translate-y-[64%]" />
            <div className="scene-ring ring-b h-[12rem] w-[12rem] -translate-y-[64%]" />
            <OrbitTiles items={items} kx={0.47} ky={0.2} tilt={-10} period={30} activeKey={hotTech} className="!bottom-[24%] !top-[4%] z-[3]" />
            <div className="absolute inset-x-0 top-[10%] z-[2] mx-auto w-[11rem]">
              <Robot className="float-b w-full" eyes={hot ? "wide" : "happy"} />
            </div>
            <Platform className="absolute inset-x-[-8%] bottom-0 w-[116%]" />
          </div>

          <ul key={`r${filter}`} className="relative z-[2] grid gap-2.5">{cols[1].map((s, i) => card(s, i + 1, "r"))}</ul>
        </div>
      </div>
    </section>
  );
}
