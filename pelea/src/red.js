'use strict';
/* RED: une los dos teléfonos. PeerJS solo los presenta con el código; después hablan directo uno con el otro.
   Hay dos caminos: "seguro" (llega siempre y en orden: golpes, avisos) y "rápido" (posiciones: si una se pierde, ya viene la otra). */
const Red=(()=>{
const PRE='pelea-carros-robot-v1-',al={estado(){},abierto(){},mensaje(){},rapido(){},cerrado(){}}; let peer=null,con=null,rap=null,listo=false,tiempo=null,anf=false,cod='';
const suelta=()=>{ clearTimeout(tiempo); listo=false; const c=con,p=peer,r=rap; con=rap=peer=null; try{ r&&r.close(); }catch(_){} try{ c&&c.close(); }catch(_){} try{ p&&p.destroy(); }catch(_){} };
function cerrar(){ duerme(); if(con&&con.falso){ con.falso.cerrar(); } suelta(); }
function cayo(){ if(!con&&!peer) return; const h=listo; suelta(); if(h) al.cerrado(); }
function usa(c){ con=c; const abre=()=>{ if(con!==c||listo) return; listo=true; clearTimeout(tiempo); try{ rap=c.peerConnection.createDataChannel('rapido',{negotiated:true,id:77,ordered:false,maxRetransmits:0}); rap.binaryType='arraybuffer'; rap.onmessage=e=>al.rapido(e.data); }catch(_){ rap=null; } al.abierto(anf); despierto(); };
  c.on('open',abre); if(c.open) abre(); c.on('data',d=>{ if(con!==c) return; if(typeof d==='string'){ let o; try{ o=JSON.parse(d); }catch(_){ return; } al.mensaje(o); } else al.rapido(d instanceof ArrayBuffer?d:d.buffer); }); c.on('close',cayo); c.on('error',()=>{ if(!listo){ suelta(); al.estado('nada'); } }); c.on('iceStateChanged',s=>{ if(s==='failed'){ if(listo) cayo(); else { suelta(); al.estado('nada'); } } }); }
function crear(n=0){ despierto(); suelta(); anf=true; cod=''; al.estado('creando'); const x=String(10000+Math.floor(Math.random()*90000)),p=peer=new Peer(PRE+x,{debug:0}); tiempo=setTimeout(()=>{ if(peer===p&&!cod){ suelta(); al.estado('sinred'); } },15000);
  p.on('open',()=>{ if(peer!==p) return; clearTimeout(tiempo); cod=x; al.estado('codigo',x); }); p.on('connection',c=>{ if(peer!==p||con&&(listo||con.open)){ c.on('open',()=>{ c.send('{"k":"lleno"}'); setTimeout(()=>c.close(),400); }); return; } usa(c); }); p.on('disconnected',()=>setTimeout(()=>vuelve(p),600)); p.on('error',e=>{ if(peer!==p||listo) return; if(e.type==='unavailable-id'&&n<6) crear(n+1); else if(!cod){ suelta(); al.estado('sinred'); } }); }
// mientras espera al amigo no se puede perder el código: si se corta (por ejemplo, al abrir WhatsApp) se vuelve a anotar solo
function vuelve(p){ if(peer!==p||listo||p.destroyed||!p.disconnected) return; try{ p.reconnect(); }catch(_){} setTimeout(()=>vuelve(p),3000); }
let candado=null; async function despierto(){ try{ if(!candado&&navigator.wakeLock){ candado=await navigator.wakeLock.request('screen'); candado.addEventListener('release',()=>candado=null); } }catch(_){ candado=null; } } const duerme=()=>{ try{ candado&&candado.release(); }catch(_){} candado=null; };
if(typeof document!=='undefined') document.addEventListener('visibilitychange',()=>{ if(document.hidden) return; if(peer) vuelve(peer); if(peer||listo) despierto(); });
function unir(x,n=0){ suelta(); anf=false; cod=x; al.estado('buscando'); const p=peer=new Peer({debug:0}); tiempo=setTimeout(()=>{ if(peer===p&&!listo){ suelta(); al.estado('nada'); } },20000);
  p.on('open',()=>{ if(peer!==p||con) return; al.estado('uniendo'); usa(p.connect(PRE+x,{reliable:true,serialization:'raw'})); }); p.on('error',e=>{ if(peer!==p||listo) return; if(e.type==='peer-unavailable'&&n<4){ suelta(); al.estado('buscando'); tiempo=setTimeout(()=>unir(x,n+1),2500); return; } suelta(); al.estado(e.type==='peer-unavailable'?'noesta':'sinred'); }); }
// por dónde quedó la conexión: directa, o pasando por un servidor del medio
async function ruta(){ try{ const s=await con.peerConnection.getStats(); let par=null; s.forEach(r=>{ if(r.type==='candidate-pair'&&(r.selected||r.nominated&&r.state==='succeeded')) par=r; }); if(!par) return ''; const l=s.get(par.localCandidateId),o=s.get(par.remoteCandidateId); return l&&l.candidateType==='relay'||o&&o.candidateType==='relay'?'puente':'directa'; }catch(_){ return ''; } }
return {al,crear,unir,cerrar,ruta,seguro(o){ if(!listo) return; const t=JSON.stringify(o); if(con.falso) con.falso.seguro(t); else try{ con.send(t); }catch(_){} },rapido(b){ if(!listo) return; if(con.falso) con.falso.rapido(b); else if(rap&&rap.readyState==='open'){ if(rap.bufferedAmount<9000) rap.send(b); } else if(con.open&&!(con.dataChannel&&con.dataChannel.bufferedAmount>9000)) con.send(b); },
  // para las pruebas: un cable de mentira en vez de internet
  falso(f,a){ con={falso:f}; anf=a; listo=true; al.abierto(a); },
  get listo(){return listo},get anf(){return anf},get codigo(){return cod},ahora:()=>performance.now(),
  hay:typeof Peer!=='undefined'&&typeof RTCPeerConnection!=='undefined'&&!/claude/.test(location.hostname)};
})();
