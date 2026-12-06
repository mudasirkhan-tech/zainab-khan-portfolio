/** The ZK letters as vector shapes (no font needed): large and 3D in the intro, small in the navbar and footer. */
export const ZK_PATHS = [
  "M252 152 L432 152 L440 170 L298 298 L438 298 L438 322 L244 322 L238 304 L384 176 L252 176 Z",
  "M244 322 L238 304 L226 304 L226 322 Z",
  "M468 140 H514 V330 H468 Z",
  "M514 240 L620 150 H666 L550 262 Z",
  "M540 252 L676 330 H624 L514 274 Z",
];

export function ZkGlyph({ fill }: { fill: string }) {
  return (
    <g fill={fill} transform="skewX(-5)">
      {ZK_PATHS.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </g>
  );
}

const DEPTH = ["#9a8473", "#8d7766", "#806b5a", "#745f4f", "#695545", "#5e4b3d", "#544234", "#4a392d", "#3f3025"];

/** Satin taupe letters with real thickness: stacked, darker copies behind a bright bevelled face. */
export function ZkSolid({ face }: { face: string }) {
  return (
    <g>
      {DEPTH.map((c, i) => (
        <g key={i} transform={`translate(${((DEPTH.length - i) * 0.85).toFixed(2)} ${((DEPTH.length - i) * 1.05).toFixed(2)})`}>
          <ZkGlyph fill={c} />
        </g>
      ))}
      <ZkGlyph fill={face} />
      <g fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="1.3" strokeLinejoin="round">
        <ZkGlyph fill="none" />
      </g>
    </g>
  );
}

/** Small, still monogram for the navbar and footer. */
export function ZkMono({ className, id = "zkm" }: { className?: string; id?: string }) {
  return (
    <svg viewBox="196 128 520 220" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8a7261" />
          <stop offset="0.5" stopColor="#49382d" />
          <stop offset="1" stopColor="#7c6350" />
        </linearGradient>
      </defs>
      <ZkGlyph fill={`url(#${id})`} />
    </svg>
  );
}
