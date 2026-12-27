import{Taller,DISENOS,FORMAS,LARGOS,COLORES,LECHO,contorno}from'./unas.js';
import{carga_,marcos,mide,manosVideo,manosFoto,ponModo}from'./vision.js';
const $=i=>document.getElementById(i),cl=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
const cv=$('cv'),cx=cv.getContext('2d'),DEDOS=['Pulgar','Índice','Medio','Anular','Meñique'];
let taller;try{taller=new Taller()}catch(e){$('estado').textContent='Este teléfono no pudo abrir los gráficos 3D. Prueba con Chrome actualizado.';throw e}
const E={forma:'almendra',largo:1.3,acabado:'brillo',sel:DEDOS.map(()=>({d:'crema',c:'#b8112f'})),dedo:-1,tab:'d',frontal:false,modo:''};
try{const g=JSON.parse(localStorage.getItem('esmalte')||'null');if(g?.sel?.length===5&&FORMAS.some(f=>f[0]===g.forma))for(const k of['forma','largo','acabado','sel'])E[k]=g[k]}catch{}
const recuerda=()=>{try{localStorage.setItem('esmalte',JSON.stringify({forma:E.forma,largo:E.largo,acabado:E.acabado,sel:E.sel}))}catch{}};
taller.fija(E);

// ---------- diseños propios (guardados en este teléfono)
const bd=new Promise(r=>{try{const q=indexedDB.open('esmalte',1);q.onupgradeneeded=()=>q.result.createObjectStore('d',{keyPath:'id'});q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch{r(null)}});
const alm=async(m,f)=>{const b=await bd;if(!b)return null;return new Promise(r=>{try{const t=b.transaction('d',m),q=f(t.objectStore('d'));t.oncomplete=()=>r(q.result);t.onerror=t.onabort=()=>r(null)}catch{r(null)}})};
const imagen=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error('imagen'));i.src=src});
let propios=[];
(async()=>{for(const q of await alm('readonly',s=>s.getAll())||[])try{taller.propios.set(q.id,await imagen(q.img));propios.push(q.id)}catch{}
  E.sel=E.sel.map(s=>DISENOS.some(d=>d.id===s.d)||taller.propios.has(s.d)?s:{d:'crema',c:'#b8112f'});if(E.modo)fila()})();

// ---------- portada
function portada(){const c=$('portada');taller.fija({forma:'coffin',largo:2});taller.suelta(c,['gato','cromo','marmol','flores','francesa'].map((d,i)=>({x:138+i*156,y:[455,385,350,385,455][i],ancho:148,lecho:200,ang:(i-2)*.13,giro:(i-2)*-.1,incl:0,sel:{d,c:DISENOS.find(q=>q.id===d).c},dedo:i,quien:'p'+i})));taller.fija(E)}
portada();

// ---------- carga del reconocimiento
let listo=false;
async function prepara(){if(listo)return;$('carga').hidden=false;$('estado').textContent='Preparando el probador. La primera vez tarda un poco.';await carga_(p=>{$('carga').firstElementChild.style.width=p*100+'%'});listo=true;$('carga').hidden=true;$('estado').textContent='Pon la mano frente a la cámara y prueba diseños, colores, formas y largos.'}
const falla=t=>{$('estado').textContent=t;$('carga').hidden=true;sale()};

// ---------- filtro para que las uñas no tiemblen
class Euro{constructor(m,b){this.m=m;this.b=b;this.x=null;this.d=0}f(v,dt,esc){if(this.x===null){this.x=v;return v}const a=f=>1/(1+1/(2*Math.PI*f*dt)),dv=(v-this.x)/dt/esc;this.d+=a(1.5)*(dv-this.d);this.x+=a(this.m+this.b*Math.abs(this.d))*(v-this.x);return this.x}}
class Mano{constructor(){this.f=Array.from({length:63},(_,i)=>new Euro(i%3===2?.7:2.2,i%3===2?2:22));this.s=Array.from({length:5},()=>new Euro(.6,.5));this.g=Array.from({length:10},()=>new Euro(.8,1.2));this.u=Array.from({length:5},()=>({vis:0,op:0,rel:null}));this.der=0;this.falta=0;this.t=0;this.k=0}
  pon(o,t){const dt=cl((t-this.t)/1000,.008,.2);this.t=t;this.der=mix(this.der,o.e==='Right'?1:-1,this.falta===0&&this.der===0?1:.15);const esc=Math.hypot(o.p[5][0]-o.p[17][0],o.p[5][1]-o.p[17][1])+Math.hypot(o.p[0][0]-o.p[9][0],o.p[0][1]-o.p[9][1])||1;
    this.p=o.p.map((q,i)=>q.map((v,k)=>this.f[i*3+k].f(v,dt,esc)));this.m=marcos(this.p,this.der>0);this.m.forEach((m,i)=>{m.S=this.s[i].f(m.S,dt,esc);m.giro=this.g[i].f(m.giro,dt,1);m.incl=this.g[i+5].f(m.incl,dt,1)});this.falta=0}
  aprende(i,r){const u=this.u[i],m=this.m[i];if(!r||m.cara<-.12){u.vis=Math.max(0,u.vis-(m.cara<-.12?.5:.22));return}
    const dx=(r.x-m.c[0])/m.S,dy=(r.y-m.c[1])/m.S,a=Math.atan2(m.ax[0],-m.ax[1]);let da=r.ang-a;da=Math.atan2(Math.sin(da),Math.cos(da));
    const n={x:dx*-m.ax[1]+dy*m.ax[0],y:dx*m.ax[0]+dy*m.ax[1],a:da,w:r.w/m.S,l:r.l/m.S};if(!u.rel||u.vis<.05)u.rel=n;else{const k=.3;for(const q of['x','y'])u.rel[q]=mix(u.rel[q],n[q],k);for(const q of['a','w','l'])u.rel[q]=mix(u.rel[q],n[q],.14)}u.vis=Math.min(1,u.vis+.4)}
  una(i){const u=this.u[i],m=this.m[i];u.op=mix(u.op,u.vis>.3?1:0,.35);if(!u.rel||u.op<.08)return null;const r=u.rel;
    return arma({x:m.c[0]+(r.x*-m.ax[1]+r.y*m.ax[0])*m.S,y:m.c[1]+(r.x*m.ax[0]+r.y*m.ax[1])*m.S,ang:Math.atan2(m.ax[0],-m.ax[1])+r.a,w:r.w*m.S*mix(.7,1,u.op),l:r.l*m.S*mix(.7,1,u.op)},m,i)}}
// de la medida en la foto a la uña 3D
function arma(r,m,i){const g=cl(m.giro,-1,1),ci=Math.cos(m.incl),ancho=r.w*1.07/(.35+.65*Math.cos(g)),l=r.l*1.06/Math.max(.62,ci);
  const lecho=cl(l,ancho*.98,Math.max(ancho*1.5,l-E.largo*ancho/2)),d=(lecho*ci-r.l*1.06)/2;return{x:r.x+Math.sin(r.ang)*d,y:r.y-Math.cos(r.ang)*d,ang:r.ang,giro:g,incl:m.incl,ancho,lecho,dedo:i}}

// ---------- luz del lugar
const lc=document.createElement('canvas');lc.width=32;lc.height=24;const lq=lc.getContext('2d',{willReadFrequently:true});let luz=[1,1,1,1];
function mideLuz(src,k){lq.drawImage(src,0,0,32,24);const d=lq.getImageData(0,0,32,24).data,a=[];for(let i=0;i<d.length;i+=4)a.push([d[i],d[i+1],d[i+2],d[i]*.3+d[i+1]*.59+d[i+2]*.11]);a.sort((p,q)=>q[3]-p[3]);const n=a.slice(20,110),s=[0,1,2,3].map(j=>n.reduce((t,q)=>t+q[j],0)/n.length/255),b=cl(.32+s[3]*.66,.42,1),o=[b,...[0,1,2].map(j=>cl(mix(1,s[j]/(s[3]||1),.2),.85,1.15))];luz=luz.map((v,j)=>mix(v,o[j],k));taller.ilumina(luz[0],luz.slice(1))}

// ---------- cámara en vivo
const vd=document.createElement('video');vd.playsInline=true;vd.muted=true;vd.setAttribute('playsinline','');
let flujo=null,manos=[],grupos=[],cuadro=0,vez=0,ms=8,turno=0,ultimo=-1;
const grupo=i=>grupos[i]??=taller.una();
async function abre(){sueltaCam();flujo=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:E.frontal?'user':'environment'},width:{ideal:1920},height:{ideal:1080},frameRate:{ideal:30}}});vd.srcObject=flujo;await vd.play();manos=[];ultimo=-1}
function sueltaCam(){flujo?.getTracks().forEach(t=>t.stop());flujo=null}
function aviso(t){$('aviso').hidden=!t;if(t&&$('aviso').textContent!==t)$('aviso').textContent=t}
function bucle(){cuadro=requestAnimationFrame(bucle);if(E.modo!=='vivo'||vd.readyState<2||vd.currentTime===ultimo)return;ultimo=vd.currentTime;
  const k=Math.min(1,1280/Math.max(vd.videoWidth,vd.videoHeight)),w=Math.round(vd.videoWidth*k),h=Math.round(vd.videoHeight*k);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  suave=0;cx.drawImage(vd,0,0,w,h);if(vez++%8===0)mideLuz(cv,vez<3?1:.15);
  let R=[];try{R=manosVideo(cv,w,h)}catch(e){console.warn(e)}
  procesa(R,performance.now());
  let n=0;const L=[];manos.forEach((m,j)=>{if(m.falta>2)return;for(let i=0;i<5;i++){const u=m.una(i);if(u){u.quien=j+'-'+i;L.push(u);n++}}});
  pinta(L,w,h);aviso(!R.length?'Muestra el dorso de la mano, con buena luz':n?'':manos[0]?.m?.every(q=>q.cara<-.1)?'Voltea la mano para ver las uñas':'Acerca un poco más la mano')}
function procesa(R,t){const uso=new Set();for(const m of manos){let b=-1,bd=1e9;R.forEach((r,i)=>{if(uso.has(i)||!m.p)return;const d=Math.hypot(r.p[9][0]-m.p[9][0],r.p[9][1]-m.p[9][1]);if(d<bd){bd=d;b=i}});if(b>=0&&bd<cv.width*.3){uso.add(b);m.pon(R[b],t)}else m.falta++}
  manos=manos.filter(m=>m.falta<8);R.forEach((r,i)=>{if(!uso.has(i)&&manos.length<2){const m=new Mano();m.pon(r,t);manos.push(m)}});
  // mide unas pocas uñas por cuadro, según lo rápido que sea el teléfono
  const T=[];manos.forEach(m=>{if(!m.falta)for(let i=0;i<5;i++)T.push([m,i])});if(!T.length)return;const nuevas=T.filter(([m,i])=>!m.u[i].rel&&m.m[i].cara>-.12).length,c=nuevas>2?Math.min(5,T.length):cl(Math.floor(20/ms),1,Math.min(5,T.length)),S=[];for(let i=0;i<c;i++)S.push(T[(turno+i)%T.length]);turno=(turno+c)%T.length;
  const t0=performance.now(),q=mide(cv,S.map(([m,i])=>m.m[i]));ms=mix(ms,(performance.now()-t0)/c,.15);S.forEach(([m,i],j)=>m.aprende(i,q[j]))}
let suave=0;
function pinta(L,w,h,x=cx){grupos.forEach(g=>g.visible=false);L.forEach((u,i)=>taller.coloca(grupo(i),{...u,sel:E.sel[u.dedo]}));if(L.length){if(suave>.2)x.filter=`blur(${suave}px)`;x.drawImage(taller.dibuja(w,h),0,0);x.filter='none'}}

// ---------- foto
let foto=null,unas=[],marca=-1;
async function usaFoto(src){const w0=src.videoWidth||src.naturalWidth||src.width,h0=src.videoHeight||src.naturalHeight||src.height,k=Math.min(1.6,1920/Math.max(w0,h0));suave=k>1?(k-1)*1.3:.35;foto=document.createElement('canvas');foto.width=Math.round(w0*k);foto.height=Math.round(h0*k);const x=foto.getContext('2d');x.imageSmoothingQuality='high';if(src===vd&&E.frontal){x.translate(foto.width,0);x.scale(-1,1)}x.drawImage(src,0,0,foto.width,foto.height);
  modo('foto');cv.width=foto.width;cv.height=foto.height;cx.drawImage(foto,0,0);aviso('Buscando las uñas');await new Promise(r=>setTimeout(r,60));
  await ponModo('IMAGE');luz=[1,1,1,1];mideLuz(foto,1);const R=manosFoto(foto),M=R.flatMap(r=>marcos(r.p,r.e==='Right').map((m,i)=>({m,i})));unas=[];
  if(M.length){const q=mide(foto,M.map(o=>o.m),6);M.forEach((o,j)=>{const r=q[j];if(!r||(o.m.cara<-.12&&r.conf<.93))return;if(unas.some(u=>Math.hypot(u.x-r.x,u.y-r.y)<r.w*.6))return;unas.push({...arma(r,o.m,o.i),r,m:o.m,k:1,g:0,dx:0,dy:0})})}
  marca=-1;repinta();aviso(unas.length?'':'No encontré las uñas. Toca Ajustar para ponerlas tú, o toma otra foto con más luz.');if(unas.length)setTimeout(()=>E.modo==='foto'&&aviso(''),10)}
function repinta(sin){if(!foto)return;cx.drawImage(foto,0,0);if(sin)return;pinta(unas.map((u,i)=>{const b=u.r?arma(u.r,u.m,u.dedo):u;return{...b,x:b.x+u.dx,y:b.y+u.dy,ang:b.ang+u.g,ancho:b.ancho*u.k,lecho:b.lecho*u.k,quien:'f'+i}}),foto.width,foto.height);
  if(!$('ajuste').hidden&&unas[marca]){const u=pos(marca),r=u.lecho*.9;cx.save();cx.lineWidth=Math.max(3,foto.width/360);cx.setLineDash([r*.2,r*.13]);cx.strokeStyle='#fff';cx.shadowColor='#000';cx.shadowBlur=6;cx.beginPath();cx.arc(u.x,u.y,r,0,7);cx.stroke();cx.restore()}}
const pos=i=>{const u=unas[i],b=u.r?arma(u.r,u.m,u.dedo):u;return{x:b.x+u.dx,y:b.y+u.dy,lecho:b.lecho*u.k}};
function aLienzo(e){const b=cv.getBoundingClientRect(),k=Math.min(b.width/cv.width,b.height/cv.height);return[(e.clientX-b.left-(b.width-cv.width*k)/2)/k,(e.clientY-b.top-(b.height-cv.height*k)/2)/k]}
let arr=null;
$('vista').addEventListener('pointerdown',e=>{if(E.modo!=='foto'||$('ajuste').hidden||e.target.closest('button'))return;const p=aLienzo(e);let b=-1,bd=1e9;unas.forEach((_,i)=>{const u=pos(i),d=Math.hypot(u.x-p[0],u.y-p[1]);if(d<bd){bd=d;b=i}});if(b<0||bd>pos(b).lecho*2.2)return;elige(b);arr=[p[0]-unas[b].dx,p[1]-unas[b].dy];$('vista').setPointerCapture(e.pointerId)});
$('vista').addEventListener('pointermove',e=>{if(!arr)return;const p=aLienzo(e);unas[marca].dx=p[0]-arr[0];unas[marca].dy=p[1]-arr[1];repinta()});
for(const t of['pointerup','pointercancel'])$('vista').addEventListener(t,()=>arr=null);
function elige(i){marca=i;const u=unas[i];$('txA').textContent=u?DEDOS[u.dedo]+'. Arrástrala para moverla.':'Toca una uña y arrástrala para moverla.';for(const k of['rT','rG','bQuita'])$(k).disabled=!u;if(u){$('rT').value=u.k*100;$('rG').value=u.g*180/Math.PI}repinta()}
$('rT').oninput=e=>{if(unas[marca]){unas[marca].k=e.target.value/100;repinta()}};$('rG').oninput=e=>{if(unas[marca]){unas[marca].g=e.target.value*Math.PI/180;repinta()}};
$('bQuita').onclick=()=>{unas.splice(marca,1);elige(-1)};
$('bMas').onclick=()=>{const m=unas.length?unas.reduce((a,u)=>a+u.ancho,0)/unas.length:foto.width*.07,libre=[0,1,2,3,4].find(i=>!unas.some(u=>u.dedo===i))??2;unas.push({x:foto.width/2,y:foto.height/2,ang:unas[0]?.ang||0,giro:0,incl:0,ancho:m,lecho:m*1.25,dedo:libre,k:1,g:0,dx:0,dy:0});aviso('');elige(unas.length-1)};
$('bAjusta').onclick=()=>{$('ajuste').hidden=false;$('mesa').hidden=$('hecha').hidden=true;elige(-1)};$('bListo').onclick=()=>{$('ajuste').hidden=true;$('mesa').hidden=$('hecha').hidden=false;repinta()};
const sin=$('bSin');sin.onpointerdown=()=>repinta(1);for(const t of['pointerup','pointercancel','pointerleave'])sin.addEventListener(t,()=>E.modo==='foto'&&repinta());sin.oncontextmenu=e=>e.preventDefault();
$('bGuarda').onclick=async()=>{repinta();const b=await new Promise(r=>cv.toBlob(r,'image/jpeg',.93)),n='mis-unas.jpg';
  try{const f=new File([b],n,{type:'image/jpeg'});if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f]});return}}catch(e){if(e.name==='AbortError')return}
  if(window.claude?.use){try{const d=await Promise.race([claude.use('downloads'),new Promise(r=>setTimeout(r,4000,null))]);if(d){await d.save({filename:n,data:b});return}}catch{}}
  else{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3);return}
  const l=new FileReader();l.onload=()=>{$('sImg').src=l.result;$('salida').hidden=false};l.readAsDataURL(b)};
$('sNo').onclick=()=>$('salida').hidden=true;

// ---------- pantallas
function modo(m){E.modo=m;const f=m==='foto';$('inicio').hidden=!!m;$('prueba').hidden=!m;$('vivo').hidden=f;$('hecha').hidden=!f;$('bVoltea').hidden=f;sin.hidden=!f;$('ajuste').hidden=true;$('mesa').hidden=false;cv.className=f?'foto':E.frontal?'espejo':'';if(f)cancelAnimationFrame(cuadro);if(m)tabs()}
function sale(){cancelAnimationFrame(cuadro);sueltaCam();foto=null;modo('')}
async function vivo(){try{if(!navigator.mediaDevices?.getUserMedia)throw Object.assign(Error(),{name:'NotAllowedError'});await abre()}catch(e){console.warn(e);falla(e.name==='NotFoundError'?'No encontré una cámara. Puedes usar una foto de la mano.':e.name==='NotReadableError'?'Otra app está usando la cámara. Ciérrala e intenta otra vez.':window.claude?'La cámara no está disponible aquí. Abre esta página en Chrome, o usa una foto de la mano.':'Falta el permiso de la cámara. Toca el icono a la izquierda de la dirección, entra en Permisos, activa Cámara y vuelve a intentar.');return}
  try{await prepara();await ponModo('VIDEO')}catch(e){console.error(e);falla('No se pudo preparar el probador. Revisa el internet e intenta otra vez.');return}modo('vivo');vez=0;cancelAnimationFrame(cuadro);bucle()}
async function conFoto(src){try{await prepara();await usaFoto(typeof src==='string'?await imagen(src):src)}catch(e){console.error(e);falla('No se pudo abrir esa foto. Prueba con otra.')}}
let ocup=false;const una=f=>async e=>{if(ocup)return;ocup=true;try{await f(e)}finally{ocup=false}};
$('bCam').onclick=una(async()=>{const b=$('bCam');b.textContent='Abriendo la cámara';try{await vivo()}finally{b.textContent='Abrir la cámara'}});$('bEj').onclick=una(()=>conFoto('ejemplo.jpg'));$('fFoto').onchange=una(async e=>{const f=e.target.files[0];e.target.value='';if(f){const u=URL.createObjectURL(f);await conFoto(u);URL.revokeObjectURL(u)}});
$('disparo').onclick=una(async()=>{if(vd.readyState<2)return;await conFoto(vd);vuelve=true;sueltaCam()});let vuelve=false;
$('bOtra').onclick=una(async()=>{if(vuelve)await vivo();else sale()});$('bSalir').onclick=()=>{vuelve=false;sale()};
$('bVoltea').onclick=una(async()=>{E.frontal=!E.frontal;await vivo()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&E.modo==='vivo'&&flujo?.getVideoTracks()[0]?.readyState==='ended')vivo()});

// ---------- mesa de diseños
const TABS=[['d','Diseños'],['c','Color'],['f','Forma'],['l','Largo'],['u','Dedo']];
function tabs(){$('tabs').innerHTML=TABS.map(([k,n])=>`<button role="tab" id="tab-${k}" aria-selected="${E.tab===k}">${n}</button>`).join('');TABS.forEach(([k])=>$('tab-'+k).onclick=()=>{E.tab=k;tabs()});fila()}
const act=()=>E.sel[E.dedo<0?2:E.dedo],pon=s=>{E.sel=E.sel.map((q,i)=>E.dedo<0||E.dedo===i?{...q,...s}:q);cambia()};
function cambia(){recuerda();if(E.modo==='foto')repinta()}
const mini=(c,d,col,i=1)=>{const L=LECHO+E.largo,a=Math.min(66,300/L);taller.suelta(c,[{x:64,y:158-LECHO*a/4,ancho:a,lecho:a*LECHO/2,ang:0,giro:.12,incl:0,sel:{d,c:col},dedo:i,quien:'m'}])};
let cola=0;
function fila(){const F=$('fila'),s=act(),D=DISENOS.find(d=>d.id===s.d),b=(t,p,f,c='t')=>{const x=document.createElement('button');x.className=c;x.setAttribute('aria-pressed',!!p);if(t)x.textContent=t;x.onclick=f;F.append(x);return x};const x0=E.filaTab===E.tab?F.scrollLeft:0;F.textContent='';E.filaTab=E.tab;const turnoC=++cola,W=[];
  if(E.tab==='d'){const m=b('',0,()=>$('fDis').click(),'d');m.innerHTML='<svg viewBox="0 0 64 82" fill="none" stroke="#a30d2a" stroke-width="2.5" stroke-linecap="round"><path d="M12 56C12 30 20 6 32 6s20 24 20 50c0 12-9 20-20 20s-20-8-20-20Z" stroke-dasharray="5 6"/><path d="M32 36v20M22 46h20"/></svg><span>Subir mi diseño</span>';
    const pone=(id,n,c,col)=>{const x=b('',s.d===id,()=>{pon({d:id,c:col});fila()},'d'),q=document.createElement('canvas');q.width=128;q.height=164;const t=document.createElement('span');t.textContent=n;x.append(q,t);W.push(()=>mini(q,id,c))};
    propios.forEach((id,i)=>pone(id,'Mi diseño '+(i+1),'',''));DISENOS.forEach(d=>pone(d.id,d.n,s.d===d.id?s.c:d.c,d.c));if(!D&&taller.propios.has(s.d))b('Borrar este diseño',0,async()=>{const id=s.d;await alm('readwrite',a=>a.delete(id));propios=propios.filter(p=>p!==id);E.sel=E.sel.map(q=>q.d===id?{d:'crema',c:'#b8112f'}:q);taller.propios.delete(id);cambia();fila()})}
  else if(E.tab==='c'){if(!D||!D.tono)F.innerHTML='<p>Este diseño no cambia de color. Escoge otro en Diseños.</p>';else{COLORES.forEach(c=>{const x=b('',s.c===c,()=>{pon({c});fila()},'col');x.style.background=c;x.setAttribute('aria-label','Color '+c)});}
    b(E.acabado==='mate'?'Mate':'Brillante',0,()=>{E.acabado=E.acabado==='mate'?'brillo':'mate';taller.fija(E);cambia();fila()}).prepend(Object.assign(document.createElement('span'),{textContent:'Acabado:'}))}
  else if(E.tab==='f')FORMAS.forEach(([f,n])=>{const x=b('',E.forma===f,()=>{E.forma=f;taller.fija(E);cambia();fila()},'d');const p=contorno(f,LECHO+Math.max(E.largo,.6),14).map(q=>q.map(v=>v.toFixed(1)).join()).join(' '),H=(LECHO+Math.max(E.largo,.6))*14;x.innerHTML=`<svg viewBox="-2 -2 32 ${H+4}"><polygon points="${p}" fill="${E.forma===f?'#a30d2a':'#e3a9a4'}"/></svg><span>${n}</span>`});
  else if(E.tab==='l')LARGOS.forEach(([l,n])=>b(n,E.largo===l,()=>{E.largo=l;taller.fija(E);cambia();fila()}));
  else{b('Todos',E.dedo<0,()=>{E.dedo=-1;fila()});DEDOS.forEach((n,i)=>b(n,E.dedo===i,()=>{E.dedo=i;fila()}))}
  F.scrollLeft=x0;const sig=()=>{if(turnoC!==cola||!W.length)return;W.shift()();requestAnimationFrame(sig)};sig()}

// ---------- subir un diseño propio
let rec=null;const rc=$('rc'),rx=rc.getContext('2d');
$('fDis').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const u=URL.createObjectURL(f);try{const i=await imagen(u);const L=LECHO+E.largo,k=Math.min(250,740/L);rec={i,x:300,y:410,z:1,L,k,b:Math.max(600/i.naturalWidth,820/i.naturalHeight)};$('rZ').value=100;$('recorte').hidden=false;dRec()}catch{aviso('No se pudo abrir esa foto')}};
function dRec(){const{i,x,y,z,b,L,k}=rec,w=i.naturalWidth*b*z,h=i.naturalHeight*b*z;rx.fillStyle='#3a1a21';rx.fillRect(0,0,600,820);rx.drawImage(i,x-w/2,y-h/2,w,h);const ox=300-k,oy=410-L*k/2,p=contorno(E.forma,L,k);rx.fillStyle='rgba(27,11,15,.66)';rx.beginPath();rx.rect(0,0,600,820);p.forEach(([a,c],j)=>rx[j?'lineTo':'moveTo'](ox+a,oy+c));rx.closePath();rx.fill('evenodd');rx.lineWidth=4;rx.strokeStyle='#fff';rx.beginPath();p.forEach(([a,c])=>rx.lineTo(ox+a,oy+c));rx.closePath();rx.stroke()}
const ded=new Map();const eR=e=>{const b=rc.getBoundingClientRect();return[(e.clientX-b.left)*600/b.width,(e.clientY-b.top)*820/b.height]};
rc.onpointerdown=e=>{rc.setPointerCapture(e.pointerId);ded.set(e.pointerId,eR(e))};rc.onpointerup=rc.onpointercancel=e=>ded.delete(e.pointerId);
rc.onpointermove=e=>{const a=ded.get(e.pointerId);if(!a||!rec)return;const p=eR(e);if(ded.size===1){rec.x+=p[0]-a[0];rec.y+=p[1]-a[1]}else{const o=[...ded].find(([i])=>i!==e.pointerId)[1],f=Math.hypot(p[0]-o[0],p[1]-o[1])/(Math.hypot(a[0]-o[0],a[1]-o[1])||1);zoom(cl(rec.z*f,1,6),o)}ded.set(e.pointerId,p);dRec()};
function zoom(z,o=[300,410]){const f=z/rec.z;rec.x=o[0]+(rec.x-o[0])*f;rec.y=o[1]+(rec.y-o[1])*f;rec.z=z;$('rZ').value=z*100}
$('rZ').oninput=e=>{zoom(e.target.value/100);dRec()};$('rNo').onclick=()=>{$('recorte').hidden=true;rec=null};
$('rSi').onclick=async()=>{const{i,x,y,z,b,L,k}=rec,c=document.createElement('canvas'),q=150/k*2;c.width=600;c.height=Math.round(300*L);const X=c.getContext('2d');X.fillStyle='#fff';X.fillRect(0,0,c.width,c.height);X.imageSmoothingQuality='high';const s=300/k,w=i.naturalWidth*b*z*s,h=i.naturalHeight*b*z*s;X.drawImage(i,(x-(300-k))*s-w/2,(y-(410-L*k/2))*s-h/2,w,h);
  const id='p'+Date.now();taller.propios.set(id,c);propios.unshift(id);$('recorte').hidden=true;rec=null;pon({d:id,c:''});E.tab='d';tabs();$('fila').scrollLeft=0;if(await alm('readwrite',a=>a.put({id,img:c.toDataURL('image/jpeg',.92)}))===null&&E.modo)aviso('El diseño sirve ahora, pero este navegador no lo dejó guardado')};
window.__E={E,taller,get unas(){return unas},conFoto,fila,tabs,repinta,marcos,get manos(){return manos},get ms(){return ms}};
