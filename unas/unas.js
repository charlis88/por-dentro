// Uñas en 3D: forma, materiales y diseños. Unidades: 1 = mitad del ancho de la uña.
import * as T from './lib/three.module.min.js';
export const LECHO = 2.5; // largo de la uña natural
export const FORMAS = [['almendra','Almendra'],['coffin','Coffin'],['cuadrada','Cuadrada'],['ovalada','Ovalada'],['stiletto','Stiletto']];
export const LARGOS = [[0,'Natural'],[.6,'Corta'],[1.3,'Media'],[2.2,'Larga'],[3.2,'Extra larga']];
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};

// media anchura de la uña a la altura y (0 = cutícula, L = punta)
export function ancho(forma,y,L){
  const c=.95, e=L-LECHO; let w=1;
  if(y<c){const t=(c-y)/c; w=Math.pow(Math.max(0,1-Math.pow(t,2.35)),1/2.1)}
  const punta=(ini,p,q,fin=0)=>{const t=cl((y-ini)/(L-ini));return fin+(1-fin)*Math.pow(Math.max(0,1-Math.pow(t,p)),q)};
  const esquina=(r,m)=>{const d=L-y;if(d>=r)return m;const t=(r-d)/r;return m-r*(1-Math.sqrt(Math.max(0,1-t*t)))};
  if(forma==='cuadrada')w=Math.min(w,esquina(.16,1-.05*ss(LECHO*.6,L,y)));
  else if(forma==='coffin')w=Math.min(w,esquina(.1,1-(.2+.27*cl(e/2.2))*ss(LECHO*.45,L+.7,y)*1.12));
  else if(forma==='ovalada')w=Math.min(w,punta(L-1.15,2,.5));
  else if(forma==='almendra')w=Math.min(w,punta(Math.max(L-1.35-Math.min(1.2,e*.6),Math.min(L-1.1,LECHO*.8)),1.9,.68));
  else w=Math.min(w,punta(L-1.45-Math.min(1.7,e*.8),1.45,1.02,.035));
  return w;
}
const R=1.28;
function geometria(forma,L){
  const n=56,m=26,P=[],U=[],I=[],h=(y,w,u)=>{
    const x=u*w,a=Math.sqrt(R*R-x*x)-R; // curva de lado a lado
    const l=-.055*Math.pow(Math.max(0,y-LECHO*.55),1.75)*.55-.10*Math.pow(cl(1-y/1.1),2)-.30*Math.pow((y-L*.46)/(L*.5),2); // curva a lo largo
    const b=cl((Math.abs(u)-.86)/.14),f=cl((y-(L-.13))/.13),k=cl((.16-y)/.16);
    return a+l-.055*(1-Math.sqrt(Math.max(0,1-b*b)))-.06*(1-Math.sqrt(Math.max(0,1-f*f)))-.035*k*k};
  for(let i=0;i<=n;i++){const y=L*(1-Math.cos(Math.PI*i/n))/2,w=Math.max(.012,ancho(forma,y,L));
    for(let j=0;j<=m;j++){const s=j/m*2-1,u=Math.sin(s*Math.PI/2)*.55+s*.45;P.push(u*w,y-LECHO/2,h(y,w,u)+.2);U.push((u*w+1)/2,y/L)}}
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;I.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  // canto (grosor) alrededor de la uña
  const borde=[];for(let i=0;i<=n;i++)borde.push(i*(m+1)+m);for(let j=m-1;j>=0;j--)borde.push(n*(m+1)+j);for(let i=n-1;i>=0;i--)borde.push(i*(m+1));
  const Q=[],V=[],J=[];borde.forEach((k,i)=>{const x=P[k*3],y=P[k*3+1],z=P[k*3+2],t=.03+.085*ss(-LECHO/2,LECHO*.4,y);Q.push(x,y,z,x*.97,y-(y>0?.02:0),z-t);V.push(U[k*2],U[k*2+1],U[k*2],U[k*2+1]);if(i){const a=i*2;J.push(a-2,a-1,a,a,a-1,a+1)}});
  const c=new T.BufferGeometry();c.setAttribute('position',new T.Float32BufferAttribute(Q,3));c.setAttribute('uv',new T.Float32BufferAttribute(V,2));c.setIndex(J);c.computeVertexNormals();
  // sombra suave sobre la piel
  const S=[],C=[],K=[],N=72,cont=[];for(let i=0;i<=N;i++){const y=(LECHO+.05)*(1-Math.cos(Math.PI*i/N))/2;cont.push([ancho(forma,Math.min(y,L),L),y])}
  const todo=[...cont.map(p=>[p[0],p[1]]),...cont.slice().reverse().map(p=>[-p[0],p[1]])];
  const an=[[.86,.0],[.97,.42],[1.05,.2],[1.2,0]];
  todo.forEach(([x,y],i)=>{const dy=y-LECHO*.5,fin=1-ss(LECHO*.55,LECHO*.92,y);an.forEach(([k,a])=>{const g=k>1?(k-1)*1:0;const r=Math.hypot(x,dy*.8)||1;S.push(x*Math.min(k,1)+x/r*g,dy*Math.min(k,1)+dy*.8/r*g-g*.25,-.35);C.push(.16,.03,.02,a*fin)});
    if(i)for(let q=0;q<3;q++){const a=(i-1)*4+q,b=i*4+q;K.push(a,b,a+1,b,b+1,a+1)}});
  const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(S,3));o.setAttribute('color',new T.Float32BufferAttribute(C,4));o.setIndex(K);
  return{g,c,o};
}

// ---------- pintura de los diseños (lienzo: punta arriba)
const PX=150;
function azar(s){return()=>((s=Math.imul(s^s>>>15,2246822519)+0x6D2B79F5|0,(s^s>>>13)>>>0)/4294967296)}
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
export const mezcla=(a,b,t)=>{a=hex(a);b=hex(b);return'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const alfa=(c,a)=>`rgba(${hex(c)},${a})`;
const PIEL='#efc0b0',LECHE='#f7ded6';
function base(p,c){p.x.fillStyle=c;p.x.fillRect(0,0,p.w,p.h)}
function vert(p,pares){const g=p.x.createLinearGradient(0,0,0,p.h);pares.forEach(([t,c])=>g.addColorStop(cl(t),c));p.x.fillStyle=g;p.x.fillRect(0,0,p.w,p.h)}
function sonrisa(p,c,alto,filo){ // punta francesa, sigue la forma de la uña
  const{x,w,h}=p,y=alto*PX/2;x.beginPath();x.moveTo(-5,-5);x.lineTo(w+5,-5);x.lineTo(w+5,y-PX*.42);x.bezierCurveTo(w*.86,y+PX*.16,w*.14,y+PX*.16,-5,y-PX*.42);x.closePath();x.fillStyle=c;x.fill();if(filo){x.lineWidth=filo.g;x.strokeStyle=filo.c;x.stroke()}}
function velo(p,r,n=5){for(let i=0;i<n;i++){const a=p.x.createRadialGradient(r()*p.w,r()*p.h,2,p.w*.5,r()*p.h,p.w);a.addColorStop(0,'rgba(255,255,255,.10)');a.addColorStop(1,'rgba(255,255,255,0)');p.x.fillStyle=a;p.x.fillRect(0,0,p.w,p.h)}}
function flor(p,X,Y,t,c,centro,r){const{x}=p,g0=r()*6;for(let i=0;i<5;i++){const a=g0+i*Math.PI*2/5;x.save();x.translate(X,Y);x.rotate(a);const g=x.createLinearGradient(0,0,t,0);g.addColorStop(0,mezcla(c,'#c98a9a',.35));g.addColorStop(.5,c);g.addColorStop(1,'#ffffff');x.shadowColor='rgba(90,30,40,.35)';x.shadowBlur=5;x.shadowOffsetY=2;x.fillStyle=g;x.beginPath();x.moveTo(0,0);x.bezierCurveTo(t*.25,-t*.55,t*.95,-t*.52,t,-t*.08);x.quadraticCurveTo(t*.9,0,t,t*.08);x.bezierCurveTo(t*.95,t*.52,t*.25,t*.55,0,0);x.fill();x.restore()}
  for(let i=0;i<12;i++){const a=r()*7,d=r()*t*.2;x.fillStyle=i%3?centro:mezcla(centro,'#ffffff',.5);x.beginPath();x.arc(X+Math.cos(a)*d,Y+Math.sin(a)*d,t*.055,0,7);x.fill()}
  if(p.m){p.m.fillStyle='rgb(0,70,255)';p.m.beginPath();p.m.arc(X,Y,t*.24,0,7);p.m.fill()}}
function hoja(p,X,Y,t,a,c){const{x}=p;x.save();x.translate(X,Y);x.rotate(a);x.fillStyle=c;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(t*.5,-t*.32,t,0);x.quadraticCurveTo(t*.5,t*.32,0,0);x.fill();x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=1.5;x.beginPath();x.moveTo(t*.1,0);x.lineTo(t*.85,0);x.stroke();x.restore()}
function vena(p,r,oro){const pts=[];let X=(oro?.3+r()*.4:r())*p.w,Y=-10,a=1.2+r()*.7;if(oro?X>p.w/2:r()<.5)a=Math.PI-a;while(Y<p.h+20&&X>-60&&X<p.w+60){pts.push([X,Y]);a+=(r()-.5)*1.3;a=cl(a,.45,2.7);if(X<p.w*.18)a=Math.min(a,1.2);if(X>p.w*.82)a=Math.max(a,1.94);const d=16+r()*26;X+=Math.cos(a)*d;Y+=Math.sin(a)*d}
  const traza=(c,g,al)=>{const md=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];for(let i=1;i<pts.length-1;i++){c.lineWidth=g*(.35+Math.abs(Math.sin(i*1.7))*.9);c.globalAlpha=al;c.beginPath();c.moveTo(...md(pts[i-1],pts[i]));c.quadraticCurveTo(...pts[i],...md(pts[i],pts[i+1]));c.stroke()}c.globalAlpha=1};
  p.x.lineCap='round';if(oro){p.x.strokeStyle='#d9a441';traza(p.x,5.5,1);p.m.lineCap='round';p.m.strokeStyle='rgb(0,55,255)';traza(p.m,6.5,1)}else{p.x.filter='blur(5px)';p.x.strokeStyle='#7d7f88';traza(p.x,24,.20);p.x.filter='blur(1px)';p.x.strokeStyle='#5f626c';traza(p.x,3.4,.5);p.x.filter='none'}}

export const ROJO='#b8112f';
export const DISENOS=[
 {id:'crema',n:'Esmalte clásico',c:ROJO,tono:1,pinta(p){base(p,p.c)}},
 {id:'francesa',n:'Francesa',c:'#fffdf8',tono:1,pinta(p){base(p,PIEL);vert(p,[[0,'#f5cfc3'],[1,'#e9b3a4']]);sonrisa(p,p.c,p.e+.62)}},
 {id:'babyboomer',n:'Baby boomer',c:'#ffffff',tono:1,pinta(p){const t=(p.e+1.7)/p.L;vert(p,[[0,p.c],[t*.42,mezcla(p.c,LECHE,.18)],[t,mezcla(LECHE,PIEL,.6)],[1,'#e8b0a2']])}},
 {id:'glaseada',n:'Glaseada perla',c:'#f6d9d6',tono:1,mat:{iridescence:1,iridescenceIOR:1.75,iridescenceThicknessRange:[260,420],roughness:.16,metalness:.28},pinta(p){base(p,p.c)}},
 {id:'cromo',n:'Cromo espejo',c:'#eef0f4',tono:1,cromo:1,mat:{metalness:1,roughness:.045,clearcoat:.4},pinta(p){base(p,p.c)}},
 {id:'gato',n:'Ojo de gato',c:'#5a1038',tono:1,gato:1,mat:{metalness:.35,roughness:.3},pinta(p){base(p,mezcla(p.c,'#000000',.45));const r=azar(5);for(let i=0;i<9000;i++){p.x.fillStyle=alfa(mezcla(p.c,'#ffffff',r()*.6),r()*.45);p.x.fillRect(r()*p.w,r()*p.h,2,2)}}},
 {id:'brillo',n:'Escarcha dorada',c:'#e2b25a',tono:1,escarcha:1,mat:{},pinta(p){vert(p,[[0,'#f2cdbf'],[1,'#e8b3a3']]);const r=azar(11);p.m.fillStyle='rgb(0,60,0)';p.m.fillRect(0,0,p.w,p.h);
   const lim=(p.e+1.9)/p.L;for(let i=0;i<p.h*36;i++){const y=Math.pow(r(),1.0)*p.h,d=1-ss(.18*lim,lim,y/p.h);if(r()>d*1.02+.004)continue;const X=r()*p.w,g=2+r()*r()*8,k=r();const c=k<.75?mezcla(p.c,'#ffffff',r()*.35):mezcla(p.c,'#5a3208',r()*.35);p.x.fillStyle=c;p.m.fillStyle='rgb(0,70,255)';for(const q of[p.x,p.m]){q.beginPath();for(let j=0;j<6;j++)q.lineTo(X+Math.cos(j*1.047+k*6)*g,y+Math.sin(j*1.047+k*6)*g);q.fill()}}}},
 {id:'marmol',n:'Mármol y oro',c:'#f7f5f2',tono:0,mat:{},pinta(p){base(p,p.c);const r=azar(21+p.d*7);for(let i=0;i<3;i++)vena(p,r,0);vena(p,r,1);if(p.d%2)vena(p,r,1)}},
 {id:'flores',n:'Flores',c:'#fff4f3',tono:1,mat:{},pinta(p){vert(p,[[0,'#f9dcd4'],[1,'#eebcae']]);const r=azar(3+p.d*13),n=2+Math.round(p.L*.5);for(let i=0;i<n;i++){const X=p.w*(.27+.46*((i+p.d)%2)+(r()-.5)*.12),Y=p.h*(i+.55)/n,t=PX*(.23+r()*.07);hoja(p,X,Y,t*1.75,r()*6,'#5f8a5b');hoja(p,X,Y,t*1.7,r()*6,'#7da377');flor(p,X,Y,t,p.c,'#d99a1e',r)}}},
 {id:'mate',n:'Negro mate y oro',c:'#17151a',tono:1,fijo:'mate',mat:{},pinta(p){base(p,p.c);const y=p.h-PX*.42;for(const q of[p.x,p.m]){q.strokeStyle=q===p.m?'rgb(0,60,255)':'#dfad4c';q.lineWidth=9;q.beginPath();q.arc(p.w/2,p.h+PX*.30,PX*.86,-Math.PI*.86,-Math.PI*.14);q.stroke()}}},
 {id:'leopardo',n:'Leopardo',c:'#dba878',tono:1,pinta(p){base(p,p.c);velo(p,azar(4));const r=azar(8+p.d),q=[];for(let i=0;i<900&&q.length<p.L*14;i++){const X=r()*p.w,Y=r()*p.h,t=PX*(.10+r()*.07);if(q.some(o=>Math.hypot(o[0]-X,o[1]-Y)<(o[2]+t)*1.18))continue;q.push([X,Y,t]);const x=p.x;x.fillStyle=mezcla(p.c,'#6b3414',.55);x.beginPath();x.ellipse(X,Y,t*.75,t*.6,r()*3,0,7);x.fill();x.strokeStyle='#1d100b';x.lineCap='round';let a=r()*6;for(let j=0;j<3;j++){const l=.9+r()*.8;x.lineWidth=t*(.34+r()*.22);x.beginPath();x.ellipse(X,Y,t*.9,t*.75,0,a,a+l);x.stroke();a+=l+.55+r()*.3}}}},
 {id:'aura',n:'Aura',c:'#ff5d8f',tono:1,pinta(p){base(p,'#fbe3dd');const X=p.w/2,Y=p.h*.52,g=p.x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,p.c);g.addColorStop(.38,alfa(p.c,.82));g.addColorStop(1,alfa(p.c,0));p.x.save();p.x.translate(X,Y);p.x.scale(p.w*.52,p.h*.40);p.x.fillStyle=g;p.x.fillRect(-3,-3,6,6);p.x.restore()}},
];
export const COLORES=['#b8112f','#e0263c','#ff5d8f','#f3a6b5','#f1c9bb','#c98d78','#fffdf8','#8e1b4f','#5a1038','#4a2c82','#1f3f9e','#1c6e7a','#2f6b46','#e2b25a','#8a8d96','#17151a'];

// contorno de la uña para recortar el diseño propio
export function contorno(forma,L,k){const a=[],b=[];for(let i=0;i<=60;i++){const y=L*(1-Math.cos(Math.PI*i/60))/2,w=ancho(forma,y,L);a.push([(1+w)*k,(L-y)*k]);b.unshift([(1-w)*k,(L-y)*k])}return a.concat(b)}

export class Taller{
  constructor(){
    const r=this.r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
    r.setPixelRatio(1);r.setClearColor(0,0);r.toneMapping=T.NeutralToneMapping;r.toneMappingExposure=1;
    this.s=new T.Scene();this.cam=new T.OrthographicCamera(0,1,0,-1,-4000,4000);this.cam.position.z=0;
    this.luz=new T.DirectionalLight(0xffffff,1.1);this.luz.position.set(-.5,.9,1.3);this.amb=new T.HemisphereLight(0xffffff,0xd8b8ac,.55);this.s.add(this.luz,this.amb);
    this.s.environment=this.estudio(0);this.s.environmentIntensity=.8;this.envCromo=this.estudio(1);
    this.forma='almendra';this.largo=1.3;this.acabado='brillo';this.mat=new Map();this.geo=null;this.propios=new Map();
    this.sombra=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false});
    this.nor=this.chispas();
  }
  get L(){return LECHO+this.largo}
  estudio(cromo){ // reflejos de un salón: aro de luz, ventana y lámpara
    const s=new T.Scene(),cj=(c,i,ax,ay,a,b,rot=0)=>{const m=new T.Mesh(new T.PlaneGeometry(a,b),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide})),x=ax*Math.PI/180,y=ay*Math.PI/180;m.position.set(Math.sin(x)*Math.cos(y)*8,Math.sin(y)*8,Math.cos(x)*Math.cos(y)*8);m.lookAt(0,0,0);if(rot)m.rotateZ(rot);s.add(m)};
    s.add(new T.Mesh(new T.SphereGeometry(20,48,24),new T.ShaderMaterial({side:T.BackSide,uniforms:{k:{value:cromo?1:0}},vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;uniform float k;void main(){vec3 n=normalize(d);float t=n.y*.5+.5;vec3 a=mix(vec3(.40,.36,.35),vec3(.78,.77,.78),smoothstep(.2,.85,t));
      float e=n.y+.28*n.x;vec3 c=mix(vec3(.34,.33,.36),vec3(1.05,1.05,1.1),smoothstep(-.10,.22,e));c=mix(c,vec3(.10,.10,.12),smoothstep(.03,-.05,e)*smoothstep(-.42,-.12,e));c+=vec3(.55)*smoothstep(-.35,-.75,e);c*=mix(1.,.35,smoothstep(.62,.95,n.x));gl_FragColor=vec4(mix(a,c,k),1.);}`})));
    cj('#fffaf4',cromo?7:15,-44,20,1.5,5.4,.10);cj('#fffaf4',cromo?3:7,-62,14,.35,5,.10);cj('#eef4ff',cromo?3:4.2,66,16,.7,4.6,-.1);cj('#ffffff',cromo?2:2.2,4,72,5,1.6);
    const p=new T.PMREMGenerator(this.r),e=p.fromScene(s,cromo?.004:.008,.1,60).texture;p.dispose();return e}
  chispas(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),r=azar(77);x.fillStyle='rgb(128,128,255)';x.fillRect(0,0,256,256);for(let i=0;i<5200;i++){const a=r()*6.28,k=r()*.62,n=[Math.cos(a)*k,Math.sin(a)*k];x.fillStyle=`rgb(${128+n[0]*127|0},${128+n[1]*127|0},${128+Math.sqrt(1-k*k)*127|0})`;const s=3+r()*5;x.fillRect(r()*256-3,r()*256-3,s,s)}
    const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
  fija(o){let g=false;for(const k of['forma','largo','acabado'])if(o[k]!==undefined&&o[k]!==this[k]){this[k]=o[k];g=true}if(g)this.limpia()}
  limpia(){for(const m of this.mat.values()){for(const k of['map','metalnessMap','emissiveMap'])m[k]?.dispose();m.dispose()}this.mat.clear();if(this.geo){for(const k in this.geo)this.geo[k].dispose();this.geo=null}}
  textura(c,color){const t=new T.CanvasTexture(c);if(color)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
  material(sel,dedo,quien){ // sel={d:id,c:color}
    const D=DISENOS.find(q=>q.id===sel.d),pr=!D&&this.propios.get(sel.d),var_=D&&/marmol|flores|leopardo/.test(D.id)?dedo:0,k=[sel.d,sel.c,var_,D?.gato?quien:''].join('|');let m=this.mat.get(k);if(m)return m;
    const L=this.L,w=PX*2,h=Math.round(PX*L),hoja_=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},A=hoja_(),x=A.getContext('2d');let B=null;
    const O={roughness:.24,metalness:0,clearcoat:1,clearcoatRoughness:.035,side:T.DoubleSide,envMapIntensity:1};
    if(D){if(D.mat)Object.assign(O,D.mat);const usa=/brillo|marmol|flores|mate/.test(D.id);if(usa){B=hoja_();const q=B.getContext('2d');q.fillStyle='rgb(0,62,0)';q.fillRect(0,0,w,h)}D.pinta({x,m:B?.getContext('2d'),w,h,L,e:this.largo,c:sel.c||D.c,d:var_});if(B){O.metalness=1;O.roughness=1}}
    else if(pr){const s=Math.max(w/pr.width,h/pr.height);x.drawImage(pr,(w-pr.width*s)/2,(h-pr.height*s)/2,pr.width*s,pr.height*s)}else{x.fillStyle='#ddd';x.fillRect(0,0,w,h)}
    if((D?.fijo||this.acabado)==='mate'){O.clearcoat=0;if(!B)O.roughness=Math.max(.62,O.roughness);O.iridescence=0}
    m=new T.MeshPhysicalMaterial(O);m.map=this.textura(A,1);if(B){if((D.fijo||this.acabado)==='mate'){const q=B.getContext('2d');q.globalCompositeOperation='lighten';q.fillStyle='rgb(0,'+(D.fijo?150:120)+',0)';q.fillRect(0,0,w,h)}m.metalnessMap=m.roughnessMap=this.textura(B)}
    if(D?.escarcha||D?.gato){m.normalMap=this.nor;m.normalScale=new T.Vector2(1,1).multiplyScalar(D.gato?.35:1)}
    if(D?.gato){const c=document.createElement('canvas');c.width=256;c.height=256;const q=c.getContext('2d');q.fillStyle='#000';q.fillRect(0,0,256,256);q.translate(128,128);q.rotate(-.62);const g=q.createLinearGradient(0,-70,0,70),z=mezcla(sel.c||D.c,'#ffd9ec',.62);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.36,alfa(z,.22));g.addColorStop(.5,alfa(mezcla(z,'#ffffff',.35),1));g.addColorStop(.64,alfa(z,.22));g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(-260,-70,520,140);q.setTransform(1,0,0,1,0,0);const r=azar(9);q.globalCompositeOperation='multiply';for(let i=0;i<7000;i++){const v=110+r()*145|0;q.fillStyle=`rgb(${v},${v},${v})`;q.fillRect(r()*256,r()*256,1.6,1.6)}m.emissiveMap=this.textura(c,1);m.emissive=new T.Color(0xffffff);m.emissiveIntensity=.85}
    if(D?.cromo||D?.escarcha){m.envMap=this.envCromo;m.envMapIntensity=(D.cromo?1.25:1.5);m.userData.env=m.envMapIntensity;m.envMapIntensity*=this.b??1}
    this.mat.set(k,m);return m}
  una(){const g=new T.Group();for(const k of['o','g','c']){const m=new T.Mesh();m.name=k;m.renderOrder=k==='o'?0:1;m.frustumCulled=false;g.add(m)}g.matrixAutoUpdate=false;g.visible=false;this.s.add(g);return g}
  // coloca una uña: x,y en pixeles, ang (rad, 0 = hacia arriba), giro (rodar) e incl (inclinar)
  coloca(g,o){this.geo??=geometria(this.forma,this.L);const G=this.geo,M=this.material(o.sel,o.dedo,o.quien);
    for(const m of g.children){m.geometry=G[m.name];m.material=m.name==='o'?this.sombra:M}
    if(M.emissiveMap){M.emissiveMap.offset.set(0,cl(-o.incl*.45+o.giro*.55+Math.sin(o.ang)*.18,-.36,.36))}
    const ax=[Math.sin(o.ang),Math.cos(o.ang)],cp=Math.cos(o.incl),sp=Math.sin(o.incl),Y=new T.Vector3(ax[0]*cp,ax[1]*cp,sp),Z0=new T.Vector3(-ax[0]*sp,-ax[1]*sp,cp),X0=new T.Vector3().crossVectors(Y,Z0),Z=Z0.multiplyScalar(Math.cos(o.giro)).addScaledVector(X0,Math.sin(o.giro)),X=new T.Vector3().crossVectors(Y,Z);
    const s=o.ancho/2,l=o.lecho/LECHO*1;g.matrix.makeBasis(X.multiplyScalar(s),Y.multiplyScalar(l),Z.multiplyScalar(s));g.matrix.setPosition(o.x,-o.y,0);g.visible=true}
  ilumina(b,[r,g,z]){this.b=b;for(const m of this.mat.values())if(m.userData.env)m.envMapIntensity=m.userData.env*b;this.s.environmentIntensity=.8*b;this.luz.intensity=1.05*b;this.amb.intensity=.6*b;this.luz.color.setRGB(r,g,z);this.amb.color.setRGB(r,g,z)}
  dibuja(w,h){const c=this.r.domElement;if(c.width!==w||c.height!==h)this.r.setSize(w,h,false);if(this.cam.right!==w||this.cam.bottom!==-h){this.cam.right=w;this.cam.bottom=-h;this.cam.updateProjectionMatrix()}this.r.render(this.s,this.cam);return c}
  // dibuja uñas sueltas (miniaturas y portada) en un lienzo 2D
  suelta(lienzo,lista){const vis=this.s.children.filter(g=>g.isGroup&&g.visible);vis.forEach(g=>g.visible=false);const e=[this.s.environmentIntensity,this.luz.intensity,this.amb.intensity,this.luz.color.clone(),this.amb.color.clone()];this.ilumina(1,[1,1,1]);
    this.tmp??=[];lista.forEach((o,i)=>{this.tmp[i]??=this.una();this.coloca(this.tmp[i],o);this.tmp[i].children[0].visible=!!o.sombra});const c=this.dibuja(lienzo.width,lienzo.height),x=lienzo.getContext('2d');x.clearRect(0,0,lienzo.width,lienzo.height);x.drawImage(c,0,0);
    this.tmp.forEach(g=>{g.visible=false});vis.forEach(g=>g.visible=true);[this.s.environmentIntensity,this.luz.intensity,this.amb.intensity]=e;this.luz.color.copy(e[3]);this.amb.color.copy(e[4])}
}
