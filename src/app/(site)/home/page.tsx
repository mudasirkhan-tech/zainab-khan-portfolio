import { Hero } from "@/components/hero/hero";
import { About } from "@/components/about/about";
import { Skills } from "@/components/skills/skills";
import { Services } from "@/components/services/services";
import { Projects } from "@/components/projects/projects";
import { Journey } from "@/components/journey/journey";
import { TechStack } from "@/components/tech/tech-stack";
import { Contact } from "@/components/contact/contact";

export default function HomePage() {
  return (
    <>
      <Hero />
      <About />
      <Skills />
      <Services />
      <Projects />
      <Journey />
      <TechStack />
      <Contact />
    </>
  );
}
