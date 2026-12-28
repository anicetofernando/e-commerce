import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { getAdminBlogPosts } from "@/lib/admin-data";
import { formatDate } from "@/lib/utils";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { DataTable } from "@/components/admin/data-table";
import { Button } from "@/components/ui/button";
import { BlogRowActions } from "@/components/admin/blog-row-actions";

export const metadata: Metadata = { title: "Notícias — Admin" };
export const dynamic = "force-dynamic";

export default async function AdminBlogPage() {
  const posts = await getAdminBlogPosts();

  return (
    <div>
      <AdminPageHeader
        title="Notícias"
        description={`${posts.length} notícia${posts.length === 1 ? "" : "s"}.`}
        action={
          <Button href="/admin/blog/novo">
            <Plus size={16} /> Nova Notícia
          </Button>
        }
      />

      <DataTable
        columns={[{ label: "Título" }, { label: "Autor" }, { label: "Publicado em" }, { label: "Ações", align: "right", pinned: true }]}
        empty="Nenhuma notícia publicada."
        rows={posts.map((post) => ({
          id: post.id,
          sort: [post.title, post.author, +post.publishedAt],
          cells: [
            <Link key="n" href={`/admin/blog/${post.id}`} className="block min-w-52 font-medium text-ink-900 hover:text-brand-600">{post.title}</Link>,
            <span key="w" className="whitespace-nowrap">{post.author}</span>,
            <span key="d" className="whitespace-nowrap">{formatDate(post.publishedAt)}</span>,
            <div key="a" className="flex justify-end"><BlogRowActions id={post.id} title={post.title} /></div>,
          ],
        }))}
      />
    </div>
  );
}
