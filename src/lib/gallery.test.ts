import { describe, expect, it } from "vitest";
import { countMedia, isVideo, mediaPicture, videoFile } from "./gallery";
import { adminGalleryAlbumSchema } from "./validation";

const video = "https://res.cloudinary.com/x/video/upload/v17/albimaq/galeria/2026-12/ab.mov";
const photo = "https://res.cloudinary.com/x/image/upload/v17/albimaq/galeria/cd.jpg";

describe("fotos e vídeos da galeria", () => {
  it("distingue os vídeos das fotos", () => {
    expect([video, photo, "/images/a.jpg"].map(isVideo)).toEqual([true, false, false]);
    expect(countMedia([video, photo, photo])).toEqual({ videos: 1, photos: 2 });
  });

  it("usa uma cópia que toca em qualquer telemóvel e uma imagem de capa", () => {
    expect(videoFile(video)).toBe("https://res.cloudinary.com/x/video/upload/c_limit,h_1280,q_auto,vc_h264,w_1280/v17/albimaq/galeria/2026-12/ab.mp4");
    expect(mediaPicture(video)).toBe("https://res.cloudinary.com/x/video/upload/c_limit,f_jpg,so_0,w_1600/v17/albimaq/galeria/2026-12/ab.jpg");
    expect(mediaPicture(photo)).toBe(photo);
  });

  it("guarda álbuns com os dois e recusa ficheiros de outros sites", () => {
    const album = { title: "Festa", description: "", category: "", location: "", eventDate: "2026-12-28", isActive: true };
    expect(adminGalleryAlbumSchema.safeParse({ ...album, photos: [video, photo] }).success).toBe(true);
    expect(adminGalleryAlbumSchema.safeParse({ ...album, photos: ["https://outro.com/a.mp4"] }).success).toBe(false);
  });
});
