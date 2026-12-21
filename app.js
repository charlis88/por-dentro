import {crear,T} from './cuerpo3d.js?v=2';
import {rig} from './postura.js?v=2';
import {rigMano,rigCara,Seguidor} from './cerca.js?v=2';
import {FICHAS,nombre,etiqueta} from './anatomia.js?v=2';
const $=i=>document.getElementById(i),cv=$('lienzo');
// 1 sólido · 2 transparente · 3 radiografía. "solo": de esa capa, solo esa pieza va sólida
const MODOS={
 completo:{t:'Completo',c:{hueso:1,organo:1,arteria:1,vena:1},p:['pulmones','higado','corazon','costillas','delgado','cerebro','craneo','estomago','coxal','femur','humero','esternon','grueso','tibia','radio','clavicula','mandibula','lumbar','bazo']},
 organos:{t:'Órganos',c:{organo:1,arteria:1,vena:1,hueso:2},p:['corazon','pulmones','higado','estomago','delgado','grueso','cerebro','rinones','vejiga','bazo','pancreas','vesicula','cerebelo','traquea','ojos','timo','apendice','esofago','femoralart','braquialart','vpierna','vbrazo']},
 huesos:{t:'Huesos',c:{hueso:1},p:['costillas','craneo','femur','humero','coxal','esternon','clavicula','escapula','lumbar','mandibula','tibia','radio','cubito','perone','cervical','sacro','rotula','carpo','metacarpo','falmano','tarso','metatarso','cartcostal','discos','toracica','dientes']},
 rx:{t:'Rayos X',c:{hueso:3,organo:3},rx:1,p:['costillas','craneo','femur','humero','coxal','clavicula','lumbar','mandibula','tibia','radio','cubito','perone','cervical','sacro','carpo','metacarpo','falmano','tarso','metatarso','rotula','corazon','escapula']},
 musculos:{t:'Músculos',c:{musculo:1,hueso:1},p:['pectoral','recto','deltoides','biceps','cuadriceps','oblicuo','flexores','gemelos','trapecio','ecm','aductores','serrato','tibial','triceps','gluteos','dorsal','masetero','cara','temporal','sartorio','isquio','manomusc','extensores','erectores','braquial','aquiles','piemusc','cuello']},
 sangre:{t:'Sangre',c:{arteria:1,vena:1,organo:1,hueso:2},solo:{organo:'corazon'},p:['corazon','aorta','cava','carotida','yugular','apulmonar','femoralart','braquialart','vpierna','vbrazo','arenal','porta','vpulmonar','acerebral','coronarias','mesentericas','ahepatica','vhepatica']}};
const VASOS=new Set(['arco','digart','aradial','acubital','vdorsal','vpalmar','digven','aorta','coronarias','apulmonar','carotida','acerebral','arenal','ahepatica','mesentericas','braquialart','femoralart','arterias','cava','porta','vhepatica','yugular','vcardiaca','vpulmonar','vbrazo','vpierna','venas']);
const M=await crear(cv,p=>{$('carga').firstChild.style.width=p*100+'%'});const{r,cam,esF,Uc}=M;
// dos modelos: el cuerpo entero y la mano articulada. "usa" cambia cuál está activo
const SETS={cuerpo:await M.conjunto('data',15),mano:null};let set='cuerpo',U,B,K,meta,L,es,esId,vis,capa,G;
const R=rig(SETS.cuerpo.meta),Rc=rigCara();let Rm=null;
const MODOS_MANO={completo:{t:'Completo',c:{hueso:1,arteria:1,vena:1,musculo:2},p:['escafoides','mc1','mc2','mc3','mc5','fp1','fp2','fp3','fm3','fd2','fd1','fd5','ganchoso','semilunar','grande','digart','arco','radio','cubito','vdorsal']},
 huesos:{t:'Huesos',c:{hueso:1},p:['escafoides','semilunar','ganchoso','trapecioh','mc1','mc2','mc5','fp1','fp2','fm3','fd2','fd1','grande','pisiforme','piramidal','trapezoide','mc3','mc4','fp3','fp5','fm2','fd3','fm5','fd5','fp4','fm4','fd4','radio','cubito']},
 rx:{t:'Rayos X',c:{hueso:3},rx:1,p:['escafoides','semilunar','mc1','mc2','mc5','fp1','fp2','fm3','fd2','fd1','ganchoso','trapecioh','grande','radio','cubito','mc3','mc4','fp3','fp5','fm2','fd3','fd5']},
 musculos:{t:'Músculos',c:{musculo:1,hueso:1},p:['tenar','hipotenar','lumbricales','retinaculo','extdedos','flexsup','interoseos','aductorp','flexprof','extpulgar','flexpulgar','flexmuneca','extmuneca','fd2','mc3']},
 sangre:{t:'Sangre',c:{arteria:1,vena:1,hueso:2},p:['arco','aradial','acubital','digart','vdorsal','vpalmar','digven']}};
const MOD=()=>{const t=set==='mano'?MODOS_MANO:MODOS;return t[E.modo]||t.completo};
const E={vista:'inicio',modo:'organos',lupa:true,pausa:false,frontal:false,sel:null,selLado:0,W:1,H:1,z:1,px:0,py:0,yaw:-.35,pitch:.04,esc:1,yc:1.1,cx:0,cy:0,obj:null,parte:'auto',g:null,fijo:false,lado:1,derecha:true,lupaDe:{cuerpo:true,cara:false,mano:false,guia:true},son:false,hay:false,visto:0,nivel:'facil',lx:.5,ly:.44,presencia:0};
try{E.nivel=localStorage.getItem('nivel')||'facil'}catch{}
// ---------- glóbulos que viajan por los vasos
const NP=13,v=new T.Vector3(),s3=new T.Vector3();
function hazSangre(S){const cam_=S.meta.paths.map(p=>({...p,p:Float32Array.from(p.p,x=>x/1e4),w:Float32Array.from(p.w,x=>x/100)}));const NG=cam_.length*NP;const gp=new Float32Array(NG*3),gc=new Float32Array(NG*3),gf=new Float32Array(NG);for(let i=0;i<NG;i++)gf[i]=(i%NP)/NP+Math.sin(i*12.9)*.03+.03;
 const gg=new T.BufferGeometry();gg.setAttribute('position',new T.BufferAttribute(gp,3).setUsage(T.DynamicDrawUsage));gg.setAttribute('col',new T.BufferAttribute(gc,3));
 cam_.forEach((p,i)=>{const c=p.k==='A'||p.k==='Q'?[1,.36,.26]:[.42,.62,1];for(let j=0;j<NP;j++)gc.set(c,(i*NP+j)*3)});
 const mano=S.NS===20,tam=mano?'.0016':'.0105',sube=mano?.0012:.009,lento_=mano?.45:1;
 const COMV='uniform vec4 uLens,uVid;uniform float uDpr,uAlt,uMaskOn,uMir;uniform sampler2D uMask;';
 const o3=new T.Points(gg,new T.RawShaderMaterial({glslVersion:T.GLSL3,transparent:true,depthWrite:false,uniforms:{...S.U},vertexShader:'in vec3 position,col;uniform mat4 projectionMatrix;uniform float uEsc,uDpr;out vec3 c;void main(){c=col;gl_Position=projectionMatrix*vec4(position,1);gl_PointSize=clamp(uEsc*'+tam+',2.6,11.)*uDpr;}',
 fragmentShader:'precision highp float;'+COMV+'in vec3 c;out vec4 o;void main(){vec2 q=gl_PointCoord-.5;float d=length(q);if(d>.5)discard;vec2 p=vec2(gl_FragCoord.x/uDpr,uAlt-gl_FragCoord.y/uDpr);if(distance(p,uLens.xy)>uLens.z)discard;if(uMaskOn>.5){vec2 k=(p-uVid.xy)/uVid.zw;if(uMir>.5)k.x=1.-k.x;if(k.x<0.||k.y<0.||k.x>1.||k.y>1.||texture(uMask,k).r<.25)discard;}float h=smoothstep(.5,.3,d);float l=.75+.6*smoothstep(.35,.0,length(q+vec2(.12,.12)));o=vec4(c*l,h);}'}));o3.frustumCulled=false;o3.renderOrder=3;S.es.add(o3);
 return{o3,mueve(dt,fase){const B=S.B,vis=S.U.uVis.value;const emp=(.35+1.5*Math.max(0,Math.sin(Math.min(1,fase/.55)*Math.PI)))*lento_;for(let i=0;i<cam_.length;i++){const c=cam_[i],ida=c.k==='A'||c.k==='P';const vel=(ida?.24*emp:.17*lento_)/c.l*dt;for(let j=0;j<NP;j++){const n=i*NP+j;let f=gf[n]=(gf[n]+vel)%1;if(!ida)f=1-f;const a=Math.min(62,f*63|0),t=f*63-a,o=a*3;const x=c.p[o]+(c.p[o+3]-c.p[o])*t,y=c.p[o+1]+(c.p[o+4]-c.p[o+1])*t,z=c.p[o+2]+(c.p[o+5]-c.p[o+2])*t;s3.set(0,0,0);let ve=1;for(let k=0;k<3;k++){const w=c.w[o+k];if(!w)continue;const b=c.i[o+k];if(w>.5)ve=vis[b];s3.addScaledVector(v.set(x,y,z).applyMatrix4(B[b]),w)}
  gp[n*3]=ve>.5?s3.x:-9e3;gp[n*3+1]=s3.y;gp[n*3+2]=s3.z+Uc.uEsc.value*sube}}gg.attributes.position.needsUpdate=true}}}
function usa(n){set=n;const S=SETS[n];({U,B,K,meta,L,es,esId,capa}=S);vis=U.uVis.value;G=S.G??=hazSangre(S)}
usa('cuerpo');
let dpr=Math.min(devicePixelRatio||1,2);
function mide(){E.W=innerWidth;E.H=innerHeight;r.setPixelRatio(dpr);r.setSize(E.W,E.H,false);cam.left=0;cam.right=E.W;cam.top=0;cam.bottom=-E.H;cam.updateProjectionMatrix();Uc.uDpr.value=dpr;Uc.uAlt.value=E.H}
addEventListener('resize',mide);mide();
// ---------- imagen de la cámara o foto
const video=document.createElement('video');video.playsInline=true;video.muted=true;video.setAttribute('playsinline','');
let fuente=null,fw=1,fh=1,flujo=null,tex=null,lm=null,mundo=null;const chico=document.createElement('canvas'),cc=chico.getContext('2d',{willReadFrequently:true});let mascara=null;
function ponTextura(img){if(img===video){video.width=fw;video.height=fh}tex?.dispose();tex=new T.Texture(img);tex.colorSpace=T.NoColorSpace;tex.flipY=false;tex.minFilter=tex.magFilter=T.LinearFilter;tex.generateMipmaps=false;tex.needsUpdate=true;U.uTex.value=tex}
function rect(){const k=(E.vista==='foto'?Math.min(E.W/fw,E.H/fh):Math.max(E.W/fw,E.H/fh))*E.z,w=fw*k,h=fh*k;return{x:(E.W-w)/2+E.px,y:(E.H-h)/2+E.py-(E.vista==='foto'&&E.sel?0:0),w,h}}
const det={};let vision=null,resol=null,cargando=null;
async function bin(n){const q=await fetch('lib/'+n);if(!q.ok)throw Error(n);return new Uint8Array(await q.arrayBuffer())}
async function reconocedor(n){if(det[n])return;vision??=await import('./lib/vision.js');const aqui=f=>new URL('lib/'+f,import.meta.url).href;resol??={wasmLoaderPath:aqui('vision_wasm_internal.js'),wasmBinaryPath:aqui('vision_wasm_internal.wasm')};
 const[clase,arch,op]={mano:['HandLandmarker','mano.bin',{numHands:2,minHandDetectionConfidence:.55,minHandPresenceConfidence:.55,minTrackingConfidence:.5}],cuerpo:['PoseLandmarker','cuerpo.bin',{numPoses:1,outputSegmentationMasks:true,minPoseDetectionConfidence:.6,minTrackingConfidence:.55,minPosePresenceConfidence:.6}],cara:['FaceLandmarker','cara.bin',{numFaces:1,minFaceDetectionConfidence:.55,minFacePresenceConfidence:.55}]}[n];
 const datos=await bin(arch);const crea=d=>vision[clase].createFromOptions(resol,{baseOptions:{modelAssetBuffer:datos.slice(),delegate:d},runningMode:'VIDEO',...op,...(d==='CPU'&&n==='cuerpo'?{outputSegmentationMasks:false}:{})});
 let q;try{if(window.__cpu)throw 0;q=await crea('GPU')}catch{q=await crea('CPU')}det[n]={d:q,m:'VIDEO'}}
// la mano primero: es lo más rápido de reconocer; lo demás va llegando
function detectores(){return cargando??=(async()=>{const mano=SETS.mano?0:M.conjunto('mano',20).then(async S=>{await Promise.all(['hueso','arteria','vena','musculo'].map(S.capa));Rm=rigMano(S.meta);SETS.mano=S});await Promise.all([reconocedor('mano'),mano]);await reconocedor('cuerpo');await reconocedor('cara')})().catch(e=>{cargando=null;throw e})}
let sello=0,sinMasc=false,fallos=0;
function hazMasc(w,h){if(!mascara||mascara.image.width!==w||mascara.image.height!==h){mascara?.dispose();mascara=new T.DataTexture(new Uint8Array(w*h),w,h,T.RedFormat);mascara.minFilter=mascara.magFilter=T.LinearFilter;mascara.unpackAlignment=1;U.uMask.value=mascara}return mascara.image.data}
// contorno de lo que se ve: recorta la anatomía a la forma real de la persona
const sc_=document.createElement('canvas'),sx=sc_.getContext('2d',{willReadFrequently:true});
function silueta(tipo,lm){const k=192/Math.max(fw,fh),w=Math.round(fw*k),h=Math.round(fh*k);if(sc_.width!==w||sc_.height!==h){sc_.width=w;sc_.height=h}const p=lm.map(q=>[q.x*w,q.y*h]),D=(a,b)=>Math.hypot(p[a][0]-p[b][0],p[a][1]-p[b][1]);
 let u=1;const lim=f=>{sx.filter=`blur(${Math.max(1,f).toFixed(1)}px)`;sx.fillStyle='#000';sx.fillRect(0,0,w,h);sx.strokeStyle=sx.fillStyle='#fff';sx.lineCap=sx.lineJoin='round'};
 const li=(g,...i)=>{sx.lineWidth=g*u;sx.beginPath();i.forEach((j,n)=>sx[n?'lineTo':'moveTo'](...(Array.isArray(j)?j:p[j])));sx.stroke()};const med=(a,b,t=.5)=>[p[a][0]+(p[b][0]-p[a][0])*t,p[a][1]+(p[b][1]-p[a][1])*t];
 const poli=(g,l)=>{sx.lineWidth=g*u;sx.beginPath();for(const j of l)sx.lineTo(...(Array.isArray(j)?j:p[j]));sx.closePath();sx.fill();sx.stroke()};
 if(tipo==='mano'){u=Math.max(D(0,9),D(5,17)*1.25);lim(u*.02);poli(.24,[0,1,2,5,9,13,17]);li(.27,1,2,3,4);for(const j of[5,9,13,17])li(j===17?.21:.24,j,j+1,j+2,j+3);const c=med(5,17),dx=p[0][0]-c[0],dy=p[0][1]-c[1];li(.60,[p[0][0]-dx*.02,p[0][1]-dy*.02],[p[0][0]+dx*.62,p[0][1]+dy*.62])}
 else if(tipo==='cara'){const ovalo=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109];u=D(10,152);lim(u*.015);poli(.10,ovalo);const arr=[p[10][0]-p[152][0],p[10][1]-p[152][1]].map(x=>x/u);const c=[p[10][0]-arr[0]*u*.06,p[10][1]-arr[1]*u*.06];sx.beginPath();sx.ellipse(c[0],c[1],D(234,454)*.62,u*.56,Math.atan2(p[454][1]-p[234][1],p[454][0]-p[234][0]),0,7);sx.fill();li(.55,[p[152][0]+arr[0]*u*.15,p[152][1]+arr[1]*u*.15],[p[152][0]-arr[0]*u*.55,p[152][1]-arr[1]*u*.55])}
 else{u=Math.max(D(11,23),D(12,24),D(11,12)*1.35)/.5;lim(u*.012);poli(.13,[11,12,24,23]);const or=med(7,8),cu=med(11,12);li(.13,or,cu);const dx=or[0]-cu[0],dy=or[1]-cu[1],n=Math.hypot(dx,dy)||1;sx.beginPath();sx.ellipse(or[0]+dx/n*.02*u,or[1]+dy/n*.02*u,.135*u,.10*u,Math.atan2(dy,dx),0,7);sx.fill();
  for(const[a,b,c,d]of[[11,13,15,19],[12,14,16,20]]){if(lm[b].v>.4){li(.115,a,b);if(lm[c].v>.4){li(.085,b,c);li(.095,c,d)}}}
  for(const[a,b,c,d,e]of[[23,25,27,31,29],[24,26,28,32,30]]){if(lm[b].v>.4){li(.175,a,b);if(lm[c].v>.4){li(.115,b,c);li(.09,c,e,d)}}}}
 const q=sx.getImageData(0,0,w,h).data,o=hazMasc(w,h);for(let i=0;i<o.length;i++)o[i]=q[i*4];mascara.needsUpdate=true;U.uMaskOn.value=1}
// ---------- ¿qué está viendo la cámara?
const pt=p=>({x:p.x,y:p.y,z:p.z,v:p.visibility??1}),dist=(a,b)=>Math.hypot((a.x-b.x)*fw,(a.y-b.y)*fh),menor=()=>Math.min(fw,fh);
function corre(n,modo,lee){const q=det[n];if(!q)return;if(q.m!==modo){q.d.setOptions({runningMode:modo});q.m=modo}if(modo==='IMAGE'){const r=n==='cuerpo'?q.d.detect(chico,lee):lee(q.d.detect(chico))}else{sello=Math.max(sello+1,performance.now());if(n==='cuerpo')q.d.detectForVideo(chico,sello,lee);else lee(q.d.detectForVideo(chico,sello))}}
function miraMano(modo,min){let o=null;corre('mano',modo,q=>{let mejor=min;(q.landmarks||[]).forEach((l,i)=>{const t=Math.max(dist(l[0],l[9]),dist(l[5],l[17])*1.25)/menor();const dentro=l.filter(p=>p.x>-.05&&p.x<1.05&&p.y>-.05&&p.y<1.05).length;if(t>mejor&&dentro>=13){mejor=t;const et=(q.handedness||q.handednesses)[i][0].categoryName;o={tipo:'mano',t,lm:l.map(pt),w:q.worldLandmarks[i].map(pt),derecha:et==='Right'}}})});return o}
function miraCara(modo,min){let o=null;corre('cara',modo,q=>{const l=q.faceLandmarks?.[0];if(!l)return;const t=dist(l[10],l[152])/fh;if(Math.max(t,dist(l[234],l[454])/fw*.8)>min)o={tipo:'cara',t,lm:l.map(pt)}});return o}
function miraCuerpo(modo){let o=null;corre('cuerpo',modo,q=>{const l=q.landmarks?.[0];if(!l){return}const p=l.map(pt),V=i=>p[i].v,en=i=>p[i].x>-.08&&p[i].x<1.08&&p[i].y>-.08&&p[i].y<1.08;const hom=Math.min(V(11),V(12)),cad=(V(23)+V(24))/2;const ty=dist({x:(p[11].x+p[12].x)/2,y:(p[11].y+p[12].y)/2},{x:(p[23].x+p[24].x)/2,y:(p[23].y+p[24].y)/2});
  // un cuerpo de verdad: hombros visibles, y además la cara o la cintura dentro del cuadro
  if(hom>.6&&(en(11)||en(12))&&ty>menor()*.14&&(V(0)>.6&&en(0)||cad>.6&&(en(23)||en(24)))){o={tipo:'cuerpo',lm:p,w:q.worldLandmarks[0].map(pt),mk:null};const mk=q.segmentationMasks?.[0];if(mk&&!sinMasc)try{o.mk=mk.getAsFloat32Array();o.mw=mk.width;o.mh=mk.height}catch{sinMasc=true}}});return o}
let vuelta=0,dudas=0,faltas=0;
function acepta(o){if(!o)return false;const nuevo=E.obj!==o.tipo;E.obj=o.tipo;lm=o.lm;mundo=o.w||null;E.visto=performance.now();E.hay=true;faltas=0;E.nuevo=true;
 if(o.tipo==='mano'){if(nuevo){E.derecha=o.derecha;E.voto=0}else{E.voto=(E.voto||0)+(o.derecha===E.derecha?-1:1);E.voto=Math.max(0,E.voto);if(E.voto>5){E.derecha=o.derecha;E.voto=0;Rm.reset()}}}
 if(nuevo){R.reset();Rc.reset();Rm?.reset();const n=o.tipo==='mano'?'mano':'cuerpo';if(n!==set){for(const m of marcas)m.fuera=1;marcas=[];if(E.sel)cierra();usa(n);modo(E.modo)}E.lupa=E.lupaDe[o.tipo];$('blupa').setAttribute('aria-pressed',E.lupa);pinta()}
 if(o.tipo==='cuerpo'&&o.mk){const f=o.mk,mw=o.mw,mh=o.mh,cx=(lm[11].x+lm[12].x+lm[23].x+lm[24].x)/4,cy=(lm[11].y+lm[12].y)*.35+(lm[23].y+lm[24].y)*.15;if(f[Math.round(Math.min(.99,Math.max(0,cy))*(mh-1))*mw+Math.round(Math.min(.99,Math.max(0,cx))*(mw-1))]>.3){const d=hazMasc(mw,mh);for(let i=0;i<f.length;i++)d[i]=f[i]*255;mascara.needsUpdate=true;U.uMaskOn.value=1;fallos=0;return true}if(++fallos>12)sinMasc=true}
 silueta(o.tipo,lm);return true}
function captura(img){const k=512/Math.max(fw,fh),w=Math.round(fw*k),h=Math.round(fh*k);if(chico.width!==w||chico.height!==h){chico.width=w;chico.height=h}cc.drawImage(img,0,0,w,h)}
function analiza(img,modo){captura(img);
 if(modo==='IMAGE'){const m=miraMano(modo,.2);if(m)return acepta(m);const c=miraCuerpo(modo),f=miraCara(modo,.34);return acepta(f&&(!c||f.t>.42)?f:c)||acepta(miraCara(modo,.12))||acepta(miraMano(modo,.08))}
 vuelta++;let o=null;const ob=E.obj;
 // si ya sabe qué ve, lo sigue; cada tanto mira si apareció algo más cerca
 if(ob==='mano')o=miraMano(modo,.10);
 else if(ob==='cara'){o=(vuelta%6===0&&miraMano(modo,.2))||miraCara(modo,.26)}
 else if(ob==='cuerpo'){o=(vuelta%5===0&&miraMano(modo,.2))||(vuelta%7===0&&miraCara(modo,.42))||miraCuerpo(modo)}
 else{const turno=vuelta%4;o=turno===1?miraCuerpo(modo):turno===3?miraCara(modo,.34):miraMano(modo,.13);if(o?.tipo==='cuerpo'){if(++dudas<2){E.hay=false;return}}else if(turno===1)dudas=0}
 if(o){dudas=0;acepta(o)}else if(ob){E.hay=false;if(performance.now()-E.visto>800){E.obj=null;faltas=0;pinta()}}else E.hay=false}
// ---------- otras partes, de cerca: la persona elige cuál y la app la sigue
const PARTES={hombro:{sg:[1,3],t:'Hombro',c:[.15,1.39],r:.13},brazo:{sg:[3,4,5],t:'Brazo y codo',c:[.19,1.17],r:.15},antebrazo:{sg:[3,4,5],t:'Antebrazo',c:[.235,1.0],r:.14},pecho:{t:'Pecho',c:[0,1.30],r:.19},abdomen:{t:'Abdomen',c:[0,1.09],r:.19},espalda:{t:'Espalda',c:[0,1.22],r:.24,yaw:Math.PI},cadera:{t:'Cadera',c:[0,.93],r:.2},muslo:{sg:[2,9,10],t:'Muslo',c:[.085,.69],r:.17},rodilla:{sg:[9,10,11],t:'Rodilla',c:[.073,.465],r:.12},pierna:{sg:[9,10,11],t:'Pantorrilla',c:[.07,.27],r:.15,yaw:Math.PI},pie:{sg:[10,11],t:'Pie',c:[.085,.05],r:.12,yaw:-.75,pitch:.35}};
const seg=new Seguidor();let gris=null;
function parte(p){E.parte=p;$('hoja').hidden=true;E.fijo=false;faltas=0;if(p==='auto'){E.obj=null;E.g=null;E.hay=false;E.presencia=0;lm=null}else{const q=PARTES[p];E.obj='guia';E.g={u:.5,v:.44,s:1,rol:0,yaw:q.yaw||0,pitch:q.pitch||0};E.hay=true;lm=null;if(set!=='cuerpo')usa('cuerpo');cierra();modo(E.modo);E.lupa=E.lupaDe.guia;$('blupa').setAttribute('aria-pressed',E.lupa);E.lx=.5;E.ly=.44}pinta()}
function aGris(img){captura(img);const k=176/Math.max(fw,fh),w=Math.round(fw*k),h=Math.round(fh*k);if(sc_.width!==w||sc_.height!==h){sc_.width=w;sc_.height=h}sx.filter='blur(.6px)';sx.drawImage(chico,0,0,w,h);const d=sx.getImageData(0,0,w,h).data,g=new Float32Array(w*h);for(let i=0;i<g.length;i++)g[i]=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11;return{g,w,h}}
function fijar(){if(E.fijo){E.fijo=false;pinta();return}const f=aGris(video),q=rect(),r=Math.min(E.W*.36,E.H*.24)/q.w*f.w;const n=seg.inicia(f.g,f.w,f.h,E.g.u*f.w,E.g.v*f.h,r);if(n<8){aviso('Necesito un poco más de luz para seguirla.');setTimeout(()=>aviso(''),2500);return}E.fijo=true;E.perd=0;pinta()}
function sigue(){const f=aGris(video),g=E.g,cx=g.u*f.w,cy=g.v*f.h;const t=seg.paso(f.g,f.w,f.h,cx,cy);if(!t){if(++E.perd>6){E.fijo=false;aviso('La perdí. Acomódala y toca Fijar otra vez.');setTimeout(()=>aviso(''),2500);pinta()}return}E.perd=0;g.u=(t.a*cx-t.b*cy+t.tx)/f.w;g.v=(t.b*cx+t.a*cy+t.ty)/f.h;const esc=Math.hypot(t.a,t.b);g.s=Math.max(.35,Math.min(4,g.s*esc));seg.r*=esc;g.rol+=Math.atan2(t.b,t.a);if(g.u<-.1||g.u>1.1||g.v<-.1||g.v>1.1){E.fijo=false;pinta()}}
// cartel que dice qué está reconociendo
function pinta(){const b=$('quever');b.hidden=E.vista!=='camara'&&E.vista!=='foto';const n=E.obj==='guia'?PARTES[E.parte]?.t:E.obj==='mano'?(E.derecha?'Mano derecha':'Mano izquierda'):E.obj==='cara'?'Cabeza y cara':E.obj==='cuerpo'?'Cuerpo':'Buscando…';if(b.querySelector('span').textContent!==n)b.querySelector('span').textContent=n;b.classList.toggle('ok',!!E.obj);$('guia').hidden=E.obj!=='guia'||E.vista!=='camara'||!!E.sel;$('gfija').textContent=E.fijo?'Soltar':'Fijar aquí';$('gfija').classList.toggle('on',E.fijo);$('glado').hidden=!PARTES[E.parte]?.c[0]}
function sinCamara(t){aviso('');$('icam').textContent='Intentar otra vez';$('sct').textContent=t;$('sincam').hidden=false}
async function camara(){aviso('Abriendo la cámara…');$('icam').textContent='Abriendo la cámara…';const espera=setTimeout(()=>sinCamara('La cámara no responde. Si ves un aviso, toca Permitir.'),9000);try{flujo?.getTracks().forEach(t=>t.stop());
  flujo=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:E.frontal?'user':'environment'},width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30}}})}
 catch(e){clearTimeout(espera);ir('inicio');sinCamara(e?.name==='NotFoundError'?'No encontré una cámara en este aparato.':'La cámara en vivo está bloqueada aquí.');return}
 clearTimeout(espera);$('sincam').hidden=true;$('icam').textContent='Usar la cámara';
 video.srcObject=flujo;await video.play();fw=video.videoWidth;fh=video.videoHeight;lm=null;E.obj=E.parte==='auto'?null:E.obj;ponTextura(video);ir('camara');E.presencia=0;pinta();if(!det.mano)aviso('Preparando el reconocimiento…');detectores().catch(()=>aviso('No pude cargar el reconocimiento. Revisa tu internet y vuelve a entrar.'))}
async function foto(f){const u=URL.createObjectURL(f);const im=new Image();im.src=u;await im.decode();const k=Math.min(1,2000/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);fuente=c;fw=c.width;fh=c.height;lm=null;E.obj=null;E.parte='auto';ponTextura(c);U.uMaskOn.value=0;ir('foto');aviso('Mirando la foto…');await detectores();await new Promise(r=>setTimeout(r,30));analiza(c,'IMAGE');E.lupa=false;$('blupa').setAttribute('aria-pressed',false);pinta();aviso(E.obj?'':'No reconocí ninguna parte del cuerpo en esta foto. Prueba con otra más clara.')}
function para(){flujo?.getTracks().forEach(t=>t.stop());flujo=null;video.srcObject=null}
// ---------- pantallas
function ir(v){E.vista=v;const s=v!=='inicio';$('inicio').hidden=s;$('arriba').hidden=$('modos').hidden=!s;E.z=1;E.px=E.py=0;E.pausa=false;pausa(false);cierra();$('bpausa').hidden=$('bgira').hidden=v!=='camara';$('blupa').hidden=v==='3d';if(v!=='camara')para();U.uMaskOn.value=v==='camara'||v==='foto'?U.uMaskOn.value:0;E.lx=.5;E.ly=.44;if(v==='3d'||v==='inicio'){E.yaw=-.35;E.pitch=.04}if(v==='3d'||v==='inicio'){if(set!=='cuerpo')usa('cuerpo');E.obj=null;E.parte='auto'}if(v==='camara')E.lupa=true;$('hoja').hidden=true;$('quever').hidden=true;$('guia').hidden=true;vis.fill(1);$('blupa').setAttribute('aria-pressed',E.lupa);aviso('');modo(v==='inicio'?'organos':E.modo)}
function aviso(t){const a=$('aviso');if(a.textContent!==t)a.textContent=t;a.hidden=!t}
let tanda=0;
async function modo(m){E.modo=m;const id=++tanda;for(const b of $('modos').children)b.setAttribute('aria-pressed',b.dataset.m===m);for(const b of $('modos').children)b.hidden=set==='mano'&&!MODOS_MANO[b.dataset.m];const q=MOD();for(const b of $('modos').children)if(q.t===b.textContent)b.setAttribute('aria-pressed',true);
 const falta=Object.keys(q.c).filter(n=>!L[n]);if(falta.length){aviso('Cargando '+q.t.toLowerCase()+'…');await Promise.all(falta.map(capa));if(id!==tanda)return;aviso('')}
 if(E.sel&&!Object.entries(q.c).some(([n,e])=>e&&Object.keys(L[n].anclas).some(a=>a.split('|')[0]===E.sel)))cierra();aplica()}
function aplica(){const q=MOD();for(const n in L){if(!L[n].solido)continue;const c=L[n],e=q.c[n]||0,kp=E.sel?K[E.sel]:q.solo?.[n]?K[q.solo[n]]:-1;c.solido.visible=e===1;c.fantasma.visible=e===2||(e===1&&kp>=0);c.rayos.visible=e===3;c.ids.visible=e===1||e===3;c.solido.own.uKeep.value=kp;c.ids.own.uKeep.value=-1;c.fantasma.own.uKeep.value=e===1?kp:-1;
  c.fantasma.own.uBrillo.value=n==='hueso'?.8:(n==='arteria'||n==='vena')?.5:.42;if(E.obj==='cara')c.fantasma.own.uBrillo.value*=.5;if(E.sel)c.fantasma.own.uBrillo.value*=n==='hueso'?.55:.3;c.rayos.own.uBrillo.value=n==='hueso'?.95:.8;
  if(e===3&&E.sel&&Object.keys(c.anclas).some(a=>a.split('|')[0]===E.sel)){c.solido.visible=true;c.solido.own.uKeep.value=K[E.sel]}
  if(e===2&&E.sel&&Object.keys(c.anclas).some(a=>a.split('|')[0]===E.sel)){c.solido.visible=true;c.solido.own.uKeep.value=K[E.sel]}}
 U.uRx.value=q.rx||0;U.uPulso.value=E.modo==='sangre'?1:.55;G.o3.visible=(E.modo==='sangre'||E.modo==='organos'||set==='mano'&&E.modo==='completo')&&(!E.sel||E.sel==='corazon'||VASOS.has(E.sel))}
for(const m in MODOS){const b=document.createElement('button');b.textContent=MODOS[m].t;b.dataset.m=m;b.onclick=()=>{modo(m);b.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'})};$('modos').append(b)}
// ---------- qué se ve y qué se toca
const RW=96;let rt=null,pix=null,rh=1;
function idsDe(){const h=Math.round(RW*E.H/E.W);if(!rt||rh!==h){rt?.dispose();rh=h;rt=new T.WebGLRenderTarget(RW,h,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});pix=new Uint8Array(RW*h*4)}
 const d=U.uDpr.value;U.uDpr.value=RW/E.W;const keep=[];for(const n in L){keep.push([L[n].ids,L[n].ids.visible]);const q=MOD();if(q.solo?.[n])L[n].ids.own.uKeep.value=-1}
 r.setRenderTarget(rt);r.setClearColor(0,0);r.clear();r.render(esId,cam);r.readRenderTargetPixels(rt,0,0,RW,h,pix);r.setRenderTarget(null);U.uDpr.value=d}
const leeId=(x,y)=>{const a=Math.round(x/E.W*RW),b=rh-1-Math.round(y/E.H*rh);if(a<0||b<0||a>=RW||b>=rh)return null;const i=(b*RW+a)*4;return pix[i]?[pix[i]-1,Math.round(pix[i+1])]:null};
function piel(a){s3.set(0,0,0);let ve=0;const p=a.p;for(let k=0;k<15;k++){const w=a.w[k];if(!w)continue;ve+=w*vis[k];s3.addScaledVector(v.set(p[0],p[1],p[2]).applyMatrix4(B[k]),w)}return{x:s3.x,y:-s3.y,z:s3.z,ve}}
const med_=document.createElement('canvas').getContext('2d'),anchos={};const anchoEt=(k,sd)=>{const t=etiqueta(k,sd);return anchos[t]??=(med_.font='650 14px Archivo,system-ui,sans-serif',Math.min(med_.measureText(t).width+24,Math.min(E.W*.36,190)))};
let marcas=[];const nodos=new Map();
function elige(){if(E.vista==='inicio'||!(E.vista==='3d'||E.presencia>.5)){marcas=[];return}idsDe();const q=MOD();const cuenta=new Map();
 for(let y=0;y<rh;y++)for(let x=0;x<RW;x++){const i=(y*RW+x)*4;if(!pix[i])continue;const c=(pix[i]-1)+'|'+pix[i+1];let m=cuenta.get(c);if(!m)cuenta.set(c,m={n:0,x:0,y:0});m.n++;m.x+=x;m.y+=y}
 const cand=[];const lens=U.uLens.value;for(const[c,m]of cuenta){let[k,sd]=c.split('|').map(Number);const key=meta.keys[k];if(q.solo?.organo&&L.organo.anclas[key+'|'+sd]&&key!=='corazon')continue;if(E.sel&&key!==E.sel)continue;const pr=q.p.indexOf(key);if(pr<0&&!E.sel)continue;if(m.n<4)continue;
  // punto real de la pieza más cercano a su centro visible
  const mx=m.x/m.n,my=m.y/m.n;let bd=1e9,bx=0,by=0;for(let y=0;y<rh;y++)for(let x=0;x<RW;x++){const i=(y*RW+x)*4;if(pix[i]===k+1&&pix[i+1]===sd){const d=(x-mx)**2+(y-my)**2;if(d<bd){bd=d;bx=x;by=y}}}
  cand.push({c:key+'|'+sd,key,sd,x:(bx+.5)/RW*E.W,y:(rh-by-.5)/rh*E.H,s:pr*1-Math.min(8,Math.log2(m.n)*1.6)-(marcas.some(z=>z.c===key+'|'+sd)?2.5:0)})}
 const vv=E.vista==='camara'&&!E.sel?cand.filter(m=>m.y<E.H-125&&m.y>112):[];if(vv.length>=2){cand.length=0;cand.push(...vv)}cand.sort((a,b)=>a.s-b.s);const n=E.sel?2:(set==='mano'||E.H<700?6:8);const usados=new Set(),out=[];for(const m of cand){if(usados.has(m.key))continue;const A=ancla(m.c);if(!A)continue;if(!E.sel&&out.some(z=>Math.hypot(z.x-m.x,z.y-m.y)<34))continue;const wa=anchoEt(m.key,m.sd)+26,ci=m.x>wa,cd=m.x<E.W-wa;if(!ci&&!cd)continue;m.ci=ci;m.cd=cd;usados.add(m.key);
  const P=piel(A);m.A=A;m.ox=m.x-P.x;m.oy=m.y-P.y;out.push(m);if(out.length>=n)break}
 // reparte a izquierda y derecha
 out.sort((a,b)=>a.x-b.x);const mitad=Math.ceil(out.length/2);out.forEach((m,i)=>{const an=marcas.find(z=>z.c===m.c);m.izq=an&&Math.abs(m.x-E.W/2)<E.W*.12?an.izq:i<mitad;if(m.izq&&!m.ci)m.izq=false;else if(!m.izq&&!m.cd)m.izq=true});marcas=out}
const ancla=c=>{for(const n in L)if(MOD().c[n]&&L[n].anclas[c])return L[n].anclas[c]};
function dibujaMarcas(dt){const lados=[marcas.filter(m=>m.izq),marcas.filter(m=>!m.izq)];const top=E.vista==='3d'?74:78,bot=E.H-(E.sel?E.H*.5:92);let svg='';const vivos=new Set();
 for(const l of lados){for(const m of l){const P=piel(m.A);m.X=P.x+m.ox;m.Y=P.y+m.oy}l.sort((a,b)=>a.Y-b.Y);const paso=46;let y=top;const Y=l.map(m=>{y=Math.max(y,m.Y-18);const r=y;y+=paso;return r});let sobra=(Y.at(-1)??0)+40-bot;if(sobra>0)for(let i=Y.length-1;i>=0;i--){const lim=i===Y.length-1?bot-40:Y[i+1]-paso;Y[i]=Math.min(Y[i],lim)}
  l.forEach((m,i)=>{vivos.add(m.c);let e=nodos.get(m.c);if(!e){const b=document.createElement('button');b.className='et';b.textContent=etiqueta(m.key,m.sd);b.onclick=ev=>{ev.stopPropagation();abre(m.key,m.sd)};$('etiquetas').append(b);e={b,w:b.offsetWidth,h:b.offsetHeight,y:Y[i]};nodos.set(m.c,e)}
   e.b.classList.toggle('sel',E.sel===m.key);e.y+=(Y[i]-e.y)*Math.min(1,dt*12);const x=m.izq?10:E.W-10-e.w;e.b.style.transform=`translate(${x.toFixed(1)}px,${e.y.toFixed(1)}px)`;
   const x0=m.izq?x+e.w:x,y0=e.y+e.h/2,x1=m.X,y1=m.Y,dx=x1-x0,dy=y1-y0,d=Math.hypot(dx,dy)||1;const ux=dx/d,uy=dy/d,a=9;if((m.izq?dx:-dx)<4)return;
   const fx=x1-ux*2,fy=y1-uy*2;const pt=`M${x0.toFixed(1)} ${y0.toFixed(1)}L${(fx-ux*6).toFixed(1)} ${(fy-uy*6).toFixed(1)}`,fl=`M${fx.toFixed(1)} ${fy.toFixed(1)}L${(fx-ux*a-uy*4.6).toFixed(1)} ${(fy-uy*a+ux*4.6).toFixed(1)}L${(fx-ux*a+uy*4.6).toFixed(1)} ${(fy-uy*a-ux*4.6).toFixed(1)}Z`;
   svg+=`<path d="${pt}" stroke="#000" stroke-opacity=".5" stroke-width="4.5"/><path d="${fl}" fill="#fff" stroke="#000" stroke-opacity=".45" stroke-width="2" paint-order="stroke"/><path d="${pt}" stroke="#fff" stroke-width="2"/>`})}
 for(const[c,e]of nodos)if(!vivos.has(c)){e.b.remove();nodos.delete(c)}$('lineas').innerHTML=svg}
// ---------- ficha
let voz=null;window.claude?.use?.('tts').then(t=>{voz=t}).catch(()=>{});let hablando=false;
const calla=()=>{hablando=false;$('foir').textContent='Escuchar';try{voz?.stop()}catch{}try{speechSynthesis.cancel()}catch{}};
function abre(k,sd){calla();const f=FICHAS[k];if(!f)return;E.sel=k;E.selLado=sd;$('fn').textContent=nombre(k,sd);$('fl').textContent=f.l;$('ff').textContent=f.f;$('fd').textContent=f.d;const d=$('fm');d.replaceChildren();for(const[t,x]of[['Función',f.f],['Dónde está',f.u],['Irrigación',f.i],['Inervación',f.v],['En la clínica',f.c]]){const a=document.createElement('dt'),b=document.createElement('dd');a.textContent=t;b.textContent=x;d.append(a,b)}
 nivel(E.nivel);$('ficha').classList.add('ve');$('ficha').scrollTop=0;$('modos').hidden=true;if(k==='corazon'&&!E.son)late(true,true);aplica();if(E.vista==='camara'&&!E.pausa){pausa(true);E.auto=true}$('guia').hidden=true;if((E.vista==='foto'||E.vista==='camara')&&E.obj!=='guia'&&E.py0===undefined){const a=ancla(k+'|'+sd);if(a){E.py0=E.py;E.py+=E.H*.25-piel(a).y;E.zAnt=0}}marcas=[];sig=0}
function cierra(){if(E.sel===null&&!$('ficha').classList.contains('ve'))return;calla();E.sel=null;$('ficha').classList.remove('ve');$('modos').hidden=E.vista==='inicio';if(autoSon)late(false);if(E.py0!==undefined){E.py=E.py0;E.py0=undefined;E.zAnt=0}if(E.auto){E.auto=false;pausa(false)}aplica();pinta();marcas=[];sig=0}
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
$('volver').onclick=()=>ir('inicio');$('bgira').onclick=()=>{E.frontal=!E.frontal;camara()};$('quever').onclick=()=>{$('hoja').hidden=!$('hoja').hidden};$('hoja').onclick=e=>{if(e.target===$('hoja'))$('hoja').hidden=true};$('gfija').onclick=fijar;$('glado').onclick=()=>{E.lado*=-1;marcas=[]};for(const[p,t]of[['auto','Automático'],...Object.entries(PARTES).map(([k,q])=>[k,q.t])]){const b=document.createElement('button');b.textContent=t;b.onclick=()=>parte(p);$('partes').append(b)}
$('blupa').onclick=()=>{E.lupa=!E.lupa;if(E.obj)E.lupaDe[E.obj]=E.lupa;$('blupa').setAttribute('aria-pressed',E.lupa);marcas=[]};$('bson').onclick=()=>late(!E.son);
function pausa(x){E.pausa=x;$('bpausa').setAttribute('aria-pressed',x);$('bpausa').lastChild.textContent=x?'Seguir':'Congelar'}$('bpausa').onclick=()=>pausa(!E.pausa);
const dedos=new Map();let mov=0,pin=0,cen=null;
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);dedos.set(e.pointerId,{x:e.clientX,y:e.clientY});if(dedos.size===1)mov=0;pin=0};
cv.onpointermove=e=>{const d=dedos.get(e.pointerId);if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;d.x=e.clientX;d.y=e.clientY;mov+=Math.hypot(dx,dy);
 if(dedos.size===2){const[a,b]=[...dedos.values()],q=Math.hypot(a.x-b.x,a.y-b.y),c={x:(a.x+b.x)/2,y:(a.y+b.y)/2};mov+=9;const an=Math.atan2(b.y-a.y,b.x-a.x);if(E.obj==='guia'){if(pin){const q0=rect();E.g.s=Math.max(.35,Math.min(4,E.g.s*q/pin));let da=an-E.ang;if(da>Math.PI)da-=2*Math.PI;if(da<-Math.PI)da+=2*Math.PI;E.g.rol+=da;E.g.u+=(E.frontal?-1:1)*(c.x-cen.x)/q0.w;E.g.v+=(c.y-cen.y)/q0.h}E.ang=an;pin=q;cen=c;return}if(pin){const f=q/pin;const z0=E.z;E.z=Math.max(E.vista==='3d'?.7:1,Math.min(6,E.z*f));const g=E.z/z0;E.px=(E.px+E.W/2-c.x)*g+c.x-E.W/2+(c.x-cen.x);E.py=(E.py+E.H/2-c.y)*g+c.y-E.H/2+(c.y-cen.y);if(E.z<=1&&E.vista!=='3d')E.px=E.py=0}pin=q;cen=c;return}
 if(mov<7)return;if(E.vista==='3d'||E.vista==='inicio'){E.yaw+=dx*.009;E.pitch=Math.max(-1.2,Math.min(1.2,E.pitch+dy*.006));E.toco=performance.now()}else if(E.obj==='guia'){E.g.yaw+=dx*.009;E.g.pitch=Math.max(-1.4,Math.min(1.4,E.g.pitch+dy*.007))}else if(E.lupa){E.lx=Math.max(.1,Math.min(.9,E.lx+dx/E.W));E.ly=Math.max(.12,Math.min(.82,E.ly+dy/E.H))}else if(E.z>1){E.px+=dx;E.py+=dy}};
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
 else{const esV=E.vista==='camara',algo=det.mano||det.cuerpo;if(esV&&!E.pausa&&video.readyState>=2&&video.currentTime!==ultVideo){ultVideo=video.currentTime;if(video.videoWidth!==fw||video.videoHeight!==fh){fw=video.videoWidth;fh=video.videoHeight;ponTextura(video)}
   if(E.obj==='guia'){if(E.fijo)sigue()}else if(algo)analiza(video,'VIDEO');tex.needsUpdate=true}
  const q=rect();U.uHay.value=1;U.uVid.value.set(q.x,q.y,q.w,q.h);const esp=esV&&E.frontal;U.uMir.value=esp?1:0;const guia=E.obj==='guia';const listo=guia||lm&&E.obj&&(E.hay||performance.now()-E.visto<600);E.presencia+=((listo?1:0)-E.presencia)*(forzado?1:Math.min(1,dt*9));U.uAct.value=E.presencia;const eje=esp?2*q.x+q.w:null;
  if(guia){const g=E.g,p=PARTES[E.parte],rad=Math.min(E.W*.44,E.H*.29),base=rad/p.r*E.z*(esV?1:1);const cx=p.c[0]*E.lado,x=q.x+g.u*q.w,y=q.y+g.v*q.h;R.neutro(B,vis,0,0,base*g.s,g.yaw*(p.c[0]&&E.lado<0?-1:1),g.pitch,p.c[1]);const pre=new T.Matrix4().makeTranslation(x,-y,0).multiply(new T.Matrix4().makeRotationZ(-g.rol));const c0=new T.Matrix4().makeTranslation(-cx,0,0);for(const b of B){b.multiply(c0);b.premultiply(pre);if(esp)b.premultiply(new T.Matrix4().makeTranslation(eje,0,0).multiply(new T.Matrix4().makeScale(-1,1,1)))}if(p.sg){vis.fill(0);for(const i of p.sg)vis[i>2&&E.lado<0?i+3:i]=1}U.uEsc.value=base*g.s;U.uMaskOn.value=0;E.lx=(esp?eje-x:x)/E.W;E.ly=y/E.H;E.radio=rad*g.s*1.0}
  else if(lm&&E.obj&&(E.nuevo||!esV||E.pausa||E.zAnt!==E.z||E.py!==E.pyA)){const P=lm.map(p=>({x:q.x+p.x*q.w,y:q.y+p.y*q.h,z:p.z*q.w,v:p.v})),quieto=E.pausa||!esV,d2=quieto?1:Math.max(dt,.016);
   if(E.obj==='mano'){if(quieto)Rm.reset();vis.fill(1);U.uEsc.value=Rm.ajustar(B,P,mundo,E.derecha,d2,q.w,eje)}else if(E.obj==='cara'){if(quieto)Rc.reset();U.uEsc.value=Rc.ajustar(B,vis,P,d2,q.w,eje)}else{if(quieto)R.reset();U.uEsc.value=R.ajustar(B,vis,P,mundo,d2,q.w,eje)}E.nuevo=false;E.zAnt=E.z;E.pyA=E.py}
  const rad=E.lupa?guia?E.radio:Math.min(E.W*.40,E.H*.29):1e5;U.uLens.value.set(E.lx*E.W,E.ly*E.H,E.lupa?rad:1e5,0);const a=$('aro');a.hidden=!E.lupa;if(E.lupa){a.style.width=a.style.height=rad*2+'px';a.style.transform=`translate(${E.lx*E.W-rad}px,${E.ly*E.H-rad}px)`}
  if(esV&&algo&&!E.sel){if(guia)aviso(E.fijo?'':'Pon la parte dentro del círculo. Gira con un dedo, ajusta con dos, y toca Fijar.');else if(!listo)aviso('Apunta a una mano, a la cara o al cuerpo.');else if(E.obj==='cuerpo'&&Math.min(lm[11].v,lm[12].v)<.4)aviso('Aléjate un poco para ver los hombros.');else aviso('')}}
 const ver=!enV||E.presencia>.5;es.visible=ver;if(ver&&G.o3.visible)G.mueve(dt,fase);
 r.setClearColor(0x0b0809,1);r.clear();r.render(esF,cam);if(ver){r.clearDepth();r.render(es,cam)}
 if(ms>sig||forzado){sig=ms+420;elige()}dibujaMarcas(forzado?1:dt);
 // si el teléfono va lento, baja un poco la nitidez
 if(!forzado){cuadros++;lento+=dt;if(cuadros===50){if(lento/50>.042&&dpr>1){dpr=Math.max(1,dpr-.35);mide()}cuadros=0;lento=0}}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)calla();else if(E.vista==='camara'&&flujo&&!E.pausa)video.play().catch(()=>{})});
await Promise.all(['hueso','organo','arteria','vena'].map(capa));$('carga').hidden=true;for(const i of['icam','ifoto','i3d'])$(i).disabled=false;await modo('organos');
window.porDentro={E,M,paso,ir,modo,abre,cierra,foto,parte,fijar,seg,get B(){return B}};
if(!window.__quieto)r.setAnimationLoop(t=>paso(t));
SETS.cuerpo.capa('musculo').catch(()=>{});
