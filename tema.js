/* Tema compartido del visor y la galería (repositorio gb-shared). Todo vive en el objeto GB. */
(function(){
'use strict';
const GB=window.GB={},$=id=>document.getElementById(id);
const el=GB.el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
GB.IC={palette:'<path d="M12 3a9 9 0 100 18c1.4 0 2-1 1.5-2.2-.5-1.3.3-2.3 1.7-2.3H17a4 4 0 004-4c0-5-4-9.5-9-9.5z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="15" cy="7" r="1.2"/>',
 image:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 8"/>',
 grid:'<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 4-6 8-6s8 2 8 6"/>',
 link:'<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
 db:'<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 115 0c0 1.6-2.5 2-2.5 3.8M12 17v.2"/>',
 chev:'<path d="M9 5l7 7-7 7"/>',back:'<path d="M15 5l-7 7 7 7"/>'};
GB.ic=(n,z=24)=>{const s=el('span','ic');s.innerHTML='<svg viewBox="0 0 24 24" width="'+z+'" height="'+z+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+GB.IC[n]+'</svg>';return s};
GB.toast=t=>{let e=$('gbt');if(!e){e=el('div','gb-toast');e.id='gbt';document.body.append(e)}e.textContent=t;e.style.display='block';clearTimeout(GB._tt);GB._tt=setTimeout(()=>e.style.display='none',2600)};

/* ajustes compartidos: se guardan en localStorage (mismo origen en las dos webs) */
const K='gb-theme',D={theme:'dark',hue:260,fs:1,anim:true,simple:false,mode:'daily',blur:14,veil:55,sat:100,dyn:true,date:'',ref:'',custom:'',dom:null};
GB.get=()=>{try{return{...D,...JSON.parse(localStorage.getItem(K)||'{}')}}catch(e){return{...D}}};
GB.set=o=>{try{localStorage.setItem(K,JSON.stringify({...GB.get(),...o}))}catch(e){}};
GB.HUES=[[260,'Lavanda'],[330,'Rosa'],[165,'Menta'],[28,'Durazno'],[210,'Cielo'],[100,'Hierba'],[0,'Rojo'],[45,'Ámbar']];
GB.dyn=null;GB.onChange=null;
GB.hue=()=>GB.dyn?GB.dyn.h:GB.get().hue;
GB.theme=()=>{const t=GB.get(),dark=t.theme==='dark'||(t.theme==='auto'&&matchMedia('(prefers-color-scheme:dark)').matches),h=GB.hue(),r=document.documentElement.style,v=(k,x)=>r.setProperty(k,x);
  if(dark){v('--bg',`hsl(${h} 12% 7%)`);v('--s1',`hsl(${h} 12% 11%)`);v('--s2',`hsl(${h} 11% 15%)`);v('--s3',`hsl(${h} 10% 20%)`);v('--ink',`hsl(${h} 20% 92%)`);v('--ink2',`hsl(${h} 10% 70%)`);v('--p',`hsl(${h} 90% 83%)`);v('--onp',`hsl(${h} 60% 16%)`);v('--pc',`hsl(${h} 35% 28%)`);v('--opc',`hsl(${h} 90% 92%)`)}
  else{v('--bg',`hsl(${h} 30% 98%)`);v('--s1',`hsl(${h} 25% 94%)`);v('--s2',`hsl(${h} 22% 90%)`);v('--s3',`hsl(${h} 20% 85%)`);v('--ink',`hsl(${h} 25% 12%)`);v('--ink2',`hsl(${h} 10% 38%)`);v('--p',`hsl(${h} 55% 40%)`);v('--onp','#fff');v('--pc',`hsl(${h} 90% 90%)`);v('--opc',`hsl(${h} 60% 18%)`)}
  v('--card','var(--s2)');v('--card2','var(--s3)');v('--soft','var(--ink2)');v('--acc','var(--p)');v('--accink','var(--onp)');
  r.colorScheme=dark?'dark':'light';const m=document.querySelector('meta[name=theme-color]');if(m)m.content=dark?'#101014':'#f7f5fb';
  document.body.style.zoom=t.fs;document.body.classList.toggle('noanim',!t.anim)};

/* fondo diario con color dominante */
const dbc={},dbo=n=>dbc[n]||(dbc[n]=new Promise((res,rej)=>{const r=indexedDB.open(n,1);
  r.onupgradeneeded=()=>{const d=r.result;if(n==='gb')d.createObjectStore('m');else{d.createObjectStore('items',{keyPath:'id'});d.createObjectStore('blobs');d.createObjectStore('thumbs')}};
  r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}));
const sget=(n,st,k)=>dbo(n).then(d=>new Promise(res=>{try{const q=d.transaction(st).objectStore(st).get(k);q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)}catch(e){res(null)}})).catch(()=>null);
const sall=(n,st)=>dbo(n).then(d=>new Promise(res=>{try{const q=d.transaction(st).objectStore(st).getAll();q.onsuccess=()=>res(q.result||[]);q.onerror=()=>res([])}catch(e){res([])}})).catch(()=>[]);
const sput=(n,st,k,v)=>dbo(n).then(d=>new Promise((res,rej)=>{const t=d.transaction(st,'readwrite');t.objectStore(st).put(v,k);t.oncomplete=res;t.onerror=()=>rej(t.error)}));
const sdel=(n,st,k)=>dbo(n).then(d=>{try{d.transaction(st,'readwrite').objectStore(st).delete(k)}catch(e){}}).catch(()=>0);
const lsj=k=>{try{return JSON.parse(localStorage.getItem(k)||'[]')}catch(e){return[]}};
GB.pool=async()=>{const o=[];(await sall('gb-lib','items')).forEach(i=>{if(i.src==='image')o.push('L:'+i.id)});
  lsj('fav').forEach(c=>{if(c.type==='img'&&c.k)o.push('F:'+c.k)});lsj('col').forEach(c=>{if(c.type==='img'&&c.k)o.push('C:'+c.k)});return[...new Set(o)]};
async function blobOf(ref){const t=ref[0],k=ref.slice(2);if(t==='U')return sget('gb-lib','blobs','bg:'+k);if(t==='L')return sget('gb-lib','blobs',k);
  const l=await sget('gb','m',k);if(l)return l;const it=lsj(t==='F'?'fav':'col').find(c=>c.k===k);if(!it||!it.full)return null;
  try{const r=await fetch(it.full);return r.ok?await r.blob():null}catch(e){return null}}
async function thumbOf(ref){const t=ref[0],k=ref.slice(2);
  if(t==='L'){const b=await sget('gb-lib','thumbs',k);return b?URL.createObjectURL(b):null}
  const l=await sget('gb','m',k+'#t');if(l)return URL.createObjectURL(l);const it=lsj(t==='F'?'fav':'col').find(c=>c.k===k);return it?it.thumb:null}
async function domOf(blob){try{const b=await createImageBitmap(blob),c=document.createElement('canvas');c.width=c.height=40;const x=c.getContext('2d');x.drawImage(b,0,0,40,40);if(b.close)b.close();
  const d=x.getImageData(0,0,40,40).data,bins=Array(36).fill(0),sat=Array(36).fill(0),cnt=Array(36).fill(0);let tw=0;
  for(let i=0;i<d.length;i+=4){const r=d[i]/255,g=d[i+1]/255,bl=d[i+2]/255,mx=Math.max(r,g,bl),mn=Math.min(r,g,bl),l=(mx+mn)/2,dd=mx-mn;if(l<.1||l>.93||dd<.08)continue;
    const s=dd/(1-Math.abs(2*l-1)),h=((mx===r?((g-bl)/dd)%6:mx===g?(bl-r)/dd+2:(r-g)/dd+4)*60+360)%360,w=s*(1-Math.abs(2*l-1)),bi=Math.floor(h/10)%36;bins[bi]+=w;sat[bi]+=s*w;cnt[bi]+=w;tw+=w}
  if(tw<.5)return{h:260,s:.15};let best=0,bs=-1;
  for(let i=0;i<36;i++){const v=bins[i]+bins[(i+35)%36]*.5+bins[(i+1)%36]*.5;if(v>bs){bs=v;best=i}}
  return{h:best*10+5,s:Math.min(1,sat[best]/Math.max(cnt[best],1e-6))}}catch(e){return null}}
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const hash=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
async function resolve(force){const s=GB.get();if(s.mode==='off')return null;let ref;const cu=s.custom;
  if(s.mode==='custom'&&cu&&cu[0]==='U'&&await blobOf(cu))ref=cu;
  if(!ref){const pool=await GB.pool();
    if(s.mode==='custom'&&pool.includes(cu))ref=cu;
    else{if(!pool.length)return null;
      if(!force&&s.ref&&pool.includes(s.ref)&&(s.mode==='fixed'||s.date===today()))ref=s.ref;
      else{const st=force?Math.floor(Math.random()*pool.length):hash(today())%pool.length;
        for(let i=0;i<Math.min(pool.length,6);i++){const r=pool[(st+i)%pool.length];if(await blobOf(r)){ref=r;break}}
        if(!ref)return null;GB.set({ref,date:today()})}}}
  const blob=await blobOf(ref);if(!blob)return null;let dom=s.dom&&s.dom.ref===ref?s.dom:null;
  if(!dom){const c=await domOf(blob);if(c){dom={ref,...c};GB.set({dom})}}return{blob,dom}}
GB.bgStyle=()=>{const s=GB.get(),r=document.documentElement.style;r.setProperty('--bgblur',s.blur+'px');r.setProperty('--veil',s.veil/100);r.setProperty('--bgsat',s.sat+'%')};
let bgUrl=null;
const layers=()=>{if(!$('bgl')){const a=el('div'),b=el('div');a.id='bgl';b.id='bgv';document.body.prepend(b);document.body.prepend(a)}return $('bgl')};
function setPrev(){const p=GB._prevEl;if(p&&p.isConnected)p.style.backgroundImage=bgUrl&&document.body.classList.contains('hasbg')?'url("'+bgUrl+'")':''}
GB.bgDyn=d=>{GB.dyn=d;GB.theme();if(GB.onChange)GB.onChange()};
GB.bgApply=async force=>{GB.bgStyle();const s=GB.get(),L=layers(),off=()=>{L.style.backgroundImage='';document.body.classList.remove('hasbg');GB.bgDyn(null);setPrev();return false};
  if(s.mode==='off')return off();const r=await resolve(force);if(!r)return off();
  if(bgUrl)URL.revokeObjectURL(bgUrl);bgUrl=URL.createObjectURL(r.blob);L.style.backgroundImage='url("'+bgUrl+'")';document.body.classList.add('hasbg');GB.bgDyn(s.dyn&&r.dom?r.dom:null);setPrev();return true};
GB.bgUse=async(ref,quiet)=>{const p=GB.get();GB.set({mode:'custom',custom:ref});const ok=await GB.bgApply();
  if(ok)GB.toast('Listo, ese es ahora tu fondo');else{GB.set({mode:p.mode,custom:p.custom});await GB.bgApply();if(!quiet)GB.toast('No pude usar esa imagen como fondo')}return ok};
GB.bgFromBlob=async f=>{const b=await createImageBitmap(f),k=Math.min(1,2400/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);c.getContext('2d').drawImage(b,0,0,c.width,c.height);
  const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.9)),id='u'+Date.now(),p=GB.get(),old=p.custom;await sput('gb-lib','blobs','bg:'+id,blob);
  GB.set({mode:'custom',custom:'U:'+id});const ok=await GB.bgApply();
  if(!ok){GB.set({mode:p.mode,custom:p.custom});await sdel('gb-lib','blobs','bg:'+id);await GB.bgApply();throw new Error('bg')}
  if(old&&old[0]==='U')sdel('gb-lib','blobs','bg:'+old.slice(2));GB.toast('Listo, ese es ahora tu fondo')};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&GB.get().mode==='daily'&&GB.get().date!==today())GB.bgApply()});

/* hoja inferior compartida */
GB.sheet=build=>{let s=$('gbsh');if(!s){s=el('div','gb-shbk');s.id='gbsh';s.hidden=true;s.append(el('div','gb-shc'));s.onclick=e=>{if(e.target===s&&!s.hidden)history.back()};document.body.append(s)}
  const c=s.firstChild;c.textContent='';build(c,()=>{if(!s.hidden)history.back()});if(s.hidden){s.hidden=false;history.pushState({gbsh:1},'')}};

/* controles */
GB.ui={
 seg(c,label,get,set,list){const w=el('div','gb-f'),r=el('div','gb-chips');
  list.forEach(([v,t])=>{const b=el('button','gb-chip'+(get()===v?' on':''),t);b.onclick=()=>{set(v);[...r.children].forEach(x=>x.classList.toggle('on',x===b))};r.append(b)});
  w.append(el('div','gb-l',label),r);c.append(w)},
 range(c,label,get,set,min,max,step){const w=el('div','gb-f'),l=el('div','gb-l',label),val=el('span','',String(get())),i=el('input','gb-range');i.type='range';i.min=min;i.max=max;i.step=step||1;i.value=get();
  l.append(val);i.oninput=()=>{val.textContent=i.value;set(+i.value)};w.append(l,i);c.append(w)},
 sw(c,label,sub,get,set){const r=el('div','gb-swrow'),tx=el('div','gb-tx'),b=el('button','gb-switch');tx.append(el('b','',label));if(sub)tx.append(el('small','',sub));
  b.setAttribute('role','switch');b.setAttribute('aria-label',label);const on=()=>b.setAttribute('aria-checked',get()?'true':'false');on();
  b.onclick=e=>{e.stopPropagation();set(!get());on()};r.onclick=()=>b.click();r.append(tx,b);c.append(r)},
 text(c,label,get,set,ph){const w=el('div','gb-f'),i=el('input','gb-in');i.type='text';i.value=get()||'';i.placeholder=ph||'';i.autocapitalize='none';i.autocomplete='off';i.oninput=()=>set(i.value);w.append(el('div','gb-l',label),i);c.append(w)},
 btn(c,label,fn,kind){const b=el('button','gb-btn'+(kind==='t'?' t':''),label);b.onclick=()=>fn(b);c.append(b)},
 note(c,t){c.append(el('p','gb-note',t))}};

/* pantalla de ajustes estilo Android: lista de categorías y subpantallas */
GB._cur=null;GB._st=null;
GB.settings=(box,cfg)=>{GB._st={box,cfg};const cats=cfg.cats.filter(c=>!(c.adv&&GB.get().simple));box.textContent='';box.classList.add('gb-set');
  const cur=cats.find(c=>c.id===GB._cur);if(!cur)GB._cur=null;
  if(!cur){const top=el('div','gb-top'),l=el('div','gb-list');top.append(el('h1','',cfg.title||'Ajustes'));box.append(top,l);
    cats.forEach(c=>{const b=el('button','gb-row'),ic=el('span','gb-ico'),tx=el('span','gb-tx'),ch=el('span','gb-chev');ic.append(GB.ic(c.icon));tx.append(el('b','',c.title),el('small','',c.sub||''));ch.append(GB.ic('chev',20));
      b.append(ic,tx,ch);b.onclick=()=>{GB._cur=c.id;history.pushState({gbs:1},'');GB.settings(box,cfg)};l.append(b)})}
  else{const bar=el('div','gb-bar'),bk=el('button','gb-back'),body=el('div','gb-body');bk.append(GB.ic('back'));bk.setAttribute('aria-label','Atrás');bk.onclick=()=>history.back();
    bar.append(bk,el('h1','',cur.title));box.append(bar,body);cur.build(body)}};
addEventListener('popstate',()=>{const sh=$('gbsh');if(sh&&!sh.hidden){sh.hidden=true;return}
  const s=GB._st;if(!s||!s.box.isConnected||!GB._cur)return;if(s.cfg.busy&&s.cfg.busy())return;GB._cur=null;GB.settings(s.box,s.cfg)});

/* categorías compartidas */
GB.cats={};
GB.cats.appearance=c=>{const u=GB.ui,t=()=>GB.get();
  u.seg(c,'Tema',()=>t().theme,v=>{GB.set({theme:v});GB.theme();if(GB.onChange)GB.onChange()},[['dark','Oscuro'],['light','Claro'],['auto','Automático']]);
  const w=el('div','gb-f'),r=el('div','gb-chips');w.append(el('div','gb-l','Color'),r);
  GB.HUES.forEach(([h,n])=>{const b=el('button','gb-sw8'+(t().hue===h?' on':''));b.style.background=`hsl(${h} 70% 60%)`;b.setAttribute('aria-label',n);
    b.onclick=()=>{GB.set({hue:h});GB.theme();if(GB.onChange)GB.onChange();[...r.children].forEach(x=>x.classList.toggle('on',x===b))};r.append(b)});c.append(w);
  u.sw(c,'Color según la obra','Usa el color dominante del fondo',()=>t().dyn,v=>{GB.set({dyn:v});GB.bgApply()});
  u.seg(c,'Tamaño de la interfaz',()=>t().fs,v=>{GB.set({fs:v});GB.theme()},[[.9,'Pequeño'],[1,'Normal'],[1.15,'Grande']]);
  u.sw(c,'Animaciones suaves','',()=>t().anim,v=>{GB.set({anim:v});GB.theme()});
  u.sw(c,'Modo simple','Oculta las opciones avanzadas',()=>t().simple,v=>{GB.set({simple:v})})};
GB.cats.background=c=>{const u=GB.ui,t=()=>GB.get(),prev=el('div','gb-prev');GB._prevEl=prev;c.append(prev);setPrev();
  u.seg(c,'Modo',()=>t().mode,v=>{GB.set({mode:v});GB.bgApply()},[['daily','Diario'],['fixed','Fijo'],['custom','Mi obra'],['off','Apagado']]);
  u.btn(c,'Elegir de mis obras guardadas',pick);u.btn(c,'Subir desde mi dispositivo',upload,'t');
  u.range(c,'Desenfoque',()=>t().blur,v=>{GB.set({blur:v});GB.bgStyle()},0,40,1);
  u.range(c,'Velo oscuro',()=>t().veil,v=>{GB.set({veil:v});GB.bgStyle()},0,95,1);
  u.range(c,'Saturación de la imagen',()=>t().sat,v=>{GB.set({sat:v});GB.bgStyle()},0,160,1);
  u.btn(c,'Cambiar la obra de hoy',async()=>{await GB.bgApply(true);GB.toast('Fondo cambiado')},'t');
  u.note(c,'«Diario» elige una obra nueva cada día. «Fijo» mantiene la actual hasta que la cambies. «Mi obra» usa la que elijas arriba, de tus obras guardadas o subida desde tu dispositivo.')};
function pick(){GB.sheet(async(c,close)=>{c.append(el('h2','gb-h2','Elige tu fondo'));const g=el('div','gb-grid');c.append(g);
  const pool=await GB.pool();if(!pool.length){c.append(el('p','gb-note','Aún no tienes obras guardadas. Guarda favoritas, colección o descargas, o sube una imagen.'));return}
  pool.slice(0,300).forEach(ref=>{const b=el('button','gb-th'),im=el('img');im.alt='';im.loading='lazy';thumbOf(ref).then(u=>{if(u)im.src=u});b.append(im);
    b.onclick=()=>{GB.set({mode:'custom',custom:ref});GB.bgApply();close()};g.append(b)})})}
function upload(){const i=el('input');i.type='file';i.accept='image/*';
  i.onchange=async()=>{const f=i.files[0];if(!f)return;try{await GB.bgFromBlob(f)}catch(e){GB.toast('No pude usar esa imagen')}};i.click()}
})();
