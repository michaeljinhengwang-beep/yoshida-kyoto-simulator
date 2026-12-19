"""Mesh and rig utilities for Yoshida. Artist space is millimetres, Y up, Z forward.
The Blender scene is in metres, Z up. Shape keys and armature weights remain editable.
"""
import bpy, math, json, struct, base64, gzip, time, sys, os
from pathlib import Path
from mathutils import Vector, Euler
from mathutils.bvhtree import BVHTree
from math import pi, sqrt, cos, sin, exp, tanh, atan2, copysign
from functools import lru_cache
here=Path(__file__).resolve().parent
root=here.parents[1]
out=root/'dist'/'Atelier'
out.mkdir(exist_ok=True,parents=True)
poses=json.loads((here/'bind.json').read_text())
TAU=pi*2
sides=(-1,1)
def clamp(t):return max(0,min(t,1))
def mix(a,b,t):return a+(b-a)*t
def smooth(a,b,x):
 t=clamp((x-a)/(b-a))
 return t*t*(3-2*t)
def pwr(x,p):return copysign(abs(x)**p,x)
def bell(x,x0,w):return exp(-((x-x0)/w)**2)
def curve(points,t):
 n=len(points)-1
 if not n:return points[0]
 x=clamp(t)*n;i=min(int(x),n-1);x-=i
 a,b,c,d=points[max(i-1,0)],points[i],points[i+1],points[min(i+2,n)]
 return b+(c-a+((a*2-b*5+c*4-d)+(b*3-a-c*3+d)*x)*x)*(.5*x)
def line(p,t):
 if type(p) in (list,tuple):return curve(p,t)
 return p(t) if callable(p) else p
def blend(a,b,t):return tuple(round(mix(x,y,clamp(t))) for x,y in zip(rgb(a),rgb(b)))
def shade(c,k):return tuple(min(255,max(0,round(x*k))) for x in rgb(c))
@lru_cache(None)
def rgb(c):
 if isinstance(c,str):c=int(c,16)
 if isinstance(c,tuple):return c
 return (c>>16,(c>>8)&255,c&255)
def world(p):return (p[0]*.001,-p[2]*.001,p[1]*.001)
def local(p):return (p[0]*1000,p[2]*1000,-p[1]*1000)
def convert(p):return Vector(world(p))
def weights(a,b,v):return a if v<.006 else b if v>.994 else (a,b,round(255*v))
def frame(t,n):
 b=t.cross(n)
 if b.length<1e-6:b=t.cross(Vector((1,0,0)))
 b.normalize();return b,b.cross(t).normalized()
def vec(p):return p if isinstance(p,Vector) else Vector(p)
class Patch:
 def __init__(self,name,bind='Head',shift=(0,0,0),scale=(1,1,1),channel=0):
  self.name=name;self.positions=[];self.colors=[];self.faces=[];self.influences=[];self.uv=[]
  self.skin=bind;self.shift=Vector(shift);self.scale=Vector(scale);self.channel=channel
  self.morph={};self.parts=[]
 def point(self,xyz,color,weight=None,uv=(0,0)):
  xyz=vec(xyz)
  self.positions.append(self.shift+xyz*self.scale)
  self.colors.append(rgb(color))
  self.influences.append(weight if weight else self.skin(xyz) if callable(self.skin) else self.skin)
  self.uv.append(uv)
 def grid(self,n,h,fn,color,closed=True,flip=False,caps=False,skin=None,uv=None):
  start=len(self.positions);step=n if closed else n+1
  for j in range(h+1):
   t=j/h
   for i in range(step):
    u=i/n;p=fn(u,t);v=vec(p)
    c=color(u,t,v) if callable(color) else color
    self.point(v,c,skin(u,t,v) if callable(skin) else skin,uv(u,t,v) if uv else (0,0))
    if i<n and j<h:
     k=start+j*step+i;r=start+j*step+(i+1)%step
     f=(k,r,r+step,k+step)
     self.faces.append(f[::-1] if flip else f)
  if closed and caps:
   self.faces.append(tuple(range(start,start+n))[::1 if flip else -1])
   self.faces.append(tuple(range(start+h*n,start+h*n+n))[::-1 if flip else 1])
  return start
 def spin(self,rows,c,n=24,sub=1,power=1,mod=None,skin=None,caps=True):
  # [height, width radius, depth radius, z offset, x offset]
  val=[Vector(tuple(r)+(0,)*(5-len(r))) for r in rows]
  def pt(u,t):
   y,w,d,z,x=curve(val,t);a=TAU*u
   p=Vector((x+w*pwr(sin(a),power),y,z+d*pwr(cos(a),power)))
   return mod(p,a,t) if mod else p
  self.grid(n,sub*(len(rows)-1),pt,c,caps=caps,skin=skin)
 def ball(self,p,r,c,n=12,h=8,rotation=None,sharp=1,skin=None):
  p=vec(p);r=vec(r);rot=Euler(rotation).to_matrix() if rotation else None
  def pt(u,v):
   a=TAU*u;b=pi*(v-.5)*.994
   z=Vector((pwr(sin(a)*cos(b),sharp),pwr(sin(b),sharp),pwr(cos(a)*cos(b),sharp)))*r
   return p+(rot@z if rot else z)
  self.grid(n,h,pt,c,caps=True,skin=skin)
 def cord(self,path,r,c,n=6,m=None,ref=(0,0,1),flat=1,power=1,caps=True,skin=None,twist=0):
  # Sweep a section through a rotation-minimising moving frame.
  guide=[vec(x) for x in path];normal=vec(ref)
  m=m or max(2,(len(path)-1)*3)
  points=[]
  for i in range(m+1):
   v=i/m;p=curve(guide,v)
   tangent=(curve(guide,v+.003)-curve(guide,v-.003)).normalized()
   side,normal=frame(tangent,normal)
   t=line(twist,v)
   points.append((p,(side*cos(t)+normal*sin(t))*line(r,v),(normal*cos(t)-side*sin(t))*line(r,v)*line(flat,v)))
  def pt(u,v):
   p,b,l=points[round(v*m)]
   return p+b*pwr(cos(TAU*u),power)+l*pwr(sin(TAU*u),power)
  self.grid(n,m,pt,c,caps=caps,skin=skin)
  return points
 def arc(self,p,w,h,r,c,rot=0,depth=0,angle=(0,TAU),n=22,skin=None):
  path=[]
  for i in range(n+1):
   a=mix(*angle,i/n);x=w*sin(a);y=h*cos(a)
   path.append((p[0]+x*cos(rot)-y*sin(rot),p[1]+y*cos(rot)+x*sin(rot),p[2]+depth*sin(a)))
  self.cord(path,r,c,5,n,skin=skin)
 def strip(self,a,b,c,n=0,k=2,lift=0,skin=None):
  a=[vec(p) for p in a];b=[vec(p) for p in b]
  def pt(u,t):return curve(a,t).lerp(curve(b,t),u)+Vector((0,0,lift*sin(pi*u)))
  self.grid(k,n or max(len(a),len(b))*2,pt,c,closed=False,skin=skin)
 def shape(self,key,p):
  self.morph[key]=[self.shift+vec(v)*self.scale for v in p]
 def build(self,ctx,smooth=True):
  mesh=bpy.data.meshes.new(ctx.id+' • '+self.name)
  mesh.from_pydata([world(p) for p in self.positions],[],self.faces);mesh.update()
  obj=bpy.data.objects.new(mesh.name,mesh);ctx.collection.objects.link(obj);obj.parent=ctx.arm
  data=mesh.color_attributes.new('Dye','BYTE_COLOR','POINT').data
  colors=[]
  for c in self.colors:colors.extend((c[0]/255,c[1]/255,c[2]/255,1))
  data.foreach_set('color_srgb',colors)
  mesh.materials.append(ctx.material)
  mesh.polygons.foreach_set('use_smooth',[smooth]*len(mesh.polygons))
  self.object=obj
  if self.morph:
   obj.shape_key_add(name='Basis')
   for key,m in self.morph.items():
    block=obj.shape_key_add(name=key)
    block.data.foreach_set('co',[z for pt in m for z in world(pt)])
  indices={}
  for i,w in enumerate(self.influences):
   if not w:continue
   if isinstance(w,str):indices.setdefault((w,255),[]).append(i)
   else:
    a,b,k=w;indices.setdefault((a,255-k),[]).append(i);indices.setdefault((b,k),[]).append(i)
  for (key,k),group in indices.items():
   v=obj.vertex_groups.get(key) or obj.vertex_groups.new(name=key)
   v.add(group,k/255,'REPLACE')
  if ctx.arm and indices:
   rig=obj.modifiers.new('Yoshida • motion','ARMATURE')
   rig.object=ctx.arm
  if self.channel==2:
   uv=mesh.uv_layers.new(name='Iris')
   uv.data.foreach_set('uv',[c for l in mesh.loops for c in self.uv[l.vertex_index]])
  return obj

def color_material(name):
 m=bpy.data.materials.new(name);m.use_nodes=True
 t=m.node_tree;v=t.nodes.new('ShaderNodeVertexColor');v.layer_name='Dye';v.location=(-500,150)
 p=t.nodes.get('Principled BSDF');t.links.new(v.outputs[0],p.inputs['Base Color'])
 p.inputs['Roughness'].default_value=.74
 return m
def armature(ctx,x):
 data=bpy.data.armatures.new(ctx.id+' • deformation rig')
 rig=bpy.data.objects.new(ctx.id+' • rig',data)
 ctx.collection.objects.link(rig)
 bpy.context.view_layer.objects.active=rig
 rig.select_set(True);bpy.ops.object.mode_set(mode='EDIT')
 joints=ctx.pose
 for name,(a,b,c,p) in joints.items():
  if name not in ('Bip01','Pelvis','Spine','Spine1','Spine2','Head','Neck') and name[:2] not in ('L_','R_'):continue
  bone=data.edit_bones.new(name)
  bone.head=world((a,b,c))
  child=next((v for k,v in joints.items() if v[-1]==name and not k.endswith(('Thigh','Clavicle','Finger0','Finger1','Finger3','Finger4')) and name!='Head'),None)
  if child:bone.tail=world(child)
  else:bone.tail=bone.head+Vector((0,0,.195) if name=='Head' else (0,-.009,-.016))
  if p:bone.parent=data.edit_bones.get(p)
 bpy.ops.object.mode_set(mode='OBJECT');rig.select_set(False)
 data.display_type='STICK';rig.location.x=x
 rig.show_in_front=False;rig.hide_set(True)
 return rig

def vi(z):
 a=[]
 while z>=128:a.append(128|(z&127));z>>=7
 a.append(z);return bytes(a)
def svi(z):return vi((z<<1)^(z>>31))
def packed(items):
 """Interleaved XYZ deltas, RGB, armature and shape deltas. No geometry is triangulated on the phone."""
 buf=bytearray();bones=[];desc=[]
 def index(name):
  if name not in bones:bones.append(name)
  return bones.index(name)
 for m in items:
  count=len(m.positions)
  mesh=m.object.data
  mesh.calc_loop_triangles()
  desc.append([m.name,m.channel,count,len(mesh.loop_triangles)*3,list(m.morph)])
  here=[0,0,0]
  for k,p in enumerate(m.positions):
   for j in range(3):
    a=round(p[j]*32);buf.extend(svi(a-here[j]));here[j]=a
   buf.extend(m.colors[k])
   if m.channel in (0,1,5,6):
    w=m.influences[k]
    if isinstance(w,str):buf.extend((index(w),))
    else:buf.extend((128+index(w[0]),index(w[1]),w[2]))
   if m.channel==2:
    for x in m.uv[k]:buf.extend(svi(round(x*1024)))
   for vs in m.morph.values():
    for j in range(3):buf.extend(svi(round((vs[k][j]-p[j])*64)))
  a=0
  for tri in mesh.loop_triangles:
   for i in tri.vertices:buf.extend(svi(i-a));a=i
 return dict(parts=desc,joints=bones,bytes=base64.b64encode(gzip.compress(buf,compresslevel=6,mtime=0)).decode('ascii'))

def low(ctx,objects,rate=.22):
 """Use Blender's topology-aware edge collapse for the campus viewing distance."""
 patch=Patch('Walkway',channel=5)
 ctx.collection.hide_viewport=False
 for src in objects:
  if src.channel in (1,6) or src.name in ('Stitches','Iris','Embroidery'):continue
  obj=src.object
  mod=obj.modifiers.new('Campus distance','DECIMATE');mod.ratio=.131 if src.name in ('Eyelids','Mouth') else rate if src.name not in ('Head','Hair','Coat') else rate*.9
  result=obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
  m=result.to_mesh();dye=m.color_attributes.get('Dye')
  names=[g.name for g in obj.vertex_groups];base=len(patch.positions)
  for v in m.vertices:
   ws=sorted([(g.weight,names[g.group]) for g in v.groups],reverse=True)
   w=weights(ws[0][1],ws[1][1],ws[1][0]/(ws[0][0]+ws[1][0])) if len(ws)>1 and ws[0][0]>0 else ws[0][1] if ws else 'Head'
   col=dye.data[v.index].color_srgb
   patch.point(local(v.co),tuple(round(clamp(c)*255) for c in col[:3]),w)
  for f in m.polygons:patch.faces.append(tuple(i+base for i in f.vertices))
  result.to_mesh_clear();obj.modifiers.remove(mod)
 patch.build(ctx);patch.object.hide_render=True;patch.object.hide_set(True)
 return patch
