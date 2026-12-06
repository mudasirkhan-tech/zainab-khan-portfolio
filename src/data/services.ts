export interface Service {
  id: string;
  title: string;
  text: string;
  icon: "bot" | "globe" | "smartphone" | "plug" | "sparkles" | "clapperboard";
}

export const services: Service[] = [
  { id: "automation", icon: "bot", title: "AI Automation Solutions", text: "Automating repetitive work with AI so ideas move faster." },
  { id: "web", icon: "globe", title: "Website Development", text: "Clean, responsive websites built with modern technologies." },
  { id: "app", icon: "smartphone", title: "Custom App Development", text: "Apps shaped around what a project really needs." },
  { id: "integration", icon: "plug", title: "AI Integration", text: "Adding AI features to existing products and workflows." },
  { id: "solutions", icon: "sparkles", title: "AI-Powered Digital Solutions", text: "Practical digital tools that use AI where it genuinely helps." },
  { id: "content", icon: "clapperboard", title: "AI Content Creation", text: "Video, 3D and creative content made with AI tools." },
];
