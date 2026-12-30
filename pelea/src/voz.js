'use strict';
/* VOZ: hablar con el amigo mientras pelean. El micrófono empieza apagado; la voz va por el mismo puente que une los teléfonos, solo hacia el otro jugador, y no se guarda en ninguna parte.
   Se manda a 16 mil muestras por segundo, comprimida a la cuarta parte (ADPCM), en pedacitos de 40 milésimas, y solo mientras uno está hablando. */
const Voz=(()=>{
const FM=16000,NM=640,CAB=8,MAGIA=0x315a4f56; // "VOZ1"
const PAS=[7,8,9,10,11,12,13,14,16,17,19,21,23,25,28,31,34,37,41,45,50,55,60,66,73,80,88,97,107,118,130,143,157,173,190,209,230,253,279,307,337,371,408,449,494,544,598,658,724,796,876,963,1060,1166,1282,1411,1552,1707,1878,2066,2272,2499,2749,3024,3327,3660,4026,4428,4871,5358,5894,6484,7132,7845,8630,9493,10442,11487,12635,13899,15289,16818,18500,20350,22385,24623,27086,29794,32767],SAL=[-1,-1,-1,-1,2,4,6,8];
const paso1=(q,c)=>{ const p=PAS[q.i]; let d=p>>3; if(c&4) d+=p; if(c&2) d+=p>>1; if(c&1) d+=p>>2; q.v=Math.max(-32768,Math.min(32767,q.v+(c&8?-d:d))); q.i=Math.max(0,Math.min(88,q.i+SAL[c&7])); return q.v; };
/* comprimir y abrir un pedacito. Cada uno lleva de dónde arranca, así que si se pierde alguno no se daña el siguiente */
function comprime(m,q,sec){ const b=new ArrayBuffer(CAB+m.length/2),d=new DataView(b); d.setUint32(0,MAGIA,true); d.setInt16(4,q.v,true); d.setUint8(6,q.i); d.setUint8(7,sec&255); for(let i=0;i<m.length;i++){ const x=Math.max(-32768,Math.min(32767,Math.round(m[i]*32767))),p=PAS[q.i]; let e=x-q.v,c=0; if(e<0){ c=8; e=-e; } if(e>=p){ c|=4; e-=p; } if(e>=p>>1){ c|=2; e-=p>>1; } if(e>=p>>2) c|=1; paso1(q,c); const j=CAB+(i>>1); d.setUint8(j,d.getUint8(j)|(i&1?c<<4:c)); } return b; }
function abre(b){ const d=new DataView(b),q={v:d.getInt16(4,true),i:Math.min(88,d.getUint8(6))},n=(b.byteLength-CAB)*2,o=new Float32Array(n); for(let i=0;i<n;i++){ const x=d.getUint8(CAB+(i>>1)); o[i]=paso1(q,i&1?x>>4:x&15)/32768; } return o; }
const es=b=>b.byteLength>CAB&&b.byteLength<=2048&&new DataView(b).getUint32(0,true)===MAGIA;
/* ---------- el micrófono ---------- */
let on=false,pide=false,flujo=null,nodo=null,fte=null,turno=0; const al={cambia(){},habla(){},oye(){},manda(){}};
const TRABAJO=`class M extends AudioWorkletProcessor{constructor(){super();this.r=sampleRate/${FM};this.s=0;this.n=0;this.f=0;this.b=new Float32Array(${NM});this.k=0;}
process(e){const c=e[0][0];if(c)for(let i=0;i<c.length;i++){this.s+=c[i];this.n++;this.f+=1;if(this.f>=this.r){this.f-=this.r;this.b[this.k++]=this.s/this.n;this.s=0;this.n=0;if(this.k===${NM}){this.port.postMessage(this.b);this.b=new Float32Array(${NM});this.k=0;}}}return true;}}registerProcessor('micro',M);`;
let piso=.004,abierto=0,previo=[],qe={v:0,i:0},sec=0,hab=false;
/* llega un pedacito del micrófono: solo se manda si hay voz (y un poquito antes y después, para no cortar palabras) */
function trozo(m){ if(!on) return; let s=0; for(const x of m) s+=x*x; const r=Math.sqrt(s/m.length); const v=r>Math.max(.010,piso*2.8); piso+=(Math.min(r,.05)-piso)*(r<piso?.20:v?.002:.03); if(v) abierto=14; else if(abierto>0) abierto--; const h=abierto>0; if(h!==hab){ hab=h; al.habla(h); } if(!h){ previo.push(m); if(previo.length>3) previo.shift(); return; } for(const p of previo.splice(0)) al.manda(comprime(p,qe,sec++)); al.manda(comprime(m,qe,sec++)); }
async function prende(){ if(on||pide) return; const c=Sonido.ctx; if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!c) return 'no'; pide=true; const t=++turno; let f;
  try{ f=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}}); }catch(e){ pide=false; return e&&(e.name==='NotAllowedError'||e.name==='SecurityError')?'permiso':e&&e.name==='NotFoundError'?'falta':'no'; }
  if(t!==turno){ f.getTracks().forEach(x=>x.stop()); pide=false; return; }
  try{ flujo=f; if(c.state!=='running') await c.resume(); fte=c.createMediaStreamSource(f); if(c.audioWorklet){ if(!c._voz){ const u=URL.createObjectURL(new Blob([TRABAJO],{type:'text/javascript'})); await c.audioWorklet.addModule(u); URL.revokeObjectURL(u); c._voz=true; } nodo=new AudioWorkletNode(c,'micro',{numberOfInputs:1,numberOfOutputs:1}); nodo.port.onmessage=e=>trozo(e.data); }
    else { nodo=c.createScriptProcessor(2048,1,1); const R=c.sampleRate/FM; let s_=0,n=0,g=0,b=new Float32Array(NM),k=0; nodo.onaudioprocess=e=>{ const x=e.inputBuffer.getChannelData(0); for(let i=0;i<x.length;i++){ s_+=x[i]; n++; if(++g>=R){ g-=R; b[k++]=s_/n; s_=n=0; if(k===NM){ trozo(b); b=new Float32Array(NM); k=0; } } } }; }
    const z=c.createGain(); z.gain.value=0; fte.connect(nodo); nodo.connect(z).connect(c.destination); nodo._z=z; f.getTracks()[0].onended=()=>apaga(); on=true; pide=false; piso=.004; abierto=0; previo=[]; al.cambia(true); if(t!==turno){ apaga(); return; } return 'si'; }catch(e){ console.warn(e); pide=false; corta(); return 'no'; } }
function corta(){ try{ fte&&fte.disconnect(); if(nodo){ nodo.disconnect(); nodo._z&&nodo._z.disconnect(); if(nodo.port) nodo.port.onmessage=null; } }catch(_){} if(flujo) flujo.getTracks().forEach(t=>{ t.onended=null; t.stop(); }); flujo=nodo=fte=null; }
function apaga(){ turno++; const e=on; on=false; corta(); if(hab){ hab=false; al.habla(false); } if(e) al.cambia(false); }
/* ---------- oír al otro: los pedacitos se ponen uno pegado al otro, con una espera corta por si el internet los trae a destiempo ---------- */
let sal=null,cs=null,sig=0,ult=0,oido=0,fr=0,sEsp=-1;
function llega(b){ const c=Sonido.ctx; if(!c||c.state!=='running') return; if(cs!==c){ cs=c; sal=c.createGain(); sal.gain.value=1.7; const lp=c.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=7000; const k=c.createDynamicsCompressor(); k.threshold.value=-20; k.ratio.value=4; k.attack.value=.004; k.release.value=.2; sal.connect(lp).connect(k).connect(c.destination); sig=0; }
  sal.gain.value=Sonido.mudo?0:1.7; const m=abre(b),SR=c.sampleRate,ah=c.currentTime,n0=new DataView(b).getUint8(7); if(sEsp>=0&&n0!==sEsp) ult=0; sEsp=n0+1&255; let t=sig/SR; if(t<ah+.012){ sig=Math.ceil((ah+.11)*SR); ult=0; fr=0; } else if(t>ah+.42) return; // va muy atrasado: se salta uno para ponerse al día
  // se pasa a la velocidad del teléfono sin costuras entre un pedacito y el siguiente
  const R=FM/SR,N=Math.floor((m.length-fr)/R),B=c.createBuffer(1,Math.max(1,N),SR),o=B.getChannelData(0); let f=fr; for(let i=0;i<N;i++){ const j=Math.floor(f),e=f-j,a=j?m[j-1]:ult; o[i]=a+(m[Math.min(j,m.length-1)]-a)*e; f+=R; } fr=f-m.length; if(fr<0) fr=0; ult=m[m.length-1]; const s=c.createBufferSource(); s.buffer=B; s.connect(sal); s.start(sig/SR); sig+=N; if(!oido) al.oye(true); clearTimeout(oido); oido=setTimeout(()=>{ oido=0; al.oye(false); },380); }
function calla(){ apaga(); sig=0; sEsp=-1; if(oido){ clearTimeout(oido); oido=0; al.oye(false); } }
document.addEventListener('visibilitychange',()=>{ if(flujo) flujo.getTracks().forEach(t=>t.enabled=!document.hidden); });
return {al,es,llega,prende,apaga,calla,comprime,abre,trozo,get on(){return on},get pide(){return pide}};
})();
