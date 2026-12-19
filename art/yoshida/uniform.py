"""Half-court uniforms, one object per athlete with the player's in-game number."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from atelier import *
from bake import occlusion
from faces import setup
from hair import palette
from tailor import looks,arm,leg,waistband,torso,spine
from types import SimpleNamespace
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.unit_settings.system='METRIC'
bpy.context.preferences.filepaths.save_version=0
mat=color_material('Court • knit')
roster=[
 ('new0','06',False,'ffe0c9'),('new1','06',True,'ffdabe'),('riku','07',True,'f6c39f'),
 ('reserve','12',True,'f9cba9'),('runner','10',True,'f1b997'),('drummer','09',True,'ffd7b8'),
 ('botany','21',True,'f8d5c6'),('painter','22',False,'f1b997'),('tutor','29',True,'ffd7b8')]
def numbers(num,layer,shell):
 for x,id in zip((-42,42),num):
  for back in [False,True]:
   def strip(a,b,k,h):
    def print(u,t):
     dx=x+mix(a,b,u)-34
     angle=math.asin(dx/143)
     return shell(pi+angle if back else angle,1105+mix(k,h,t),6.5)
    layer.grid(6,5,print,'fff8e4',False,back)
   for i in { '0':'012345','1':'12','2':'01346','6':'023456','7':'012','9':'012356' }[id]:
    strip(*[(0,68,108,124),(52,68,60,110),(52,68,14,64),(0,68,0,16),(0,16,14,62),(0,16,60,112),(0,68,54,70)][int(i)])
res={}
for i,(id,num,male,skin) in enumerate(roster):
 name='new1' if male else 'new0'
 folder=bpy.data.collections.new(num+' • '+id)
 bpy.context.scene.collection.children.link(folder)
 ctx=SimpleNamespace(id=name,hair=palette[name],material=mat,team=i,collection=folder)
 setup(ctx)
 ctx.skin=skin;ctx.shadow=blend(skin,'b45955',.31)
 ctx.arm=armature(ctx,i*1.35)
 shoes=['fff8e6','c43531','e8bb5e','257489','d0801e','a64439','31746b','fff2ed','2f3141'][i]
 paint=('25293c','c03832','3c3140','ffb943','fff3e4') if i<6 else ('142c43','116c7a','15384f','93d4d1','fff4da')
 looks[name]=(*paint,shoes,'313043')
 q=Patch('Varsity '+id+' '+num,spine,channel=0)
 waistband(ctx,q,q)
 for side in sides:
  leg(ctx,q,q,side)
  arm(ctx,q,q,side)
 shell,_,_=torso(ctx,q,q)
 numbers(num,q,shell)
 q.build(ctx)
 occlusion([q])
 res[id]=dict(**packed([q]),axis=ctx.face_axis,number=num,male=male)
for area in bpy.context.screen.areas:
 if area.type=='VIEW_3D':
  s=area.spaces.active
  s.shading.type='SOLID';s.shading.color_type='VERTEX';s.overlay.show_overlays=False
  s.region_3d.view_location=(5.38,0,.93);s.region_3d.view_distance=6.7
  s.region_3d.view_perspective='ORTHO';s.region_3d.view_rotation=(.707107,.707107,0,0)
bpy.context.view_layer.update()
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Athletics.blend'),compress=True)
(root/'src'/'campusMatchData.js').write_text('// Basketball kits • art/yoshida/uniform.py\nexport default '+json.dumps(res,separators=(',',':'))+'\n',encoding='utf-8',newline='\n')
print('Court •',len(res),sum(len(v['bytes']) for v in res.values()))
