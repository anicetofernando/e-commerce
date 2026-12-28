import type { Metadata } from "next";
import { getAdminGalleryAlbums } from "@/lib/admin-data";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { GalleryManager } from "@/components/admin/gallery-manager";
import { saveGalleryAlbum } from "@/actions/admin-gallery";

export const metadata: Metadata = { title: "Galeria — Admin" };
export const dynamic = "force-dynamic";

export default async function AdminGalleryPage() {
  const albums = await getAdminGalleryAlbums();

  return (
    <div>
      <AdminPageHeader title="Galeria" description="Fotos e vídeos de comemorações, aniversários e eventos da empresa. Aparecem na página Galeria do site." />
      <GalleryManager createAction={saveGalleryAlbum.bind(null, null)} albums={albums.map((a) => ({ ...a, action: saveGalleryAlbum.bind(null, a.id) }))} />
    </div>
  );
}
