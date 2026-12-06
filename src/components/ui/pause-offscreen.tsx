"use client";

import { useEffect } from "react";

/**
 * Sections below the hero run many looping animations. Only the sections on (or just near) the screen
 * are allowed to animate; the others are paused (CSS animations and the SVG ribbon morphs), which frees
 * the GPU and keeps scrolling smooth. Nothing changes visually: a section resumes before it scrolls into view.
 */
export function PauseOffscreen() {
  useEffect(() => {
    const secs = Array.from(document.querySelectorAll<HTMLElement>("section.sec"));
    if (!secs.length || !("IntersectionObserver" in window)) return;
    const set = (el: HTMLElement, live: boolean) => {
      if (live) el.setAttribute("data-live", "1");
      else el.removeAttribute("data-live");
      el.querySelectorAll("svg").forEach((s) => {
        try {
          if (live) s.unpauseAnimations();
          else s.pauseAnimations();
        } catch {
          /* old browsers: CSS pausing still applies */
        }
      });
    };
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => set(e.target as HTMLElement, e.isIntersecting)),
      { rootMargin: "300px 0px 300px 0px" },
    );
    secs.forEach((s) => {
      set(s, false);
      io.observe(s);
    });
    return () => io.disconnect();
  }, []);
  return null;
}
