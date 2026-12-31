'use strict';
/* QUEMA: el ataque del Mustang. Con el rival en el piso, Trueno se quita una rueda, se la pone encima y pisa el acelerador: humo de caucho, chispas y lata raspada. */
const Quema=(()=>{
const V3=THREE.Vector3,Q=THREE.Quaternion,V=(x,y,z)=>new V3(x,y,z),{lim,suave}=Pista,az=v=>(Math.random()-.5)*2*v;
const SACA=.62,MAX=3.2,CARGA=14,RAD=.455; let halo=null,ev_=()=>{};
const LL=['rueda3','rueda2','rueda1','rueda0'],llanta=R=>LL.find(k=>R.pz[k]&&R.pz[k].puesta!==false);
const lista=R=>!!(R.mod==='mustang')&&(R.qE===undefined||R.qE>=100)&&!!llanta(R);
const abajo=o=>!o.ko&&o.alto<.3&&(o.est==='suelo'||o.est==='cayendo'&&o.phi>1.15);
const puede=(R,o)=>lista(R)&&R.est==='libre'&&!R.cosa&&!R.ko&&R.alto<.1&&abajo(o)&&Luchador.dist(R,o)<7&&!Luchador.modo.lado;
function iniciar(E){ halo=new THREE.Sprite(new THREE.SpriteMaterial({map:Pista.lz(64,64,(c,w,h)=>{ const r=c.createRadialGradient(32,32,1,32,32,31); r.addColorStop(0,'#fff'); r.addColorStop(.25,'#b8b8b8'); r.addColorStop(.6,'#2c2c2c'); r.addColorStop(1,'#000'); c.fillStyle=r; c.fillRect(0,0,w,h); },false),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,color:0})); halo.visible=false; halo.renderOrder=9; E.add(halo); }
function empezar(R,o){ if(!puede(R,o)) return false; R.est='quema'; R.te=0; R.prep=0; R.sp=0; R.qE=0; const c=pecho(o); const au=c.u-o.u,aw=c.w-o.w,n=Math.hypot(au,aw)||1,pu=-aw/n,pw=au/n,s=(R.u-c.u)*pu+(R.w-c.w)*pw>=0?1:-1; R.qu={k:llanta(R),f:0,t:0,rpm:0,an:0,v:0,cal:0,tic:0,m:0,off:0,o,s,pu:pu*s,pw:pw*s,toma:false,W:V(-1.1,1.3,0)}; return true; }
/* el pecho del que está tirado, en medidas de la pista */
const _c=V(0,0,0),pecho=o=>{ Luchador.zona(o,'pecho',_c); const q=Luchador.enCancha(_c,[0,0]); return {u:q[0],w:q[1],y:_c.y,p:_c}; };
const _w=V(0,0,0),_i=new THREE.Matrix4(),_p=V(0,0,0),_f=V(0,0,0);
const COGE={cad:[0,-.18,0],gc:[0,0,0],gp:[0,0,.12],gh:[0,0,-.1],c:.2},DURO={cad:[.10,-.98,0],gc:[0,0,.06],gp:[0,0,.60],gh:[0,0,-.12],c:.75};
/* un paso del ataque. Devuelve postura y hacia dónde moverse */
function mover(R,dt,ev,me){ ev_=ev; const p=R.qu,o=p.o,c=pecho(o),r={vx:0,vz:0,h:R.h,me}; p.t+=dt; const mez=Luchador.mezcla; const SEP=1.62,tu=c.u+p.pu*SEP,tw=c.w+p.pw*SEP,du=tu-R.u,dw=tw-R.w,d=Math.hypot(du,dw); r.h=Math.atan2(-p.pw,-p.pu);
  if(p.f<2&&!abajo(o)){ p.f=3; p.t=0; } if(p.f<2) o.te=0;
  if(p.f<2){ const v=Math.min(p.f?3:11,d*(p.f?6:9)); if(d>.02){ r.vx=du/d*v; r.vz=dw/d*v; } }
  // dónde va el centro de la rueda, visto desde el robot
  _i.copy(R.raiz.matrixWorld).invert(); const baja=p.f===1?suave(0,.16,p.t):p.f===2?1:0; _w.set(c.p.x,c.p.y+.30+RAD+.55*(1-baja)-.15*Math.min(1,p.cal*.6),c.p.z).applyMatrix4(_i); _w.x=lim(_w.x,-1.55,-.95); _w.y=lim(_w.y,.62,2.1); _w.z=lim(_w.z,-.35,.35); const te=.014*p.rpm;
  const g=R.pz[p.k].g.position,lado=p.k==='rueda3'||p.k==='rueda1'?1:-1;
  if(p.f===0){ const a=suave(0,.26,p.t),b=suave(.34,SACA,p.t); if(!p.toma&&p.t>.32){ p.toma=true; p.m=0; ev({t:'quemaSaca',R,p:R.pz[p.k].g.getWorldPosition(V(0,0,0))}); } if(p.toma) p.m=Math.min(1,p.m+dt*4.4); const X=p.toma?null:g; const co={...COGE,mD:me.mD,mI:me.mI}; if(X){ const h=[X.x-.10,X.y+.05,X.z-lado*.18]; if(lado>0) co.mD=h; else co.mI=h; } const du_=mez(co,{...DURO,mD:[_w.x,_w.y,_w.z-.40],mI:[_w.x,_w.y,_w.z+.40]},b); r.me=mez(me,du_,a); p.W.lerp(_w,1); if(p.t>SACA+.08&&(d<.45||p.t>1.7)){ p.f=1; p.t=0; } }
  else if(p.f===1){ const gas=!!R.quiere.gas; if(gas){ p.rpm+=(1-p.rpm)*Math.min(1,dt*2.5); p.off=0; } else { p.rpm=Math.max(0,p.rpm-dt*2.2); p.off+=dt; } if(p.t>.14) p.cal+=p.rpm*dt; r.me=mez(me,{...DURO,cad:[.10-.05*p.rpm,-.98+az(.008)*p.rpm,0],mD:[_w.x+az(te),_w.y+az(te),_w.z-.40],mI:[_w.x+az(te),_w.y+az(te),_w.z+.40]},1); o.sacude=p.t>.12?p.rpm:0;
    if(p.t>.14&&p.rpm>.30&&(p.tic-=dt)<=0){ p.tic=.15; o.vida=Math.max(2,o.vida-1.0*p.rpm); R.poder=Math.min(100,R.poder+1.1); R.cometa=Math.min(100,R.cometa+.5); Luchador.frente(R,_f); const z=Math.random()<.70?'pecho':'barriga',q=V(c.p.x+az(.18),c.p.y+.22,c.p.z+az(.18)); Danos.golpear(o,z,q,V(_f.x*.5,-1,_f.z*.5).normalize(),.26+.26*p.rpm).forEach(k=>ev({t:'cae',R:o,k,p:q,dir:_f.clone().setY(.7)})); ev({t:'quemaTic',R,o,p:q,v:p.rpm}); }
    if(p.t>MAX||p.off>.42){ p.f=2; p.t=0; o.sacude=0; if(p.cal>.45){ Luchador.frente(R,_f); const k=Math.min(1,p.cal/2.1),q=V(c.p.x,c.p.y+.2,c.p.z),dir=_f.clone().setY(.12).normalize(); ev({t:'quemaFin',R,o,p:q,dir:dir.clone(),v:k}); Luchador.recibir(o,R,{F:.55+.5*k,dano:3+6*k,tumba:250,empuja:5+9*k},'pecho',q,dir,false,ev); if(!o.ko) o.inv=.8; } } }
  else if(p.f===2){ p.rpm=Math.max(0,p.rpm-dt*2.6); const e=Math.sin(Math.PI*lim(p.t/.34,0,1)); r.me=mez(me,{...DURO,cad:[-.12*e,-.98+.35*suave(.1,.4,p.t),0],mD:[-1.05-.45*e,p.W.y,-.40],mI:[-1.05-.45*e,p.W.y,.40]},1); if(p.t>.40){ p.f=3; p.t=0; } }
  else { p.rpm=Math.max(0,p.rpm-dt*3); if(p.toma){ p.m=Math.max(0,p.m-dt*3.6); if(p.m<=0){ p.toma=false; ev({t:'quemaPone',R,p:R.pz[p.k].g.getWorldPosition(V(0,0,0))}); } } const k=1-suave(.10,.42,p.t); r.me=mez(me,{...COGE,mD:[-.75,2.3,-.35],mI:[-.75,2.3,.35]},k); if(p.t>.44&&!p.toma){ o.sacude=0; if(p.cal<.25) R.qE=75; R.est='libre'; R.te=0; R.qu=null; } }
  if(p.f>=1&&p.f<3) p.W.lerp(_w,1); return r; }
/* si algo lo interrumpe, la rueda vuelve a su sitio */
function cuida(R,dt){ if((R.mod==='mustang')&&R.est!=='quema'){ if(R.qu){ R.qu.o.sacude=0; R.qu=null; } R.qE=Math.min(100,(R.qE===undefined?100:R.qE)+dt*100/CARGA); } }
/* la rueda va entre las dos manos y gira */
const _a=V(0,0,0),_b=V(0,0,0),_q=new Q(),_q2=new Q(),_z=V(0,0,1); function rueda(R){ const p=R.qu; if(!p||!p.toma&&!(p.m>0)) return; const z=R.pz[p.k],J=R.J; if(z.puesta===false) return; const e=suave(0,1,p.m); _a.copy(J.MD).add(J.MI).multiplyScalar(.5); _b.copy(J.MI).sub(J.MD).normalize(); _q.setFromUnitVectors(_z,_b).multiply(_q2.setFromAxisAngle(_z,p.an)); z.g.position.lerp(_a,e); z.g.quaternion.slerp(_q,e); z.g.scale.setScalar(1+.18*e); }
/* humo, chispas y brillo: se llama una vez por cuadro */
let hv=0; function efectos(R,dt,piso){ const p=R.qu; if(!p){ return; } p.v+=(p.rpm*46-p.v)*Math.min(1,dt*7); p.an+=p.v*dt; if(p.f!==1||p.t<.12) return; const k=p.rpm,W=R.raiz.localToWorld(_p.copy(p.W)),P=V(W.x,W.y-RAD+.03,W.z); Luchador.frente(R,_f); const n=x=>Math.random()<dt*x*k;
  const la=V(-_f.z,0,_f.x),su=Math.min(1,p.cal/1.0); for(let i=0;i<2;i++) if(n(44)) Efectos.humo(P.clone().addScaledVector(la,az(.20)),_f.clone().multiplyScalar(2.2+5.0*Math.random()*k).addScaledVector(la,az(1.3)).setY(.35+Math.random()*1.3),{tam:.20+.12*Math.random(),crece:2.0,vida:1.5,a:.07+.10*su,color:Math.random()<.75?[.86,.86,.88]:[.55,.56,.60],sube:.75});
  if(n(26)) Efectos.humo(V(P.x+az(.4),piso(P.x,P.z)+.2,P.z+az(.4)),V(az(3.4),.25,az(3.4)),{tam:.55,crece:2.3,vida:2.6,a:.08+.09*su,color:[.78,.78,.80],sube:.25}); if(p.cal>1&&n(12)) Efectos.humo(P.clone(),_f.clone().multiplyScalar(1.5).setY(1.6),{tam:.30,crece:2.2,vida:1.7,a:.20,color:[.10,.095,.09],sube:1.3});
  for(let i=0;i<2;i++) if(n(50)) Efectos.chispas(P,_f.clone().multiplyScalar(5+6*k).addScaledVector(la,az(1.6)).setY(1.6+Math.random()*3),4,3.2); if(n(9)) Efectos.trozos(P,_f.clone().multiplyScalar(4+3*Math.random()).setY(2+Math.random()*2),1,[.015,.015,.016],1); if(n(2.6)) Danos.tornillos(P,_f.clone().multiplyScalar(3.5).setY(3),1); if(n(12)) Danos.gota(P.clone(),_f.clone().multiplyScalar(2.5+2*Math.random()).add(V(az(1),1.6+Math.random(),az(1))),Math.random()<.7?'aceite':'gasolina',.008+Math.random()*.012); }
function brillo(L,dt){ const R=L.find(r=>r.qu&&r.qu.f===1&&r.qu.t>.12); hv+=((R?R.qu.rpm:0)-hv)*Math.min(1,dt*12); halo.visible=hv>.02; if(!halo.visible) return; if(R){ const p=R.qu; R.raiz.localToWorld(halo.position.copy(p.W)); halo.position.y-=RAD-.05; const c=Math.min(1,p.cal/1.4); halo.scale.setScalar((.40+.32*c)*(.8+.4*Math.random())); } halo.material.color.setRGB(1.1,.38,.08).multiplyScalar(hv*(.75+.5*Math.random())); }
function limpiar(){ hv=0; if(halo) halo.visible=false; }
return {iniciar,lista,puede,empezar,mover,cuida,rueda,efectos,brillo,limpiar,pecho,abajo,CARGA};
})();
