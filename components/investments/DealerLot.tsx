'use client';
import { useEffect, useId, useRef, useState, useSyncExternalStore, useTransition } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { DEFAULT_MINIMUM, LOT_CAPACITY, lotSlots, lotSummary, validMinimum, type DealerCar, type DealerStock } from '@/lib/investments/dealer-lot';
import DealerCarArt from './DealerCarArt';
import styles from './dealer-lot.module.css';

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
// A small procedural architectural scene: purely decorative, never used as inventory data.
function Tree({variant=0}:{variant?:number}) {
 const uid=useId().replace(/[^a-zA-Z0-9]/g,'');
 const foliage=Array.from({length:43},(_,i)=>{
  const angle=(i*137.508+variant*18)*Math.PI/180;
  const radius=31*Math.sqrt((i+.4)/43);
  return {x:Number((43+Math.cos(angle)*radius).toFixed(3)),y:Number((43+Math.sin(angle)*radius).toFixed(3)),r:5.5+(i%5)*1.4,tone:i%4};
 });
 return <svg className={styles.tree} viewBox="0 0 100 100" aria-hidden="true">
   <defs><radialGradient id={uid+'canopy'} cx="33%" cy="25%" r="80%"><stop stopColor="#b3bc60"/><stop offset=".5" stopColor="#607f3c"/><stop offset="1" stopColor="#284532"/></radialGradient>
    {['#849751','#a8b462','#547c3e','#72964d'].map((tone,i)=><radialGradient key={i} id={uid+'leaf'+i} cx="29%" cy="24%" r="78%"><stop stopColor={tone}/><stop offset=".68" stopColor={['#54743a','#748e46','#3f6034','#547c3e'][i]}/><stop offset="1" stopColor="#294f31"/></radialGradient>)}
    <filter id={uid+'shadow'} x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="5"/></filter></defs>
   <ellipse cx="54" cy="59" rx="31" ry="32" fill="#152115" opacity=".48" filter={'url(#'+uid+'shadow)'}/>
   <path d="M43 43 60 75" stroke="#4b4532" strokeWidth="5" strokeLinecap="round"/>
   <circle cx="43" cy="43" r="34" fill={'url(#'+uid+'canopy)'}/>
   {foliage.map((f,i)=><g key={i}><circle cx={f.x+1.2} cy={f.y+1.4} r={f.r} fill="#243823" opacity=".35"/><circle cx={f.x} cy={f.y} r={f.r} fill={'url(#'+uid+'leaf'+f.tone+')'} opacity=".96"/><path d={`M${f.x-f.r*.55} ${f.y-f.r*.27}q${f.r*.5} ${-f.r*.65} ${f.r*.96} ${-f.r*.18}`} fill="none" stroke="#ced293" strokeOpacity=".28" strokeWidth="1.2"/><circle cx={f.x-1.4} cy={f.y-2.2} r="1.2" fill="#c5cf91" opacity=".33"/><circle cx={f.x+2.2} cy={f.y+.8} r="1.4" fill="#294d2f" opacity=".42"/></g>)}
 </svg>;
}
function Office(){
 const uid=useId().replace(/[^a-zA-Z0-9]/g,'');
 return <div className={styles.office} aria-hidden="true">
  <div className={styles.officeGarden}><Tree variant={1}/><Tree variant={2}/></div>
  <svg viewBox="0 0 450 151" className={styles.officeIllustration}>
   <defs>
    <linearGradient id={uid+'roof'} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#e5e0d4"/><stop offset=".55" stopColor="#bdb8aa"/><stop offset="1" stopColor="#a8a79d"/></linearGradient>
    <linearGradient id={uid+'glass'} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#849b9d"/><stop offset=".3" stopColor="#4e6b74"/><stop offset="1" stopColor="#273e48"/></linearGradient>
    <linearGradient id={uid+'darkRoof'}><stop stopColor="#45494a"/><stop offset="1" stopColor="#202526"/></linearGradient>
    <filter id={uid+'roofShadow'} x="-20%" y="-50%" width="160%" height="200%"><feGaussianBlur stdDeviation="4"/></filter>
    <pattern id={uid+'panels'} width="13" height="12" patternUnits="userSpaceOnUse"><rect width="13" height="12" fill="#2b404e"/><path d="M0 0h13v12" stroke="#78919c" strokeWidth=".7"/></pattern>
   </defs>
   <rect x="23" y="18" width="396" height="115" rx="3" fill="#262b26" opacity=".58" filter={'url(#'+uid+'roofShadow)'}/>
   <path d="M10 16h404l10 13v77l-10 10H15L5 106V23Z" fill="#555b53"/>
   <rect x="8" y="10" width="405" height="99" rx="2" fill="#a0a39b" stroke="#f5efe2" strokeWidth="1.2"/>
   <rect x="14" y="15" width="391" height="68" fill={'url(#'+uid+'roof)'}/>
   <rect x="16" y="16" width="387" height="65" fill="none" stroke="#9a9b91" strokeWidth="2"/>
   <path d="M16 17h387M16 17v64" stroke="#f4eee0" strokeWidth="3"/>
   {[29,67].map(x=><g key={x}><rect x={x+4} y="30" width="30" height="26" fill="#343a36" opacity=".4"/><rect x={x} y="25" width="30" height="26" rx="1.5" fill="#b4b9b5" stroke="#79837f"/>{Array.from({length:7},(_,i)=><path key={i} d={`M${x+4} ${29+i*3}h22`} stroke="#727c79" strokeWidth="1.2"/>)}<circle cx={x+15} cy="37" r="8" fill="#87918c" stroke="#bfc5be"/><path d={`M${x+9} 37h12M${x+15} 31v12`} stroke="#515a56"/></g>)}
   <rect x="117" y="23" width="106" height="43" fill="#3f4841" opacity=".3"/>
   <rect x="114" y="21" width="106" height="42" rx="1" fill={'url(#'+uid+'panels)'} stroke="#809294" strokeWidth="2"/>
   <rect x="119" y="25" width="100" height="4" fill="#b1d1d5" opacity=".16"/>
   <rect x="238" y="21" width="155" height="44" fill={'url(#'+uid+'darkRoof)'}/>
   <path d="M248 25H384" stroke="#767c76"/>
   <text x="315" y="49" fill="#f4f1e7" textAnchor="middle" fontSize="25" fontWeight="900" fontStyle="italic" letterSpacing="-2">DP</text><path d="M282 57h66" stroke="#ff4d00" strokeWidth="2.8"/>
   <rect x="8" y="81" width="405" height="22" fill={'url(#'+uid+'glass)'}/>
   {Array.from({length:12},(_,i)=><g key={i}><path d={`M${10+i*33.6} 81v22`} stroke="#c7d2ce" strokeWidth="1.3"/><path d={`M${12+i*33.6} 82h20l-15 19h-5Z`} fill="#d1e5e0" opacity=".11"/></g>)}
   <path d="M8 102h405v6H8Z" fill="#27332f"/>
   <rect x="123" y="100" width="178" height="16" fill="#212624" stroke="#606b62"/>
   <text x="212" y="111" textAnchor="middle" fontSize="9" fontWeight="800" fill="#f0eee6" letterSpacing="2">DEALERPASS STUDIO</text>
   <path d="M123 116h178" stroke="#ff4d00" strokeWidth="3"/>
   <path d="M161 119h101l14 19H145Z" fill="#afaca0" stroke="#e8e3d7"/><path d="M157 124h110M152 130h120M149 136h124" stroke="#757e71" strokeOpacity=".7"/>
   <path d="M206 139h13v12h-13Z" fill="#eae2ce"/>
  </svg>
  <div className={styles.officeGarden}><Tree variant={3}/><Tree variant={4}/></div>
 </div>;
}
function CampusBorder({side}:{side:'left'|'right'}){
 return <div aria-hidden="true" className={side==='left'?styles.campusLeft:styles.campusRight}>
   {[0,1,2,3,4].map(i=><div key={i} className={styles.treeBed}><Tree variant={i+(side==='right'?6:0)}/><span className={styles.lamp}/></div>)}
 </div>;
}
function DriveLane({row}:{row:number}) {
 return <div className={styles.lane} aria-hidden="true">
  <svg viewBox="0 0 64 21"><path d="M4 10.5 23 0v6.5H60v8H23V21Z" fill="currentColor"/></svg>
  <i/><span className={styles.laneTag}>{row===0?'CIRCULACIÓN':row===1?'ACCESO A STOCK':'CIRCULACIÓN'}</span><i/>
  <svg viewBox="0 0 64 21" className={styles.forwardArrow}><path d="M4 10.5 23 0v6.5H60v8H23V21Z" fill="currentColor"/></svg>
 </div>;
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
     <div className={styles.carOnStage}><DealerCarArt {...car} front/></div>
     <div className={styles.stageBottom}><span>Vista de modelo estilizada</span><span>{car.color??'Color por confirmar'}</span></div>
    </section>
    <section className={styles.gallery} aria-label="Fotografías del vehículo">
      {photo?<><Image className={styles.vehiclePhoto} src={photo.src} alt={car.title+' · '+photo.caption} unoptimized width={900} height={600} sizes="(max-width: 650px) 90vw, 45vw"/><div className={styles.galleryBar}><button disabled={index===0} type="button" aria-label="Foto anterior" onClick={()=>setIndex(i=>i-1)}>‹</button><span role="status">{index+1} / {car.photos.length} · {photo.caption}</span><button disabled={index===car.photos.length-1} type="button" aria-label="Foto siguiente" onClick={()=>setIndex(i=>i+1)}>›</button></div>{car.photoNotice&&<small>{car.photoNotice}</small>}</>:<div className={styles.photoEmpty}><span>DP / EXPEDIENTE</span><strong>Fotos pendientes</strong><p>Las fotografías de esta unidad aún no están en su ficha.</p></div>}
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
 const [overview,setOverview]=useState(false);
 const [mapScale,setMapScale]=useState(1);
 const lastFocus=useRef<HTMLElement|null>(null);
 const boardRef=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const el=boardRef.current;if(!el)return;
  const observer=new ResizeObserver(()=>setMapScale(Math.min(1,el.clientWidth/820)));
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
   <div className={styles.commandTitle}><span className={styles.kicker}><i/> CONTROL PRIVADO</span><strong>DealerPass <span>·</span> Stock operativo</strong></div>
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
   <div className={styles.mapHeading}><div><span className={styles.kicker}><i/> CAM 01 · VISTA AÉREA</span><h2 id="dp-lot-title">El dealer, desde arriba.</h2><p>Acércate a un auto para resaltarlo. Selecciónalo para bajar la cámara, ver sus fotos y consultar su ficha.</p></div><span className={styles.compass} aria-label="Norte">N<span>⌃</span></span></div>
   <div className={styles.legend}><span><i className={styles.legendOccupied}/>Disponible</span><span><i className={styles.legendRequired}/>Falta para la meta ({summary.shortage})</span><span><i className={styles.legendSpare}/>Espacio adicional ({summary.spare})</span></div>
   <div className={styles.mobileOverview}><p className={styles.panHint}>{overview?'Vista completa del concesionario. Acerca para tocar vehículos con mayor precisión.':'Desliza el plano para recorrer las 40 plazas o usa el buscador.'}</p><button type="button" aria-pressed={overview} onClick={()=>setOverview(v=>!v)}>{overview?'Acercar':'Ver todo'}</button></div>
   <div className={styles.mapScroll} tabIndex={0} ref={boardRef} role="region" aria-label="Plano del concesionario, 40 plazas">
    <div className={styles.sitePlan} style={overview?{zoom:mapScale}:undefined}>
     <CampusBorder side="left"/><CampusBorder side="right"/>
     <div className={styles.siteTop}><Office/><div className={styles.siteDirectory}><span>01 / DP CAMPUS</span><strong>40</strong><small>PLAZAS · PLANO VIRTUAL</small><div className={styles.mapTick}/></div><div className={styles.entry}><i/><span>ENTRADA</span><b>↓</b></div></div>
     <div className={styles.parkingCourt}>{[0,1,2,3].map(row=><div key={row} className={styles.lotBlock}>
      <div className={styles.rowLabel}><span>SECTOR {String.fromCharCode(65+row)}</span><span>{stallCode(row*10+1)} — {stallCode((row+1)*10)}</span></div>
      <div className={styles.parkingRow}>
       {slots.slice(row*10,(row+1)*10).map(s=>s.car?<button type="button" key={s.number} className={styles.stall} data-kind={s.kind} aria-label={`Plaza ${stallCode(s.number)}, ${s.car.title}, ${s.car.color??'color por confirmar'}`} onClick={e=>open(s.car!,e)} title={s.car.title}><span className={styles.stallLabel}>{stallCode(s.number)}</span><span className={styles.carHolder}><DealerCarArt {...s.car}/></span><span className={styles.stallModel}>{s.car.title.replace(/\b20\d{2}\b/g,'').trim()}</span></button>:<div key={s.number} className={styles.stall} data-kind={s.kind} aria-label={`Plaza ${stallCode(s.number)}: ${s.kind==='required'?'Falta para la meta':'Espacio adicional'}`}><span className={styles.stallLabel}>{stallCode(s.number)}</span><span className={styles.emptySilhouette}><span>{s.kind==='required'?'+':''}</span></span><span className={styles.stallModel}>{s.kind==='required'?'FALTA':'LIBRE'}</span></div>)}
      </div>
      {row!==3&&<DriveLane row={row}/>}
     </div>)}</div>
     <div className={styles.siteBottom}><div/><span>DEALERPASS / INVENTARIO VIRTUAL</span><div/></div>
    </div>
   </div>
   <div className={styles.mapFooter}><span><i/> {summary.occupied} autos en el plano</span><span>Distribución ilustrativa · no representa ubicación física real</span></div>
  </section>
  <section className={styles.stockList} aria-label="Vehículos del plano">
   <div className={styles.listHeader}><div><span className={styles.kicker}><i/> INVENTARIO</span><h2>Encuentra un auto.</h2></div><label><span>Buscar por modelo</span><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Ej. Forester" maxLength={100}/></label></div>
   <p className={styles.listCount} role="status">{filtered.length} de {cars.length} disponibles</p>
   {filtered.length?<ul>{filtered.map(car=>{const slot=slots.find(s=>s.car?.id===car.id);return <li key={car.id}><button type="button" onClick={e=>open(car,e)}><span className={styles.listIcon}><DealerCarArt {...car}/></span><span><strong>{car.title}</strong><small>{car.color??'Color pendiente'} · {slot?'Plaza '+stallCode(slot.number):'Fuera del plano'}</small></span><b aria-hidden="true">↗</b></button></li>;})}</ul>:<p>No hay vehículos para esta búsqueda.</p>}
   {summary.overflow>0&&<p>{summary.overflow} vehículos superan la capacidad física del plano, pero siguen visibles en la lista y cuentan para el inventario.</p>}
  </section>
  <p className={styles.dataNote}>{notReady} vehículos registrados no se cuentan como disponibles (en preparación, retenidos o por confirmar){excluded>0?' · '+excluded+' marcado'+(excluded===1?'':'s')+' como En venta pero retenido'+(excluded===1?'':'s')+' por revisión':''}. Los vendidos no ocupan plazas. El plano se sincroniza cuando se actualiza el estado de inventario; las plazas no son ubicaciones físicas.</p>
  {selected&&<VehicleDetail key={selected.id} car={selected} slot={selectedSlot} onClose={close}/>}
 </div>;
}
