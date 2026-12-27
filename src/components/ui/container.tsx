import { cn } from "@/lib/utils";

export function Container({ id, className, children }: { id?: string; className?: string; children: React.ReactNode }) {
  return <div id={id} className={cn("container-page", className)}>{children}</div>;
}
