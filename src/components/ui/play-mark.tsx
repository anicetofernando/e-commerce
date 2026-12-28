import { Play } from "lucide-react";
import { cn } from "@/lib/utils";

/** Says that a picture opens a video. */
export function PlayMark({ small = false }: { small?: boolean }) {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
      <span className={cn("flex items-center justify-center rounded-full bg-ink-950/70 text-white", small ? "h-7 w-7" : "h-16 w-16")}>
        <Play size={small ? 13 : 28} className="ml-0.5 fill-current" />
      </span>
    </span>
  );
}
