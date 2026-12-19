"""Yoshida first week · two unique sets of hand-modelled schoolbag accessories.
Build with Blender 4.5, blender -b --factory-startup --python art/studentKit.py.
Working coordinates are millimetres, X across the pack, Y away from the
wearer and Z up. Each collection is fitted to its actual skin at export.
"""
from pathlib import Path
import bpy, bmesh, json
from math import sin, cos, pi, copysign, sqrt
from mathutils import Vector
base = Path(__file__).resolve().parent.parent
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.unit_settings.system = 'METRIC'
sc.unit_settings.length_unit = 'MILLIMETERS'
sc.render.engine = 'BLENDER_EEVEE_NEXT'
sc.world=bpy.data.worlds.new('Overcast courtyard')
sc.world.color=(.52,.55,.59)
sc.view_settings.view_transform='Standard'
mats={}
ivory=0xffebca
white=0xfffcf4
ink=0x282031
copper=0xb86e3a
brass=0xedbd63
sage=0x408577
red=0xd5443a
denim=0x243849
dark=0x1c2a3a
caramel=0xe4853e
apricot=0xf5ab63
rose=0xff8681
tau=2*pi

def material(swatch):
    if swatch not in mats:
        m=bpy.data.materials.new('%06x'%swatch)
        m.diffuse_color=[((swatch>>k & 255)/255)**2.2 for k in (16,8,0)]+[1]
        m.roughness=.73
        mats[swatch]=m
    return mats[swatch]

def mesh(name,swatch,verts,faces):
    g=bpy.data.meshes.new(name)
    g.from_pydata([Vector(v)*.001 for v in verts],[],faces)
    bm=bmesh.new()
    bm.from_mesh(g)
    bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=.000003)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    bmesh.ops.triangulate(bm,faces=bm.faces[:])
    bm.to_mesh(g);bm.free();g.update()
    for p in g.polygons:p.use_smooth=True
    o=bpy.data.objects.new(name,g)
    collection.objects.link(o)
    o.data.materials.append(material(swatch))
    o['swatch']=swatch
    return o

def soft(a,e): return copysign(abs(a)**e,a)
def lathe(name,c,at,profile,n=12,ratio=1,e=1,axis='z',tilt=0):
    # Profile rows are (height,radius), with rounded bevels at contour changes.
    verts,faces=[],[]
    for i,(h,r) in enumerate(profile):
        for j in range(n):
            a=j*tau/n
            x,y=r*soft(cos(a),e),r*ratio*soft(sin(a),e)
            x,y,z=(x,y,h) if axis=='z' else (x,h,y) if axis=='y' else (h,x,y)
            x,z=cos(tilt)*x+sin(tilt)*z,cos(tilt)*z-sin(tilt)*x
            verts.append((x+at[0],y+at[1],z+at[2]))
            if i:
                a,b=(i-1)*n+j,(i-1)*n+(j+1)%n
                faces.append((a,b,b+n,a+n))
    faces.extend((tuple(range(n-1,-1,-1)),tuple(range(len(verts)-n,len(verts)))))
    return mesh(name,c,verts,faces)

def puff(name,c,at,w,d,h,n=10,steps=6,e=.9,tilt=0):
    angles=[(i/steps-.5)*3.06 for i in range(steps+1)]
    lathe(name,c,at,[(h*soft(sin(a),e),w*soft(cos(a),e)) for a in angles],n,d/w,e,tilt=tilt)
def box(name,c,at,w,d,h,tilt=0):
    lathe(name,c,at,[(-h,w*.92),(-.8*h,w),(.8*h,w),(h,.92*w)],12,d/w,.22,tilt=tilt)
def wire(name,c,line,r=2,n=6,loop=False):
    verts,faces=[],[]
    line=list(map(Vector,line))
    ref=Vector((0,1,0))
    for i,p in enumerate(line):
        before=line[i-1] if i or loop else p
        after=line[(i+1)%len(line)] if loop or i+1<len(line) else p
        t=(after-before).normalized()
        if abs(ref.dot(t))>.995:ref=Vector((1,0,0))
        v=t.cross(ref).normalized()
        ref=v.cross(t).normalized()
        for j in range(n):
            a=tau*j/n
            verts.append(p+r*(ref*cos(a)+v*sin(a)))
            if i or loop:
                k=(i-1)%len(line)
                faces.append((k*n+j,k*n+(j+1)%n,i*n+(j+1)%n,i*n+j))
    if not loop:
        faces.extend((tuple(range(n-1,-1,-1)),tuple(range(len(verts)-n,len(verts)))))
    mesh(name,c,verts,faces)
def hoop(name,c,x,y,z,w,h,r):
    wire(name,c,[(x+w*cos(tau*i/16),y,z+h*sin(tau*i/16)) for i in range(16)],r,6,True)
def badge(name,c,p,r,h=2):
    lathe(name,c,p,[(-h,r*.93),(-.64*h,r),(.64*h,r),(h,r*.94)],20,axis='y')

def fox():
    # A small fox sewn from warm felt, brass split ring and wraparound scarf.
    wire('Zipper ribbon',red,[(-72,301,1109),(-78,312,1106),(-79,315,1097),(-71,314,1091)],3.2)
    hoop('Split ring',brass,-73,321,1099,9,11,2)
    puff('Felt hanging tab',copper,(-73,322,1087),4,4,8,8,4)
    puff('Tail',caramel,(-109,326,1024),11,10,21,10,5,.88,-.65)
    puff('Tail tip',ivory,(-120,326,1040),9,8,10,9,5,.92,-.58)
    puff('Body',caramel,(-73,324,1014),23,20,25,12,7)
    puff('Tummy',ivory,(-73,340,1015),14,6,18)
    for s in [-1,1]:
        puff('Mitten',copper,(-73+s*13,330,996),10,13,10,8,5,.8)
        puff('Arm',apricot,(-73+s*22,338,1021),7,8,13,10,4,.95,-s*.44)
        x=-73+s*23
        lathe('Pointed ear',caramel,(x,326,1070),[(-8,15),(3,13),(14,7),(21,2)],9,.8,tilt=s*.32)
        lathe('Ear lining',0x974432,(x,335,1072),[(-3,10),(5,7),(13,2)],8,.35,tilt=s*.3)
    puff('Fox head',caramel,(-73,327,1057),38,29,28,16,9,.78)
    for s in [-1,1]:
        puff('Cheek',ivory,(-73+s*13,350,1048),20,10,12,12,6,.86,s*-.17)
        puff('Eye',ink,(-73+s*15,355,1060),4,3.4,5,9,5)
        puff('Catchlight',white,(-74+s*15,358,1062),1.4,1,1.5,6,4)
        puff('Blush',rose,(-73+s*23,358,1050),5.4,1.4,2.6,8,4)
        wire('Embroidered smile',ink,[(-73,360,1048),(-73+s*3,361,1045),(-73+s*7,360,1046)],.85,5)
    puff('Nose',ink,(-73,361,1051),5.8,4,3.8,10,5)
    puff('Scarf',sage,(-73,329,1033),28,25,6,12,4)
    for s in [-1,1]:
        puff('Ribbon',sage,(-73+s*9,351,1031),10,4,6,9,5,.71,-s*.24)
    puff('Bow knot',brass,(-73,356,1030),5,4,5,8,4)

def flask():
    p=(125,181,1100)
    lathe('Tea flask',0xb75a52,p,[(-3,15),(5,20),(84,20),(88,19),(91,17)],14)
    lathe('Tea flask shoulder',0xf4b694,p,[(30,20.4),(81,20.4),(88,20),(94,16)],14)
    lathe('Bottle collar',brass,p,[(94,15),(98,15)],12)
    lathe('Bottle cap',ivory,p,[(98,18),(100,19),(117,19),(120,16)],12)
    wire('Wrist loop',red,[(139,187,1205),(146,194,1197),(151,196,1181),(149,194,1168),(143,191,1158),(139,185,1164)],2)
    for i in range(5):
        a=tau*i/5
        puff('Plum blossom',ivory,(125+5*sin(a),201,1154+5*cos(a)),3,1.6,4.2,6,4,.9,a)
    puff('Stamen',copper,(125,202,1154),2.3,1.5,2.3,6,4)

def blossom():
    # Raised enamel pin and a small sakura pin against the canvas pocket.
    badge('Sage pin',0x398779,(38,299,1056),25,3)
    hoop('Raised rim',brass,38,302,1056,23,23,1.6)
    for i in range(5):
        a=tau*i/5
        for s in [-.24,.24]:
            puff('Sakura petal',0xffb1a9 if s>0 else 0xfbd1c0,(38+10.8*sin(a+s),303,1056+10.8*cos(a+s)),4,1.8,8,7,4,.84,a+s)
    badge('Gold pistil',brass,(38,305,1056),4)
    badge('Tiny pin',ivory,(77,298,1079),10,2)
    badge('Vermilion dot',red,(77,300,1079),6)
    # An A6 cloth-covered campus guide tucked in the left side pocket.
    box('Binding',0x43655f,(-141,181,1138),7,45,38)
    box('Pages',ivory,(-141,181,1167),6,41,12)
    for s in [-1,1]:box('Book cover',sage,(-141+6*s,181,1168),1.6,45,12)
    box('Elastic strap',brass,(-141,207,1179),7,3,1.6)
    box('Page marker',red,(-141,166,1184),4,7,6)

def headphones():
    # The headband passes over the leather handle and follows the upper flap.
    arc=[(-68,266,1203),(-68,264,1235),(-67,257,1277),(-60,242,1303),(-48,219,1324),
         (-29,190,1339),(-12,166,1346),(12,166,1346),(29,190,1339),(48,219,1324),
         (60,242,1303),(67,257,1277),(68,264,1235),(68,266,1203)]
    wire('Padded headband',dark,arc,10.5,9)
    wire('Crown insert',0xc45f35,[(x,y+5,z+4) for x,y,z in arc[2:-2]],6.6,8)
    for s in [-1,1]:
        box('Travel slider',0x9eaba8,(s*68,269,1222),8,5,25)
        box('Travel end stop',0x363e49,(s*68,273,1235),12,8,13)
        wire('Yoke',denim,[(s*68,272,1215),(s*64,280,1199),(s*58,286,1191)],6.5,8)
        x=s*57
        at=(x,292,1165)
        lathe('Ear cushion',0x20222a,at,[(-22,21),(-20,29),(-17,33),(-9,35),(-4,32),(1,30)],16,1.12,axis='y')
        lathe('Cup shell',0x485962,at,[(-3,31),(1,34),(6,34),(12,30),(15,26),(16,20)],16,1.09,axis='y')
        lathe('Ear cup ring',0xe1723b,at,[(3,34.2),(7,34.2)],16,1.09,axis='y')
        badge('Brushed silver disc',0xb2b4a9,(x,307,1165),26,2.5)
        badge('Enamel disc',denim,(x,310,1165),23)
        hoop('Inlay',0xc7683b,x,312,1165,18,18,1.4)
        for i,h in enumerate([5,10,7,3]):
            box('Sound bars',ivory,(x+i*4.5-7,313,1165),1.35,.94,h)
        wire('Ear hook',0x282e35,[(x+23*s,283,1188),(x+35*s,286,1177),(x+37*s,290,1160)],3,6)

def ball_pin():
    # Curved rubber seams follow a domed basketball pin.
    x,y,z=40,300,1055
    badge('Team crest',ivory,(x,y-1,z),33,3)
    badge('Black border',0x213540,(x,y+2,z),30,2)
    puff('Orange leather',0xe36a32,(x,y+4,z),27,5,27,16,8)
    for i in (-1,0,1):
        coords=[]
        for j in range(11):
            a=(j-5)*.194*(.88 if i else 1)
            u,v=(.32+.43*(a/.88)**2)*i, a*(.77 if i else 1)
            coords.append((x+27*(.94*u+.342*v),y+4.3+5*sqrt(max(.01,1-u*u-v*v)),z+27*(-.342*u+.94*v)))
        wire('Leather seam',dark,coords,1.3,5)
    wire('Leather seam',dark,[(x+26*cos(i*pi/10)*.94,y+4.3+5*sin(i*pi/10),z-26*cos(i*pi/10)*.342) for i in range(11)],1.3,5)
    hoop('Zipper ring',brass,-72,307,1094,8,12,2.2)
    box('Tape pull',0xe06b38,(-74,312,1067),9,3,20,.17)
    for i in range(3):box('Tape embroidery',ivory,(-74+i,315,1064+i*5),5,.87,1,.17)

def sports_flask():
    p=(-126,184,1096)
    lathe('Sport flask',0x598a80,p,[(1,15),(6,20),(60,20),(73,19),(81,14),(88,14)],14)
    lathe('Thermal sleeve',0x234b4b,p,[(5,20.8),(38,20.8),(43,20.5)],14)
    lathe('Sports cap',dark,p,[(84,14),(87,16),(104,16),(108,12)],12)
    lathe('Safety ring',0xd86c38,p,[(86,16.6),(90,16.6)],12)
    wire('Finger carry',denim,[(-138,184,1198),(-140,181,1214),(-137,183,1222),(-127,184,1224),(-117,184,1222),(-114,184,1216),(-115,184,1200)],3,7)
    for i in range(3):box('Scale',ivory,(-130,204,1145+i*6),4+i,1,1)

def fit_side(fn,side):
    # The pocket lip is narrow. The contents should rest against the outside
    # of the canvas rather than intersect the main compartment or the arm.
    start=len(collection.objects)
    fn()
    for o in list(collection.objects)[start:]:
        for v in o.data.vertices:
            v.co.x=side*.138+(v.co.x-side*.125)*.565
            v.co.y+=.007

def trim(c):
    # Reflective tabs and their two rows of topstitching.
    for s in [-1,1]:
        x=s*130
        box('Reflector',c,(x,233,1227),7,4,12,.08*s)
        box('Piping',ivory,(x,237,1227),6,1.2,2,.08*s)
    for s in [-1,1]:
        for i in range(6):
            x=s*(8+i*13)
            box('Saddle stitch',0xcd9966,(x,267.3-.011*abs(x),974),3.7,1.65,.9)

    # Curved topstitching follows the upper edge of the leather reinforcement.
    wire('Leather seam',0x593a2c,[(x,266.8-12*(abs(x)/120)**4,985) for x in range(-120,121,12)],1.48,5)

out={}
for id,name in enumerate(('01 · Sakura & fox','02 · After practice')):
    collection=bpy.data.collections.new(name)
    sc.collection.children.link(collection)
    if id==0:
        fox();fit_side(flask,1);blossom();trim(0xad5340)
    else:
        headphones();ball_pin();fit_side(sports_flask,-1);trim(0x935237)
    data=[]
    for o in collection.objects:
        pos=[]
        for v in o.data.vertices:
            x,y,z=v.co
            p=(x*(1.11 if id else 1),z+(.024 if id else 0),-y+(.002 if id else 0)-.035*(z-1.14))
            pos.extend(round(q,5) for q in p)
        indices=[j for p in o.data.polygons for j in p.vertices]
        data.append([o.name,o['swatch'],pos,indices])
        o.location.x=.28 if id else -.28
    out[str(id)]=data
    print(name, len(data),'objects',sum(len(r[2])//3 for r in data),'points')
code='export default '+json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n'
print('Mesh source length',len(code))
(base/'src/studentKitData.js').write_text(code,encoding='utf-8')
sc.cursor.location=(0,.24,1.1)
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        space=area.spaces.active
        space.region_3d.view_location=(0,.24,1.1)
        space.region_3d.view_distance=1.33
        space.region_3d.view_rotation=Vector((0,-1,-.12)).to_track_quat('-Z','Y')
        space.clip_start=.001
        space.shading.color_type='MATERIAL'
        space.overlay.show_floor=False
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(base/'qa/studentKit.blend'),compress=True)
