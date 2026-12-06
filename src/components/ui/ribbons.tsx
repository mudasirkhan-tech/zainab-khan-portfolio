import { useId } from "react";

const TIMING = { calcMode: "spline", keyTimes: "0;0.5;1", keySplines: "0.45 0 0.55 1;0.45 0 0.55 1", repeatCount: "indefinite" } as const;

type R = { a: string; b: string; fill: number; dur: number; line?: boolean };

/** Silk ribbons: translucent satin bands with a bright edge that slowly breathe (the path itself morphs). */
const SETS: Record<string, R[]> = {
  hero: [
    { a: "M-120 770 C 220 650 520 870 880 780 C 1180 710 1400 790 1760 710 L1760 1000 L-120 1000 Z", b: "M-120 735 C 240 700 500 810 880 810 C 1160 810 1420 725 1760 765 L1760 1000 L-120 1000 Z", fill: 0.85, dur: 16 },
    { a: "M980 -60 C 1260 40 1330 290 1760 310 L1760 -60 Z", b: "M980 -60 C 1240 90 1380 250 1760 350 L1760 -60 Z", fill: 0.7, dur: 19 },
    { a: "M-100 240 C 130 300 160 600 -100 760 L-100 240 Z", b: "M-100 220 C 160 330 120 560 -100 740 L-100 220 Z", fill: 0.55, dur: 21 },
  ],
  right: [
    { a: "M1760 80 C 1400 130 1280 420 900 470 L1760 560 Z", b: "M1760 60 C 1420 170 1250 400 930 500 L1760 580 Z", fill: 0.7, dur: 17 },
    { a: "M1760 620 C 1480 640 1300 800 1000 900 L1760 900 Z", b: "M1760 590 C 1500 680 1260 790 1040 900 L1760 900 Z", fill: 0.8, dur: 20 },
  ],
  left: [
    { a: "M-160 120 C 200 160 360 420 700 440 L-160 640 Z", b: "M-160 100 C 220 200 340 400 720 470 L-160 660 Z", fill: 0.7, dur: 18 },
    { a: "M-160 700 C 160 700 380 840 700 900 L-160 900 Z", b: "M-160 680 C 180 740 360 830 740 900 L-160 900 Z", fill: 0.8, dur: 22 },
  ],
  band: [
    { a: "M-160 520 C 300 380 700 700 1100 540 C 1380 430 1560 470 1760 520 L1760 900 L-160 900 Z", b: "M-160 560 C 300 460 700 640 1100 590 C 1380 550 1560 440 1760 480 L1760 900 L-160 900 Z", fill: 0.6, dur: 20 },
  ],
};

export function Ribbons({ variant = "hero", className = "" }: { variant?: keyof typeof SETS; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg className={`ribbons ${className}`} viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="0.55" stopColor="#e8dbcf" stopOpacity="0.55" />
          <stop offset="1" stopColor="#a58d7c" stopOpacity="0.32" />
        </linearGradient>
        <linearGradient id={`${id}l`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#d8c6b7" stopOpacity="0" />
        </linearGradient>
      </defs>
      {SETS[variant].map((r, i) => {
        const line = (d: string) => d.replace(/ L[^C]*Z$/, "").replace(/ Z$/, "");
        return (
          <g key={i} opacity={r.fill}>
            <path d={r.a} fill={`url(#${id}f)`}>
              <animate attributeName="d" dur={`${r.dur}s`} values={`${r.a};${r.b};${r.a}`} {...TIMING} />
            </path>
            <path d={line(r.a)} fill="none" stroke={`url(#${id}l)`} strokeWidth="2.2">
              <animate attributeName="d" dur={`${r.dur}s`} values={`${line(r.a)};${line(r.b)};${line(r.a)}`} {...TIMING} />
            </path>
          </g>
        );
      })}
    </svg>
  );
}
