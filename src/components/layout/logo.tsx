import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex shrink-0 items-center", className)}>
      <Image
        src="/images/logo/logos.png"
        alt="Albimaq, Lda."
        width={1567}
        height={631}
        // Shown about 110 px wide: without this the browser fetches a 1920 px copy.
        sizes="120px"
        priority
        className="h-10 w-auto sm:h-11"
      />
    </Link>
  );
}
