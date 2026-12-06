import type { BrandIconId } from "@/components/ui/brand-icons";

export interface Tech {
  icon?: BrandIconId;
  name: string;
  mark: string;
  kind: "Language" | "Frontend" | "Backend" | "Database" | "Tools";
}

export const tech: Tech[] = [
  { name: "Python", icon: "python", mark: "Py", kind: "Language" },
  { name: "C", icon: "c", mark: "C", kind: "Language" },
  { name: "C++", icon: "cplusplus", mark: "C++", kind: "Language" },
  { name: "HTML", icon: "html", mark: "H5", kind: "Frontend" },
  { name: "CSS", icon: "css", mark: "C3", kind: "Frontend" },
  { name: "JavaScript", icon: "javascript", mark: "JS", kind: "Frontend" },
  { name: "React", icon: "react", mark: "Re", kind: "Frontend" },
  { name: "Tailwind CSS", icon: "tailwind", mark: "Tw", kind: "Frontend" },
  { name: "Crow Framework", mark: "Cr", kind: "Backend" },
  { name: "PostgreSQL", icon: "postgresql", mark: "Pg", kind: "Database" },
  { name: "Git", icon: "git", mark: "Git", kind: "Tools" },
  { name: "GitHub", icon: "github", mark: "GH", kind: "Tools" },
];
