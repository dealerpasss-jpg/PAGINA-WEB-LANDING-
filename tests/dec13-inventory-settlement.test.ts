import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { vehicleCatalogue } from '../data/vehicle-catalogue.ts';
import { photoCredits } from '../data/photo-credits.ts';
import { filterCatalogue, defaultCatalogueFilters } from '../lib/vehicles/catalogue.ts';
import { projectCatalogue, validCatalogueResponse, type Publication } from '../lib/vehicles/publication.ts';

test('confirmed sale can be shown without a fabricated closing amount',()=>{
 const car=vehicleCatalogue.find(v=>v.slug==='hyundai-elantra-eco-2018')!;
 const release:Publication={slug:car.slug,inventorySlug:car.slug,enabled:true,photoSources:car.photos.map(p=>p.src),reviewedState:'sold'};
 const row={id:'private-id',catalogue_slug:car.slug,status:'listed',asking_cents:680000,sale_cents:null};
 for(const rows of [null,[row],[]]) {
  const [a]=projectCatalogue(vehicleCatalogue,[release],rows);
  assert.equal(a.availability,'sold');assert.equal(a.price,null);
  assert.doesNotMatch(JSON.stringify(a),/private-id|sale_cents|680000/);
 }
});
test('a reviewed available listing can take price inquiries without offering a made-up price',()=>{
 const car=vehicleCatalogue.find(v=>v.slug==='kia-optima-lx-2016')!;
 const release:Publication={slug:car.slug,inventorySlug:car.slug,enabled:true,photoSources:car.photos.map(p=>p.src),reviewedState:'available'};
 const row={id:'private-id',catalogue_slug:car.slug,status:'purchased',asking_cents:null};
 const [a]=projectCatalogue(vehicleCatalogue,[release],[row]);
 assert.equal(a.availability,'available');assert.equal(a.price,null);assert.equal(a.priceOnRequest,true);
 assert.ok(validCatalogueResponse([a]));
 assert.ok(!validCatalogueResponse([{...a,priceOnRequest:undefined}]));
 assert.equal(projectCatalogue(vehicleCatalogue,[release],[])[0].availability,'unverified');
 assert.equal(projectCatalogue(vehicleCatalogue,[release],[{...row,status:'sold'}])[0].availability,'sold');
 assert.equal(projectCatalogue(vehicleCatalogue,[release],[{...row,status:'repairing'}])[0].availability,'coming-soon');
});
test('all new reference-image vehicles are marked and licensed with public paths',()=>{
 const refs=['honda-civic-dx-vp-2010','volvo-s60-t5-2013','nissan-versa-sv-2016','volvo-xc90-2020'];
 const cards=refs.map(slug=>vehicleCatalogue.find(v=>v.slug===slug)!);
 for(const c of cards){
  assert.equal(c.referenceImage,true);assert.match(c.photoNotice??'',/no corresponde a esta unidad/i);
  const asset=c.photos[0].src;
  assert.match(asset,/referencia-wikimedia/);assert.ok(existsSync('public'+asset));
  const bytes=readFileSync('public'+asset);
  assert.ok(!bytes.includes(Buffer.from('EXIF'))&&!bytes.includes(Buffer.from('XMP ')));
  assert.match(photoCredits[asset].sourceUrl,/^https:\/\/commons.wikimedia.org/);
  assert.match(photoCredits[asset].licenseUrl,/^https:\/\/creativecommons.org/);
  assert.ok(existsSync('app/vehiculos/'+c.slug+'/page.tsx'));
 }
 const projected=projectCatalogue(cards,cards.map(c=>({slug:c.slug,inventorySlug:c.slug,enabled:true,photoSources:c.photos.map(p=>p.src),reviewedState:'coming-soon'})),null);
 assert.ok(projected.every(card=>card.price===null&&card.availability==='coming-soon'));
});
test('the storefront puts available cars first and sold cars last',()=>{
 const [a,b,c,d]=vehicleCatalogue;
 const cars=[{...a,availability:'sold' as const},{...b,availability:'unverified' as const},{...c,availability:'available' as const},{...d,availability:'coming-soon' as const}];
 assert.deepEqual(filterCatalogue(cars,defaultCatalogueFilters).map(v=>v.slug),[c.slug,d.slug,b.slug,a.slug]);
});

test('the archived gray Optima photos replace the preview image without changing availability',()=>{
 const a=vehicleCatalogue.find(v=>v.slug==='kia-optima-ex-2014')!;
 assert.ok(a.originalPhotos&&!a.referenceImage);
 assert.equal(a.photos.length,4);
 for(const f of a.photos){
  assert.match(f.src,/galeria-unidad/);
  const bits=readFileSync('public'+f.src);
  assert.ok(!bits.includes(Buffer.from('EXIF'))&&!bits.includes(Buffer.from('XMP ')));
 }
 const [projected]=projectCatalogue([a],[{slug:a.slug,inventorySlug:a.slug,enabled:true,photoSources:a.photos.map(f=>f.src),reviewedState:'coming-soon'}],null);
 assert.equal(projected.availability,'coming-soon');
 assert.equal(projected.price,null);
});
