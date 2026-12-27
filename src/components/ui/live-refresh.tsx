"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Looks for new messages every few seconds while the page is on screen. */
export function LiveRefresh({ seconds = 15 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const id = setInterval(() => document.visibilityState === "visible" && router.refresh(), seconds * 1000);
    return () => clearInterval(id);
  }, [router, seconds]);
  return null;
}
