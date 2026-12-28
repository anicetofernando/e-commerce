import Link from "next/link";
import { MessagesSquare } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getT } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";

/** Opens the conversation about this part, service or order; visitors sign in first and land on it. */
export async function AskAboutLink({ topic, label, className }: { topic: string; label: string; className?: string }) {
  const [tr, user] = [await getT(), await getCurrentUser()];
  // The company answers from the panel.
  if (user?.role === "ADMIN") return null;
  const path = `/conta/mensagens?assunto=${topic}`;
  return (
    <Link
      href={user ? path : `/entrar?redirect=${encodeURIComponent(path)}`}
      className={cn("inline-flex min-h-11 items-center gap-2 rounded-md border border-ink-200 bg-white px-4 text-sm font-semibold text-ink-800 hover:border-brand-500 hover:text-brand-600", className)}
    >
      <MessagesSquare size={17} aria-hidden /> {tr(label)}
    </Link>
  );
}
