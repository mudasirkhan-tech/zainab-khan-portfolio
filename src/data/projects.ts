export type ProjectStatus = "In Progress" | "Completed" | "Being finalized";

export interface Project {
  id: string;
  title: string;
  category: string;
  /** null = no status is claimed (used for websites whose status Zainab has not given). */
  status: ProjectStatus | null;
  description: string;
  stack: string[];
  features?: string[];
  cover: "hospital" | "realty" | "cosmetics" | "website";
  kind: "Full-Stack" | "Website" | "E-commerce";
  /** Path of a real screenshot (for example "/images/projects/estora.webp"). Leave null until one is added: no fake previews. */
  screenshot: string | null;
  /** Real links only. `null` means "to be added" and the card shows a quiet note instead of a button. */
  github: string | null;
  demo: string | null;
  /**
   * false = ownership/contribution NOT confirmed yet, so the card stays hidden.
   * Set to true only for a website Zainab really built or worked on.
   */
  confirmed?: boolean;
}

const allProjects: Project[] = [
  {
    id: "nexacare",
    title: "NexaCare Multispecialty Hospital Management System",
    category: "Full-Stack Development / Healthcare Software",
    status: "In Progress",
    description: "A hospital management system for multispecialty care, built with a React front end and a C++ back end.",
    stack: ["React", "Tailwind CSS", "C++", "Crow", "PostgreSQL"],
    features: ["Patient records", "Appointments", "Doctor management", "Emergency handling", "DSA-based operations"],
    cover: "hospital",
    kind: "Full-Stack",
    screenshot: null,
    github: null,
    demo: null,
  },
  {
    id: "estora",
    title: "Estora Realty",
    category: "Real Estate Website",
    status: "Completed",
    description: "A premium real estate website experience.",
    stack: ["HTML", "CSS", "JavaScript"],
    cover: "realty",
    kind: "Website",
    screenshot: "/images/projects/estora.jpg",
    github: "https://github.com/Zainab-khtech/estora-realty",
    demo: "https://zainab-khtech.github.io/estora-realty/",
  },
  {
    id: "xanix",
    title: "XANIX Cosmetics",
    category: "E-commerce / Cosmetics Website Project",
    status: "Being finalized",
    description: "A cosmetics e-commerce website project. Its description, technologies and live demo are being finalized.",
    stack: [],
    cover: "cosmetics",
    kind: "E-commerce",
    screenshot: "/images/projects/xanix.jpg",
    github: "https://github.com/Zainab-khtech",
    demo: "https://zainab-khtech.github.io/XANIX-cosmetics-/",
  },
  ...(
    [
      ["lugz", "LUGZ", "https://www.lugz.com/"],
      ["porter-york", "Porter & York", "https://porterandyork.com/"],
      ["shopcart", "ShopCart", "https://shopcart.reactbd.com/"],
      ["osw", "OSW", "https://www.osw.uk.com/"],
      ["threadsphere", "ThreadSphere LLC", "https://threadspherellc.com/"],
      ["ferron", "Ferron Immigration", "https://ferronimmigration.ca/"],
      ["mg-directory", "MG Directory", "https://mg-directory-demo.vercel.app/"],
    ] as const
  ).map(
    ([id, title, demo]): Project => ({ id, title, category: "Website", status: null, description: "", stack: [], cover: "website", kind: "Website", screenshot: `/images/projects/${id}.jpg`, github: null, demo, confirmed: true }),
  ),
];

/** Only confirmed projects are shown. See `confirmed` above. */
export const projects: Project[] = allProjects.filter((p) => p.confirmed !== false);
