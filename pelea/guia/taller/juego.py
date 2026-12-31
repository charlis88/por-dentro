# Trueno para el juego: el mismo robot, liviano. Cada pieza sale en su lugar, con color, brillo y sombra de rincón guardados en cada punto.
import sys, json, struct; sys.path.insert(0,'/home/claude/trueno')
import h, robot as r
from h import *
from mathutils.bvhtree import BVHTree
import mathutils
K=float(sys.argv[2]) if len(sys.argv)>2 else 1
_lat,_tubo=h.lat,h.tubo
def lat(perfil,ma,m=Matrix(),n=48,bisel=0,nom='t',cierra=False):
    R_=max(abs(p[0]) for p in perfil)*m.to_scale().x; return _lat(perfil,ma,m,max(6,min(n,int((9+24*min(1,R_)**.7)*K))) if n>6 else n,0,nom,cierra)
def tubo(pts,ra,ma='mang',n=14,s=14,cerr=False,aros=0,am=.18,nom='m',tapa=True,suaviza=True):
    n=max(4,int((4.6+ra*22)*K**.5)); n=min(n,12)
    if aros:
        C=curva(pts,5); L=sum((b-a).length for a,b in zip(C,C[1:])); N=max(4,int(L/(aros*2.1))); Q=[]; ac=[0]
        for a,b in zip(C,C[1:]): ac.append(ac[-1]+(b-a).length)
        for i in range(N*2+1):
            d=L*i/(N*2); j=max(0,min(len(C)-2,int(np.searchsorted(ac,d))-1)); f=(d-ac[j])/max(1e-9,ac[j+1]-ac[j]); Q.append(C[j].lerp(C[j+1],f))
        o=_tubo(Q,ra,ma,min(n,7),1,cerr,0,am,'corr',tapa,False); W=min(n,7)
        for i in range(len(Q)):
            if i%2: 
                for k in range(W): v=o.data.vertices[i*W+k]; v.co=Q[i]+(v.co-Q[i])*.80
        return o
    if len(pts)>40 and not suaviza: pts=pts[::2] # resortes
    if s<=3 and len(pts)>24: pts=pts[::max(1,int(len(pts)/22))]; s=1
    elif s==1: pass
    else: s=max(3,int(s*.36))
    return _tubo(pts,ra,ma,n,s,cerr,0,am,nom,tapa,suaviza)
for M_ in (h,r): M_.lat=lat; M_.tubo=tubo
_rem=h.remache
def remache(c,d,r=.04): m,_=eje(c,c+d.normalized()); _lat([(r,0),(r*.72,r*.55),(0,r*.75)],'acero2',m,6)
def perno(c,d,r=.055,ma='acero2'): m,_=eje(c,c+d.normalized()); _lat([(r*1.5,0),(r*1.5,.018),(r,.018),(r*.92,r*.9),(0,r*.9)],ma,m,6)
def rueda(c,ax,rol=0,r=1.2,w=.86):
    q=ax.normalized().to_track_quat('Z','Y').to_matrix().to_4x4(); m=Matrix.Translation(c)@q@Matrix.Rotation(rol,4,'Z')@Matrix.Scale(r,4); W=w/r/2
    pf=[(.60,W*.86),(.66,W*1.0),(.70,W*1.045),(.705,W*1.07),(.72,W*1.04),(.82,W*1.05),(.90,W*1.0),(.955,W*.92),(.985,W*.80)]
    for z in(.62,.20,-.20,-.62): pf+=[(1.0-.012*z*z,W*(z+.06)),(.968,W*(z+.045)),(.968,W*(z-.045)),(1.0-.012*z*z,W*(z-.06))]
    pf+=[(.985,-W*.80),(.955,-W*.92),(.82,-W*1.05),(.64,-W*.98),(.60,-W*.86)]
    n=60; ve=[];fa=[];k=len(pf)
    for i in range(n):
        a=i/n*2*PI
        for R_,z in pf:
            if R_>.975 and abs(z/W)>.60 and i%2: R_-=.022
            ve.append(m@V((R_*math.cos(a),R_*math.sin(a),z)))
    for i in range(n):
        for j in range(k-1): fa.append((i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+j+1,i*k+j+1))
    obj('goma',ve,fa,'goma',ang=28)
    _lat([(.60,W*.90),(.637,W*1.01),(.630,W*1.065),(.60,W*1.03),(.575,W*.80)],'cromo',m,56); _lat([(.575,W*.82),(.55,W*.60),(.55,-W*.05),(0,-W*.12)],'osc',m,32); _lat([(0,-W*.8),(.60,-W*.88)],'negro',m,20)
    for i in range(5):
        a=i/5*2*PI; ve=[];fa=[]; N=6; K_=8
        for j in range(N+1):
            t=j/N; rr=.12+t*.45; an=.066+.062*math.sin(PI*min(1,.12+t*.80)); al=.075*(1-.35*t); z=W*(.70-.16*t**1.6+.10*math.sin(t*PI))
            for q_ in range(K_): b=q_/K_*2*PI; ve.append(m@(Matrix.Rotation(a,4,'Z')@V((rr,an*math.cos(b),z+al*math.sin(b)))))
        for j in range(N):
            for q_ in range(K_): fa.append((j*K_+q_,j*K_+(q_+1)%K_,(j+1)*K_+(q_+1)%K_,(j+1)*K_+q_))
        obj('brazo',ve,fa,'acero2'); b=a+PI/5; perno(m@V((.20*math.cos(b),.20*math.sin(b),W*.70)),(m.to_3x3()@V((0,0,1))),.030*r,'cromo')
    _lat([(.275,W*.30),(.275,W*.60),(.24,W*.72),(.14,W*.76),(.135,W*.98),(.10,W*1.12),(0,W*1.16)],'acero2',m,18)
_caja=h.caja
def caja(c,s,ma,rot=None,bisel=.05,seg=3): return _caja(c,s,ma,rot,bisel if min(s)>.09 else 0,1 if max(s)<.9 else 2)
for M_ in (h,r): M_.remache=remache; M_.perno=perno; M_.rueda=rueda; M_.caja=caja
# detalles que en el teléfono no se ven: menos papelitos en el filtro y menos barras en la parrilla
E='game'
SEG={'pecho':.30,'valance':.16,'capo':.14,'hombrera':.05,'antebrazo':.10,'muslo':.10,'placa':.10,'pantorrilla':.10,'aleta':.10,'casco':.0,'lente':.05,'capellada':.18,'tobillera':.12,'talon':.16,'banda':.22,'l':.30,'parachoques':.40,'tapaval':.15}
DESTINO=[] # (nombre de la pieza del juego, función que dice qué objetos)
def nombra(o,n): o['pz']=n
def todos(): return [o for o in r.todos() if o.type=='MESH']
def corre(f,n):
    a=set(todos()); f(); L=[o for o in todos() if o not in a]
    for o in L: o['pz']=n
    return L
def construye():
    limpia(); r.construye.__globals__['materiales'](); v=r.verde
    v('casco'); v('franjas'); v('hombro'); v('franja1'); v('pie'); v('muslo')
    # --- lado derecho del robot (x negativa) y piezas del centro; el izquierdo se refleja después
    for f,n in ((r.base_cuello,'torso'),(r.hombrera,'tapa'),(r.capo_mitad,'cabina'),(r.brazo,'bra'),(r.rueda_hombro,'rueda2'),(r.cadera,'cadera'),(r.muslo,'mus'),(r.rodilla,'can'),(r.pantorrilla,'nariz'),(r.pie,'pie'),(r.cintura_lado,'cadera')): corre(f,n)
    for o in corre(r.ante,'ponton'):
        k=o.name.split('.')[0]; ma=o.data.materials[0].name; c=sum((V(v.co) for v in o.data.vertices),V())/len(o.data.vertices)
        if k=='corr' or ma in('mang','osc') : o['pz']='cod'
        elif c.y<-.72 or (ma=='cromo' and c.x<-4.2 and c.y<-.6): o['pz']='escape'
    man(); 
    for o in corre(r.cabeza,'cabeza_'): pass
    for o in corre(r.pecho,'cabina'):
        k=o.name.split('.')[0]; zs=[v.co.z for v in o.data.vertices]
        if k=='parachoques' or (o.data.materials[0].name=='cromo' and k=='l' and min(zs)>8.2 and max(zs)<9.05): o['pz']='volante'
        elif k=='valance': o['pz']='volante2'
        elif o.data.materials[0].name=='osc' and k=='caja' and max(zs)-min(zs)>1.2: o['pz']='torso'
    for o in corre(r.cintura,'cadera'): pass
    for o in corre(r.pelvis,'piso'):
        if o.data.materials[0].name=='osc': o['pz']='cadera'
    a=set(todos()); r.motor(); m=Matrix.Translation(V((0,.95,7.36)))@Matrix.Scale(1.17,4)@Matrix.Translation(V((0,-.95,-7.36)))
    for o in todos():
        if o in a: continue
        o.matrix_world=m@o.matrix_world; ma=o.data.materials[0].name; bb=[o.matrix_world@V(q) for q in o.bound_box]; z0=min(q.z for q in bb); y1=max(q.y for q in bb); y0=min(q.y for q in bb); k=o.name.split('.')[0]
        o['pz']='torso' if (k=='corr' or ma=='osc' and k=='caja') else 'cola' if z0>9.95 and k!='corr' else 'zaga' if y0>1.86 else 'motor'
    # reparte piernas: hueso del muslo / placa de afuera; rueda y pantorrilla
    for o in todos():
        k=o.name.split('.')[0]; p=o.get('pz')
        if p=='nariz':
            c=sum((V(v.co) for v in o.data.vertices),V())/len(o.data.vertices)
            if k in('goma','brazo') or (V((-2.35,-.7,3.1))-c).length<.62 and k!='corr' and k not in('aleta','pantorrilla','m','c'): o['pz']='rueda0'
            elif k in('c','corr') or (k=='t' and c.y>-.35): o['pz']='can'
    for o in todos():
        if o.get('pz')=='mus' and o.name.split('.')[0]=='placa': o['pz']='pisoF'
def man():
    a=set(todos()); r.puno(); G=1.32; M0=r.MU+V((.02,-.06,.12)); R_=Matrix.Rotation(.10,3,'Y')@Matrix.Rotation(1.08,3,'Z'); inv=R_.inverted()
    for o in todos():
        if o in a: continue
        c=sum((V(v.co) for v in o.data.vertices),V())/len(o.data.vertices); q=(inv@(c-M0))/G; n='man'
        if q.y<-.52 or (q.y<-.47 and q.z<-.75 and abs(q.x)<.2) : n='pul'
        elif q.z<-.70:
            if o.name.startswith('caja'): n='man'
            elif q.x>.12 and q.z>-1.17+.02 and q.x>.17: n='de3'
            elif q.z<-1.06: n='de2'
            else: n='de1'
        o['pz']=n
PAR={}; _mat=h.mat
def mat(n,col,metal=0,ru=.4,coat=0,franja=None,**k): PAR[n]=[col,metal,ru,coat,franja]; return _mat(n,col,metal,ru,coat,franja,**k)
h.mat=mat
# rayas blancas: planos que cortan la pieza justo en el borde de la pintura. (normal, punto) por banda
def bandas(n):
    x=lambda c,h_,a=0,b=0: [((1,a,b),c-h_),((1,a,b),c+h_)]
    return {'casco':[x(-.02,.19)],'franjas':[x(-.38,.265),x(.38,.265)],'franja1':[x(0,.20)],'pie':[x(-2.41,.25,-.10)],'muslo':[x(-.98+.14*5.5,.055,0,.14)],'hombro':[x(-1.05-2.30*.41,.155*2.30)]}.get(n,[])
S=.33; g=lambda v:(v.y*S,v.z*S,v.x*S)
def saca(sal):
    dg=bpy.context.evaluated_depsgraph_get(); T=[] # triángulos: pieza, 3 puntos, 3 normales, color, (áspero, metal, barniz)
    import time; t0=time.time()
    for o in todos():
        if o.hide_render or o.get('pz') is None: continue
        if o.name.split('.')[0]=='lente': continue
        me=bpy.data.meshes.new_from_object(o.evaluated_get(dg),depsgraph=dg); mw=o.matrix_world; k=o.name.split('.')[0]; ma=o.data.materials[0].name; pz=o['pz']
        bm=bmesh.new(); bm.from_mesh(me); bm.transform(mw); bmesh.ops.triangulate(bm,faces=bm.faces)
        ra=SEG.get(k)
        if ra and len(bm.faces)>150:
            bm.to_mesh(me); bm.free(); q=bpy.data.objects.new('q',me); bpy.context.scene.collection.objects.link(q); d=q.modifiers.new('d','DECIMATE'); d.ratio=min(1,ra*K); d.use_collapse_triangulate=True; bpy.context.view_layer.update(); m2=bpy.data.meshes.new_from_object(q.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(q); bm=bmesh.new(); bm.from_mesh(m2)
        for B in bandas(ma):
            for no,d in B: n=V(no); bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],dist=1e-4,plane_co=n*(d/n.dot(n)),plane_no=n)
        bmesh.ops.triangulate(bm,faces=bm.faces); bmesh.ops.recalc_face_normals(bm,faces=bm.faces) if k not in('hombrera','antebrazo','muslo','placa','pantorrilla','aleta','tobillera','capo') else None
        m3=bpy.data.meshes.new('f'); bm.to_mesh(m3); bm.free()
        for p in m3.polygons: p.use_smooth=True
        m3.set_sharp_from_angle(angle=math.radians(42 if ra else 38)); cn=m3.corner_normals; col,met,ru,coat,_=PAR[ma]
        if ma=='vidrio': col,met,ru,coat=(.62,.66,.68),.55,.10,1
        if ma=='reflector': col,met,ru=(.8,.8,.8),.6,.2
        for p in m3.polygons:
            c=p.center; b=any(B[0][1]<V(B[0][0]).dot(c)<B[1][1] for B in bandas(ma)); cc=(.80,.80,.77) if b else col
            T.append((pz,[m3.vertices[v].co.copy() for v in p.vertices],[cn[l].vector.copy() for l in p.loop_indices],cc,(ru,met,coat),k))
    print('triángulos',len(T),round(time.time()-t0,1))
    LADO={'tapa','bra','rueda2','mus','pisoF','can','nariz','rueda0','pie','ponton','cod','escape','man','de1','de2','de3','pul'}
    F=lambda v:V((-v.x,v.y,v.z)); ve=[];fa=[]
    for pz,P_,*_ in T:
        n=len(ve); ve+=P_; fa.append((n,n+1,n+2))
        n=len(ve); ve+=[F(p) for p in P_]; fa.append((n,n+2,n+1)) # la otra mitad del robot, para la sombra de los rincones
    bv=BVHTree.FromPolygons(ve,fa); R_=random.Random(3); RA=[]
    for i in range(40): z=1-2*(i+.5)/40; a=i*2.399963; q=math.sqrt(1-z*z); RA.append(V((q*math.cos(a),q*math.sin(a),z)))
    def luz_(p,n,L,far):
        o=p+n*.022; s=w=0; li=0
        for d in RA:
            c=d.dot(n)
            if c<=.05: continue
            w+=c; hit=bv.ray_cast(o,d,far)[3]
            if hit is None: s+=c; li+=1
            else: s+=c*min(1,hit/L)**1.5*.8
        return s/max(w,1e-6),li
    # quita lo que nunca se ve: caras tapadas por todos lados
    U=[]; fuera=0
    for t in T:
        P_=t[1]; n=(P_[1]-P_[0]).cross(P_[2]-P_[0])
        if n.length<1e-9: continue
        n.normalize(); c=(P_[0]+P_[1]+P_[2])/3; ok=False
        for q in (c,c.lerp(P_[0],.7),c.lerp(P_[1],.7),c.lerp(P_[2],.7)):
            if any(d.dot(n)>.04 and bv.ray_cast(q+n*.015,d,1.7)[3] is None for d in RA): ok=True; break
        if ok or t[0] in('de2','de3'): U.append(t)
        else: fuera+=1
    print('escondidos',fuera,'quedan',len(U),round(time.time()-t0,1))
    AO={}; PZ={}
    for pz,P_,N_,cc,rm,k in U:
        if pz=='casco_': continue
        z=PZ.setdefault(pz,{'m':{},'v':[],'i':[]})
        for p,n in zip(P_,N_):
            ky=(round(p.x,3),round(p.y,3),round(p.z,3),round(n.x,1),round(n.y,1),round(n.z,1),cc,rm); i=z['m'].get(ky)
            if i is None:
                ka=ky[:6]
                if ka not in AO: AO[ka]=luz_(p,n,1.4,2.2)[0]
                i=z['m'][ky]=len(z['v']); z['v'].append((g(p),(n.y,n.z,n.x),cc,rm,AO[ka]))
            z['i'].append(i)
    print('luz',round(time.time()-t0,1))
    # archivo: cabecera corta en texto y después los números
    H={}; D=bytearray()
    for n,z in PZ.items():
        A=np.array([v[0] for v in z['v']]); lo=A.min(0); hi=A.max(0); c=(lo+hi)/2; e=float((hi-lo).max()/2) or 1; q=np.round((A-c)/e*32767).astype('<i2'); N=np.round(np.array([v[1] for v in z['v']])*127).astype('i1')
        sr=lambda x: x**(1/2.2)
        C=np.round(np.clip(np.array([[*(sr(x) for x in v[2]),v[3][0],v[3][1],v[3][2],v[4]] for v in z['v']]),0,1)*255).astype('u1'); I=np.array(z['i'],dtype='<u2'); assert len(z['v'])<65536
        H[n]=dict(n=len(z['v']),t=len(z['i']),c=[round(float(x),5) for x in c],e=e,o=len(D)); 
        for b in(q.tobytes(),N.tobytes(),C.tobytes(),I.tobytes()):
            D+=b
            while len(D)%4: D+=b'\0'
    j=json.dumps(H,separators=(',',':')).encode(); 
    while len(j)%4: j+=b' '
    open(sal,'wb').write(struct.pack('<I',len(j))+j+D); tot=sum(z['t']//3*(2 if n in LADO else 1) for n,z in H.items()); print('archivo',len(D)//1024,'KB  triángulos con los dos lados',tot); print({n:z['t']//3 for n,z in H.items()})
if __name__=='__main__':
    construye()
    c0=r.P(597,88,-.15)
    for o in todos():
        if o['pz']=='cabeza_':
            k=o.name.split('.')[0]; bb=[o.matrix_world@V(q) for q in o.bound_box]
            if k=='casco': o['pz']='casco_'
            elif min(q.z for q in bb)<c0.z-.75: o['pz']='torso'
            else: o['pz']='cab'
    for s_ in(-1,1):
        a=set(todos()); m=Matrix.Translation(V((s_*2.03,r.yf(2.03,2.62,1.40,4)+.02,9.75)))@Matrix.Rotation(PI/2,4,'X'); _lat([(.338,.06),(.30,.082),(.24,.110),(.16,.138),(.08,.155),(0,.160)],'vidrio',m,26)
        for o in todos():
            if o not in a: o['pz']='cabina'
    saca(sys.argv[1])
