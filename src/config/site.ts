/**
 * Everything personal lives here. Only real information from Zainab is used.
 * A link that is `null` is "to be added": the site hides it instead of showing a dead link.
 */
export const siteConfig = {
  name: "Zainab Khan",
  initials: "ZK",
  title: "AI Student & Developer",
  role: "AI Engineer",
  eyebrow: "AI Engineer & Digital Innovator",
  tagline: "Building Intelligent Digital Experiences Through AI, Technology & Innovation.",
  intro:
    "I'm an AI student and developer passionate about creating innovative digital solutions, exploring new technologies and turning ideas into reality.",
  description:
    "Zainab Khan is an Artificial Intelligence student and developer building AI automation, web and app solutions.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  /** Put the CV at public/resume/Zainab-Khan-CV.pdf and set this to "/resume/Zainab-Khan-CV.pdf". */
  resumePath: null as string | null,
  /** Remembers that the intro was already seen in this browser session. */
  introSeenKey: "zk-intro-seen-v1",
  images: {
    hero: "/images/zainab/zainab-hero.webp",
    heroSmall: "/images/zainab/zainab-hero-sm.webp",
    about: "/images/zainab/zainab-about.webp",
    aboutSmall: "/images/zainab/zainab-about-sm.webp",
    avatar: "/images/zainab/zainab-avatar.webp",
  },
} as const;

export interface SocialLink {
  id: "github" | "linkedin" | "fiverr" | "upwork" | "instagram" | "email" | "whatsapp" | "phone";
  label: string;
  href: string | null;
}

export const socialLinks: SocialLink[] = [
  { id: "github", label: "GitHub", href: "https://github.com/Zainab-khtech" },
  { id: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/zainab-khan-5898973a0/" },
  { id: "fiverr", label: "Fiverr", href: null },
  { id: "upwork", label: "Upwork", href: null },
  { id: "instagram", label: "Instagram", href: "https://www.instagram.com/mystery_verse18/" },
  { id: "email", label: "Email", href: null },
  { id: "whatsapp", label: "WhatsApp", href: "https://wa.me/923101882907" },
  { id: "phone", label: "Phone", href: "tel:+923101882907" },
];

/** Shown in the hero (unchanged): GitHub only. */
export const activeSocials = socialLinks.filter((s): s is SocialLink & { href: string } => s.id === "github" && !!s.href);
/** Shown in the contact section and footer. */
export const contactSocials = socialLinks.filter((s): s is SocialLink & { href: string } => !!s.href);
/** Text shown next to the WhatsApp and phone links. */
export const contactNumber = "+92 310 1882907";

export const navLinks = [
  { href: "#home", label: "Home" },
  { href: "#about", label: "About" },
  { href: "#skills", label: "Skills" },
  { href: "#services", label: "Services" },
  { href: "#projects", label: "Projects" },
  { href: "#journey", label: "Journey" },
  { href: "#tech-stack", label: "Tech Stack" },
  { href: "#contact", label: "Contact" },
] as const;
