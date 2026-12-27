import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { BlogPostForm } from "@/components/admin/blog-post-form";
import { createBlogPost } from "@/actions/admin-blog";

export const metadata: Metadata = { title: "Nova Notícia — Admin" };

export default function NewBlogPostPage() {
  return (
    <div>
      <AdminPageHeader title="Nova Notícia" description="Aparece na página Notícias." />
      <BlogPostForm action={createBlogPost} />
    </div>
  );
}
