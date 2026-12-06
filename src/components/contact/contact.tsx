import { AtSign, MessageCircle, Phone, Send, Sparkles } from "lucide-react";
import { ContactForm } from "@/components/contact/contact-form";
import { Platform } from "@/components/scene/art";
import { OrbitTiles } from "@/components/scene/orbit-tiles";
import { BrandIcon } from "@/components/ui/brand-icons";
import { Reveal } from "@/components/ui/reveal";
import { Ribbons } from "@/components/ui/ribbons";
import { SectionHeading } from "@/components/ui/section-heading";
import { contactNumber, contactSocials, siteConfig } from "@/config/site";

const ICONS = [
  { key: "mail", node: <AtSign aria-hidden className="text-mocha" /> },
  { key: "chat", node: <MessageCircle aria-hidden className="text-mocha" /> },
  { key: "send", node: <Send aria-hidden className="text-mocha" /> },
  { key: "spark", node: <Sparkles aria-hidden className="text-mocha" /> },
];

function Envelope() {
  return (
    <svg viewBox="0 0 300 220" className="w-full" aria-hidden>
      <ellipse cx="150" cy="200" rx="110" ry="12" fill="#49382d" opacity="0.2" />
      <rect x="30" y="56" width="240" height="140" rx="16" fill="url(#sc-body)" stroke="#fff" strokeWidth="2.5" />
      <rect x="52" y="30" width="196" height="120" rx="8" fill="#fffaf5" stroke="#e4d3c4" />
      <path d="M70 58 H200 M70 76 H230 M70 94 H180" stroke="#d8c6b7" strokeWidth="5" strokeLinecap="round" />
      <path d="M30 70 L150 150 L270 70 V188 a16 16 0 0 1 -16 16 H46 a16 16 0 0 1 -16 -16z" fill="url(#sc-satin)" stroke="#fff" strokeWidth="2" />
      <path d="M30 70 Q150 20 270 70 L150 138z" fill="url(#sc-top)" stroke="#fff" strokeWidth="2" className="env-flap" />
      <circle cx="150" cy="138" r="12" fill="url(#sc-dark)" stroke="#fff" strokeWidth="2" />
    </svg>
  );
}

export function Contact() {
  return (
    <section id="contact" className="sec relative">
      <div aria-hidden className="sec-bg">
        <div className="sec-orb left-[-10rem] top-10" />
        <Ribbons variant="band" />
      </div>
      <div className="wrap mx-auto max-w-[78rem] px-5">
        <SectionHeading eyebrow="Get In Touch" title="Let's Work" accent="Together" text={`Internships, freelance projects or collaborations: send a message and ${siteConfig.name.split(" ")[0]} will get back to you.`} />
        <div className="mt-5 grid items-center gap-6 lg:grid-cols-[1fr_1fr]">
          <Reveal className="relative mx-auto h-[16rem] w-full max-w-[26rem] sm:h-[19rem]">
            <div aria-hidden className="scene-sphere h-[11rem] w-[11rem] -translate-y-[62%]" />
            <div aria-hidden className="scene-ring ring-a h-[16rem] w-[16rem] -translate-y-[56%]" />
            <OrbitTiles items={ICONS.map((i, k) => ({ key: i.key, lane: (k % 2) as 0 | 1, node: i.node }))} kx={0.43} ky={0.16} tilt={-8} period={26} className="!bottom-[22%] !top-0 z-[3]" />
            <div className="float-a absolute inset-x-0 top-[20%] z-[2] mx-auto w-[9rem] sm:w-[11rem]"><Envelope /></div>
            <Send aria-hidden className="plane absolute right-[8%] top-[8%] z-[4] size-9 text-mocha drop-shadow-lg" />
            <Platform className="absolute inset-x-[2%] bottom-0 w-[96%]" layers={2} />
          </Reveal>
          <Reveal delay={0.1}>
            <ContactForm />
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {contactSocials
                .filter((x) => x.id === "whatsapp" || x.id === "phone")
                .map((x, i) => (
                  <li key={x.id} className={`float-${"ab"[i]}`}>
                    <a href={x.href} target={x.id === "phone" ? undefined : "_blank"} rel="noopener noreferrer" className="contact-row text-sm text-coffee">
                      <span className="contact-ic !size-10 !rounded-xl">{x.id === "phone" ? <Phone className="size-5" aria-hidden /> : <BrandIcon id="whatsapp" className="size-5" />}</span>
                      <span>
                        <span className="block text-[0.7rem] uppercase tracking-[0.16em] text-cocoa">{x.label}</span>
                        <span className="block font-medium text-ink">{contactNumber}</span>
                      </span>
                    </a>
                  </li>
                ))}
            </ul>
            <ul className="mt-3 flex flex-wrap gap-3" aria-label="Social profiles">
              {contactSocials
                .filter((x) => x.id === "linkedin" || x.id === "instagram" || x.id === "github")
                .map((x, i) => (
                  <li key={x.id} className={`float-${"abc"[i]}`}>
                    <a href={x.href} target="_blank" rel="noopener noreferrer" aria-label={x.label} className="social-dot !size-11">
                      <BrandIcon id={x.id as "github"} className="size-5" />
                    </a>
                  </li>
                ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
