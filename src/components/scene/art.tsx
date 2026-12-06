import type { CSSProperties } from "react";

/** Shared gradients for every 3D-looking illustration (defined once per page, referenced by id). */
export function SceneDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden>
      <defs>
        <linearGradient id="sc-satin" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8f7968" />
          <stop offset="0.2" stopColor="#d9c8ba" />
          <stop offset="0.42" stopColor="#fffaf5" />
          <stop offset="0.65" stopColor="#c4af9f" />
          <stop offset="0.85" stopColor="#e4d3c4" />
          <stop offset="1" stopColor="#7d6857" />
        </linearGradient>
        <linearGradient id="sc-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffaf5" />
          <stop offset="1" stopColor="#cdbaab" />
        </linearGradient>
        <linearGradient id="sc-dark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8d7767" />
          <stop offset="0.55" stopColor="#5d4a3e" />
          <stop offset="1" stopColor="#382820" />
        </linearGradient>
        <linearGradient id="sc-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fffdf9" />
          <stop offset="0.6" stopColor="#efe3d8" />
          <stop offset="1" stopColor="#bba797" />
        </linearGradient>
        <radialGradient id="sc-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sc-ball" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.5" stopColor="#dac9bb" />
          <stop offset="1" stopColor="#6b5545" />
        </radialGradient>
        <radialGradient id="sc-sphere" cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="0.7" stopColor="#e8dbcf" stopOpacity="0.14" />
          <stop offset="1" stopColor="#a58d7c" stopOpacity="0.3" />
        </radialGradient>
      </defs>
    </svg>
  );
}

/** Multi-layer circular platform with lit ivory rims and a slowly circulating light. */
export function Platform({ className = "", layers = 3 }: { className?: string; layers?: 2 | 3 }) {
  const L = layers === 3 ? [{ rx: 290, y: 118, h: 26 }, { rx: 226, y: 90, h: 26 }, { rx: 160, y: 62, h: 24 }] : [{ rx: 260, y: 96, h: 28 }, { rx: 190, y: 66, h: 26 }];
  return (
    <svg className={className} viewBox="0 0 600 190" aria-hidden>
      <ellipse cx="300" cy="150" rx="298" ry="30" fill="#49382d" opacity="0.16" />
      <ellipse cx="300" cy="140" rx="290" ry="40" fill="url(#sc-glow)" opacity="0.7" />
      {L.map((l, i) => (
        <g key={i}>
          <path d={`M${300 - l.rx} ${l.y} a${l.rx} ${l.rx * 0.17} 0 0 0 ${l.rx * 2} 0 v${l.h} a${l.rx} ${l.rx * 0.17} 0 0 1 -${l.rx * 2} 0z`} fill="url(#sc-satin)" />
          <ellipse cx="300" cy={l.y} rx={l.rx} ry={l.rx * 0.17} fill="url(#sc-top)" />
          <ellipse cx="300" cy={l.y} rx={l.rx} ry={l.rx * 0.17} fill="none" stroke="#fff" strokeWidth="2.2" strokeOpacity="0.95" />
          <ellipse cx="300" cy={l.y} rx={l.rx - 10} ry={(l.rx - 10) * 0.17} fill="none" stroke="#fff" strokeWidth="3" strokeOpacity="0.9" pathLength={1} strokeDasharray="0.12 0.88" className="plat-run" style={{ animationDelay: `${-i * 1.3}s` } as CSSProperties} />
        </g>
      ))}
    </svg>
  );
}

/** A 3D-looking microchip: bevelled body, metal pins on four sides, dark taupe plate, lit AI lettering. */
export function AiChip({ className = "", label = "AI" }: { className?: string; label?: string }) {
  const pins = [0, 1, 2, 3, 4, 5];
  return (
    <svg className={className} viewBox="0 0 300 300" aria-hidden>
      <ellipse cx="150" cy="150" rx="140" ry="140" fill="url(#sc-glow)" opacity="0.55" className="chip-halo" />
      <g>
        {pins.map((k) => (
          <g key={k}>
            <rect x={70 + k * 27} y="34" width="14" height="30" rx="3" fill="url(#sc-satin)" stroke="#fff" strokeOpacity="0.7" />
            <rect x={70 + k * 27} y="236" width="14" height="30" rx="3" fill="url(#sc-satin)" stroke="#fff" strokeOpacity="0.7" />
            <rect x="34" y={70 + k * 27} width="30" height="14" rx="3" fill="url(#sc-satin)" stroke="#fff" strokeOpacity="0.7" />
            <rect x="236" y={70 + k * 27} width="30" height="14" rx="3" fill="url(#sc-satin)" stroke="#fff" strokeOpacity="0.7" />
          </g>
        ))}
      </g>
      <rect x="52" y="60" width="196" height="196" rx="30" fill="#8f7968" />
      <rect x="52" y="52" width="196" height="196" rx="30" fill="url(#sc-satin)" stroke="#fff" strokeWidth="3" />
      <rect x="66" y="66" width="168" height="168" rx="22" fill="url(#sc-top)" opacity="0.9" />
      <rect x="82" y="82" width="136" height="136" rx="16" fill="url(#sc-dark)" stroke="#fffaf5" strokeOpacity="0.8" strokeWidth="2" />
      <path d="M90 92 H190" stroke="#fff" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />
      <text x="150" y="172" textAnchor="middle" fontFamily="Outfit, sans-serif" fontWeight="800" fontStyle="italic" fontSize="80" fill="#fffaf5" className="chip-text">
        {label}
      </text>
    </svg>
  );
}

/** Ivory ceramic robot with a dark glossy face, glowing eyes, headphones, small arms and a lit AI emblem. */
export function Robot({ className = "", eyes = "happy" }: { className?: string; eyes?: "happy" | "wide" }) {
  return (
    <svg className={className} viewBox="0 0 300 320" aria-hidden>
      <ellipse cx="150" cy="296" rx="76" ry="10" fill="#49382d" opacity="0.2" className="rb-shadow" />
      {/* body */}
      <g className="rb-body">
        <path d="M92 186 Q150 160 208 186 Q222 250 198 270 Q150 290 102 270 Q78 250 92 186Z" fill="url(#sc-body)" stroke="#fff" strokeWidth="2" />
        <rect x="124" y="202" width="52" height="46" rx="14" fill="url(#sc-dark)" stroke="#fffaf5" strokeOpacity="0.8" />
        <text x="150" y="234" textAnchor="middle" fontFamily="Outfit, sans-serif" fontWeight="800" fontSize="26" fill="#fffaf5" className="chip-text">AI</text>
        <g className="rb-arm-l">
          <ellipse cx="84" cy="214" rx="17" ry="12" transform="rotate(32 84 214)" fill="url(#sc-body)" stroke="#fff" strokeWidth="1.5" />
          <circle cx="94" cy="204" r="9" fill="url(#sc-satin)" />
        </g>
        <g className="rb-arm-r">
          <ellipse cx="216" cy="214" rx="17" ry="12" transform="rotate(-32 216 214)" fill="url(#sc-body)" stroke="#fff" strokeWidth="1.5" />
          <circle cx="206" cy="204" r="9" fill="url(#sc-satin)" />
        </g>
      </g>
      <rect x="138" y="170" width="24" height="18" rx="6" fill="url(#sc-satin)" />
      {/* head */}
      <g className="rb-head">
        <line x1="150" y1="40" x2="150" y2="26" stroke="#a58d7c" strokeWidth="3" />
        <circle cx="150" cy="22" r="6" fill="url(#sc-ball)" className="rb-ant" />
        <rect x="64" y="86" width="22" height="46" rx="10" fill="url(#sc-satin)" stroke="#fff" strokeOpacity="0.8" />
        <rect x="214" y="86" width="22" height="46" rx="10" fill="url(#sc-satin)" stroke="#fff" strokeOpacity="0.8" />
        <rect x="76" y="42" width="148" height="132" rx="56" fill="url(#sc-body)" stroke="#fff" strokeWidth="2.5" />
        <rect x="92" y="70" width="116" height="82" rx="34" fill="url(#sc-dark)" stroke="#fffaf5" strokeOpacity="0.7" strokeWidth="2" />
        <path d="M104 82 Q150 70 196 82" stroke="#fff" strokeOpacity="0.3" strokeWidth="4" fill="none" strokeLinecap="round" />
        <g className="rb-eyes" fill="none" stroke="#ffe9d4" strokeWidth="7" strokeLinecap="round">
          {eyes === "happy" ? (
            <>
              <path d="M118 118 Q130 102 142 118" />
              <path d="M158 118 Q170 102 182 118" />
            </>
          ) : (
            <>
              <circle cx="130" cy="112" r="6" fill="#ffe9d4" />
              <circle cx="170" cy="112" r="6" fill="#ffe9d4" />
            </>
          )}
        </g>
        <path d="M140 134 Q150 142 160 134" stroke="#ffe9d4" strokeWidth="3.5" fill="none" strokeLinecap="round" opacity="0.8" />
      </g>
    </svg>
  );
}

/** Ribbon-style leaf wreath used beside the big section titles. */
export function Laurel({ flip = false }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 40 70" className={`h-9 w-5 text-taupe ${flip ? "-scale-x-100" : ""}`} aria-hidden fill="currentColor">
      <path d="M30 66 C14 56 6 38 10 6 C14 22 26 28 30 44 C26 34 22 30 12 28 C14 40 24 48 30 66Z" opacity="0.9" />
      <path d="M32 40 C24 36 20 28 22 14 C28 22 32 28 32 40Z" opacity="0.6" />
    </svg>
  );
}
