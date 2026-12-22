"use client";

import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Sticky header that folds away its top bar and gains a shadow once the page scrolls. */
export function HeaderShell({ topBar, children }: { topBar: ReactNode; children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 bg-white transition-shadow duration-300",
        scrolled ? "shadow-lg shadow-ink-900/10" : "shadow-sm",
      )}
    >
      <div
        className={cn(
          "hidden overflow-hidden transition-[max-height,opacity] duration-300 lg:block",
          scrolled ? "max-h-0 opacity-0" : "max-h-10 opacity-100",
        )}
      >
        {topBar}
      </div>
      {children}
    </header>
  );
}
