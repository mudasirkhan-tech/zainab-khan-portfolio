import Image from "next/image";
import { ArrowRight, BrainCircuit, Code2, Download, Layers, User } from "lucide-react";
import { AiChip, Platform } from "@/components/scene/art";
import { Reveal } from "@/components/ui/reveal";
import { Ribbons } from "@/components/ui/ribbons";
import { siteConfig } from "@/config/site";

const AREAS = [
  { icon: BrainCircuit, label: "AI Automation" },
  { icon: Code2, label: "Development" },
  { icon: Layers, label: "AI Content Creation" },
];

export function About() {
  return (
    <section id="about" className="sec about-sec relative">
      <div aria-hidden className="sec-bg">
        <div className="sec-orb left-[-10rem] top-10" />
        <Ribbons variant="left" />
        <Ribbons variant="right" />
      </div>
      <div className="wrap mx-auto max-w-[78rem] px-5">
        <div className="grid items-center gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-10">
          <Reveal className="relative mx-auto w-full max-w-[23rem] pb-16 pt-2">
            <div aria-hidden className="scene-ring ring-a !top-[44%] h-[18rem] w-[25rem] max-w-[110%]" />
            <div className="about-frame float-a relative z-[2]">
              <div className="about-glass" />
              <div className="about-photo">
                <Image src={siteConfig.images.hero} alt={`${siteConfig.name} at her desk`} fill sizes="(min-width: 1024px) 28rem, 90vw" className="object-cover" style={{ objectPosition: "68% 30%" }} />
              </div>
              <span className="about-tile float-b" aria-hidden>ZK</span>
              <span className="about-label float-c"><Code2 className="size-5" aria-hidden /> AI Engineer<br />&amp; Developer</span>
            </div>
            <Platform className="absolute inset-x-[-4%] -bottom-3 z-[1] w-[108%]" layers={2} />
          </Reveal>

          <div>
            <Reveal>
              <span className="pill !px-5 !py-1.5 uppercase tracking-[0.2em]"><User className="size-4" aria-hidden /> About Me</span>
              <h2 className="title-3d mt-3 text-[clamp(1.8rem,3.8vw,2.6rem)] leading-[1.05]">
                <span className="grad-dark">Get to </span>
                <span className="grad-taupe">Know Me</span>
              </h2>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-ink/90">
                I&apos;m {siteConfig.name}, an Artificial Intelligence student and developer passionate about building innovative digital solutions. I have an interest in AI automation, software development, web and app development, and AI-powered content creation.
              </p>
              <p className="mt-2 text-[0.9rem] leading-relaxed text-cocoa">
                I enjoy transforming ideas into practical digital experiences and continuously exploring new technologies to improve my skills.
              </p>
            </Reveal>
            <ul className="mt-4 grid grid-cols-3 gap-3">
              {AREAS.map((a, i) => (
                <Reveal as="li" key={a.label} delay={0.08 * i} className="list-none">
                  <div className={`card3d about-area float-${"abc"[i]}`}>
                    <a.icon aria-hidden />
                    <span>{a.label}</span>
                  </div>
                </Reveal>
              ))}
            </ul>
            <Reveal delay={0.15} className="mt-4 text-[0.86rem] leading-relaxed text-cocoa">
              <b className="text-coffee">Education:</b> BS Artificial Intelligence, Hazara University, 3rd semester.<br />
              <b className="text-coffee">Experience:</b> Machine Learning Intern at Capinex (currently on a break).
            </Reveal>
            <Reveal delay={0.2} className="mt-5 flex flex-wrap gap-3">
              {siteConfig.resumePath ? (
                <a href={siteConfig.resumePath} download className="btn-dark !py-2.5 text-[0.95rem]">Download CV <Download className="size-4" /></a>
              ) : null}
              <a href="#contact" className="btn-line !py-2.5 text-[0.95rem]">Contact Me <ArrowRight className="size-4" /></a>
            </Reveal>
          </div>
        </div>
        <div aria-hidden className="chip-spin absolute bottom-2 right-3 hidden w-24 lg:block"><AiChip className="w-full" /></div>
      </div>
    </section>
  );
}
