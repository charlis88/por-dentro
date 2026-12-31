'use strict';
/* REVENTÓN: lo que pasa cuando un caucho pisa un clavo. Primero se infla por donde entró el clavo, revienta, vuelan tiras y pedazos de goma,
   el carro cae sobre el rin, las tiras que quedan van pegando contra el piso y el rin saca chispas. A los pocos segundos le ponen uno nuevo. */
const Reventon=(()=>{
const V3=THREE.Vector3,V=(x,y,z)=>new V3(x,y,z),{lim,suave,lz}=Pista,az=v=>(Math.random()-.5)*2*v,DURA=5.6,LARGA=9.5,SEG=9; let E,ROTA={},RIN=[],mGoma,mRin,mRota={},gTira=[],api;
const onda=(a,s)=>.5+.5*Math.sin(a*3+s)*Math.cos(a*5.3+s*2.1)*.7+.5*Math.sin(a*11+s*3.7)*.3; // borde roto: siempre el mismo para cada rueda
function hacerRota(cl,k){ const mo=Carro.MO[cl.split('-')[0]],b=Carro.BASE[cl]['rueda'+k],U=mo.RU[k].R,q0=mo.rin||.6,va=r=>r<q0?r*.6/q0:.6+(r-q0)*.4/(1-q0),ve=q=>q<.6?q*q0/.6:q0+(q-.6)*(1-q0)/.4,p=b.pos.slice(),n=p.length/3,R0=new Float32Array(n),AN=new Float32Array(n),fu=k%2?1:-1;
  for(let i=0;i<n;i++){ const x=p[i*3],y=p[i*3+1],z=p[i*3+2],r=va(Math.hypot(x,y)/U),a=Math.atan2(y,x); R0[i]=r; AN[i]=a; if(r<.60) continue; const f=(r-.60)/.40,l=z*fu>0?1:-1,col=suave(.0,.35,a)*suave(1.75,1.35,a); const borde=.615+.20*onda(a,l*2+k)+.06*Math.sin(a*23+l); let q=.60+(borde-.60)*Math.min(1,f*1.7),zz=z*(1+.20*f*(onda(a*1.7,l+4)-.3)); q=q+(r*(.80+.07*Math.sin(a*9))-q)*col*.9; if(col>.3) zz*=1.10; q=ve(q); p[i*3]=Math.cos(a)*q*U; p[i*3+1]=Math.sin(a)*q*U; p[i*3+2]=zz; }
  const ind=[]; for(let i=0;i<b.ind.length;i+=3){ const t=[b.ind[i],b.ind[i+1],b.ind[i+2]],m=Math.min(...t.map(v=>R0[v])),a=AN[t[0]],col=a>.05&&a<1.65; if(m>.84&&!col&&onda(a*2.1,k*1.7+3)>.36) continue; if(m>.62&&!col&&onda(a*3.3,k+9)>.83) continue; ind.push(...t); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(p,3)); g.setAttribute('normal',new THREE.BufferAttribute(Carro.normales(p,ind),3)); Carro.viste(g,b); g.setIndex(ind); return g; }
function iniciar(e,a){ E=e; api=a; tiras(); mGoma=new THREE.MeshStandardMaterial({color:0x17181a,roughness:.94,side:THREE.DoubleSide,envMapIntensity:.5,map:lz(128,128,(g,w,h)=>{ g.fillStyle='#c8c8c8'; g.fillRect(0,0,w,h); for(let i=0;i<1400;i++){ g.fillStyle=`rgba(${Math.random()<.6?'0,0,0':'255,255,255'},${Math.random()*.35})`; g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*7,1); } g.strokeStyle='rgba(20,20,20,.8)'; g.lineWidth=5; for(const x of [32,64,96]){ g.beginPath(); g.moveTo(0,x); g.lineTo(w,x); g.stroke(); } })});
  mRin=new THREE.MeshStandardMaterial({color:0x8f9499,roughness:.38,metalness:.85,side:THREE.DoubleSide,envMapIntensity:1.1});
  
  }
/* la rueda rota de cada carro se arma la primera vez que hace falta */
function rota(n,k){ const L=ROTA[n]||(ROTA[n]=[]); if(!mRota[n]){ mRota[n]=Carro.matRueda(n.split('-')[0]); mRota[n].side=THREE.DoubleSide; } return L[k]||(L[k]=hacerRota(n,k)); }
function rinDe(mo,k){ if(RIN[mo]&&RIN[mo][k]) return RIN[mo][k]; { const {R:U0,A}=Carro.MO[mo].RU[k],U=U0*(Carro.MO[mo].rin||.6)/.6; const g=new THREE.LatheGeometry([[.50,-.93],[.60,-.96],[.605,-.90],[.545,-.80],[.535,0],[.545,.80],[.605,.90],[.60,.96],[.50,.93]].map(([r,z])=>new THREE.Vector2(r*U,z*A)),30); g.rotateX(Math.PI/2); (RIN[mo]=RIN[mo]||[])[k]=g; } return RIN[mo][k]; }
function tiras(){
  // tiras de la banda del caucho, curvas como venían en la rueda
  for(const [arco,ancho,r,sem] of [[2.3,.17,.30,1],[1.7,.13,.24,4],[1.1,.20,.34,7],[2.0,.07,.16,2],[.8,.11,.36,5]]){ const pos=[],uv=[],ind=[],N=22,ru=(i,q)=>Math.sin(i*1.9+q*3+sem)*.5+Math.sin(i*4.3+q*7+sem*2)*.35+Math.sin(i*9.1+q)*.15; for(let i=0;i<=N;i++){ const f=i/N,a=(f-.5)*arco,af=Math.min(1,Math.min(f,1-f)*5+.18+.12*ru(i,3)); for(const l of [0,1]) for(const h of [0,1]){ const q=r+(h?.017:0)+.012*ru(i*.4,9),w=(l-.5)*ancho*af+ru(i,l)*.016; pos.push(Math.sin(a)*q+.02*ru(i*.3,l),Math.cos(a)*q-r*.8,w+f*f*.05*(sem%2?1:-1)); uv.push(f*arco,l); } } for(let i=0;i<N;i++){ const a=i*4,b=a+4; ind.push(a,b,a+2,b,b+2,a+2, a+1,a+3,b+1,b+1,a+3,b+3, a,a+1,b,b,a+1,b+1, a+2,b+2,a+3,b+2,b+3,a+3); } let g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(ind); g=g.toNonIndexed(); g.computeVertexNormals(); g.computeBoundingBox(); const m=g.boundingBox.getCenter(V(0,0,0)); g.translate(-m.x,-m.y,-m.z); const z=g.boundingBox.getSize(V(0,0,0)); g.medio=[z.x/2,z.y/2,z.z/2]; gTira.push(g); } }
/* las tiras que siguen agarradas al rin: se estiran hacia afuera al girar y pegan contra el piso */
function tira(U,A,ang,largo,z,ancho){ const g=new THREE.BufferGeometry(),uv=[],ind=[]; for(let i=0;i<=SEG;i++){ uv.push(i/SEG*2,0,i/SEG*2,1); if(i<SEG){ const a=i*2; ind.push(a,a+2,a+1,a+1,a+2,a+3); } } g.setAttribute('position',new THREE.BufferAttribute(new Float32Array((SEG+1)*6),3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(ind); const m=new THREE.Mesh(g,mGoma); m.frustumCulled=false; m.castShadow=true; m.userData.fijo=true; return {m,ang,largo,z,ancho,f:Math.random()*6}; }
function mueveTira(T,U,giro,vel,piso,t){ const P=T.m.geometry.attributes.position,p=P.array; let a=T.ang+giro,x=Math.cos(a)*U*.60,y=Math.sin(a)*U*.60; const est=lim(vel/22,0,1),se=-Math.sign(vel||1),d=T.largo/SEG; let dir=a+se*.35; for(let i=0;i<=SEG;i++){ const w=T.ancho*(1-.35*i/SEG)*(1+.18*Math.sin(i*2.3+T.f)),tw=Math.sin(t*31+i*.9+T.f)*.05*i/SEG; p[i*6]=x; p[i*6+1]=y; p[i*6+2]=T.z-w/2+tw; p[i*6+3]=x; p[i*6+4]=y+Math.sin(i*1.7+T.f)*.012; p[i*6+5]=T.z+w/2+tw; dir+=se*(.10+.10*(1-est))+Math.sin(t*47+i*1.3+T.f)*.10*est+(est<.3?-(Math.sin(dir)+.4)*.25*(1-est/.3):0); x+=Math.cos(dir)*d; y+=Math.sin(dir)*d; if(y<piso+.012){ y=piso+.012; dir=se>0?Math.PI*.98:.02; } } P.needsUpdate=true; T.m.geometry.computeVertexNormals(); }

/* ---------- empieza: el clavo entró ---------- */
function pinchar(c,k,ang){ const r=c.C.ruedas[k]; if(!r||!r.puesta||c.pin[k]) return false; const g=((c.giro%6.2832)+6.2832)%6.2832; c.pin[k]={t:0,roto:false,ang:-Math.PI/2-g,espera:c.yo?api.lenta(c,k):.012}; if(c.yo){ infla(c,k); Sonido.toca('clin1',.7,.8); } return true; }
function infla(c,k){ const r=c.C.ruedas[k],g=r.q.geometry,P=c.pin[k]; P.base=g.attributes.position.array; g.setAttribute('position',new THREE.BufferAttribute(P.base.slice(),3)); }
function inflando(c,k,f){ const r=c.C.ruedas[k],P=c.pin[k],b=P.base,A=r.q.geometry.attributes.position,p=A.array,U=r.R,an=P.ang; for(let i=0;i<p.length;i+=3){ const x=b[i],y=b[i+1],q=Math.hypot(x,y)/U; if(q<.62) continue; let d=Math.atan2(y,x)-an; d=Math.atan2(Math.sin(d),Math.cos(d)); const w=Math.exp(-d*d*4.2)*suave(.62,.95,q)*f; const e=1+.40*w; p[i]=x*e; p[i+1]=y*e; p[i+2]=b[i+2]*(1+.55*w); } A.needsUpdate=true; }
const mundo=(c,k,o=V(0,0,0))=>{ const r=c.C.ruedas[k]; r.st.updateWorldMatrix(true,false); return r.st.localToWorld(o); };
/* ---------- ¡pum! ---------- */
function reventar(c,k){ const P=c.pin[k],r=c.C.ruedas[k],n=c.C.mo.n+'-'+c.C.nivel,U=r.R,A=c.C.mo.RU[k].A,l=k%2?1:-1; P.roto=true; if(P.base){ r.q.geometry.setAttribute('position',new THREE.BufferAttribute(P.base,3)); P.base=null; } r.q.visible=false; r.baja=U*(1-(c.C.mo.rin||.6))*.925;
  const g=P.g=new THREE.Group(),m=new THREE.Mesh(rota(n,k),mRota[n]),q=new THREE.Mesh(rinDe(c.C.mo.n,k),mRin); m.castShadow=q.castShadow=true; m.userData.fijo=q.userData.fijo=true; g.add(m,q); g.rotation.z=r.q.rotation.z; r.st.add(g); P.T=[[.4,.46,.30,.18],[2.6,.36,-.35,.13],[4.4,.42,.05,.24]].map(([a,L,z,w])=>{ const t=tira(U,A,a,L,z*A,w); r.st.add(t.m); return t; });
  const p=mundo(c,k),y=c.y,fx=Math.cos(c.a),fz=Math.sin(c.a),lx=-fz*(l<0?1:-1),lz2=fx*(l<0?1:-1),v=V(c.vx,0,c.vz),d=api.cerca(c),pan=api.pan(c); // l<0 es la derecha del piloto
  Sonido.toca('reventon',d*(c.yo?1.5:1.1),1,pan); if(c.yo) Sonido.toca('choque1',.5,.7);
  if(d>.03){ // el aire a presión sale de golpe en todas direcciones, con polvo de goma
    const f=c.yo||d>.5?1:.5; for(let i=0;i<34*f;i++){ const a=i/(34*f)*6.283,s=5+Math.random()*6; Efectos.humo(p.clone(),V(fx*Math.cos(a)*s+lx*(2+Math.random()*3)+c.vx*.55,Math.sin(a)*s*.9+.6,fz*Math.cos(a)*s+lz2*(2+Math.random()*3)+c.vz*.55),{tam:.26,crece:2.6,vida:.8,a:.36,color:i%3?[.82,.82,.84]:[.36,.35,.35],sube:.3}); }
    for(let i=0;i<9;i++) Efectos.humo(p.clone().setY(y+.15),V(c.vx*.4+az(3),.6+Math.random(),c.vz*.4+az(3)),{tam:.4,crece:3,vida:1.6,a:.2,color:[.5,.48,.45]});
    Efectos.chispas(p.clone().setY(y+.08),V(c.vx*.5,1.5,c.vz*.5),22,4); Efectos.trozos(p,V(c.vx*.9+lx*3,2,c.vz*.9+lz2*3),46*f|0,[.022,.022,.024],c.s,.13);
    for(let i=0;i<(c.yo?7:4);i++){ const G=gTira[i%5],o=new THREE.Mesh(G,mGoma); o.userData.fijo=true; o.position.copy(p).add(V(az(.2),.1+Math.random()*.3,az(.2))); o.rotation.set(az(3),az(3),az(3)); const s=3+Math.random()*5; Efectos.echar({malla:o,medio:G.medio,goma:true},V(c.vx*(.55+Math.random()*.4)+lx*s+az(2),2.5+Math.random()*5,c.vz*(.55+Math.random()*.4)+lz2*s+az(2)),V(az(16),az(12),az(16)),c.s,.42); }
    if(d>.3) Estallido.onda(p,.20,.28); }
  api.reviento(c,k,l); }
/* ---------- en cada cuadro ---------- */
function paso(c,dt){ let rin=0; for(let k=0;k<4;k++){ const P=c.pin[k]; if(!P) continue; const r=c.C.ruedas[k]; if(!r.puesta){ c.pin[k]=null; continue; } P.t+=dt; const U=r.R;
    if(!P.roto){ if(P.base) inflando(c,k,suave(0,P.espera,P.t)); if(P.t>=P.espera) reventar(c,k); continue; }
    if(P.taller&&Taller.paso(c,k,P,dt)) continue; if(P.taller&&!P.g) continue;
    if(P.cambio!==undefined){ P.cambio+=dt; const e=lim(P.cambio/.42,0,1); r.q.position.z=(k%2?1:-1)*.55*(1-e)**2; r.baja=U*.37*(1-suave(.5,1,e)); if(e>=1){ r.q.position.z=0; r.baja=0; c.pin[k]=null; if(c.hy<.05) c.vh=Math.max(c.vh,1.1); } continue; }
    const v=c.vf,giro=c.giro*1.55; P.g.rotation.z=giro%6.2832; const piso=-(r.y-r.baja)+.0; for(const T of P.T) mueveTira(T,U,giro,v,piso,P.t);
    if(Math.abs(v)>4&&c.hy<.08){ rin=1; const p=mundo(c,k); p.y=c.y+.03; if(Math.random()<dt*70) Efectos.chispas(p,V(c.vx*.35,1.6,c.vz*.35),2+Math.random()*4|0,2.8); if(Math.random()<dt*9) Efectos.trozos(p.clone().setY(c.y+.2),V(c.vx*.5,2,c.vz*.5),1,[.022,.022,.024],c.s,.10); if(Math.random()<dt*14) Efectos.humo(p,V(c.vx*.3,.5,c.vz*.3),{tam:.25,crece:1.6,vida:.8,a:.13,color:[.4,.4,.42]});
      const fx=Math.cos(c.a),fz=Math.sin(c.a),x=p.x,z=p.z; if(P.u&&Math.hypot(P.u.x-x,P.u.z-z)>.5){ const a=V(P.u.x-fz*.05,P.u.y,P.u.z+fx*.05),b=V(P.u.x+fz*.05,P.u.y,P.u.z-fx*.05),e=V(x-fz*.05,c.y,z+fx*.05),g=V(x+fz*.05,c.y,z-fx*.05); if(Math.hypot(P.u.x-x,P.u.z-z)<4) Efectos.marca(a,b,e,g,.5); P.u=null; } if(!P.u) P.u=V(x,c.y,z); }
    if(P.taller) continue; const DU=c.humano?LARGA:DURA; if(!P.pis&&P.t>DU-1.0){ P.pis=true; const d=api.cerca(c); Sonido.toca('pistola',d*.8,1,api.pan(c)); }
    if(P.t>DU) nuevo(c,k); }
  c.rin=rin; }
function tirarRin(c,k,P){ const l=k%2?1:-1; if(P.g){ const p=mundo(c,k),o=new THREE.Mesh(RIN[c.C.mo.n][k],mRin); o.userData.fijo=true; o.position.copy(p); o.quaternion.copy(P.g.getWorldQuaternion(new THREE.Quaternion())); const fx=Math.cos(c.a),fz=Math.sin(c.a),q=l<0?1:-1; if(api.cerca(c)>.1) Efectos.echar({malla:o,medio:[.23,.23,.17]},V(c.vx*.75-fz*q*5,2.5,c.vz*.75+fx*q*5),V(az(6),az(6),az(6)),c.s,.4); quitar(P); } }
function nuevo(c,k){ const P=c.pin[k],r=c.C.ruedas[k],l=k%2?1:-1; tirarRin(c,k,P); r.q.visible=true; r.q.position.z=l*.55; P.cambio=0; Sonido.toca('metal1',api.cerca(c)*.5,1.1,api.pan(c)); }
function quitar(P){ if(P.g){ P.g.removeFromParent(); P.T.forEach(t=>{ t.m.removeFromParent(); t.m.geometry.dispose(); }); P.g=null; } }
const rotas=c=>c.pin.reduce((s,P)=>s+(P&&P.roto&&P.cambio===undefined?1:0),0);
// cuánto lo frena y hacia dónde lo hala el caucho roto
const freno=c=>{ const n=rotas(c); return n?n>1?.50:.64:1; };
const hala=c=>{ let h=0; c.pin.forEach((P,k)=>{ if(P&&P.roto&&P.cambio===undefined) h+=(k%2?-1:1)*(k<2?.13:.06); }); return h; };
const ladeo=c=>{ let a=0,b=0,y=0; c.pin.forEach((P,k)=>{ if(P&&P.roto&&P.cambio===undefined&&!(P.taller&&P.taller.t>.42)){ a+=k<2?.028:-.028; b+=k%2?.062:-.062; y+=.03; } }); return [a,b,y]; };
return {tirarRin,iniciar,pinchar,paso,rotas,freno,hala,ladeo,quitar,gTira,get mRin(){return mRin},get mGoma(){return mGoma}};
})();
