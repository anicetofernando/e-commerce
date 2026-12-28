"use client";

import { useEffect, useRef } from "react";

/** Silent clip that is only fetched when the visitor gets near it; until then the picture underneath shows. */
export function LazyVideo({ src, className }: { src: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return video.pause();
        if (!video.src) video.src = src;
        video.play().catch(() => {});
      },
      { rootMargin: "300px" },
    );
    watch.observe(video);
    return () => watch.disconnect();
  }, [src]);
  return <video ref={ref} muted loop playsInline preload="none" aria-hidden="true" className={className} />;
}
