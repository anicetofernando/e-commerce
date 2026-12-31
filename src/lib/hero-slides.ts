import { itemSlug, type RentalMachine } from "./services-content";

export type HeroSlideData = {
  id: string;
  headlineMain: string;
  headlineHighlight: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  photoUrl: string;
  photoAlt: string;
  photoCompact: boolean;
  /** Only on the slides of the machines for rent. */
  machine?: { capacity: string };
};

/** The company's own photos: those that came with the site and those uploaded in the panel. */
const isOwnPhoto = (image: string) => image.startsWith("/images/empresa/") || image.startsWith("https://");

const RENTAL = "/servicos/aluguer";

/** The slides of the panel with the machines for rent that have a photo of the company's own, right after the slide about rental. */
export function withMachines(slides: HeroSlideData[], machines: RentalMachine[]): HeroSlideData[] {
  const added = machines
    .filter((m) => isOwnPhoto(m.image))
    .map((m) => ({
      id: `maquina-${itemSlug(m)}`,
      headlineMain: "Aluguer",
      headlineHighlight: m.name,
      description: m.description,
      ctaLabel: "Pedir esta máquina",
      ctaHref: `/cotacao?tipo=aluguer&item=${itemSlug(m)}`,
      photoUrl: m.image,
      photoAlt: m.name,
      photoCompact: false,
      machine: { capacity: m.capacity },
    }));
  const rental = slides.findIndex((s) => s.ctaHref.startsWith(RENTAL));
  const at = rental < 0 ? 1 : rental + 1;
  return [...slides.slice(0, at), ...added, ...slides.slice(at)];
}
