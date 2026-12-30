# herramientas para construir en Blender. Medidas sacadas de la foto: 100 puntos de la foto = 1 unidad
import bpy, bmesh, math, random
import numpy as np
from mathutils import Vector as V, Matrix, Quaternion
R=random.Random(7); PI=math.pi
def P(px,py,y=0): return V(((px-599.5)/100,y,(1276-py)/100))
def limpia():
    bpy.ops.wm.read_factory_settings(use_empty=True)
M={}
def nodo(m,t,**k):
    n=m.node_tree.nodes.new(t)
    for a,b in k.items(): setattr(n,a,b)
    return n
def mat(n,col,metal=0,ru=.4,coat=0,franja=None,trans=0,ior=1.45,ruido=0,escala=6,emi=None,estira=(1,1,1),sucio=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; L=m.node_tree.links; I=b.inputs
    I['Base Color'].default_value=(*col,1); I['Metallic'].default_value=metal; I['Roughness'].default_value=ru; I['IOR'].default_value=ior; I['Coat Weight'].default_value=coat; I['Coat Roughness'].default_value=.03; I['Transmission Weight'].default_value=trans
    if emi: I['Emission Color'].default_value=(*emi[:3],1); I['Emission Strength'].default_value=emi[3]
    tc=nodo(m,'ShaderNodeTexCoord')
    if ruido:
        mp=nodo(m,'ShaderNodeMapping'); mp.inputs['Scale'].default_value=estira; L.new(tc.outputs['Object'],mp.inputs[0]); no=nodo(m,'ShaderNodeTexNoise'); no.inputs['Scale'].default_value=escala; no.inputs['Detail'].default_value=6; L.new(mp.outputs[0],no.inputs['Vector'])
        mr=nodo(m,'ShaderNodeMapRange'); mr.inputs['To Min'].default_value=max(.02,ru-ruido); mr.inputs['To Max'].default_value=ru+ruido; mr.inputs['From Min'].default_value=.3; mr.inputs['From Max'].default_value=.7; L.new(no.outputs[0],mr.inputs[0]); L.new(mr.outputs[0],I['Roughness'])
        bu=nodo(m,'ShaderNodeBump'); bu.inputs['Strength'].default_value=.06; bu.inputs['Distance'].default_value=.02; L.new(no.outputs[0],bu.inputs['Height']); L.new(bu.outputs[0],I['Normal'])
    if sucio or franja:
        cur=None
        if franja: # franja=(coordenada 'uvx','uvy','x', [(centro,mitad)...], límite (eje,menor,mayor) o None)
            sp=nodo(m,'ShaderNodeSeparateXYZ'); L.new((tc.outputs['UV'] if franja[0][:2]=='uv' else tc.outputs['Object']),sp.inputs[0]); s=sp.outputs[{'uvx':0,'uvy':1,'x':0,'y':1,'z':2}[franja[0]]]
            if len(franja)>3 and franja[3]: # inclinada
                q=nodo(m,'ShaderNodeMath',operation='MULTIPLY_ADD'); L.new(sp.outputs[franja[3][0]],q.inputs[0]); q.inputs[1].default_value=franja[3][1]; L.new(s,q.inputs[2]); s=q.outputs[0]
            t=None
            for c,h in franja[1]:
                a=nodo(m,'ShaderNodeMath',operation='SUBTRACT'); L.new(s,a.inputs[0]); a.inputs[1].default_value=c; d=nodo(m,'ShaderNodeMath',operation='ABSOLUTE'); L.new(a.outputs[0],d.inputs[0]); e=nodo(m,'ShaderNodeMath',operation='LESS_THAN'); L.new(d.outputs[0],e.inputs[0]); e.inputs[1].default_value=h
                if t is None: t=e.outputs[0]
                else: x=nodo(m,'ShaderNodeMath',operation='MAXIMUM'); L.new(t,x.inputs[0]); L.new(e.outputs[0],x.inputs[1]); t=x.outputs[0]
            if franja[2]:
                for w,op in ((franja[2][1],'GREATER_THAN'),(franja[2][2],'LESS_THAN')):
                    g=nodo(m,'ShaderNodeMath',operation=op); L.new(sp.outputs['xyz'.index(franja[2][0]) if isinstance(franja[2][0],str) else franja[2][0]],g.inputs[0]); g.inputs[1].default_value=w; x=nodo(m,'ShaderNodeMath',operation='MULTIPLY'); L.new(t,x.inputs[0]); L.new(g.outputs[0],x.inputs[1]); t=x.outputs[0]
            mx=nodo(m,'ShaderNodeMix',data_type='RGBA'); L.new(t,mx.inputs[0]); mx.inputs[6].default_value=(*col,1); mx.inputs[7].default_value=(.80,.80,.77,1); cur=mx.outputs[2]
        if sucio: # grasa y polvo en los rincones
            ao=nodo(m,'ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value=.35; ao.samples=6; rr=nodo(m,'ShaderNodeMapRange'); rr.inputs['From Min'].default_value=.25; rr.inputs['From Max'].default_value=.95; rr.inputs['To Min'].default_value=1-sucio; rr.inputs['To Max'].default_value=1; L.new(ao.outputs['AO'],rr.inputs[0]); mu=nodo(m,'ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY'); mu.inputs[0].default_value=1
            if cur: L.new(cur,mu.inputs[6])
            else: mu.inputs[6].default_value=(*col,1)
            L.new(rr.outputs[0],mu.inputs[7]); cur=mu.outputs[2]
        L.new(cur,I['Base Color'])
    M[n]=m; return m
def verde(n,franja=None): return mat(n,(.0016,.029,.0098),0,.30,1,franja,sucio=.45)
def materiales():
    verde('verde'); mat('blanco',(.80,.80,.77),0,.32,1,sucio=.35)
    mat('acero',(.40,.39,.38),1,.33,ruido=.09,escala=5,sucio=.75); mat('acero2',(.56,.55,.53),1,.24,ruido=.06,escala=9,estira=(1,1,.15),sucio=.6); mat('osc',(.075,.073,.072),1,.42,ruido=.1,sucio=.6); mat('cromo',(.82,.83,.84),1,.055,sucio=.25); mat('negro',(.006,.006,.007),0,.55,sucio=.4)
    mat('goma',(.014,.014,.015),0,.62,ruido=.12,escala=30,sucio=.5); mat('mang',(.010,.010,.011),0,.45,sucio=.55); mat('visor',(.95,.42,.015),.55,.09,1); mat('vidrio',(.95,.97,1),0,.06,trans=1,ior=1.35); mat('reflector',(.80,.81,.82),1,.16); mat('azul',(.006,.035,.13),.1,.38,.5,ruido=.05,sucio=.7); mat('papel',(.62,.50,.33),0,.85,sucio=.5); mat('alu',(.52,.52,.51),1,.38,ruido=.12,escala=14,sucio=.7); mat('laton',(.55,.36,.12),1,.28,sucio=.5); mat('luz',(.95,.93,.85),0,.2,emi=(1,.93,.8,.25))
COL=None
def obj(n,ve,fa,ma,uv=None,suave=True,bisel=0,seg=3,sub=0,grosor=0,ang=35):
    me=bpy.data.meshes.new(n); me.from_pydata([tuple(v) for v in ve],[],fa); me.validate(); o=bpy.data.objects.new(n,me); bpy.context.scene.collection.objects.link(o)
    if uv is not None:
        l=me.uv_layers.new(name='uv'); 
        for p in me.polygons:
            for li,vi in zip(p.loop_indices,p.vertices): l.data[li].uv=uv[vi]
    me.materials.append(M[ma] if isinstance(ma,str) else ma)
    bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    if grosor: m=o.modifiers.new('s','SOLIDIFY'); m.thickness=grosor; m.offset=-1
    if sub: m=o.modifiers.new('u','SUBSURF'); m.levels=m.render_levels=sub
    if bisel: m=o.modifiers.new('b','BEVEL'); m.width=bisel; m.segments=seg; m.limit_method='ANGLE'; m.angle_limit=math.radians(ang); m.harden_normals=False
    if suave:
        for p in me.polygons: p.use_smooth=True
        try: me.set_sharp_from_angle(angle=math.radians(ang))
        except Exception: pass
    return o
def eje(a,b):
    d=(b-a); return Matrix.Translation(a)@d.to_track_quat('Z','Y').to_matrix().to_4x4(), d.length
def lat(perfil,ma,m=Matrix(),n=48,bisel=0,nom='t',cierra=False): # torno: [(r,z)...]
    ve=[];fa=[];uv=[]; k=len(perfil)
    for i in range(n+1 if False else n):
        a=i/n*2*PI
        for j,(r,z) in enumerate(perfil): ve.append(m@V((r*math.cos(a),r*math.sin(a),z))); uv.append((i/n,j/(k-1)))
    for i in range(n):
        q=(i+1)%n
        for j in range(k-1 if not cierra else k): fa.append((i*k+j,q*k+j,q*k+(j+1)%k,i*k+(j+1)%k))
    return obj(nom,ve,fa,ma,uv,bisel=bisel,ang=32)
def cil(a,b,r,ma='acero',r2=None,ch=.18,n=28,nom='c'):
    m,L=eje(a,b); r2=r if r2 is None else r2; c=min(ch*r,L*.3); return lat([(0,0),(r-c,0),(r,c),(r2,L-c),(r2-c,L),(0,L)],ma,m,n,nom=nom)
def bola(c,r,ma='acero',n=24): return lat([(r*math.sin(i/12*PI),-r*math.cos(i/12*PI)) for i in range(13)],ma,Matrix.Translation(c),n)
def curva(pts,s=14): # curva suave por los puntos
    P_=[V(p) for p in pts]; Q=[P_[0]*2-P_[1]]+P_+[P_[-1]*2-P_[-2]]; o=[]
    for i in range(1,len(Q)-2):
        a,b,c,d=Q[i-1:i+3]
        for k in range(s): t=k/s; o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return o+[P_[-1]]
def tubo(pts,r,ma='mang',n=14,s=14,cerr=False,aros=0,am=.18,nom='m',tapa=True,suaviza=True): # manguera; aros = corrugado
    C=curva(pts,s) if suaviza else [V(p) for p in pts]
    if aros:
        L=[0]; 
        for a,b in zip(C,C[1:]): L.append(L[-1]+(b-a).length)
        N=int(L[-1]/aros*6)+2; nu=[]; j=0
        for i in range(N):
            d=L[-1]*i/(N-1)
            while j<len(L)-2 and L[j+1]<d: j+=1
            f=(d-L[j])/max(1e-9,L[j+1]-L[j]); nu.append(C[j].lerp(C[j+1],f))
        C=nu
    ve=[];fa=[];uv=[]; up=None
    for i,p in enumerate(C):
        t=((C[(i+1)%len(C)] if cerr else C[min(i+1,len(C)-1)])-(C[i-1] if (cerr or i) else C[0])).normalized()
        if up is None: up=t.orthogonal().normalized()
        up=(up-t*up.dot(t)).normalized(); w=t.cross(up); rr=r*(1+am*math.sin(i/6*2*PI)) if aros else r
        for k in range(n): a=k/n*2*PI; ve.append(p+(up*math.cos(a)+w*math.sin(a))*rr); uv.append((k/n,i/len(C)))
    N=len(C)
    for i in range(N if cerr else N-1):
        for k in range(n): q=(k+1)%n; j=(i+1)%N; fa.append((i*n+k,i*n+q,j*n+q,j*n+k))
    if tapa and not cerr: fa.append(tuple(range(n))[::-1]); fa.append(tuple((N-1)*n+k for k in range(n)))
    return obj(nom,ve,fa,ma,uv)
def perno(c,d,r=.055,ma='acero2'): # tornillo hexagonal con arandela
    m,_=eje(c,c+d.normalized()); lat([(0,0),(r*1.55,0),(r*1.55,.018),(0,.018)],'acero',m,20); lat([(0,.018),(r,.018),(r,r*.75),(r*.8,r*.95),(0,r*.95)],ma,m,6)
def remache(c,d,r=.04): m,_=eje(c,c+d.normalized()); lat([(r*math.cos(i/6*PI/2),r*.75*math.sin(i/6*PI/2)) for i in range(7)],'acero2',m,16)
def piv(c,d,r,L,ma='acero'): # articulación: disco grueso con tapa y perno
    d=d.normalized(); a=c-d*L/2; b=c+d*L/2; cil(a,b,r,ma,ch=.14,n=36); 
    for p,q in ((b,d),(a,-d)):
        m,_=eje(p,p+q); lat([(r*.78,0),(r*.74,.03),(r*.55,.03),(r*.50,-.005),(r*.34,-.005),(r*.32,.05),(r*.2,.07),(0,.07)],'acero2',m,30)
def piston(a,b,r=.13,f=.55): # amortiguador: camisa, vástago cromado y orejas
    d=(b-a); m=a+d*f; cil(a+d*.05,m,r,'acero',n=30); cil(m-d*.02,m+d*.035,r*1.16,'osc'); cil(a+d*.12,a+d*.16,r*1.10,'acero2'); cil(m,b,r*.55,'cromo'); 
    for p in (a,b): bola(p,r*.95,'acero')
def resorte(a,b,r,h,v,ma='acero2'):
    m,L=eje(a,b); pts=[m@V((r*math.cos(t*2*PI*v),r*math.sin(t*2*PI*v),L*t)) for t in np.linspace(0,1,int(v*26))]; tubo(pts,h,ma,12,suaviza=False)
def loft(sec,ma,n=72,m=48,arco=(0,2*PI),v0=None,v1=None,grosor=0,bisel=0,tapas=False,nom='l',mir=1,sub=0,forma=None):
    """sec: lista de (cx,cy,cz,a,b,n) de abajo arriba; v0/v1: borde inferior/superior según el ángulo (0..1). mir=-1 refleja en x"""
    S=np.array([list(s) for s in sec],float); T=np.linspace(0,1,len(S)); 
    def sm(t): # interpolación suave
        o=np.empty(6)
        i=min(len(S)-2,int(t*(len(S)-1))); f=t*(len(S)-1)-i; a=S[max(0,i-1)];b=S[i];c=S[i+1];d=S[min(len(S)-1,i+2)]; return .5*((2*b)+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3)
    cer=abs(arco[1]-arco[0]-2*PI)<1e-6; ve=[];fa=[];uv=[]; W=n if cer else n+1
    for j in range(m+1):
        for k in range(W):
            th=arco[0]+(arco[1]-arco[0])*k/n; lo=v0(th) if v0 else 0; hi=v1(th) if v1 else 1; t=lo+(hi-lo)*j/m; cx,cy,cz,a,b,e=sm(min(1,max(0,t))); c_,s_=math.cos(th),math.sin(th); x=cx+a*math.copysign(abs(c_)**(2/e),c_); y=cy+b*math.copysign(abs(s_)**(2/e),s_); p=V((x,y,cz)); p=forma(p,th,t) if forma else p; ve.append((p.x*mir,p.y,p.z)); uv.append((k/n,t))
    for j in range(m):
        for k in range(n): q=(k+1)%W; fa.append((j*W+k,j*W+q,(j+1)*W+q,(j+1)*W+k))
    if tapas: fa.append(tuple(range(W))[::-1]); fa.append(tuple(m*W+k for k in range(W)))
    o=obj(nom,ve,fa,ma,uv,grosor=grosor,bisel=bisel,sub=sub,ang=40); o['W']=W; o['m']=m; o['cer']=cer; return o
def borde(o,cual,r,ma='cromo',k0=0,k1=None): # vivo cromado que sigue el borde de una lámina
    W,m,c=o['W'],o['m'],o['cer']; vs=o.data.vertices; pts=[vs[(0 if cual=='abajo' else m)*W+k].co.copy() for k in range(W)]
    if k1: pts=pts[k0:k1]; c=False
    return tubo(pts[::2],r,ma,10,s=2,cerr=c)
def caja(c,s,ma,rot=None,bisel=.05,seg=3): 
    ve=[V((x*s[0]/2,y*s[1]/2,z*s[2]/2)) for x in(-1,1) for y in(-1,1) for z in(-1,1)]; m=(rot or Matrix()).to_4x4(); ve=[c+(m@v) for v in ve]; return obj('caja',ve,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],ma,bisel=bisel,seg=seg)
def resta(o,h): # le abre un hueco a la pieza
    m=o.modifiers.new('hueco','BOOLEAN'); m.operation='DIFFERENCE'; m.object=h; m.solver='EXACT'; h.hide_render=True; h.hide_viewport=False; h.display_type='WIRE'; o.modifiers.move(len(o.modifiers)-1,0)
def rueda(c,ax,rol=0,r=1.2,w=.86):
    q=ax.normalized().to_track_quat('Z','Y').to_matrix().to_4x4(); m=Matrix.Translation(c)@q@Matrix.Rotation(rol,4,'Z')@Matrix.Scale(r,4); W=w/r/2
    # llanta de goma con dibujo: ranuras alrededor y cortes de lado
    pf=[(.60,-W*.86),(.64,-W*.98),(.72,-W*1.04),(.82,-W*1.05),(.90,-W*1.0),(.955,-W*.90),(.985,-W*.80)]+[(1.0-.012*(z*z),W*z) for z in np.linspace(-.72,.72,33)]+[(.985,W*.80),(.955,W*.90),(.90,W*1.0),(.82,W*1.05),(.72,W*1.04),(.64,W*.98),(.60,W*.86)]
    n=288; ve=[];fa=[];k=len(pf)
    for i in range(n):
        a=i/n*2*PI
        for j,(R_,z) in enumerate(pf):
            u=z/W
            if abs(u)<.80:
                if min(abs(u-.25),abs(u+.25))<.045 : R_-=.035
                elif abs(u)>.66 and (i%6)<1: R_-=.022
                elif .33<abs(u)<.60 and ((i+int(abs(u)*14))%9)<1: R_-=.014
            elif .985<=R_ and (i%6)<1: R_-=.012
            if .74<R_<.80 and 0: R_+=.004
            ve.append(m@V((R_*math.cos(a),R_*math.sin(a),z)))
    for i in range(n):
        for j in range(k-1): fa.append((i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+j+1,i*k+j+1))
    obj('goma',ve,fa,'goma',ang=28)
    for s in (1,-1): # aros marcados en el costado
        for rr in (.70,.87): lat([(rr-.008,s*W*1.045),(rr,s*W*1.066),(rr+.008,s*W*1.045)],'goma',m,96)
    lat([(.60,W*.90),(.635,W*1.0),(.625,W*1.05),(.60,W*1.03),(.575,W*.86),(.55,W*.70),(.545,-W*.2),(.56,-W*.8),(.60,-W*.9)],'acero2',m,96); lat([(.607,W*.93),(.637,W*1.01),(.630,W*1.065),(.604,W*1.045)],'cromo',m,96); lat([(.55,W*.0),(.45,-W*.1),(0,-W*.1)],'negro',m,48)
    for i in range(5): # cinco brazos que se ensanchan hacia el centro
        a=i/5*2*PI; ve=[];fa=[]; N=14; K=16
        for j in range(N+1):
            t=j/N; rr=.12+t*.45; an=.066+.062*math.sin(PI*min(1,.12+t*.80)); al=.075*(1-.35*t); z=W*(.70-.16*t**1.6+.10*math.sin(t*PI))
            for q_ in range(K): b=q_/K*2*PI; ve.append(m@(Matrix.Rotation(a,4,'Z')@V((rr,an*math.cos(b),z+al*math.sin(b)))))
        for j in range(N):
            for q_ in range(K): fa.append((j*K+q_,j*K+(q_+1)%K,(j+1)*K+(q_+1)%K,(j+1)*K+q_))
        obj('brazo',ve,fa,'acero2')
        b=a+PI/5; p=m@V((.185*math.cos(b),.185*math.sin(b),W*.72)); perno(p,(m.to_3x3()@V((0,0,1))),.030*r,'cromo')
    lat([(.275,W*.30),(.275,W*.60),(.24,W*.72),(.14,W*.76),(.135,W*.98),(.115,W*1.10),(.06,W*1.16),(0,W*1.17)],'acero2',m,48)
def estudio(res=(1200,1312),spp=64,frente=True,cam=None,mira=None,lente=85,fondo=(.60,.595,.60)):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=spp; s.cycles.use_denoising=True; s.cycles.use_adaptive_sampling=True; s.cycles.adaptive_threshold=.03; s.cycles.max_bounces=7; s.cycles.transparent_max_bounces=6; s.render.resolution_x,s.render.resolution_y=res; s.render.threads_mode='AUTO'; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=.25
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(*fondo,1); w.node_tree.nodes['Background'].inputs[1].default_value=.34
    # piso y pared sin esquina
    pts=[(-0.0,-60),(0,14)]+[(26-26*math.cos(a),14+26*math.sin(a)) for a in np.linspace(0,PI/2,40)]+[(80,40)]; sg=1 if frente else -1; ve=[];fa=[]
    for z,y in pts:
        for x in(-80,80): ve.append((x,y*sg,z))
    for i in range(len(pts)-1): fa.append((i*2,i*2+1,i*2+3,i*2+2))
    m=mat('fondo',(.66,.655,.665),0,.85); obj('fondo',ve,fa,m)
    def luz(p,t,tam,e,c=(1,1,1)):
        l=bpy.data.lights.new('l','AREA'); l.shape='RECTANGLE'; l.size,l.size_y=tam; l.energy=e; l.color=c; o=bpy.data.objects.new('l',l); s.collection.objects.link(o); o.location=p; o.rotation_euler=(V(t)-V(p)).to_track_quat('-Z','Y').to_euler(); return o
    f=-1 if frente else 1
    luz((-13,f*14,15),(0,0,6),(7,15),2600,(1,.985,.96)); luz((14,f*11,10),(0,0,6),(4,15),1500,(.96,.98,1)); luz((0,f*3,22),(0,0,5),(16,7),1500); luz((-9,-f*13,12),(0,0,7),(5,13),1700); luz((10,-f*13,13),(0,0,7),(5,13),1700)
    luz((0,-f*2,16),(0,-f*30,9),(26,6),5200)
    c=bpy.data.cameras.new('c'); c.lens=lente; o=bpy.data.objects.new('c',c); s.collection.objects.link(o); s.camera=o; o.location=cam or (0,f*31.5,6.9); o.rotation_euler=(V(mira or (0,0,6.25))-V(o.location)).to_track_quat('-Z','Y').to_euler(); c.dof.use_dof=False
