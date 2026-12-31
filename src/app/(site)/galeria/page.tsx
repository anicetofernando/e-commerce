import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { AlbumGrid } from "@/components/gallery/album-grid";
import { getGalleryAlbums } from "@/lib/data";
import { sortMedia } from "@/lib/gallery";
import { newsDate } from "@/lib/news";
import { getLang, getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return { title: tr("Galeria") };
}
export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const [tr, lang] = [await getT(), await getLang()];
  const albums = await getGalleryAlbums();

  return (
    <div>
      <PageHeader title={tr("Galeria")} intro={tr("Comemorações, aniversários e outros momentos da nossa equipa.")} />
      <Container className="py-10 sm:py-12">
        {albums.length > 0 ? (
          <AlbumGrid
            albums={albums.map((a) => ({
              id: a.id,
              title: a.title,
              description: a.description,
              category: a.category,
              location: a.location,
              date: newsDate(a.eventDate, lang),
              photos: sortMedia(a.photos),
            }))}
          />
        ) : (
          <p className="text-ink-600">{tr("Ainda não há fotos nem vídeos publicados.")}</p>
        )}
      </Container>
    </div>
  );
}
