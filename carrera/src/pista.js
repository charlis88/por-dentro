'use strict';
THREE.ColorManagement.legacyMode=false; // los colores se ven como se escriben
/* PISTA: trazado, relieve, asfalto, muros, cauchos, tribunas y público.
   s = metros recorridos sobre la pista; d = metros hacia la derecha del centro. */
const Pista=(()=>{
const V3=THREE.Vector3, N=3000, HW=7, VUELTA={L:0,DS:0};
const lim=(v,a,b)=>v<a?a:v>b?b:v, suave=(a,b,x)=>{const t=lim((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const CTRL=[[-195,15],[0,0],[150,0],[210,10],[235,50],[220,95],[170,110],[120,95],[90,120],[100,165],[60,195],[0,190],[-60,160],[-90,175],[-150,190],[-210,170],[-235,120],[-225,60]].map(p=>p.map(v=>v*1.75));
let P=[],TG=[],NR=[],K=[],PER=[],RL=[],WI=[],WD=[],GI=[],GD=[],L,DS;
const m=i=>((i%N)+N)%N, idx=s=>m(Math.floor(s/DS));
function suavizar(A,r){ const o=A.slice(); let s=0; for(let k=-r;k<=r;k++) s+=o[m(k)]; for(let i=0;i<N;i++){ A[i]=s/(2*r+1); s+=o[m(i+r+1)]-o[m(i-r)]; } }
function trazar(){
  const c=new THREE.CatmullRomCurve3(CTRL.map(([x,z])=>new V3(x,0,z)),true,'centripetal'); c.arcLengthDivisions=2000;
  let p=c.getSpacedPoints(N); p.pop(); L=c.getLength(); DS=L/N; VUELTA.L=L; VUELTA.DS=DS;
  let b=0,bd=1e9; p.forEach((q,i)=>{const e=(q.x+60)**2+(q.z-5)**2; if(e<bd){bd=e;b=i}}); P=p.slice(b).concat(p.slice(0,b));
  // subidas y bajadas suaves; la recta de salida queda casi plana
  for(let i=0;i<N;i++){ const t=i/N*Math.PI*2; P[i].y=(5.5*(1-Math.cos(t))+2.6*Math.sin(t*3)*(1-Math.cos(t))*.5+1.2*Math.sin(t*7+1)*(1-Math.cos(t))*.5)*1.0; }
  for(let i=0;i<N;i++){ const a=P[m(i-1)],q=P[m(i+1)], h=Math.hypot(q.x-a.x,q.z-a.z); TG[i]=new V3((q.x-a.x)/h,(q.y-a.y)/h,(q.z-a.z)/h); NR[i]=new V3(-TG[i].z,0,TG[i].x); }
  for(let i=0;i<N;i++){ const a=TG[m(i-1)],q=TG[m(i+1)]; K[i]=((q.x-a.x)*NR[i].x+(q.z-a.z)*NR[i].z)/(2*DS); } suavizar(K,14);
  for(let i=0;i<N;i++) PER[i]=lim(K[i]*2.4,-.055,.055); suavizar(PER,30);
  // espacio de escape: más ancho por fuera de las curvas, con grava
  for(let i=0;i<N;i++){ GI[i]=suave(.004,.011,K[i]); GD[i]=suave(.004,.011,-K[i]); }
  for(const G of [GI,GD]){ const o=G.slice(); for(let i=0;i<N;i++){ let q=0; for(let k=-70;k<=20;k+=5) q=Math.max(q,o[m(i+k)]); G[i]=q; } suavizar(G,25); }
  for(let i=0;i<N;i++){ WI[i]=11.5+8*GI[i]; WD[i]=11.5+8*GD[i]; }
  // trazada ideal: la línea más recta posible sin salirse
  const M=250, st=N/M, d=new Float32Array(M), W=HW-1.9, q=i=>{const j=((i%M)+M)%M,a=P[j*st],n=NR[j*st];return [a.x+n.x*d[j],a.z+n.z*d[j]]};
  for(let it=0;it<500;it++) for(let j=0;j<M;j++){ const a=q(j-1),b2=q(j+1),p0=P[j*st],n=NR[j*st]; const t=((a[0]+b2[0])/2-p0.x)*n.x+((a[1]+b2[1])/2-p0.z)*n.z; d[j]=lim(d[j]+(t-d[j])*.9,-W,W); }
  for(let i=0;i<N;i++){ const f=i/st,j=Math.floor(f); RL[i]=d[j%M]+(d[(j+1)%M]-d[j%M])*(f-j); } suavizar(RL,20);
}
const altoI=(i,d)=>P[i].y-lim(d,-20,20)*PER[i];
function alto(s,d){ const f=s/DS,i=Math.floor(f),t=f-i; return altoI(m(i),d)*(1-t)+altoI(m(i+1),d)*t; }
function punto(s,d,o){ const f=s/DS,i=Math.floor(f),t=f-i,a=m(i),b=m(i+1); o.lerpVectors(P[a],P[b],t); o.x+=NR[a].x*d; o.z+=NR[a].z*d; o.y=alto(s,d); return o; }
// en qué punto de la pista está (x,z), buscando desde donde estaba antes
function ubicar(x,z,s){ let e=0; for(let k=0;k<7;k++){ const i=idx(s),p=P[i]; e=(x-p.x)*TG[i].x+(z-p.z)*TG[i].z; const base=Math.floor(s/DS)*DS; const kk=1-lim(((x-p.x)*NR[i].x+(z-p.z)*NR[i].z)*K[i],-.6,.6); const n=base+e/kk; if(Math.abs(n-s)<DS*.6){ s=n; break; } s=n; }
  const i=idx(s),p=P[i]; return {s,i,d:(x-p.x)*NR[i].x+(z-p.z)*NR[i].z}; }

/* ---------- texturas ---------- */
const lz=(w,h,f,rep=true)=>{ const c=document.createElement('canvas'); c.width=w;c.height=h; f(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.anisotropy=8; if(rep) t.wrapS=t.wrapT=THREE.RepeatWrapping; return t; };
const RUIDO=`float az(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(az(i),az(i+vec2(1,0)),f.x),mix(az(i+vec2(0,1)),az(i+vec2(1,1)),f.x),f.y);}
float rf(vec2 p){return ru(p)*.55+ru(p*2.7+7.)*.3+ru(p*6.1+3.)*.15;}\n`;
function cinta(a,b,nd,{y=0,desde=0,hasta=N,paso=1,uv=(s,d)=>[s/6,d/6],yf,extra={}}={}){
  const pos=[],uvs=[],ind=[],ex={}; for(const n in extra) ex[n]=[]; let filas=0;
  for(let j=desde;j<=hasta;j+=paso){ const i=m(j),A=typeof a==='function'?a(i):a,B=typeof b==='function'?b(i):b;
    for(let k=0;k<=nd;k++){ const d=A+(B-A)*k/nd; pos.push(P[i].x+NR[i].x*d,altoI(i,d)+(yf?yf(k/nd,i):y),P[i].z+NR[i].z*d); const u=uv(j*DS,d,k/nd); uvs.push(u[0],u[1]); for(const n in extra) ex[n].push(extra[n](i,d,k/nd,j*DS)); } filas++; }
  for(let f=0;f<filas-1;f++) for(let k=0;k<nd;k++){ const p=f*(nd+1)+k,q=p+nd+1; ind.push(p,q,p+1,p+1,q,q+1); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2)); for(const n in ex) g.setAttribute(n,new THREE.Float32BufferAttribute(ex[n],1)); 
  // que la cara quede hacia arriba
  const q=new V3(pos[0],pos[1],pos[2]),r=new V3(...pos.slice((nd+1)*3,(nd+1)*3+3)),t=new V3(...pos.slice(3,6)); if(r.sub(q).cross(t.sub(q)).y<0) for(let i=0;i<ind.length;i+=3){ const w=ind[i+1]; ind[i+1]=ind[i+2]; ind[i+2]=w; }
  g.setIndex(ind); g.computeVertexNormals(); return g; }
function malla(e,g,mat,{sombra=true,echa=false}={}){ const o=new THREE.Mesh(g,mat); o.receiveShadow=sombra; o.castShadow=echa; e.add(o); return o; }

function matAsfalto(foto){ const M=new THREE.MeshStandardMaterial({map:foto,roughness:.95,metalness:0,envMapIntensity:.38});
  M.onBeforeCompile=h=>{ h.vertexShader='attribute float aD;attribute float aL;attribute float aS;varying float vD;varying float vL;varying float vS;\n'+h.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvD=aD;vL=aL;vS=aS;');
    h.fragmentShader='varying float vD;varying float vL;varying float vS;float gGoma;\n'+RUIDO+h.fragmentShader.replace('#include <map_fragment>',`
      vec3 a1=texture2D(map,vUv*1.7).rgb,a2=texture2D(map,vUv*.43+.37).rgb; float gr=dot(mix(a1,a2,.45),vec3(.333));
      vec2 q=vec2(vS,vD); float mac=rf(q*vec2(.035,.22)),fi=rf(q*vec2(.5,1.3));
      vec3 c=vec3(.088,.089,.094)*(.55+gr*3.9)*(.72+.55*mac);
      float e=vD-vL; gGoma=(exp(-pow((abs(e)-.85)/.42,2.))*.62+exp(-pow(e/2.3,2.))*.42)*(.65+.6*ru(q*vec2(.02,.9)));
      c*=1.-.62*clamp(gGoma,0.,1.);
      float pa=smoothstep(.62,.64,ru(vec2(floor(vS/31.),floor((vD+7.)/4.7))*3.7)); c*=1.-.13*pa;             // parches de asfalto nuevo
      float jl=min(abs(vD-.05),min(abs(abs(vD)-4.65),1.)); c*=1.-.5*smoothstep(.035,.0,jl)*step(.35,fi);           // juntas
      float gx=vD+.5*rf(vec2(vS*.6,4.)); float ja=abs(fract(vS/57.)*57.-28.+.8*ru(vec2(vD*1.3,floor(vS/57.)))); c*=1.-.55*smoothstep(.05,.01,ja);
      float bl=smoothstep(6.42,6.46,abs(vD))*smoothstep(6.68,6.64,abs(vD)); c=mix(c,vec3(.74,.75,.73)*(.75+.5*gr),bl*smoothstep(.22,.42,fi));
      diffuseColor.rgb=c;`).replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness-.3*clamp(gGoma,0.,1.)+.1*(ru(vUv*9.)-.5);'); };
  return M; }
function matSuelo(foto,grava){ const M=new THREE.MeshStandardMaterial({map:foto,roughness:1,envMapIntensity:.35});
  M.onBeforeCompile=h=>{ h.uniforms.tGrava={value:grava}; h.vertexShader='attribute float aG;attribute float aF;varying float vG;varying float vF;varying vec2 vW;\n'+h.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvG=aG;vF=aF;vW=(modelMatrix*vec4(position,1.)).xz;');
    h.fragmentShader='uniform sampler2D tGrava;varying float vG;varying float vF;varying vec2 vW;\n'+RUIDO+h.fragmentShader.replace('#include <map_fragment>',`
      vec3 g1=texture2D(map,vW*.21).rgb,g2=texture2D(map,vW*.047+.3).rgb; vec3 c=mix(g1,g2,.5); float mac=rf(vW*.021),me=rf(vW*.16);
      c=mix(vec3(dot(c,vec3(.33))),c,.62); c*=mix(vec3(.80,.86,.52),vec3(1.25,1.10,.66),mac)*(.55+.75*me); c*=1.+.17*vF;
      vec3 gv=texture2D(tGrava,vW*.33).rgb*.6+texture2D(tGrava,vW*.09).rgb*.4; gv*=.82+.4*me;
      float mz=smoothstep(.42,.58,vG+(rf(vW*.9)-.5)*.5); c=mix(c,gv,mz);
      diffuseColor.rgb=c;`); };
  return M; }

/* ---------- muros de cauchos: cada torre puede salir volando ---------- */
const torres=[]; const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_v=new V3(),_e=new V3(1,1,1);
function geoTorre(){ const p=[]; for(let k=0;k<3;k++){ const y=k*.3; for(const [r,h] of [[.2,.03],[.31,.0],[.355,.06],[.355,.23],[.31,.29],[.2,.27]]) p.push(new THREE.Vector2(r,y+h)); } return new THREE.LatheGeometry(p,9); }
function tumbarTorres(s,lado,F){ const salen=[]; for(const t of torres){ if(t.ida||t.lado!==lado) continue; let e=Math.abs(t.s-s); e=Math.min(e,L-e); if(e<.7+F*1.6){ t.ida=true; _m.makeScale(0,0,0); t.o.setMatrixAt(t.i,_m); t.o.instanceMatrix.needsUpdate=true; salen.push(t); } } return salen; }
function pararTorres(){ torres.forEach(t=>{ if(!t.ida) return; t.ida=false; t.o.setMatrixAt(t.i,t.m); t.o.instanceMatrix.needsUpdate=true; }); }
// reparte una multitud de copias en grupos por zona, para no dibujar lo que queda fuera de la vista
function porZonas(esc,geo,mat,L,pon,{echa=false,alto=3}={}){ const Z=new Map(); L.forEach(q=>{ const k=Math.floor(q.p.x/90)+','+Math.floor(q.p.z/90); (Z.get(k)||Z.set(k,[]).get(k)).push(q); });
  for(const A of Z.values()){ const g=new THREE.BufferGeometry(); g.index=geo.index; for(const n in geo.attributes) g.setAttribute(n,geo.attributes[n]); const c=new THREE.Box3().setFromPoints(A.map(q=>q.p)).getBoundingSphere(new THREE.Sphere()); c.radius+=alto; g.boundingSphere=c; const o=new THREE.InstancedMesh(g,mat,A.length); A.forEach((q,i)=>{ q.i=i; q.o=o; pon(o,q,i); }); o.castShadow=echa; o.receiveShadow=true; esc.add(o); } }
const hayTorre=(i,lado)=>(lado<0?GI:GD)[i]>.6;

/* ---------- todo el escenario ---------- */
const luces=[]; const animo={value:.35}, reloj={value:0};
function construir(esc,F){ // F: fotos ya cargadas
  trazar();
  const asf=matAsfalto(F.asphalt);
  malla(esc,cinta(-HW,HW,8,{paso:2,extra:{aD:(i,d)=>d,aL:i=>RL[i],aS:(i,d,k,s)=>s}}),asf);
  const grava=lz(512,512,(g,w,h)=>{ g.fillStyle='#a3947a'; g.fillRect(0,0,w,h); for(let i=0;i<15000;i++){ const x=Math.random()*w,y=Math.random()*h,r=1+Math.random()*2.6,v=Math.random(); g.fillStyle=`rgb(${110+v*105|0},${98+v*100|0},${78+v*88|0})`; g.beginPath(); g.ellipse(x,y,r,r*.75,Math.random()*3,0,7); g.fill(); g.fillStyle='rgba(40,32,22,.28)'; g.fillRect(x-r*.6,y+r*.6,r*1.3,1); } });
  const suelo=matSuelo(F.grass,grava);
  const franja=(i,d,k,s)=>Math.sin(s*Math.PI/9)>0?1:-1;
  for(const l of [-1,1]){ const W=l<0?WI:WD,G=l<0?GI:GD;
    // del borde al muro, y detrás del muro bajando hacia el campo
    malla(esc,cinta(i=>l*HW,i=>l*(W[i]+3),12,{paso:4,yf:(k,i)=>-.03-.05*Math.sin(k*3.1),extra:{aG:(i,d)=>{const a=Math.abs(d);return G[i]*suave(HW+1.6,HW+3.4,a)*suave(W[i]+.6,W[i]-.8,a)},aF:franja}}),suelo);
    malla(esc,cinta(i=>l*(W[i]+3),i=>l*(W[i]+13),2,{paso:4,yf:k=>-.08-2.6*k,extra:{aG:()=>0,aF:()=>0}}),suelo);
    // pianos
    const piano=F.piano||(F.piano=new THREE.MeshStandardMaterial({roughness:.55,map:lz(256,64,(g,w,h)=>{ g.fillStyle='#c22a1f'; g.fillRect(0,0,w,h); g.fillStyle='#e6e4dc'; g.fillRect(0,0,w/2,h); for(let i=0;i<900;i++){ g.fillStyle=`rgba(20,18,16,${Math.random()*.14})`; g.fillRect(Math.random()*w,Math.random()*h,Math.random()*30,1+Math.random()*2);} })}));
    let c=null; for(let j=0;j<=N;j++){ const on=j<N&&Math.abs(K[j])>.0062; if(on&&c===null) c=j; if(!on&&c!==null){ if(j-c>10) malla(esc,cinta(l*(HW-.05),l*(HW+1.25),5,{paso:1,desde:c-22,hasta:j+22,yf:k=>.01+.075*Math.sin(Math.min(1,k*1.25)*Math.PI*.5)*(k>.95?.1:1),uv:(s,d,k)=>[s/2.4,k]}),piano); c=null; } }
    // baranda de acero de tres ondas, con postes
    const perfil=[]; for(const y0 of [.32,.70]) for(const [dy,o] of [[0,.0],[.05,.07],[.11,.07],[.16,.0],[.21,.07],[.27,.07],[.32,.0]]) perfil.push([y0+dy,o]);
    const acero=F.acero||(F.acero=new THREE.MeshStandardMaterial({color:0xb4b8bc,roughness:.42,metalness:.72,side:THREE.DoubleSide,envMapIntensity:1.1}));
    for(const tramo of [perfil.slice(0,7),perfil.slice(7)]){ const pos=[],ind=[]; let f=0; for(let j=0;j<=N;j+=3){ const i=m(j); for(const [y,o] of tramo){ const d=l*(W[i]+.12-o); pos.push(P[i].x+NR[i].x*d,altoI(i,d)+y,P[i].z+NR[i].z*d); } if(j) for(let k=0;k<6;k++){ const a=(f-1)*7+k; ind.push(a,a+7,a+1,a+1,a+7,a+8); } f++; }
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(ind); g.computeVertexNormals(); malla(esc,g,acero,{echa:true}); }
    const np=Math.floor(N/5), postes=new THREE.InstancedMesh(new THREE.BoxGeometry(.12,1.1,.12),acero,np); for(let k=0;k<np;k++){ const i=k*5,d=l*(W[i]+.24); _m.makeTranslation(P[i].x+NR[i].x*d,altoI(i,d)+.5,P[i].z+NR[i].z*d); postes.setMatrixAt(k,_m); } postes.frustumCulled=false; esc.add(postes);
    for(let j=0,s=0;s<L;s+=.74){ const i=idx(s); if(G[i]>.6){ const d=l*(W[i]-.42); punto(s,d,_v); _q.setFromAxisAngle(new V3(0,1,0),Math.random()*6); const mm=new THREE.Matrix4().compose(_v,_q,_e); torres.push({s,lado:l,m:mm,ida:false,p:_v.clone(),col:Math.floor(s/4.4)%3}); } }
    // malla de protección alta en la recta principal
    const cerca=F.cerca||(F.cerca=new THREE.MeshStandardMaterial({color:0x9aa0a6,metalness:.5,roughness:.5,transparent:true,depthWrite:false,side:THREE.DoubleSide,map:lz(64,64,(g)=>{ g.clearRect(0,0,64,64); g.strokeStyle='rgba(215,220,225,.75)'; g.lineWidth=3; g.beginPath(); g.moveTo(0,32); g.lineTo(32,0); g.lineTo(64,32); g.lineTo(32,64); g.closePath(); g.stroke(); })}));
    const pos=[],uv=[],ind=[]; let f=0; for(let j=-330;j<=170;j+=4){ const i=m(j); for(const [y,o] of [[1.05,.3],[3.4,.3],[4.1,-.25]]){ const d=l*(W[i]+o); pos.push(P[i].x+NR[i].x*d,altoI(i,d)+y,P[i].z+NR[i].z*d); uv.push(j*DS/.55,y/.55); } if(f) for(let k=0;k<2;k++){ const a=(f-1)*3+k; ind.push(a,a+3,a+1,a+1,a+3,a+4); } f++; }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(ind); g.computeVertexNormals(); malla(esc,g,cerca,{sombra:false});
    const pc=new THREE.InstancedMesh(new THREE.CylinderGeometry(.045,.05,3.6,6),acero,64); let n=0; for(let j=-330;j<=170;j+=8){ const i=m(j),d=l*(W[i]+.32); _m.makeTranslation(P[i].x+NR[i].x*d,altoI(i,d)+1.8,P[i].z+NR[i].z*d); if(n<64) pc.setMatrixAt(n++,_m); } pc.count=n; pc.frustumCulled=false; esc.add(pc);
  }
  porZonas(esc,geoTorre(),new THREE.MeshStandardMaterial({roughness:.82}),torres,(o,t,i)=>{ o.setMatrixAt(i,t.m); o.setColorAt(i,new THREE.Color([0x17181a,0xa3231a,0xc9c8c0][t.col])); },{echa:true});

  // campo con colinas alrededor
  { const G=150,T=2100,cx=0,cz=165,pos=[],ind=[],pts=[]; for(let i=0;i<N;i+=12) pts.push(P[i]);
    const h=alturaCampo; for(let a=0;a<=G;a++) for(let b=0;b<=G;b++){ const f=v=>{const t=v/G*2-1;return Math.sign(t)*Math.pow(Math.abs(t),1.35)*T/2}; const x=cx+f(a),z=cz+f(b); pos.push(x,h(x,z),z); if(a<G&&b<G){ const p=a*(G+1)+b; ind.push(p,p+1,p+G+1,p+1,p+G+2,p+G+1); } }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2)); const z=new Float32Array(pos.length/3); g.setAttribute('aG',new THREE.BufferAttribute(z,1)); g.setAttribute('aF',new THREE.BufferAttribute(z,1)); g.setIndex(ind); g.computeVertexNormals(); malla(esc,g,suelo); }

  // publicidad inventada
  const marcas=[['RAYO','#f2c200','#15171a'],['TUERCA','#c3271c','#fff'],['VOLTIO','#1450a8','#fff'],['GUACAMAYA','#0d7a4c','#ffd84a'],['PISTÓN','#f3f3ee','#c3271c']];
  const vallas=marcas.map(([t,f,c])=>new THREE.MeshStandardMaterial({roughness:.5,side:THREE.DoubleSide,map:lz(1024,128,(g,w,h)=>{ g.fillStyle=f; g.fillRect(0,0,w,h); g.fillStyle=c; g.font='italic 900 92px "Arial Black",Arial,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; for(const x of [w*.25,w*.75]) g.fillText(t,x,h/2+6,w*.44); g.fillStyle='rgba(0,0,0,.12)'; for(let i=0;i<8;i++) g.fillRect(i*128,0,2,h); },false)}));
  let vk=0; for(let s=40;s<L-30;s+=62){ const i=idx(s),l=vk%3===2?1:-1,W=(l<0?WI:WD),o=1.15; if(s>L-260&&l>0){vk++;continue} const a=Math.floor(s/DS),b=a+Math.floor(17/DS),pos=[],uv=[],ind=[]; let f=0;
    for(let j=a;j<=b;j+=2){ const q=m(j),d=l*(W[q]+o); for(const y of [.55,1.95]){ pos.push(P[q].x+NR[q].x*(d+l*(y-.55)*.18),altoI(q,d)+y,P[q].z+NR[q].z*(d+l*(y-.55)*.18)); uv.push(l<0?(j-a)/(b-a):1-(j-a)/(b-a),y>1?1:0); } if(f){ const p=(f-1)*2; ind.push(p,p+2,p+1,p+1,p+2,p+3);} f++; }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(ind); g.computeVertexNormals(); malla(esc,g,vallas[vk%5],{echa:true}); vk++; }

  // salida: cuadros, cajones de la parrilla y pórtico con luces
  const cuadros=new THREE.MeshStandardMaterial({roughness:.7,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,map:lz(256,32,(g)=>{ for(let x=0;x<32;x++) for(let y=0;y<4;y++){ g.fillStyle=(x+y)%2?'#17181a':'#dfe0dc'; g.fillRect(x*8,y*8,8,8);} },false)});
  malla(esc,cinta(-HW,HW,4,{y:.012,desde:0,hasta:2,uv:(s,d,k)=>[k,s/(2*DS)]}),cuadros);
  const blanco=new THREE.MeshStandardMaterial({color:0xd9dad5,roughness:.7,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  for(let k=0;k<8;k++){ const j=Math.round(-(6+k*8)/DS),d=k%2?3:-3; malla(esc,cinta(d-1.35,d+1.35,2,{y:.012,desde:j,hasta:j+1}),blanco).scale.set(1,1,1); }
  const metal=new THREE.MeshStandardMaterial({color:0x30343a,roughness:.45,metalness:.65}), portico=(s,texto,fondo,tinta,conLuz)=>{ const i=idx(s),g=new THREE.Group(),A=13.2;
    for(const l of [-1,1]) for(const [a,b] of [[-.4,-.4],[.4,-.4],[-.4,.4],[.4,.4]]){ const c=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,8.4,6),metal); c.position.set(a,4.2,l*A+b); c.castShadow=true; g.add(c); }
    for(const l of [-1,1]) for(let y=.3;y<7.8;y+=1.1) for(const a of [-.4,.4]){ const c=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1.36,4),metal); c.position.set(a,y+.55,l*A); c.rotation.x=.63*(Math.round(y/1.1)%2?1:-1); g.add(c); }
    const v=new THREE.Mesh(new THREE.BoxGeometry(.7,1.7,A*2+1.4),[0,1,2,3,4,5].map(()=>metal)); v.position.y=7.5; v.castShadow=true; const letrero=new THREE.MeshStandardMaterial({roughness:.5,map:lz(2048,128,(q,w,h)=>{ q.fillStyle=fondo; q.fillRect(0,0,w,h); q.fillStyle=tinta; q.font='italic 900 96px "Arial Black",Arial,sans-serif'; q.textAlign='center'; q.textBaseline='middle'; for(const x of conLuz?[.5]:[.2,.5,.8]) q.fillText(texto,w*x,h/2+6); },false)}); v.material[0]=v.material[1]=letrero; g.add(v);
    if(conLuz) for(let k=0;k<5;k++){ const caja=new THREE.Mesh(new THREE.BoxGeometry(.3,1.1,.62),new THREE.MeshStandardMaterial({color:0x0a0b0c,roughness:.6})); caja.position.set(-.35,6.05,(k-2)*.95); g.add(caja); for(const y of [6.3,5.82]){ const q=new THREE.Mesh(new THREE.CircleGeometry(.19,18),new THREE.MeshBasicMaterial({color:0x260505,toneMapped:false})); q.position.set(-.515,y,(k-2)*.95); q.rotation.y=-Math.PI/2; g.add(q); luces.push({k,m:q.material}); } }
    g.position.copy(P[i]); g.rotation.y=Math.atan2(-TG[i].z,TG[i].x); esc.add(g); };
  portico(9,'SALIDA  ·  META','#17191c','#ffffff',true); portico(L*.43,'RAYO','#f2c200','#15171a'); portico(L*.72,'TUERCA','#c3271c','#ffffff');
  // letreros de frenada 150 - 100 - 50
  for(let i=60;i<N;i++) if(Math.abs(K[i])>.0075&&Math.abs(K[m(i-30)])<=.0075&&Math.abs(K[m(i-1)])<=.0075) for(const q of [150,100,50]){ const s=i*DS-q,l=K[i]>0?-1:1,j=idx(s),W=l<0?WI:WD; const o=new THREE.Mesh(new THREE.BoxGeometry(.08,1.1,1.2),new THREE.MeshStandardMaterial({roughness:.6,map:lz(128,128,(g)=>{ g.fillStyle='#ecebe4'; g.fillRect(0,0,128,128); g.fillStyle='#15171a'; g.font='900 58px Arial'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(q,64,68); },false)})); punto(s,l*(W[j]+.75),o.position); o.position.y+=1.9; o.rotation.y=Math.atan2(-TG[j].z,TG[j].x); o.castShadow=true; esc.add(o); }

  // tribunas con gente de verdad (cada persona es un muñeco que salta y aplaude)
  const cemento=new THREE.MeshStandardMaterial({color:0xa9aaa6,roughness:.9}),techo=new THREE.MeshStandardMaterial({color:0xdfe2e4,roughness:.45,metalness:.3,side:THREE.DoubleSide}),gente=[];
  function tribuna(s,l,largo,filas=9){ const i=idx(s),W=(l<0?WI:WD)[i],g=new THREE.Group(),o=new THREE.Object3D(); o.position.copy(P[i]); o.position.x+=NR[i].x*l*(W+3.4); o.position.z+=NR[i].z*l*(W+3.4); o.position.y=altoI(i,l*W); o.rotation.y=Math.atan2(-TG[i].z,TG[i].x)+(l<0?Math.PI:0); o.updateMatrixWorld();
    for(let f=0;f<filas;f++){ const h=1.6+f*.52,b=new THREE.Mesh(new THREE.BoxGeometry(largo,h+3,.9),cemento); b.position.set(0,h/2-1.5,f*.9); b.receiveShadow=true; b.castShadow=f===filas-1; o.add(b); for(let x=-largo/2+.5;x<largo/2-.3;x+=.74) if(Math.random()<.84) gente.push({p:new V3(x+(Math.random()-.5)*.2,h,f*.9+.05).applyMatrix4(o.matrixWorld),r:o.rotation.y+Math.PI+(Math.random()-.5)*.7}); }
    const t=new THREE.Mesh(new THREE.BoxGeometry(largo+2,.14,filas*.9+3),techo); t.position.set(0,filas*.52+5.1,filas*.45); t.rotation.x=.09; t.castShadow=true; t.receiveShadow=true; o.add(t);
    for(let x=-largo/2;x<=largo/2+.1;x+=largo/5){ const c=new THREE.Mesh(new THREE.CylinderGeometry(.11,.13,filas*.52+6.6,8),metal); c.position.set(x,(filas*.52+6.6)/2-1.5,filas*.9+.2); c.castShadow=true; o.add(c); const v=new THREE.Mesh(new THREE.BoxGeometry(.12,.3,filas*.9+2.6),metal); v.position.set(x,filas*.52+4.85,filas*.45); v.rotation.x=.09; o.add(v); }
    esc.add(o); }
  for(const s of [-190,-140,-90,-40,20]) tribuna(s,-1,46); 
  let kk=0; for(let i=300;i<N-400;i+=10) if(GI[i]>.95&&kk<2&&Math.abs(K[i])>.009){ tribuna(i*DS,-1,30,7); kk++; i+=700; }
  const torso=new THREE.CylinderGeometry(.17,.21,.62,6,1); torso.translate(0,.62,0); const cab=new THREE.SphereGeometry(.125,7,6); cab.translate(0,1.1,0); const br=[-1,1].map(q=>{ const b=new THREE.CylinderGeometry(.045,.05,.52,4); b.translate(0,.26,0); b.rotateZ(-q*.42); b.translate(q*.18,.86,0); return b; });
  const une=L2=>{ const pos=[],nor=[],ind=[]; let n=0; for(const g of L2){ pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); for(const v of g.index.array) ind.push(v+n); n+=g.attributes.position.count; } const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3)); g.setIndex(ind); return g; };
  const vivo=(mat,brazos)=>{ mat.customProgramCacheKey=()=>'gente'+!!brazos; mat.onBeforeCompile=h=>{ h.uniforms.uT=reloj; h.uniforms.uA=animo; h.vertexShader='uniform float uT;uniform float uA;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n float fa=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9,78.2)))*437.5); float salta=step(1.-uA,fract(fa*7.3)); transformed.y+=salta*abs(sin(uT*(5.+2.*fa)+fa*40.))*.22; '+(brazos?'if(abs(position.x)>.13&&salta<.5){float yy=position.y-.86;transformed.y=.86-yy*.95;transformed.z+=.10+yy*.25;}':'')+'transformed.x+=.05*sin(uT*1.7+fa*30.);'); }; return mat; };
  const ropa=['#b3261c','#1d4f9e','#e9e7df','#e3b21a','#1c1e22','#27784a','#c65a1c','#7b8794','#5b2f7c','#d9d9d9'],piel=['#e0b08c','#b98058','#8a5735','#5f3a22','#c99a74'];
  gente.forEach(q=>{ _q.setFromAxisAngle(new V3(0,1,0),q.r); const e=.88+Math.random()*.2; q.m=new THREE.Matrix4().compose(q.p,_q,_v.set(e,e,e)); });
  const pinta=L2=>(o,q,i)=>{ o.setMatrixAt(i,q.m); o.setColorAt(i,new THREE.Color(L2[Math.random()*L2.length|0])); };
  porZonas(esc,torso,vivo(new THREE.MeshLambertMaterial()),gente,pinta(ropa)); porZonas(esc,une([cab,...br]),vivo(new THREE.MeshLambertMaterial(),true),gente,pinta(piel));
  // edificio de los boxes
  { const i=idx(-75),W=WD[i],o=new THREE.Group(); o.position.copy(P[i]); o.position.x+=NR[i].x*(W+11.5); o.position.z+=NR[i].z*(W+11.5); o.rotation.y=Math.atan2(-TG[i].z,TG[i].x); const LB=170;
    const fach=lz(1024,512,(g,w,h)=>{ const q=g.createLinearGradient(0,0,0,h); q.addColorStop(0,'#cfd3d6'); q.addColorStop(1,'#b7bcc0'); g.fillStyle=q; g.fillRect(0,0,w,h); for(let k=0;k<4;k++){ const x=k*256; const v=g.createLinearGradient(0,40,0,190); v.addColorStop(0,'#7fa6c4'); v.addColorStop(.5,'#2c4152'); v.addColorStop(1,'#16222c'); g.fillStyle=v; g.fillRect(x+10,40,236,150); g.fillStyle='#e7e9ea'; for(let n=1;n<4;n++) g.fillRect(x+10+n*59,40,4,150); g.fillStyle='#17191c'; g.fillRect(x+22,270,212,242); g.fillStyle='#2a2e33'; for(let n=0;n<5;n++) g.fillRect(x+22,272+n*10,212,7); const lu=g.createLinearGradient(0,330,0,512); lu.addColorStop(0,'rgba(255,240,210,.5)'); lu.addColorStop(1,'rgba(255,240,210,.06)'); g.fillStyle=lu; g.fillRect(x+34,330,188,182); g.fillStyle=['#b3261c','#1d4f9e','#d9a514','#27784a'][k]; g.fillRect(x+22,222,212,38); } }); fach.repeat.set(LB/42,1);
    const lado=new THREE.MeshStandardMaterial({color:0xc4c8cb,roughness:.7}),fr=new THREE.MeshStandardMaterial({map:fach,roughness:.4,envMapIntensity:1}); const b=new THREE.Mesh(new THREE.BoxGeometry(LB,8,10),[lado,lado,techo,lado,fr,fr]); b.position.y=4; b.castShadow=true; o.add(b); const al=new THREE.Mesh(new THREE.BoxGeometry(LB+2,.22,4),techo); al.position.set(0,8.2,-5.2); al.castShadow=true; o.add(al);
    esc.add(o); }
  // árboles
  for(const [k,asp,h0,h1,n] of [['tree1',326/512,8,13,210],['tree2',197/512,10,17,230],['tree3',550/512,7,11,150]]){ const w=asp/2,g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute([-w,0,0,w,0,0,w,1,0,-w,1,0,0,0,-w,0,0,w,0,1,w,0,1,-w],3)); g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1,0,0,1,0,1,1,0,1],2)); g.setIndex([0,1,2,0,2,3,4,5,6,4,6,7]);
    const im=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({map:F[k],alphaTest:.45,side:THREE.DoubleSide,color:0xb9b9b0}),n); im.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:F[k],alphaTest:.5}); im.castShadow=true; im.frustumCulled=false; let c=0;
    for(let t=0;t<n*20&&c<n;t++){ const cerca=Math.random()<.65; let x,z; if(cerca){ const i=Math.random()*N|0,l=Math.random()<.5?-1:1,d=l*((l<0?WI:WD)[i]+9+Math.random()**2*70); x=P[i].x+NR[i].x*d; z=P[i].z+NR[i].z*d; } else { x=(Math.random()-.5)*1500; z=(Math.random()-.5)*1300+165; }
      let near=1e9,ni=0; for(let i=0;i<N;i+=8){ const e=(P[i].x-x)**2+(P[i].z-z)**2; if(e<near){near=e;ni=i} } near=Math.sqrt(near); if(near<28.5) continue; const sd=((ni*DS+L/2)%L)-L/2; if(sd>-250&&sd<80&&near<60) continue;
      const h=h0+Math.random()*(h1-h0); _q.setFromAxisAngle(new V3(0,1,0),Math.random()*3.14); _m.compose(new V3(x,alturaCampo(x,z)-.35,z),_q,_v.set(h,h,h)); im.setMatrixAt(c,_m); im.setColorAt(c,new THREE.Color().setScalar(.8+Math.random()*.35)); c++; } im.count=c; esc.add(im); }
}
const _pp=[]; function alturaCampo(x,z){ if(!_pp.length) for(let i=0;i<N;i+=10) _pp.push([P[i].x,P[i].y,P[i].z,Math.max(WI[i],WD[i])]); let sw=0,sy=0,md=1e9,mw=12; for(const q of _pp){ const e=(q[0]-x)**2+(q[2]-z)**2; if(e<md){ md=e; mw=q[3]; } const w=1/(e*e+1); sw+=w; sy+=w*q[1]; } md=Math.sqrt(md); const lejos=suave(mw+12,190,md); const col=9*Math.sin(x*.011+1)*Math.cos(z*.013)+5*Math.sin(x*.027+z*.019); return sy/sw-2.6*suave(mw+2,mw+10,md)-3*suave(mw+14,mw+1,md)+lejos*(col+4)+(md>500?(md-500)*-.02:0); }
return {construir,ubicar,punto,alto,idx,suave,lim,luces,animo,reloj,tumbarTorres,pararTorres,hayTorre,HW,N,get L(){return L},get DS(){return DS},get P(){return P},get TG(){return TG},get NR(){return NR},get K(){return K},get RL(){return RL},get WI(){return WI},get WD(){return WD},get GI(){return GI},get GD(){return GD},get PER(){return PER},lz,torres};
})();
