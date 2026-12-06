"use client";

import Image from "next/image";
import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, Clock, Loader } from "lucide-react";
import { AiChip, Platform } from "@/components/scene/art";
import { Reveal } from "@/components/ui/reveal";
import { Ribbons } from "@/components/ui/ribbons";
import { SectionHeading } from "@/components/ui/section-heading";
import { projects, type Project } from "@/data/projects";

const FILTERS = ["All", "Full-Stack", "Website", "E-commerce"] as const;

/**
 * Laptop mock-up. With a real screenshot it shows that. Without one it shows a clearly labelled concept screen
 * (project name only, abstract layout), never an invented interface presented as the finished project.
 */
function Laptop({ p }: { p: Project }) {
  // If the screenshot file is not there yet, fall back to the labelled concept screen instead of a broken image.
  const [missing, setMissing] = useState(false);
  const shot = p.screenshot && !missing ? p.screenshot : null;
  return (
    <div className="lap" aria-hidden={shot ? undefined : true}>
      <div className="lap-lid">
        {shot ? (
          <Image src={shot} alt={`${p.title} screenshot`} fill sizes="22rem" className="object-cover object-top" onError={() => setMissing(true)} />
        ) : (
          <div className="lap-concept">
            <i className="h-1.5 w-1/3 rounded bg-taupe/70" />
            <b className="font-serif text-[0.95rem] leading-tight text-coffee">{p.title.split(" ").slice(0, 2).join(" ")}</b>
            <span className="grid gap-1">
              <i className="h-1.5 w-4/5 rounded bg-sand" />
              <i className="h-1.5 w-3/5 rounded bg-sand" />
            </span>
            <em className="mt-auto text-[0.55rem] not-italic uppercase tracking-[0.18em] text-cocoa">Concept preview · screenshot coming</em>
          </div>
        )}
        <span className="lap-shine" />
      </div>
      <div className="lap-base" />
    </div>
  );
}

const STATUS_ICON = { Completed: CheckCircle2, "In Progress": Loader, "Being finalized": Clock } as const;

export function Projects() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [cur, setCur] = useState(projects.length > 1 ? 1 : 0);
  const shown = useMemo(() => (filter === "All" ? projects : projects.filter((p) => p.kind === filter)), [filter]);
  const n = shown.length;
  const drag = useRef<number | null>(null);


  const go = (d: number) => { if (n > 1) setCur((c) => (c + d + n) % n); };
  const pos = (i: number) => {
    let d = (i - cur + n) % n;
    if (d > n / 2) d -= n;
    return d === 0 ? "0" : d === -1 ? "-1" : d === 1 ? "1" : "far";
  };
  const key = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") go(-1);
    if (e.key === "ArrowRight") go(1);
  };
  const down = (e: PointerEvent) => (drag.current = e.clientX);
  const up = (e: PointerEvent) => {
    if (drag.current == null) return;
    const dx = e.clientX - drag.current;
    drag.current = null;
    if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1);
  };

  return (
    <section id="projects" className="sec relative">
      <div aria-hidden className="sec-bg">
        <div className="sec-orb right-[-10rem] top-10" />
        <Ribbons variant="right" />
        <Ribbons variant="left" />
      </div>
      <div className="wrap mx-auto max-w-[78rem] px-5">
        <SectionHeading eyebrow="Portfolio" title="Featured" accent="Projects" text="Real projects that solve problems with technology and innovation." />
        <Reveal className="mt-4">
          <div className="filters" role="group" aria-label="Filter projects">
            {FILTERS.map((f) => (
              <button key={f} type="button" className="filter-chip" aria-pressed={filter === f} onClick={() => { if (f !== filter) { setFilter(f); setCur(f === "All" && projects.length > 1 ? 1 : 0); } }}>
                {f === "All" ? "All Projects" : f}
              </button>
            ))}
          </div>
        </Reveal>

        <div className="relative mt-4" tabIndex={0} onKeyDown={key} aria-label="Project carousel, use left and right arrow keys" role="region" onPointerDown={down} onPointerUp={up} onPointerCancel={() => (drag.current = null)} style={{ touchAction: "pan-y" }}>
          <div className="carousel3d">
            {shown.map((p, i) => {
              const ps = pos(i);
              const link = p.demo ?? p.github;
              const SI = p.status ? STATUS_ICON[p.status] : null;
              return (
                <article key={p.id} data-pos={ps} className="c3-card" aria-hidden={ps === "far"} onClick={() => ps !== "0" && ps !== "far" && go(ps === "1" ? 1 : -1)}>
                  <div className="proj3 card3d glass-edge float-a" style={{ animationDelay: `${-i * 1.7}s` }}>
                    <div className="flex items-center justify-between">
                      {p.status ? <span className="pill">{SI && <SI className="size-3.5" aria-hidden />} {p.status}</span> : <span />}
                      {link && (
                        <a href={link} target="_blank" rel="noopener noreferrer" aria-label={`Open ${p.title}`} tabIndex={ps === "0" ? 0 : -1} className="grid size-8 place-items-center rounded-full bg-ivory/80 text-coffee shadow">
                          <ArrowUpRight className="size-4" />
                        </a>
                      )}
                    </div>
                    <Laptop p={p} />
                    <h3 className="font-serif text-[1.2rem] font-semibold leading-tight text-ink">{p.title}</h3>
                    {p.description && <p className="text-[0.86rem] leading-snug text-cocoa">{p.description}</p>}
                    {p.stack.length > 0 && (
                      <ul className="flex flex-wrap gap-1.5" aria-label="Technologies">
                        {p.stack.map((s) => (
                          <li key={s} className="rounded-full border border-line bg-ivory/80 px-2.5 py-0.5 text-[0.72rem] text-coffee">{s}</li>
                        ))}
                      </ul>
                    )}
                    <div className="mt-auto flex items-center justify-between pt-1">
                      {link ? (
                        <a href={link} target="_blank" rel="noopener noreferrer" tabIndex={ps === "0" ? 0 : -1} className="btn-dark !px-4 !py-2 text-[0.85rem]">
                          View Project <ArrowRight className="size-3.5" />
                        </a>
                      ) : (
                        <span className="text-[0.8rem] text-cocoa">Links will be added soon</span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="pointer-events-none absolute inset-x-0 -bottom-2 z-[1] mx-auto h-[7rem] max-w-[22rem]" aria-hidden>
            <Platform className="absolute inset-x-0 bottom-0 w-full" />
            <div className="chip-spin absolute inset-x-0 bottom-[30%] mx-auto w-16"><AiChip className="w-full" /></div>
          </div>
          <button type="button" className="round-btn !absolute left-0 top-[44%] z-[5]" aria-label="Previous project" onClick={() => go(-1)} disabled={n < 2}>
            <ArrowLeft className="size-5" />
          </button>
          <button type="button" className="round-btn !absolute right-0 top-[44%] z-[5]" aria-label="Next project" onClick={() => go(1)} disabled={n < 2}>
            <ArrowRight className="size-5" />
          </button>
        </div>
        <div className="mt-3 flex justify-center gap-2.5">
          {shown.map((p, i) => (
            <button key={p.id} type="button" className="page-dot" aria-label={`Show ${p.title}`} aria-current={cur === i} onClick={() => setCur(i)} />
          ))}
        </div>
      </div>
    </section>
  );
}
