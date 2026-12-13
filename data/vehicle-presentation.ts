import { vehicleCatalogue as baseVehicleCatalogue, type CatalogueVehicle } from './vehicle-catalogue.ts';
import { editedGalleries } from './vehicle-edited-galleries.ts';

const preparedImage = '/vehicles/_dealerpass/fotos-en-preparacion.svg';
export const presentationNotice = 'Fotos de esta unidad con edición de presentación. Confirma su estado actual antes de comprar.';
export const missingPresentationNotice = 'Fotos de presentación en preparación. La portada no muestra el vehículo.';

// Retain only the explicitly edited legacy cover when a verified edited
// series has not yet replaced it. Camera originals and illustrative stock
// photos must not appear as a fallback in the public catalogue.
const editedLegacyCovers: Readonly<Partial<Record<string,string>>> = {
 'ford-escape-se-2016':'portada.webp',
 'ford-edge-2021':'portada.webp',
 'ford-edge-titanium-2018':'portada.webp',
 'ford-explorer-xlt-2013':'portada.webp',
 'subaru-forester-2015':'portada.webp',
 'subaru-impreza-2016':'portada.webp',
 'toyota-c-hr-xle-2018':'portada-industrial.webp',
};

// Only presentation assets are replaced. Identifiers, specs, prices and
// status projection remain unchanged; archival camera photos are retained.
export const presentedVehicleCatalogue: CatalogueVehicle[] = baseVehicleCatalogue.map(vehicle => {
 const series=editedGalleries[vehicle.slug];
 const legacyName=editedLegacyCovers[vehicle.slug];
 const legacy=legacyName ? vehicle.photos.find(photo=>photo.src.endsWith('/'+legacyName)) : undefined;
 const photos=series?.length ? series : legacy
  ? [{src:legacy.src, caption:'Portada en tres cuartos · foto de presentación de esta unidad'}]
  : [{src:preparedImage,caption:'Fotos en preparación. Esta portada no muestra la unidad.'}];
 const description=series?.length||legacy
  ? ( /original|referencia|portada|fotografías originales/i.test(vehicle.description)
   ? `${vehicle.title}. Explora las fotos de la unidad y consulta su disponibilidad actual.`
   : vehicle.description)
  : `${vehicle.title}. Consulta su disponibilidad actual. Las fotografías de presentación aún no están publicadas.`;
 return {...vehicle, photos, originalPhotos:undefined, referenceImage:undefined,
  photoNotice:series?.length||legacy ? presentationNotice : missingPresentationNotice, description};
});
