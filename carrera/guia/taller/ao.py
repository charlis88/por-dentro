import bpy,numpy as np
bpy.ops.wm.open_mainfile(filepath='/home/claude/must/horno.blend'); al=bpy.data.objects['alto']; lo=bpy.data.objects['bajo']; T=lo.data.materials[0].node_tree.nodes.active; sc=bpy.context.scene
for o in bpy.data.objects:
    if o not in(al,lo): o.hide_render=True
w=bpy.data.worlds.new('w'); sc.world=w; w.light_settings.distance=.55; bpy.ops.mesh.primitive_plane_add(size=30,location=(0,0,-.02)); 
sc.cycles.samples=48; bpy.ops.object.select_all(action='DESELECT'); al.select_set(True); lo.select_set(True); bpy.context.view_layer.objects.active=lo; TA=1024
im=bpy.data.images.new('ao',TA,TA,float_buffer=True); T.image=im; sc.render.bake.margin=6; lo.hide_render=False; bpy.ops.object.bake(type='AO'); a=np.zeros(TA*TA*4,np.float32); im.pixels.foreach_get(a); np.save('/home/claude/must/h_ao.npy',a.reshape(TA,TA,4)[::-1,:,:1])
