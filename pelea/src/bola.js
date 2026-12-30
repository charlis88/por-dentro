'use strict';
/* BOLA: la energía que el robot junta en la mano y dispara. Aquí está cómo se ve, cómo vuela y contra qué choca. */
const Bola=(()=>{
const V=(x,y,z)=>new THREE.Vector3(x,y,z),{lim,suave}=Pista,az=v=>(Math.random()-.5)*2*v,CARGA=15,JUNTA=.72,VEL=24; let esc,B=[];
const DANO={dano:32,F:1.25,empuja:12,tumba:300},SALPICA={dano:10,F:.7,empuja:7,tumba:90};
// de qué color es la energía de cada robot: naranja la del rojo y azul la del azul
const COL=[[[3.2,1.05,.16],[2.6,.34,.03],[1,.45,.08]],[[.55,1.75,3.4],[.10,.55,2.4],[.25,.62,1]]];
const RU='float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);}float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}\n';
const PLACA='uniform float T;varying vec2 q;void main(){q=position.xy;vec4 b=modelViewMatrix*vec4(0.,0.,0.,1.);b.xy+=position.xy*T;gl_Position=projectionMatrix*b;}';
function iniciar(E){ esc=E; for(let i=0;i<2;i++){ const u=n=>({t:Pista.reloj,a:{value:0},T:{value:1},g:{value:0},c1:{value:V(...COL[i][0])},c2:{value:V(...COL[i][1])}}),mat=(vs,fs,x={})=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:u(),vertexShader:vs,fragmentShader:RU+fs,...x});
  // el resplandor con sus rayos, siempre de cara a la cámara
  const halo=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat(PLACA,'uniform float t,a;uniform vec3 c1,c2;varying vec2 q;void main(){float d=length(q),g=atan(q.y,q.x);float n=ru(vec2(g*3.+t*7.,d*4.-t*9.))*.6+ru(vec2(g*8.-t*11.,d*9.))*.4;float nu=exp(-d*d*30.)*3.2;float ha=exp(-d*3.9)*(.45+.8*n);float ra=pow(max(0.,1.-abs(fract(g*1.114+n*.6+t*.9)-.5)*7.),2.)*exp(-d*4.)*1.9;gl_FragColor=vec4((mix(c1,vec3(3.),exp(-d*d*60.))*nu*.55+c2*ha*.8+c1*ra*.5)*a*smoothstep(1.,.55,d),1.);}'));
  // la bola: remolinos de plasma que giran por la superficie, más brillante en el borde
  const nuc=new THREE.Mesh(new THREE.SphereGeometry(1,36,26),mat('varying vec3 n,v,o;uniform float t;void main(){o=position;vec3 p=position*(1.+.05*sin(position.y*9.+t*21.)*cos(position.x*8.-t*17.));vec4 w=modelViewMatrix*vec4(p,1.);n=normalize(normalMatrix*normal);v=normalize(-w.xyz);gl_Position=projectionMatrix*w;}','uniform float t,a;uniform vec3 c1,c2;varying vec3 n,v,o;void main(){float f=abs(dot(normalize(n),normalize(v)));float g=atan(o.z,o.x)+o.y*2.2-t*6.;vec2 k=vec2(cos(g),sin(g));float x=ru(k*2.3+vec2(o.y*4.,t*2.))*.6+ru(k*5.1+vec2(-t*4.,o.y*9.))*.4;float ve=smoothstep(.46,.74,x);vec3 c=c2*(.35+.5*(1.-f))+c1*ve*1.1+c1*pow(1.-f,2.2)*.9+vec3(2.6)*pow(f,5.)*(.55+.5*x);gl_FragColor=vec4(c*a,1.);}'));
  // la cola que deja al volar
  const gc=new THREE.CylinderGeometry(.04,1,1,26,10,true); gc.rotateZ(Math.PI/2); gc.translate(-.5,0,0); const cola=new THREE.Mesh(gc,mat('varying vec2 q;varying vec3 n,v;uniform float t;void main(){q=vec2(uv.x,-position.x);vec3 p=position;p.yz*=1.+.16*sin(p.x*13.+t*44.);vec4 w=modelViewMatrix*vec4(p,1.);n=normalize(normalMatrix*normal);v=normalize(-w.xyz);gl_Position=projectionMatrix*w;}','uniform float t,a;uniform vec3 c1,c2;varying vec2 q;varying vec3 n,v;void main(){float r=ru(vec2(q.y*5.-t*26.,q.x*9.))*.6+ru(vec2(q.y*13.-t*41.,q.x*21.))*.4;float e=1.-q.y;gl_FragColor=vec4((c1*e*.8+c2)*smoothstep(.25,.8,r+e*.35)*e*e*(.25+.75*abs(dot(normalize(n),normalize(v))))*a,1.);}',{side:THREE.DoubleSide}));
  const g=new THREE.Group(); g.add(cola,nuc,halo); for(const m of g.children){ m.frustumCulled=false; m.renderOrder=9; } g.visible=false; E.add(g); B.push({i,g,halo,nuc,cola,f:0,p:V(0,0,0),v:V(0,0,0),t:0,k:0,pasa:false,R:null,o:null}); } }
const pinta=(b,r,a,cola)=>{ b.g.visible=true; b.g.position.copy(b.p); b.nuc.scale.setScalar(r); b.nuc.material.uniforms.a.value=a; b.halo.material.uniforms.T.value=r*4.6*(1+.10*Math.sin(b.t*49)); b.halo.material.uniforms.a.value=a; b.cola.visible=cola>.02; if(cola>.02){ b.cola.quaternion.setFromUnitVectors(_x.set(1,0,0),_d.copy(b.v).normalize()); b.cola.scale.set(4.6*cola,r*.95,r*.95); b.cola.material.uniforms.a.value=a; } },_x=V(1,0,0),_d=V(0,0,0),_c=V(0,0,0),_l=[0,0];
// dónde queda la palma de la mano que dispara
const palma=(R,o,k=.42)=>o.copy(R.J.MD).add(_d.copy(R.J.MD).sub(R.J.CD).normalize().multiplyScalar(k)).applyMatrix4(R.raiz.matrixWorld);
const luz=(p,i,k,dist)=>{ const l=Energia.luz(); if(!l) return; if(l.intensity<k){ l.position.copy(p); l.color.setRGB(...COL[i][2]); l.distance=dist; l.intensity=k; } };
/* sale disparada hacia donde va a estar el otro; si pasa de largo, se va contra el piso */
function apunta(R,o){ const p=palma(R,V(0,0,0),.55),D=Math.max(1.2,Luchador.dist(R,o)),t=D/VEL,d=Luchador.enMundo(o.u+lim(o.vu,-5,5)*t*.2,o.w+lim(o.vw,-5,5)*t*.2,(Luchador.caido(o)?.3:o.alto+2.1),V(0,0,0)); return {p,v:d.sub(p).normalize().multiplyScalar(VEL)}; }
function sale(R,o,p,v){ const b=B[R.id||0]; b.f=1; b.p.copy(p); b.v.copy(v); b.t=0; b.pasa=false; b.R=R; b.o=o; b.ult=p.clone(); }
const fin=R=>{ const b=B[R.id||0]; b.f=0; b.g.visible=false; };
function paso(dt,L,ev,decide){ for(const R of L){ const b=B[R.id||0]; if(!b) continue; b.t+=dt;
    if(R.est==='bola'&&R.bo&&!R.bo.f&&!R.hecho&&!b.f){ // la va juntando: crece y chupa luz de alrededor
      const e=suave(.04,JUNTA,R.bo.t); palma(R,b.p,.30+.16*e); pinta(b,.10+.36*e+.03*Math.sin(b.t*53)*e,.35+.65*e,0); luz(b.p,b.i,9*e,9); for(let i=0;i<3;i++) if(Math.random()<dt*60){ const d=V(az(1),az(1),az(1)).normalize(),c=COL[b.i][2]; Efectos.humo(b.p.clone().addScaledVector(d,1.7),d.multiplyScalar(-6.2),{tam:.075,crece:-.06,vida:.27,a:.55,color:c.map(x=>x*1.6),sube:0}); } if(Math.random()<dt*26*e) Efectos.chispas(b.p,V(az(2),az(2),az(2)),1,2.4); continue; }
    if(!b.f){ b.g.visible=false; continue; }
    if(b.pasa) b.v.y-=52*dt; const a=b.p.clone(); b.p.addScaledVector(b.v,dt); const o=b.o; pinta(b,.52,1,Math.min(1,b.t*9)); luz(b.p,b.i,14,13);
    { const L_=b.ult.distanceTo(b.p),n=Math.min(8,Math.ceil(L_/.35)),c=COL[b.i][2]; for(let i=0;i<n;i++) Efectos.humo(b.ult.clone().lerp(b.p,i/n).add(V(az(.12),az(.12),az(.12))),V(az(.8),az(.8),az(.8)),{tam:.34,crece:-.30,vida:.30,a:.5,color:c.map(x=>x*1.5),sube:.1}); if(L_>.05) Efectos.chispas(b.p,_d.copy(b.v).multiplyScalar(-.18),2,3); b.ult.copy(b.p); }
    if(!b.pasa&&(o.hecho||_c.set(o.raiz.position.x-b.p.x,0,o.raiz.position.z-b.p.z).dot(b.v)<-.5||b.t>1)) b.pasa=true;
    // contra las dos: chocan en el aire
    const q=B[1-b.i]; if(decide&&q.f&&q.p.distanceTo(b.p)<1.5){ ev({t:'bolaX',R,p:b.p.clone().lerp(q.p,.5),dos:1}); continue; }
    if(decide&&!o.hecho&&!Luchador.caido(o)&&!(o.inv>0)&&o.est!=='cometa'){ const n=Math.max(1,Math.ceil(a.distanceTo(b.p)/.3)); let da=null; for(let i=1;i<=n&&!da;i++){ _c.copy(a).lerp(b.p,i/n); Luchador.enCancha(_c,_l); const y=_c.y-Luchador.enMundo(o.u,o.w,o.alto,_x).y; if(Math.hypot(_l[0]-o.u,_l[1]-o.w)<1.02&&y>.3&&y<4.2) da=_c.clone(); } _x.set(1,0,0); if(da){ ev({t:'bolazo',R,o,p:da,dir:b.v.clone().normalize(),bl:Luchador.cubre(o,R)}); continue; } }
    Luchador.enCancha(b.p,_l); const y=Luchador.suelo(b.p.x,b.p.z),lado=Math.abs(_l[0])>15?1:_l[1]<-10.7||_l[1]>11.5?2:0; if(b.p.y<y+.25||lado||b.t>2.6){ if(decide) ev({t:'bolaX',R,p:b.p.clone().setY(Math.max(b.p.y,y+.25))}); else { b.f=0; b.g.visible=false; } } } }
function limpiar(){ for(const b of B){ b.f=0; b.g.visible=false; } }
return {CARGA,JUNTA,DANO,SALPICA,iniciar,apunta,sale,fin,paso,limpiar,viene:R=>B.some(b=>b.f&&b.o===R&&!b.pasa),B};
})();
