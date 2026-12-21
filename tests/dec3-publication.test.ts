import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { vehicleCatalogue } from '../data/vehicle-catalogue.ts';
import { projectCatalogue, validCatalogueResponse, type Publication } from '../lib/vehicles/publication.ts';

const slugs = ['nissan-sentra-sv-2017', 'ford-edge-sel-awd-2017', 'volvo-xc90-2020', 'mercedes-benz-gla-250-4matic-2017', 'ford-explorer-2015'];
const listings = slugs.map(slug => vehicleCatalogue.find(v => v.slug === slug)!);
const photoNames = [
  ['portada', 'trasera', 'interior', 'asientos'],
  ['galeria-unidad-01-20261213','galeria-unidad-02-20261213','galeria-unidad-03-20261213','galeria-unidad-04-20261213'],
  ['referencia-wikimedia'], ['portada', 'trasera', 'interior', 'asientos'], ['portada'],
];
const manifest: Publication[] = listings.map(v => ({slug:v.slug, inventorySlug:v.slug, enabled:true, photoSources:v.photos.map(p => p.src)}));
const inventory = slugs.map((slug, i) => ({
  id: 'internal-test-' + i, catalogue_slug: slug, status: 'purchased',
  asking_cents: i === 1 ? 650000 : null, purchase_cents: 123456, notes: 'private note',
}));

test('December vehicles use exact slugs, approved public specifications and no invented prices', () => {
  assert.deepEqual(vehicleCatalogue.filter(v=>slugs.includes(v.slug)).map(v => v.slug), slugs);
  assert.deepEqual(listings.map(v => v.specs.find(([k]) => k === 'Millaje')?.[1]), ['180.197 mi','85.717 mi','161.912 mi','100.852 mi','135.000 mi']);
  assert.deepEqual(listings.map(v => v.price), [null,650000,null,null,null]);
  assert.match(listings[0].description, /tablero está por confirmar/);
  assert.match(listings[1].description, /tablero mostraba 85.717 millas el 2 de diciembre/);
  assert.doesNotMatch(listings[4].title, /XLT/);
  for (const car of listings) {
    assert.doesNotMatch(JSON.stringify(car), /[A-HJ-NPR-Z0-9]{17}|check engine|título limpio|sin accidentes|purchase_cents|asking_cents|API\/investments/i);
  }
});

test('December publication reads the existing live status and price, fails closed without an exact row', () => {
  const published=projectCatalogue(vehicleCatalogue,manifest,inventory);
  assert.deepEqual(published.map(v=>v.availability), slugs.map(()=>'coming-soon'));
  assert.deepEqual(published.map(v=>v.price), [null,650000,null,null,null]);
  assert.ok(validCatalogueResponse(published));
  assert.doesNotMatch(JSON.stringify(published),/internal-test|private note|inventorySlug|catalogue_slug|purchase_cents/);
  assert.ok(projectCatalogue(vehicleCatalogue,manifest,null).every(v=>v.availability==='unverified'&&v.price===null));
  const simulatedListed=inventory.map(row=>({...row,status:'listed'}));
  assert.deepEqual(projectCatalogue(vehicleCatalogue,manifest,simulatedListed).map(v=>v.availability),['unverified','available','unverified','unverified','unverified']);
  assert.ok(projectCatalogue(vehicleCatalogue,manifest,inventory.map(row=>({...row,status:'sold'}))).every(v=>v.availability==='sold'&&v.price===null));
  const source=readFileSync(new URL('../lib/vehicles/publication-registry.ts',import.meta.url),'utf8');
  assert.match(source,/inventorySlug:slug/);
  for(const slug of slugs) assert.ok(source.includes("'"+slug+"'"));
  assert.doesNotMatch(source,/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f-]{23}/);
});

test('December public photo order, provenance and routes match approved assets', () => {
  for (const [i,car] of listings.entries()) {
    assert.deepEqual(car.photos.map(p=>p.src),photoNames[i].map(name=>'/vehicles/'+car.slug+'/'+name+'.webp'));
    const route=readFileSync(new URL('../app/vehiculos/'+car.slug+'/page.tsx',import.meta.url),'utf8');
    assert.ok(route.includes('const slug = "'+car.slug+'"'));
    assert.match(route,/publicVehicleMetadata\(slug,/);
    assert.match(route,/<VehicleDetail slug=\{slug\}/);
    if(i===0) {
      assert.match(car.photoNotice??'',/fondo editado/);
      assert.ok(!car.originalPhotos && !car.referenceImage);
    } else if(i===1) {
      assert.ok(car.originalPhotos && !car.referenceImage);
      assert.match(car.photos[0].caption,/Fotografía original de esta unidad/);
    } else if(i===3) {
      assert.ok(!car.referenceImage);
      assert.match(car.photoNotice??'',/Imágenes de presentación/);
      assert.doesNotMatch(route,/Fotos de esta unidad pendientes/);
    } else if(i===2) {
      assert.ok(car.referenceImage);
      assert.match(car.photoNotice??'',/no corresponde a esta unidad/);
      assert.match(route,/foto de referencia/);
    } else {
      assert.ok(car.originalPhotos && !car.referenceImage);
      assert.match(car.photos[0].caption,/Fotografía original de esta unidad/);
    }
  }
});
