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

const crat={value:Array.from({length:10},()=>new THREE.Vector4(0,0,0,0))};
// donde hay un cráter el piso no se dibuja, y alrededor quedan grietas
const AGU=`uniform vec4 crat[10]; varying vec3 vCr; float gGrieta=0.;
void agujeros(){ for(int i=0;i<10;i++){ if(crat[i].z<=0.) continue; vec2 q=vCr.xz-crat[i].xy; float d=length(q); if(d>crat[i].z*3.4) continue; float a=atan(q.y,q.x),s=crat[i].w*37.; float n=ru(vec2(a*2.3+s,s))*.6+ru(vec2(a*6.1+s,s*2.))*.4; float R=i>7?crat[i].z*(.80+.12*n):crat[i].z*(.74+.34*n); if(d<R) discard;
  float t=(d-R)/crat[i].z; float w=a*1.75+s+.24*ru(q*1.7+s)+.10*ru(q*8.+s)-.17; float k=abs(fract(w)-.5)*d/1.75; float w2=a*3.2+s*2.+.26*ru(q*2.6)+.12*ru(q*9.); float k2=abs(fract(w2)-.5)*d/3.2; float v=ru(vec2(floor(w)*3.1,s)); gGrieta=max(gGrieta,smoothstep(.030,.006,k)*step(t,.45+1.7*v)); gGrieta=max(gGrieta,.8*smoothstep(.022,.004,k2)*step(t,.2+.8*v)); float an=abs(d-R-crat[i].z*(.35+.25*ru(vec2(a*3.+s,1.)))); if(i<8) gGrieta=max(gGrieta,.75*smoothstep(.026,.005,an)*step(.42,ru(vec2(a*2.+s,7.)))); gGrieta=max(gGrieta,.55*smoothstep(.22,.0,t)); } }\n`;
const conAgujeros=(h,color='diffuseColor.rgb*=1.-.86*gGrieta;',ruido=true)=>{ h.uniforms.crat=crat; h.vertexShader='varying vec3 vCr;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCr=(modelMatrix*vec4(position,1.)).xyz;'); h.fragmentShader=(ruido?RUIDO:'')+AGU+h.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nagujeros();').replace('#include <alphamap_fragment>',color+'\n#include <alphamap_fragment>'); };
function matAsfalto(foto){ const M=new THREE.MeshStandardMaterial({map:foto,roughness:.95,metalness:0,envMapIntensity:.38});
  M.onBeforeCompile=h=>{ h.vertexShader='attribute float aD;attribute float aL;attribute float aS;varying float vD;varying float vL;varying float vS;\n'+h.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvD=aD;vL=aL;vS=aS;');
    h.fragmentShader='varying float vD;varying float vL;varying float vS;float gGoma;\n'+h.fragmentShader.replace('#include <map_fragment>',`
      vec3 a1=texture2D(map,vUv*1.7).rgb,a2=texture2D(map,vUv*.43+.37).rgb; float gr=dot(mix(a1,a2,.45),vec3(.333));
      vec2 q=vec2(vS,vD); float mac=rf(q*vec2(.035,.22)),fi=rf(q*vec2(.5,1.3));
      vec3 c=vec3(.088,.089,.094)*(.55+gr*3.9)*(.72+.55*mac);
      float e=vD-vL; gGoma=(exp(-pow((abs(e)-.85)/.42,2.))*.62+exp(-pow(e/2.3,2.))*.42)*(.65+.6*ru(q*vec2(.02,.9)));
      c*=1.-.62*clamp(gGoma,0.,1.);
      float pa=smoothstep(.62,.64,ru(vec2(floor(vS/31.),floor((vD+7.)/4.7))*3.7)); c*=1.-.13*pa;             // parches de asfalto nuevo
      float jl=min(abs(vD-.05),min(abs(abs(vD)-4.65),1.)); c*=1.-.5*smoothstep(.035,.0,jl)*step(.35,fi);           // juntas
      float gx=vD+.5*rf(vec2(vS*.6,4.)); float ja=abs(fract(vS/57.)*57.-28.+.8*ru(vec2(vD*1.3,floor(vS/57.)))); c*=1.-.55*smoothstep(.05,.01,ja);
      float bl=smoothstep(6.42,6.46,abs(vD))*smoothstep(6.68,6.64,abs(vD)); c=mix(c,vec3(.74,.75,.73)*(.75+.5*gr),bl*smoothstep(.22,.42,fi));
      diffuseColor.rgb=c;`).replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness-.3*clamp(gGoma,0.,1.)+.1*(ru(vUv*9.)-.5);'); conAgujeros(h); };
  return M; }
function matSuelo(foto,grava){ const M=new THREE.MeshStandardMaterial({map:foto,roughness:1,envMapIntensity:.35});
  M.onBeforeCompile=h=>{ h.uniforms.tGrava={value:grava}; h.vertexShader='attribute float aG;attribute float aF;varying float vG;varying float vF;varying vec2 vW;\n'+h.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvG=aG;vF=aF;vW=(modelMatrix*vec4(position,1.)).xz;');
    h.fragmentShader='uniform sampler2D tGrava;varying float vG;varying float vF;varying vec2 vW;\n'+h.fragmentShader.replace('#include <map_fragment>',`
      vec3 g1=texture2D(map,vW*.21).rgb,g2=texture2D(map,vW*.047+.3).rgb; vec3 c=mix(g1,g2,.5); float mac=rf(vW*.021),me=rf(vW*.16);
      c=mix(vec3(dot(c,vec3(.33))),c,.62); c*=mix(vec3(.80,.86,.52),vec3(1.25,1.10,.66),mac)*(.55+.75*me); c*=1.+.17*vF;
      vec3 gv=texture2D(tGrava,vW*.33).rgb*.6+texture2D(tGrava,vW*.09).rgb*.4; gv*=.82+.4*me;
      float mz=smoothstep(.42,.58,vG+(rf(vW*.9)-.5)*.5); c=mix(c,gv,mz);
      diffuseColor.rgb=c;`); conAgujeros(h,'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.030,.018),gGrieta);'); };
  return M; }

/* ---------- muros de cauchos: cada torre puede salir volando ---------- */
const torres=[]; const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_v=new V3(),_e=new V3(1,1,1);
function geoTorreL(){ return new THREE.LatheGeometry([[.2,.0],[.35,.05],[.35,.85],[.2,.88]].map(q=>new THREE.Vector2(...q)),7); }
function geoTorre(){ const p=[]; for(let k=0;k<3;k++){ const y=k*.3; for(const [r,h] of [[.2,.03],[.31,.0],[.355,.06],[.355,.23],[.31,.29],[.2,.27]]) p.push(new THREE.Vector2(r,y+h)); } return new THREE.LatheGeometry(p,9); }
function tumbarTorres(s,lado,F){ const salen=[]; for(const t of torres){ if(t.ida||t.lado!==lado) continue; let e=Math.abs(t.s-s); e=Math.min(e,L-e); if(e<.7+F*1.6){ t.ida=true; _m.makeScale(0,0,0); t.o.setMatrixAt(t.i,_m); t.o.instanceMatrix.needsUpdate=true; salen.push(t); } } return salen; }
function pararTorres(){ torres.forEach(t=>{ if(!t.ida) return; t.ida=false; t.o.setMatrixAt(t.i,t.m); t.o.instanceMatrix.needsUpdate=true; }); }
// reparte una multitud de copias en grupos por zona, para no dibujar lo que queda fuera de la vista
const media=A=>{ let e=1e9; const c=P[idx(-62)]; for(const q of A) e=Math.min(e,Math.hypot(q.p.x-c.x,q.p.z-c.z)); return e; };
function porZonas(esc,geo0,mat,L,pon,{echa=false,alto=3,barata=null}={}){ const Z=new Map(); L.forEach(q=>{ const k=Math.floor(q.p.x/90)+','+Math.floor(q.p.z/90); (Z.get(k)||Z.set(k,[]).get(k)).push(q); });
  for(const A of Z.values()){ const lejos_=barata&&media(A)>75,geo=lejos_?barata:geo0,g=new THREE.BufferGeometry(); g.index=geo.index; for(const n in geo.attributes) g.setAttribute(n,geo.attributes[n]); const c=new THREE.Box3().setFromPoints(A.map(q=>q.p)).getBoundingSphere(new THREE.Sphere()); c.radius+=alto; g.boundingSphere=c; const o=new THREE.InstancedMesh(g,mat,A.length); A.forEach((q,i)=>{ q.i=i; q.o=o; pon(o,q,i); }); o.castShadow=echa&&!lejos_; o.receiveShadow=true; esc.add(o); } }
const hayTorre=(i,lado)=>(lado<0?GI:GD)[i]>.6;

/* ---------- todo el escenario ---------- */
const luces=[]; const animo={value:.35}, reloj={value:0};
const HUECO=[N-155,N-21]; let conHueco=false;
// la gente que huye: dónde cae el peligro (x,z), qué tanto han corrido (0 a 1) y a qué distancia se apartan; y hacia dónde va la tribuna
const susto={value:new THREE.Vector4(0,0,99,0)},huida={value:new THREE.Vector4(0,0,0,16)},huidaD={value:new THREE.Vector3(1,0,0)};
const fachada={},tribunas=[],empuje={value:new THREE.Vector4(0,0,0,0)};
function construir(esc,F,o={}){ conHueco=!!o.hueco; const den=(j,a=HUECO[0],b=HUECO[1])=>conHueco&&m(j)>=a&&m(j)<=b; // F: fotos ya cargadas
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
    for(const tramo of [perfil.slice(0,7),perfil.slice(7)]){ const pos=[],ind=[]; let f=0; for(let j=0;j<=N;j+=3){ const i=m(j); for(const [y,o] of tramo){ const d=l*(W[i]+.12-o); pos.push(P[i].x+NR[i].x*d,altoI(i,d)+y,P[i].z+NR[i].z*d); } if(j&&!(den(j)&&den(j-3))) for(let k=0;k<6;k++){ const a=(f-1)*7+k; ind.push(a,a+7,a+1,a+1,a+7,a+8); } f++; }
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(ind); g.computeVertexNormals(); malla(esc,g,acero,{echa:true}); }
    const np=Math.floor(N/5), postes=new THREE.InstancedMesh(new THREE.BoxGeometry(.12,1.1,.12),acero,np); for(let k=0;k<np;k++){ const i=k*5,d=l*(W[i]+.24); _m.makeTranslation(P[i].x+NR[i].x*d,altoI(i,d)+.5-(den(i)?20:0),P[i].z+NR[i].z*d); postes.setMatrixAt(k,_m); } postes.frustumCulled=false; esc.add(postes);
    for(let j=0,s=0;s<L;s+=.74){ const i=idx(s); if(G[i]>.6){ const d=l*(W[i]-.42); punto(s,d,_v); _q.setFromAxisAngle(new V3(0,1,0),Math.random()*6); const mm=new THREE.Matrix4().compose(_v,_q,_e); torres.push({s,lado:l,m:mm,ida:false,p:_v.clone(),col:Math.floor(s/4.4)%3}); } }
    // malla de protección alta en la recta principal
    const cerca=F.cerca||(F.cerca=new THREE.MeshStandardMaterial({color:0x9aa0a6,metalness:.5,roughness:.5,transparent:true,depthWrite:false,side:THREE.DoubleSide,map:lz(64,64,(g)=>{ g.clearRect(0,0,64,64); g.strokeStyle='rgba(215,220,225,.75)'; g.lineWidth=3; g.beginPath(); g.moveTo(0,32); g.lineTo(32,0); g.lineTo(64,32); g.lineTo(32,64); g.closePath(); g.stroke(); })}));
    const pos=[],uv=[],ind=[]; let f=0; for(let j=-330;j<=170;j+=4){ const i=m(j); for(const [y,o] of [[1.05,.3],[3.4,.3],[4.1,-.25]]){ const d=l*(W[i]+o); pos.push(P[i].x+NR[i].x*d,altoI(i,d)+y,P[i].z+NR[i].z*d); uv.push(j*DS/.55,y/.55); } if(f&&!(den(j,HUECO[0]+1)&&den(j-4,HUECO[0]+1))) for(let k=0;k<2;k++){ const a=(f-1)*3+k; ind.push(a,a+3,a+1,a+1,a+3,a+4); } f++; }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(ind); g.computeVertexNormals(); malla(esc,g,cerca,{sombra:false});
    const pc=new THREE.InstancedMesh(new THREE.CylinderGeometry(.045,.05,3.6,6),acero,64); let n=0; for(let j=-330;j<=170;j+=8){ const i=m(j),d=l*(W[i]+.32); _m.makeTranslation(P[i].x+NR[i].x*d,altoI(i,d)+1.8,P[i].z+NR[i].z*d); if(!den(j)&&n<64) pc.setMatrixAt(n++,_m); } pc.count=n; pc.frustumCulled=false; esc.add(pc);
  }
  porZonas(esc,geoTorre(),new THREE.MeshStandardMaterial({roughness:.82}),torres,(o,t,i)=>{ o.setMatrixAt(i,t.m); o.setColorAt(i,new THREE.Color([0x17181a,0xa3231a,0xc9c8c0][t.col])); },{echa:true,barata:geoTorreL()});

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
  const blanco=new THREE.MeshStandardMaterial({color:0xd9dad5,roughness:.7,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}); blanco.onBeforeCompile=h=>conAgujeros(h);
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
  // techos vistos desde arriba: láminas de metal con manchas, y la azotea de los boxes
  const lamina=new THREE.MeshStandardMaterial({roughness:.5,metalness:.35,map:lz(2048,512,(g,w,h)=>{ g.fillStyle='#a9b2b6'; g.fillRect(0,0,w,h); for(let k=0;k<16;k++){ g.fillStyle=`rgba(${k%2?'255,255,255':'40,55,62'},${.02+Math.random()*.07})`; g.fillRect(k*128,0,128,h); } for(let x=0;x<w;x+=16){ g.fillStyle='rgba(30,40,46,.34)'; g.fillRect(x,0,4,h); g.fillStyle='rgba(255,255,255,.30)'; g.fillRect(x+6,0,4,h); } for(const y of [130,262,394]){ g.fillStyle='rgba(20,28,32,.35)'; g.fillRect(0,y,w,3); } for(let k=0;k<70;k++){ const x=Math.random()*w,y=Math.random()*h,q=g.createLinearGradient(0,y,0,y+60+Math.random()*160); q.addColorStop(0,`rgba(${Math.random()<.4?'120,78,44':'58,62,60'},${.10+Math.random()*.20})`); q.addColorStop(1,'rgba(90,80,70,0)'); g.fillStyle=q; g.fillRect(x,y,4+Math.random()*26,240); } for(let k=0;k<8;k++){ g.fillStyle='rgba(206,226,230,.85)'; g.fillRect(100+k*256,60,48,390); g.fillStyle='rgba(60,80,88,.5)'; for(let y=60;y<450;y+=65) g.fillRect(100+k*256,y,48,3); } })});
  const azotea=new THREE.MeshStandardMaterial({roughness:.95,map:lz(1024,256,(g,w,h)=>{ g.fillStyle='#70726f'; g.fillRect(0,0,w,h); for(let k=0;k<9000;k++){ const v=70+Math.random()*90|0; g.fillStyle=`rgba(${v},${v},${v-6},.35)`; g.fillRect(Math.random()*w,Math.random()*h,2,2); } for(let k=0;k<16;k++){ g.fillStyle=`rgba(${Math.random()<.5?'30,32,34':'170,170,165'},.10)`; g.beginPath(); g.ellipse(Math.random()*w,Math.random()*h,30+Math.random()*90,14+Math.random()*40,0,0,7); g.fill(); } g.fillStyle='rgba(28,30,32,.45)'; for(let x=0;x<w;x+=128) g.fillRect(x,0,3,h); g.fillRect(0,126,w,3); g.fillStyle='#c9cbc8'; g.fillRect(0,0,w,9); g.fillRect(0,h-9,w,9); })});
  function tribuna(s,l,largo,filas=9){ const i=idx(s),W=(l<0?WI:WD)[i],g=new THREE.Group(),o=new THREE.Object3D(); o.position.copy(P[i]); o.position.x+=NR[i].x*l*(W+3.4); o.position.z+=NR[i].z*l*(W+3.4); o.position.y=altoI(i,l*W); o.rotation.y=Math.atan2(-TG[i].z,TG[i].x)+(l<0?Math.PI:0); o.updateMatrixWorld();
    for(let f=0;f<filas;f++){ const h=1.6+f*.52,b=new THREE.Mesh(new THREE.BoxGeometry(largo,h+3,.9),cemento); b.position.set(0,h/2-1.5,f*.9); b.receiveShadow=true; b.castShadow=f===filas-1; o.add(b); for(let x=-largo/2+.5;x<largo/2-.3;x+=.74) if(Math.random()<.95) gente.push({p:new V3(x+(Math.random()-.5)*.2,h,f*.9+.05).applyMatrix4(o.matrixWorld),r:o.rotation.y+Math.PI+(Math.random()-.5)*.7}); }
    const t=new THREE.Mesh(new THREE.BoxGeometry(largo+2,.14,filas*.9+3),[techo,techo,lamina,techo,techo,techo]); t.position.set(0,filas*.52+5.1,filas*.45); t.rotation.x=.09; t.castShadow=true; t.receiveShadow=true; o.add(t);
    for(let x=-largo/2;x<=largo/2+.1;x+=largo/5){ const c=new THREE.Mesh(new THREE.CylinderGeometry(.11,.13,filas*.52+6.6,8),metal); c.position.set(x,(filas*.52+6.6)/2-1.5,filas*.9+.2); c.castShadow=true; o.add(c); const v=new THREE.Mesh(new THREE.BoxGeometry(.12,.3,filas*.9+2.6),metal); v.position.set(x,filas*.52+4.85,filas*.45); v.rotation.x=.09; o.add(v); }
    esc.add(o); tribunas.push({o,s,l,largo}); }
  for(const s of [-190,-140,-90,-40,20]) tribuna(s,-1,46); 
  let kk=0; for(let i=300;i<N-400;i+=10) if(GI[i]>.95&&kk<2&&Math.abs(K[i])>.009){ tribuna(i*DS,-1,30,7); kk++; i+=700; }
  // cada persona es una foto recortada que siempre mira a la cámara; aplaude y, cuando se emociona, salta con los brazos arriba
  { const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute([-.575,0,0,.575,0,0,.575,2.3,0,-.575,2.3,0],3)); g.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3)); g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2)); g.setIndex([0,1,2,0,2,3]);
    const t=F.gente; t.generateMipmaps=true; t.anisotropy=8; const M=new THREE.MeshBasicMaterial({map:t,alphaTest:.42,side:THREE.DoubleSide}); M.onBeforeCompile=h=>{ h.uniforms.uT=reloj; h.uniforms.uA=animo; h.uniforms.uO=empuje; h.uniforms.uF=huida; h.uniforms.uG=huidaD; h.uniforms.uS=susto; h.vertexShader='uniform vec4 uS;uniform vec4 uF;uniform vec3 uG;uniform float uT;uniform float uA;uniform vec4 uO;varying vec3 vK;\n'+h.vertexShader.replace('#include <uv_vertex>','').replace('#include <color_vertex>','').replace('#include <project_vertex>',`
      vec3 dt_=instanceColor; float id=floor(dt_.x*15.99),fa=dt_.y,es=length(instanceMatrix[1].xyz); vec4 b=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.); vec3 cd=-(viewMatrix[3].xyz*mat3(viewMatrix))-b.xyz; vec2 r=normalize(vec2(cd.z,-cd.x)); float gan=step(fa,uA*1.05-.12); float ci=uT*(1.5+1.3*fract(fa*7.7))+fa*60.; float arr=gan*step(.34,fract(ci)); float mov=0.; if(uF.z>0.){ vec2 qf=b.xz-uF.xy; float du=dot(qf,uG.xy),ad=abs(du); if(ad<uF.w){ float hf=clamp(uF.z*1.7-fract(fa*31.7)*.45-ad/uF.w*.25,0.,1.); float sg=ad<.6?(fract(fa*5.3)>.5?1.:-1.):sign(du); b.xz+=uG.xy*sg*(uF.w*(.66+.12*fract(fa*17.))+ad*.36-ad)*hf*hf*(3.-2.*hf); mov=step(.004,hf)*step(hf,.996)*uG.z; } else if(ad<uF.w*1.6) mov=.0; b.y+=mov*abs(sin(uT*15.+fa*60.))*.20; arr=max(arr,mov); } float po_=0.,ag=0.; if(uS.w>0.){ vec2 qs=b.xz-uS.xy; float ts=uS.z-length(qs)/170.-.22*fract(fa*23.3),du_=(3.2+3.6*fract(fa*9.1))*min(1.,.5+uS.w*.5); if(ts>0.&&ts<du_&&fract(fa*77.1)<uS.w*1.25){ arr=0.; po_=ts<.9+1.3*fract(fa*41.)?2.:3.; vec2 le=normalize(qs); ag=exp(-ts*2.6)*step(po_,2.5)+.10*step(po_,2.5); b.xz+=le*.30*(1.-exp(-ts*7.))*(1.-smoothstep(du_-.7,du_,ts)); b.x+=.022*exp(-ts*1.6)*sin(uT*47.+fa*90.); if(fract(fa*61.3)<.15*uS.w){ float k_=smoothstep(.15,1.3,ts)*(1.-smoothstep(du_-1.2,du_,ts)); float sg=dot(qs,uG.xy)<0.?-1.:1.; b.xz+=uG.xy*sg*k_*2.6; po_=2.; b.y+=.10*abs(sin(uT*13.+fa*40.))*step(.01,k_)*step(k_,.99); } } }
      float sal=arr*abs(sin(fract(ci)*6.283*1.5))*.17; float bal=.035*sin(uT*(1.6+fa)+fa*50.); float es2=fract(fa*13.7)>.5?-1.:1.;
      vec3 p=vec3(position.x,position.y,0.)*es; float ap=(1.-arr)*.012*sin(uT*17.+fa*90.); p.x*=1.+ap; float hx=p.x+bal*position.y*.5; b.xz+=r*hx; p.y*=1.-.17*ag; p.x*=1.+.05*ag; b.y+=p.y+sal; { vec2 od=b.xz-uO.xy; float dd=length(od),pa=uO.z-dd; float kk=uO.w*(pa>0.?exp(-pa/11.):exp(-pa*pa*.35))*clamp(1.5-dd/34.,0.,1.); b.xz+=od/max(dd,.1)*kk*position.y*.42; b.y-=kk*position.y*.16; b.x+=kk*.05*sin(uT*60.+fa*50.); } po_=max(po_,arr); vec2 u=uv; if(es2<0.) u.x=1.-u.x; vUv=vec2((mod(id,8.)+u.x)/8.,1.-(floor(id/8.)+2.*po_+1.-u.y)/8.); vK=vec3(dt_.z*(.72+.34*uv.y)); vec4 mvPosition=viewMatrix*b; gl_Position=projectionMatrix*mvPosition;`);
      h.fragmentShader='varying vec3 vK;\n'+h.fragmentShader.replace('#include <map_fragment>','vec4 tx=texture2D(map,vUv); diffuseColor*=tx; diffuseColor.rgb*=vK;').replace('#include <color_fragment>',''); };
    let ua=-1; porZonas(esc,g,M,gente,(o,q,i)=>{ const e=.93+Math.random()*.12; _q.identity(); o.setMatrixAt(i,_m.compose(q.p,_q,_v.set(e,e,e))); let id; do id=Math.random()*16|0; while(id===ua); ua=id; o.setColorAt(i,new THREE.Color((id+.5)/16,Math.random(),.50+Math.random()*.16)); }); }
  // edificio de los boxes
  { const i=idx(-75),W=WD[i],o=new THREE.Group(); o.position.copy(P[i]); o.position.x+=NR[i].x*(W+11.5); o.position.z+=NR[i].z*(W+11.5); o.rotation.y=Math.atan2(-TG[i].z,TG[i].x); const LB=170;
    const fach=lz(1024,512,(g,w,h)=>{ const q=g.createLinearGradient(0,0,0,h); q.addColorStop(0,'#cfd3d6'); q.addColorStop(1,'#b7bcc0'); g.fillStyle=q; g.fillRect(0,0,w,h); for(let k=0;k<4;k++){ const x=k*256; const v=g.createLinearGradient(0,40,0,190); v.addColorStop(0,'#7fa6c4'); v.addColorStop(.5,'#2c4152'); v.addColorStop(1,'#16222c'); g.fillStyle=v; g.fillRect(x+10,40,236,150); g.fillStyle='#e7e9ea'; for(let n=1;n<4;n++) g.fillRect(x+10+n*59,40,4,150); g.fillStyle='#17191c'; g.fillRect(x+22,270,212,242); g.fillStyle='#2a2e33'; for(let n=0;n<5;n++) g.fillRect(x+22,272+n*10,212,7); const lu=g.createLinearGradient(0,330,0,512); lu.addColorStop(0,'rgba(255,240,210,.5)'); lu.addColorStop(1,'rgba(255,240,210,.06)'); g.fillStyle=lu; g.fillRect(x+34,330,188,182); g.fillStyle=['#b3261c','#1d4f9e','#d9a514','#27784a'][k]; g.fillRect(x+22,222,212,38); } }); fach.repeat.set(LB/42,1);
    const alMat=techo.clone(); const lado=new THREE.MeshStandardMaterial({color:0xc4c8cb,roughness:.7}),fr=new THREE.MeshStandardMaterial({map:fach,roughness:.4,envMapIntensity:1}); const b=new THREE.Mesh(new THREE.BoxGeometry(LB,8,10),[lado,lado,azotea,lado,fr,fr]); azotea.map.repeat.set(4,1); { const ca=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({color:0xb4b8b8,roughness:.6,metalness:.4}),40),ve=new THREE.InstancedMesh(new THREE.CylinderGeometry(.5,.5,.12,18),new THREE.MeshStandardMaterial({color:0x24282b,roughness:.7}),20); ca.castShadow=true; const M=new THREE.Matrix4(); for(let k=0;k<20;k++){ const x=-LB/2+5+k*8.4+Math.random()*2,z=-1.2+Math.random()*3.4,t=1.5+Math.random()*.9; ca.setMatrixAt(k*2,M.makeScale(t*1.3,1.1,t).setPosition(x,8.5,z)); ve.setMatrixAt(k,M.makeScale(t*.75,1,t*.75).setPosition(x,9.08,z)); ca.setMatrixAt(k*2+1,M.makeScale(4.6,.32,.5).setPosition(x+3.4,8.2,z+.2)); } o.add(ca,ve); fachada.ca=ca; fachada.ve=ve; } b.position.y=4; b.castShadow=true; o.add(b); const al=new THREE.Mesh(new THREE.BoxGeometry(LB+2,.22,4),alMat); al.position.set(0,8.2,-5.2); al.castShadow=true; o.add(al);
    esc.add(o); fachada.o=o; fachada.LB=LB; fachada.mat=fr; fachada.azotea=azotea; fachada.alero=alMat; }
  // árboles
  for(const [k,asp,h0,h1,n] of [['tree1',326/512,8,13,210],['tree2',197/512,10,17,230],['tree3',550/512,7,11,150]]){ const w=asp/2,g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute([-w,0,0,w,0,0,w,1,0,-w,1,0,0,0,-w,0,0,w,0,1,w,0,1,-w],3)); g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1,0,0,1,0,1,1,0,1],2)); g.setIndex([0,1,2,0,2,3,4,5,6,4,6,7]);
    const im=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({map:F[k],alphaTest:.45,side:THREE.DoubleSide,color:0xb9b9b0}),n); im.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:F[k],alphaTest:.5}); im.castShadow=true; im.frustumCulled=false; let c=0;
    for(let t=0;t<n*20&&c<n;t++){ const cerca=Math.random()<.65; let x,z; if(cerca){ const i=Math.random()*N|0,l=Math.random()<.5?-1:1,d=l*((l<0?WI:WD)[i]+9+Math.random()**2*70); x=P[i].x+NR[i].x*d; z=P[i].z+NR[i].z*d; } else { x=(Math.random()-.5)*1500; z=(Math.random()-.5)*1300+165; }
      let near=1e9,ni=0; for(let i=0;i<N;i+=8){ const e=(P[i].x-x)**2+(P[i].z-z)**2; if(e<near){near=e;ni=i} } near=Math.sqrt(near); if(near<28.5) continue; const sd=((ni*DS+L/2)%L)-L/2; if(sd>-250&&sd<80&&near<60) continue;
      const h=h0+Math.random()*(h1-h0); _q.setFromAxisAngle(new V3(0,1,0),Math.random()*3.14); _m.compose(new V3(x,alturaCampo(x,z)-.35,z),_q,_v.set(h,h,h)); im.setMatrixAt(c,_m); im.setColorAt(c,new THREE.Color().setScalar(.8+Math.random()*.35)); c++; } im.count=c; esc.add(im); }
}
const _pp=[]; function alturaCampo(x,z){ if(!_pp.length) for(let i=0;i<N;i+=10) _pp.push([P[i].x,P[i].y,P[i].z,Math.max(WI[i],WD[i])]); let sw=0,sy=0,md=1e9,mw=12; for(const q of _pp){ const e=(q[0]-x)**2+(q[2]-z)**2; if(e<md){ md=e; mw=q[3]; } const w=1/(e*e+1); sw+=w; sy+=w*q[1]; } md=Math.sqrt(md); const lejos=suave(mw+12,190,md); const col=9*Math.sin(x*.011+1)*Math.cos(z*.013)+5*Math.sin(x*.027+z*.019); return sy/sw-2.6*suave(mw+2,mw+10,md)-3*suave(mw+14,mw+1,md)+lejos*(col+4)+(md>500?(md-500)*-.02:0); }
return {susto,huida,huidaD,fachada,tribunas,empuje,crat,conAgujeros,RUIDO,NG_:HUECO,construir,ubicar,punto,alto,idx,suave,lim,luces,animo,reloj,tumbarTorres,pararTorres,hayTorre,HW,N,get L(){return L},get DS(){return DS},get P(){return P},get TG(){return TG},get NR(){return NR},get K(){return K},get RL(){return RL},get WI(){return WI},get WD(){return WD},get GI(){return GI},get GD(){return GD},get PER(){return PER},lz,torres};
})();
