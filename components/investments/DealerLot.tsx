'use client';
import { useEffect, useRef, useState, useSyncExternalStore, useTransition } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { DEFAULT_MINIMUM, LOT_CAPACITY, lotSlots, lotSummary, validMinimum, type DealerCar, type DealerStock } from '@/lib/investments/dealer-lot';
import DealerCarArt from './DealerCarArt';
import styles from './dealer-lot.module.css';
import { CAMPUS_BAYS, CAMPUS_ASPECT } from './dealer-campus-assets';
import { CAR_SPRITES } from './dealer-car-sprites';


const preferenceKey='dealerpass:lot-minimum:v1';
const preferenceEvent='dealerpass:lot-minimum-changed';
function minimumSnapshot() {
 try {const value=Number(localStorage.getItem(preferenceKey));return validMinimum(value)?value:DEFAULT_MINIMUM;}catch{return DEFAULT_MINIMUM;}
}
function subscribeMinimum(callback:()=>void) {
 window.addEventListener('storage',callback);
 window.addEventListener(preferenceEvent,callback);
 return ()=>{window.removeEventListener('storage',callback);window.removeEventListener(preferenceEvent,callback);};
}
function money(cents:number|null) {
 return cents===null?'Por confirmar':new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:cents%100?2:0}).format(cents/100);
}
function stallCode(number:number){return String(number).padStart(2,'0');}
function TargetIcon(){return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/><path d="M12 1v4M12 19v4M1 12h4m14 0h4"/></svg>;}
function RefreshIcon(){return <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2 6M20 5v6h-6"/></svg>;}
type SpriteAsset={src:string;color:string};
let frontPromise:Promise<Readonly<Record<string,SpriteAsset>>>|null=null;
function loadFrontSprites(){
 return frontPromise??=(import('./dealer-car-front-sprites').then(module=>module.CAR_FRONT_SPRITES).catch(error=>{frontPromise=null;throw error;}));
}
function warmFrontSprites(){void loadFrontSprites().catch(()=>{});}
function Sprite({car,front=false}:{car:DealerCar;front?:boolean}) {
 const [frontAssets,setFrontAssets]=useState<Readonly<Record<string,SpriteAsset>>|null>(null);
 useEffect(()=>{
   if(!front)return;
   let mounted=true;
   void loadFrontSprites().then(assets=>{if(mounted)setFrontAssets(assets);}).catch(()=>{});
   return ()=>{mounted=false;};
 },[front]);
 const sprite=car.slug?(front?frontAssets?.[car.slug]:CAR_SPRITES[car.slug]):undefined;
 // An asset whose paint no longer matches verified inventory is not reused.
 const matches=!!sprite&&!!car.color&&sprite.color.toLocaleLowerCase()===car.color.toLocaleLowerCase();
 const src=matches?sprite.src:undefined;
 return src?<Image className={front?styles.frontSprite:styles.topSprite} src={src} alt="" aria-hidden="true" width={front?360:232} height={front?244:336} loading="eager" unoptimized/>:<span className={front?styles.frontFallback:styles.topFallback}><DealerCarArt {...car} front={front}/></span>;
}
function VehicleDetail({car,slot,onClose}:{car:DealerCar;slot:number|null;onClose:()=>void}) {
 const dialog=useRef<HTMLDialogElement>(null);
 const [index,setIndex]=useState(0);
 useEffect(()=>{
   const element=dialog.current;
   if(element&&!element.open)element.showModal();
   return ()=>{if(element?.open)element.close();};
 },[]);
 const photo=car.photos[index];
 return <dialog ref={dialog} className={styles.detailDialog} aria-labelledby="dp-dealer-vehicle-title" onCancel={event=>{event.preventDefault();onClose();}}>
   <div className={styles.detailHeader}>
    <div><span className={styles.kicker}><i/> VISTA FRONTAL · {slot?'PLAZA '+stallCode(slot):'FUERA DEL PLANO'}</span><h2 id="dp-dealer-vehicle-title">{car.title}</h2></div>
    <button type="button" className={styles.backButton} onClick={onClose} autoFocus><span aria-hidden="true">↑</span> Volver al plano</button>
   </div>
   <div className={styles.detailBody}>
    <section className={styles.showroom} aria-label="Miniatura frontal">
     <div className={styles.showroomHud}><span>DP / STUDIO</span><span>CAM 02 • FRONT</span></div>
     <div className={styles.stageGrid} aria-hidden="true"/>
     <div className={styles.carOnStage}><Sprite car={car} front/></div>
     <div className={styles.stageBottom}><span>{car.slug&&CAR_SPRITES[car.slug]?.color===car.color?'Miniatura ilustrada de referencia':'Ilustración de referencia'}</span><span>{car.color??'Color por confirmar'}</span></div>
    </section>
    <section className={styles.gallery} aria-label="Fotografías del vehículo">
      {photo?<><Image className={styles.vehiclePhoto} src={photo.src} alt={car.title+' · '+photo.caption} loading="eager" unoptimized width={900} height={600} sizes="(max-width: 650px) 90vw, 45vw"/><div className={styles.galleryBar}><button disabled={index===0} type="button" aria-label="Foto anterior" onClick={()=>setIndex(i=>i-1)}>‹</button><span role="status">{index+1} / {car.photos.length} · {photo.caption}</span><button disabled={index===car.photos.length-1} type="button" aria-label="Foto siguiente" onClick={()=>setIndex(i=>i+1)}>›</button></div>{car.photoNotice&&<small>{car.photoNotice}</small>}</>:<div className={styles.photoEmpty}><span>DP / EXPEDIENTE</span><strong>Fotos pendientes</strong><p>Las fotografías de esta unidad aún no están en su ficha.</p></div>}
    </section>
   </div>
   <div className={styles.detailInfo}>
    <div className={styles.ask}><span>PRECIO DE REFERENCIA</span><strong>{money(car.price)}</strong><span className={styles.available}><i/>Disponible</span></div>
    <div className={styles.specs}><h3>Ficha técnica registrada</h3>{car.facts.length?<dl>{car.facts.map(f=><div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}</dl>:<p>Ficha técnica pendiente de completar. Consulta el expediente.</p>}<small>Datos registrados en la ficha; el millaje actual se verifica en el vehículo.</small></div>
   </div>
   <div className={styles.detailFooter}><Link prefetch={false} href={'/mi-cuenta/inversiones/'+car.id}>Ir al expediente privado <span aria-hidden="true">↗</span></Link><button type="button" onClick={onClose}>Cerrar vista</button></div>
 </dialog>;
}
export default function DealerLot({cars,notReady,excluded}:DealerStock) {
 const router=useRouter(),[pending,startTransition]=useTransition();
 const storedMinimum=useSyncExternalStore(subscribeMinimum,minimumSnapshot,()=>DEFAULT_MINIMUM);
 const [localMinimum,setLocalMinimum]=useState<number|null>(null);
 const minimum=localMinimum??storedMinimum;
 const [selectedId,setSelectedId]=useState<string|null>(null);
 const [query,setQuery]=useState('');
 const [overview,setOverview]=useState(true);
 const [mapScale,setMapScale]=useState(1);
 const [mapWidth,setMapWidth]=useState(960);
 const lastFocus=useRef<HTMLElement|null>(null);
 const boardRef=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const el=boardRef.current;if(!el)return;
  const observer=new ResizeObserver(()=>{setMapScale(Math.min(1,el.clientWidth/960));setMapWidth(el.clientWidth);});
  observer.observe(el);return ()=>observer.disconnect();
 },[]);
 const summary=lotSummary(cars.length,minimum),slots=lotSlots(cars,minimum);
 const selected=cars.find(c=>c.id===selectedId);
 const selectedSlot=selected?slots.find(s=>s.car?.id===selected.id)?.number??null:null;
 const refresh=()=>startTransition(()=>router.refresh());
 useEffect(()=>{
  const revisit=()=>{if(document.visibilityState==='visible')router.refresh();};
  window.addEventListener('focus',revisit);
  const interval=window.setInterval(revisit,60_000);
  return ()=>{window.removeEventListener('focus',revisit);window.clearInterval(interval);};
 },[router]);
 function saveMinimum(value:number){
  if(!validMinimum(value))return;
  setLocalMinimum(value);
  try {localStorage.setItem(preferenceKey,String(value));window.dispatchEvent(new Event(preferenceEvent));setLocalMinimum(null);}catch{/* The setting remains usable in this session. */}
 }
 function open(car:DealerCar,event?:React.MouseEvent<HTMLElement>){
  lastFocus.current=event?.currentTarget??(document.activeElement instanceof HTMLElement?document.activeElement:null);
  setSelectedId(car.id);
 }
 function close(){setSelectedId(null);requestAnimationFrame(()=>{if(lastFocus.current?.isConnected)lastFocus.current.focus();else boardRef.current?.focus();});}
 const filtered=cars.filter(c=>c.title.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
 return <div className={styles.dealer}>
  <div className={styles.commandBar}>
   <div className={styles.commandTitle}><span className={styles.kicker}><i/> CONTROL PRIVADO</span><strong>DealerPass <span>·</span> Mi concesionario</strong></div>
   <div className={styles.commandRight}><span className={styles.sync}><i/> INVENTARIO VINCULADO</span><button type="button" className={styles.refresh} disabled={pending} onClick={refresh}><RefreshIcon/>{pending?'Actualizando…':'Actualizar'}</button></div>
  </div>
  <div className={styles.stats} aria-label="Resumen de ocupación" aria-live="polite">
   <article className={styles.statMain}><span>STOCK DISPONIBLE</span><div><strong>{summary.stock}</strong><small> / {LOT_CAPACITY}</small></div><div className={styles.progress}><span className={styles.progressFill} style={{width:summary.percent+'%'}}/><i className={styles.targetMarker} style={{left:(minimum/LOT_CAPACITY*100)+'%'}}/></div><p>{summary.percent}% del plano ocupado{summary.overflow>0?' · '+summary.overflow+' fuera del plano':''}</p></article>
   <article className={styles.statTarget}><span><TargetIcon/> META MÍNIMA</span><strong>{minimum}<small> autos</small></strong><p>Objetivo operativo</p></article>
   <article className={styles.statGap} data-reached={summary.shortage===0}><span>{summary.shortage===0?'META CUMPLIDA':'FALTAN PARA LA META'}</span><strong>{summary.shortage}<small> autos</small></strong><p>{summary.shortage===0?'Inventario por encima o al nivel objetivo':'Plazas señaladas en rojo'}</p></article>
   <article className={styles.statEmpty}><span>PLAZAS LIBRES</span><strong>{summary.empty}<small> / 40</small></strong><p>{summary.spare} adicionales tras cubrir la meta</p></article>
  </div>
  <div className={styles.controls}><div><strong>Objetivo de inventario</strong><small>Meta guardada en este navegador. Capacidad fija: 40.</small></div><div className={styles.minimumControls}><button type="button" aria-label="Reducir meta mínima" disabled={minimum<=1} onClick={()=>saveMinimum(minimum-1)}>−</button><output aria-live="polite">{minimum}</output><button type="button" aria-label="Aumentar meta mínima" disabled={minimum>=LOT_CAPACITY} onClick={()=>saveMinimum(minimum+1)}>+</button><button type="button" className={styles.reset} onClick={()=>saveMinimum(DEFAULT_MINIMUM)} disabled={minimum===DEFAULT_MINIMUM}>Restablecer 20</button></div></div>
  <section className={styles.map} aria-labelledby="dp-lot-title">
   <div className={styles.mapHeading}><div><span className={styles.kicker}><i/> CAMPUS · VISTA AÉREA</span><h2 id="dp-lot-title">Mi Dealer · Campus virtual.</h2><p>Tu concesionario, desde arriba. 16 plazas de exhibición y 24 de crecimiento, vinculadas a tu inventario real.</p></div><span className={styles.compass} aria-label="Norte">N<span>⌃</span></span></div>
   <div className={styles.legend}><span><i className={styles.legendOccupied}/>Disponible</span><span><i className={styles.legendRequired}/>Falta para la meta ({summary.shortage})</span><span><i className={styles.legendSpare}/>Espacio adicional ({summary.spare})</span></div>
   <div className={styles.mobileOverview}><p className={styles.panHint}>{overview?'Explora las 40 plazas. Selecciona un auto para ver la ficha y sus fotos reales.':'Desliza el plano ampliado para recorrer las zonas. Selecciona un auto o usa el buscador.'}</p><button type="button" aria-pressed={overview} onClick={()=>setOverview(v=>!v)}>{overview?'Acercar':'Ver todo'}</button></div>
   <div className={styles.mapScroll} tabIndex={0} ref={boardRef} role="region" aria-label="Plano del concesionario, 40 plazas">
    <div className={styles.sitePlan} style={{aspectRatio:CAMPUS_ASPECT,...(overview?{zoom:mapScale}:{width:Math.max(960,Math.round(mapWidth*1.42))+'px'})}}>
     <Image className={styles.campusImage} src="/brand/mi-dealer-campus-v4.svg" alt="Campus DealerPass de estilo maqueta realista, showroom de cristal, plazas de exhibición, jardines y zona de expansión" fill sizes="(max-width: 960px) 960px, 1200px" unoptimized priority/>
     {slots.map((slot,index)=>{
       const bay=CAMPUS_BAYS[index];if(!bay)return null;
       const horizontal=bay.angle!==0&&Math.abs(bay.angle)!==180;
       const position={left:bay.x+'%',top:bay.y+'%',width:bay.width+'%',height:bay.height+'%'} as const;
       return slot.car?<button type="button" key={slot.number} className={styles.campusSlot} style={position} data-kind={slot.kind} data-horizontal={horizontal} aria-label={`Plaza ${stallCode(slot.number)}, ${slot.car.title}, ${slot.car.color??'color por confirmar'}`} onPointerEnter={warmFrontSprites} onFocus={warmFrontSprites} onClick={event=>open(slot.car!,event)} title={slot.car.title}>
         <span className={styles.campusNumber}>{stallCode(slot.number)}</span><span className={styles.campusCar} style={{rotate:(-bay.angle)+'deg'}}><Sprite car={slot.car}/></span><span className={styles.campusModel}>{slot.car.title.replace(/\b20\d{2}\b/g,'').trim()}</span>
       </button>:<div key={slot.number} className={styles.campusSlot} style={position} data-kind={slot.kind} data-horizontal={horizontal} aria-label={`Plaza ${stallCode(slot.number)}: ${slot.kind==='required'?'Falta para la meta':'Espacio adicional'}`}><span className={styles.campusNumber}>{stallCode(slot.number)}</span>{slot.kind==='required'&&<><span className={styles.needPlus}>+</span><span className={styles.campusModel}>FALTA</span></>}</div>;
      })}
    </div>
   </div>
   <div className={styles.mapFooter}><span><i/> {summary.occupied} autos en el plano</span><span>Campus virtual · distribución ilustrativa, no representa una ubicación física real</span></div>
  </section>
  <section className={styles.stockList} aria-label="Vehículos del plano">
   <div className={styles.listHeader}><div><span className={styles.kicker}><i/> INVENTARIO</span><h2>Encuentra un auto.</h2></div><label><span>Buscar por modelo</span><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Ej. Forester" maxLength={100}/></label></div>
   <p className={styles.listCount} role="status">{filtered.length} de {cars.length} disponibles</p>
   {filtered.length?<ul>{filtered.map(car=>{const slot=slots.find(s=>s.car?.id===car.id);return <li key={car.id}><button type="button" onPointerEnter={warmFrontSprites} onFocus={warmFrontSprites} onClick={e=>open(car,e)}><span className={styles.listIcon}><Sprite car={car}/></span><span><strong>{car.title}</strong><small>{car.color??'Color pendiente'} · {slot?'Plaza '+stallCode(slot.number):'Fuera del plano'}</small></span><b aria-hidden="true">↗</b></button></li>;})}</ul>:<p>No hay vehículos para esta búsqueda.</p>}
   {summary.overflow>0&&<p>{summary.overflow} vehículos superan la capacidad física del plano, pero siguen visibles en la lista y cuentan para el inventario.</p>}
  </section>
  <p className={styles.dataNote}>{notReady} vehículos registrados no se cuentan como disponibles (en preparación, retenidos o por confirmar){excluded>0?' · '+excluded+' marcado'+(excluded===1?'':'s')+' como En venta pero retenido'+(excluded===1?'':'s')+' por revisión':''}. Los vendidos no ocupan plazas. El plano se sincroniza cuando se actualiza el estado de inventario; las plazas no son ubicaciones físicas.</p>
  {selected&&<VehicleDetail key={selected.id} car={selected} slot={selectedSlot} onClose={close}/>}
 </div>;
}
