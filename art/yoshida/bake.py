"""Soft local occlusion. Ray casting stays in Blender, only baked pigment ships."""
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from math import sin, cos, sqrt
def occlusion(parts):
 blockers=[m for m in parts if m.name in ('Hair','Head','Coat','Stitches','Ponytail','Cadenza','PocketRadio','Keys','Stage','Sampler','Bench','House','Machiya','Terrace','Wall')]
 if not blockers:return
 points=[];triangles=[]
 for item in blockers:
  base=len(points)
  mesh=item.object.data;mesh.calc_loop_triangles()
  triangles.extend(tuple(base+j for j in f.vertices) for f in mesh.loop_triangles)
  points.extend(item.positions)
 tree=BVHTree.FromPolygons(points,triangles,all_triangles=True)
 # Fibonacci sampling favours sky bounces while keeping filled undersides.
 dirs=[]
 for i in range(19):
  y=(i+.51)/19*1.22-.223
  d=sqrt(1-y*y);a=2.39996323*i
  v=Vector((sin(a)*d,y,cos(a)*d));dirs.append((v,v*2.9))
 for m in parts:
  if m.channel in (2,3,6) or m.name=='Embroidery':continue
  depth={'Head':30,'Hair':33,'Coat':61,'Stitches':48,'Ponytail':33,'Machiya':413,'Terrace':363,'Wall':177,'House':398}.get(m.name,49)
  k={'Head':.179,'Hair':.28,'Coat':.342,'Stitches':.235,'Ponytail':.195}.get(m.name,.272)
  values=[]
  for p in m.positions:
   oc=0
   for v,bias in dirs:
    h=tree.ray_cast(p+bias,v,depth)[3]
    if h!=None:oc+=max(0,1-h/depth)
   values.append(min(.93,oc/len(dirs)))
  mesh=m.object.data
  neighbors=[[] for _ in values]
  for e in mesh.edges:
   i,j=e.vertices;neighbors[i].append(j);neighbors[j].append(i)
  for j in range(2):
   values=[.38*a+.62*sum(values[k] for k in neighbors[i])/max(1,len(neighbors[i])) for i,a in enumerate(values)]
  dye=[]
  for i,rgb in enumerate(m.colors):
   b=k*max(0,values[i]-.052)
   c=tuple(max(0,min(255,round(val*(1-b*t)))) for val,t in zip(rgb,(.96,1.084,.912)))
   m.colors[i]=c
   dye.extend((c[0]/255,c[1]/255,c[2]/255,1))
  mesh.color_attributes.get('Dye').data.foreach_set('color_srgb',dye)
