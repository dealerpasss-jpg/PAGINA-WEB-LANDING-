import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { vehicleCatalogue } from '../data/vehicle-catalogue.ts';
import { projectCatalogue, publicPrice, type Publication } from '../lib/vehicles/publication.ts';

const slugs=['volvo-xc90-t6-2017','hyundai-elantra-gls-2013'];
const cars=slugs.map(slug=>vehicleCatalogue.find(v=>v.slug===slug)!);
test('two new buy-ins are previews, with no fabricated asking price or sale availability',()=>{
 const allowList:Publication[]=cars.map(v=>({slug:v.slug,inventorySlug:v.slug,enabled:true,photoSources:v.photos.map(p=>p.src)}));
 const output=projectCatalogue(cars,allowList,slugs.map(slug=>({id:'test-id-'+slug,catalogue_slug:slug,status:'purchased',asking_cents:null})));
 assert.deepEqual(output.map(v=>v.availability),['coming-soon','coming-soon']);
 assert.deepEqual(output.map(publicPrice),['Precio por confirmar','Precio por confirmar']);
 assert.doesNotMatch(JSON.stringify(output),/test-id|catalogue_slug|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f-]{23}/);
});
test('Jeep, XC90 and Elantra select metadata-free actual photos and no reference badges',()=>{
 for(const v of [...cars,vehicleCatalogue.find(v=>v.slug==='jeep-wrangler-2017')!]){
   assert.ok(v.originalPhotos&&!v.referenceImage);
   assert.equal(v.photos.length,v.slug==='jeep-wrangler-2017'?1:4);
   assert.equal(v.photos[0].src,'/vehicles/'+v.slug+(v.slug==='jeep-wrangler-2017'?'/portada-original-20261213.webp':'/galeria-unidad-01-20261213.webp'));
   assert.match(v.photos[0].caption,/Fotografía original de esta unidad/);
   const bytes=readFileSync(new URL('../public'+v.photos[0].src,import.meta.url));
   assert.equal(bytes.toString('ascii',8,12),'WEBP');
   assert.ok(!bytes.includes(Buffer.from('EXIF'))&&!bytes.includes(Buffer.from('XMP ')));
 }
});
