'use strict';
/* LLEGADA: el Mustang cruza la meta, derrapa dándose vuelta, el humo tapa la pantalla, se transforma (video) y, cuando el vapor se despeja, ya está la pelea.
   La pelea se va armando escondida mientras corre el video, para que no salga ninguna pantalla de espera. */
const Transforma=(()=>{
let J=null,S=null,vid=null,caja=null,vah=null,fondo=null,marco=null,sal=null,trajo=null,kV=0; const {lim,suave}=Pista,VER='1798873345',LISTOS={mustang:{src:'video/trueno2.mp4',son:'transforma2'},avtr:{src:'video/avtr.mp4',son:'transforma-avtr'},beetle:{src:'video/beetle.mp4',son:'transforma-beetle'},charger:{src:'video/charger.mp4',son:'transforma-charger'},chiron:{src:'video/chiron.mp4',son:'transforma-chiron'},countach:{src:'video/countach.mp4',son:'transforma-countach'},cyber:{src:'video/cyber.mp4',son:'transforma-cyber'},delorean:{src:'video/delorean.mp4',son:'transforma-delorean'},hummer:{src:'video/hummer.mp4',son:'transforma-hummer'},skyline:{src:'video/skyline.mp4',son:'transforma-skyline'},veneno:{src:'video/veneno.mp4',son:'transforma-veneno'}};
/* aprobados el 1 de enero */ for(const m of 'f40 p1 gt3 jesko huayra supra corvette gullwing camaro raptor gt40 huracan bolide cadillac mini wrangler g63 laferrari'.split(' ')) LISTOS[m]={src:'video/'+m+'.mp4',son:'transforma-'+m}; let VIDEO=LISTOS.mustang; /* los carros que todavía no tienen video aprobado pasan del humo directo a la pelea */ const carro=m=>{ const v=LISTOS[m]||null; if(v!==VIDEO){ VIDEO=v; trajo=null; } };
/* ---------- el humo que tapa la pantalla está en humo.js ---------- */
function arma(){ if(caja) return; caja=document.createElement('div'); caja.id='trans'; caja.innerHTML='<div class="marco"></div><canvas class="lados" width="48" height="22"></canvas><video playsinline muted preload="auto"></video><div class="vaho"><b></b><canvas></canvas></div><p role="status"></p><button type="button">Saltar</button>'; document.body.append(caja); marco=caja.querySelector('.marco'); vid=caja.querySelector('video'); vah=caja.querySelector('.vaho'); fondo=vah.querySelector('b'); sal=caja.querySelector('button'); Humo.arma(vah.querySelector('canvas')); sal.addEventListener('click',()=>{ if(S&&S.fase==='video') alVapor(); }); }
/* k: cuánto lleva (0 a 1). Creciendo sube hasta tapar y se queda revuelto; abriendo se va en hilos */
let tH=0,tA=0; const dobla=t=>{ const n=5,q=(t*9)%(2*n); return Humo.LLENO+(q<n?q:2*n-q); };
function tapa(k,abre){ kV=abre?1-k:k; if(!vah) return; const ve=abre?k<.999:k>.002; vah.style.visibility=ve?'visible':'hidden'; if(!ve){ tH=0; return; } const t=performance.now()/1000,d=Math.min(.05,t-tA); tA=t; if(!Humo.listo){ fondo.style.opacity=kV; return; } fondo.style.opacity=0;
  if(abre){ Humo.pinta([{f:Humo.ABRE-1+k*(Humo.N-Humo.ABRE),k:1-suave(0,.12,k),o:1-suave(.72,1,k),z:1+.45*k*k+.12*k}],t); return; }
  if(k>=1) tH+=d; Humo.pinta([{f:k<1?k*Humo.LLENO:dobla(tH),k:k<1?suave(.90,1,k):1}],t); }
/* ---------- lo que se baja antes, durante la última vuelta ---------- */
function trae(){ if(trajo) return trajo; arma(); Humo.trae(); if(!VIDEO) return trajo=Promise.resolve(false); const u=VIDEO.src+'?v='+VER; Sonido.trae(VIDEO.son); return trajo=fetch(u).then(r=>{ if(!r.ok) throw 0; return r.blob(); }).then(b=>new Promise((s,n)=>{ vid.onloadeddata=()=>s(true); vid.onerror=n; vid.src=URL.createObjectURL(b); vid.load(); setTimeout(n,25000); })).catch(()=>false); }
function ajusta(){ const W=caja.clientWidth,H=caja.clientHeight,a=vid.videoWidth/vid.videoHeight||16/9,p=W/H,pierde=p>a?1-a/p:0; caja.classList.toggle('entero',pierde>.07); caja.classList.toggle('angosto',p<a&&1-p/a>.25); }
/* ---------- empieza ---------- */
function va(o){ // o: {rival,gano}
  arma(); trae(); S={t:0,fase:'llega',o,url:o.url}; caja.classList.add('ve'); caja.classList.remove('pasa'); }
function abrePelea(){ if(S.f) return; const f=S.f=document.createElement('iframe'); f.setAttribute('allow','autoplay; fullscreen; microphone'); f.title='Pelea de robots'; f.src=S.url; marco.append(f); }
function alVideo(){ S.fase='video'; S.tv=0; ajusta(); caja.classList.add('pasa'); vid.currentTime=0; const p=vid.play(); p&&p.catch(()=>{ S.sinVideo=true; }); S.son=Sonido.larga(VIDEO.son,1); J.apaga(); S.w0=performance.now(); setTimeout(()=>S&&abrePelea(),1150); setTimeout(()=>{ sal.classList.add('ve'); },900); }
function alVapor(){ if(S.fase!=='video') return; S.fase='vapor'; S.tp=0; S.k0=kV; if(kV<.02) Humo.usa('b'); sal.classList.remove('ve'); S.son&&S.son.baja(.5); Sonido.toca('aire',.8,.55); }
function alPelea(){ S.fase='sale'; S.ts=0; S.w1=performance.now(); caja.classList.add('pelea'); vid.pause(); marco.classList.add('ve'); try{ S.f.contentWindow.__desdeVideo(); S.f.contentWindow.focus(); }catch(e){ console.warn(e); } }
/* en cada cuadro. Devuelve true cuando la carrera ya no se tiene que pintar */
function paso(dt){ if(!S) return false; S.t+=dt; const txt=caja.querySelector('p');
  if(S.fase==='llega'){ tapa(lim((S.t-J.TAPA+.10)/.95,0,1)); if(S.t>J.TAPA+.90&&(vid.readyState>=2||S.t>J.TAPA+9||!VIDEO)){ if(vid.readyState>=2) alVideo(); else { S.sinVideo=true; J.apaga(); S.fase='video'; S.tv=0; abrePelea(); alVapor(); } } else if(S.t>J.TAPA+2) txt.textContent='Trayendo la transformación…'; return false; }
  if(S.fase==='video'){ txt.textContent=''; S.tv+=dt; tapa(lim(((S.w0?(performance.now()-S.w0)/1000:S.tv)-.04)/.55,0,1),true); if(caja.classList.contains('entero')&&(S.nl=(S.nl||0)+1)%3===0) try{ caja.querySelector('.lados').getContext('2d').drawImage(vid,0,0,48,22); }catch(e){} const D=vid.duration||12; if(vid.ended||vid.currentTime>D-1.0||S.tv>D+6||S.sinVideo&&S.tv>.6) alVapor(); return true; }
  if(S.fase==='vapor'){ S.tp+=dt; tapa(S.k0>=1?1:lim(S.tp/.98,0,1)); if(S.tp>1.05){ let ok=false; try{ ok=S.f.contentWindow.__lista===true; }catch(e){} if(ok) alPelea(); else if(S.tp>2.5) txt.textContent='Preparando la pelea…'; if(!ok&&S.tp>40) location.href=S.url.replace('tv,','t,'); } return true; }
  if(S.fase==='sale'){ txt.textContent=''; S.ts+=dt; { const w=(performance.now()-S.w1)/1000; tapa(lim((w-.10)/.75,0,1),true); } if(S.ts>.95&&kV<.01){ tapa(0); Humo.cierra(); vah.remove(); vid.removeAttribute('src'); vid.remove(); sal.remove(); S.fase='fuera'; Sonido.dormir(true); } return true; }
  return true; }
return {iniciar(j){ J=j; },carro,trae,va,paso,get activa(){return !!S},get fase(){return S&&S.fase},S:()=>S,arma};
})();
