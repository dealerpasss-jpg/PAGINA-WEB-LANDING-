import 'server-only';
import { presentedVehicleCatalogue as vehicleCatalogue } from '@/data/vehicle-presentation';
import { publicationManifest as legacyManifest } from './publication-manifest';
import type { Publication } from './publication';

// New publications link by the public slug, not a private record identifier.
// The existing unique catalogue_slug column makes this an exact lookup.
export const approvedInventorySlugs = [
 // December 19: exact reviewed gallery links. Availability comes from the live listed row.
 'kia-forte-lxs-2019',
 'toyota-camry-hybrid-se-2019',
 'toyota-prius-iv-2010',
 'nissan-rogue-s-2018',
 'jeep-wrangler-2017',
 'ford-escape-2014',
 'mercedes-benz-gla-250-2016',
 // December 3: explicitly approved public inventory entries.
 'nissan-sentra-sv-2017',
 'ford-edge-sel-awd-2017',
 'volvo-xc90-2020',
 'mercedes-benz-gla-250-4matic-2017',
 'ford-explorer-2015',
 // December 13: owner-approved listings linked only by their public slugs.
 'kia-optima-lx-2016',
 'nissan-versa-sv-2013',
 'ford-fusion-hybrid-2011',
 'volvo-xc90-t6-2017',
 'hyundai-elantra-gls-2013',
 'volvo-s60-t5-2013',
 'kia-optima-ex-2014',
 'nissan-versa-sv-2016',
] as const;
const slugEntries:Publication[]=approvedInventorySlugs.map(slug=>({
 slug,inventorySlug:slug,enabled:true,
 photoSources:vehicleCatalogue.find(v=>v.slug===slug)!.photos.map(p=>p.src),
}));
// Confirmed by owner and scoped to catalogue display. A sold display can
// precede final financial closeout without recording a fictitious sale price.
const reviewedState: Partial<Record<string, NonNullable<Publication['reviewedState']>>> = {
  "hyundai-elantra-eco-2018": "sold",
  "ford-edge-titanium-2018": "sold",
  "ford-explorer-2015": "sold",
  "mercedes-benz-gla-250-4matic-2017": "sold",
  "volvo-s60-t5-2013": "coming-soon",
  "ford-escape-2014": "coming-soon",
  "honda-civic-dx-vp-2010": "coming-soon",
  "kia-optima-ex-2014": "coming-soon",
  "nissan-versa-sv-2016": "coming-soon",
  "volvo-xc90-2020": "coming-soon",
  "mercedes-benz-gla-250-2016": "coming-soon",
  "hyundai-elantra-gls-2013": "coming-soon",
  "ford-escape-se-2016": "coming-soon",
  "nissan-versa-sr-2020": "coming-soon",
  "kia-optima-lx-2016": "available",
  "nissan-versa-sv-2013": "available",
  "ford-fusion-hybrid-2011": "available",
  "volvo-xc90-t6-2017": "available",
  "jeep-wrangler-2017": "available",
  "toyota-c-hr-xle-2018": "available",
  "ford-edge-sel-awd-2017": "available"
};
const ownerPublicAsk: Partial<Record<string, number>> = {
  "toyota-c-hr-xle-2018": 1150000,
  "volvo-xc90-t6-2017": 1080000
};
export const publicationManifest:readonly Publication[]=vehicleCatalogue.flatMap(vehicle=>
 [...legacyManifest,...slugEntries].filter(entry=>entry.slug===vehicle.slug).map(entry=>({
  ...entry, reviewedState:reviewedState[entry.slug], ownerPublicAsk:ownerPublicAsk[entry.slug],
  photoSources:vehicle.photos.map(photo=>photo.src),
 }))
);

export function publishedVehicleForInvestment(id:string,catalogueSlug?:string|null) {
 const entry=publicationManifest.find(p=>p.enabled&&(p.vehicleId?p.vehicleId===id:p.inventorySlug===catalogueSlug));
 if(!entry||catalogueSlug&&catalogueSlug!==entry.slug)return undefined;
 return vehicleCatalogue.find(v=>v.slug===entry.slug);
}
