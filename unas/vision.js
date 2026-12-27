// Encuentra la mano (21 puntos) y el borde de cada uña (red propia entrenada para uñas).
const aqui=f=>new URL('lib/'+f,import.meta.url).href;
const N=64, CH=[[3,4],[7,8],[11,12],[15,16],[19,20]];
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
let det=null,modo='VIDEO',W=null,tf=null;
async function baja(n,pr){const q=await fetch(aqui(n));if(!q.ok)throw Error('No se pudo cargar '+n);const l=q.body.getReader(),a=[];let t=0;for(;;){const{done,value}=await l.read();if(done)break;a.push(value);t+=value.length;pr?.(t)}const o=new Uint8Array(t);let i=0;for(const p of a){o.set(p,i);i+=p.length}return o}
// los pesos van como texto (base64) dentro de un .js para que carguen también en enlaces públicos
async function pesosDe(n,pr){const t=new TextDecoder().decode(await baja(n,pr)),b=atob(t.slice(t.indexOf('"')+1,t.lastIndexOf('"'))),o=new Uint8Array(b.length);for(let i=0;i<b.length;i++)o[i]=b.charCodeAt(i);return o}
const guion=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>no(Error('No se pudo cargar '+u));document.head.append(s)});
let carga=null;
export const carga_=pr=>carga??=(async()=>{
  const t={};const p=k=>v=>{t[k]=v;pr?.(cl(Object.values(t).reduce((a,b)=>a+b,0)/20.9e6))};
  const [V,mano,,pesos]=await Promise.all([import('./lib/vision.js'),pesosDe('mano.js',p('a')),baja('vision_wasm_internal.wasm',p('b')),pesosDe('una.js',p('c')),(async()=>{await guion(aqui('tf-core.min.js'));await guion(aqui('tf-backend-wasm.min.js'))})()]);
  const crea=d=>V.HandLandmarker.createFromOptions({wasmLoaderPath:aqui('vision_wasm_internal.js'),wasmBinaryPath:aqui('vision_wasm_internal.wasm')},{baseOptions:{modelAssetBuffer:mano.slice(),delegate:d},runningMode:'VIDEO',numHands:2,minHandDetectionConfidence:.45,minHandPresenceConfidence:.5,minTrackingConfidence:.5});
  try{if(window.__cpu)throw 0;det=await crea('GPU')}catch{det=await crea('CPU')}
  tf=window.tf;tf.wasm.setWasmPaths({'tfjs-backend-wasm.wasm':aqui('tfjs-backend-wasm.wasm'),'tfjs-backend-wasm-simd.wasm':aqui('tfjs-backend-wasm-simd.wasm'),'tfjs-backend-wasm-threaded-simd.wasm':aqui('tfjs-backend-wasm-simd.wasm')});
  try{tf.env().set('WASM_HAS_MULTITHREAD_SUPPORT',false)}catch{}
  await tf.setBackend('wasm');await tf.ready();
  const f=new Float32Array(pesos.buffer);let i=0;const c=[[3,12],[12,12],[12,24],[24,24],[24,40],[40,40],[40,56],[56,56],[56,56],[96,40],[64,24],[36,12],[12,1,1]];
  W=c.map(([a,b,k=3])=>{const n=k*k*a*b,K=tf.tensor4d(f.slice(i,i+n),[k,k,a,b]);i+=n;const B=tf.tensor1d(f.slice(i,i+b));i+=b;return[K,B]});
})().catch(e=>{carga=null;throw e});

const lz=document.createElement('canvas'),lx=lz.getContext('2d',{willReadFrequently:true});
function red(px,n){return tf.tidy(()=>{const x=tf.tensor4d(px,[n,N,N,3]);const c=(t,k,a='relu')=>tf.fused.conv2d({x:t,filter:W[k][0],bias:W[k][1],strides:1,pad:'same',activation:a}),mp=t=>tf.maxPool(t,2,2,'valid'),up=t=>tf.image.resizeNearestNeighbor(t,[t.shape[1]*2,t.shape[2]*2]);
  const a=c(c(x,0),1),b=c(c(mp(a),2),3),d=c(c(mp(b),4),5),e=c(c(c(mp(d),6),7),8);let z=c(tf.concat([up(e),d],3),9);z=c(tf.concat([up(z),b],3),10);z=c(tf.concat([up(z),a],3),11);return tf.sigmoid(c(z,12,'linear'))}).dataSync()}

// marco de cada dedo: centro, eje, tamaño y orientación 3D
const v3=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],nor=a=>{const l=Math.hypot(...a)||1;return a.map(q=>q/l)};
export function marcos(p,derecha){
  const palma=Math.hypot(...v3(p[5],p[17])),q=p.map(a=>[a[0],-a[1],-a[2]]),h=nor(v3(q[17],q[5])),up=nor(v3(q[9],q[0])),sg=derecha?1:-1,Nm=nor(cr(h,up).map(x=>x*sg));
  return CH.map(([d,t],i)=>{
    const f3=v3(q[t],q[d]),S0=Math.max(Math.hypot(...f3),.30*palma);let ax=[p[t][0]-p[d][0],p[t][1]-p[d][1]],n=Math.hypot(...ax);
    if(n<.35*S0){ax=[p[t][0]-p[d-1][0],p[t][1]-p[d-1][1]];n=Math.hypot(...ax)||1}ax=[ax[0]/n,ax[1]/n];
    const f=nor(f3);let nn;if(i){nn=cr(h,f).map(x=>x*sg)}else{const c=Math.cos(.85),s=Math.sin(.85);nn=[0,1,2].map(k=>Nm[k]*c-h[k]*s)}
    const k=dot(nn,f);nn=nor(nn.map((x,j)=>x-k*f[j]));
    const X0=[-ax[1],-ax[0]], lat=nn[0]*X0[0]+nn[1]*X0[1];
    return{c:[p[t][0]-ax[0]*.12*S0,p[t][1]-ax[1]*.12*S0],ax,S:S0*2.1,incl:cl(Math.asin(cl(f[2],-1,1))*.75,-.85,.85),giro:Math.atan2(lat,Math.max(.05,nn[2]))*(i?.45:.7),cara:nn[2]}})}
const COLS=5;
// mide la uña dentro de cada marco. rep>1: varias pasadas (fotos)
export function mide(img,ms,rep=1){
  const T=[];ms.forEach((m,i)=>{for(let k=0;k<rep;k++)T.push({i,m,r:[0,.12,-.12,0,0,0][k],z:[1,1,1,.85,1.15,1][k],f:k===5||k===1})});
  const filas=Math.ceil(T.length/COLS);if(lz.width!==N*COLS||lz.height!==N*filas){lz.width=N*COLS;lz.height=N*filas}lx.imageSmoothingQuality='medium';
  T.forEach((t,j)=>{const X=j%COLS*N,Y=(j/COLS|0)*N,s=N/(t.m.S*t.z),a=Math.atan2(t.m.ax[0],-t.m.ax[1])+t.r;t.a=a;t.s=s;const co=Math.cos(a)*s,si=Math.sin(a)*s,F=t.f?-1:1;
    lx.save();lx.beginPath();lx.rect(X,Y,N,N);lx.clip();lx.fillStyle='#777';lx.fillRect(X,Y,N,N);lx.setTransform(co*F,-si,si*F,co,X+N/2-F*(co*t.m.c[0]+si*t.m.c[1]),Y+N/2-(-si*t.m.c[0]+co*t.m.c[1]));lx.drawImage(img,0,0);lx.restore()});
  const D=lx.getImageData(0,0,lz.width,lz.height).data,px=new Float32Array(T.length*N*N*3);
  T.forEach((t,j)=>{const X=j%COLS*N,Y=(j/COLS|0)*N;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const a=((Y+y)*lz.width+X+x)*4,b=(j*N*N+y*N+x)*3;px[b]=D[a]/255-.5;px[b+1]=D[a+1]/255-.5;px[b+2]=D[a+2]/255-.5}});
  const M=red(px,T.length),G=ms.map(()=>[]);
  T.forEach((t,j)=>{const o=j*N*N;let pico=0,pi=0;for(let k=0;k<N*N;k++){const y=k/N|0,x=k%N,v=M[o+k]*(1-.35*Math.min(1,Math.hypot(x-31.5,y-31.5)/32));if(v>pico){pico=v;pi=k}}
    if(M[o+pi]<.5)return; // zona conectada al punto más seguro
    const vis=new Uint8Array(N*N),pila=[pi];vis[pi]=1;let s=0,sx=0,sy=0,xx=0,yy=0,xy=0,bo=0,sc=0;
    while(pila.length){const k=pila.pop(),v=M[o+k],x=k%N,y=k/N|0;s+=v;sx+=v*x;sy+=v*y;xx+=v*x*x;yy+=v*y*y;xy+=v*x*y;sc+=v*v;if(x<1||y<1||x>N-2||y>N-2)bo++;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b,q=Y*N+X;if(X>=0&&Y>=0&&X<N&&Y<N&&!vis[q]&&M[o+q]>.3){vis[q]=1;pila.push(q)}}}
    if(s<45||bo>6)return;sx/=s;sy/=s;xx=xx/s-sx*sx;yy=yy/s-sy*sy;xy=xy/s-sx*sy;const F=t.f?-1:1;
    const el=(yy-xx)/(xx+yy);let da=.5*Math.atan2(2*xy,yy-xx)*-1*F;da=Math.abs(da)<.6?da*cl((el-.04)/.25):0; // giro propio de la uña respecto al dedo
    const u=[(sx-31.5)*F/t.s,(sy-31.5)/t.s],c=Math.cos(t.a),q=Math.sin(t.a);
    // medidas a lo largo/ancho del eje corregido
    const e=da*F,ce=Math.cos(e),se=Math.sin(e),vy=yy*ce*ce+xx*se*se-2*xy*se*ce,vx=xx+yy-vy;
    G[t.i].push({x:t.m.c[0]+u[0]*c-u[1]*q,y:t.m.c[1]+u[0]*q+u[1]*c,ang:t.a+da,w:Math.sqrt(Math.max(vx,.1))*3.75/t.s,l:Math.sqrt(Math.max(vy,.1))*3.75/t.s,conf:sc/s})});
  const med=(a,k)=>{const b=a.map(o=>o[k]).sort((x,y)=>x-y),h=b.length>>1;return b.length%2?b[h]:(b[h-1]+b[h])/2};
  return G.map((g,i)=>g.length>=Math.max(1,rep*.5)?Object.fromEntries(['x','y','ang','w','l','conf'].map(k=>[k,med(g,k)])):null)}
export async function ponModo(m){if(m!==modo){await det.setOptions({runningMode:m,minHandDetectionConfidence:m==='IMAGE'?.22:.45,minHandPresenceConfidence:m==='IMAGE'?.25:.5});modo=m}}
let ts=0;
const lee=(r,w,h)=>r.landmarks.map((L,i)=>({p:L.map(q=>[q.x*w,q.y*h,q.z*w]),e:(r.handedness??r.handednesses)[i][0].categoryName}));
export const manosVideo=(c,w,h)=>{ts=Math.max(ts+1,performance.now());return lee(det.detectForVideo(c,ts),w,h)};
export function manosFoto(c){ // prueba también girada y con margen, y se queda con la lectura donde mejor se ven las uñas
  const w=c.width,h=c.height;let mejor=[],nota=0;for(const[g,m]of[[0,0],[0,.25],[2,0],[1,0],[3,0],[2,.25],[1,.25],[3,.25]]){const P=Math.max(w,h)*m,k=Math.min(1,1100/(Math.max(w,h)+2*P)),W0=(w+2*P)*k,H0=(h+2*P)*k,q=document.createElement('canvas');q.width=g%2?H0:W0;q.height=g%2?W0:H0;const x=q.getContext('2d');x.fillStyle='#888';x.fillRect(0,0,q.width,q.height);x.translate(q.width/2,q.height/2);x.rotate(g*Math.PI/2);x.scale(k,k);x.drawImage(c,-w/2,-h/2);
    const co=[1,0,-1,0][g],si=[0,1,0,-1][g],r=lee(det.detect(q),q.width,q.height).map(o=>({e:o.e,p:o.p.map(([X,Y,Z])=>{const a=(X-q.width/2)/k,b=(Y-q.height/2)/k;return[a*co+b*si+w/2,-a*si+b*co+h/2,Z/k]})}));if(!r.length)continue;
    const M=r.flatMap(o=>marcos(o.p,o.e==='Right')),v=[];mide(c,M).forEach((u,i)=>{if(u&&M[i].cara>-.12&&u.conf>.8&&!v.some(t=>Math.hypot(t.x-u.x,t.y-u.y)<u.w*.6))v.push(u)});const n=v.reduce((a,u)=>a+Math.max(0,u.conf-.7)/.3,0);
    if(n>nota||!mejor.length){nota=n;mejor=r}if(n>3.4*r.length)break}return mejor}
