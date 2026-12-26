import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dealerStock,lotSlots,lotSummary,validMinimum,DEFAULT_MINIMUM, type DealerCar, type DealerInventoryRow} from '../lib/investments/dealer-lot.ts';
import {presentedVehicleCatalogue} from '../data/vehicle-presentation.ts';
import type {Publication} from '../lib/vehicles/publication.ts';
const availableSlugs=['kia-forte-lxs-2019','subaru-impreza-2016','nissan-rogue-s-2018','kia-optima-ex-2014','hyundai-elantra-gls-2013','jeep-wrangler-2017','ford-fusion-hybrid-2011','kia-optima-lx-2016','nissan-versa-sv-2013','toyota-camry-hybrid-se-2019','toyota-prius-iv-2010','ford-escape-se-2016','subaru-forester-2015','ford-edge-2021','mercedes-benz-gla-250-2016','volvo-xc90-t6-2017'];
const heldSlug='ford-explorer-xlt-2013';
const soldSlug='nissan-versa-sr-2020';
const testSlugs=[...availableSlugs,heldSlug,soldSlug];
const manifest:Publication[]=testSlugs.map(slug=>({slug,inventorySlug:slug,enabled:true,photoSources:presentedVehicleCatalogue.find(v=>v.slug===slug)!.photos.map(p=>p.src),...(slug===heldSlug?{reviewedState:'coming-soon' as const}:{})}));
const rows:DealerInventoryRow[]=testSlugs.map((slug,i)=>({id:'id-'+i,title:slug,catalogue_slug:slug,status:slug===soldSlug?'sold':'listed',asking_cents:499500}));
test('current inventory occupancy 16, target 20, exactly 4 red and 20 neutral',()=>{
 const stock=dealerStock(rows,presentedVehicleCatalogue,manifest);
 assert.equal(stock.cars.length,16);assert.equal(stock.excluded,1);
 assert.deepEqual(lotSummary(stock.cars.length,20),{stock:16,target:20,occupied:16,empty:24,shortage:4,spare:20,overflow:0,percent:40});
 const slots=lotSlots(stock.cars,20);assert.equal(slots.length,40);
 for(const [kind,count] of [['occupied',16],['required',4],['spare',20]] as const)assert.equal(slots.filter(s=>s.kind===kind).length,count);
 assert.ok(stock.cars.every(c=>c.slug!==heldSlug&&c.slug!==soldSlug));
});
test('selling a car frees one stall, increases red shortfall; a new listed car fills it',()=>{
 const sold=rows.map((row,i)=>i===0?{...row,status:'sold'}:row);
 let stock=dealerStock(sold,presentedVehicleCatalogue,manifest);
 assert.equal(lotSummary(stock.cars.length,20).shortage,5);
 stock=dealerStock([...sold,{id:'new',title:'New listed sedan 2027',catalogue_slug:null,status:'listed',asking_cents:250000}],presentedVehicleCatalogue,manifest,[{id:'photo-id',vehicle_id:'new'}]);
 const newCar=stock.cars.find(c=>c.id==='new')!;
 assert.equal(stock.cars.length,16);assert.equal(newCar.color,null);assert.equal(newCar.photos[0].src,'/api/investments/photo?id=photo-id');assert.equal(lotSummary(stock.cars.length,20).shortage,4);
});
test('target math handles 0, full, overflow, and invalid settings',()=>{
 assert.equal(DEFAULT_MINIMUM,20);assert.equal(lotSummary(0,20).shortage,20);assert.equal(lotSummary(20,20).shortage,0);assert.equal(lotSummary(40,20).empty,0);assert.equal(lotSummary(43,20).overflow,3);
 assert.equal(lotSummary(16,99).target,20);assert.equal(validMinimum(0),false);assert.equal(validMinimum(40),true);assert.equal(validMinimum(2.5),false);
 const cars=Array.from({length:43},(_,i)=>({id:String(i)} as DealerCar));assert.equal(lotSlots(cars,20).length,40);
});
test('Forester visual uses recorded blue and uses exact reviewed photos',()=>{
 const stock=dealerStock(rows,presentedVehicleCatalogue,manifest);
 const forester=stock.cars.find(c=>c.slug==='subaru-forester-2015')!;
 assert.equal(forester.color,'Azul');assert.ok(forester.photos.length>0);assert.ok(forester.photos.every(p=>p.src.includes('/subaru-forester-2015/')));
 assert.equal(forester.facts.find(f=>f.label==='Millaje reportado (CARFAX)')?.value,'131,527 mi');
 const jeep=stock.cars.find(c=>c.slug==='jeep-wrangler-2017')!;
 assert.equal(jeep.color,'Negro');assert.ok(jeep.photos[0].src.endsWith('portada-original-20261213.webp'));
 assert.ok(!stock.cars.some(c=>'purchase_cents' in c||'vin' in c||'notes' in c));
});
test('owner authorization occurs before inventory query; no profile or inventory writes',()=>{
 const code=readFileSync(new URL('../app/mi-cuenta/inversiones/mi-dealer/page.tsx',import.meta.url),'utf8');
 assert.ok(code.indexOf('if(!isAdminRole(profile?.role))')<code.indexOf("from('investment_vehicles')"));
 assert.match(code,/user\?\.email_confirmed_at/);assert.match(code,/force-dynamic/);assert.doesNotMatch(code,/\.(?:upsert|insert|update|delete)\(/);
 assert.doesNotMatch(code,/select\('\*'\)/);
});

test('3D campus provides 40 unique, valid projected spaces in two distinct courts',async()=>{
 const {CAMPUS_BAYS}=await import('../components/investments/dealer-campus-assets.ts');
 assert.equal(CAMPUS_BAYS.length,40);
 assert.deepEqual(CAMPUS_BAYS.map(b=>b.number),Array.from({length:40},(_,i)=>i+1));
 assert.deepEqual(['A','B','C','D'].map(sector=>CAMPUS_BAYS.filter(b=>b.sector===sector).length),[8,8,12,12]);
 assert.ok(CAMPUS_BAYS.every(b=>b.x-b.width/2>=0&&b.x+b.width/2<=100&&b.y-b.height/2>=0&&b.y+b.height/2<=100));
 assert.equal(CAMPUS_BAYS.filter(b=>b.angle===0).length,16);
});
test('3D aerial and frontal assets are scoped to verified stock paint and model',async()=>{
 const {CAR_SPRITES}=await import('../components/investments/dealer-car-sprites.ts');
 const {CAR_FRONT_SPRITES}=await import('../components/investments/dealer-car-front-sprites.ts');
 const stock=dealerStock(rows,presentedVehicleCatalogue,manifest);
 for(const car of stock.cars){
   const slug=car.slug!;
   assert.equal(CAR_SPRITES[slug].color,car.color);
   assert.equal(CAR_FRONT_SPRITES[slug].color,car.color);
   assert.match(CAR_SPRITES[slug].src,/^data:image\/webp;base64,/);
   assert.match(CAR_FRONT_SPRITES[slug].src,/^data:image\/webp;base64,/);
 }
 assert.equal(Object.keys(CAR_SPRITES).length,16);
});

test('V4 measured painted parking hitboxes do not overlap',async()=>{
 const {CAMPUS_BAYS,CAMPUS_ASPECT}=await import('../components/investments/dealer-campus-assets.ts');
 assert.equal(CAMPUS_ASPECT,'1338 / 1176');
 for(let i=0;i<CAMPUS_BAYS.length;i++)for(let j=i+1;j<CAMPUS_BAYS.length;j++){
  const a=CAMPUS_BAYS[i],b=CAMPUS_BAYS[j];
  assert.ok(Math.abs(a.x-b.x)>=(a.width+b.width)/2-0.0001 || Math.abs(a.y-b.y)>=(a.height+b.height)/2-0.0001, `overlap: ${a.number}, ${b.number}`);
 }
});
