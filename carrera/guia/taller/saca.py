# arma el archivo del Mustang para el juego
import sys; sys.path.insert(0,'/home/claude/must')
import bpy,bmesh,math,random,numpy as np
from mathutils import Vector as V, Matrix
from mathutils.bvhtree import BVHTree
from comun import guarda; import rueda as rd
bpy.ops.wm.open_mainfile(filepath='/home/claude/must/horno.blend'); lo=bpy.data.objects['bajo']; N=['casco','capo','pdel','ptra','espI','espD']
g3=lambda v:(v[1],v[2],v[0]) # a los ejes del juego
def partes(ob,suf):
    me=ob.data; gi={g.index:g.name for g in ob.vertex_groups}; vg=[gi[v.groups[0].group] if v.groups else 'casco' for v in me.vertices]; cn=me.corner_normals; uv=me.uv_layers[0].data; R={}
    for p in me.polygons:
        n=vg[p.vertices[0]]; z=R.setdefault(n,dict(p=[],n=[],c=[],i=[],uv=[],k={}))
        for l,v in zip(p.loop_indices,p.vertices):
            no=cn[l].vector; u=uv[l].uv; k=(v,round(no.x,1),round(no.y,1),round(no.z,1),round(u.x,4),round(u.y,4)); i=z['k'].get(k)
            if i is None: i=z['k'][k]=len(z['p']); z['p'].append(g3(me.vertices[v].co)); z['n'].append(g3(no)); z['uv'].append((u.x,1-u.y)); z['c'].append((1,1,1,1,1,1,1,1))
            z['i'].append(i)
    for n in R: R[n].pop('k')
    return {n+suf:R[n] for n in R}
PZ=partes(lo,'')
d=lo.modifiers.new('d','DECIMATE'); d.ratio=.30; d.use_collapse_triangulate=True; bpy.context.view_layer.update(); m2=bpy.data.meshes.new_from_object(lo.evaluated_get(bpy.context.evaluated_depsgraph_get()),preserve_all_data_layers=True,depsgraph=bpy.context.evaluated_depsgraph_get()); lo.modifiers.clear(); lo.data=m2; PZ.update(partes(lo,'_l'))
# --- lo que se ve cuando algo se cae y debajo del carro (ejes del juego)
T=[]; NG='negro'
rd.MA.update(foso=(.018,.018,.020,.85,0,0),verdeo=(.010,.022,.013,.6,0,0),bloque=(.012,.055,.16,.45,.15,.4),tapav=(.62,.63,.65,.22,1,0),filtro=(.70,.62,.42,.8,0,0),cobre=(.16,.15,.14,.5,.8,0),mang=(.02,.02,.022,.6,0,0),oro=(.55,.42,.16,.4,1,0))
def cara(a,b,c,d_,m): a,b,c,d_=map(V,(a,b,c,d_)); T.append((m,a,b,c)); T.append((m,a,c,d_))
def caja(c,s,m,rot=0,dentro=False,sin=''):
    c=V(c); R=Matrix.Rotation(rot,3,'Z'); q=lambda x,y,z:c+R@V((x*s[0]/2,y*s[1]/2,z*s[2]/2))
    for n,f in dict(x=((1,-1,-1),(1,1,-1),(1,1,1),(1,-1,1)),X=((-1,-1,1),(-1,1,1),(-1,1,-1),(-1,-1,-1)),y=((-1,1,1),(1,1,1),(1,1,-1),(-1,1,-1)),Y=((-1,-1,-1),(1,-1,-1),(1,-1,1),(-1,-1,1)),z=((-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)),Z=((-1,1,-1),(1,1,-1),(1,-1,-1),(-1,-1,-1))).items():
        if n in sin: continue
        f=[q(*p) for p in f]; cara(*(f[::-1] if dentro else f),m)
def cil(a,b,r,m,n=14,r2=None,tapa=True):
    a,b=V(a),V(b); z=(b-a).normalized(); x=z.orthogonal().normalized(); y=z.cross(x); r2=r if r2 is None else r2
    for i in range(n):
        t,u=i/n*2*math.pi,(i+1)/n*2*math.pi; p=lambda c,q,w:c+(x*math.cos(w)+y*math.sin(w))*q
        cara(p(a,r,t),p(a,r,u),p(b,r2,u),p(b,r2,t),m)
        if tapa: T.append((m,b,p(b,r2,t),p(b,r2,u))); T.append((m,a,p(a,r,u),p(a,r,t)))
def tubo(P,r,m,n=7):
    for a,b in zip(P,P[1:]): cil(a,b,r,m,n,tapa=False)
def suelta(): 
    global T; q=T; T=[]; return q
# guardabarros por dentro
for cx,cy in((-1.381,.33),(1.281,.327)):
    for s in(1,-1):
        R0=.392; W=[.02+i/14*(math.pi-.04) for i in range(15)]; z0,z1=s*.40,s*.80
        for a,b in zip(W,W[1:]):
            p=lambda t,z:V((cx+math.cos(t)*R0,cy+.02+math.sin(t)*R0*.96,z)); f=[p(a,z0),p(a,z1),p(b,z1),p(b,z0)]; f=f if s<0 else f[::-1]; cara(*f,'foso'); g=[p(a,z0),p(b,z0),V((cx,cy,z0)),V((cx,cy,z0))]; T.append(('foso',*( (g[0],g[1],g[2]) if s<0 else (g[1],g[0],g[2]))))
        cil((cx,cy,s*.30),(cx,cy,s*.64),.045,'cobre',8)
# hueco del motor y chapas negras detrás de los parachoques
caja((-1.42,.60,0),(1.22,.36,1.02),'foso',dentro=True,sin='y'); 
for sx,x0,x1,y0,y1 in((-1,-2.06,-1.88,.45,.56),(1,2.10,2.04,.45,.565)):
    Zs=[-.80,-.62,-.3,0,.3,.62,.80]; X=[x1,(x0+x1)/2+.05*sx,x0,x0,x0,(x0+x1)/2+.05*sx,x1]
    for i in range(6):
        f=[(X[i],y0,Zs[i]),(X[i+1],y0,Zs[i+1]),(X[i+1],y1,Zs[i+1]),(X[i],y1,Zs[i])]; cara(*(f if sx<0 else f[::-1])[::1],'foso')
fondo=suelta()
# motor V8
def motor():
    x0,x1=-1.72,-1.12; ym=.60
    caja((-1.42,ym-.04,0),(.52,.20,.30),'bloque'); caja((-1.42,ym+.09,0),(.46,.05,.20),'tapav')
    for s in(1,-1):
        R=Matrix.Rotation(s*.72,3,'X'); 
        def qq(x,y,z): p=R@V((0,y,z*s)); return V((x,ym+.03+p.y,s*.115+p.z))
        for (y0,y1,w,m,xx) in((0,.10,.085,'bloque',.26),(.10,.155,.070,'tapav',.255)):
            P=[qq(-1.42+a*xx,y,b*w) for y in(y0,y1) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))]; f=lambda a,b,c,d_:cara(P[a],P[b],P[c],P[d_],m) if s>0 else cara(P[d_],P[c],P[b],P[a],m)
            f(4,7,6,5); f(0,1,5,4)if 0 else None
            for a in range(4): b=(a+1)%4; f(a,a+4,b+4,b)
        for i in range(4):
            x=-1.63+i*.14; tubo([V((x,ym+.10,s*.22)),V((x+.02,ym+.04,s*.30)),V((x+.05,ym-.08,s*.33))],.018,'tapav',6); tubo([qq(x,.16,.02),V((x+.03,ym+.26,s*.17)),V((-1.24,ym+.20,s*.05))],.007,'mang',4)
    cil((-1.42,ym+.11,0),(-1.42,ym+.135,0),.075,'tapav',16); cil((-1.42,ym+.135,0),(-1.42,ym+.185,0),.150,'filtro',22); cil((-1.42,ym+.185,0),(-1.42,ym+.20,0),.158,'tapav',22); cil((-1.42,ym+.20,0),(-1.42,ym+.215,0),.02,'tapav',8)
    for y,z,r in((ym-.04,0,.075),(ym+.06,.12,.045),(ym+.05,-.13,.05)): cil((x0+.02,y,z),(x0-.03,y,z),r,'cobre',14)
    cil((x0-.05,ym+.0,0),(x0-.065,ym+.0,0),.15,'foso',12); caja((-1.93,ym-.02,0),(.05,.30,.70),'negro'); tubo([V((-1.90,ym+.10,.16)),V((-1.80,ym+.13,.14)),V((-1.68,ym+.08,.05))],.025,'mang',8)
    caja((-1.0,ym+.03,-.36),(.20,.17,.16),'mang'); caja((-1.0,ym+.12,-.36),(.21,.02,.17),'negro'); cil((-.93,ym+.0,.34),(-.86,ym+.02,.34),.07,'tapav',12)
motor(); mot=suelta()
# caras hacia afuera: comprobadas con ver.py (rosado = al revés)
def pon(n,Q,ang=32): 
    z=rd.pieza(Q,ang); PZ[n]=z
pon('fondo',fondo,25); pon('motor',mot,40)
def rue(W,R,*a): 
    z=rd.pieza(rd.rueda(W,*a)); z['p']=[(p[0]*R,p[1]*R,p[2]*R) for p in z['p']]; return z
PZ['rueda_d']=rue(.345,.330,64,6,True,44); PZ['rueda_t']=rue(.375,.334,64,6,True,44); PZ['rueda_d_l']=rue(.345,.330,24,3,False,16); PZ['rueda_t_l']=rue(.375,.334,24,3,False,16)
guarda('/home/claude/must/mustang.bin',PZ)
