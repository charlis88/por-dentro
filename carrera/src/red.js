'use strict';
/* RED: une los dos teléfonos a través de un puente en internet. Cada teléfono se conecta al puente como quien abre una página web,
   así funciona con cualquier WiFi o con datos, y el puente le pasa a uno lo que manda el otro. */
const Red=(()=>{
const PUENTE='wss://pelea-carros-robot.higgsfield.app/ws/',al={estado(){},abierto(){},mensaje(){},rapido(){},cerrado(){},vuelve(){}}; let ws=null,falsoC=null,listo=false,anf=false,cod='',ficha='',vivo=0,n=0,cae=0,rel=null,lat=null,otro=false,caja=[]; // caja: lo importante que se escribió mientras el otro no estaba; se le entrega al volver
const fichaNueva=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>(b%36).toString(36)).join('');
let pac=false,candado=null; async function despierto(){ try{ if(!candado&&navigator.wakeLock){ candado=await navigator.wakeLock.request('screen'); candado.addEventListener('release',()=>candado=null); } }catch(_){ candado=null; } } const duerme=()=>{ try{ candado&&candado.release(); }catch(_){} candado=null; };
function suelta(){ clearTimeout(rel); clearInterval(lat); listo=otro=false; caja=[]; cod=''; vivo++; const w=ws; ws=null; if(w) try{ w.close(); }catch(_){} }
function cerrar(){ duerme(); if(falsoC){ falsoC.cerrar(); falsoC=null; } suelta(); }
/* se conecta al puente; si se corta el internet vuelve a entrar solo, al mismo puesto */
function conecta(){ const v=vivo,w=ws=new WebSocket(PUENTE+cod+'?r='+(anf?'h':'g')+'&t='+ficha); let abrio=false,mal=''; w.binaryType='arraybuffer'; const plazo=setTimeout(()=>{ try{ w.close(); }catch(_){} },9000);
  w.onopen=()=>{ abrio=true; clearTimeout(plazo); clearInterval(lat); lat=setInterval(()=>{ if(ws===w&&w.readyState===1) w.send('__ping'); },25000); };
  w.onmessage=e=>{ if(v!==vivo||ws!==w) return; if(typeof e.data!=='string'){ if(listo) al.rapido(e.data); return; } if(e.data==='__pong') return; let o; try{ o=JSON.parse(e.data); }catch(_){ return; } if(!o||o.k!=='$'){ if(listo) al.mensaje(o); return; }
    if(o.e==='fue') otro=false; else if(o.e==='solo'){ otro=false; n=0; cae=0; if(!listo) al.estado('codigo',cod); } else if(o.e==='amigo'){ otro=true; n=0; cae=0; for(const t of caja.splice(0)) w.send(t); if(!listo){ listo=true; pac=false; despierto(); al.abierto(anf); } else al.vuelve(); } else if(o.e==='lleno'||o.e==='noesta') mal=o.e; };
  w.onclose=()=>{ clearTimeout(plazo); if(v!==vivo||ws!==w) return; ws=null; otro=false; clearInterval(lat);
    if(!listo){ if(mal==='lleno'){ if(anf&&n<6&&!pac){ cod=''; crear(n+1); } else { suelta(); al.estado('lleno'); } return; } if(++n>(pac?40:mal?12:4)){ suelta(); al.estado(mal?'noesta':'sinred'); return; } if(!anf) al.estado('buscando'); rel=setTimeout(conecta,mal?2500:900); return; }
    if(!cae) cae=Date.now(); if(Date.now()-cae>45000){ suelta(); al.cerrado(); return; } rel=setTimeout(conecta,700); }; }
function crear(k=0){ suelta(); despierto(); anf=true; n=k; cae=0; ficha=fichaNueva(); cod=String(10000+crypto.getRandomValues(new Uint32Array(1))[0]%90000); al.estado('creando'); conecta(); }
// los dos ya venían jugando juntos: se encuentran con un código que acordaron antes
function junta(x,a){ suelta(); despierto(); anf=a; n=0; cae=0; pac=true; ficha=fichaNueva(); cod=x; conecta(); }
function unir(x){ suelta(); despierto(); anf=false; n=0; cae=0; ficha=fichaNueva(); cod=x; al.estado('buscando'); conecta(); }
document.addEventListener('visibilitychange',()=>{ if(document.hidden||!cod) return; despierto(); if(!ws){ clearTimeout(rel); conecta(); } });
return {al,crear,unir,junta,cerrar,seguro(o){ if(!listo) return; const t=JSON.stringify(o); if(falsoC) falsoC.seguro(t); else if(otro&&ws&&ws.readyState===1) ws.send(t); else if(o.k!=='p'&&o.k!=='q'&&caja.length<200) caja.push(t); },rapido(b){ if(!listo) return; if(falsoC) falsoC.rapido(b); else if(otro&&ws&&ws.readyState===1&&ws.bufferedAmount<6000) ws.send(b); },
  // para las pruebas: un cable de mentira en vez de internet
  falso(f,a){ falsoC=f; anf=a; listo=true; al.abierto(a); },
  get listo(){return listo},get anf(){return anf},get codigo(){return cod},ahora:()=>performance.now(),
  hay:typeof WebSocket!=='undefined'&&!/claude/.test(location.hostname)};
})();
