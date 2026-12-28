import { CircleCheck, TriangleAlert } from "lucide-react";
import { Rich } from "@/components/admin/guide/rich";
import { cn } from "@/lib/utils";

/** What happens at the end of a task, or something to be careful about. */
export function GuideRemark({ kind, text }: { kind: "done" | "care"; text: string }) {
  const Icon = kind === "done" ? CircleCheck : TriangleAlert;
  return (
    <p className={cn("flex break-inside-avoid gap-2.5 rounded-md px-4 py-3 text-[15px] leading-relaxed print:py-2 print:text-[13px]", kind === "done" ? "bg-emerald-50 text-emerald-950" : "bg-amber-50 text-amber-950")}>
      <Icon size={19} className={cn("mt-0.5 shrink-0", kind === "done" ? "text-emerald-700" : "text-amber-700")} aria-hidden="true" />
      <span className="min-w-0"><Rich text={text} /></span>
    </p>
  );
}
