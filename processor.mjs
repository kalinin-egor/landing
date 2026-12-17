// Each layer is drawn in the same isometric coordinate system.
export function processor(){
 const p=(x,y,z)=>[300+.9*(x-y),330+.44*(x+y)-z].join(',');
 const poly=(points,fill,rest='')=>`<polygon points="${points.join(' ')}" fill="${fill}" ${rest}/>`;
 const box=(x,y,z,w,d,h,top,front,side)=>{
   const a=p(x,y,z+h),b=p(x+w,y,z+h),c=p(x+w,y+d,z+h),e=p(x,y+d,z+h);
   const f=p(x+w,y,z),g=p(x+w,y+d,z),i=p(x,y+d,z);
   return poly([e,c,g,i],front)+poly([b,c,g,f],side)+poly([a,b,c,e],top);
 };
 const slab=(size,z,h,...colors)=>box(-size/2,-size/2,z,size,size,h,...colors);
 const face=(z,content)=>`<g transform="matrix(.9 .44 -.9 .44 300 ${330-z})">${content}</g>`;
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const four=fn=>repeat(4,i=>`<g transform="rotate(${90*i})">${fn(i)}</g>`);
 const lines=four(()=>repeat(17,i=>{
   const y=(i-8)*6,end=y*1.65;
   return `<path d="M81 ${y}H${89+i%4*2}l${Math.abs(end-y)} ${end-y}H134" fill="none" stroke="${i%4===0?'#ff6637':'#838481'}" stroke-width="1.4"/><circle cx="134" cy="${end}" r="1.9" fill="#e2e0d7"/>`;
 }));
 return `<svg class="processor" viewBox="0 0 600 500" aria-hidden="true">
 <defs>
 <linearGradient id="carbon" x2="1" y2="1"><stop stop-color="#494943"/><stop offset=".62" stop-color="#242421"/><stop offset="1" stop-color="#131312"/></linearGradient>
 <linearGradient id="heat" x2=".8" y2="1"><stop stop-color="#ff9865"/><stop offset=".46" stop-color="#fa5526"/><stop offset="1" stop-color="#ea3609"/></linearGradient>
 <linearGradient id="alloy"><stop stop-color="#77776e"/><stop offset=".25" stop-color="#d4d3cb"/><stop offset=".63" stop-color="#faf9f4"/><stop offset="1" stop-color="#aaa99f"/></linearGradient>
 <filter id="blur" x="-40%" y="-50%" width="180%" height="210%"><feGaussianBlur stdDeviation="15"/></filter>
 <pattern id="die-lines" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0H4" stroke="#fee4cb" stroke-width="1.1"/></pattern>
 </defs>
 ${face(5,`<g fill="none" stroke="#d5d4cc" stroke-width="1">${four(()=>`<path d="M-160 -162H165M-220 -137H220M-220 -105H220M-264 0H264" stroke-dasharray="3 4"/>`)}</g>`)}
 <g class="chip-shadow" filter="url(#blur)">${slab(268,-13,1,'#18181660','#21211e','#21211e')}</g>
 <g class="pcb">
 ${slab(286,0,13,'url(#carbon)','#191916','#090908')}
 ${slab(286,13,3,'#393935','#b9b6ad','#838379')}
 ${slab(286,16,6,'url(#carbon)','#222220','#11110f')}
 ${face(22,lines+four(()=>`<circle cx="120" cy="120" r="10" fill="#95958c"/><circle cx="120" cy="120" r="7.7" fill="#181816"/><path d="M115 120h10m-5 -5v10" stroke="#bdbeb8" stroke-width="2"/>`))}
 ${repeat(27,i=>box(-106+i*8,143,3,5,1,8,'#eee8d7','#d4b687','#90836e'))}
 ${repeat(5,i=>box(143,60+i*10,6,1,6,4,'#eee8d7','#cfb683',i===3?'#f94e23':'#8a877b'))}
 ${slab(174,22,5,'#10100f','#2e2e2b','#141414')}
 ${face(27,repeat(13,i=>repeat(13,j=>`<circle cx="${i*12-72}" cy="${j*12-72}" r="2" fill="#b5a591"/>`)))}
 </g>
 <g class="carrier">
 ${slab(189,75,11,'#bab9b1','#73736d','#4f504c')}
 ${slab(189,86,4,'url(#alloy)','#e7e6df','#adaca3')}
 ${face(90,four(()=>repeat(14,i=>`<rect x="75" y="${-65+i*9.5}" width="13" height="6" fill="#383835"/><rect x="78" y="${-65+i*9.5}" width="7" height="6" fill="#141412"/>`)))}
 ${slab(140,90,5,'#262624','#585951','#353630')}
 ${slab(125,95,1,'#df5429','#c94215','#a23817')}
 </g>
 <g class="silicon">
 ${slab(139,150,10,'#121210','#171714','#262624')}
 ${slab(139,160,5,'#e8e7dd','#b8b6ad','#87857d')}
 ${slab(134,165,11,'url(#heat)','#d43410','#a42a0e')}
 ${face(176,`<rect x="-64" y="-64" width="128" height="128" fill="none" stroke="#ff9b71"/>${four(()=>`<rect x="-58" y="-58" width="116" height="13" fill="url(#die-lines)" opacity=".7"/><path d="M-43 -39h82" stroke="#a22d11" opacity=".6"/>`)}<g fill="#fff4eb">${repeat(6,i=>`<rect x="-3" y="-28" width="6" height="56" transform="rotate(${i*30})"/>`)}</g>`)}
 </g></svg>`;
}
