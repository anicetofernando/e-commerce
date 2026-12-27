import Link from "next/link";
import { Container } from "@/components/ui/container";

/** Plain page title shared by the site pages: breadcrumb, title and one line of text. */
export function PageHeader({ title, intro, children }: { title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <div className="border-b border-ink-100 bg-ink-50">
      <Container className="py-8 sm:py-10">
        <nav aria-label="Localização" className="text-xs text-ink-500">
          <Link href="/" className="hover:text-brand-600">Início</Link> / <span className="text-ink-700">{title}</span>
        </nav>
        <h1 className="mt-3 text-2xl font-bold text-ink-900 sm:text-3xl">{title}</h1>
        {intro && <p className="mt-2 max-w-2xl text-ink-600">{intro}</p>}
        {children}
      </Container>
    </div>
  );
}
