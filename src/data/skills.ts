export type Level = "Intermediate" | "Advanced";

export interface Skill {
  name: string;
  /** Only given where Zainab stated a level. */
  level?: Level;
  note?: string;
}

export interface SkillGroup {
  id: string;
  title: string;
  blurb: string;
  skills: Skill[];
}

export const skillGroups: SkillGroup[] = [
  {
    id: "languages",
    title: "Programming Languages",
    blurb: "The languages I write and learn with.",
    skills: [{ name: "Python", level: "Intermediate" }, { name: "C" }, { name: "C++" }],
  },
  {
    id: "development",
    title: "Development",
    blurb: "Websites and apps from idea to screen.",
    skills: [
      { name: "Web Development", level: "Intermediate" },
      { name: "App Development", level: "Intermediate" },
    ],
  },
  {
    id: "ai",
    title: "Artificial Intelligence",
    blurb: "Automation and intelligent solutions.",
    skills: [
      { name: "AI Automation", level: "Advanced" },
      { name: "AI-powered Solutions" },
      { name: "AI Integration" },
      { name: "Machine Learning", note: "Academic and internship exposure" },
    ],
  },
  {
    id: "creative",
    title: "Creative & Digital Skills",
    blurb: "Visual storytelling with and without AI.",
    skills: [{ name: "Video Editing" }, { name: "3D Video Creation" }, { name: "AI-powered Content Creation" }],
  },
];
