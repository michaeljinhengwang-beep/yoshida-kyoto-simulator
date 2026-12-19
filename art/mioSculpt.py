"""Blender 4.5. Run from the project root with --background --python art/mioSculpt.py.
Edit the quad cage, 'Soft jaw' and 'Malar' shapes in qa/mioSculpt.blend.
The animation layer follows the evaluated face in local metres, Y up and +Z forward.
"""
from pathlib import Path
from math import pi,sin,cos,exp,copysign
import json,bpy
from mathutils import Vector

root=Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.unit_settings.system='METRIC'
bpy.context.scene.render.engine='BLENDER_EEVEE_NEXT'
# Cross sections from the chin to the crown. Plenty of loops at the lips and eyelids.
sections=[
 (-.1105,.004,.008,.050),(-.108,.015,.018,.043),(-.103,.024,.032,.034),
 (-.096,.0345,.045,.0234),(-.086,.045,.057,.015),(-.076,.056,.064,.010),
 (-.069,.062,.0695,.006),(-.063,.065,.073,.004),(-.055,.070,.076,.003),
 (-.049,.074,.078,.003),(-.045,.076,.080,.002),(-.040,.077,.081,.002),
 (-.033,.079,.082,.001),(-.024,.080,.084,.001),(-.013,.081,.085,.0006),
 ( .002,.082,.086,.000),( .023,.082,.088,-.001),( .051,.082,.086,-.003),
 ( .078,.074,.076,-.005),( .097,.059,.060,-.008),( .113,.040,.042,-.008),
 ( .122,.022,.024,-.008),( .125,.004,.005,-.008)
]
# Blender +Z is up and the front face points down -Y.
def bell(x,y,x0,y0,w,h):
 return exp(-((x-x0)/w)**2-((y-y0)/h)**2)
N=48
V=[]; F=[]
for j,(y,w,d,o) in enumerate(sections):
 for i in range(N):
  a=2*pi*i/N
  x=w*sin(a)
  z=o+d*copysign(abs(cos(a))**(.808 if cos(a)>0 else 1),cos(a))
  if cos(a)>0:
   z+=.0045*bell(x,y,0,-.034,.010,.022)+.0073*bell(x,y,0,-.044,.008,.007)
   z+=.0028*bell(abs(x),y,.006,-.047,.004,.005)
   z+=.0038*bell(x,y,0,-.068,.018,.011)
   z+=.0010*bell(x,y,0,-.071,.011,.003)
   z-=.0007*bell(x,y,0,-.079,.013,.005)
   z-=.0011*bell(abs(x),y,.036,-.009,.022,.014)
   z+=.0011*bell(abs(x),y,.036,.012,.026,.010)
  V.append((x,-z,y))
  if j:
   n=i+j*N;m=(i+1)%N+j*N
   F.append((n-N,m-N,m,n))
F.append(tuple(reversed(range(N))))
F.append(tuple(range(len(V)-N,len(V))))
me=bpy.data.meshes.new('Mio • cheek and brow topology')
me.from_pydata(V,[],F);me.update()
face=bpy.data.objects.new('Mio • head',me);bpy.context.collection.objects.link(face)
face.select_set(True);bpy.context.view_layer.objects.active=face
skin=bpy.data.materials.new('Apricot porcelain');skin.diffuse_color=(1,.754,.624,1)
me.materials.append(skin)
for f in me.polygons:f.use_smooth=True
face.shape_key_add(name='Basis')
jaw=face.shape_key_add(name='Soft jaw')
cheek=face.shape_key_add(name='Malar')
for i,(x,y,z) in enumerate(V):
 jaw.data[i].co.x*=1-.071*exp(-((z+.077)/.024)**2)
 jaw.data[i].co.z+=.0012*bell(x,z,0,-.098,.022,.012)
 if y<-.01:
  cheek.data[i].co.y-=.0051*bell(abs(x),z,.046,-.042,.017,.029)
jaw.value=.64;cheek.value=.97
smooth=face.modifiers.new('Portrait surface','SUBSURF');smooth.levels=1;smooth.render_levels=2
# Save a native, non-destructive sculpt in human scale before evaluating for the game.
bpy.context.view_layer.update()
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'qa/mioSculpt.blend'))
evaluated=face.evaluated_get(bpy.context.evaluated_depsgraph_get())
mesh=evaluated.to_mesh()
mesh.calc_loop_triangles()
coords=[round(f,6) for v in mesh.vertices for f in (v.co.x,v.co.z,-v.co.y)]
indices=[v for tri in mesh.loop_triangles for v in tri.vertices]
# The mouth and eyelids should follow the real surface instead of floating light cards.
out=[['Mio',0xffdeca,coords,indices]]
(root/'src/mioSculptData.js').write_text('// Blender sculpt from art/mioSculpt.py\nexport default '+json.dumps(out,separators=(',',':'))+'\n',encoding='utf8')
print('Mio head',len(coords)//3,'vertices',len(indices)//3,'triangles')
evaluated.to_mesh_clear()
