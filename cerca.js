// De cerca: coloca la mano (21 puntos), la cara, y sigue cualquier otra parte fijada por la persona.
import {T} from './cuerpo3d.js?v=4';import {Euro} from './postura.js?v=4';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
export function rigMano(meta){let fil=null,rel=1;const q=new T.Quaternion();
 const largo=(u,sl,sc)=>{const k=sl-sc;return new T.Matrix4().set(sc+k*u.x*u.x,k*u.x*u.y,k*u.x*u.z,0,k*u.x*u.y,sc+k*u.y*u.y,k*u.y*u.z,0,k*u.x*u.z,k*u.y*u.z,sc+k*u.z*u.z,0,0,0,0,1)};
 const pon=(dst,ini,R,S,r0)=>{const m=R.clone().multiply(S);const t=r0.clone().applyMatrix4(m);m.setPosition(ini.x-t.x,ini.y-t.y,ini.z-t.z);dst.copy(m)};
 const base=(a,y)=>{const x=a.clone().addScaledVector(y,-a.dot(y)).normalize();return new T.Matrix4().makeBasis(x,y,x.clone().cross(y))};
 return{reset(){fil=null},ajustar(B,lm,w,derecha,dt,W,espejo){const r=meta.p21.map(p=>V(derecha?p[0]:-p[0],p[1],p[2])),bs=meta.base.map(p=>V(derecha?p[0]:-p[0],p[1],p[2]));
  if(!fil)fil=lm.map(()=>[new Euro(1.8,2.4),new Euro(1.8,2.4),new Euro(1,1.4)]);
  let mx=0,my=0,wx=0,wy=0;for(let i=0;i<21;i++){mx+=lm[i].x/21;my+=lm[i].y/21;wx+=w[i].x/21;wy+=w[i].y/21}let n=0,d=0;for(let i=0;i<21;i++){n+=(lm[i].x-mx)**2+(lm[i].y-my)**2;d+=(w[i].x-wx)**2+(w[i].y-wy)**2}const s=Math.sqrt(n/Math.max(d,1e-6));
  const P=lm.map((p,i)=>V(fil[i][0].f(p.x,dt,W),-fil[i][1].f(p.y,dt,W),fil[i][2].f(-w[i].z,dt,.4)*s));
  const nud=a=>a[5].clone().add(a[9]).add(a[13]).add(a[17]).multiplyScalar(.25);const y0=r[0].clone().sub(nud(r)),y1=P[0].clone().sub(nud(P)),l0=r[5].clone().sub(r[17]),l1=P[5].clone().sub(P[17]);const sy=y1.length()/y0.length(),sx=l1.length()/l0.length(),m=Math.sqrt(sx*sy);y0.normalize();y1.normalize();
  const R0=base(l0,y0).transpose(),R1=base(l1,y1),Rp=R1.clone().multiply(R0);
  {const M=R1.clone().multiply(new T.Matrix4().makeScale(cl(sx,.8*m,1.25*m),cl(sy,.8*m,1.25*m),m)).multiply(R0);const t=r[0].clone().applyMatrix4(M);M.setPosition(P[0].x-t.x,P[0].y-t.y,P[0].z-t.z);B[0].copy(M)}
  // cada hueso gira lo justo desde el anterior
  const cad=(b,ini,fin,r0,r1,Rpad)=>{const u0=r1.clone().sub(r0),L0=u0.length();u0.normalize();const u1=fin.clone().sub(ini),L1=u1.length();u1.normalize();const Rs=new T.Matrix4().makeRotationFromQuaternion(q.setFromUnitVectors(u0.clone().transformDirection(Rpad),u1)).multiply(Rpad);const sl=L1/L0;pon(B[b],ini,Rs,largo(u0,sl,cl(m,.85*sl,1.2*sl)),r0);return Rs};
  let R=cad(1,P[1],P[2],r[1],r[2],Rp);R=cad(6,P[2],P[3],r[2],r[3],R);cad(7,P[3],P[4],r[3],r[4],R);
  for(let f=1;f<5;f++){const j=1+4*f,o=8+3*(f-1);let q1=cad(1+f,bs[f].clone().applyMatrix4(B[0]),P[j],bs[f],r[j],Rp);q1=cad(o,P[j],P[j+1],r[j],r[j+1],q1);q1=cad(o+1,P[j+1],P[j+2],r[j+1],r[j+2],q1);cad(o+2,P[j+2],P[j+3],r[j+2],r[j+3],q1)}
  const zur=new T.Matrix4().makeScale(-1,1,1),E=espejo!==null?new T.Matrix4().makeTranslation(espejo,0,0).multiply(zur):null;for(const b of B){if(!derecha)b.multiply(zur);if(E)b.premultiply(E)}return{m,Rp,W:P[0].clone(),L:y1.clone(),mano:P[9].distanceTo(P[0])}}}}
export function rigCara(){const OJO=V(0,1.596,.062),MEN=V(0,1.494,.072);let fil=null;const IDX=[468,473,234,454,152,10];
 return{reset(){fil=null},ajustar(B,vis,lm,dt,W,espejo){if(!fil)fil=IDX.map(()=>[new Euro(1.8,2.2),new Euro(1.8,2.2),new Euro(1,1)]);const P=IDX.map((i,k)=>V(fil[k][0].f(lm[i].x,dt,W),-fil[k][1].f(lm[i].y,dt,W),-fil[k][2].f(lm[i].z,dt,W)));
  const ojo=P[0].clone().add(P[1]).multiplyScalar(.5),x=P[3].clone().sub(P[2]),an=x.length();x.normalize();const y=P[5].clone().sub(P[4]);y.addScaledVector(x,-y.dot(x)).normalize();const z=x.clone().cross(y);const sx=an/.146,al=ojo.clone().sub(P[4]).length()/OJO.distanceTo(MEN),sy=cl(al,.88*sx,1.15*sx);
  const M=new T.Matrix4().makeBasis(x.multiplyScalar(sx),y.multiplyScalar(sy),z.multiplyScalar(sx));const t=OJO.clone().applyMatrix4(M);M.setPosition(ojo.x-t.x,ojo.y-t.y,ojo.z-t.z);if(espejo!==null)M.premultiply(new T.Matrix4().makeTranslation(espejo,0,0).multiply(new T.Matrix4().makeScale(-1,1,1)));for(const b of B)b.copy(M);vis.fill(0);vis[0]=vis[1]=1;return sx}}}
// Seguimiento de una zona de la imagen: mide cuánto se movió, giró o se acercó
export class Seguidor{constructor(){this.pts=[];this.ok=null}
 pir(g,w,h){const L=[{g,w,h}];for(let k=0;k<2;k++){const a=L[k],W=a.w>>1,H=a.h>>1,o=new Float32Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=2*y*a.w+2*x;o[y*W+x]=(a.g[i]+a.g[i+1]+a.g[i+a.w]+a.g[i+a.w+1])/4}L.push({g:o,w:W,h:H})}return L}
 busca(cx,cy,r){const{g,w,h}=this.ant[0],c=[];for(let y=6;y<h-6;y+=3)for(let x=6;x<w-6;x+=3){if((x-cx)**2+(y-cy)**2>r*r||this.ok&&!this.ok(x/w,y/h))continue;let a=0,b=0,d=0;for(let j=-2;j<3;j++)for(let i=-2;i<3;i++){const k=(y+j)*w+x+i,gx=g[k+1]-g[k-1],gy=g[k+w]-g[k-w];a+=gx*gx;b+=gx*gy;d+=gy*gy}c.push([(a+d)/2-Math.sqrt(((a-d)/2)**2+b*b),x,y])}c.sort((p,q)=>q[0]-p[0]);const o=this.pts;for(const[s,x,y]of c){if(o.length>=60||s<60)break;if(o.every(p=>(p[0]-x)**2+(p[1]-y)**2>30))o.push([x,y])}}
 inicia(g,w,h,cx,cy,r){this.ant=this.pir(g,w,h);this.pts=[];this.busca(cx,cy,r);this.r=r;return this.pts.length}
 lk(A,Bm,p){let dx=0,dy=0;for(let l=2;l>=0;l--){const a=A[l],b=Bm[l],e=1/(1<<l),x=p[0]*e,y=p[1]*e;dx*=2;dy*=2;const R=4,s=(m,X,Y)=>{const i=Math.floor(X),j=Math.floor(Y),u=X-i,v=Y-j,k=j*m.w+i;return(m.g[k]*(1-u)+m.g[k+1]*u)*(1-v)+(m.g[k+m.w]*(1-u)+m.g[k+m.w+1]*u)*v};if(x<R+2||y<R+2||x>a.w-R-3||y>a.h-R-3)continue;
   let xx=0,xy=0,yy=0;const G=[];for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const gx=(s(a,x+i+1,y+j)-s(a,x+i-1,y+j))/2,gy=(s(a,x+i,y+j+1)-s(a,x+i,y+j-1))/2;G.push(gx,gy,s(a,x+i,y+j));xx+=gx*gx;xy+=gx*gy;yy+=gy*gy}const D=xx*yy-xy*xy;if(D<1)return null;
   for(let it=0;it<7;it++){const X=x+dx,Y=y+dy;if(X<R+1||Y<R+1||X>b.w-R-2||Y>b.h-R-2)return null;let ex=0,ey=0,k=0;for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const t=G[k+2]-s(b,X+i,Y+j);ex+=t*G[k];ey+=t*G[k+1];k+=3}const ux=(yy*ex-xy*ey)/D,uy=(xx*ey-xy*ex)/D;dx+=ux;dy+=uy;if(ux*ux+uy*uy<.0004)break}}return[p[0]+dx,p[1]+dy]}
 // devuelve la semejanza {a,b,tx,ty}: x'=a x - b y + tx, y'=b x + a y + ty
 // fijo=true: siempre busca puntos nuevos en (cx,cy), aunque la imagen avance (escáner)
 paso(g,w,h,cx,cy,fijo=false){const n=this.pir(g,w,h);let par=[];for(const p of this.pts){const q=this.lk(this.ant,n,p);if(!q)continue;const z=this.lk(n,this.ant,q);if(z&&(z[0]-p[0])**2+(z[1]-p[1])**2<1)par.push([p,q])}this.ant=n;let T_={a:1,b:0,tx:0,ty:0},buenos=par;
  for(let it=0;it<4&&buenos.length>=5;it++){let mx=0,my=0,nx=0,ny=0;for(const[p,q]of buenos){mx+=p[0];my+=p[1];nx+=q[0];ny+=q[1]}const k=buenos.length;mx/=k;my/=k;nx/=k;ny/=k;let A=0,C=0,D=0;for(const[p,q]of buenos){const x=p[0]-mx,y=p[1]-my,u=q[0]-nx,v=q[1]-ny;A+=x*u+y*v;C+=x*v-y*u;D+=x*x+y*y}const a=A/(D||1),b=C/(D||1);T_={a,b,tx:nx-a*mx+b*my,ty:ny-b*mx-a*my};const e=par.map(([p,q])=>Math.hypot(a*p[0]-b*p[1]+T_.tx-q[0],b*p[0]+a*p[1]+T_.ty-q[1]));const o=[...e].sort((x,y)=>x-y),lim=Math.max(.6,o[o.length>>1]*2.2);buenos=par.filter((_,i)=>e[i]<lim)}
  this.pts=buenos.map(x=>x[1]);const ok=buenos.length>=5;if(ok){const X=fijo?cx:T_.a*cx-T_.b*cy+T_.tx,Y=fijo?cy:T_.b*cx+T_.a*cy+T_.ty;if(this.pts.length<28)this.busca(X,Y,this.r)}return ok?T_:null}}

// El brazo que sigue a la mano: nace en la muñeca y continúa hacia el codo y el hombro
export function rigBrazo(meta){const J=Object.fromEntries(Object.entries(meta.joints).map(([k,v])=>[k,V(...v)])),q=new T.Quaternion();
 return{estado:null,
 // h: lo que devuelve la mano. ang: dirección del antebrazo vista en la imagen (o null)
 desdeMano(h,derecha,ang,dt){const S=derecha?'R':'L',f0=J['el'+S].clone().sub(J['wr'+S]).normalize();let f1=f0.clone().transformDirection(h.Rp);f1.z*=.5;f1.normalize();const e=this.estado;let a=ang??Math.atan2(f1.y,f1.x);if(e&&e.S===S){let d=a-e.a;d=Math.atan2(Math.sin(d),Math.cos(d));a=e.a+d*Math.min(1,dt*(ang===null?2.5:7))}const pl=Math.sqrt(1-f1.z*f1.z);f1=V(Math.cos(a)*pl,Math.sin(a)*pl,f1.z);
  this.estado={S,a,W:h.W.clone(),m:h.m,Rp:h.Rp.clone(),f:f1,u:f1.clone(),mano:h.mano}},
 mueve(D,esc,giro){const e=this.estado;if(!e)return;e.W.applyMatrix4(D);e.m*=esc;e.mano*=esc;const R=new T.Matrix4().makeRotationZ(giro);e.Rp.premultiply(R);e.f.transformDirection(R);e.u.transformDirection(R);e.a+=giro},
 gira(t,df,du,lat){const e=this.estado;const g=(v,a)=>v.applyAxisAngle(V(0,0,1),a).normalize();if(lat){e.W.x+=lat.x;e.W.y+=lat.y}g(e.f,df);g(e.u,du);e.a+=df},
 aplica(B,vis){const e=this.estado,S=e.S,o=S==='L'?3:6;const w=J['wr'+S],el=J['el'+S],sh=J['sh'+S];const esc=k=>new T.Matrix4().makeScale(k,k,k);const pon=(R,r0,p)=>{const M=R.clone().multiply(esc(e.m));const t=r0.clone().applyMatrix4(M);M.setPosition(p.x-t.x,p.y-t.y,p.z-t.z);return M};
  const gir=(R,v0,v1)=>new T.Matrix4().makeRotationFromQuaternion(q.setFromUnitVectors(v0.clone().normalize().transformDirection(R),v1)).multiply(R);
  const Rf=gir(e.Rp,el.clone().sub(w),e.f),F=pon(Rf,w,e.W);const pe=el.clone().applyMatrix4(F);const Ru=gir(Rf,sh.clone().sub(el),e.u),Um=pon(Ru,el,pe);const ph=sh.clone().applyMatrix4(Um);
  for(let i=0;i<15;i++)B[i].copy(Um);B[o+1].copy(F);B[o+2].copy(F);vis.fill(0);vis[o]=vis[o+1]=1;vis[1]=1;return{w:e.W,e:pe,s:ph}}}}
