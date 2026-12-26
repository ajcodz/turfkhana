import type { Turf } from "../../backend/src/models/turf.model";

// Keep credits for bundled photos in public/venues/credits.html.
const lahorePhotos = new Map([
  ["gaddafi-stadium", "/venues/gaddafi.jpg"],
  ["punjab-stadium", "/venues/punjab.jpg"],
  ["railway-stadium", "/venues/railway.jpg"],
]);

// Preview only. Production uses supplied URLs and the credited photos above.
declare const __VENUE_PREVIEWS__: string[];
if (import.meta.env.DEV) {
  for (const file of __VENUE_PREVIEWS__) {
    const slug = file.split(".")[0];
    if (!lahorePhotos.has(slug)) lahorePhotos.set(slug, `/src/venue-previews/${file}`);
  }
}

export function turfPhotos(turf: Pick<Turf, "slug" | "address" | "image_urls">) {
  const urls = turf.image_urls ?? [];
  const local = turf.slug && /\bLahore\b/i.test(turf.address)
    ? lahorePhotos.get(turf.slug)
    : undefined;
  return local ? [...urls, local] : urls;
}
