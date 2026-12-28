import type { Metadata } from "next";
import Link from "next/link";
import { getAdminReviews } from "@/lib/admin-data";
import { formatDate, cn } from "@/lib/utils";
import { Rating } from "@/components/ui/rating";
import { DataTable, StatusPill } from "@/components/admin/data-table";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { Pagination } from "@/components/ui/pagination";
import { ReviewRowActions } from "@/components/admin/review-row-actions";

export const metadata: Metadata = { title: "Avaliações — Admin" };
export const dynamic = "force-dynamic";

const TABS = [
  { value: undefined, label: "Todas" },
  { value: "pendentes", label: "Pendentes" },
  { value: "aprovadas", label: "Aprovadas" },
] as const;

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: "pendentes" | "aprovadas"; pagina?: string; ordenar?: string }>;
}) {
  const params = await searchParams;
  const { reviews, total, page, totalPages } = await getAdminReviews({
    status: params.status,
    order: params.ordenar,
    page: params.pagina ? Number(params.pagina) : 1,
  });

  function buildHref(p: number) {
    const sp = new URLSearchParams();
    if (params.status) sp.set("status", params.status);
    if (params.ordenar) sp.set("ordenar", params.ordenar);
    sp.set("pagina", String(p));
    return `/admin/avaliacoes?${sp.toString()}`;
  }

  return (
    <div>
      <AdminPageHeader title="Avaliações" description={`${total} ${total === 1 ? "avaliação" : "avaliações"} no total.`} />

      <div className="mb-5 flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <Link
            key={tab.label}
            href={tab.value ? `/admin/avaliacoes?status=${tab.value}` : "/admin/avaliacoes"}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-sm font-medium",
              params.status === tab.value ? "bg-ink-900 text-white" : "bg-white text-ink-600 ring-1 ring-ink-200 hover:ring-ink-300",
            )}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      <DataTable
        columns={[{ label: "Avaliação", order: "nota" }, { label: "Produto", order: "produto" }, { label: "Cliente", order: "cliente" }, { label: "Data", order: "data" }, { label: "Estado", order: "estado" }, { label: "Ações", align: "right", pinned: true }]}
        empty="Nenhuma avaliação encontrada."
        rows={reviews.map((r) => ({
          id: r.id,
          cells: [
            <div key="n" className="w-64 sm:w-80">
              <Rating value={r.rating} size={14} />
              <p className="mt-1 font-medium text-ink-900">{r.title}</p>
              <p className="mt-0.5">{r.comment}</p>
            </div>,
            <Link key="p" href={`/produto/${r.product.slug}`} className="font-medium text-brand-600 hover:text-brand-700">{r.product.name}</Link>,
            <div key="c">
              <p>{r.user.name}</p>
              <p className="text-xs whitespace-nowrap text-ink-500">{r.user.email}</p>
            </div>,
            <span key="d" className="whitespace-nowrap">{formatDate(r.createdAt)}</span>,
            <StatusPill key="s" on={r.isApproved} yes="Aprovada" no="Pendente" />,
            <div key="a" className="flex justify-end"><ReviewRowActions id={r.id} isApproved={r.isApproved} /></div>,
          ],
        }))}
      />

      <div className="mt-6">
        <Pagination page={page} totalPages={totalPages} buildHref={buildHref} />
      </div>
    </div>
  );
}
