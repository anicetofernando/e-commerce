"use client";

import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * The top bar scrolls away with the page and the rest of the header sticks.
 * Nothing here may change height on scroll: that moves the page, which fires
 * another scroll, and the header ends up flickering open and closed.
 */
export function HeaderShell({ topBar, children }: { topBar: ReactNode; children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <div className="hidden lg:block">{topBar}</div>
      <header
        className={cn(
          "sticky top-0 z-40 bg-white transition-shadow duration-300",
          scrolled ? "shadow-lg shadow-ink-900/10" : "shadow-sm",
        )}
      >
        {children}
      </header>
    </>
  );
}
