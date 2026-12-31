import bpy,math,time,numpy as np,sys
from mathutils import Vector as V
t0=time.time(); tic=lambda s:print(round(time.time()-t0,1),s,flush=True); TA=int(sys.argv[1]) if len(sys.argv)>1 else 2048
bpy.ops.wm.open_mainfile(filepath='/home/claude/must/bajo.blend'); al=bpy.data.objects['alto']; N=['casco','capo','pdel','ptra','espI','espD']
import bmesh
RU=[(-1.381,.330),(1.281,.327)]
bm=bmesh.new(); bm.from_mesh(al.data); bmesh.ops.delete(bm,geom=[f for f in bm.faces if any(math.hypot(c.y-x,c.z-y)<y+.012 and abs(c.x)>.30 and abs(c.x)<=.865 for c in (f.calc_center_median(),) for x,y in RU)],context='FACES'); bm.to_mesh(al.data); bm.free()
O=[]
for n in N:
    o=bpy.data.objects[n]; me=o.data
    for u in list(me.uv_layers): me.uv_layers.remove(u)
    g=o.vertex_groups.new(name=n); g.add(range(len(me.vertices)),1,'REPLACE')
    for p in me.polygons: p.use_smooth=True
    me.set_sharp_from_angle(angle=math.radians(50)); O.append(o)
bpy.ops.object.select_all(action='DESELECT')
for o in O: o.select_set(True)
bpy.context.view_layer.objects.active=O[0]; bpy.ops.object.join(); lo=O[0]; lo.name='bajo'
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(62),island_margin=.0016,area_weight=.35,correct_aspect=True,scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT'); tic('uv')
uv=np.zeros(len(lo.data.loops)*2); lo.data.uv_layers[0].data.foreach_get('uv',uv); uv=uv.reshape(-1,3,2); A_=uv[:,1]-uv[:,0]; B_=uv[:,2]-uv[:,0]; ar=np.abs(A_[:,0]*B_[:,1]-A_[:,1]*B_[:,0]).sum()/2; print('uso de la foto',round(float(ar),3))
sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=4; sc.cycles.use_denoising=False; sc.render.bake.use_selected_to_active=True; sc.render.bake.cage_extrusion=.012; sc.render.bake.max_ray_distance=.03; sc.render.bake.margin=10
mt=bpy.data.materials.new('b'); mt.use_nodes=True; lo.data.materials.clear(); lo.data.materials.append(mt); T=mt.node_tree.nodes.new('ShaderNodeTexImage'); mt.node_tree.nodes.active=T
ma=al.data.materials[0]; NT=ma.node_tree; S=NT.nodes['Principled BSDF'] if 'Principled BSDF' in NT.nodes else [n for n in NT.nodes if n.type=='BSDF_PRINCIPLED'][0]; OUT=[n for n in NT.nodes if n.type=='OUTPUT_MATERIAL'][0]; EM=NT.nodes.new('ShaderNodeEmission')
TX={('col' if 'metallic' not in n.image.name and 'normal' not in n.image.name else 'rm' if 'metallic' in n.image.name else 'nor'):n for n in NT.nodes if n.type=='TEX_IMAGE'}; print(TX)
bpy.ops.object.select_all(action='DESELECT'); al.select_set(True); lo.select_set(True); bpy.context.view_layer.objects.active=lo
def h(n,tipo,src=None,flo=False,raw=True):
    im=bpy.data.images.new(n,TA,TA,float_buffer=flo,alpha=True); 
    if raw: im.colorspace_settings.name='Non-Color'
    T.image=im
    if src is not None: NT.links.new(src,EM.inputs[0]); NT.links.new(EM.outputs[0],OUT.inputs[0])
    else: NT.links.new(S.outputs[0],OUT.inputs[0])
    bpy.ops.object.bake(type=tipo); a=np.zeros(TA*TA*4,np.float32); im.pixels.foreach_get(a); np.save('/home/claude/must/h_%s.npy'%n,a.reshape(TA,TA,4)[::-1,:,:3]); tic(n)
for k in('col','rm'): TX[k].image.colorspace_settings.name='Non-Color'
h('col','EMIT',TX['col'].outputs[0]); h('rm','EMIT',TX['rm'].outputs[0])
G=NT.nodes.new('ShaderNodeNewGeometry'); h('pos','EMIT',G.outputs['Position'],True) ; h('nob','EMIT',G.outputs['Normal'],True)
h('nor','NORMAL')
bpy.ops.wm.save_as_mainfile(filepath='/home/claude/must/horno.blend'); tic('fin')
