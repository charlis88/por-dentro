# pone el robot de Higgsfield en el mismo estudio: misma luz y misma cámara
import sys; A=sys.argv; sys.path.insert(0,'/home/claude/trueno')
import robot as r; from h import *
limpia(); r.materiales(); bpy.ops.import_scene.gltf(filepath=A[1]); O=[o for o in bpy.data.objects if o.type=='MESH']; bpy.context.view_layer.update()
def caja_(): 
    q=[o.matrix_world@v.co for o in O for v in o.data.vertices]; return V([min(p[i] for p in q) for i in range(3)]),V([max(p[i] for p in q) for i in range(3)])
a,b=caja_(); print('medidas',b-a,'triángulos',sum(len(p.vertices)-2 for o in O for p in o.data.polygons),'piezas',len(O),[ (i.name,tuple(i.size)) for i in bpy.data.images])
raiz=[o for o in bpy.data.objects if o.parent is None]; e=12.72/(b-a).z; g=float(A[5]) if len(A)>5 else 0
m=Matrix.Rotation(math.radians(g),4,'Z')@Matrix.Scale(e,4)@Matrix.Translation(-V(((a.x+b.x)/2,(a.y+b.y)/2,a.z)))
for o in raiz: o.matrix_world=m@o.matrix_world
VI={'frente':{},'atras':dict(frente=False),'lado':dict(cam=(-21.5,-27,8.5),mira=(0,0,6.25)),'pecho':dict(cam=(0,-15,9.6),mira=(0,0,9.6)),'pies':dict(cam=(-5,-15,4),mira=(-1.8,0,2.4)),'mano':dict(cam=(-7,-13,7.5),mira=(-3.9,0,6.8))}
base=set(bpy.context.scene.collection.objects)
for v in A[3].split(','):
    for o in r.todos():
        if o not in base: bpy.data.objects.remove(o,do_unlink=True)
    k=float(A[4].split('x')[0]); r.foto(A[2]+'_'+v+'.png',res=(int(1200*k),int(1312*k)),spp=int(A[4].split('x')[1]),**VI[v]); print(v,flush=True)
