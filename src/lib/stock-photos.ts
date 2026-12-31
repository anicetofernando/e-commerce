/**
 * Free photos shown for machines the company has not photographed yet. They
 * are not of its own machines, so they are marked as such; uploading a photo
 * in admin/servicos replaces them. The licence of some asks for the author.
 */
const FOLDER = "/images/ilustrativas/";

export type PhotoCredit = { subject: string; author: string; licence: string; source: string };

const CREDITS: Record<string, PhotoCredit> = {
  "empilhador-jcb.jpg": {
    subject: "Empilhador JCB",
    author: "Bob Adams",
    licence: "CC BY-SA 2.0",
    source: "https://commons.wikimedia.org/wiki/File:JCB_940_rough_terrain_forklift_(26424483280).jpg",
  },
  "compressor.jpg": {
    subject: "Compressor",
    author: "GT1976",
    licence: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:2017-09-14_(129)_Atlas_Copco_portable_compressors_for_construction_work_at_Bahnhof_Rekawinkel.jpg",
  },
  "rampa-contentor.jpg": {
    subject: "Rampa",
    author: "Till Niermann",
    licence: "CC BY-SA 3.0",
    source: "https://commons.wikimedia.org/wiki/File:Mobile_loading_ramp,_Cologne.jpg",
  },
};

export const isStockPhoto = (image: string) => image.startsWith(FOLDER);

/** The company's own photos: those that came with the site and those uploaded in the panel. */
export const isOwnPhoto = (image: string) => image.startsWith("/images/empresa/") || image.startsWith("https://");

/** Credits owed for the photos in use, each once. */
export const photoCredits = (images: string[]) => [...new Set(images)].filter(isStockPhoto).flatMap((i) => CREDITS[i.slice(FOLDER.length)] ?? []);
