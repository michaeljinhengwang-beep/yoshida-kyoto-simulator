"""Yoshida first week. Build the named cast's dress pieces in Blender 4.5.
Run from the project root with --factory-startup --background --python art/electiveCostume.py.
Dimensions are landmarks in millimetres on each unscaled Rocketbox bind pose.
Each collection becomes one rigid accessory attached to a single animated bone.
"""
from pathlib import Path
import json, bpy, bmesh, math
from math import pi, sin, cos
from mathutils import Vector, Euler
ROOT=Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.unit_settings.length_unit='MILLIMETERS'
scene['coordinates']='Asset origin is the foot plane. Metric, Z up. One collection per socket.'
TAU=pi*2
materials={}
parts={}
def socket(key):
    global collection
    collection=bpy.data.collections.new(key)
    scene.collection.children.link(collection)
    parts[key]=[]
def piece(name,color,verts,faces):
    geo=bpy.data.meshes.new(name)
    geo.from_pydata([(x*.001,-z*.001,y*.001) for x,y,z in verts],[],faces)
    geo.update()
    bm=bmesh.new()
    bm.from_mesh(geo)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    bmesh.ops.triangulate(bm,faces=bm.faces[:])
    bm.to_mesh(geo)
    bm.free()
    geo.update()
    if color not in materials:
        mat=bpy.data.materials.new('Swatch %06X'%color)
        mat.diffuse_color=tuple((((color>>i)&255)/255)**2.2 for i in (16,8,0))+(1,)
        materials[color]=mat
    geo.materials.append(materials[color])
    for p in geo.polygons:p.use_smooth=True
    obj=bpy.data.objects.new(name,geo)
    collection.objects.link(obj)
    parts[collection.name].append((obj,color))
def surface(name,col,rows,loop=False,cap=True):
    n=len(rows[0])
    faces=[]
    for i in range(len(rows) if loop else len(rows)-1):
        k=i*n
        h=((i+1)%len(rows))*n
        for j in range(n):
            t=(j+1)%n
            faces.append((k+j,k+t,h+t,h+j))
    if cap and not loop:
        faces.extend([tuple(reversed(range(n))),tuple(range(h,h+n))])
    piece(name,col,[p for row in rows for p in row],faces)
def turns(n):
    return [TAU*i/n for i in range(n)]
def bead(name,col,center,rad,rot=(0,0,0),n=9,m=5):
    R=Euler(rot,'XYZ').to_matrix()
    a,b,c=rad
    rows=[]
    for i in range(m+1):
        v=(i/m-.5)*(pi-.14)
        rows.append([Vector(center)+R@Vector((a*cos(v)*cos(t),b*sin(v),c*cos(v)*sin(t))) for t in turns(n)])
    surface(name,col,rows)
def cord(name,col,points,r,n=6,loop=False,aspect=1,guide=(0,0,1)):
    q=[Vector(p) for p in points]
    ref=Vector(guide)
    rows=[]
    for i,p in enumerate(q):
        axis=(q[(i+1)%len(q)]-q[i-1]) if loop else (q[min(len(q)-1,i+1)]-q[max(0,i-1)])
        axis.normalize()
        u=axis.cross(ref).normalized()
        ref=u.cross(axis).normalized()
        rad=r[i] if isinstance(r,list) else r
        rows.append([p+rad*(u*cos(t)+ref*aspect*sin(t)) for t in turns(n)])
    surface(name,col,rows,loop)
def band(name,col,at,axis,rings,n=16):
    z=Vector(axis).normalized()
    x=z.cross(Vector((0,0,1))).normalized()
    y=z.cross(x)
    rows=[[Vector(at)+z*d+r*(x*cos(t)+y*sin(t)) for t in turns(n)] for d,r in rings]
    surface(name,col,rows,True)

socket('aoi.Head')
# A warm chestnut loose knot tied halfway up. The bun is built from
# individually twisting locks with an ivory-and-coral camellia comb.
dark=0x412921
chestnut=0x573629
gilt=0xdda64e
sea=0x24786f
bead('Knotted chignon',dark,(-11,1737,-102),(61,56,59),(.32,.16,-.27),16,9)
for j in range(11):
    q=[]
    for i in range(9):
        a=TAU*j/11+i*.13
        b=(i-4)*.34
        q.append((-11+56*cos(a)*cos(b),1736+48*sin(b),-102+54*sin(a)*cos(b)-13*sin(b)))
    cord('Wound lock', [chestnut,0x684434,0x4d3025,0x734939][j%4],q,[4,9,13,17,20,17,14,10,4],6,aspect=.72)
cord('Knot ribbon',sea,[(-8+53*cos(t),1706+14*sin(t),-85+50*sin(t)) for t in turns(18)],6,7,True,1.5,(0,1,0))
for j in range(3):
    t=(j-1)*6
    cord('Velvet headband',sea if not j else (0xe4c17e if j==1 else 0x125753),
      [(94*cos(a),1593+143*sin(a),-16+10*sin(a)+t) for a in [pi*k/18 for k in range(19)]],3 if j!=1 else 1.5,6)
for a in turns(7):
    bead('Camellia outer petal',0xffc4aa,(63+16*cos(a),1684+16*sin(a),44),(16,10,6),(.12,.08,a),8,4)
for a in turns(5):
    bead('Camellia heart petal',0xffead0,(63+8*cos(a+.36),1684+8*sin(a+.36),50),(12,7,5),(.12,.12,a+.36),7,4)
bead('Stamen',gilt,(63,1684,56),(7,7,6))
for s in [-1,1]:
    bead('Pressed leaf',sea,(63+24*s,1669,37),(16,6,5),(.11,.26,.63*s))
    cord('Gold hairpin',gilt,[(-90,1634+6*s,12),(-82,1641+6*s,34),(-72,1646+6*s,49)],1.6)
    cord('Drop chain',gilt,[(85*s,1577,10),(85*s,1558,14),(86*s,1548,16)],1.6)
    bead('Jade drop',sea,(86*s,1545,16),(5,9,5))
socket('riku.Head')
# A sweatband follows the actual brow line and rises over the hair.
def wrap(name,col,profile):
    rows=[]
    for d,h in profile:
        rows.append([((103+d)*sin(t),1734+h+6*cos(t),-2+(124+d)*cos(t)) for t in turns(34)])
    surface(name,col,rows,True)
wrap('Woven team red',0xb52723,[(-3,-16),(0,-16.5),(1,-14),(1,12),(0,16),(-3,16),(-6,13),(-6,-13)])
for s in [-1,1]:
    wrap('Cream binding',0xfff0cb,[(.25,s*11),(2,s*11),(2,s*13),(.25,s*13)])
for i in range(3):
    d=(i-1)*7
    cord('Relay stitch',0xffeacd,[(d-3,1735,124),(d+3,1745,124)],1.63)

for side,s in [('L_',1),('R_',-1)]:
    socket('riku.'+side+'Forearm')
    axis=(172*s,-184,100)
    wrist=Vector((416*s,1230,-19))+Vector(axis)*.892
    band('Terry wrist support',0x1d3142,wrist,axis,[(-21,43),(-21,47),(-19,50),(-11,51),(12,49),(22,47),(23,44),(22,38),(-20,38)])
    for h,col in [(-12,0xc83326),(-5,0xf4dcc5),(3,0xc83326)]:
        r=50-h*.094
        band('Varsity stripes',col,wrist,axis,[(h-2,r-1),(h-2,r+2),(h+2,r+2),(h+2,r-1)])

socket('kiryu.Head')
black=0x372c29
brass=0xb8884e
for s in [-1,1]:
    # Narrow brow, raised endpieces and bridge. The eyes remain unobscured.
    lens=[(34*s+25.4*cos(t),1685+21.6*sin(t),135.6-3.7*s*cos(t)) for t in turns(26)]
    cord('Antique tortoise round frame',black,lens,2.35,7,True)
    cord('Upper rim glint',brass,[(34*s+25.71*cos(t),1685+21.9*sin(t),137.3-3.7*s*cos(t)) for t in [i*pi/14 for i in range(15)]],.83,5)
    cord('Hinged temple',black,[(59*s,1689,131),(68*s,1689,128),(76*s,1687,111),(83*s,1684,74),(85*s,1683,35),(84*s,1679,15),(83*s,1665,8)],2.3,6,guide=(0,1,0))
    bead('Spring hinge',brass,(63*s,1689,130),(4.8,3,3),n=7,m=3)
    bead('Nose rest',brass,(11*s,1677,132),(2,5.3,1.7),(.1,0,.23*s),7,3)
cord('Raised saddle',brass,[(x,1688+5*cos(x*.139),139-.016*x*x) for x in [-10,-7,-4,0,4,7,10]],2.05,7)

# Silver temples, swept side part and visible salt-and-pepper comb lines.
bead('Side part base',0x38363a,(-4,1767,21),(77,58,84),(.14,0,.136),19,9)
for s in [-1,1]:
    for j in range(7):
        z=71-j*17
        cord('Silver temple', [0x625e5c,0x423f40,0x837d79,0x565155][j%4],
          [(s*75,1678+4*j,z),(s*81,1711,z-4),(s*80,1746,z-14),(s*72,1773,z-24),(s*48,1795,z-33)],
          [1.5,6,11,11,6],6,aspect=.69,guide=(1,0,0))
for j in range(10):
    z=112-j*15
    v=(j/10)**2
    pts=[(54,1745-7*v,z-12),(38,1771+8*v,z+3),(21,1799,z+1),(-4,1816,z-4),(-32,1814,z-11),(-57,1796,z-24),(-79,1762,z-34),(-82,1732,z-44)]
    cord('Swept lock',[0x39353a,0x524f50,0x474246,0x5d5553][j%4],pts,[3,10,13,14,14,12,9,3],6,aspect=.83)
    if j in (0,1,3,5):
        cord('Single pale lock',0x988f88,[(x,y+6,z+8) for x,y,z in pts[1:7]], [.8,2.1,2.3,2.4,1.6,.8],5)
for j in range(4):
    z=89-j*20
    cord('Short part',0x575357 if j%2 else 0x716964,[(29,1783,z),(50,1792,z-6),(74,1767,z-16),(81,1738,z-28)], [4,13,13,5],7)

# Split the fringe into staggered swept strands above the brows.
for j in range(6):
    h=j*6
    pts=[(42,1760+h*.29,91),(31,1763+h*.6,102),(18,1762+h*.9,107),
         (2,1759+h*1.17,111),(-18,1754+h*1.33,112),(-36,1753+h*1.2,104),
         (-55,1759+h*.9,91),(-67,1761+h*.47,79),(-78,1746+h*.22,61)]
    cord('Layered fringe',[0x302e32,0x433e3d,0x514b49,0x342f32,0x484345,0x3e3735][j],
         pts,[4,9,11,10,9,9,9,9,2],7,aspect=1.47)
    for k in (0,1):
        cord('Fine comb lines',0x877973 if j==2 else 0x625958,
           [(x,y+k*2.75,z+13) for x,y,z in pts[1:7]],[.45,1.25,1.7,1.2,.7,.3],5)
for s in [-1,1]:
    for k in range(4):
        cord('Silver sideburns',0x867c70 if k==1 else 0x4a4544,
             [(s*74,1688,52+k*4),(s*78,1719,54+k*4),(s*76,1747,53+k*5),(s*70,1771,53+k*5)],
             [1,3,4,1.3],5)
# Arrange the editable collections apart for a clean front view. Geometry
# remains in its own bind space and is exported before scene placement.
# Inverse bone.matrixWorld from the loader at rest, before any mixer
# action. GLTF skin inverse bind matrices include the compressed vertex
# decode transform, which should not be applied to these unquantised meshes.
from mathutils import Matrix
head=[0,0,1,0,.98850489,-.15118831,0,0,.1511884,.98850487,0,0,-1.57004582,.23189635,0,1]
bind={'aoi.Head':[0,0,1,0,.98744814,-.15794296,0,0,.15794305,.98744813,0,0,-1.49440369,.29588416,0,1],
    'kiryu.Head':head,'riku.Head':head,
    'riku.L_Forearm':[.63301511,.36186336,.68435856,0,-.68027603,-.16190801,.71484979,0,.36948111,-.91806355,.14367688,0,.5803222,.03089771,-1.16120859,1],
    'riku.R_Forearm':[-.63301432,-.36186647,.68435755,0,-.68027546,-.16190784,-.71485022,0,.3694831,-.9180622,-.14367893,0,.58032235,.03089809,1.16120863,1]}
data={}
for key,rows in parts.items():
    inverse=Matrix([bind[key][i:i+4] for i in (0,4,8,12)]).transposed()
    data[key]=[]
    for obj,swatch in rows:
        pos=[]
        for v in obj.data.vertices:
            x,y,z=v.co
            pos.extend(round(c,5) for c in inverse@Vector((x,z,-y)))
        ind=[k for p in obj.data.polygons for k in p.vertices]
        data[key].append([obj.name,swatch,pos,ind])
        obj.location.x={'aoi':-1.05,'riku':0,'kiryu':1.05}[key.split('.')[0]]
out=ROOT/'src/electiveCostumeData.js'
out.write_text('// Generated from art/electiveCostume.py in Blender.\nexport default '+json.dumps(data,separators=(',',':'))+'\n',encoding='utf8')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'qa/electiveCostume.blend'),compress=True)
print('Costume pieces',len(bpy.data.objects),'bytes',out.stat().st_size)
