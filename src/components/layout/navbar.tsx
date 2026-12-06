"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Download, Menu, X } from "lucide-react";
import { ZkMono } from "@/components/zk/zk-glyph";
import { navLinks, siteConfig } from "@/config/site";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("#home");
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(scrollY > 24);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    const ids = navLinks.map((l) => l.href.slice(1));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(`#${e.target.id}`);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => {
      removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  const cv = siteConfig.resumePath;
  const cvBtn = cv ? (
    <a href={cv} download className="btn-dark !py-2.5 text-sm">
      Download CV <Download className="size-4" />
    </a>
  ) : null;

  return (
    <header className={`site-header ${solid ? "is-solid" : ""}`}>
      <div className="mx-auto flex h-[4.5rem] max-w-[82rem] items-center justify-between gap-4 px-5 lg:px-8">
        <a href="#home" className="flex items-center gap-3" aria-label={`${siteConfig.name}, home`}>
          <ZkMono id="zkm-nav" className="h-9 w-[4.6rem]" />
          <span aria-hidden className="hidden h-8 w-px bg-cocoa/25 sm:block" />
          <span className="hidden text-lg font-medium text-ink sm:block">{siteConfig.name}</span>
        </a>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-7">
            {navLinks.map((l) => (
              <li key={l.href}>
                <a href={l.href} aria-current={active === l.href ? "true" : undefined} className={`nav-link ${active === l.href ? "is-active" : ""}`}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          {cvBtn && <div className="hidden sm:block">{cvBtn}</div>}
          <Image src={siteConfig.images.avatar} alt="" width={40} height={40} className="hidden size-10 rounded-full border border-cocoa/25 object-cover lg:block" />
          <button type="button" className="grid size-11 place-items-center rounded-full border border-cocoa/25 bg-cream/60 text-ink lg:hidden" aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((v) => !v)}>
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav aria-label="Mobile" className="mx-3 mb-3 rounded-3xl border border-cocoa/15 bg-ivory/95 p-3 shadow-[0_20px_50px_rgb(42_29_23/0.25)] backdrop-blur-md lg:hidden">
          <ul className="grid gap-1">
            {navLinks.map((l) => (
              <li key={l.href}>
                <a href={l.href} onClick={() => setOpen(false)} className={`block rounded-2xl px-4 py-3 text-base ${active === l.href ? "bg-coffee text-ivory" : "text-ink"}`}>
                  {l.label}
                </a>
              </li>
            ))}
            {cvBtn && <li className="px-1 pt-2 sm:hidden">{cvBtn}</li>}
          </ul>
        </nav>
      )}
    </header>
  );
}
