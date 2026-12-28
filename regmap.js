window.TR=window.TR||(s=>s);
/* Mapa d'edificis de cada regió: cada edifici al seu lloc i, en passar-hi per sobre, la seva fitxa. Fa servir window.FMAP (famap.js). */
(function(){
const D=window.FMAP;if(!D)return;
const TOUCH=matchMedia('(hover: none)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RM=matchMedia('(prefers-reduced-motion: reduce)');
// costa detallada de cada regió (rland/rNN.js); mentrestant, la del mapa general
const landOf=n=>(window.RLAND&&window.RLAND[n])||D.land;
const lp={};const loadLand=n=>lp[n]||(lp[n]=new Promise(ok=>{if(window.RLAND&&window.RLAND[n])return ok();const sc=document.createElement('script');sc.src='rland/r'+String(n).padStart(2,'0')+'.js';sc.onload=sc.onerror=()=>ok();document.head.appendChild(sc)}));
// mapa petit de situació a cada fitxa d'edifici
window.edMaps=function(box,r){if(!box)return;const pts=r.ed.map(e=>D.bname[e.kn||e.name]||D.city[e.kc||e.city]);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;pts.forEach(([x,y])=>{x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)});
 const paint=()=>box.querySelectorAll('.edmap').forEach(m=>{const i=+m.dataset.i,[px,py]=pts[i];let w=Math.max(130,(x1-x0)*2.2+70),h=w*.75;const vx=Math.min(Math.max(px-w/2,x0-w*.3),x1+w*.3-w),vy=Math.min(Math.max(py-h/2,y0-h*.3),y1+h*.3-h),k=w/130;
  m.innerHTML=`<svg viewBox="${vx.toFixed(1)} ${vy.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}" role="img" aria-label="${esc(TR('Situació')+': '+r.ed[i].city)}"><rect x="${vx-w}" y="${vy-h}" width="${w*3}" height="${h*3}" class="sea"/><g class="ld" style="stroke-width:${.8*k}">${landOf(r.n).map(d=>`<path d="${d}"/>`).join('')}</g><circle class="pu" cx="${px}" cy="${py}" r="${9*k}"/><circle class="pt" cx="${px}" cy="${py}" r="${4.2*k}" stroke-width="${2*k}"/></svg><span class="${py-vy>h*.55?'up':''}">${esc(r.ed[i].city)}</span>`});
 paint();loadLand(r.n).then(()=>{if(box.isConnected)paint()})};
window.regMap=function(host,r,imgs,onPick){
 if(!host)return;
 const pts=r.ed.map(e=>D.bname[e.kn||e.name]||D.city[e.kc||e.city]);
 // grups: edificis massa a prop per veure'ls separats a la mida actual
 function grouping(th){const groups=[];pts.forEach((p,i)=>{let g=groups.find(g=>Math.hypot(g.x-p[0],g.y-p[1])<th);if(!g){g={x:p[0],y:p[1],items:[],cities:new Set()};groups.push(g)}g.items.push(i);g.cities.add(r.ed[i].city);g.x=g.items.reduce((a,j)=>a+pts[j][0],0)/g.items.length;g.y=g.items.reduce((a,j)=>a+pts[j][1],0)/g.items.length});return groups}
 let groups=[];
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;pts.forEach(([x,y])=>{x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)});
 const AR=host.clientWidth<560?4/3:16/9;
 let w=Math.max(70,(x1-x0)*1.5+40),h=Math.max(70/AR,(y1-y0)*1.5+34);if(w/h<AR)w=h*AR;else h=w/AR;
 let vb=[(x0+x1)/2-w/2,(y0+y1)/2-h/2,w,h];const vb0=vb.slice(),ZMIN=vb0[2]/5,ZMAX=vb0[2]*3.3;
 host.innerHTML=`<div class="rm" style="--ar:${AR}"><svg viewBox="${vb.map(v=>v.toFixed(1)).join(' ')}" role="img" aria-label="Mapa amb els edificis emblemàtics de ${esc(r.title)}"><defs><filter id="rmsh" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="1" stdDeviation="2" flood-color="#000" flood-opacity=".3"/></filter><clipPath id="rmc" clipPathUnits="objectBoundingBox"><circle cx=".5" cy=".5" r=".5"/></clipPath></defs><rect class="sea" x="${vb[0]-w*4}" y="${vb[1]-h*4}" width="${w*9}" height="${h*9}"/><g class="ld">${landOf(r.n).map(d=>`<path d="${d}"/>`).join('')}</g><g class="ln"></g><g class="cl"></g><g class="ps"></g></svg><div class="rmz" role="group" aria-label="${TR('Zoom del mapa')}"><button type="button" data-z="1" aria-label="${TR('Apropa')}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10"/></svg></button><button type="button" data-z="-1" aria-label="${TR('Allunya')}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10"/></svg></button><button type="button" data-z="0" aria-label="${TR('Torna a la vista inicial')}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 6V3.5H6M10 3.5h2.5V6M12.5 10v2.5H10M6 12.5H3.5V10"/></svg></button></div><div class="rmcard" aria-hidden="true"></div><p class="rmhint">${TOUCH?TR('Toqueu un edifici per veure’l i torneu-lo a tocar per anar a la seva fitxa. Feu zoom amb dos dits o amb els botons + i −.'):TR('Passeu per sobre d’un edifici per veure’l. Toqueu-lo per anar a la seva fitxa.')}</p></div>`;
 const wrap=host.firstChild,svg=wrap.querySelector('svg'),ps=svg.querySelector('.ps'),cl=svg.querySelector('.cl'),ln=svg.querySelector('.ln'),card=wrap.querySelector('.rmcard');
 loadLand(r.n).then(()=>{if(!host.isConnected)return;svg.querySelector('.ld').innerHTML=landOf(r.n).map(d=>`<path d="${d}"/>`).join('')});
 let popped=false;
 function draw(){
  const k=vb[2]/Math.max(svg.clientWidth,1),Rr=(svg.clientWidth<560?16:26)*k*Math.min(1,Math.max(.42,Math.sqrt(vb0[2]/vb[2])));
  groups=grouping(Rr*1.6);
  svg.querySelector('#rmsh feDropShadow').setAttribute('dy',1.5*k);svg.querySelector('#rmsh feDropShadow').setAttribute('stdDeviation',2.5*k);
  svg.style.setProperty('--k',k);
  let s='',c='',l='';
  const P=[];groups.forEach((g,gi)=>{const n=g.items.length;g.items.forEach((it,j)=>{const ang=n>1?(-Math.PI/2+j*2*Math.PI/n):0,off=n>1?Rr*(n>4?2.25:n>3?1.9:n>2?1.6:1.25):0;P.push({i:it,g:gi,j,ax:g.x,ay:g.y,x:g.x+Math.cos(ang)*off,y:g.y+Math.sin(ang)*off})})});
  const md=Rr*2+5*k;for(let it=0;it<60;it++){let mv=0;for(let a=0;a<P.length;a++)for(let b=a+1;b<P.length;b++){let dx=P[b].x-P[a].x,dy=P[b].y-P[a].y,d=Math.hypot(dx,dy);if(d<md){if(d<1e-6){dx=Math.cos(a+b);dy=Math.sin(a+b);d=1}const f=(md-d)/2;P[a].x-=dx/d*f;P[a].y-=dy/d*f;P[b].x+=dx/d*f;P[b].y+=dy/d*f;mv=1}}if(!mv)break}
  const cent=new Set();P.forEach(q=>{const disp=Math.hypot(q.x-q.ax,q.y-q.ay)>Rr*.35;if(disp){l=`<line x1="${q.ax}" y1="${q.ay}" x2="${q.x}" y2="${q.y}" stroke-width="${1.6*k}"/>`+l;if(!cent.has(q.g)){cent.add(q.g);l+=`<circle class="ct" cx="${q.ax}" cy="${q.ay}" r="${4*k}" stroke-width="${2*k}"/>`}}
   const e=r.ed[q.i],x=q.x,y=q.y;s+=`<g class="rp" tabindex="0" role="button" data-i="${q.i}" aria-label="${esc(e.name)}, ${esc(e.city)}" style="transform-origin:${x}px ${y}px;--d:${(q.g*120+q.j*70)}ms"><circle class="halo" cx="${x}" cy="${y}" r="${Rr}"/><circle class="ring" cx="${x}" cy="${y}" r="${Rr+2.4*k}" filter="url(#rmsh)"/><image href="${imgs[q.i]||''}" x="${x-Rr}" y="${y-Rr}" width="${2*Rr}" height="${2*Rr}" clip-path="url(#rmc)" preserveAspectRatio="xMidYMid slice"/></g>`});
  groups.forEach((g,gi)=>{const my=P.filter(q=>q.g===gi);const yb=Math.max(...my.map(q=>q.y)),xs=my.filter(q=>q.y>yb-Rr*.5).map(q=>q.x),lx=(Math.min(...xs)+Math.max(...xs))/2;c+=`<text x="${lx}" y="${yb+Rr+13*k}" font-size="${12*k}" stroke-width="${3.5*k}">${esc([...g.cities].join(' · '))}</text>`});
  ps.innerHTML=s;cl.innerHTML=c;ln.innerHTML=l;wrap.classList.toggle('zin',vb[2]<vb0[2]*.98);
  if(popped||RM.matches)wrap.classList.add('in');
 }
 draw();
 // zoom i desplaçament: botons, roda amb Ctrl o pessic al trackpad, dos dits i arrossegar
 const setVB=v=>{const W=Math.max(ZMIN,Math.min(ZMAX,v[2])),H=W*vb0[3]/vb0[2],cx=v[0]+v[2]/2,cy=v[1]+v[3]/2,M=vb0[2]*2.2;vb=[Math.max(vb0[0]-M,Math.min(vb0[0]+vb0[2]+M-W,cx-W/2)),Math.max(vb0[1]-M*.6,Math.min(vb0[1]+vb0[3]+M*.6-H,cy-H/2)),W,H];svg.setAttribute('viewBox',vb.map(q=>q.toFixed(2)).join(' '));card.classList.remove('on');cur=-1;wrap.classList.remove('foc');draw()};
 let za=0;const zoomTo=(f,px,py)=>{const W=Math.max(ZMIN,Math.min(ZMAX,vb[2]*f)),fx=px==null?.5:px,fy=py==null?.5:py;const ax=vb[0]+vb[2]*fx,ay=vb[1]+vb[3]*fy,H=W*vb0[3]/vb0[2];setVB([ax-W*fx,ay-H*fy,W,H])};
 const animTo=(t)=>{cancelAnimationFrame(za);const f=vb.slice(),t0=performance.now(),ms=RM.matches?0:420,ease=u=>1-Math.pow(1-u,3);const st=n=>{const u=ms?Math.min(1,(n-t0)/ms):1,e=ease(u);setVB(f.map((q,i)=>q+(t[i]-q)*e));if(u<1)za=requestAnimationFrame(st)};za=requestAnimationFrame(st)};
 wrap.querySelector('.rmz').addEventListener('click',e=>{const b=e.target.closest('[data-z]');if(!b)return;const z=+b.dataset.z;if(!z){animTo(vb0);return}const W=Math.max(ZMIN,Math.min(ZMAX,vb[2]*(z>0?.6:1/.6))),H=W*vb0[3]/vb0[2],cx=vb[0]+vb[2]/2,cy=vb[1]+vb[3]/2;animTo([cx-W/2,cy-H/2,W,H])});
 svg.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();const b=svg.getBoundingClientRect();zoomTo(Math.exp(e.deltaY*.01),(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height)},{passive:false});
 const ptr=new Map();let pan=null,moved=false,lpt='mouse';
 svg.addEventListener('pointerdown',e=>{lpt=e.pointerType;if(e.button)return;ptr.set(e.pointerId,[e.clientX,e.clientY]);moved=false;if(ptr.size===1&&(e.pointerType==='mouse'||wrap.classList.contains('zin')))pan={x:e.clientX,y:e.clientY,vb:vb.slice()};if(ptr.size===2){const[a,b]=[...ptr.values()];pan={pinch:Math.hypot(a[0]-b[0],a[1]-b[1]),vb:vb.slice(),cx:(a[0]+b[0])/2,cy:(a[1]+b[1])/2}}});
 svg.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId)||!pan)return;ptr.set(e.pointerId,[e.clientX,e.clientY]);const bb=svg.getBoundingClientRect(),sc=pan.vb[2]/bb.width;
  if(pan.pinch&&ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),f=pan.pinch/Math.max(d,1),W=Math.max(ZMIN,Math.min(ZMAX,pan.vb[2]*f)),fx=(pan.cx-bb.left)/bb.width,fy=(pan.cy-bb.top)/bb.height,ax=pan.vb[0]+pan.vb[2]*fx,ay=pan.vb[1]+pan.vb[3]*fy,H=W*vb0[3]/vb0[2];moved=true;setVB([ax-W*fx,ay-H*fy,W,H]);return}
  const dx=e.clientX-pan.x,dy=e.clientY-pan.y;if(!moved&&Math.hypot(dx,dy)<5)return;if(!moved){moved=true;try{svg.setPointerCapture(e.pointerId)}catch(_){}}wrap.classList.add('drag');setVB([pan.vb[0]-dx*sc,pan.vb[1]-dy*sc,pan.vb[2],pan.vb[3]])});
 const up=e=>{ptr.delete(e.pointerId);if(!ptr.size){pan=null;wrap.classList.remove('drag')}};svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
 svg.addEventListener('click',e=>{if(moved){e.stopPropagation();e.preventDefault();moved=false}},true);
 const io=new IntersectionObserver(es=>{if(es[0].isIntersecting){io.disconnect();popped=true;wrap.classList.add('in');setTimeout(()=>wrap.classList.add('done'),2600)}},{threshold:.35});io.observe(wrap);
 let cur=-1,hideT=0;
 function show(i,el){clearTimeout(hideT);const e=r.ed[i];
  if(cur!==i){cur=i;card.innerHTML=`<img src="${imgs[i]||''}" alt=""><div class="b"><p class="ty">${esc(e.tipus)}</p><h4>${esc(e.name)}</h4><p class="cy">${esc(e.city)}</p><p class="vv">${esc(e.veu.charAt(0).toUpperCase()+e.veu.slice(1))}</p><span class="go">${TR('Veure la fitxa')}</span></div>`;
   card.classList.remove('on');void card.offsetWidth}
  const wr=wrap.getBoundingClientRect(),pr=el.getBoundingClientRect(),cw=Math.min(300,wr.width-24),px=pr.left+pr.width/2-wr.left,py=pr.top+pr.height/2-wr.top;
  if(wr.width<560){card.classList.add('dock');card.style.width='';card.style.left='10px';card.classList.add('on');const sh=svg.getBoundingClientRect().height;card.style.top=Math.max(10,sh-card.offsetHeight-10)+'px';card.style.transformOrigin='50% 100%';ps.querySelectorAll('.rp').forEach(p=>p.classList.toggle('hov',+p.dataset.i===i));wrap.classList.add('foc');return}card.classList.remove('dock');
  card.style.width=cw+'px';
  const ch=card.offsetHeight||260;let left=px+pr.width/2+12,top=py-ch/2,ox='0%';
  if(left+cw>wr.width-12){left=px-pr.width/2-12-cw;ox='100%'}
  if(left<12){left=Math.max(12,Math.min(wr.width-cw-12,px-cw/2));top=py+pr.height/2+10;ox='50%';if(top+ch>wr.height-12)top=py-pr.height/2-10-ch}
  top=Math.max(12,Math.min(wr.height-ch-12,top));
  card.style.left=left+'px';card.style.top=top+'px';card.style.transformOrigin=`${ox} ${Math.max(0,Math.min(100,(py-top)/ch*100))}%`;
  card.classList.add('on');ps.querySelectorAll('.rp').forEach(p=>p.classList.toggle('hov',+p.dataset.i===i));wrap.classList.add('foc')}
 function hide(){hideT=setTimeout(()=>{card.classList.remove('on');cur=-1;ps.querySelectorAll('.rp').forEach(p=>p.classList.remove('hov'));wrap.classList.remove('foc')},120)}
 const pick=i=>onPick&&onPick(i);
 ps.addEventListener('pointerover',e=>{const p=e.target.closest('.rp');if(p&&e.pointerType==='mouse')show(+p.dataset.i,p)});
 ps.addEventListener('pointerout',e=>{const p=e.target.closest('.rp');if(p&&e.pointerType==='mouse'&&!p.contains(e.relatedTarget))hide()});
 ps.addEventListener('focusin',e=>{const p=e.target.closest('.rp');if(p&&lpt==='mouse'&&!TOUCH)show(+p.dataset.i,p)});
 ps.addEventListener('focusout',hide);
 ps.addEventListener('click',e=>{const p=e.target.closest('.rp');if(!p)return;const i=+p.dataset.i;
  if((TOUCH||lpt!=='mouse')&&cur!==i){show(i,p);return}pick(i)});
 ps.addEventListener('keydown',e=>{const p=e.target.closest('.rp');if(p&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pick(+p.dataset.i)}});
 card.addEventListener('pointerenter',()=>clearTimeout(hideT));card.addEventListener('pointerleave',hide);
 card.addEventListener('click',()=>{if(cur>=0)pick(cur)});
 svg.addEventListener('click',e=>{if(!e.target.closest('.rp')&&cur>=0){card.classList.remove('on');cur=-1;wrap.classList.remove('foc');ps.querySelectorAll('.rp').forEach(p=>p.classList.remove('hov'))}});
 let rt=0;const ro=new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(()=>{if(host.isConnected){card.classList.remove('on');cur=-1;draw()}else ro.disconnect()},120)});ro.observe(svg);
};
})();
/* Materials de la regió: targeta amb on s'utilitzava i com es treballava */
window.matPop=function(box){
 if(!box||!window.MATINFO)return;const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const card=document.createElement('div');card.className='mtcard';card.setAttribute('role','tooltip');box.appendChild(card);
 let cur=null,t=0;
 function show(el){clearTimeout(t);const name=el.querySelector('b')?el.querySelector('b').textContent:el.dataset.m,info=(window.LANG==='es'&&window.ES.mat?window.ES.mat:window.MATINFO)[el.dataset.m];if(!info)return;
  if(cur!==el){cur=el;card.innerHTML=`<p class="t">${esc(name)}</p><p class="h">${TR('On s’utilitzava')}</p><p>${esc(info[0])}</p><p class="h">${TR('Com es treballava')}</p><p>${esc(info[1])}</p>`;card.classList.remove('on');void card.offsetWidth}
  box.querySelectorAll('.mt').forEach(m=>m.classList.toggle('hov',m===el));box.classList.add('foc');
  const br=box.getBoundingClientRect(),er=el.getBoundingClientRect(),cw=Math.min(320,br.width);card.style.width=cw+'px';
  const ch=card.offsetHeight;let left=er.left-br.left+er.width/2-cw/2;left=Math.max(0,Math.min(br.width-cw,left));
  let top=er.top-br.top+er.width+10,oy='0%';if(er.top+er.width+10+ch>innerHeight-10&&er.top-ch-10>60){top=er.top-br.top-ch-10;oy='100%'}
  card.style.left=left+'px';card.style.top=top+'px';card.style.transformOrigin=`${er.left-br.left+er.width/2-left}px ${oy}`;card.classList.add('on');el.setAttribute('aria-describedby','mtc');card.id='mtc'}
 function hide(){t=setTimeout(()=>{card.classList.remove('on');box.classList.remove('foc');box.querySelectorAll('.mt').forEach(m=>{m.classList.remove('hov');m.removeAttribute('aria-describedby')});cur=null},120)}
 box.addEventListener('pointerover',e=>{const m=e.target.closest('.mt');if(m&&e.pointerType==='mouse')show(m)});
 box.addEventListener('pointerout',e=>{const m=e.target.closest('.mt');if(m&&e.pointerType==='mouse'&&!m.contains(e.relatedTarget))hide()});
 box.addEventListener('focusin',e=>{const m=e.target.closest('.mt');if(m)show(m)});box.addEventListener('focusout',hide);
 box.addEventListener('click',e=>{const m=e.target.closest('.mt');if(!m)return;if(cur===m&&e.pointerType!=='mouse'){clearTimeout(t);card.classList.remove('on');box.classList.remove('foc');m.classList.remove('hov');cur=null}else show(m)});
 card.addEventListener('pointerenter',()=>clearTimeout(t));card.addEventListener('pointerleave',hide);
};
