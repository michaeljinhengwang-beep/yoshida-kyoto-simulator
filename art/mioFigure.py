"""Run node art/mioFigure.mjs first. Import all mesh layers and preserve joint pivots."""
import bpy,json
from pathlib import Path
from mathutils import Matrix,Vector
root=Path(__file__).resolve().parents[1]
nodes=json.loads((root/'qa/mio-pose.tmp').read_text(encoding='utf8'))
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.view_settings.view_transform='Standard'
scene.world=bpy.data.worlds.new('Spring sky')
scene.world.color=(.76,.83,.92)
paint=bpy.data.materials.new('Mio • vertex paint')
paint.use_nodes=True
nt=paint.node_tree
attribute=nt.nodes.new('ShaderNodeVertexColor')
attribute.layer_name='Paint'
attribute.location=(-500,360)
shader=nt.nodes.get('Principled BSDF')
shader.inputs['Roughness'].default_value=.75
nt.links.new(attribute.outputs['Color'],shader.inputs['Base Color'])
C=Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))
objs=[]
for item in nodes:
 mesh=None
 if 'xyz' in item:
  a=item['xyz']; idx=item['idx']
  pos=[(a[i],-a[i+2],a[i+1]) for i in range(0,len(a),3)]
  faces=[idx[i:i+3] for i in range(0,len(idx),3)]
  mesh=bpy.data.meshes.new(item['label'])
  mesh.from_pydata(pos,[],faces)
  mesh.update()
  assert len(mesh.vertices)==len(a)//3 and len(mesh.polygons)==len(faces)
  attr=mesh.color_attributes.new(name='Paint',type='FLOAT_COLOR',domain='POINT')
  rgb=item['rgb']
  attr.data.foreach_set('color',[v for i in range(0,len(rgb),3) for v in (*rgb[i:i+3],1.0)])
  mesh.materials.append(paint)
  mesh.polygons.foreach_set('use_smooth',[True]*len(mesh.polygons))
 obj=bpy.data.objects.new(item['label'],mesh)
 bpy.context.collection.objects.link(obj)
 if 'parent' in item:obj.parent=objs[item['parent']]
 mat=item['matrix']
 obj.matrix_basis=C @ Matrix([mat[i:i+4] for i in range(0,16,4)]).transposed() @ C.inverted()
 if not mesh:obj.empty_display_size=.025
 objs.append(obj)
bpy.context.view_layer.update()
def aim(o,target):
 o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
for xyz,energy,size in [((-2,-3,4),205,4),((2,1,3),108,2)]:
 bpy.ops.object.light_add(type='AREA',location=xyz)
 l=bpy.context.object;l.data.energy=energy;l.data.shape='DISK';l.data.size=size;aim(l,(0,0,1.1))
bpy.ops.object.camera_add(location=(.48,-3.9,1.27))
cam=bpy.context.object;cam.data.lens=71;scene.camera=cam;aim(cam,(0,0,.855))
scene.render.resolution_x=960;scene.render.resolution_y=1280
for screen in bpy.data.screens:
 for a in screen.areas:
  if a.type=='VIEW_3D':
   pane=a.spaces.active
   pane.overlay.show_overlays=False; pane.shading.color_type='VERTEX'
   pane.shading.light='STUDIO'
   pane.region_3d.view_location=(0,0,.84);pane.region_3d.view_distance=2.72
   pane.region_3d.view_rotation=(Vector((0,0,.84))-Vector((.36,-3,1.02))).to_track_quat('-Z','Y')
   pane.region_3d.view_perspective='ORTHO'
bpy.ops.object.select_all(action='DESELECT')
bpy.context.view_layer.objects.active=objs[0]
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'dist/Mio.blend'),compress=True)
print('Mio in Blender:',sum(o.type=='MESH' for o in objs),'meshes.')
