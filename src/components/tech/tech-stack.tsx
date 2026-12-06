"use client";

import { useMemo, useState } from "react";
import { AiChip, Platform } from "@/components/scene/art";
import { OrbitTiles, type OrbitItem } from "@/components/scene/orbit-tiles";
import { BrandIcon, BRAND_COLOR } from "@/components/ui/brand-icons";
import { Reveal } from "@/components/ui/reveal";
import { Ribbons } from "@/components/ui/ribbons";
import { SectionHeading } from "@/components/ui/section-heading";
import { tech } from "@/data/tech";

export function TechStack() {
  const [sel, setSel] = useState<string | null>(null);
  const items: OrbitItem[] = useMemo(
    () =>
      tech.map((t, i) => ({
        key: t.name,
        lane: (i % 2) as 0 | 1,
        node: (
          <button type="button" aria-label={t.name} aria-pressed={sel === t.name} onClick={() => setSel((v) => (v === t.name ? null : t.name))} className="grid size-full place-items-center rounded-[inherit]">
            {t.icon ? <BrandIcon id={t.icon} color={BRAND_COLOR[t.icon]} /> : <span className="text-sm font-bold text-mocha">{t.mark}</span>}
          </button>
        ),
      })),
    [sel],
  );
  const chosen = tech.find((t) => t.name === sel);

  return (
    <section id="tech-stack" className="sec relative">
      <div aria-hidden className="sec-bg">
        <div className="sec-orb right-[-12rem] top-10" />
        <Ribbons variant="band" />
      </div>
      <div className="wrap mx-auto max-w-[78rem] px-5">
        <SectionHeading eyebrow="Tech Stack" title="My Tech" accent="Stack" text="Technologies and tools I work with to build intelligent solutions." />
        <Reveal className="mt-3">
          <div className="relative mx-auto h-[20rem] w-full max-w-[48rem] sm:h-[22rem]">
            <div className="scene-sphere h-[11.5rem] w-[11.5rem] -translate-y-[66%]" aria-hidden />
            <div className="scene-ring ring-a h-[18rem] w-[18rem] max-w-[90%] -translate-y-[66%]" aria-hidden />
            <div className="scene-ring ring-b h-[13rem] w-[13rem] -translate-y-[66%]" aria-hidden />
            <OrbitTiles items={items} kx={0.43} ky={0.17} tilt={-6} period={34} activeKey={sel} className="!bottom-[18%] !top-[2%] z-[3]" />
            <div className="absolute inset-x-0 top-[16%] z-[2] mx-auto w-[9rem] sm:w-[10.5rem]" aria-hidden>
              <div className="chip-spin"><AiChip className="w-full" /></div>
            </div>
            <Platform className="absolute inset-x-[18%] bottom-[3%] z-[1] w-[64%]" />
            <p aria-live="polite" className="absolute inset-x-0 bottom-0 z-[4] text-center text-sm font-medium text-coffee">
              {chosen ? `${chosen.name} · ${chosen.kind}` : "Tap a technology to pause the orbit"}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
