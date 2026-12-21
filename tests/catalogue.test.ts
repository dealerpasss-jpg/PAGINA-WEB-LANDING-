import test from 'node:test';
import assert from 'node:assert/strict';
import { vehicleCatalogue } from '../data/vehicle-catalogue.ts';
import { defaultCatalogueFilters, filterCatalogue, readCatalogueFilters, vehicleBodyType } from '../lib/vehicles/catalogue.ts';

test('catalogue includes the approved November and December vehicles and preserves previous vehicle order', () => {
  assert.equal(vehicleCatalogue.length, 33);
  assert.deepEqual(vehicleCatalogue.slice(0,5).map(v=>v.slug),['kia-forte-lxs-2019','toyota-camry-hybrid-se-2019','toyota-prius-iv-2010','nissan-rogue-s-2018','mazda6-grand-touring-2016']);
  assert.deepEqual(vehicleCatalogue.slice(4,20).filter(v=>!['toyota-c-hr-xle-2018','honda-civic-dx-vp-2010','nissan-versa-sr-2020','audi-a4-premium-2017','volvo-s60-inscription-2019','jeep-wrangler-2017','ford-escape-2014','mercedes-benz-gla-250-2016'].includes(v.slug)).slice(1).map(v=>v.slug),['hyundai-elantra-eco-2018','ford-escape-se-2016','ford-edge-2021','ford-edge-titanium-2018','ford-explorer-xlt-2013','subaru-forester-2015','subaru-impreza-2016']);
  assert.deepEqual(filterCatalogue(vehicleCatalogue, defaultCatalogueFilters), vehicleCatalogue);
});
test('search is accent insensitive, case insensitive, and matches every word', () => {
  assert.equal(filterCatalogue(vehicleCatalogue, { ...defaultCatalogueFilters, query: '  FORD blanco  ' }).length, 2);
  assert.equal(filterCatalogue(vehicleCatalogue, { ...defaultCatalogueFilters, query: 'automatica' }).length, 7);
  assert.equal(filterCatalogue(vehicleCatalogue, { ...defaultCatalogueFilters, query: '2016 subaru' })[0].slug, 'subaru-impreza-2016');
});
test('make combines with search and unknown matches remain honest empty results', () => {
  assert.equal(filterCatalogue(vehicleCatalogue, { ...defaultCatalogueFilters, make: 'Subaru' }).length, 2);
  assert.equal(filterCatalogue(vehicleCatalogue, { ...defaultCatalogueFilters, make: 'Ford', query: 'Subaru' }).length, 0);
  assert.equal(filterCatalogue(vehicleCatalogue, { ...defaultCatalogueFilters, make: 'Other' }).length, 0);
});
test('sort uses cents and numerical years/mileage without mutating source', () => {
  const order = vehicleCatalogue.map(vehicle => vehicle.slug);
  assert.equal(filterCatalogue(vehicleCatalogue, { ...defaultCatalogueFilters, sort: 'price-asc' })[0].price, 365000);
  assert.equal(filterCatalogue(vehicleCatalogue, { ...defaultCatalogueFilters, sort: 'price-desc' })[0].price, 1290000);
  assert.equal(filterCatalogue(vehicleCatalogue, { ...defaultCatalogueFilters, sort: 'year-desc' })[0].slug, 'ford-edge-2021');
  assert.equal(filterCatalogue(vehicleCatalogue, { ...defaultCatalogueFilters, sort: 'mileage-asc' })[0].slug, 'ford-escape-se-2016');
  const unknownSlugs=['volvo-s60-inscription-2019','jeep-wrangler-2017','ford-escape-2014','mercedes-benz-gla-250-2016','toyota-c-hr-xle-2018','honda-civic-dx-vp-2010','nissan-sentra-sv-2017','volvo-xc90-2020','mercedes-benz-gla-250-4matic-2017','ford-explorer-2015','kia-optima-lx-2016','nissan-versa-sv-2013','ford-fusion-hybrid-2011','volvo-xc90-t6-2017','hyundai-elantra-gls-2013','volvo-s60-t5-2013','kia-optima-ex-2014','nissan-versa-sv-2016'];
  const withUnknown=vehicleCatalogue.map(v=>v.slug==='volvo-s60-inscription-2019'?{...v,price:null}:v);
  assert.deepEqual(filterCatalogue(withUnknown, { ...defaultCatalogueFilters, sort: 'price-desc' }).slice(-unknownSlugs.length).map(v=>v.slug), unknownSlugs);
  assert.deepEqual(filterCatalogue(withUnknown, { ...defaultCatalogueFilters, sort: 'price-asc' }).slice(-unknownSlugs.length).map(v=>v.slug), unknownSlugs);
  assert.deepEqual(vehicleCatalogue.map(vehicle => vehicle.slug), order);
});
test('shared filter URLs validate sort and bound input length', () => {
  assert.deepEqual(readCatalogueFilters(new URLSearchParams()), defaultCatalogueFilters);
  assert.deepEqual(readCatalogueFilters(new URLSearchParams('marca=Ford&buscar=2016&orden=price-asc')), { query: '2016', make: 'Ford', sort: 'price-asc', availability:'', bodyType:'' });
  assert.equal(readCatalogueFilters(new URLSearchParams('orden=invalid')).sort, 'featured');
  assert.equal(readCatalogueFilters(new URLSearchParams({ buscar: 'a'.repeat(1000) })).query.length, 100);
});

test('body type classifies all approved listings and includes crossovers in SUV', () => {
  const byType = (tipo: string) => filterCatalogue(vehicleCatalogue, readCatalogueFilters(new URLSearchParams({tipo}))).map(v=>v.slug);
  const suvs = byType('suv');
  assert.deepEqual(suvs, [
    'nissan-rogue-s-2018',
    'jeep-wrangler-2017', 'ford-escape-2014', 'mercedes-benz-gla-250-2016',
    'ford-escape-se-2016', 'ford-edge-2021', 'ford-edge-titanium-2018',
    'ford-explorer-xlt-2013', 'subaru-forester-2015', 'toyota-c-hr-xle-2018',
    'ford-edge-sel-awd-2017', 'volvo-xc90-2020', 'mercedes-benz-gla-250-4matic-2017', 'ford-explorer-2015', 'volvo-xc90-t6-2017',
  ]);
  assert.equal(byType('Sedán').length, 16);
  assert.ok(byType('sedan').includes('honda-civic-dx-vp-2010'));
  assert.deepEqual(byType('hatchback'), ['toyota-prius-iv-2010','subaru-impreza-2016']);
  assert.equal(vehicleCatalogue.filter(v=>!vehicleBodyType(v)).length, 0);
});

test('body type composes with availability, make, search and canonical return URL', async () => {
  const {catalogueQuery,updateCatalogueParams} = await import('../lib/vehicles/catalogue.ts');
  const cars = vehicleCatalogue.map(v=>({...v,availability:v.slug==='ford-escape-2014'?'coming-soon' as const:'available' as const}));
  const params = new URLSearchParams('tipo=SUV&disponibilidad=available&marca=Ford&orden=year-desc&next=https://example.com');
  assert.deepEqual(filterCatalogue(cars,readCatalogueFilters(params)).map(v=>v.slug),[
    'ford-edge-2021', 'ford-edge-titanium-2018', 'ford-edge-sel-awd-2017', 'ford-escape-se-2016', 'ford-explorer-2015', 'ford-explorer-xlt-2013',
  ]);
  assert.equal(catalogueQuery(params),'marca=Ford&tipo=suv&disponibilidad=available&orden=year-desc');
  assert.equal(filterCatalogue(cars,readCatalogueFilters(updateCatalogueParams(params,'buscar','Edge'))).length,3);
  assert.equal(updateCatalogueParams(params,'tipo','').has('tipo'),false);
  assert.equal(readCatalogueFilters(new URLSearchParams('tipo=constructor')).bodyType,'');
  assert.equal(catalogueQuery(new URLSearchParams('tipo=//example.com')),'');
});

test('URL updates only treat featured as the sort default, never as search text', async () => {
  const { updateCatalogueParams, catalogueQuery } = await import('../lib/vehicles/catalogue.ts');
  const initial = new URLSearchParams('marca=Ford&orden=price-asc');
  const searched = updateCatalogueParams(initial, 'buscar', 'featured');
  assert.equal(searched.get('buscar'), 'featured');
  assert.equal(searched.get('orden'), 'price-asc');
  const resetSort = updateCatalogueParams(searched, 'orden', 'featured');
  assert.equal(resetSort.get('orden'), null);
  assert.equal(resetSort.get('buscar'), 'featured');
  assert.equal(initial.get('buscar'), null);
  assert.equal(catalogueQuery(new URLSearchParams('buscar=Ford&marca=Ford&orden=price-asc&next=https://example.com')), 'buscar=Ford&marca=Ford&orden=price-asc');
  assert.equal(catalogueQuery(new URLSearchParams('orden=invalid&next=//example.com')), '');
});

test('availability combines with make/search and URL returns while rejecting unknown states',async()=>{
 const {catalogueQuery,updateCatalogueParams}=await import('../lib/vehicles/catalogue.ts');
 const cars=vehicleCatalogue.map((v,i)=>({...v,availability:i<2?'coming-soon' as const:'available' as const}));
 const params=new URLSearchParams('disponibilidad=available&marca=Ford&buscar=blanco&orden=price-asc&next=https://evil.test');
 const filtered=filterCatalogue(cars,readCatalogueFilters(params));assert.equal(filtered.length,2);assert.ok(filtered.every(v=>v.availability==='available'));
 assert.equal(catalogueQuery(params),'buscar=blanco&marca=Ford&disponibilidad=available&orden=price-asc');
 assert.equal(readCatalogueFilters(new URLSearchParams('disponibilidad=constructor')).availability,'');
 assert.equal(updateCatalogueParams(params,'disponibilidad','').has('disponibilidad'),false);
 assert.equal(filterCatalogue(cars,{...defaultCatalogueFilters,availability:'sold'}).length,0);
 assert.equal(filterCatalogue([{...cars[0],availability:undefined}],{...defaultCatalogueFilters,availability:'unverified'}).length,1);
});
test('available related cars rank availability before make without mutating catalogue or inventing alternatives',async()=>{
 const {relatedVehicles}=await import('../lib/vehicles/catalogue.ts');
 const current={...vehicleCatalogue.find(v=>v.slug==='mazda6-grand-touring-2016')!,availability:'available' as const};
 const soon={...current,slug:'same-make-soon',availability:'coming-soon' as const};
 const available=vehicleCatalogue.slice(-3).map(v=>({...v,availability:'available' as const}));
 const source=[current,soon,...available];assert.deepEqual(relatedVehicles(source,current),available);assert.equal(source[1],soon);
 assert.deepEqual(relatedVehicles([current,soon],current),[soon]);
 assert.deepEqual(relatedVehicles(source,{...current,availability:'coming-soon'}),available);
});
