import { signGalleryVideo } from "@/actions/admin-upload";
import { mediaPicture, MAX_VIDEO_BYTES } from "@/lib/gallery";

/** Sends a video straight from the browser to where it is kept: our server only takes small files. */
export async function sendVideo(file: File, onProgress: (text: string) => void): Promise<{ url?: string; error?: string }> {
  if (file.size > MAX_VIDEO_BYTES) return { error: "Cada vídeo pode ter até 100 MB (cerca de 2 minutos)." };
  const signed = await signGalleryVideo();
  if ("error" in signed) return signed;

  const form = new FormData();
  for (const [k, v] of Object.entries(signed.fields)) form.append(k, v);
  form.append("file", file);
  const url = await new Promise<string | undefined>((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("POST", signed.url);
    request.upload.onprogress = (e) => e.lengthComputable && onProgress(`${Math.round((e.loaded / e.total) * 100)}%`);
    request.onload = () => {
      try {
        resolve(JSON.parse(request.responseText).secure_url);
      } catch {
        resolve(undefined);
      }
    };
    request.onerror = () => reject(new Error("sem ligação"));
    request.send(form);
  });
  if (!url) return { error: "O vídeo não foi aceite. Use MP4, MOV ou WebM." };

  // The cover takes a few seconds to be made; without waiting, the album would open with a hole.
  onProgress("a preparar");
  for (let i = 0; i < 20; i++) {
    const ready = await new Promise<boolean>((r) => {
      const img = new window.Image();
      img.onload = () => r(true);
      img.onerror = () => r(false);
      img.src = `${mediaPicture(url)}?${i}`;
    });
    if (ready) break;
    await new Promise((r) => setTimeout(r, 3000));
  }
  return { url };
}
