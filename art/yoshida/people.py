"""Rebuild editable geometry, performance keys and game resources with Blender 4.5.
node art/yoshida/rig.mjs
blender --background --factory-startup --python-exit-code 2 --python art/yoshida/people.py
Pass -- heads or -- new1 [new0 ...] to inspect individual characters without replacing game data.
"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from atelier import *
from bake import occlusion
from faces import setup,visage,profiles
from hair import coiffure,palette
from types import SimpleNamespace
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
heads='heads' in args
subset=[s for s in args if s in profiles]
if not heads:from tailor import wardrobe
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.unit_settings.system='METRIC'
bpy.context.scene.render.engine='BLENDER_EEVEE_NEXT'
bpy.context.preferences.filepaths.save_version=0
material=color_material('Kyoto • hand-painted tones')
result={}
for i,name in enumerate(subset or list(profiles)):
 t=time.monotonic()
 folder=bpy.data.collections.new(name);bpy.context.scene.collection.children.link(folder)
 c=SimpleNamespace(id=name,hair=palette[name],collection=folder,material=material)
 setup(c)
 c.arm=armature(c,i*(.49 if heads else 1.56))
 parts=visage(c)+coiffure(c)
 if not heads:parts+=wardrobe(c)
 for m in parts:
  o=m.build(c)
  if m.channel==6:o.hide_set(True);o.hide_render=True
 if 'flat' not in args:occlusion(parts)
 if not heads:parts.append(low(c,parts,.103))
 result[name]=dict(**packed(parts),axis=c.face_axis,iris=c.iris,male=c.male)
 print(name,round(time.monotonic()-t,3),len(result[name]['bytes']),[p.name+' '+str(len(p.positions)) for p in parts],flush=True)
for area in bpy.context.screen.areas:
 if area.type=='VIEW_3D':
  s=area.spaces.active
  s.shading.type='SOLID';s.shading.color_type='VERTEX'
  s.shading.light='STUDIO';s.shading.show_cavity=True;s.shading.show_shadows=True
  s.overlay.show_overlays=False
  s.region_3d.view_location.x=(len(result)-1)*(.49 if heads else 1.56)/2
  s.region_3d.view_location.z=1.63 if heads else 1.35
  s.region_3d.view_distance=1.37 if heads else 4.6
  s.region_3d.view_perspective='ORTHO'
  s.region_3d.view_rotation=(.707107,.707107,0,0)
bpy.context.view_layer.update()
doc='Heads' if heads else 'Prototype' if subset else 'Yoshida'
bpy.ops.wm.save_as_mainfile(filepath=str(out/(doc+'.blend')),compress=True)
script=root/'src'/'campusFigureData.js' if not (subset or heads) else out/'figures.js'
script.write_text('// Generated from art/yoshida/people.py\nexport default '+json.dumps(result,separators=(',',':'))+'\n',encoding='utf8',newline='\n')
