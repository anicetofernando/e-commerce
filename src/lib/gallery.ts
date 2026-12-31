/** Photos and videos that fit in one album of the gallery. */
export const MAX_ALBUM_PHOTOS = 40;

/** Largest video Cloudinary takes in one go: about two minutes from a phone. */
export const MAX_VIDEO_BYTES = 100 * 1024 * 1024;

/** Copies made as soon as a video arrives: a light one that every phone plays, and a picture for the cover. */
const PLAYABLE = "c_limit,h_1280,q_auto,vc_h264,w_1280";
// Without f_jpg some accounts answer with a video even when the address ends in .jpg.
const POSTER = "c_limit,f_jpg,so_0,w_1600";
export const VIDEO_COPIES = `${PLAYABLE}/mp4|${POSTER}/jpg`;

const VIDEO_URL = /^https:\/\/res\.cloudinary\.com\/[^/]+\/video\/upload\//;

/** An album keeps photos and videos in the same list; videos are known by their address. */
export const isVideo = (url: string) => VIDEO_URL.test(url);

const copy = (url: string, how: string, ext: string) => url.replace(VIDEO_URL, (start) => `${start}${how}/`).replace(/\.\w+$/, `.${ext}`);
export const videoFile = (url: string) => copy(url, PLAYABLE, "mp4");

/** Picture of a photo or of a video, to show before it is opened. */
export const mediaPicture = (url: string) => (isVideo(url) ? copy(url, POSTER, "jpg") : url);

/** The videos first, each kind in the order it was added. */
export const sortMedia = (urls: string[]) => [...urls.filter(isVideo), ...urls.filter((u) => !isVideo(u))];

export function countMedia(urls: string[]) {
  const videos = urls.filter(isVideo).length;
  return { videos, photos: urls.length - videos };
}
