import bpy, math, numpy as np, mh, os
TX=mh.A+'textures/'
def reset(res=(1200,800),spp=24):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.samples=spp; c.use_denoising=True; c.max_bounces=5; c.transparent_max_bounces=24
    s.render.resolution_x,s.render.resolution_y=res; s.view_settings.view_transform='AgX' if False else 'Filmic' if 'Filmic' in [i.identifier for i in s.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Standard'
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.75,.82,.95,1); w.node_tree.nodes['Background'].inputs[1].default_value=.55
    l=bpy.data.lights.new('k','AREA'); l.energy=900; l.size=4; o=bpy.data.objects.new('k',l); o.location=(-4,-6,6); s.collection.objects.link(o); look(o,(0,0,1)); return s
def look(o,t):
    from mathutils import Vector; o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
def cam(loc,at,ortho=None,lens=50):
    s=bpy.context.scene; c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); o.location=loc; look(o,at); s.collection.objects.link(o); s.camera=o
    if ortho: c.type='ORTHO'; c.ortho_scale=ortho
    c.lens=lens; return o
def img(p,data=False): i=bpy.data.images.load(p,check_existing=True); i.colorspace_settings.name='Non-Color' if data else 'sRGB'; return i
def mat(name,diffuse=None,normal=None,alpha=False,rough=.6,color=(1,1,1),sss=0,metal=0):
    m=bpy.data.materials.get(name)
    if m: return m
    m=bpy.data.materials.new(name); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; b.inputs['Base Color'].default_value=(*color,1)
    if diffuse:
        n=t.nodes.new('ShaderNodeTexImage'); n.image=img(diffuse); t.links.new(n.outputs[0],b.inputs['Base Color'])
        if alpha: t.links.new(n.outputs[1],b.inputs['Alpha'])
    if normal: n=t.nodes.new('ShaderNodeTexImage'); n.image=img(normal,True); q=t.nodes.new('ShaderNodeNormalMap'); t.links.new(n.outputs[0],q.inputs[1]); t.links.new(q.outputs[0],b.inputs['Normal'])
    if sss: b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(.01,.004,.002)
    return m
def obj(name,P,F,uvs,material,off=(0,0,0),smooth=True,scale=.1):
    """P in dm, y up -> blender metres, z up; F = (sizes, verts, uvidx)"""
    n,fv,fu=F; me=bpy.data.meshes.new(name); used,inv=np.unique(fv,return_inverse=True)
    Q=P[used]*scale; Q=np.stack([Q[:,0],-Q[:,2],Q[:,1]],1); o=np.concatenate([[0],np.cumsum(n)[:-1]])
    me.vertices.add(len(Q)); me.vertices.foreach_set('co',Q.ravel().astype('f4')); me.loops.add(len(fv)); me.loops.foreach_set('vertex_index',inv.astype('i4').ravel()); me.polygons.add(len(n)); me.polygons.foreach_set('loop_start',o.astype('i4')); 
    if smooth: me.polygons.foreach_set('use_smooth',np.ones(len(n),bool))
    if uvs is not None: l=me.uv_layers.new(name='UVMap'); l.data.foreach_set('uv',uvs[fu].astype('f4').ravel())
    me.update(calc_edges=True); me.validate(); ob=bpy.data.objects.new(name,me); ob.location=off; bpy.context.scene.collection.objects.link(ob)
    if material: me.materials.append(material)
    ob['used']=0; return ob
def proxy(px,P,material,off=(0,0,0),name=None):
    m,a=mh.pack(px); n,o,fv,fu,uv=mh.faces(a); return obj(name or m['id'],mh.fit(px,P),(n,fv,fu),uv,material,off)
def render(p): s=bpy.context.scene; s.render.filepath=p; bpy.ops.render.render(write_still=True)
