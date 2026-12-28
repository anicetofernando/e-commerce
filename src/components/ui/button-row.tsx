import { cn } from "@/lib/utils";

/** Buttons that belong together: on a phone they shrink to stay side by side, and only wrap when the words do not fit. */
export function ButtonRow({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex flex-wrap gap-2 sm:gap-3 max-sm:[&>*]:flex-auto max-sm:[&>*]:gap-1.5 max-sm:[&>*]:px-2 max-sm:[&>*]:text-sm max-[379px]:[&>*]:text-[13px]",
        className,
      )}
      {...props}
    />
  );
}
