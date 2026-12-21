import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { vehicleCatalogue as base } from '../data/vehicle-catalogue.ts';
import { presentedVehicleCatalogue as publicInput } from '../data/vehicle-presentation.ts';
import { editedGalleries } from '../data/vehicle-edited-galleries.ts';
import { projectCatalogue, validCatalogueResponse } from '../lib/vehicles/publication.ts';

test('presentation galleries replace the full photographed series without modifying inventory data',()=>{
 assert.deepEqual(publicInput.map(x=>x.slug),base.map(x=>x.slug));
 const seen=new Set<string>();
 for(const [i,row] of publicInput.entries()) {
  const old=base[i];const set=editedGalleries[old.slug];
  assert.equal(row.title,old.title);assert.equal(row.price,old.price);
  assert.deepEqual(row.specs,old.specs);assert.equal(row.bodyStyle,old.bodyStyle);
  if(!set){
   assert.equal(row.photos.length,1);
   assert.ok(!row.referenceImage&&!row.originalPhotos);
   assert.doesNotMatch(row.photos[0].caption,/foto(grafía)? original/i);
   if(row.photos[0].src.endsWith('.svg')) assert.match(row.photoNotice??'',/portada no muestra el vehículo/);
   else assert.match(row.photoNotice??'',/edición de presentación/);
   continue;
  }
  assert.equal(row.photos.length,set.length);
  assert.deepEqual(row.photos,set);
  assert.match(row.photoNotice??'',/edición de presentación/);
  assert.equal(row.referenceImage,undefined);assert.equal(row.originalPhotos,undefined);
  for(const [n,photo] of row.photos.entries()){
   const slot=String(n+1).padStart(2,'0');
   const dec19 = ['kia-forte-lxs-2019','toyota-camry-hybrid-se-2019','toyota-prius-iv-2010','nissan-rogue-s-2018'].includes(old.slug);
   assert.equal(photo.src,dec19 ? `/vehicles/${old.slug}/presentacion-20261219-${slot}.jpg` : `/vehicles/${old.slug}/presentacion-20261213-${slot}.webp`);
   const b=readFileSync(new URL('../public'+photo.src,import.meta.url));
   if (dec19) assert.deepEqual([...b.subarray(0,3)],[255,216,255]);
   else {
    assert.equal(b.toString('ascii',0,4),'RIFF');
    assert.equal(b.toString('ascii',8,12),'WEBP');
   }
   assert.ok(!b.includes(Buffer.from('EXIF'))&&!b.includes(Buffer.from('XMP ')));
   const id=createHash('sha256').update(b).digest('hex');
   assert.ok(!seen.has(id),'A published photograph was duplicated');
   seen.add(id);
  }
  const [sold]=projectCatalogue([row],[{slug:row.slug,inventorySlug:row.slug,enabled:true,photoSources:set.map(p=>p.src)}],[{id:'test-sold',catalogue_slug:row.slug,status:'sold',asking_cents:777000}]);
  assert.ok(validCatalogueResponse([sold]));
  assert.equal(sold.availability,'sold');assert.equal(sold.price,null);
 }
});
