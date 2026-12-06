import { ZkMono } from "@/components/zk/zk-glyph";
import { Phone } from "lucide-react";
import { BrandIcon } from "@/components/ui/brand-icons";
import { contactNumber, contactSocials, navLinks, siteConfig } from "@/config/site";

export function Footer() {
  return (
    <footer className="footer">
      <div className="mx-auto grid max-w-[82rem] gap-10 px-5 py-8 lg:grid-cols-[1.2fr_1fr_1fr] lg:px-8">
        <div>
          <div className="flex items-center gap-4">
            <ZkMono id="zkm-foot" className="h-11 w-[5.4rem]" />
            <span aria-hidden className="h-9 w-px bg-cocoa/30" />
            <span className="font-serif text-2xl font-semibold text-ink">{siteConfig.name}</span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-cocoa">{siteConfig.tagline}</p>
        </div>
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-coffee">Quick Links</h3>
          <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm text-cocoa">
            {navLinks.map((l) => (
              <li key={l.href}>
                <a href={`/home${l.href}`}>{l.label}</a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-coffee">Follow Me</h3>
          <ul className="mt-4 flex flex-wrap gap-3">
            {contactSocials.map((s, i) => (
              <li key={s.id} className={`float-${"abc"[i % 3]}`}>
                <a href={s.href} target={s.id === "phone" ? undefined : "_blank"} rel="noopener noreferrer" aria-label={s.id === "phone" || s.id === "whatsapp" ? `${s.label} ${contactNumber}` : s.label} className="social-dot">
                  {s.id === "phone" ? <Phone className="size-5" aria-hidden /> : <BrandIcon id={s.id as "github"} className="size-5" />}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="border-t border-line py-5 text-center text-xs text-cocoa">© {new Date().getFullYear()} {siteConfig.name}. All rights reserved.</p>
    </footer>
  );
}
