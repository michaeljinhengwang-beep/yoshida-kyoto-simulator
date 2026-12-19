"""白石澪 | First week, field recording kit.
Run with blender -b --factory-startup --python art/mioKit.py.
Millimetre design grid, right/up/front. Live, named Blender components remain
editable, while the game reads indexed triangles in the local joint space.
"""
from pathlib import Path
from math import sin, cos, pi, sqrt, radians
from mathutils import Vector
import bpy, bmesh, json

ROOT = Path(__file__).resolve().parents[1]
V = Vector
TAU = pi * 2
X, Y, Z = V((1,0,0)), V((0,1,0)), V((0,0,1))
scene = bpy.context.scene
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
scene.unit_settings.system = 'METRIC'
joint = 'head'
groups, mats, pieces = {}, {}, []
for key in ['head','torso']:
    group = bpy.data.collections.new(key)
    scene.collection.children.link(group)
    groups[key] = group
navy=0x15233E
hair=0x1E314B
sheen=0x44667C
coal=0x132633
teal=0x11716F
jade=0x20A198
mint=0x95DFCD
gold=0xEBB95F
glow=0xFFF0BE
brass=0xB27138
canvas=0x99583B
leather=0x58322B
tan=0xC97F4C
linen=0xFBE7C3
steel=0x7F949E
silver=0xE6E3D6
black=0x0D1824

def rgb(n):
    return [((n >> i & 255)/255.0)**2.2 for i in (16,8,0)] + [1.0]

def blender(p):
    return (p[0]*.001,-p[2]*.001,p[1]*.001)

def mesh(name,c,vertices,faces):
    m=bpy.data.meshes.new(name)
    m.from_pydata([blender(v) for v in vertices],[],faces)
    bm=bmesh.new()
    bm.from_mesh(m)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    if bm.calc_volume(signed=True) < 0:
        bmesh.ops.reverse_faces(bm,faces=bm.faces[:])
    bm.to_mesh(m)
    bm.free()
    m.update()
    for f in m.polygons:
        f.use_smooth=True
    obj=bpy.data.objects.new(name,m)
    groups[joint].objects.link(obj)
    obj.location=(0,-.013,.654) if joint=='head' else (0,0,0)
    if c not in mats:
        mat=mats[c]=bpy.data.materials.new('Pigment %06x'%c)
        mat.diffuse_color=rgb(c)
        mat.metallic=.55 if c in (gold,silver,steel,brass) else .02
        mat.roughness=.3 if mat.metallic>.1 else .62
    obj.data.materials.append(mats[c])
    pieces.append((joint,c,obj))
    return obj

def loft(name,c,rings,loop=False):
    m=len(rings)
    n=len(rings[0])
    faces=[]
    for j in range(m if loop else m-1):
        a,b=j*n,((j+1)%m)*n
        for i in range(n):
            k=(i+1)%n
            faces.append((a+i,a+k,b+k,b+i))
    if not loop:
        faces.append(tuple(reversed(range(n))))
        faces.append(tuple(range(n*(m-1),n*m)))
    return mesh(name,c,[p for row in rings for p in row],faces)

def frames(path,width=None):
    path=[V(i) for i in path]
    w=V(width) if width is not None else None
    for i,p in enumerate(path):
        tangent=(path[min(i+1,len(path)-1)]-path[max(i-1,0)]).normalized()
        if w is None:
            w=Z if abs(tangent.z)<.8 else X
        v=tangent.cross(w).normalized()
        w=v.cross(tangent)
        yield p,w,v

def smooth(values):
    result=[]
    for i in range(len(values)-1):
        a,b,d,e = values[max(0,i-1)],values[i],values[i+1],values[min(i+2,len(values)-1)]
        result.extend([b, (b+d)*.5625-(a+e)*.0625])
    return result+[values[-1]]

def cord(name,c,path,r,n=6,width=None,flat=1):
    radii=r if type(r)==list else [r]*len(path)
    if name in ('Sling / rolled edge','Sling / saddle stitch'):
        n=4
    if name in ('Harness / headphone wire','Headset / braid','Temple / lock','Temple / flyaway'):
        path=smooth([V(p) for p in path])
        radii=smooth(radii)
        n = 6 if name=='Temple / lock' and max(radii)>6 else 4 if name=='Temple / flyaway' else 5
    return loft(name,c,[[p+rad*(u*cos(TAU*i/n)+v*flat*sin(TAU*i/n)) for i in range(n)]
        for (p,u,v),rad in zip(frames(path,width),radii)])

def lathe(name,c,center,axis,profile,n=16,oval=1):
    normal=V(axis).normalized()
    u=Y if abs(normal.y)<.9 else X
    v=normal.cross(u).normalized()
    u=v.cross(normal)
    return loft(name,c,[[V(center)+normal*h+radius*(u*cos(i*TAU/n)*oval+v*sin(i*TAU/n)) for i in range(n)] for h,radius in profile])

def disc(name,c,center,axis,r,depth=1,n=12):
    lathe(name,c,center,axis,[(-depth*.5,r*.92),(0,r),(depth*.5,r*.88)],n)

def stud(name,c,center,r,axis=Z):
    lathe(name,c,center,axis,[(-r*.52,r*.64),(0,r),(.62*r,.78*r),(.96*r,.27*r)],7 if r>3 else 5)

def box(name,c,center,w,h,d,r,bevel=1,angle=0,steps=2):
    center=V(center)
    u = X*cos(angle) + Y*sin(angle)
    v = Y*cos(angle) - X*sin(angle)
    b=min(bevel,r*.86,d*.43)
    def rim(z,g):
        points=[]
        for i,(sx,sy) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
            for k in range(steps+1):
                a=(i+k/steps)*pi/2
                points.append(center+u*((w*.5-r)*sx+(r-g)*cos(a))+v*((h*.5-r)*sy+(r-g)*sin(a))+Z*z)
        return points
    return loft(name,c,[rim(-d/2,b),rim(-d/2+b,0),rim(d/2-b,0),rim(d/2,b)])

# Crown rail with a padded underband and fine piping on both edges.
def band(size,z):
    return [V((size*cos(a)*(1-.16*sin(a)**2),18+size*1.061*sin(a),z-4*sin(a))) for a in [pi*i/21 for i in range(22)]]
cord('Crown / padded underside',coal,band(123,-13),13,8,Z,.53)
cord('Crown / sea glass',teal,band(128,-13),14,8,Z,.38)
for side in [-1,1]:
    cord('Crown / gilt edging',gold,band(129,-13+side*12),1.5,5)

for side in [-1,1]:
    front=V((side,0,0))
    def hp(x,y,z): return V((side*x,y,z))
    hub=hp(0,-13,-6)
    def cup(name,c,profile,n=18,k=1.13):
        lathe(name,c,hub,front,profile,n,k)
    cup('Pad / memory foam',coal,[(94,30),(99,41),(108,46),(116,46),(121,42),(122,32)])
    cup('Pad / gasket',black,[(116,40),(120,44),(124,44)])
    cup('Can / ceramic body',teal,[(121,42),(126,46),(135,46),(140,44),(146,37),(147,30)])
    cup('Can / gold hairline',gold,[(126,46),(127,47),(129,46.6)])
    cup('Can / inset',navy,[(144,34),(148,32),(150,29)])
    cup('Can / mint bezel',mint,[(148,30),(151,30),(153,27)])
    cup('Can / brushed jade',jade,[(152,26),(154,25),(155,21)])
    cup('Can / radial badge',teal,[(154,20),(156,18)],16,1)
    # Five floating gold bars form a waveform, reflected between the cups.
    for i,height in enumerate([4,9,14,7,3]):
        z=(i-2)*5-6
        cord('Badge / waveform',glow if i==2 else gold,[hp(156,-13-height,z),hp(157,-13+height,z)],1.47,5)
    for sign in [-1,1]:
        fork=[hp(129,48,-13), hp(135,42,-12+12*sign), hp(142,28,-8+30*sign),
              hp(143,12,-6+40*sign), hp(139,-9,-6+44*sign)]
        cord('Fork / champagne',gold,fork,[3.3,3.6,3.6,3.6,3.9],6)
        disc('Fork / swivel',brass,hp(139,-9,-6+44*sign),front,5.9,4,9)
        disc('Fork / bolt',glow,hp(142,-9,-6+44*sign),front,2.4,1.6,7)
    cord('Slider / enamel',navy,[hp(123,58,-14),hp(128,43,-13)],13,8,Z,.54)
    cord('Slider / brass join',gold,[hp(125,55,-14),hp(126,52,-14)],13.6,8,Z,.56)
    # Sculpted tapered locks sit in front of the earpads, never across the eyes.
    locks=[
      [(53,99,61),(73,76,72),(87,46,69),(95,13,54),(92,-23,54),(88,-62,65),(87,-87,80),(73,-113,93),(66,-130,94)],
      [(72,86,42),(89,58,52),(99,22,48),(102,-10,46),(101,-53,53),(105,-82,55),(96,-114,63),(81,-130,73),(74,-152,70)],
      [(62,83,61),(75,66,76),(88,37,72),(91,2,66),(84,-22,71),(81,-52,82),(73,-77,89),(73,-104,97),(77,-111,100)]
    ]
    for i,pts in enumerate(locks):
        path=[hp(x,y+(side*4 if j>5 else 0),z) for j,(x,y,z) in enumerate(pts)]
        cord('Temple / lock', [hair,navy,hair][i],path,[v*[1,.93,.37][i] for v in (3,9,10,11,10,8,6,3,.24)],8,X,.45)
        rail=[p+hp(2,0,4.5-i) for p in path[1:8]]
        cord('Temple / glint',sheen,rail,[.08,1.2,1.8,.55,.7,.4,.08],5)
    for i in range(2):
        path=[hp(75,51,65),hp(92,20,57),hp(98+i*3,-21,52),hp(96+i*8,-58,65),hp(100+i*14,-101,61),hp(93+i*11,-125,65),hp(83+i*10,-134-i*11,69)]
        cord('Temple / flyaway',navy if i else hair,path,[.16,.86,1.05,1.2,.95,.71,.12],5)

# Asymmetric barette follows the curved fringe rather than sitting flat.
rail=[(62,47,96),(73,43,91),(87,35,82),(97,29,68),(102,23,57)]
cord('Barrette / filigree',gold,rail,[1.1,4.8,5.3,4.3,1],8,Y,.77)
cord('Barrette / translucent enamel',jade,[V(p)+V((1,0,2.4)) for p in rail],[.5,3.2,3.5,3.1,.5],8,Y,.7)
cord('Barrette / warm rim',glow,[V(p)+V((1,3,2.6)) for p in rail[:4]],[.1,.75,.7,.1],5)
cord('Barrette / little pin',gold,[(75,30,91),(88,25,82),(101,16,66)],1.45,6)
# A five petal plum blossom with a jade centre.
petalNormal=V((.47,.04,.88)).normalized()
P=V((76,39,93))
for i in range(5):
    a=TAU*i/5 + .28
    ray=V((.88*cos(a),sin(a),-.47*cos(a)))
    cord('Barrette / ume petal',glow if i%2 else linen,[P+ray*d for d in (1,5,7.3,8.7)],[1.1,3.2,2.7,.74],6,petalNormal,.55)
stud('Barrette / pollen',gold,P+petalNormal*2,3.9,petalNormal)
stud('Barrette / stone',teal,P+petalNormal*4.7,2.5,petalNormal)

# The head and torso cable halves terminate underneath the cardigan. This
# gives the head free movement without stretching an animated wire mesh.
cord('Headset / strain relief',black,[(-124,-52,7),(-123,-69,10)],4.2,8)
cord('Headset / brass jack',gold,[(-123,-65,9),(-123,-68,10)],4.7,8)
cord('Headset / braid',coal,[(-123,-66,10),(-125,-85,9),(-124,-102,4),(-116,-122,-6),(-102,-137,-26),(-87,-151,-36),(-69,-167,-35),(-48,-189,-18),(-29,-199,-13)],2.05,6)

joint='torso'
# Long leather strap, folded over the shoulder and returned behind the back.
strap=[(-74,122,143),(-58,168,124),(-36,220,110),(-9,278,136),(21,331,149),
       (54,385,139),(80,417,124),(96,435,111),(111,454,97),(122,470,51),(125,478,13),(123,476,-25),
       (115,457,-59),(105,427,-78),(80,381,-89),(42,333,-105),(0,280,-108),(-46,227,-87),
       (-95,178,-54),(-138,151,0),(-166,132,69),(-174,121,118)]
def belt(path):
    frameset=list(frames(path,(.914,-.406,.14)))
    profile=[(-10,-2),(10,-2),(12,-.45),(12,.4),(10,2),(-10,2),(-12,.4),(-12,-.45)]
    loft('Sling / leather',leather,[[p+u*i+v*j for i,j in profile] for p,u,v in frameset])
    for side in [-1,1]:
        cord('Sling / rolled edge',tan,[p+u*10*side for p,u,v in frameset],1.35,5)
        # The frame normal points inward at the front.
        cord('Sling / saddle stitch',linen,[p+u*7.6*side-v*2 for p,u,v in frameset],.58,4)
belt(smooth([V(p) for p in strap[:12]])+strap[12:])
# Hardware on the strap has a real opening.
def clasp(name,x,y,z,w,h,a):
    v=V((-sin(a),cos(a),0))
    u=V((cos(a),sin(a),0))
    C=V((x,y,z))
    path=[C+u*i+v*j for i,j in [(-w+3,h),(w-3,h),(w,h-3),(w,-h+3),(w-3,-h),(-w+3,-h),(-w,-h+3),(-w,h-3),(-w+3,h)]]
    cord(name,gold,path,2.1,7,Z)
    cord(name+' / spindle',brass,[C-u*w,C+u*w],2.15,7)
    cord(name+' / glint',glow,[C-u*7+v*h+Z*1.7,C+u*6+v*h+Z*1.7],.58,4)
clasp('Sling / buckle',51,380,143,14,12,-.52)
clasp('Sling / D ring',-69,142,147,13,9,-.31)
cord('Sling / keeper',tan,[(34,358,147),(30,352,148)],13,8,(.88,-.48,0),.24)
stud('Sling / rivet',gold,(32,355,151),2.55)

# Cream inset piping on both collar leaves and a jade-and-brass closure.
for side in [-1,1]:
    cord('Collar / piped edge',linen,[(side*14,446,107),(side*52,414,109),(side*85,443,94),(side*104,458,84)],1.7,5)
    cord('Collar / stitch',gold,[(side*55,412,110),(side*70,425,103),(side*94,448,92)],[.5,.85,.37],5)
disc('Collar / locket',gold,(0,425,135),Z,11.3,3,14)
disc('Collar / rim',teal,(0,425,137),Z,9.1,3,14)
stud('Collar / cabochon',jade,(0,425,138),7.2)
stud('Collar / bloom',glow,(-2,428,144),1.75)
for side in [-1,1]:
    cord('Collar / cord loop',gold,[(side*4,418,137),(side*5,412,138),(0,403,139)],.95,5)
stud('Collar / pearl',silver,(0,402,139),3.75)

# Instrument bag. A generous rolled edge and flap seams break the silhouette.
box('Satchel / gusset',leather,(-119,62,106),146,147,56,23,8,3.4/180*pi,3)
box('Satchel / waxed canvas',canvas,(-119,65,126),146,140,41,21,7,0,3)
box('Satchel / lower welt',leather,(-119,10,135),142,35,29,14,5)
box('Satchel / access flap',tan,(-119,112,140),151,57,25,16,5)
box('Satchel / foldover',canvas,(-119,110,151),146,49,10,12,4)
for side in [-1,1]:
    x=-119+side*59
    box('Satchel / strap anchor',leather,(x,109,156),17,54,7,5,2)
    disc('Satchel / snap',brass,(x,92,161),Z,6,3,10)
    stud('Satchel / snap stud',gold,(x,92,162),4.2)
    cord('Satchel / contrast seam',tan,[(x+side*6,50,146),(x+side*7,31,147),(x+side*4,17,150),(x-side*5,8,150),(x-side*21,6,150)],1,5)
# Left pocket contains two spare pens.
for i in range(2):
    x=-179+i*11
    cord('Satchel / pen',teal if i else navy,[(x,55,156),(x-i*3,81,156)],4,6)
    cord('Satchel / pen cap',gold,[(x-i*3,79,156),(x-i*3,82,156)],4.4,6)
box('Satchel / pen sleeve',tan,(-173,40,154),24,50,13,6,3)
# Broad, softly chamfered recorder shell. A stereo XY pair floats in shock mounts.
box('Recorder / shell',black,(-114,80,163),84,127,31,11,5,0,3)
box('Recorder / brushed face',coal,(-114,81,178),78,116,9,8,3)
box('Recorder / screen gasket',steel,(-114,107,183),65,42,4,5,1)
box('Recorder / illuminated LCD',mint,(-114,107,186),59,35,3,3,1)
# Bars etched on the screen read at a distance, without a bitmap or typeface.
for j,w in enumerate((43,33)):
    y=99+7*j
    cord('Recorder / meter',teal,[(-139,y,188),(-139+w,y,188)],2,4)
    cord('Recorder / peak hold',navy,[(-137+w,y,188),(-135+w,y,188)],2,4)
for i,k in enumerate([1,3,2,6,3,5,1,2,3,1]):
    x=-138+i*4
    cord('Recorder / display trace',coal,[(x,116-k,188),(x,116+k,188)],1.05,4)
disc('Recorder / hot lamp',0xDD5537,(-91,117,188),Z,3.6,1,8)
disc('Recorder / shuttle',black,(-114,61,183),Z,19,5,18)
disc('Recorder / wheel',steel,(-114,61,186),Z,16,3,18)
disc('Recorder / switch well',coal,(-114,61,188),Z,12,3,16)
disc('Recorder / record',0xDE4A36,(-114,61,190),Z,8,3,14)
for i in range(4):
    a=i*pi/2
    stud('Recorder / detent',silver,(-114+14*cos(a),61+14*sin(a),188),1.55)
for side in [-1,1]:
    x=-114+side*28
    for y in [55,72]:
        disc('Recorder / key',steel,(x,y,184),Z,5.9,4,8)
    mic=V((-114+side*18,143,168))
    axis=V((side*.52,.85,.04)).normalized()
    lathe('Stereo / swivel',black,mic,axis,[(-6,10),(0,12),(8,12),(10,10)],12)
    lathe('Stereo / grille',steel,mic,axis,[(8,10),(13,12),(29,12),(33,9),(34,6)],12)
    for t in [13,18,23,28]:
        lathe('Stereo / slot',coal,mic,axis,[(t,12.25),(t+1.6,12.25)],10)
    lathe('Stereo / brass ring',gold,mic,axis,[(9,12),(12,12.4)],12)
for y in [32,37]:
    cord('Recorder / speaker',black,[(-131,y,183),(-97,y,183)],1.1,5)
# Signal cable returns towards the shoulder, with one loose hanging loop.
cord('Harness / headphone wire',coal,[(-65,457,4),(-91,482,34),(-118,468,85),(-123,428,96),(-112,377,106),
      (-98,326,114),(-91,283,113),(-102,249,116),(-130,220,128),(-164,207,126),
      (-186,192,125),(-189,168,138),(-186,143,151),(-174,122,160),(-155,121,166)],1.96,6)
cord('Harness / plug',black,[(-172,121,161),(-153,121,165)],4.6,8)
cord('Harness / plug collar',gold,[(-163,121,163),(-157,121,164)],5,8)

# Validate closed, outward-facing individual meshes before grouping by pigment.
bundle={'head':{},'torso':{}}
for group,c,obj in pieces:
    data=obj.data
    bm=bmesh.new()
    bm.from_mesh(data)
    if any(not e.is_manifold for e in bm.edges) or bm.calc_volume(signed=True)<=0:
        raise RuntimeError('Open surface or bad winding: '+obj.name)
    bm.free()
    data.calc_loop_triangles()
    name,pos,idx=bundle[group].setdefault(c,[obj.name,[],[]])
    offset=len(pos)//3
    for vertex in data.vertices:
        x,y,z=vertex.co
        pos.extend([round(q,5) or 0 for q in (x,z,-y)])
    for tri in data.loop_triangles:
        idx.extend(i+offset for i in tri.vertices)
payload={g:[[n,c,p,i] for c,(n,p,i) in items.items()] for g,items in bundle.items()}
export='// Generated by art/mioKit.py\nexport default '+json.dumps(payload,separators=(',',':'))+'\n'
for g,items in payload.items():
    print(g,len(items),'pigments,',sum(len(p)//3 for n,c,p,i in items),'vertices,',sum(len(i)//3 for n,c,p,i in items),'triangles')
print(len(pieces),'Blender objects,',len(export),'bytes')
(ROOT/'src'/'mioKitData.js').write_text(export,encoding='utf-8')
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type == 'VIEW_3D':
            panel=area.spaces.active
            panel.shading.color_type='MATERIAL'
            panel.region_3d.view_location=(0,-.08,.37)
            panel.region_3d.view_distance=1.2
            panel.region_3d.view_rotation=V((.2,-1,.12)).to_track_quat('Z','Y')
            panel.overlay.show_overlays=False
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'qa'/'mioKit.blend'),compress=True)
