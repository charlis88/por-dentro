import {crear,T} from './cuerpo3d.js';
import {rig} from './postura.js';
import {FICHAS,nombre} from './anatomia.js';
const $=i=>document.getElementById(i),cv=$('lienzo');
// 1 sólido · 2 transparente · 3 radiografía. "solo": de esa capa, solo esa pieza va sólida
const MODOS={
 completo:{t:'Completo',c:{hueso:1,organo:1,arteria:1,vena:1},p:['pulmones','higado','corazon','costillas','delgado','cerebro','craneo','estomago','coxal','femur','humero','esternon','grueso','tibia','radio','clavicula','mandibula','lumbar','bazo']},
 organos:{t:'Órganos',c:{organo:1,arteria:1,vena:1,hueso:2},p:['corazon','pulmones','higado','estomago','delgado','grueso','cerebro','rinones','vejiga','bazo','pancreas','vesicula','cerebelo','traquea','ojos','timo','apendice','esofago','femoralart','braquialart','vpierna','vbrazo']},
 huesos:{t:'Huesos',c:{hueso:1},p:['costillas','craneo','femur','humero','coxal','esternon','clavicula','escapula','lumbar','mandibula','tibia','radio','cubito','perone','cervical','sacro','rotula','carpo','metacarpo','falmano','tarso','metatarso','cartcostal','discos','toracica','dientes']},
 rx:{t:'Rayos X',c:{hueso:3,organo:3},rx:1,p:['costillas','craneo','femur','humero','coxal','clavicula','lumbar','mandibula','tibia','radio','cubito','perone','cervical','sacro','carpo','metacarpo','falmano','tarso','metatarso','rotula','corazon','escapula']},
 musculos:{t:'Músculos',c:{musculo:1,hueso:1},p:['pectoral','recto','deltoides','biceps','cuadriceps','oblicuo','flexores','gemelos','trapecio','ecm','aductores','serrato','tibial','triceps','gluteos','dorsal','masetero','cara','temporal','sartorio','isquio','manomusc','extensores','erectores','braquial','aquiles','piemusc','cuello']},
 sangre:{t:'Sangre',c:{arteria:1,vena:1,organo:1,hueso:2},solo:{organo:'corazon'},p:['corazon','aorta','cava','carotida','yugular','apulmonar','femoralart','braquialart','vpierna','vbrazo','arenal','porta','vpulmonar','acerebral','coronarias','mesentericas','ahepatica','vhepatica']}};
const VASOS=new Set(['aorta','coronarias','apulmonar','carotida','acerebral','arenal','ahepatica','mesentericas','braquialart','femoralart','arterias','cava','porta','vhepatica','yugular','vcardiaca','vpulmonar','vbrazo','vpierna','venas']);
const M=await crear(cv,p=>{$('carga').firstChild.style.width=p*100+'%'});const{r,U,B,K,meta,L,es,esF,esId,cam}=M;const R=rig(meta);const vis=U.uVis.value;
const E={vista:'inicio',modo:'organos',lupa:true,pausa:false,frontal:false,sel:null,selLado:0,W:1,H:1,z:1,px:0,py:0,yaw:-.35,pitch:.04,esc:1,yc:1.1,cx:0,cy:0,son:false,hay:false,visto:0,nivel:'facil',lx:.5,ly:.44,presencia:0};
try{E.nivel=localStorage.getItem('nivel')||'facil'}catch{}
let dpr=Math.min(devicePixelRatio||1,2);
function mide(){E.W=innerWidth;E.H=innerHeight;r.setPixelRatio(dpr);r.setSize(E.W,E.H,false);cam.left=0;cam.right=E.W;cam.top=0;cam.bottom=-E.H;cam.updateProjectionMatrix();U.uDpr.value=dpr;U.uAlt.value=E.H}
addEventListener('resize',mide);mide();
// ---------- imagen de la cámara o foto
const video=document.createElement('video');video.playsInline=true;video.muted=true;video.setAttribute('playsinline','');
let fuente=null,fw=1,fh=1,flujo=null,tex=null,lm=null,mundo=null;const chico=document.createElement('canvas'),cc=chico.getContext('2d',{willReadFrequently:true});let mascara=null;
function ponTextura(img){if(img===video){video.width=fw;video.height=fh}tex?.dispose();tex=new T.Texture(img);tex.colorSpace=T.NoColorSpace;tex.flipY=false;tex.minFilter=tex.magFilter=T.LinearFilter;tex.generateMipmaps=false;tex.needsUpdate=true;U.uTex.value=tex}
function rect(){const k=(E.vista==='foto'?Math.min(E.W/fw,E.H/fh):Math.max(E.W/fw,E.H/fh))*E.z,w=fw*k,h=fh*k;return{x:(E.W-w)/2+E.px,y:(E.H-h)/2+E.py-(E.vista==='foto'&&E.sel?0:0),w,h}}
let det=null,vision=null,detModo='VIDEO';
async function detector(){if(det)return det;vision??=await import('./lib/vision.js');const bin=new Uint8Array(await(await fetch('lib/cuerpo.bin')).arrayBuffer());const aqui=n=>new URL('lib/'+n,import.meta.url).href;
 const f={wasmLoaderPath:aqui('vision_wasm_internal.js'),wasmBinaryPath:aqui('vision_wasm_internal.wasm')};const op=d=>({baseOptions:{modelAssetBuffer:bin.slice(),delegate:d},runningMode:'VIDEO',numPoses:1,outputSegmentationMasks:d==='GPU',minPoseDetectionConfidence:.5,minTrackingConfidence:.5,minPosePresenceConfidence:.5});
 try{if(window.__cpu)throw 0;det=await vision.PoseLandmarker.createFromOptions(f,op('GPU'))}catch{det=await vision.PoseLandmarker.createFromOptions(f,op('CPU'))}detModo='VIDEO';return det}
let sello=0,sinMasc=false,fallos=0;
function hazMasc(w,h){if(!mascara||mascara.image.width!==w||mascara.image.height!==h){mascara?.dispose();mascara=new T.DataTexture(new Uint8Array(w*h),w,h,T.RedFormat);mascara.minFilter=mascara.magFilter=T.LinearFilter;mascara.unpackAlignment=1;U.uMask.value=mascara}return mascara.image.data}
// contorno aproximado del cuerpo, por si el teléfono no entrega el recorte exacto
const sc_=document.createElement('canvas'),sx=sc_.getContext('2d',{willReadFrequently:true});
function silueta(){const k=192/Math.max(fw,fh),w=Math.round(fw*k),h=Math.round(fh*k);if(sc_.width!==w||sc_.height!==h){sc_.width=w;sc_.height=h}const p=lm.map(q=>[q.x*w,q.y*h]),D=(a,b)=>Math.hypot(p[a][0]-p[b][0],p[a][1]-p[b][1]);
 const u=Math.max(D(11,23),D(12,24),D(11,12)*1.35)/.5;sx.filter=`blur(${Math.max(1,u*.012).toFixed(1)}px)`;sx.fillStyle='#000';sx.fillRect(0,0,w,h);sx.strokeStyle=sx.fillStyle='#fff';sx.lineCap=sx.lineJoin='round';
 const li=(g,...i)=>{sx.lineWidth=g*u;sx.beginPath();i.forEach((j,n)=>sx[n?'lineTo':'moveTo'](...(Array.isArray(j)?j:p[j])));sx.stroke()};const med=(a,b,t=.5)=>[p[a][0]+(p[b][0]-p[a][0])*t,p[a][1]+(p[b][1]-p[a][1])*t];
 sx.lineWidth=.13*u;sx.beginPath();for(const j of[11,12,24,23])sx.lineTo(...p[j]);sx.closePath();sx.fill();sx.stroke();
 const or=med(7,8),cu=med(11,12);li(.13,or,cu);const dx=or[0]-cu[0],dy=or[1]-cu[1],n=Math.hypot(dx,dy)||1;sx.beginPath();sx.ellipse(or[0]+dx/n*.02*u,or[1]+dy/n*.02*u,.135*u,.10*u,Math.atan2(dy,dx),0,7);sx.fill();
 for(const[a,b,c,d]of[[11,13,15,19],[12,14,16,20]]){if(lm[b].v>.4){li(.115,a,b);if(lm[c].v>.4){li(.085,b,c);li(.095,c,d)}}}
 for(const[a,b,c,d,e]of[[23,25,27,31,29],[24,26,28,32,30]]){if(lm[b].v>.4){li(.175,a,b);if(lm[c].v>.4){li(.115,b,c);li(.09,c,e,d)}}}
 const q=sx.getImageData(0,0,w,h).data,o=hazMasc(w,h);for(let i=0;i<o.length;i++)o[i]=q[i*4]}
function analiza(img,modo){const k=512/Math.max(fw,fh);const w=Math.round(fw*k),h=Math.round(fh*k);if(chico.width!==w||chico.height!==h){chico.width=w;chico.height=h}cc.drawImage(img,0,0,w,h);if(detModo!==modo){det.setOptions({runningMode:modo});detModo=modo}
 const lee=q=>{const ok=q.landmarks?.length>0;if(ok){lm=q.landmarks[0].map(p=>({x:p.x,y:p.y,v:p.visibility??1}));mundo=q.worldLandmarks[0].map(p=>({x:p.x,y:p.y,z:p.z}));E.visto=performance.now();
   const mk=q.segmentationMasks?.[0];let bien=false;if(mk&&!sinMasc){try{const f=mk.getAsFloat32Array(),mw=mk.width,mh=mk.height;const cx=(lm[11].x+lm[12].x+lm[23].x+lm[24].x)/4,cy=(lm[11].y+lm[12].y)*.35+(lm[23].y+lm[24].y)*.15;const m=f[Math.round(Math.min(.99,Math.max(0,cy))*(mh-1))*mw+Math.round(Math.min(.99,Math.max(0,cx))*(mw-1))];bien=m>.3;
     if(bien){const d=hazMasc(mw,mh);for(let i=0;i<f.length;i++)d[i]=f[i]*255;fallos=0}else if(++fallos>12)sinMasc=true}catch{sinMasc=true}}
    if(!bien)silueta();mascara.needsUpdate=true;U.uMaskOn.value=1}
  E.hay=ok};
 if(modo==='IMAGE')det.detect(chico,lee);else{sello=Math.max(sello+1,performance.now());det.detectForVideo(chico,sello,lee)}}
function sinCamara(t){aviso('');$('icam').textContent='Intentar otra vez';$('sct').textContent=t;$('sincam').hidden=false}
async function camara(){aviso('Abriendo la cámara…');$('icam').textContent='Abriendo la cámara…';const espera=setTimeout(()=>sinCamara('La cámara no responde. Si ves un aviso, toca Permitir.'),9000);try{flujo?.getTracks().forEach(t=>t.stop());
  flujo=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:E.frontal?'user':'environment'},width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30}}})}
 catch(e){clearTimeout(espera);ir('inicio');sinCamara(e?.name==='NotFoundError'?'No encontré una cámara en este aparato.':'La cámara en vivo está bloqueada aquí.');return}
 clearTimeout(espera);$('sincam').hidden=true;$('icam').textContent='Usar la cámara';
 video.srcObject=flujo;await video.play();fw=video.videoWidth;fh=video.videoHeight;lm=null;R.reset();ponTextura(video);ir('camara');aviso('Preparando el reconocimiento del cuerpo…');await detector();E.presencia=0}
async function foto(f){const u=URL.createObjectURL(f);const im=new Image();im.src=u;await im.decode();const k=Math.min(1,2000/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);fuente=c;fw=c.width;fh=c.height;lm=null;R.reset();ponTextura(c);U.uMaskOn.value=0;ir('foto');aviso('Buscando el cuerpo en la foto…');await detector();await new Promise(r=>setTimeout(r,30));analiza(c,'IMAGE');if(!E.hay)aviso('No reconocí un cuerpo en esta foto. Prueba con una donde se vean los hombros y la cintura.');else aviso('')}
function para(){flujo?.getTracks().forEach(t=>t.stop());flujo=null;video.srcObject=null}
// ---------- pantallas
function ir(v){E.vista=v;const s=v!=='inicio';$('inicio').hidden=s;$('arriba').hidden=$('modos').hidden=!s;E.z=1;E.px=E.py=0;E.pausa=false;pausa(false);cierra();$('bpausa').hidden=$('bgira').hidden=v!=='camara';$('blupa').hidden=v==='3d';if(v!=='camara')para();U.uMaskOn.value=v==='camara'||v==='foto'?U.uMaskOn.value:0;E.lx=.5;E.ly=.44;if(v==='3d'||v==='inicio'){E.yaw=-.35;E.pitch=.04}if(v==='foto'){E.lupa=false}if(v==='camara')E.lupa=true;$('blupa').setAttribute('aria-pressed',E.lupa);aviso('');modo(v==='inicio'?'organos':E.modo)}
function aviso(t){const a=$('aviso');if(a.textContent!==t)a.textContent=t;a.hidden=!t}
let tanda=0;
async function modo(m){E.modo=m;const id=++tanda;for(const b of $('modos').children)b.setAttribute('aria-pressed',b.dataset.m===m);const q=MODOS[m];
 const falta=Object.keys(q.c).filter(n=>!L[n]);if(falta.length){aviso('Cargando '+q.t.toLowerCase()+'…');await Promise.all(falta.map(M.capa));if(id!==tanda)return;aviso('')}
 if(E.sel&&!Object.entries(q.c).some(([n,e])=>e&&Object.keys(L[n].anclas).some(a=>a.split('|')[0]===E.sel)))cierra();aplica()}
function aplica(){const q=MODOS[E.modo];for(const n in L){const c=L[n],e=q.c[n]||0,kp=E.sel?K[E.sel]:q.solo?.[n]?K[q.solo[n]]:-1;c.solido.visible=e===1;c.fantasma.visible=e===2||(e===1&&kp>=0);c.rayos.visible=e===3;c.ids.visible=e===1||e===3;c.solido.own.uKeep.value=kp;c.ids.own.uKeep.value=-1;c.fantasma.own.uKeep.value=e===1?kp:-1;
  c.fantasma.own.uBrillo.value=n==='hueso'?.8:(n==='arteria'||n==='vena')?.5:.42;if(E.sel)c.fantasma.own.uBrillo.value*=n==='hueso'?.55:.3;c.rayos.own.uBrillo.value=n==='hueso'?.95:.8;
  if(e===3&&E.sel&&Object.keys(c.anclas).some(a=>a.split('|')[0]===E.sel)){c.solido.visible=true;c.solido.own.uKeep.value=K[E.sel]}
  if(e===2&&E.sel&&Object.keys(c.anclas).some(a=>a.split('|')[0]===E.sel)){c.solido.visible=true;c.solido.own.uKeep.value=K[E.sel]}}
 U.uRx.value=q.rx||0;U.uPulso.value=E.modo==='sangre'?1:.55;sangre.visible=(E.modo==='sangre'||E.modo==='organos')&&(!E.sel||E.sel==='corazon'||VASOS.has(E.sel))}
for(const m in MODOS){const b=document.createElement('button');b.textContent=MODOS[m].t;b.dataset.m=m;b.onclick=()=>{modo(m);b.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'})};$('modos').append(b)}
// ---------- glóbulos que viajan por los vasos
const NP=13,cam_=meta.paths.map(p=>({...p,p:Float32Array.from(p.p,x=>x/1e4),w:Float32Array.from(p.w,x=>x/100)}));const NG=cam_.length*NP;const gp=new Float32Array(NG*3),gc=new Float32Array(NG*3),gf=new Float32Array(NG);for(let i=0;i<NG;i++)gf[i]=(i%NP)/NP+Math.sin(i*12.9)*.03+.03;
const gg=new T.BufferGeometry();gg.setAttribute('position',new T.BufferAttribute(gp,3).setUsage(T.DynamicDrawUsage));gg.setAttribute('col',new T.BufferAttribute(gc,3));
cam_.forEach((p,i)=>{const c=p.k==='A'||p.k==='Q'?[1,.36,.26]:[.42,.62,1];for(let j=0;j<NP;j++)gc.set(c,(i*NP+j)*3)});
const COMV='uniform vec4 uLens,uVid;uniform float uDpr,uAlt,uMaskOn,uMir;uniform sampler2D uMask;';
const sangre=new T.Points(gg,new T.RawShaderMaterial({glslVersion:T.GLSL3,transparent:true,depthWrite:false,uniforms:{...U},vertexShader:'in vec3 position,col;uniform mat4 projectionMatrix;uniform float uEsc,uDpr;out vec3 c;void main(){c=col;gl_Position=projectionMatrix*vec4(position,1);gl_PointSize=clamp(uEsc*.0105,2.6,11.)*uDpr;}',
 fragmentShader:'precision highp float;'+COMV+'in vec3 c;out vec4 o;void main(){vec2 q=gl_PointCoord-.5;float d=length(q);if(d>.5)discard;vec2 p=vec2(gl_FragCoord.x/uDpr,uAlt-gl_FragCoord.y/uDpr);if(distance(p,uLens.xy)>uLens.z)discard;if(uMaskOn>.5){vec2 k=(p-uVid.xy)/uVid.zw;if(uMir>.5)k.x=1.-k.x;if(k.x<0.||k.y<0.||k.x>1.||k.y>1.||texture(uMask,k).r<.25)discard;}float h=smoothstep(.5,.3,d);float l=.75+.6*smoothstep(.35,.0,length(q+vec2(.12,.12)));o=vec4(c*l,h);}'}));sangre.frustumCulled=false;sangre.renderOrder=3;es.add(sangre);
const v=new T.Vector3(),s3=new T.Vector3();
function mueveSangre(dt,fase){const emp=.35+1.5*Math.max(0,Math.sin(Math.min(1,fase/.55)*Math.PI));for(let i=0;i<cam_.length;i++){const c=cam_[i],ida=c.k==='A'||c.k==='P';const vel=(ida?.24*emp:.17)/c.l*dt;for(let j=0;j<NP;j++){const n=i*NP+j;let f=gf[n]=(gf[n]+vel)%1;if(!ida)f=1-f;const a=Math.min(62,f*63|0),t=f*63-a,o=a*3;const x=c.p[o]+(c.p[o+3]-c.p[o])*t,y=c.p[o+1]+(c.p[o+4]-c.p[o+1])*t,z=c.p[o+2]+(c.p[o+5]-c.p[o+2])*t;s3.set(0,0,0);let ve=1;for(let k=0;k<3;k++){const w=c.w[o+k];if(!w)continue;const b=c.i[o+k];if(w>.5)ve=vis[b];s3.addScaledVector(v.set(x,y,z).applyMatrix4(B[b]),w)}
  gp[n*3]=ve>.5?s3.x:-9e3;gp[n*3+1]=s3.y;gp[n*3+2]=s3.z+U.uEsc.value*.009}}gg.attributes.position.needsUpdate=true}
// ---------- qué se ve y qué se toca
const RW=96;let rt=null,pix=null,rh=1;
function idsDe(){const h=Math.round(RW*E.H/E.W);if(!rt||rh!==h){rt?.dispose();rh=h;rt=new T.WebGLRenderTarget(RW,h,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});pix=new Uint8Array(RW*h*4)}
 const d=U.uDpr.value;U.uDpr.value=RW/E.W;const keep=[];for(const n in L){keep.push([L[n].ids,L[n].ids.visible]);const q=MODOS[E.modo];if(q.solo?.[n])L[n].ids.own.uKeep.value=-1}
 r.setRenderTarget(rt);r.setClearColor(0,0);r.clear();r.render(esId,cam);r.readRenderTargetPixels(rt,0,0,RW,h,pix);r.setRenderTarget(null);U.uDpr.value=d}
const leeId=(x,y)=>{const a=Math.round(x/E.W*RW),b=rh-1-Math.round(y/E.H*rh);if(a<0||b<0||a>=RW||b>=rh)return null;const i=(b*RW+a)*4;return pix[i]?[pix[i]-1,Math.round(pix[i+1])]:null};
function piel(a){s3.set(0,0,0);let ve=0;const p=a.p;for(let k=0;k<15;k++){const w=a.w[k];if(!w)continue;ve+=w*vis[k];s3.addScaledVector(v.set(p[0],p[1],p[2]).applyMatrix4(B[k]),w)}return{x:s3.x,y:-s3.y,z:s3.z,ve}}
const med_=document.createElement('canvas').getContext('2d'),anchos={};const anchoEt=(k,sd)=>{const t=nombre(k,sd);return anchos[t]??=(med_.font='650 14px Archivo,system-ui,sans-serif',Math.min(med_.measureText(t).width+24,Math.min(E.W*.36,190)))};
let marcas=[];const nodos=new Map();
function elige(){if(E.vista==='inicio'||!(E.vista==='3d'||E.presencia>.5)){marcas=[];return}idsDe();const q=MODOS[E.modo];const cuenta=new Map();
 for(let y=0;y<rh;y++)for(let x=0;x<RW;x++){const i=(y*RW+x)*4;if(!pix[i])continue;const c=(pix[i]-1)+'|'+pix[i+1];let m=cuenta.get(c);if(!m)cuenta.set(c,m={n:0,x:0,y:0});m.n++;m.x+=x;m.y+=y}
 const cand=[];const lens=U.uLens.value;for(const[c,m]of cuenta){let[k,sd]=c.split('|').map(Number);const key=meta.keys[k];if(q.solo?.organo&&L.organo.anclas[key+'|'+sd]&&key!=='corazon')continue;if(E.sel&&key!==E.sel)continue;const pr=q.p.indexOf(key);if(pr<0&&!E.sel)continue;if(m.n<4)continue;
  // punto real de la pieza más cercano a su centro visible
  const mx=m.x/m.n,my=m.y/m.n;let bd=1e9,bx=0,by=0;for(let y=0;y<rh;y++)for(let x=0;x<RW;x++){const i=(y*RW+x)*4;if(pix[i]===k+1&&pix[i+1]===sd){const d=(x-mx)**2+(y-my)**2;if(d<bd){bd=d;bx=x;by=y}}}
  cand.push({c:key+'|'+sd,key,sd,x:(bx+.5)/RW*E.W,y:(rh-by-.5)/rh*E.H,s:pr*1-Math.min(8,Math.log2(m.n)*1.6)-(marcas.some(z=>z.c===key+'|'+sd)?2.5:0)})}
 cand.sort((a,b)=>a.s-b.s);const n=E.sel?2:Math.min(E.H<700?6:8,8);const usados=new Set(),out=[];for(const m of cand){if(usados.has(m.key))continue;const A=ancla(m.c);if(!A)continue;const wa=anchoEt(m.key,m.sd)+26,ci=m.x>wa,cd=m.x<E.W-wa;if(!ci&&!cd)continue;m.ci=ci;m.cd=cd;usados.add(m.key);
  const P=piel(A);m.A=A;m.ox=m.x-P.x;m.oy=m.y-P.y;out.push(m);if(out.length>=n)break}
 // reparte a izquierda y derecha
 out.sort((a,b)=>a.x-b.x);const mitad=Math.ceil(out.length/2);out.forEach((m,i)=>{const an=marcas.find(z=>z.c===m.c);m.izq=an&&Math.abs(m.x-E.W/2)<E.W*.12?an.izq:i<mitad;if(m.izq&&!m.ci)m.izq=false;else if(!m.izq&&!m.cd)m.izq=true});marcas=out}
const ancla=c=>{for(const n in L)if(MODOS[E.modo].c[n]&&L[n].anclas[c])return L[n].anclas[c]};
function dibujaMarcas(dt){const lados=[marcas.filter(m=>m.izq),marcas.filter(m=>!m.izq)];const top=E.vista==='3d'?74:78,bot=E.H-(E.sel?E.H*.5:92);let svg='';const vivos=new Set();
 for(const l of lados){for(const m of l){const P=piel(m.A);m.X=P.x+m.ox;m.Y=P.y+m.oy}l.sort((a,b)=>a.Y-b.Y);const paso=46;let y=top;const Y=l.map(m=>{y=Math.max(y,m.Y-18);const r=y;y+=paso;return r});let sobra=(Y.at(-1)??0)+40-bot;if(sobra>0)for(let i=Y.length-1;i>=0;i--){const lim=i===Y.length-1?bot-40:Y[i+1]-paso;Y[i]=Math.min(Y[i],lim)}
  l.forEach((m,i)=>{vivos.add(m.c);let e=nodos.get(m.c);if(!e){const b=document.createElement('button');b.className='et';b.textContent=nombre(m.key,m.sd);b.onclick=ev=>{ev.stopPropagation();abre(m.key,m.sd)};$('etiquetas').append(b);e={b,w:b.offsetWidth,h:b.offsetHeight,y:Y[i]};nodos.set(m.c,e)}
   e.b.classList.toggle('sel',E.sel===m.key);e.y+=(Y[i]-e.y)*Math.min(1,dt*12);const x=m.izq?10:E.W-10-e.w;e.b.style.transform=`translate(${x.toFixed(1)}px,${e.y.toFixed(1)}px)`;
   const x0=m.izq?x+e.w:x,y0=e.y+e.h/2,x1=m.X,y1=m.Y,dx=x1-x0,dy=y1-y0,d=Math.hypot(dx,dy)||1;const ux=dx/d,uy=dy/d,a=9;if((m.izq?dx:-dx)<4)return;
   const fx=x1-ux*2,fy=y1-uy*2;const pt=`M${x0.toFixed(1)} ${y0.toFixed(1)}L${(fx-ux*6).toFixed(1)} ${(fy-uy*6).toFixed(1)}`,fl=`M${fx.toFixed(1)} ${fy.toFixed(1)}L${(fx-ux*a-uy*4.6).toFixed(1)} ${(fy-uy*a+ux*4.6).toFixed(1)}L${(fx-ux*a+uy*4.6).toFixed(1)} ${(fy-uy*a-ux*4.6).toFixed(1)}Z`;
   svg+=`<path d="${pt}" stroke="#000" stroke-opacity=".5" stroke-width="4.5"/><path d="${fl}" fill="#fff" stroke="#000" stroke-opacity=".45" stroke-width="2" paint-order="stroke"/><path d="${pt}" stroke="#fff" stroke-width="2"/>`})}
 for(const[c,e]of nodos)if(!vivos.has(c)){e.b.remove();nodos.delete(c)}$('lineas').innerHTML=svg}
// ---------- ficha
let voz=null;window.claude?.use?.('tts').then(t=>{voz=t}).catch(()=>{});let hablando=false;
const calla=()=>{hablando=false;$('foir').textContent='Escuchar';try{voz?.stop()}catch{}try{speechSynthesis.cancel()}catch{}};
function abre(k,sd){calla();const f=FICHAS[k];if(!f)return;E.sel=k;E.selLado=sd;$('fn').textContent=nombre(k,sd);$('fl').textContent=f.l;$('ff').textContent=f.f;$('fd').textContent=f.d;const d=$('fm');d.replaceChildren();for(const[t,x]of[['Función',f.f],['Dónde está',f.u],['Irrigación',f.i],['Inervación',f.v],['En la clínica',f.c]]){const a=document.createElement('dt'),b=document.createElement('dd');a.textContent=t;b.textContent=x;d.append(a,b)}
 nivel(E.nivel);$('ficha').classList.add('ve');$('ficha').scrollTop=0;$('modos').hidden=true;if(k==='corazon'&&!E.son)late(true,true);aplica();if(E.vista==='foto'&&E.py0===undefined){const a=ancla(k+'|'+sd);if(a){E.py0=E.py;E.py+=E.H*.25-piel(a).y;E.zAnt=0}}marcas=[];sig=0}
function cierra(){if(E.sel===null&&!$('ficha').classList.contains('ve'))return;calla();E.sel=null;$('ficha').classList.remove('ve');$('modos').hidden=E.vista==='inicio';if(autoSon)late(false);if(E.py0!==undefined){E.py=E.py0;E.py0=undefined;E.zAnt=0}aplica();marcas=[];sig=0}
function nivel(n){E.nivel=n;try{localStorage.setItem('nivel',n)}catch{}$('nf').setAttribute('aria-pressed',n==='facil');$('nm').setAttribute('aria-pressed',n!=='facil');$('facil').hidden=n!=='facil';$('fm').hidden=n==='facil'}
$('nf').onclick=()=>nivel('facil');$('nm').onclick=()=>nivel('medicina');$('fx').onclick=cierra;
$('foir').onclick=async()=>{if(hablando){calla();return}const f=FICHAS[E.sel];const t=nombre(E.sel,E.selLado)+'. '+(E.nivel==='facil'?f.f+' '+f.d:f.f+' Ubicación: '+f.u+' Irrigación: '+f.i+' Inervación: '+f.v+' En la clínica: '+f.c);hablando=true;$('foir').textContent='Detener';
 if(voz){try{await voz.speak(t,{language:'es',rate:1.1});calla();return}catch(e){if(!hablando||e?.code!=='not_granted'&&e?.code!=='unavailable'){calla();return}}}
 if('speechSynthesis'in window){const u=new SpeechSynthesisUtterance(t);const vs=speechSynthesis.getVoices().filter(x=>/^es/i.test(x.lang));u.voice=vs.find(x=>/es[-_](US|MX|419|VE|CO)/i.test(x.lang))||vs[0]||null;u.lang=u.voice?.lang||'es-US';u.rate=1.1;u.onend=u.onerror=calla;speechSynthesis.speak(u)}else calla()};
// ---------- sonido del corazón
let ac=null,autoSon=false,ultimo=0;function late(x,auto=false){E.son=x;autoSon=x&&auto;$('bson').setAttribute('aria-pressed',x);if(x){ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume()}}
function golpe(t,f,g){const o=ac.createOscillator(),a=ac.createGain();o.frequency.setValueAtTime(f*1.7,t);o.frequency.exponentialRampToValueAtTime(f,t+.07);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(g,t+.012);a.gain.exponentialRampToValueAtTime(.0001,t+.19);o.connect(a).connect(ac.destination);o.start(t);o.stop(t+.22)}
// ---------- botones y dedos
$('icam').onclick=()=>camara();$('itoma').onclick=()=>$('toma').click();$('toma').onchange=e=>$('arch').onchange(e);$('i3d').onclick=()=>ir('3d');$('ifoto').onclick=()=>$('arch').click();$('arch').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)foto(f).catch(()=>{aviso('');ir('inicio');$('lema').textContent='No pude abrir esa foto. Prueba con otra en JPG o PNG.'})};
$('volver').onclick=()=>ir('inicio');$('bgira').onclick=()=>{E.frontal=!E.frontal;camara()};$('blupa').onclick=()=>{E.lupa=!E.lupa;$('blupa').setAttribute('aria-pressed',E.lupa);marcas=[]};$('bson').onclick=()=>late(!E.son);
function pausa(x){E.pausa=x;$('bpausa').setAttribute('aria-pressed',x);$('bpausa').lastChild.textContent=x?'Seguir':'Congelar'}$('bpausa').onclick=()=>pausa(!E.pausa);
const dedos=new Map();let mov=0,pin=0,cen=null;
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);dedos.set(e.pointerId,{x:e.clientX,y:e.clientY});if(dedos.size===1)mov=0;pin=0};
cv.onpointermove=e=>{const d=dedos.get(e.pointerId);if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;d.x=e.clientX;d.y=e.clientY;mov+=Math.hypot(dx,dy);
 if(dedos.size===2){const[a,b]=[...dedos.values()],q=Math.hypot(a.x-b.x,a.y-b.y),c={x:(a.x+b.x)/2,y:(a.y+b.y)/2};mov+=9;if(pin){const f=q/pin;const z0=E.z;E.z=Math.max(E.vista==='3d'?.7:1,Math.min(6,E.z*f));const g=E.z/z0;E.px=(E.px+E.W/2-c.x)*g+c.x-E.W/2+(c.x-cen.x);E.py=(E.py+E.H/2-c.y)*g+c.y-E.H/2+(c.y-cen.y);if(E.z<=1&&E.vista!=='3d')E.px=E.py=0}pin=q;cen=c;return}
 if(mov<7)return;if(E.vista==='3d'||E.vista==='inicio'){E.yaw+=dx*.009;E.pitch=Math.max(-1.2,Math.min(1.2,E.pitch+dy*.006));E.toco=performance.now()}else if(E.lupa){E.lx=Math.max(.1,Math.min(.9,E.lx+dx/E.W));E.ly=Math.max(.12,Math.min(.82,E.ly+dy/E.H))}else if(E.z>1){E.px+=dx;E.py+=dy}};
const fin=e=>{const d=dedos.get(e.pointerId);dedos.delete(e.pointerId);pin=0;if(!d||mov>8||e.type==='pointercancel'||E.vista==='inicio')return;idsDe();let h=null;for(const[a,b]of[[0,0],[7,0],[-7,0],[0,7],[0,-7],[12,12],[-12,-12],[12,-12],[-12,12]])if(h=leeId(d.x+a,d.y+b))break;const k=h&&meta.keys[h[0]];if(k&&FICHAS[k]&&k!==E.sel)abre(k,h[1]);else cierra()};cv.onpointerup=cv.onpointercancel=fin;
cv.addEventListener('wheel',e=>{e.preventDefault();E.z=Math.max(E.vista==='3d'?.7:1,Math.min(6,E.z*Math.exp(-e.deltaY*.0012)));if(E.z<=1&&E.vista!=='3d')E.px=E.py=0},{passive:false});
// ---------- cada cuadro
let ta=0,sig=0,ultVideo=-1,lento=0,cuadros=0,tr=0;const bulto=(x,a,b)=>x<a||x>b?0:Math.sin((x-a)/(b-a)*Math.PI)**1.3;
function paso(ms,forzado){const dt=Math.min(.1,Math.max(.001,(ms-ta)/1000));ta=ms;tr+=dt;const t=tr;U.uTime.value=t;const fase=(t*1.15)%1;U.uAuri.value=bulto(fase,0,.16);U.uVent.value=bulto(fase,.12,.46);U.uAire.value=.5-.5*Math.cos(t*1.55);
 if(E.son&&ac){const n=Math.floor(t*1.15);if(n!==ultimo){ultimo=n;const a=ac.currentTime+.1;golpe(a,46,.55);golpe(a+.29,62,.32)}}
 const enV=E.vista==='camara'||E.vista==='foto';
 if(!enV){U.uHay.value=0;U.uVid.value.set(0,0,E.W,E.H);U.uMir.value=0;U.uMaskOn.value=0;U.uAct.value=0;U.uLens.value.set(0,0,1e5,0);const ini=E.vista==='inicio';if(ini&&!(performance.now()-(E.toco||0)<2500))E.yaw+=dt*.22;
  let esc=ini?E.H*.66/.9:Math.min(E.H*.74/1.75,E.W*1.05/.75),yc=ini?1.33:.865,xc=0;if(!ini&&E.sel){const as=[];for(const n in L)for(const a in L[n].anclas)if(a.split('|')[0]===E.sel)as.push(L[n].anclas[a]);if(as.length){const ys=as.map(a=>a.c[1]);const r_=Math.max(...as.map(a=>a.r)),sep=Math.max(...as.map(a=>Math.abs(a.c[0])));yc=ys.reduce((a,b)=>a+b)/ys.length;esc=Math.min(E.W*.36/Math.max(.09,r_,sep+r_*.6),E.H*.2/Math.max(.09,r_*.8),esc*4.5)}}
  if(!E.i3){E.i3=1;E.esc=esc;E.yc=yc}const q=forzado?1:Math.min(1,dt*4.5);E.esc+=(esc-E.esc)*q;E.yc+=(yc-E.yc)*q;const cy=E.sel&&!ini?(E.W>=800?.5:.27):ini?.36:.48;E.cy+=(cy-E.cy)*(E.cy?q:1);const k=E.esc*E.z;R.neutro(B,vis,E.W/2+(ini?0:E.px),E.H*E.cy+(ini?0:E.py),k,E.yaw,E.pitch,E.yc);U.uEsc.value=k;$('aro').hidden=true}
 else{const esV=E.vista==='camara';if(esV&&!E.pausa&&det&&video.readyState>=2&&video.currentTime!==ultVideo){ultVideo=video.currentTime;if(video.videoWidth!==fw||video.videoHeight!==fh){fw=video.videoWidth;fh=video.videoHeight;ponTextura(video)}analiza(video,'VIDEO');tex.needsUpdate=true;E.nuevo=true}else if(esV&&!det&&tex)tex.needsUpdate=true;
  const q=rect();U.uHay.value=1;U.uVid.value.set(q.x,q.y,q.w,q.h);const esp=esV&&E.frontal;U.uMir.value=esp?1:0;const listo=lm&&(E.hay||performance.now()-E.visto<700);E.presencia+=((listo?1:0)-E.presencia)*(forzado?1:Math.min(1,dt*7));U.uAct.value=E.presencia;
  if(lm){const P=lm.map(p=>({x:q.x+p.x*q.w,y:q.y+p.y*q.h,v:p.v}));if(E.nuevo||!esV||E.pausa||E.zAnt!==E.z){if(E.pausa||!esV)R.reset();const e=R.ajustar(B,vis,P,mundo,E.pausa||!esV?1:Math.max(dt,.016)*(E.saltos||1),q.w,esp?2*q.x+q.w:null);U.uEsc.value=e;E.nuevo=false;E.zAnt=E.z}}
  const rad=E.lupa?Math.min(E.W*.40,E.H*.29):1e5;U.uLens.value.set(E.lx*E.W,E.ly*E.H,E.lupa?rad:1e5,0);const a=$('aro');a.hidden=!E.lupa;if(E.lupa){a.style.width=a.style.height=rad*2+'px';a.style.transform=`translate(${E.lx*E.W-rad}px,${E.ly*E.H-rad}px)`}
  if(esV&&det){if(!listo)aviso('Apunta a una persona. Que se vean los hombros y la cintura.');else if(Math.min(lm[11].v,lm[12].v)<.4)aviso('Aléjate un poco para ver los hombros.');else aviso('')}}
 const ver=!enV||E.presencia>.5;es.visible=ver;if(ver&&sangre.visible)mueveSangre(dt,fase);
 r.setClearColor(0x0b0809,1);r.clear();r.render(esF,cam);if(ver){r.clearDepth();r.render(es,cam)}
 if(ms>sig||forzado){sig=ms+420;elige()}dibujaMarcas(forzado?1:dt);
 // si el teléfono va lento, baja un poco la nitidez
 if(!forzado){cuadros++;lento+=dt;if(cuadros===50){if(lento/50>.042&&dpr>1){dpr=Math.max(1,dpr-.35);mide()}cuadros=0;lento=0}}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)calla();else if(E.vista==='camara'&&flujo&&!E.pausa)video.play().catch(()=>{})});
await Promise.all(['hueso','organo','arteria','vena'].map(M.capa));$('carga').hidden=true;for(const i of['icam','ifoto','i3d'])$(i).disabled=false;await modo('organos');
window.porDentro={E,M,paso,ir,modo,abre,cierra,foto,B,vis};
if(!window.__quieto)r.setAnimationLoop(t=>paso(t));
M.capa('musculo').catch(()=>{});
