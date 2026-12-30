'use strict';
/* PIEZAS: corta el carro 3D en las partes que forman el robot. Los cortes son rectos, como láminas de verdad. */
const Piezas=(()=>{
const {S,SX}=Carro;
const deBase=b=>({pos:b.pos,nor:b.nor,uv:b.uv.array?Float32Array.from({length:b.uv.count*2},(_,i)=>i%2?b.uv.getY(i>>1):b.uv.getX(i>>1)):b.uv,ind:b.ind});
// parte una malla en dos con un plano: e=eje, v=valor. Devuelve [menor, mayor]
function partir(b,e,v){ const lado=()=>({pos:[],nor:[],uv:[],ind:[],m:new Map()}),A=lado(),B=lado(); const pon=(L,k,p,n,t)=>{ let i=L.m.get(k); if(i===undefined){ i=L.pos.length/3; L.pos.push(...p); L.nor.push(...n); L.uv.push(...t); L.m.set(k,i); } return i; };
  const ver=i=>[[b.pos[i*3],b.pos[i*3+1],b.pos[i*3+2]],[b.nor[i*3],b.nor[i*3+1],b.nor[i*3+2]],[b.uv[i*2],b.uv[i*2+1]]];
  for(let t=0;t<b.ind.length;t+=3){ const I=[b.ind[t],b.ind[t+1],b.ind[t+2]],D=I.map(i=>b.pos[i*3+e]-v); for(const [L,s] of [[A,-1],[B,1]]){ const P=[]; for(let k=0;k<3;k++){ const i=I[k],j=I[(k+1)%3],a=D[k]*s,c=D[(k+1)%3]*s; if(a>=0) P.push(pon(L,i,...ver(i))); if((a>=0)!==(c>=0)){ const f=a/(a-c),x=ver(i),y=ver(j),q=(u,w)=>u.map((r,z)=>r+(w[z]-r)*f); P.push(pon(L,i<j?i+'_'+j:j+'_'+i,q(x[0],y[0]),q(x[1],y[1]),q(x[2],y[2]))); } } for(let k=2;k<P.length;k++) L.ind.push(P[0],P[k-1],P[k]); } }
  return [A,B]; }
const unir=(...L)=>{ const o={pos:[],nor:[],uv:[],ind:[]}; for(const b of L){ const n=o.pos.length/3; for(const k of ['pos','nor','uv']) for(const v of b[k]) o[k].push(v); for(const i of b.ind) o.ind.push(i+n); } return o; };
let _c=null; const cortar=()=>_c||(_c=hacer()); function hacer(){ const B=Carro.BASE.cerca,R={}; const X=u=>u*SX,Y=v=>(v+.5)*S,Z=w=>w*S;
  let [f,r]=partir(deBase(B.entera),0,X(-.60)),a,b,c,d; [a,b]=partir(f,2,Z(-.105)); R.alaD=a; [b,a]=partir(b,2,Z(.105)); R.alaI=a; const [n0D,n0I]=partir(b,2,0);
  [a,r]=partir(r,0,X(-.33)); const [n1D,n1I]=partir(a,2,0); R.narizD=unir(n0D,n1D); R.narizI=unir(n0I,n1I);
  [a,b]=partir(r,0,X(.62)); [c,d]=partir(a,2,Z(-.165)); R.pontonD=c; [d,c]=partir(d,2,Z(.165)); R.pontonI=c; let resto=unir(d,b); [a,b]=partir(resto,0,X(.27)); R.cabina=a; [a,b]=partir(b,1,Y(-.05)); R.cola=a; [R.tapaD,R.tapaI]=partir(b,2,0);
  [a,b]=partir(deBase(B.chasis),0,X(-.33)); [R.pisoFD,R.pisoFI]=partir(a,2,0); [R.piso,R.zaga]=partir(b,0,X(.36));
  for(const k of ['aleron','motor','asiento','volante']) R[k]=deBase(B[k]); for(let i=0;i<4;i++) R['rueda'+i]=deBase(B['rueda'+i]); return R; }
const PINTADA=/^(ala|nariz|ponton|cabina|cola|tapa)/;
function malla(p,m){ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(p.pos),3)); g.setAttribute('normal',new THREE.BufferAttribute(Float32Array.from(p.nor),3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(p.uv,2)); g.setAttribute('aRas',new THREE.BufferAttribute(new Float32Array(p.pos.length/3),1)); g.setIndex(p.ind); const o=new THREE.Mesh(g,m); o.castShadow=o.receiveShadow=true; return o; }
const cual=k=>PINTADA.test(k)?'carroceria':/^(piso|zaga)/.test(k)?'chasis':k.startsWith('rueda')?'rueda':k;
return {cortar,malla,cual};
})();
