import { Laurel } from "@/components/scene/art";
import { Reveal } from "@/components/ui/reveal";

/** Compact heading: small eyebrow, a bold serif title with laurels, one line of text. */
export function SectionHeading({ eyebrow, title, accent, text, divider = false }: { eyebrow: string; title: string; accent?: string; text?: string; divider?: boolean }) {
  void divider;
  return (
    <Reveal className="mx-auto max-w-3xl text-center">
      <p className="eyebrow">
        <i /> {eyebrow} <i />
      </p>
      <div className="mt-2 flex items-center justify-center gap-3">
        <Laurel />
        <h2 className="title-3d head-mask text-[clamp(1.6rem,3.5vw,2.3rem)] leading-[1.08]">
          <span className="grad-dark">{title}</span>
          {accent && <span className="grad-taupe"> {accent}</span>}
        </h2>
        <Laurel flip />
      </div>
      {text && <p className="mx-auto mt-2 max-w-2xl text-[0.92rem] leading-relaxed text-cocoa">{text}</p>}
    </Reveal>
  );
}
