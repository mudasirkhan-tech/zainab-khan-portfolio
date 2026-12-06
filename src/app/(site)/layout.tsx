import type { ReactNode } from "react";
import { Navbar } from "@/components/layout/navbar";
import { SceneDefs } from "@/components/scene/art";
import { PauseOffscreen } from "@/components/ui/pause-offscreen";
import { Footer } from "@/components/layout/footer";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:rounded-lg focus:bg-coffee focus:px-4 focus:py-2 focus:text-ivory">
        Skip to content
      </a>
      <SceneDefs />
      <PauseOffscreen />
      <Navbar />
      <main id="main" tabIndex={-1} className="focus:outline-none">
        {children}
      </main>
      <Footer />
    </>
  );
}
