import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { vehicleCatalogue } from '../data/vehicle-catalogue.ts';
import { defaultCatalogueFilters, filterCatalogue } from '../lib/vehicles/catalogue.ts';
import { projectCatalogue, publicPrice, type Publication } from '../lib/vehicles/publication.ts';

const slugs = ['kia-optima-lx-2016','nissan-versa-sv-2013','ford-fusion-hybrid-2011'];
const cars = slugs.map(slug=>vehicleCatalogue.find(v=>v.slug===slug)!);

test('new owner-approved catalog entries are original-photo previews without invented prices or mileage',()=>{
  assert.deepEqual(vehicleCatalogue.filter(v=>slugs.includes(v.slug)).map(v=>v.slug),slugs);
  assert.deepEqual(cars.map(v=>v.specs.find(([k])=>k==='Millaje')?.[1]),['108.588 mi','150.119 mi','133.336 mi']);
  assert.deepEqual(cars.map(v=>v.price),[null,null,null]);
  const byMileage=filterCatalogue(vehicleCatalogue,{...defaultCatalogueFilters,sort:'mileage-asc'}).filter(v=>slugs.includes(v.slug));
  assert.deepEqual(byMileage.map(v=>v.slug),[slugs[0],slugs[2],slugs[1]]);
  const manifest:Publication[]=cars.map(v=>({slug:v.slug,inventorySlug:v.slug,enabled:true,photoSources:v.photos.map(p=>p.src)}));
  const rows=slugs.map((slug,i)=>({id:'private-fixture-'+i,catalogue_slug:slug,status:'purchased',asking_cents:null}));
  const projected=projectCatalogue(cars,manifest,rows);
  assert.deepEqual(projected.map(v=>v.availability),['coming-soon','coming-soon','coming-soon']);
  assert.deepEqual(projected.map(publicPrice),Array(3).fill('Precio por confirmar'));
  assert.ok(projectCatalogue(cars,manifest,null).every(v=>v.availability==='unverified'&&v.price===null));
  assert.doesNotMatch(JSON.stringify(projected),/private-fixture|catalogue_slug|vehicleId/);
});

test('catalog covers use safe same-unit photos without reference-image badges or metadata',()=>{
  const versa=vehicleCatalogue.find(v=>v.slug==='nissan-versa-sr-2020')!;
  for(const car of [versa,...cars]){
    assert.ok(car.originalPhotos);
    assert.ok(!car.referenceImage);
    assert.equal(car.photos.length,car===versa?1:4);
    assert.match(car.photos[0].caption,/Fotografía original/);
    assert.equal(car.photos[0].src,'/vehicles/'+car.slug+(car===versa?'/portada-original-20261213.webp':'/galeria-unidad-01-20261213.webp'));
    const bytes=readFileSync(new URL('../public'+car.photos[0].src,import.meta.url));
    assert.equal(bytes.toString('ascii',0,4),'RIFF');
    assert.equal(bytes.toString('ascii',8,12),'WEBP');
    assert.ok(!bytes.includes(Buffer.from('EXIF')) && !bytes.includes(Buffer.from('XMP ')));
    const route=readFileSync(new URL('../app/vehiculos/'+car.slug+'/page.tsx',import.meta.url),'utf8');
    assert.match(route,/generateMetadata/);
    assert.match(route,/VehicleDetail/);
  }
  const chr=vehicleCatalogue.find(v=>v.slug==='toyota-c-hr-xle-2018')!;
  assert.match(chr.photos[0].src,/original\.webp$/);
  assert.match(chr.photos[1].caption,/fondo industrial editado/);
});
