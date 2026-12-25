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
export default function DealerCarArt({slug,title,bodyStyle,color,front=false}:{slug:string|null;title:string;bodyStyle:string|null;color:string|null;front?:boolean}) {
 const id=useId().replace(/:/g,'');
 const d=designFor(slug,title,bodyStyle),c=paint(color);
 const boxy=d.shape==='jeep'||d.shape==='suv';
 const compact=d.shape==='hatch'||d.shape==='hybrid';
 const top=60-d.length/2,bottom=60+d.length/2,left=35-d.width/2,right=35+d.width/2;
 const glassTop=top+(d.shape==='jeep'?25:d.shape==='hybrid'?13:20),roofBottom=glassTop+d.roof;
 const bodyPath=boxy?`M ${left+7} ${top} Q ${left} ${top} ${left} ${top+9} L ${left+1} ${bottom-8} Q ${left+1} ${bottom} ${left+8} ${bottom} H ${right-8} Q ${right} ${bottom} ${right} ${bottom-8} V ${top+8} Q ${right} ${top} ${right-8} ${top}Z`:
 `M ${left+11} ${top} Q 35 ${top-3} ${right-11} ${top} Q ${right} ${top+4} ${right-1} ${top+20} L ${right-2} ${bottom-13} Q ${right-5} ${bottom+2} 35 ${bottom} Q ${left+5} ${bottom+2} ${left+2} ${bottom-13} L ${left+1} ${top+20} Q ${left} ${top+4} ${left+11} ${top}Z`;
 if(front) {
   const high=boxy||d.shape==='crossover',roofY=high?44:59,baseY=high?151:143;
   const wide=high?24:27;
   const grill=d.face;
   return <svg viewBox="0 0 300 195" role="img" aria-label={`Ilustración frontal de ${title}`} className="dp-car-front">
    <defs>
      <linearGradient id={id+'paint'} x1="0" y1="0" x2="0.65" y2="1"><stop stopColor="#fff" stopOpacity=".7"/><stop offset=".37" stopColor={c}/><stop offset="1" stopColor={c}/></linearGradient>
      <linearGradient id={id+'window'} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#467082"/><stop offset=".45" stopColor="#172a35"/><stop offset="1" stopColor="#091215"/></linearGradient>
      <linearGradient id={id+'trim'} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#e4e7e5"/><stop offset=".5" stopColor="#777d7e"/><stop offset="1" stopColor="#d5d9d9"/></linearGradient>
      <radialGradient id={id+'shadow'}><stop stopColor="#000" stopOpacity=".63"/><stop offset="1" stopColor="#000" stopOpacity="0"/></radialGradient>
    </defs>
    <ellipse cx="150" cy="167" rx="144" ry="20" fill={`url(#${id}shadow)`}/>
    <rect x="37" y={baseY-22} width="28" height="42" rx="10" fill="#171a1d"/><rect x="235" y={baseY-22} width="28" height="42" rx="10" fill="#171a1d"/>
    <path d={`M 63 ${roofY+47} L 87 ${roofY+10} Q 94 ${roofY} 113 ${roofY} H 187 Q 205 ${roofY} 213 ${roofY+10} L 237 ${roofY+47} Z`} fill={c} stroke="#1d272e" strokeWidth="1.8"/>
    <path d={`M 72 ${roofY+39} L 94 ${roofY+11} Q 98 ${roofY+7} 114 ${roofY+7} H 186 Q 202 ${roofY+7} 206 ${roofY+11} L 228 ${roofY+39} Z`} fill={`url(#${id}window)`} stroke="#536572" strokeWidth="1.2"/>
    <path d={`M 96 ${roofY+11} l 36 -2 -38 29 -19 0 Z`} fill="#c0e5ee" opacity=".11"/>
    <path d={`M 65 ${roofY+40} l -22 -3 q -9 0 -10 10 l 22 7 12 -7 Z M 235 ${roofY+40} l22 -3 q9 0 10 10 l-22 7 -12 -7 Z`} fill={c} stroke="#1c2529" strokeWidth="2"/>
    <path d={`M ${wide} 110 Q 28 92 63 ${roofY+40} Q 150 ${roofY+44} 237 ${roofY+40} Q 272 92 ${300-wide} 110 L ${300-wide-4} ${baseY-3} Q 268 ${baseY+10} 250 ${baseY+10} H 50 Q 32 ${baseY+10} ${wide+4} ${baseY-3}Z`} fill={`url(#${id}paint)`} stroke="#1e252a" strokeWidth="2.3"/>
    <path d={`M 61 ${roofY+46} Q 150 ${roofY+50} 239 ${roofY+46} M 67 ${roofY+46} L 49 111 M 233 ${roofY+46} L 251 111`} fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth="1.8"/>
    {grill==='jeep'?<>
      <rect x="88" y="104" width="124" height="44" rx="5" fill="#30363a" stroke="#7f8181"/>
      {Array.from({length:7},(_,i)=><rect key={i} x={94+i*17} y="108" width="11" height="35" rx="4" fill="#0a0e11" stroke="#777" strokeWidth=".7"/>)}
      {[64,236].map(x=><g key={x}><circle cx={x} cy="119" r="15" fill="#0d171d" stroke="#636d73" strokeWidth="2"/><circle cx={x} cy="119" r="11.5" fill="#b7d5dd" stroke="#e9f8f9" strokeWidth="2"/><path d={`M ${x-8} 119 h16`} stroke="#fff" strokeWidth="3"/></g>)}
    </>:<>
      <path d={grill==='nissan'?'M102 106 H198 L181 143 H119Z':grill==='tiger'?'M94 111 Q119 103 150 110 Q180 103 206 111 L191 137 H109Z':grill==='mercedes'?'M94 113 Q150 101 206 113 L197 137 Q150 143 103 137Z':grill==='subaru'?'M101 108 H199 L213 121 190 143 H110 L87 121Z':grill==='volvo'?'M98 106 H202 L199 145 H101Z':'M94 107 H206 L194 142 H106Z'} fill="#182126" stroke={`url(#${id}trim)`} strokeWidth="2.2"/>
      {grill==='volvo'?<>{Array.from({length:12},(_,i)=><path key={i} d={`M ${108+i*7.5} 110 v30`} stroke="#767c7d" strokeWidth="2"/>)}<path d="M105 142 195 108" stroke="#b5c1c3" strokeWidth="3"/></>:grill==='mercedes'?<>
       {Array.from({length:14},(_,i)=><circle key={i} cx={109+(i%7)*14} cy={118+Math.floor(i/7)*11} r="1.6" fill="#b5bcbc"/>)}<path d="M103 127 H197" stroke="#a7b0b3" strokeWidth="3"/><circle cx="150" cy="125" r="13" fill="#232b2e" stroke="#bcc3c5" strokeWidth="2.5"/>
      </>:<>
       {[115,122,129,136].map(y=><path key={y} d={`M 107 ${y} H193`} stroke="#858f91" strokeOpacity=".7" strokeWidth={grill==='toyota'?1.3:2}/>)}{grill==='nissan'&&<path d="M102 108 122 139 H178 L198 108" stroke="#bfc8c9" strokeWidth="3" fill="none"/>}
      </>}
      {[false,true].map(flip=><g key={String(flip)} transform={flip?'translate(300 0) scale(-1 1)':undefined}>
       <path d={d.lights===1?'M40 104 L90 109 99 121 51 118 Q41 116 40 104Z':d.lights===2?'M42 101 Q74 103 94 119 L86 126 49 117Z':'M39 107 L94 112 98 118 48 122Z'} fill="#12212a" stroke="#acb5b9" strokeWidth="1.4"/>
       <path d={grill==='volvo'?'M48 111 H84 M67 105 V118':d.lights===3?'M47 114 87 115':'M49 111 Q69 107 87 117'} stroke="#f0faff" strokeWidth="3.8" strokeLinecap="round" fill="none"/>
      </g>)}
    </>}
    <path d={`M 62 ${baseY-10} Q 150 ${baseY-5} 238 ${baseY-10} L 232 ${baseY+3} H 68Z`} fill="#192126" opacity=".85"/>
    <path d={`M 39 ${baseY-11} L 53 ${baseY-7} M 261 ${baseY-11} L 247 ${baseY-7}`} stroke="#d6dee0" strokeWidth="3" strokeLinecap="round"/>
    <rect x="125" y={baseY-2} width="50" height="12" rx="3" fill="#111315"/><text x="150" y={baseY+6.5} fill="#f2eee7" fontSize="7" fontWeight="700" textAnchor="middle" letterSpacing="1.1">DEALERPASS</text>
   </svg>;
 }
 return <svg viewBox="0 0 70 120" aria-hidden="true" className="dp-car-top">
  <defs><linearGradient id={id+'b'}><stop stopColor="#172029" stopOpacity=".75"/><stop offset=".24" stopColor={c}/><stop offset=".53" stopColor={c}/><stop offset=".86" stopColor={c}/><stop offset="1" stopColor="#24313a"/></linearGradient><linearGradient id={id+'g'} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#466878"/><stop offset=".35" stopColor="#233a48"/><stop offset="1" stopColor="#101e27"/></linearGradient></defs>
  <path d={bodyPath} transform="translate(2 3)" fill="#050708" opacity=".48"/>
  {[top+15,bottom-29].map(y=><g key={y}><rect x={left-3.5} y={y} width={boxy?8:6.4} height="15" rx="2.3" fill="#14181b"/><rect x={right-(boxy?4.5:2.9)} y={y} width={boxy?8:6.4} height="15" rx="2.3" fill="#14181b"/></g>)}
  <path d={bodyPath} fill={`url(#${id}b)`} stroke="#10191c" strokeWidth="1.25"/>
  <path d={`M ${left+6} ${glassTop+5} Q 35 ${glassTop-4} ${right-6} ${glassTop+5} L ${right-8} ${glassTop+13} Q 35 ${glassTop+8} ${left+8} ${glassTop+13} Z`} fill={`url(#${id}g)`} stroke="#10191f" strokeWidth=".8"/>
  <path d={`M ${left+7} ${glassTop+14} L ${left+9} ${roofBottom+1} L ${left+13} ${roofBottom+1} V ${glassTop+15} Z M ${right-7} ${glassTop+14} L ${right-9} ${roofBottom+1} L ${right-13} ${roofBottom+1} V ${glassTop+15}Z`} fill="#15242e" stroke="#8fa6ae" strokeOpacity=".3" strokeWidth=".6"/>
  <rect x={left+13} y={glassTop+13} width={d.width-26} height={Math.max(12,d.roof-13)} rx={boxy?1.5:5} fill={d.shape==='jeep'?'#242c31':c} stroke="#fff" strokeOpacity=".18" strokeWidth=".75"/>
  {boxy&&d.shape!=='jeep'&&<><path d={`M ${left+10} ${glassTop+15} v${d.roof-16} M ${right-10} ${glassTop+15} v${d.roof-16}`} stroke="#a4adb0" strokeWidth=".8"/><rect x="26" y={glassTop+19} width="18" height={Math.max(9,d.roof-24)} rx="3" fill="#233b48" opacity=".85"/></>}
  <path d={`M ${left+9} ${roofBottom+2} Q35 ${roofBottom+7} ${right-9} ${roofBottom+2} L ${right-10} ${Math.min(bottom-8,roofBottom+(compact?15:10))} Q35 ${Math.min(bottom-4,roofBottom+(compact?18:14))} ${left+10} ${Math.min(bottom-8,roofBottom+(compact?15:10))} Z`} fill={`url(#${id}g)`} stroke="#10191f" strokeWidth=".7"/>
  <path d={`M ${left+7} ${top+10} Q35 ${top+3} ${right-7} ${top+10} M ${left+7} ${top+15} L ${left+9} ${glassTop+1} M ${right-7} ${top+15} L ${right-9} ${glassTop+1}`} stroke="#fff" strokeOpacity=".35" fill="none" strokeWidth=".85"/>
  <ellipse cx={left-1} cy={glassTop+9} rx="3.2" ry="2.8" fill={c} stroke="#30383a" strokeWidth=".6"/><ellipse cx={right+1} cy={glassTop+9} rx="3.2" ry="2.8" fill={c} stroke="#30383a" strokeWidth=".6"/>
  {d.shape==='jeep'?<><path d={`M ${left+9} ${top+6} H ${right-9}`} stroke="#0b1113" strokeWidth="3"/>{[left+7,right-7].map(x=><circle key={x} cx={x} cy={top+7} r="2.8" fill="#eaf8f8"/>)}<ellipse cx="35" cy={bottom-1.6} rx="10" ry="7.6" fill="#252b2e" stroke="#13171a" strokeWidth="1.5"/><ellipse cx="35" cy={bottom-2} rx="6.2" ry="4.3" fill="#60696e"/></>:<>
  <path d={`M ${left+4} ${top+7} L ${left+12} ${top+5} M ${right-4} ${top+7} L ${right-12} ${top+5}`} stroke="#eaf5ff" strokeWidth={d.lights===3?1.8:2.5} strokeLinecap="round"/>
  <path d={`M ${left+4} ${bottom-7} L ${left+11} ${bottom-5} M ${right-4} ${bottom-7} L ${right-11} ${bottom-5}`} stroke="#ee6761" strokeWidth="2.7" strokeLinecap="round"/></>}
  <path d={`M ${left+4} ${glassTop+18} L ${left+4} ${roofBottom-2} M ${right-4} ${glassTop+18} L ${right-4} ${roofBottom-2}`} stroke="#fff" strokeOpacity=".2" strokeWidth=".6" fill="none"/>
  {color===null&&<path d="M35 53 l-3 6 h6 z" fill="#f2eee7" opacity=".8"/>}
 </svg>;
}
