import {useId} from 'react';

type Shape='sedan'|'sport'|'hatch'|'crossover'|'suv'|'jeep'|'hybrid';
type Face='tiger'|'subaru'|'nissan'|'ford'|'jeep'|'volvo'|'toyota'|'mercedes'|'hyundai'|'generic';
type Design={shape:Shape;face:Face;length:number;width:number;roof:number;lights:number};
const models:Record<string,Design>={
 'kia-forte-lxs-2019':{shape:'sedan',face:'tiger',length:95,width:45,roof:33,lights:1},
 'kia-optima-ex-2014':{shape:'sport',face:'tiger',length:101,width:47,roof:32,lights:2},
 'kia-optima-lx-2016':{shape:'sport',face:'tiger',length:101,width:48,roof:34,lights:3},
 'subaru-impreza-2016':{shape:'hatch',face:'subaru',length:89,width:44,roof:38,lights:1},
 'subaru-forester-2015':{shape:'suv',face:'subaru',length:97,width:49,roof:43,lights:2},
 'nissan-rogue-s-2018':{shape:'crossover',face:'nissan',length:97,width:49,roof:41,lights:1},
 'nissan-versa-sv-2013':{shape:'sedan',face:'nissan',length:89,width:41,roof:32,lights:2},
 'hyundai-elantra-gls-2013':{shape:'sport',face:'hyundai',length:93,width:43,roof:31,lights:2},
 'jeep-wrangler-2017':{shape:'jeep',face:'jeep',length:99,width:52,roof:46,lights:1},
 'ford-fusion-hybrid-2011':{shape:'sedan',face:'ford',length:100,width:46,roof:34,lights:2},
 'ford-escape-se-2016':{shape:'crossover',face:'ford',length:94,width:48,roof:39,lights:3},
 'ford-edge-2021':{shape:'suv',face:'ford',length:102,width:53,roof:44,lights:1},
 'mercedes-benz-gla-250-2016':{shape:'crossover',face:'mercedes',length:91,width:46,roof:39,lights:2},
 'volvo-xc90-t6-2017':{shape:'suv',face:'volvo',length:108,width:54,roof:47,lights:1},
 'toyota-camry-hybrid-se-2019':{shape:'sport',face:'toyota',length:104,width:48,roof:34,lights:3},
 'toyota-prius-iv-2010':{shape:'hybrid',face:'toyota',length:93,width:43,roof:41,lights:2}
};
function designFor(slug:string|null,title:string,bodyStyle:string|null):Design {
 if(slug&&models[slug])return models[slug];
 const descriptor=(title+' '+(bodyStyle??'')).toLowerCase();
 if(/wrangler|jeep/.test(descriptor))return {shape:'jeep',face:'jeep',length:97,width:51,roof:45,lights:1};
 if(/suv|camioneta|crossover|truck|pickup|van|transit|caravan/.test(descriptor))return {shape:'suv',face:'generic',length:103,width:50,roof:43,lights:1};
 if(/hatchback|hatch|prius/.test(descriptor))return {shape:'hatch',face:'generic',length:90,width:44,roof:39,lights:1};
 return {shape:'sedan',face:'generic',length:96,width:45,roof:33,lights:1};
}
function paint(color:string|null) {
 const c=(color??'').toLowerCase();
 if(/azul oscuro|navy/.test(c))return '#244b68';
 if(/azul|blue/.test(c))return '#376c9c';
 if(/blanco|white/.test(c))return '#eae9e6';
 if(/negro|black/.test(c))return '#373d41';
 if(/rojo|red/.test(c))return '#a8323b';
 if(/plateado|plata|silver/.test(c))return '#b7bfc2';
 if(/gris|gray|grey/.test(c))return '#747c80';
 if(/verde|green/.test(c))return '#466b59';
 if(/beige|champagne/.test(c))return '#bba88e';
 if(/marrón|brown/.test(c))return '#805d49';
 if(/naranja|orange/.test(c))return '#c16b33';
 return '#889194';
}
// Metallic automotive paint mixes preserve the confirmed hue even when the
// miniature is rendered on a sunlit lot. Light source stays at upper left.
function shade(hex:string,amount:number) {
 const n=parseInt(hex.slice(1),16);
 const channels=[(n>>16)&255,(n>>8)&255,n&255];
 return '#'+channels.map(channel=>Math.max(0,Math.min(255,Math.round(channel+(amount>=0?255-channel:channel)*amount))).toString(16).padStart(2,'0')).join('');
}
export default function DealerCarArt({slug,title,bodyStyle,color,front=false}:{slug:string|null;title:string;bodyStyle:string|null;color:string|null;front?:boolean}) {
 const id=useId().replace(/:/g,'');
 const d=designFor(slug,title,bodyStyle),c=paint(color);
 const boxy=d.shape==='jeep'||d.shape==='suv';
 const compact=d.shape==='hatch'||d.shape==='hybrid';
 const jeep=d.shape==='jeep';
 const suv=boxy||d.shape==='crossover';
 const low=d.shape==='sport';
 const top=60-d.length/2,bottom=60+d.length/2,left=35-d.width/2,right=35+d.width/2;
 const noseW=jeep?d.width*.37:boxy?d.width*.37:d.width*.33;
 const shoulder=jeep?1.2:boxy?2.4:3.5;
 const cabinFront=top+(jeep?29:d.shape==='hybrid'?18:d.shape==='hatch'?22:suv?24:low?29:28);
 const cabinRear=bottom-(jeep?10:suv?13:compact?9:20);
 const rearGlass=cabinRear-(jeep?2:suv?7:compact?11:10);
 const windEnd=cabinFront+(jeep?10:suv?13:16);
 const windowInset=jeep?8:suv?8:9;
 const roofLeft=left+windowInset+3,roofRight=right-windowInset-3;
 const shadow=shade(c,-.67),deep=shade(c,-.35),bright=shade(c,.37),flash=shade(c,.78);
 const bodyPath=jeep
   ? `M ${left+7} ${top+2} L ${right-7} ${top+2} Q ${right-3} ${top+2} ${right-3} ${top+7} L ${right-2} ${bottom-7} Q ${right-2} ${bottom-3} ${right-7} ${bottom-3} H ${left+7} Q ${left+2} ${bottom-3} ${left+2} ${bottom-7} L ${left+3} ${top+7} Q ${left+3} ${top+2} ${left+7} ${top+2}Z`
   : `M ${35-noseW} ${top+3} Q 35 ${top-1.5} ${35+noseW} ${top+3} C ${right-1} ${top+5} ${right} ${top+12} ${right-1} ${top+22} L ${right-shoulder} ${top+44} Q ${right-3} ${top+56} ${right-1.5} ${bottom-25} C ${right} ${bottom-11} ${right-2} ${bottom-5} ${right-8} ${bottom-1} Q 35 ${bottom+1.5} ${left+8} ${bottom-1} C ${left+2} ${bottom-5} ${left} ${bottom-11} ${left+1.5} ${bottom-25} Q ${left+3} ${top+56} ${left+shoulder} ${top+44} L ${left+1} ${top+22} C ${left} ${top+12} ${left+1} ${top+5} ${35-noseW} ${top+3}Z`;
 if(front) {
   const high=boxy||d.shape==='crossover',roofY=jeep?29:high?40:low?60:54,baseY=high?153:145;
   const wide=high?24:27;
   const grill=d.face;
   const camry=slug==='toyota-camry-hybrid-se-2019';
   const prius=slug==='toyota-prius-iv-2010';
   const fusion=slug==='ford-fusion-hybrid-2011';
   return <svg viewBox="0 0 300 195" role="img" aria-label={`Ilustración frontal de ${title}`} className="dp-car-front">
    <defs>
      <linearGradient id={id+'paint'} x1="0%" y1="0%" x2="70%" y2="100%"><stop stopColor={bright}/><stop offset=".13" stopColor={flash}/><stop offset=".26" stopColor={bright}/><stop offset=".45" stopColor={c}/><stop offset=".76" stopColor={deep}/><stop offset="1" stopColor={shadow}/></linearGradient>
      <linearGradient id={id+'hood'} x1="15%" y1="0%" x2="50%" y2="100%"><stop stopColor={bright}/><stop offset=".28" stopColor={c}/><stop offset=".59" stopColor={bright}/><stop offset=".8" stopColor={c}/><stop offset="1" stopColor={deep}/></linearGradient>
      <linearGradient id={id+'tire'}><stop stopColor="#101417"/><stop offset=".28" stopColor="#373c3e"/><stop offset=".78" stopColor="#191c1e"/><stop offset="1" stopColor="#0b0d10"/></linearGradient>
      <linearGradient id={id+'lens'} x1="0%" y1="0%" x2="40%" y2="100%"><stop stopColor="#94a3ac"/><stop offset=".28" stopColor="#d1e3e7"/><stop offset=".43" stopColor="#29373d"/><stop offset="1" stopColor="#121b20"/></linearGradient>
      <pattern id={id+'mesh'} width="5" height="4" patternUnits="userSpaceOnUse"><rect width="5" height="4" fill="#111a1e"/><path d="M0 2 L2.5 0 5 2 2.5 4Z" stroke="#536064" strokeWidth=".5" fill="none" opacity=".65"/></pattern>
      <linearGradient id={id+'window'} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#467082"/><stop offset=".45" stopColor="#172a35"/><stop offset="1" stopColor="#091215"/></linearGradient>
      <linearGradient id={id+'trim'} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#e4e7e5"/><stop offset=".5" stopColor="#777d7e"/><stop offset="1" stopColor="#d5d9d9"/></linearGradient>
      <radialGradient id={id+'shadow'}><stop stopColor="#000" stopOpacity=".63"/><stop offset="1" stopColor="#000" stopOpacity="0"/></radialGradient>
    </defs>
    <ellipse cx="150" cy="167" rx="144" ry="20" fill={`url(#${id}shadow)`}/>
    {[37,235].map(x=><g key={x}><rect x={x} y={baseY-22} width="28" height="42" rx="8" fill={`url(#${id}tire)`} stroke="#0a1014"/><path d={`M ${x+5} ${baseY-12} v30 M ${x+12} ${baseY-12} v30 M ${x+19} ${baseY-12} v30`} stroke="#080b0d" strokeWidth="1.1" opacity=".6"/></g>)}
    <path d={`M 63 ${roofY+47} L 87 ${roofY+10} Q 94 ${roofY} 113 ${roofY} H 187 Q 205 ${roofY} 213 ${roofY+10} L 237 ${roofY+47} Z`} fill={`url(#${id}paint)`} stroke={shadow} strokeWidth="1.35"/>
    <path d={`M 72 ${roofY+39} L 94 ${roofY+11} Q 98 ${roofY+7} 114 ${roofY+7} H 186 Q 202 ${roofY+7} 206 ${roofY+11} L 228 ${roofY+39} Z`} fill={`url(#${id}window)`} stroke="#536572" strokeWidth="1.2"/>
    <path d={`M 93 ${roofY+11} l 71 -3 -42 32 -47 0 Z`} fill="#d0e5ec" opacity=".12"/>
    <path d={`M 115 ${roofY+9} l 11 0 -30 29 -11 0 Z`} fill="#ffffff" opacity=".12"/>
    <path d={`M 95 ${roofY+37} Q150 ${roofY+34} 208 ${roofY+37}`} stroke="#080e12" strokeWidth="2.5" strokeLinecap="round" fill="none"/><path d={`M107 ${roofY+35} l35 -3 M163 ${roofY+35} l36 -2`} fill="none" stroke="#0a1217" strokeWidth="1.6" strokeLinecap="round"/>
    <path d={`M 65 ${roofY+40} l -22 -3 q -9 0 -10 10 l 22 7 12 -7 Z M 235 ${roofY+40} l22 -3 q9 0 10 10 l-22 7 -12 -7 Z`} fill={`url(#${id}paint)`} stroke={shadow} strokeWidth="1.4"/>
    <path d={`M ${wide} 110 Q 28 92 63 ${roofY+40} Q 150 ${roofY+44} 237 ${roofY+40} Q 272 92 ${300-wide} 110 L ${300-wide-4} ${baseY-3} Q 268 ${baseY+10} 250 ${baseY+10} H 50 Q 32 ${baseY+10} ${wide+4} ${baseY-3}Z`} fill={`url(#${id}paint)`} stroke={shadow} strokeWidth="1.5"/>
    <path d={`M 61 ${roofY+43} Q 150 ${roofY+47} 239 ${roofY+43} L 264 105 Q150 99 36 105Z`} fill={`url(#${id}hood)`} opacity=".95"/>
    <path d={`M 63 ${roofY+43} Q 150 ${roofY+49} 237 ${roofY+43} Q 252 95 264 104 M 67 ${roofY+46} Q 61 93 49 107 M 233 ${roofY+46} Q 239 93 251 107`} fill="none" stroke={flash} strokeOpacity=".5" strokeWidth="1.15"/>
    <path d="M45 101 Q150 92 255 101" fill="none" stroke={shadow} strokeOpacity=".52" strokeWidth=".9"/>
    {grill==='jeep'?<>
      <rect x="88" y="104" width="124" height="44" rx="5" fill="#30363a" stroke="#7f8181"/>
      {Array.from({length:7},(_,i)=><rect key={i} x={94+i*17} y="108" width="11" height="35" rx="4" fill="#0a0e11" stroke="#777" strokeWidth=".7"/>)}
      {[64,236].map(x=><g key={x}><circle cx={x} cy="119" r="15" fill="#0d171d" stroke="#636d73" strokeWidth="2"/><circle cx={x} cy="119" r="11.5" fill="#b7d5dd" stroke="#e9f8f9" strokeWidth="2"/><path d={`M ${x-8} 119 h16`} stroke="#fff" strokeWidth="3"/></g>)}
    </>:<>
      <path d={grill==='nissan'?'M102 106 H198 L181 143 H119Z':grill==='tiger'?'M94 111 Q119 103 150 110 Q180 103 206 111 L191 137 H109Z':grill==='mercedes'?'M94 113 Q150 101 206 113 L197 137 Q150 143 103 137Z':grill==='subaru'?'M101 108 H199 L213 121 190 143 H110 L87 121Z':grill==='volvo'?'M98 106 H202 L199 145 H101Z':camry?'M104 108 H196 L226 142 H74Z':prius?'M117 116 H183 L202 139 H98Z':fusion?'M88 109 Q150 97 212 109 L197 140 H103Z':grill==='hyundai'?'M92 108 H208 L199 138 Q150 143 101 138Z':'M94 107 H206 L194 142 H106Z'} fill={`url(#${id}mesh)`} stroke={`url(#${id}trim)`} strokeWidth="2.2"/>
      {grill==='volvo'?<>{Array.from({length:12},(_,i)=><path key={i} d={`M ${108+i*7.5} 110 v30`} stroke="#767c7d" strokeWidth="2"/>)}<path d="M105 142 195 108" stroke="#b5c1c3" strokeWidth="3"/></>:grill==='mercedes'?<>
       {Array.from({length:14},(_,i)=><circle key={i} cx={109+(i%7)*14} cy={118+Math.floor(i/7)*11} r="1.6" fill="#b5bcbc"/>)}<path d="M103 127 H197" stroke="#a7b0b3" strokeWidth="3"/><circle cx="150" cy="125" r="13" fill="#232b2e" stroke="#bcc3c5" strokeWidth="2.5"/>
      </>:<>
       {[115,122,129,136].map(y=><path key={y} d={camry?`M ${104-(y-108)*.88} ${y} H ${196+(y-108)*.88}`:fusion?`M ${94+(y-109)*.35} ${y} H ${206-(y-109)*.35}`:`M 107 ${y} H193`} stroke="#858f91" strokeOpacity=".7" strokeWidth={camry?1.2:fusion?2.7:grill==='toyota'?1.3:2}/>)}{grill==='nissan'&&<path d="M102 108 122 139 H178 L198 108" stroke="#bfc8c9" strokeWidth="3" fill="none"/>}
      </>}
      {[false,true].map(flip=><g key={String(flip)} transform={flip?'translate(300 0) scale(-1 1)':undefined}>
       <path d={d.lights===1?'M40 104 L90 109 99 121 51 118 Q41 116 40 104Z':d.lights===2?'M42 101 Q74 103 94 119 L86 126 49 117Z':'M39 107 L94 112 98 118 48 122Z'} fill={`url(#${id}lens)`} stroke="#afbdbf" strokeWidth="1.1"/>
       <path d={grill==='volvo'?'M48 111 H84 M67 105 V118':d.lights===3?'M47 114 87 115':'M49 111 Q69 107 87 117'} stroke="#f0faff" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
      </g>)}
    </>}
    <path d={`M 62 ${baseY-10} Q 150 ${baseY-5} 238 ${baseY-10} L 232 ${baseY+3} H 68Z`} fill={`url(#${id}mesh)`} stroke="#222d32" opacity=".93"/>
    <path d={`M35 ${baseY+1} Q 85 ${baseY+13} 150 ${baseY+10} Q 215 ${baseY+13} 265 ${baseY+1}`} fill="none" stroke={bright} strokeOpacity=".54" strokeWidth="1.45"/>
    <ellipse cx="150" cy={grill==='jeep'?99:108} rx="5.2" ry="2.7" fill="#b6c1c4" stroke="#586166" strokeWidth=".7"/><path d={`M146 ${grill==='jeep'?99:108} h8`} stroke="#e8eef0" strokeWidth=".55"/>
    <path d={`M 39 ${baseY-11} L 53 ${baseY-7} M 261 ${baseY-11} L 247 ${baseY-7}`} stroke="#d6dee0" strokeWidth="3" strokeLinecap="round"/>
    <rect x="125" y={baseY-2} width="50" height="12" rx="3" fill="#111315"/><text x="150" y={baseY+6.5} fill="#f2eee7" fontSize="7" fontWeight="700" textAnchor="middle" letterSpacing="1.1">DEALERPASS</text>
   </svg>;
 }
 const cabinPath=`M ${left+windowInset+1} ${cabinFront+1} Q35 ${cabinFront-3.5} ${right-windowInset-1} ${cabinFront+1} L ${right-windowInset+1} ${windEnd+2} Q ${right-windowInset+1.5} ${(windEnd+rearGlass)/2} ${right-windowInset} ${rearGlass} L ${right-windowInset-2} ${cabinRear} Q35 ${cabinRear+3} ${left+windowInset+2} ${cabinRear} L ${left+windowInset} ${rearGlass} Q ${left+windowInset-1.5} ${(windEnd+rearGlass)/2} ${left+windowInset-1} ${windEnd+2}Z`;
 const hoodPath=`M ${left+6} ${top+8} Q35 ${top+1} ${right-6} ${top+8} L ${right-8} ${cabinFront-3} Q35 ${cabinFront-7} ${left+8} ${cabinFront-3} Z`;
 const roofPath=`M ${roofLeft} ${windEnd+1} Q35 ${windEnd-1.5} ${roofRight} ${windEnd+1} L ${roofRight+1} ${rearGlass-1} Q35 ${rearGlass+2} ${roofLeft-1} ${rearGlass-1} Z`;
 const tailPath=`M ${left+8} ${cabinRear+2} Q35 ${cabinRear+5} ${right-8} ${cabinRear+2} L ${right-6} ${bottom-7} Q35 ${bottom-3} ${left+6} ${bottom-7}Z`;
 const wheelWidth=jeep?10:suv?7.5:6.5;
 const wheelHeight=jeep?20:suv?17.5:16;
 const windPath=`M ${left+windowInset+1.3} ${cabinFront+1.5} Q35 ${cabinFront-2.8} ${right-windowInset-1.3} ${cabinFront+1.5} L ${roofRight} ${windEnd} Q35 ${windEnd-2} ${roofLeft} ${windEnd} Z`;
 const rearPath=`M ${roofLeft-1} ${rearGlass} Q35 ${rearGlass+1.5} ${roofRight+1} ${rearGlass} L ${right-windowInset-2.8} ${cabinRear-.8} Q35 ${cabinRear+2.2} ${left+windowInset+2.8} ${cabinRear-.8}Z`;
 return <svg viewBox="0 0 70 120" aria-hidden="true" className="dp-car-top">
  <defs>
   <linearGradient id={id+'metal'} x1="0%" y1="20%" x2="100%" y2="75%"><stop stopColor={shadow}/><stop offset=".07" stopColor={bright}/><stop offset=".15" stopColor={flash}/><stop offset=".26" stopColor={c}/><stop offset=".42" stopColor={bright}/><stop offset=".63" stopColor={c}/><stop offset=".84" stopColor={deep}/><stop offset=".94" stopColor={shadow}/><stop offset="1" stopColor={deep}/></linearGradient>
   <linearGradient id={id+'horizontal'} x1="0%" y1="0%" x2="100%" y2="0%"><stop stopColor={deep}/><stop offset=".1" stopColor={bright}/><stop offset=".30" stopColor={c}/><stop offset=".7" stopColor={bright}/><stop offset=".92" stopColor={deep}/><stop offset="1" stopColor={shadow}/></linearGradient>
   <linearGradient id={id+'hood'} x1="12%" y1="0%" x2="72%" y2="100%"><stop stopColor={flash}/><stop offset=".19" stopColor={bright}/><stop offset=".45" stopColor={c}/><stop offset=".72" stopColor={bright}/><stop offset=".96" stopColor={deep}/></linearGradient>
   <linearGradient id={id+'glass'} x1="10%" y1="0%" x2="85%" y2="100%"><stop stopColor="#929fa0"/><stop offset=".16" stopColor="#536b76"/><stop offset=".34" stopColor="#263b46"/><stop offset=".60" stopColor="#162632"/><stop offset=".88" stopColor="#2e4148"/><stop offset="1" stopColor="#14222c"/></linearGradient>
   <linearGradient id={id+'mirror'} x1="0%" y1="0%" x2="65%" y2="100%"><stop stopColor={flash}/><stop offset=".42" stopColor={c}/><stop offset="1" stopColor={shadow}/></linearGradient>
   <linearGradient id={id+'rubber'} x1="0%" y1="0%" x2="100%" y2="0%"><stop stopColor="#1e2021"/><stop offset=".18" stopColor="#444746"/><stop offset=".34" stopColor="#181d1e"/><stop offset=".75" stopColor="#14191a"/><stop offset="1" stopColor="#06090b"/></linearGradient>
   <linearGradient id={id+'wheel'} x1="0%" y1="0%" x2="100%" y2="100%"><stop stopColor="#d4d7d5"/><stop offset=".43" stopColor="#687579"/><stop offset=".63" stopColor="#333c40"/><stop offset="1" stopColor="#8a9294"/></linearGradient>
   <linearGradient id={id+'lamp'} x1="0%" y1="0%" x2="90%" y2="100%"><stop stopColor="#f6fbfa"/><stop offset=".24" stopColor="#f4f8fc"/><stop offset=".58" stopColor="#a1b9c0"/><stop offset=".9" stopColor="#61737c"/><stop offset="1" stopColor="#2d4148"/></linearGradient>
   <linearGradient id={id+'tail'} x1="0%" y1="0%" x2="90%" y2="100%"><stop stopColor="#580e1b"/><stop offset=".35" stopColor="#e45b50"/><stop offset=".58" stopColor="#b6252e"/><stop offset="1" stopColor="#571321"/></linearGradient>
   <filter id={id+'ambient'} x="-35%" y="-24%" width="190%" height="170%"><feGaussianBlur stdDeviation="2.6"/></filter>
   <clipPath id={id+'cabinClip'}><path d={cabinPath}/></clipPath>
  </defs>
  {/* Cast shadow and tire-ground contact use the same sun direction as the lot. */}
  <path d={bodyPath} transform="translate(4.2 4.4)" fill="#10171a" opacity=".50" filter={`url(#${id}ambient)`}/>
  <path d={bodyPath} transform="translate(1.4 1.6)" fill="#091012" opacity=".68"/>
  {[top+14,bottom-wheelHeight-11].map((y,i)=><g key={y}>{[left-(jeep?3.7:1.8),right-wheelWidth+(jeep?3.7:1.8)].map((x,j)=><g key={x}>
   <rect x={x+.6} y={y+2.4} width={wheelWidth+.7} height={wheelHeight} rx="3.4" fill="#05090a" opacity=".72"/>
   <rect x={x} y={y} width={wheelWidth} height={wheelHeight} rx="3.1" fill={`url(#${id}rubber)`} stroke="#0c1011" strokeWidth=".53"/>
   {Array.from({length:6},(_,g)=><path key={g} d={`M ${x+.55} ${y+2.2+g*(wheelHeight-4.4)/5} h ${wheelWidth-1.1}`} stroke="#929795" strokeOpacity={jeep ? .24 : .12} strokeWidth=".48"/>)}
   <rect x={j===0?x-.25:x+wheelWidth-1.45} y={y+3.3} width="1.7" height={wheelHeight-6.6} rx=".7" fill={`url(#${id}wheel)`} opacity={jeep ? .9 : .65}/>
   {(jeep||i===0)&&<path d={`M ${x+1} ${y+1.2} h ${wheelWidth-2}`} stroke="#bfc3c1" strokeOpacity=".25" strokeWidth=".54"/>}
  </g>)}</g>)}
  {jeep&&<><rect x={left-2} y={top+10} width="8" height="21" rx="3" fill="#282e30"/><rect x={right-6} y={top+10} width="8" height="21" rx="3" fill="#252a2c"/><rect x={left-2} y={bottom-35} width="8" height="21" rx="3" fill="#282e30"/><rect x={right-6} y={bottom-35} width="8" height="21" rx="3" fill="#252a2c"/></>}
  <path d={bodyPath} fill={`url(#${id}metal)`} stroke={shadow} strokeWidth=".8" strokeLinejoin="round"/>
  <path d={bodyPath} transform="translate(1.45 2.45) scale(.958 .957)" fill="none" stroke={flash} strokeOpacity=".44" strokeWidth=".45"/>
  {/* Molded bumper and deck volumes; shape-dependent front panel dimensions. */}
  <path d={hoodPath} fill={`url(#${id}hood)`} stroke={deep} strokeOpacity=".76" strokeWidth=".5"/>
  <path d={`M ${left+8.3} ${top+10.7} Q ${left+11} ${top+15} ${left+11.6} ${cabinFront-5.6} M ${right-8.3} ${top+10.7} Q ${right-11} ${top+15} ${right-11.6} ${cabinFront-5.6}`} fill="none" stroke={shadow} strokeWidth=".55" strokeOpacity=".53"/>
  <path d={`M ${left+9.3} ${top+11.1} Q ${left+11.6} ${top+17} ${left+12.5} ${cabinFront-6.4}`} fill="none" stroke={flash} strokeOpacity=".72" strokeLinecap="round" strokeWidth=".7"/>
  <path d={`M ${left+8.4} ${top+9.5} Q35 ${top+5.1} ${right-8.4} ${top+9.5}`} fill="none" stroke={flash} strokeOpacity=".53" strokeWidth=".55"/>
  {jeep?<><path d={`M${left+5.1} ${top+3.1} H${right-5.1} V${top+6.2} H${left+5.1}Z`} fill="#1a2023"/>{Array.from({length:7},(_,i)=><rect key={i} x={23+i*3.7} y={top+4.5} width="2" height="4.1" rx=".7" fill="#101719" stroke="#868c8d" strokeOpacity=".42" strokeWidth=".45"/>)}<path d={`M ${left+8} ${top+18} H ${right-8}`} stroke={shadow} strokeWidth=".6"/></>:<path d={`M ${left+12} ${top+3.3} Q35 ${top+.7} ${right-12} ${top+3.3} L ${right-14} ${top+5.5} Q35 ${top+3.5} ${left+14} ${top+5.5}Z`} fill="#172226" stroke="#757f81" strokeWidth=".4"/>}
  {/* The black safety cell follows cabin proportions; glass pillars break it
      into true windshield, door windows, and rear glass instead of icon bars. */}
  <path d={cabinPath} fill="#111c21" stroke={shadow} strokeWidth=".65"/>
  <path d={windPath} fill={`url(#${id}glass)`} stroke="#111b23" strokeWidth=".45"/>
  <g clipPath={`url(#${id}cabinClip)`}>
    <path d={`M ${left+5} ${cabinFront+3} l15 -3 L ${right-5} ${windEnd+6} l-11 0 Z`} fill="#e8f0e9" opacity=".14"/>
    <path d={`M ${left+9} ${cabinFront+3} l3 -.4 L ${right-12} ${windEnd+4} l-2.5 0Z`} fill="#f4faf5" opacity=".28"/>
    <path d={`M ${left+windowInset+2} ${cabinFront+3} Q35 ${cabinFront+1.4} ${right-windowInset-2} ${cabinFront+3}`} fill="none" stroke="#090e10" strokeWidth="1.18"/>
    <path d={`M 25 ${cabinFront+3.6} l9 1.6 M 36 ${cabinFront+2.8} l10 1.6`} fill="none" stroke="#0e151a" strokeWidth=".63" strokeLinecap="round"/>
  </g>
  {[false,true].map(flip=><g key={String(flip)} transform={flip?'translate(70 0) scale(-1 1)':undefined}>
    <path d={`M ${left+windowInset-.55} ${windEnd-1} L ${roofLeft-.55} ${windEnd+1} L ${roofLeft-.6} ${(windEnd+rearGlass)/2-.85} L ${left+windowInset-1} ${(windEnd+rearGlass)/2-.75}Z`} fill={`url(#${id}glass)`} stroke="#050c10" strokeWidth=".37"/>
    <path d={`M ${left+windowInset-.95} ${(windEnd+rearGlass)/2+.9} L ${roofLeft-.5} ${(windEnd+rearGlass)/2+.9} L ${roofLeft-1} ${rearGlass} L ${left+windowInset+.4} ${cabinRear-2.2}Z`} fill={`url(#${id}glass)`} stroke="#080f12" strokeWidth=".35"/>
    <path d={`M ${left+windowInset} ${windEnd+2} L ${left+windowInset+.25} ${rearGlass-.3}`} stroke="#d3dbd7" strokeOpacity=".61" strokeWidth=".44" fill="none"/>
    <path d={`M ${left+4} ${cabinFront+11} L ${left+4.2} ${rearGlass+2} M ${left+3.9} ${(windEnd+rearGlass)/2+.25} H ${left+windowInset-.5}`} fill="none" stroke={shadow} strokeOpacity=".59" strokeWidth=".46"/>
    <path d={`M ${left+6.25} ${(windEnd+rearGlass)/2-2.6} v3 M ${left+6.35} ${rearGlass-6} v2.6`} stroke={bright} strokeOpacity=".8" strokeWidth=".76" strokeLinecap="round"/>
    <path d={`M ${left+3.2} ${cabinFront+17} L ${left+3.6} ${rearGlass-1}`} fill="none" stroke={flash} strokeOpacity={flip ? .35 : .63} strokeWidth=".6"/>
  </g>)}
  <path d={roofPath} fill={jeep?'#30383a':`url(#${id}horizontal)`} stroke={jeep?'#22282b':deep} strokeOpacity=".85" strokeWidth=".52"/>
  <path d={`M ${roofLeft+.9} ${windEnd+2} Q35 ${windEnd+.6} ${roofRight-1} ${windEnd+2} M ${roofLeft+1} ${windEnd+3} L ${roofLeft+.5} ${rearGlass-1.5}`} fill="none" stroke={jeep?'#77837f':flash} strokeOpacity=".67" strokeWidth=".65"/>
  {suv&&!jeep&&<><path d={`M ${roofLeft-1.4} ${windEnd+1.4} v${Math.max(3,rearGlass-windEnd-2.5)} M ${roofRight+1.4} ${windEnd+1.4} v${Math.max(3,rearGlass-windEnd-2.5)}`} stroke="#1a2429" strokeWidth="1.27" strokeLinecap="round"/><path d={`M ${roofLeft-1.4} ${windEnd+1.4} v${Math.max(3,rearGlass-windEnd-2.5)} M ${roofRight+1.4} ${windEnd+1.4} v${Math.max(3,rearGlass-windEnd-2.5)}`} stroke="#bac4c2" strokeWidth=".63" strokeLinecap="round"/></>}
  {(jeep||d.face==='volvo'||d.face==='mercedes'||d.shape==='hybrid')&&<><rect x={roofLeft+2} y={windEnd+3.6} width={roofRight-roofLeft-4} height={Math.max(3,rearGlass-windEnd-7.2)} rx={jeep ? .7 : 2} fill={jeep?'#3b4546':`url(#${id}glass)`} stroke={jeep?'#151c1d':'#1e282f'} strokeWidth=".55"/><path d={`M ${roofLeft+3.4} ${windEnd+4.5} H ${roofRight-3.3}`} stroke="#e4e8e1" strokeOpacity=".34" strokeWidth=".5"/></>}
  {jeep&&[roofLeft+4,35,roofRight-4].map(x=><path key={x} d={`M${x} ${windEnd+3.7} v${Math.max(4,rearGlass-windEnd-6.6)}`} stroke="#20282b" strokeWidth=".58"/>)}
  <path d={rearPath} fill={`url(#${id}glass)`} stroke="#131d23" strokeWidth=".55"/>
  <path d={`M ${roofLeft+.1} ${rearGlass+.9} Q35 ${rearGlass+2.4} ${roofRight-.2} ${rearGlass+.9}`} fill="none" stroke="#dce7e5" strokeOpacity=".27" strokeWidth=".65"/>
  {cabinRear-rearGlass>5&&[.35,.63].map(t=><path key={t} d={`M ${roofLeft+.2} ${rearGlass+t*(cabinRear-rearGlass)} Q35 ${rearGlass+t*(cabinRear-rearGlass)+1} ${roofRight-.2} ${rearGlass+t*(cabinRear-rearGlass)}`} stroke="#8a7770" strokeOpacity=".44" strokeWidth=".35" fill="none"/>)}
  {!jeep&&<path d={tailPath} fill={`url(#${id}hood)`} stroke={shadow} strokeWidth=".46" strokeOpacity=".53"/>}
  {/* Mirrors, wraps and light lenses are beveled rather than flat marks. */}
  {[false,true].map(flip=><g key={String(flip)} transform={flip?'translate(70 0) scale(-1 1)':undefined}>
    <path d={`M ${left+2.2} ${windEnd-4.2} L ${left-1.4} ${windEnd-4.1} Q ${left-4.4} ${windEnd-1.5} ${left-2.6} ${windEnd+.1} L ${left+2} ${windEnd+.1}Z`} fill="#0d1518" opacity=".9"/>
    <path d={`M ${left+2.1} ${windEnd-4.8} Q ${left-2.8} ${windEnd-5.2} ${left-3.1} ${windEnd-2.7} Q ${left-3.1} ${windEnd-.3} ${left+.6} ${windEnd-.7}Z`} fill={`url(#${id}mirror)`} stroke={shadow} strokeWidth=".53"/>
    <path d={`M ${left-1.7} ${windEnd-3.8} l2.7 -.4`} stroke={flash} strokeWidth=".62" strokeOpacity=".76" fill="none"/>
    {jeep?<><circle cx={left+9.2} cy={top+7} r="3.7" fill="#24292c" stroke="#6c797d" strokeWidth=".55"/><circle cx={left+9.2} cy={top+7} r="2.8" fill={`url(#${id}lamp)`} stroke="#cddbd9" strokeWidth=".48"/><path d={`M ${left+7.3} ${top+6.3} h3.2`} stroke="#edf7f7" strokeWidth=".65"/></>:<>
    <path d={low?`M ${left+2.8} ${top+10.6} L ${left+5.1} ${top+4.8} ${left+15.4} ${top+6.3} Q ${left+11.7} ${top+10.5} ${left+4.7} ${top+12.7}Z`:`M ${left+3.1} ${top+10.6} Q ${left+2.8} ${top+6.1} ${left+6.2} ${top+4.8} L ${left+13.1} ${top+6.1} L ${left+9.6} ${top+11.2}Z`} fill={`url(#${id}lamp)`} stroke="#566872" strokeWidth=".5"/>
    <path d={`M ${left+4.6} ${top+9.5} Q ${left+6.6} ${top+6.3} ${left+11.5} ${top+7.3}`} fill="none" stroke="#f8ffff" strokeWidth=".79" strokeLinecap="round"/>
    <path d={`M ${left+3.8} ${top+10.2} l1.4 1`} stroke="#e1a25a" strokeWidth=".65"/>
    </>}
    <path d={suv?`M ${left+3} ${bottom-13.5} L ${left+6.6} ${bottom-10} ${left+10.4} ${bottom-5.3} ${left+5.2} ${bottom-5.1}Z`:`M ${left+3.1} ${bottom-9.6} Q ${left+6.4} ${bottom-6.1} ${left+13.1} ${bottom-5.8} L ${left+11.7} ${bottom-3.2} Q ${left+5} ${bottom-4.1} ${left+3.1} ${bottom-7}Z`} fill={`url(#${id}tail)`} stroke="#621e22" strokeWidth=".46"/>
    <path d={`M ${left+4.3} ${bottom-8} l4.9 2.1`} stroke="#f2aba6" strokeWidth=".65" strokeOpacity=".86" strokeLinecap="round"/>
  </g>)}
  <path d={`M ${left+9} ${bottom-3.1} Q35 ${bottom-.2} ${right-9} ${bottom-3.1}`} stroke={shadow} strokeWidth=".65" strokeLinecap="round" fill="none"/>
  <path d={`M 30.4 ${bottom-2.25} h9.2`} stroke="#d3d6d2" strokeWidth=".84" strokeLinecap="round" opacity=".73"/>
  {jeep&&<g><ellipse cx="35.9" cy={bottom} rx="9.7" ry="6.9" fill="#101819" opacity=".7"/><ellipse cx="35" cy={bottom-1.1} rx="9.4" ry="6.5" fill={`url(#${id}rubber)`} stroke="#0f1719" strokeWidth=".9"/><ellipse cx="35" cy={bottom-1.1} rx="5.6" ry="3.9" fill={`url(#${id}wheel)`} stroke="#313a3d" strokeWidth=".55"/><ellipse cx="35" cy={bottom-1.1} rx="2.1" ry="1.7" fill="#353d40"/></g>}
  {color===null&&<path d="M35 53 l-3 6 h6 z" fill="#f2eee7" opacity=".8"/>}
 </svg>;
}
