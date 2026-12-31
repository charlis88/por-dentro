# de la carrocería de 500 mil caras a una liviana, cortada en piezas, con el detalle fino guardado en fotos
import sys; sys.path.insert(0,'/home/claude/must')
import bpy,bmesh,math,time,numpy as np
from mathutils import Vector as V, Matrix
t0=time.time(); tic=lambda s:print(round(time.time()-t0,1),s,flush=True)
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath='hu.glb'); al=[o for o in bpy.data.objects if o.type=='MESH'][0]
P=np.array([al.matrix_world@v.co for v in al.data.vertices]); a=P.min(0); b=P.max(0); e=4.66/(b-a)[1]
# medidas del carro en Blender: x=izquierda del piloto, y=largo (frente en -y), z=arriba   (juego: x=y, y=z, z=x)
m=Matrix.Scale(e,4)@Matrix.Translation(-V(((a[0]+b[0])/2,(a[1]+b[1])/2,a[2])))@al.matrix_world; al.parent=None; al.matrix_world=Matrix(); al.data.transform(m); al.name='alto'
bpy.context.view_layer.update()
bm=bmesh.new(); bm.from_mesh(al.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); tic('soldado %d'%len(bm.faces))
RU=[(-1.381,.330),(1.281,.327)]
def corta(co,no,f):
    fs=[q for q in bm.faces if f(q.calc_center_median())]; g=set(fs)
    for q in fs: g.update(q.edges); g.update(q.verts)
    bmesh.ops.bisect_plane(bm,geom=list(g),dist=1e-5,plane_co=V(co),plane_no=V(no))
# --- ruedas fuera
bmesh.ops.delete(bm,geom=[f for f in bm.faces if any(math.hypot(c.y-x,c.z-y)<y+.012 and abs(c.x)>.30 and not (abs(c.x)>.865) for c in (f.calc_center_median(),) for x,y in RU)],context='FACES'); tic('sin ruedas')
L=bm.faces.layers.int.new('pz')
N=['casco','capo','pdel','ptra','espI','espD']
# capó
cap=lambda c:c.z>.70 and -2.36<c.y<-.70 and abs(c.x)<.75
zc=lambda y:.535+.062*(y+2.1)
for s in(1,-1): corta((s*zc(-2.1),-2.1,0),V((1,-.062*s,0)).normalized(),cap)
corta((0,-.80,0),(0,1,0),cap); corta((0,0,.772),(0,0,1),cap)
# parachoques y espejos
pd=lambda c:c.y<-1.75 and .40<c.z<.62; pt=lambda c:c.y>2.0 and .38<c.z<.64
for z in(.455,.553): corta((0,0,z),(0,0,1),pd)
corta((0,-1.80,0),(0,1,0),pd)
for z in(.452,.562): corta((0,0,z),(0,0,1),pt)
corta((0,2.09,0),(0,1,0),pt)
es=lambda c:abs(c.x)>.70 and .85<c.z<1.08 and -.5<c.y<0
for s in(1,-1): corta((s*.79,0,0),(1,0,0),es)
corta((0,0,.895),(0,0,1),es)
bm.normal_update()
for f in bm.faces:
    c=f.calc_center_median(); k=0
    if -2.33<c.y<-.80 and c.z>.772 and abs(c.x)<zc(c.y) and f.normal.z>-.2 : k=1
    elif c.y<-1.80 and .455<c.z<.553: k=2
    elif c.y>2.09 and .452<c.z<.562: k=3
    elif abs(c.x)>.79 and .895<c.z<1.06 and -.5<c.y<0: k=4 if c.x>0 else 5
    f[L]=k
from collections import Counter; print(Counter(N[f[L]] for f in bm.faces))
# lo que nunca se ve: el interior de los guardafangos queda; limpia pedacitos sueltos
O=[]
CARAS=dict(casco=23000,capo=2200,pdel=1700,ptra=1500,espI=420,espD=420)
for i,n in enumerate(N):
    q=bm.copy(); l=q.faces.layers.int['pz']; bmesh.ops.delete(q,geom=[f for f in q.faces if f[l]!=i],context='FACES')
    # islas de menos de 40 caras fuera
    vis=set(); mata=[]
    for f in q.faces:
        if f in vis: continue
        pila=[f]; isla=[]; vis.add(f)
        while pila:
            g=pila.pop(); isla.append(g)
            for ed in g.edges:
                for h in ed.link_faces:
                    if h not in vis: vis.add(h); pila.append(h)
        if len(isla)<60: mata+=isla
    bmesh.ops.delete(q,geom=mata,context='FACES')
    for u in list(q.loops.layers.uv): q.loops.layers.uv.remove(u)
    me=bpy.data.meshes.new(n); q.to_mesh(me); q.free(); ob=bpy.data.objects.new(n,me); bpy.context.scene.collection.objects.link(ob); me.materials.clear()
    d=ob.modifiers.new('d','DECIMATE'); d.ratio=min(1,CARAS[n]/max(1,len(me.polygons))); d.use_collapse_triangulate=True; d.use_symmetry=False
    bpy.context.view_layer.update(); m2=bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); ob.modifiers.clear(); ob.data=m2; m2.name=n; O.append(ob); tic('%s %d -> %d (sueltos %d)'%(n,len(me.polygons),len(m2.polygons),len(mata)))
bpy.data.objects.remove(al) if False else None
bpy.ops.wm.save_as_mainfile(filepath='/home/claude/must/bajo.blend'); tic('listo')
