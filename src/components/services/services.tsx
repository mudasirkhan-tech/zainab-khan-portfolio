import { ArrowRight } from "lucide-react";
import { AiChip, Platform } from "@/components/scene/art";
import { Reveal } from "@/components/ui/reveal";
import { Ribbons } from "@/components/ui/ribbons";
import { SectionHeading } from "@/components/ui/section-heading";
import { Tilt } from "@/components/ui/tilt";
import { services, type Service } from "@/data/services";

const Mini = ({ children }: { children: React.ReactNode }) => (
  <svg viewBox="0 0 120 100" role="img" aria-hidden>
    <ellipse cx="60" cy="90" rx="46" ry="8" fill="#49382d" opacity="0.18" />
    <path d="M16 82 a44 9 0 0 0 88 0 v5 a44 9 0 0 1 -88 0z" fill="url(#sc-satin)" />
    <ellipse cx="60" cy="82" rx="44" ry="9" fill="url(#sc-top)" stroke="#fff" strokeWidth="1.4" />
    {children}
  </svg>
);

/** Each service has its own animated, bevelled mini-illustration standing on a pedestal. */
const ART: Record<Service["icon"], () => React.ReactElement> = {
  bot: () => (
    <Mini>
      <g className="float-a">
        <path d="M60 30 l26 12 -26 12 -26 -12z" fill="#8f7968" />
        <rect x="34" y="26" width="52" height="42" rx="9" fill="url(#sc-satin)" stroke="#fff" strokeWidth="1.5" />
        <rect x="42" y="34" width="36" height="26" rx="6" fill="url(#sc-dark)" />
        <text x="60" y="53" textAnchor="middle" fontSize="15" fontWeight="800" fontStyle="italic" fill="#fffaf5" fontFamily="Outfit, sans-serif" className="chip-text">AI</text>
        {[0, 1, 2, 3].map((k) => (
          <g key={k} fill="#c4af9f"><rect x={39 + k * 11} y="20" width="5" height="8" rx="1.5" /><rect x={39 + k * 11} y="66" width="5" height="8" rx="1.5" /></g>
        ))}
      </g>
    </Mini>
  ),
  globe: () => (
    <Mini>
      <g className="float-b">
        <rect x="22" y="22" width="76" height="52" rx="7" fill="url(#sc-dark)" stroke="#fff" strokeWidth="1.5" />
        <rect x="22" y="22" width="76" height="10" rx="7" fill="url(#sc-satin)" />
        {[0, 1, 2].map((k) => <circle key={k} cx={30 + k * 7} cy="27" r="1.8" fill="#8f7968" />)}
        <path d="M42 44 l-9 8 9 8 M64 44 l9 8 -9 8 M58 42 l-6 20" stroke="#ffe9d4" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" className="chip-text" />
        <g className="ic-pointer"><path d="M84 52 v16 l5 -4 4 8 4 -2 -4 -8 7 -1z" fill="#fffaf5" stroke="#5d4a3e" strokeWidth="1" /></g>
      </g>
    </Mini>
  ),
  smartphone: () => (
    <Mini>
      <g className="float-c">
        <g className="ic-phone">
          <rect x="38" y="14" width="40" height="64" rx="8" fill="url(#sc-dark)" stroke="#fff" strokeWidth="1.5" />
          {[0, 1, 2, 3].map((k) => <rect key={k} x={45 + (k % 2) * 15} y={24 + Math.floor(k / 2) * 15} width="11" height="11" rx="3" fill="url(#sc-satin)" />)}
        </g>
        <g className="ic-spin" transform="translate(86 60)"><circle r="10" fill="url(#sc-satin)" stroke="#8f7968" strokeWidth="3" strokeDasharray="4 3" /><circle r="4" fill="#8f7968" /></g>
      </g>
    </Mini>
  ),
  plug: () => (
    <Mini>
      <g className="float-a">
        <g className="ic-spin" transform="translate(60 28)"><circle r="14" fill="url(#sc-satin)" stroke="#8f7968" strokeWidth="5" strokeDasharray="6 4.6" /><circle r="6" fill="#f3eae2" stroke="#8f7968" strokeWidth="2" /></g>
        {[0, 1, 2].map((k) => <path key={k} d={`M30 ${74 - k * 9} l30 -9 30 9 -30 9z`} fill={k === 2 ? "url(#sc-top)" : "url(#sc-satin)"} stroke="#fff" strokeOpacity="0.8" />)}
      </g>
    </Mini>
  ),
  sparkles: () => (
    <Mini>
      <g className="float-b">
        {[0, 1, 2, 3].map((k) => <rect key={k} x={30 + k * 16} y={74 - (k + 1) * 13} width="11" height={(k + 1) * 13} rx="2" fill="url(#sc-satin)" stroke="#fff" strokeOpacity="0.8" className="ic-bar" style={{ ["--k" as string]: k }} />)}
        <path pathLength="1" d="M26 56 Q56 50 74 34 L92 18" fill="none" stroke="#8f7968" strokeWidth="3.5" strokeLinecap="round" className="ic-draw" />
        <path d="M82 16 h12 v12" fill="none" stroke="#8f7968" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </Mini>
  ),
  clapperboard: () => (
    <Mini>
      <g className="float-c">
        <path d="M30 22 h60 l4 40 h-68z" fill="url(#sc-dark)" stroke="#fff" strokeWidth="1.5" />
        <path d="M24 62 h72 l6 12 h-84z" fill="url(#sc-satin)" stroke="#fff" strokeWidth="1.2" />
        <g fill="none" stroke="#ffe9d4" strokeWidth="2" strokeLinecap="round" className="chip-text">
          <path d="M60 30 q-14 0 -14 12 q0 8 8 10 q2 6 10 6 q10 0 12 -8 q8 -4 4 -12 q-4 -8 -20 -8z" />
          <path d="M60 32 v22 M52 40 h8 M60 46 h8" />
        </g>
      </g>
    </Mini>
  ),
};

function Card({ s, side, i }: { s: Service; side: "l" | "r"; i: number }) {
  const Art = ART[s.icon];
  return (
    <Reveal className={side === "l" ? "from-left" : "from-right"} delay={i * 0.08}>
      <Tilt max={4} className={`service-card card3d glass-edge float-${"abc"[i % 3]}`}>
        <div className="service-art">
          <Art />
        </div>
        <div className="service-body">
          <h3 className="font-serif text-[1rem] font-semibold leading-tight text-ink">{s.title}</h3>
          <p className="text-[0.8rem] leading-snug text-cocoa">{s.text}</p>
        </div>
        <span className="service-arrow" aria-hidden>
          <ArrowRight className="size-4" />
        </span>
      </Tilt>
    </Reveal>
  );
}

export function Services() {
  const left = [services[0], services[3], services[4]];
  const right = [services[1], services[2], services[5]];
  return (
    <section id="services" className="sec relative">
      <div aria-hidden className="sec-bg">
        <div className="sec-orb left-[-10rem] top-24" />
        <Ribbons variant="band" />
      </div>
      <div className="wrap mx-auto max-w-[78rem] px-5">
        <SectionHeading eyebrow="Services" title="My" accent="Services" text="AI-Powered Solutions to Build, Automate and Grow Digital Experiences." />
        <div className="relative mt-5 grid items-center gap-4 lg:grid-cols-[1fr_17rem_1fr]">
          <svg className="skill-link hidden lg:block" viewBox="0 0 1000 520" preserveAspectRatio="none" aria-hidden>
            {["M500 250 C430 250 420 80 330 80", "M500 270 C440 270 420 260 340 260", "M500 300 C440 330 420 440 330 440", "M500 250 C570 250 580 80 670 80", "M500 270 C560 270 580 260 660 260", "M500 300 C560 330 580 440 670 440"].map((d, k) => (
              <g key={k}>
                <path d={d} className="on" style={{ strokeWidth: 1.6, opacity: 0.8 }} />
                <circle r="4" fill="#fff" style={{ filter: "drop-shadow(0 0 5px #fff)" }}>
                  <animateMotion dur={`${4 + k * 0.5}s`} repeatCount="indefinite" begin={`${-k}s`} path={d} />
                </circle>
              </g>
            ))}
          </svg>
          <div className="relative z-[2] grid gap-3">{left.map((s, i) => <Card key={s.id} s={s} side="l" i={i} />)}</div>
          <div className="relative order-first mx-auto h-[16rem] w-[16rem] lg:order-none lg:h-[19.5rem]">
            <div className="scene-sphere h-[14rem] w-[14rem] lg:-translate-y-[58%]" />
            <div className="scene-ring ring-a h-[16rem] w-[16rem] lg:-translate-y-[60%]" />
            <div className="absolute inset-x-0 top-0 z-[2] flex justify-center lg:top-2">
              <div className="chip-spin w-[10.5rem] lg:w-[11.5rem]">
                <AiChip className="w-full" />
              </div>
            </div>
            <Platform className="absolute inset-x-[-12%] bottom-[-2%] w-[124%]" />
          </div>
          <div className="relative z-[2] grid gap-3">{right.map((s, i) => <Card key={s.id} s={s} side="r" i={i + 1} />)}</div>
        </div>
      </div>
    </section>
  );
}
