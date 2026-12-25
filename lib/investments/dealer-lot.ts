import type { CatalogueVehicle } from '../../data/vehicle-catalogue.ts';
import { projectCatalogue, validPublicPrice, type Publication, type PublicInventoryRow } from '../vehicles/publication.ts';

export const LOT_CAPACITY = 40;
export const DEFAULT_MINIMUM = 20;
export type DealerInventoryRow=PublicInventoryRow & {title:string};
export type DealerPhoto={id:string;vehicle_id:string};
export type DealerCar={
  id:string;slug:string|null;title:string;bodyStyle:string|null;color:string|null;
  price:number|null;facts:{label:string;value:string}[];
  photos:{src:string;caption:string;private:boolean}[];photoNotice?:string;
};
export type DealerStock={cars:DealerCar[];notReady:number;excluded:number};
const factLabels=new Set(['Año','Marca','Modelo','Versión','Millaje','Millaje reportado','Exterior','Interior','Motor','Combustible','Transmisión','Tracción','Carrocería']);
const readyStates=new Set(['listed','purchased','repairing']);
// Exact unit evidence reviewed for the private stock view (CARFAX captures,
// Dec 24–25 and original unit photos). Not wholesale/public catalogue changes.
const currentMileage:Readonly<Record<string,string>>={
 'toyota-camry-hybrid-se-2019':'193,876 mi',
 'subaru-forester-2015':'131,527 mi',
 'subaru-impreza-2016':'127,000 mi',
 'ford-edge-2021':'148,214 mi',
};
const archivedExterior:Readonly<Record<string,string>>={'jeep-wrangler-2017':'Negro','mercedes-benz-gla-250-2016':'Gris grafito'};
const originalUnitPhotos:Readonly<Record<string,string>>={'jeep-wrangler-2017':'/vehicles/jeep-wrangler-2017/portada-original-20261213.webp'};
const neutralPrepared='/vehicles/_dealerpass/fotos-en-preparacion.svg';

// No catalogue fallback is used: callers must supply fresh verified inventory.
// Exact matches (ID or slug, never fuzzy model matching) preserve the owner-reviewed
// availability overrides, including the held Explorer. Newly listed internal cars
// need not have a public listing to count toward available stock.
export function dealerStock(rows:readonly DealerInventoryRow[],approved:readonly CatalogueVehicle[],manifest:readonly Publication[],photos:readonly DealerPhoto[]=[]):DealerStock {
 const projected=new Map(projectCatalogue(approved,manifest,rows).map(v=>[v.slug,v]));
 const privatePhotos=new Map<string,DealerPhoto[]>();
 for(const photo of photos) {
   const list=privatePhotos.get(photo.vehicle_id)??[];
   if(list.length<8) list.push(photo);
   privatePhotos.set(photo.vehicle_id,list);
 }
 const cars:DealerCar[]=[];
 let notReady=0,excluded=0;
 const seen=new Set<string>();
 for(const row of rows) {
   if(seen.has(row.id))continue;
   seen.add(row.id);
   const matches=manifest.filter(p=>p.enabled&&(p.vehicleId===row.id||!!row.catalogue_slug&&p.inventorySlug===row.catalogue_slug));
   const exact=matches.length===1&&(!row.catalogue_slug||matches[0].slug===row.catalogue_slug)?matches[0]:null;
   const display=exact?projected.get(exact.slug):undefined;
   if(row.status==='sold'||exact?.reviewedState==='sold') continue;
   if(matches.length && (!display || display.availability!=='available')) {
     if(readyStates.has(row.status))notReady++;
     if(row.status==='listed')excluded++;
     continue;
   }
   // If a row is not an approved public record, the owner may still mark it
   // En venta in the private inventory. Pending purchases/repairs do not park.
   if(!display && row.status!=='listed') {
     if(readyStates.has(row.status))notReady++;
     continue;
   }
   const source=exact?approved.find(v=>v.slug===exact.slug):undefined;
   const facts=(source?.specs??[]).filter(([label,value])=>factLabels.has(label)&&!!value.trim()).map(([label,value])=>({label,value}));
   if(source&&currentMileage[source.slug]) {
     for(let i=facts.length-1;i>=0;i--)if(facts[i].label.startsWith('Millaje'))facts.splice(i,1);
     facts.push({label:'Millaje reportado (CARFAX)',value:currentMileage[source.slug]});
   }
   if(source&&archivedExterior[source.slug]&&!facts.some(f=>f.label==='Exterior'))facts.push({label:'Exterior',value:archivedExterior[source.slug]});
   const publicPhotos=source&&!source.referenceImage?source.photos.filter(p=>p.src.startsWith('/vehicles/')&&p.src!==neutralPrepared).map(p=>({...p,private:false})):[];
   if(source&&originalUnitPhotos[source.slug]&&!publicPhotos.length)publicPhotos.push({src:originalUnitPhotos[source.slug],caption:'Foto original archivada de esta unidad',private:false});
   const attached=(privatePhotos.get(row.id)??[]).map(p=>({src:'/api/investments/photo?id='+encodeURIComponent(p.id),caption:'Foto archivada en expediente',private:true}));
   cars.push({id:row.id,slug:exact?.slug??null,title:source?.title??row.title,
     bodyStyle:source?.bodyStyle??null,color:facts.find(f=>f.label==='Exterior')?.value??null,
     price:validPublicPrice(row.asking_cents)?row.asking_cents:display?.price??null,facts,
     photos:[...publicPhotos,...attached].slice(0,12),...(publicPhotos.length&&source?.photoNotice&&!source.photoNotice.includes('preparación')?{photoNotice:source.photoNotice}:{})});
 }
 cars.sort((a,b)=>a.title.localeCompare(b.title,'es-US',{numeric:true})||a.id.localeCompare(b.id));
 return {cars,notReady,excluded};
}
export const validMinimum=(value:unknown):value is number=>typeof value==='number'&&Number.isInteger(value)&&value>=1&&value<=LOT_CAPACITY;
export function lotSummary(count:number,minimum:number=DEFAULT_MINIMUM) {
 const stock=Number.isSafeInteger(count)&&count>=0?count:0;
 const target=validMinimum(minimum)?minimum:DEFAULT_MINIMUM;
 const occupied=Math.min(LOT_CAPACITY,stock);
 const empty=LOT_CAPACITY-occupied;
 const shortage=Math.max(0,target-stock);
 return {stock,target,occupied,empty,shortage,spare:Math.max(0,empty-shortage),overflow:Math.max(0,stock-LOT_CAPACITY),percent:Math.round(100*occupied/LOT_CAPACITY)};
}
export function lotSlots(cars:readonly DealerCar[],minimum:number) {
 const {shortage}=lotSummary(cars.length,minimum);
 return Array.from({length:LOT_CAPACITY},(_,index)=>({number:index+1,car:cars[index]??null,kind:cars[index]?'occupied' as const:index<cars.length+shortage?'required' as const:'spare' as const}));
}
