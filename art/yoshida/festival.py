"""November stalls, district landmarks, lab equipment and river props.
Run with Blender 4.5 in background. Dimensions below are in millimetres.
The exported game meshes have their real pivot at ground, grip or axle level.
"""
import sys, random
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from atelier import *
from bake import occlusion
from rituals import memories
from types import SimpleNamespace
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.unit_settings.system='METRIC'
bpy.context.preferences.filepaths.save_version=0
rng=random.Random(2327)
clay='b64531';ink='1f3442';dark='372126';amber='e8a849';cedar='a76d42';birch='dfab70';wood='64392a'
paper='ffeed1';ivory='f7ecd1';steel='718693';brass='c69457';gold='ffbd50';teal='166162';wet='1f3b42'
mats=[color_material('Pigment'),color_material('Metal'),color_material('Lantern paper')]
ctx=SimpleNamespace(id='School',material=mats[0],arm=None)
items=[]
class Prop(Patch):
 def __init__(self,name,style=0):
  super().__init__(name,bind=None,channel=4)
  self.style=style;items.append(self)
 def rod(self,p,q,r,color,n=9):
  self.cord([p,q],r,color,n,1,ref=(.253,.715,.432))
 def box(self,p,d,color,fillet=0,angle=None):
  v=Vector(p);r=Vector(d)*.5
  rot=Euler(angle).to_matrix() if angle else None
  # Continuous rounded corners, with explicit bevel rings along the caps.
  w,h,b=r;f=min(fillet,w*.84,h*.8,b*.83)
  seg=3 if f else 1
  rows=[(-h,.035),(-h+f*.294,.707),(-h+f,1),(h-f,1),(h-f*.294,.707),(h,.035)] if f else [(-h,0),(h,0)]
  def pt(u,t):
   i=round(u*4*seg);a=(i//seg+(i%seg)/max(1,seg-1))*pi/2
   mid=(i//seg+.5)*pi/2;y,k=rows[round((len(rows)-1)*t)]
   q=Vector((copysign(w-f,sin(mid))+f*k*sin(a),y,copysign(b-f,cos(mid))+f*k*cos(a)))
   return v+(rot@q if rot else q)
  self.grid(4*seg,len(rows)-1,pt,color,caps=True)
 def post(self,x,y,z,r,h,color,n=10):
  self.spin([(y,r,r,z,x),(y+h,r,r,z,x)],color,n)
 def plank(self,p,d,shade0=cedar,grain=1):
  x,y,z=p;w,h,b=d
  self.box(p,d,shade0,4)
  if grain and w>120:
   for j in range(grain):
    s=rng.uniform(.22,.94)
    start=rng.uniform(-.4,.34)*w;end=min(.46*w,start+w*s*.42)
    dy=rng.uniform(-.3,.3)*h
    self.cord([(x+start,y+dy,z+b/2+.8),(x+(start+end)*.5,y+dy+2,z+b/2+1),(x+end,y+dy,z+b/2+.8)],[.2,1.42,.3],shade(shade0,rng.uniform(.72,.89)),4,4)
def layer(name):
 ctx.collection=bpy.data.collections.new(name);bpy.context.scene.collection.children.link(ctx.collection)
def finalize(offset):
 for item in items:
  if hasattr(item,'object'):continue
  ctx.material=mats[item.style];o=item.build(ctx,True)
  o.location=(offset[0],offset[1],0)
  if item.style==2:ctx.material.diffuse_color=(1,.59,.2,1)
def tent(id,c1,c2):
 m=Prop(id)
 for x in (-1460,1460):
  for z in (-968,968):
   m.post(x,35,z,28,2370,steel,10)
   m.box((x,23,z),(197,46,189),ink,8)
   for a in [0,1750,2124]:m.post(x,53+a,z,36,73,'a8a6a9')
   m.rod((x,2170,z),(x*.47,2657,z*.33),17,'a4a895')
   m.rod((x,2140,z),(x*.741,2295,z),16,steel)
 for s in sides:
  m.rod((-1481,2240,965*s),(1481,2240,965*s),26,'94a6b0')
  m.rod((1460*s,2240,-985),(1460*s,2240,985),23,'94a6b0')
 # Tensioned canvas and scalloped edge, shallow seams sit above the panels.
 for s in sides:
  for i in range(9):
   x=-1602+356*i
   def awning(u,v):
    return (x+356*u,2260+704*v-34*sin(v*pi)-8*sin(u*pi),s*1142*(1-v))
   def hem(u,v):
    return (x+356*u,2116+148*v-52*sin(u*pi)**.6,1141*s+sin(u*pi)*7)
   col=c1 if i%2==0 else c2
   m.grid(4,5,awning,col,False,s<0);m.grid(8,2,hem,shade(col,.973),False,s<0)
   m.rod(awning(.007,0),awning(.007,1),6.1,shade(col,.86),5)
  m.strip([(s*1602,2260,-1141),(s*1602,2260,.1),(s*1602,2260,1141)],[(s*1602,2262,-1141),(s*1602,2964,.1),(s*1602,2262,1141)],c1,2,1)
 # Slatted counter, steel feet, recessed front panel and open rear passage.
 m.box((0,479,723),(2721,823,482),wood,11)
 m.plank((0,908,708),(2854,76,661),birch,12)
 for j in range(15):
  x=(j-7)*177
  m.box((x,488,979),(171,723,23),shade(cedar,rng.uniform(.82,1.13)),5)
 for j in range(3):
  m.plank((0,145+j*317,1001),(2757,75,42),wood,8)
 m.box((0,514,1034),(1893,448,37),c1,5)
 m.box((0,526,1054),(1786,367,16),paper,3)
 m.box((0,1856,953),(1963,378,56),wood,13)
 m.box((0,1856,984),(1877,312,17),c1,7)
 for x in (-789,789):
  m.rod((x,2126,944),(x,1950,945),6,wood,6)
  m.ball((x,1988,996),(11,11,9),gold,8,5)
 # Folding shelves stacked with bowls, containers and a small cash box.
 m.box((-886,1014,912),(461,142,314),wood,12)
 m.box((-886,1093,912),(475,23,325),cedar,6)
 m.box((-887,1027,1076),(68,35,19),brass,6)
 for i in range(4):
  m.post(-1064+112*i,1107,911,41,52+7*i,[teal,clay,amber,ink][i])
 for j in range(6):
  m.box((16,966+24*j,687),(429,22,318),shade(ink,1+j*.04),5)
 for i in range(3):
  x=807+i*165
  m.post(x,943,731,63,205,shade(c1,.7+i*.18))
  m.post(x,1148,731,59,34,ivory)
  m.post(x,1182,731,13,61,ivory)
 for i in range(4):
  m.box((516,956+33*i,901),(254,28,94),shade(birch,1-i*.079),4)
 for i in range(13):
  m.rod((-424+i*8,1083,706),(-491+i*18,1231+19*sin(i*3),688+i*3),5.5,birch,6)
 m.post(-377,944,715,84,166,clay)
 for z in (-928,):
  m.box((0,714,z),(2675,30,373),cedar,7)
  for x in (-1232,-776,776,1232):m.post(x,32,z,21,708,steel)
  for i in range(8):
   x=(i-3.5)*296
   m.box((x,856,z),(255,252,256),shade(birch,.74+rng.random()*.38),4)
   m.box((x,874,z+133),(119,66,10),c2,3)
def lantern():
 m=Prop('Shade',2)
 def rib(u,t,p):return ['ff7a3c','ffb352','ffe6a1'][0 if t<.15 or t>.85 else 1 if abs(t-.5)>.28 else 2]
 m.spin([(-243,84,84),(-222,112,112),(-186,144,144),(-96,165,165),(0,170,170),(96,165,165),(186,144,144),(220,116,116),(244,91,91)],rib,22,2)
 m=Prop('Wire')
 for s in sides:
  m.post(0,s*241-18,0,95,36,ink,17)
  m.post(0,s*219-5,0,121,11,'8a4423',18)
  for h in [26,82,138,184]:
   r=170-h*h/1260
   m.post(0,s*h-2.2,0,r+2.4,4.4,'cb6333',18)
 m.post(0,251,0,5,158,dark)
def instruments():
 m=Prop('Stage')
 m.box((0,181,0),(5400,356,3127),ink,16)
 for j in range(19):m.box((0,381,(j-9)*163),(5380,43,159),shade(cedar,.88+.16*rng.random()),4)
 for s in sides:
  for i in range(2):m.post(s*(2510+i*110),331,-1388,29,3282,steel)
  m.box((s*2440,785,1076),(357,795,359),dark,29)
  for y,d in [(929,106),(589,131)]:
   m.ball((s*2440,y,1263),(d,d,18),steel,16,9)
   m.ball((s*2440,y,1278),(d*.91,d*.91,17),ink,16,9)
   m.ball((s*2440,y,1293),(d*.36,d*.36,16),dark,16,9)
 m.rod((-2655,3525,-1378),(2655,3525,-1378),39,steel,10)
 m.box((0,2210,-1344),(4824,2112,27),teal,9)
 m.box((0,462,1766),(2112,108,377),wood,9)
 for j in range(3):
  m.box((0,55+122*j,2350-262*j),(1757,111,270),cedar,7)
 # An electric piano, a keyboard stand, a small amp and a boom microphone.
 m=Prop('Keys')
 for s in sides:m.rod((s*547,0,-17),(-s*464,853,37),23,ink)
 m.box((0,879,0),(1440,114,393),ink,16)
 for i in range(42):
  x=(i-20.5)*31
  m.box((x,944,71),(29,18,219),ivory,2)
  if i%7 not in (2,6):m.box((x+15,961,21),(19,33,117),dark,2)
 for i in range(9):m.post(-537+i*54,923,-116,18,28,amber if i==1 else steel)
 for i in range(4):m.rod((889,52,115),(889+sin(TAU*i/4)*162,10,115+cos(TAU*i/4)*162),9,steel)
 m.post(889,48,115,14,1286,ink)
 m.rod((879,1218,128),(459,1477,-87),11,steel)
 m.rod((513,1445,-63),(416,1501,-119),27,ink)
 m.ball((413,1503,-121),(42,42,42),steel,12,7)
 m.cord([(400,1496,-133),(569,991,-133),(721,638,-32),(883,244,90),(1205,15,118)],5,ink)

 # Three soldered trigger banks and a repurposed bicycle bell.
 m=Prop('Sampler')
 for s in sides:
  m.rod((s*266,12,-162),(-s*281,874,141),16,steel)
  m.rod((s*266,12,162),(-s*281,874,-141),16,steel)
  m.rod((s*266,16,-179),(s*266,16,179),21,ink)
 m.box((0,879,0),(671,60,414),wood,12)
 m.box((0,936,-4),(638,81,366),ink,14)
 for s in sides:m.plank((s*316,944,0),(23,96,367),cedar,0)
 for j in range(3):
  for i in range(7):
   m.box(((i-3)*81,983,121-86*j),(73,17,71),[paper,teal,clay,brass][(i+3*j)%4],8)
 for j in range(5):m.post(j*57-253,971,-133,16,42,brass if j==0 else steel,12)
 for k in range(12):m.box((k*19+39,983,-138),(11,14,22),amber if k<7 else dark)
 for j in range(3):
  m.cord([(-230+81*j,952,-183),(-152+81*j,751,-226),(247+j*32,378,-184),(367+j*23,42,-158),(422,11,216),(203,8,440)],[6,7,8,7,8,5],[wet,dark,clay][j],7,21)
 m=Prop('Chime')
 m.post(0,17,0,15,927,steel)
 for i in range(3):
  a=TAU*i/3;m.rod((0,156,0),(sin(a)*214,12,cos(a)*214),12,ink)
 m.box((0,921,0),(371,66,211),teal,9)
 m.box((0,956,0),(364,11,206),birch,3)
 for i in range(3):
  x=103*(i-1)
  m.post(x,961,13,42,13,ink,15)
  m.ball((x,978,13),(39,23,39),[brass,gold,clay][i],18,9)
  m.rod((x+21,979,32),(x+32,993,58),5,steel,8)
 m.cord([(180,936,17),(212,776,34),(68,246,13),(86,8,-116),(-111,5,-355),(-417,7,-128)],6,ink,8,28)

def workout():
 m=Prop('Bench')
 m.box((0,366,132),(287,66,1332),ink,19)
 m.box((0,411,132),(306,38,1318),'65302f',17)
 for j in range(6):
  m.box((0,431,-458+224*j),(278,3,7),'4a252c',1)
 for z in (-403,553):
  m.box((0,48,z),(633,76,145),'394047',8)
  m.box((0,208,z),(94,281,98),steel,7)
  for s in sides:m.box((s*277,46,z),(106,83,157),'141c26',8)
 m.box((0,37,649),(1328,69,132),'282e3a',8)
 m.box((0,211,84),(69,51,1071),steel,5)
 for s in sides:
  x=s*573
  m.box((x,48,414),(131,86,846),ink,6)
  m.box((x,496,684),(92,914,91),ink,7)
  m.box((x,875,684),(66,541,62),steel,7)
  m.rod((x,107,83),(x,503,676),26,steel)
  for j in range(11):m.ball((x,638+46*j,633),(9,9,5),dark,8,5)
  m.box((x,992,591),(84,41,173),ink,6)
  m.box((x,1019,508),(84,62,24),'ad3f32',8)
  m.box((x,1022,581),(79,19,109),dark,5)
  m.box((x,719,359),(57,48,494),'374651',7)
  m.box((x,747,333),(55,26,432),wood,6)
  for z in (51,779):m.box((x,43,z),(149,89,139),dark,9)
 m=Prop('Barbell',1)
 m.rod((-1098,0,0),(1098,0,0),15,'d9dfdd',16)
 for s in sides:
  m.rod((s*677,0,0),(s*1100,0,0),25,steel,16)
  for x in [152,354,503]:
   m.rod((s*(x-9),0,0),(s*(x+9),0,0),16,'202530',14)
  for x in range(211,344,12):m.rod((s*(x-3),0,0),(s*(x+3),0,0),16,'8c9ea7',12)
  m.rod((s*649,0,0),(s*689,0,0),46,ink,18)
  m.rod((s*1096,0,0),(s*1101,0,0),21,'c1312a',16)
 for tag,col,R in [('Plate20','254873',212),('Plate10','3d755e',175),('Clamp',amber,48)]:
  m=Prop(tag)
  for a,b,r,clr in [(-28,28,R-4,col),(-22,22,R,col),(-31,31,R*.62,shade(col,.94)),(-34,34,43,steel),(-36,36,26,ink)]:
   m.rod((a,0,0),(b,0,0),r,clr,32 if R>60 else 16)
  if tag!='Clamp':
   for s in sides:
    for j in range(4):
     a=j*pi*.5
     m.ball((s*29,sin(a)*R*.76,cos(a)*R*.76),(3,11,10),ivory,8,5)
  else:
   m.box((0,49,0),(27,60,19),amber,4)
def cycle():
 # Origin under the rider, front wheel towards -Z. Both wheel objects use
 # the same centred mesh, rotated around their world-space axles.
 m=Prop('Bike')
 for a,b,c in [((0,431,340),(0,403,-125),ink),((0,403,-125),(0,746,-439),teal),((0,403,-125),(0,837,42),teal),((0,837,42),(0,804,-434),teal),((0,837,42),(0,354,412),ink),((0,842,-435),(0,344,-608),teal)]:
  m.rod(a,b,21,c,10)
 m.rod((0,344,423),(0,840,37),13,steel)
 m.rod((0,747,-438),(0,1060,-509),17,steel)
 m.rod((0,826,33),(0,884,33),16,steel)
 m.ball((0,882,29),(107,41,128),wood,16,8,sharp=.631)
 m.cord([(-327,1064,-574),(-135,1053,-602),(0,1055,-507),(135,1053,-602),(327,1064,-574)],14,steel,8,14)
 m.rod((-74,390,-121),(74,390,-121),84,'212930')
 m.rod((-42,390,-121),(42,390,-121),86,steel)
 for s in sides:
  m.rod((s*187,1062,-576),(s*346,1062,-573),21,wood)
  m.rod((s*36,401,-122),(s*39,335,445),17,teal)
  m.rod((s*38,804,-434),(s*38,336,-594),13,teal)
 m.ball((0,817,-495),(65,53,59),ink,11,7)
 m.ball((0,817,-532),(51,48,43),ivory,11,7)
 m.ball((0,797,151),(26,32,36),clay,10,6)
 m=Prop('Wheel')
 for R,r,col in [(315,24,'1c2433'),(288,8,'dbe3dc'),(280,5,steel)]:
  pts=[(0,R*sin(TAU*j/38),R*cos(TAU*j/38)) for j in range(39)]
  m.cord(pts,r,col,8,38,ref=(1,0,0))
 m.rod((-64,0,0),(64,0,0),26,steel,12)
 for j in range(20):
  a=TAU*j/20;m.rod((31*(-1)**j,0,0),(0,282*sin(a),282*cos(a)),2.8,'8d9593',4)
 m.box((0,250,0),(12,58,24),amber,4)
 m=Prop('Crank')
 for s in sides:
  m.rod((s*55,0,0),(s*101,s*162,0),16,steel)
  m.box((s*137,s*162,0),(97,29,86),ink,5)
def mapBoard():
 m=Prop('Placard')
 for s in sides:
  m.box((s*378,923,0),(47,1846,43),wood,7)
  m.box((s*378,35,0),(106,70,471),wood,7)
 m.box((0,1550,-5),(982,603,36),teal,8)
 m.box((0,1550,18),(942,559,11),ivory,3)
 m.plank((0,1879,0),(1038,63,125),cedar,3)
 m.plank((0,1124,0),(845,67,73),cedar,3)
 for s in sides:m.ball((s*372,1127,41),(9,10,8),brass)
 m=Prop('Projector')
 for x in (-450,450):m.post(x,0,-18,19,1791,steel)
 m.box((0,1407,0),(1267,762,37),ink,9)
 m.box((0,1404,21),(1214,718,12),paper,4)
 m.box((0,1801,0),(1334,48,76),steel,9)
 for s in sides:m.box((s*450,25,0),(67,45,501),ink,7)
 m=Prop('Deck')
 m.box((0,731,0),(1146,66,508),cedar,13)
 for s in sides:
  for z in (-178,178):m.post(s*488,6,z,21,724,steel)
 m.box((-174,831,0),(405,137,263),ivory,14)
 m.post(-236,888,-54,31,13,ink)
 for j in range(7):m.box((-298+36*j,850,132),(16,38,6),steel)
 m.cord([(-364,835,-31),(-453,876,-121),(-577,679,-176),(-522,51,-199),(-641,8,-471)],9,ink)
 for i in range(6):
  m.box((218,775+27*i,-11),(249,21,171),[teal,amber,ink,clay,wood,'87a083'][i],4,(0,.12*sin(i*34),0))
def riverside():
 m=Prop('Turtle')
 m.ball((0,68,0),(686,228,716),'807b69',18,9,sharp=.612)
 m.ball((0,122,774),(204,113,288),'8c8673',12,7,sharp=.74)
 m.ball((0,66,-764),(88,66,183),'696957',12,6)
 for s in sides:
  for k in sides:m.ball((s*622,97,k*441),(196,107,185),'8c8673',12,7)
  m.ball((s*116,193,928),(21,23,36),ink)
 m.spin([(262,554,588),(295,546,580),(305,505,537)],'a29b89',8,1)
 for j in range(6):
  a=TAU*j/6
  m.rod((233*sin(a),306,233*cos(a)),(511*sin(a),303,511*cos(a)),11,'666358',5)
  m.rod((233*sin(a),306,233*cos(a)),(233*sin(a+pi/3),306,233*cos(a+pi/3)),11,'666358',5)
 m=Prop('ParkBench')
 for s in sides:
  for z in (-184,184):m.post(s*715,0,z,31,413,ink)
  m.rod((s*715,389,-206),(s*715,922,-289),28,ink)
  m.rod((s*718,391,-221),(s*718,391,201),27,ink)
 for j in range(4):m.plank((0,437,-180+j*118),(1758,42,111),shade(cedar,.93+.19*sin(j)),4)
 for j in range(3):m.plank((0,588+121*j,-211-j*22),(1758,106,48),shade(cedar,.984+.13*sin(j)),5)
 m=Prop('Willow')
 m.cord([(0,-78,0),(54,1084,-88),(269,2273,-212),(322,3347,-114),(529,4688,212),(727,5967,416)],[342,268,241,159,108,26],'493124',12,18)
 for i in range(10):
  a=TAU*i/10
  def v(r,y):return (264+r*cos(a),y,-83+r*sin(a))
  z=rng.uniform(2300,3490);d=rng.uniform(2044,4303)
  m.cord([v(0,z),v(782,z+425),v(d*.6,z+1546),v(d,z+1703)],[158,114,67,16],wood,8,11)
  for j in range(7):
   o=rng.uniform(-997,997);r=rng.uniform(.6,1.13)*d
   x,y,b=v(r,z+1674);x+=sin(a)*o;b-=cos(a)*o;y+=rng.uniform(-331,313)
   leaves=rng.choice(['477244','69924c','587f42','45623f','98ad5b'])
   m.ball((x,y,b),(623,383,694),leaves,8,5)
   for n in range(3):
    u=x+rng.uniform(-711,711);k=b+rng.uniform(-683,683);l=rng.uniform(1563,3342)
    m.cord([(x,y,b),(u,y+62,k),(u+144,y-.54*l,k-79),(u+126,y-l,k+53)],[25,59,36,3],leaves,4,6)
    for h in range(12):
     j1=h/12;P=(u+143*j1,y-l*j1,k)
     w=(h%2-.5)*(223+113*sin(i*76+h*.87))
     m.strip([P,(P[0]+w*.7,P[1]-120,k+32),(P[0]+w,P[1]-311,k+51)],[P,(P[0]+w*.31,P[1]-143,k-32),(P[0]+w,P[1]-311,k+51)],shade(leaves,1.184 if h%2 else .91),2,1)
def riversideTown():
 # Narrow plots, individually tiled eaves, drainpipes and raised engawa.
 def roof(m,y,z,run,rise,w=7013,back=1,glaze='444454'):
  a=math.atan2(rise,run)*back
  m.box((0,y,z),(w,137,math.hypot(run,rise)),glaze,0,(a,0,0))
  p=(z-run*.493*back);q=(z+run*.493*back)
  for j in range(29):
   x=w*(j/29-.481)
   m.rod((x,y+rise*.5+74,p),(x,y-rise*.5+74,q),38,shade(glaze,1.084+.125*sin(12.47*j)),6)
  m.box((0,y-rise*.5-13,q),(w+9,159,88),shade(glaze,.769))
  m.box((0,y-rise*.5-88,q-back*44),(w-11,67,116),wood)
 def building(name,dry,style):
  m=Prop(name)
  high=[5463,6214,4986][style]
  base='ead5af' if not style else 'bb976f' if style==1 else 'e8d8c4'
  shade0=[dark,'3f302c','734734'][style]
  roofTone=['414657','383e43','5d5651'][style]
  m.box((0,high*.5,0),(6192,high,6997),base)
  m.box((0,279,0),(6254,540,7068),'777069')
  # The long roof slopes down toward the river; black ridge and end tiles.
  for s in sides:
   roof(m,high+497,s*1909,4319,1234,6817,s,roofTone)
   m.box((s*3094,high+392,-39),(76,807,2739),base)
   m.box((s*3142,high*.45,-24),(59,99,7048),shade0)
   for k in range(6):m.box((s*3114,high*.5,(k-2.5)*1378),(111,high,129),shade0)
   m.box((s*3124,high*.73,1714),(58,989,1704),ink)
   m.box((s*3162,high*.73,1714),(33,857,1594),dry)
   for j in range(9):m.box((s*3183,high*.73,1733-j*181+742),(47,891,33),wood)
  m.box((0,high+1202,0),(6988,208,274),roofTone)
  # Recessed frames, shoji screens, transoms and projecting timber lintels.
  for y in (485,2398,2645,high-102):m.box((0,y,3533),(6326,138,195),shade0)
  for x in (-3020,-1176,1091,3020):
   m.box((x,high*.487,3567),(159,high*.995,182),shade0)
   m.box((x,209,3544),(194,413,209),dry)
  for j in [-1,0,1]:
   x=j*2065
   m.box((x,1433,3524),(1682,1667,76),shade0)
   m.box((x,1645,3575),(1552,1163,31),'4f4740' if j>0 else dry)
   for i in range(10):m.box((x+(i-4.5)*164,1462,3611),(53 if i%4 else 81,1682,63),shade0)
   m.box((x,862,3611),(1584,371,39),wood)
   h=high-3033
   top=2783+.5*h
   m.box((x,top,3523),(1621,h,73),shade0)
   m.box((x,top,3588),(1559,h-166,49),dry if j>=0 else '65503e')
   for i in range(5):m.box((x+(i-2)*324,top,3646),(56,h-58,67),wood)
   for v in (0,.27,.51,.765,1):m.box((x,2872+v*(h-192),3652),(1572,37,36),shade0)
  roof(m,2691,3861,1338,376,6742,1,roofTone)
  for s in sides:
   m.post(s*2877,336,3754,52,high-842,'695443')
  if style==1:
   # Wooden balcony and a long rain shelter.
   m.box((0,3141,4186),(6108,134,1361),shade0)
   for j in range(26):m.box(((j-12.5)*231,3571,4819),(50,865,54),shade0)
   m.box((0,3989,4819),(6194,104,107),wood)
   roof(m,high-117,4239,1799,531,6456,1,roofTone)
   for s in sides:
    m.post(s*2936,89,4741,61,high-372,wood)
    for h in (3953,3275):m.box((s*2977,h,4177),(74,84,1349),shade0)
  if style==0:
   # Split hanging curtains and the stone step to a small restaurant.
   for i in range(4):
    x=2110+(i-1.5)*399
    m.box((x,2085,3843),(381,526,44),teal)
    m.ball((x,2085,3871),(79,78,12),ivory,8,6)
   m.box((2119,172,3928),(1678,347,886),'918875')
   m.box((2119,71,4554),(1858,141,488),'746857')
   m.post(1024,1531,4033,134,506,clay)
   for j in range(7):m.post(1024,1524+82*j,4033,141,12,shade0)
  if style==2:
   # Slatted shop screen; a little yard surrounded by a tile-capped wall.
   for j in range(31):
    x=(j-15)*117-826
    m.box((x,1379,3953),(59,2023,69),cedar if j%5 else wood)
   for y in (524,1094,2128):m.box((-827,y,3965),(3516,75,77),wood)
   for s in sides:m.box((s*3182,689,4096),(157,1378,1439),base)
   m.box((-1164,624,4692),(4135,1244,182),base)
   m.box((-1164,1288,4692),(4169,128,222),roofTone)
  if name!='House':
   glow=Prop(name+'Light',2)
   for i,x in enumerate([-2065,0,2065]):
    if style==2 and not i:continue
    glow.box((x,1433 if i==0 else 2783+(high-3033)*.5,3622),(1477,902 if i==0 else high-3311,14),['ffa857','ffbc77','ffdc95'][i])
  else:
   glow=Prop('RiverLight',2)
   for j in (0,1,2):
    glow.box((j*2065-2065,4032,3622),(1442,1856,21),'ffc276')
  return m
 for i,(nm,col) in enumerate([('House','eaa654'),('Machiya','947053'),('Terrace','97674c')]):building(nm,col,i)
 m=Prop('Wall')
 m.box((0,696,-63),(7700,1397,177),'6f695a')
 for k in range(5):
  n=9+k%2
  edges=[-3850]+[int((i/n-.5)*7700+rng.uniform(-159,104)) for i in range(1,n)]+[3850]
  for a,b in zip(edges[:-1],edges[1:]):
   y=154+277*k+rng.uniform(-6,7)
   col=rng.choice(['8a8676','93887b','797768','887d72','737469'])
   # Chamfer only the exposed edges.
   def stone(u,t):
    angle=TAU*u
    z=57+63*pwr(cos(angle),.43)
    return (mix(a+7,b-6,.5+.501*pwr(sin(angle),.28)),y+(t-.5)*262,z)
   m.grid(8,1,stone,col,caps=True)
 for j in range(6):m.box(((j-2.5)*1283,1449,0),(1267,104,447),'a39c84')
 m=Prop('BankSteps')
 for i in range(9):
  m.box((0,84+i*163,-291*i),(3213,168,326),'b7ab99')
  m.box((0,144+i*163,-291*i+156),(3174,34,25),'cec4ab')
 for s in sides:
  for j in range(4):m.post(s*1527,125+435*j,-780*j,25,881,steel)
  m.rod((s*1527,976,58),(s*1527,2323,-2428),36,steel)
def weather():
 # A folded bell edge, 10 joined gores and the crook hang from a single grip.
 m=Prop('Parasol')
 def shaft(t):return Vector((-174*t,901*t,215*t))
 hub=shaft(1)
 m.rod(shaft(0),shaft(1.065),6.86,steel)
 m.cord([shaft(.11),shaft(-.056),(-12,-124,-27),(-59,-130,-25),(-81,-103,-15),(-82,-69,-17)],14,wood,10,20)
 m.rod(shaft(.103),shaft(.122),15,brass)
 m.rod(shaft(.549),shaft(.596),14,ink)
 m.ball(hub,(32,14,32),brass,10,5)
 m.rod(hub,hub+Vector((0,96,0)),8,ink)
 m.ball(hub+Vector((0,95,0)),(11,17,11),brass)
 for j in range(10):
  def pt(u,v):
   a=TAU*(j+u)/10
   r=v*(641-31*sin(pi*u))
   return hub+Vector((r*sin(a),-242*v*v+31*sin(pi*u)*v*v,r*cos(a)))
  def color(u,t,p):return shade('29888b' if j not in (3,6) else 'eee4c2',1.16-.39*t+.039*cos(TAU*u))
  m.grid(6,9,pt,color,False,True)
  m.grid(6,2,lambda u,t:pt(u,.955+.021*t)+Vector((0,2,0)),gold,False,True)
  m.cord([pt(t/6,1) for t in range(7)],3.38,teal,6,9)
  m.cord([pt(0,t/5) for t in range(6)],3,ink,6,10)
  m.rod(shaft(.57),pt(0,.62),3.485,steel,6)
  m.ball(pt(0,1),(7,7,7),brass,8,6)
 m=Prop('Cadenza')
 c='483c48';side='372836';velvet='7e4650'
 # Padded fibreglass cello case with two lobes and a reinforced bow channel.
 rings=[(0,91,67),(18,178,103),(64,214,123),(180,228,126),(269,211,118),(373,155,111),(435,151,102),(493,185,109),(578,187,113),(661,154,105),(762,92,92),(854,69,86),(1144,72,90),(1282,76,91),(1322,46,67),(1338,14,27)]
 m.spin(rings,lambda u,t,p:shade(c,.81+.245*cos(TAU*u)+.19*t),26,3,.728)
 for s in sides:
  m.cord([(s*x,h,0) for h,x,z in rings],9,side,7,41)
  m.cord([(s*x*.877,h,z*.64) for h,x,z in rings],4.3,brass,6,42)
  for ind in [3,6,9,12]:
   h,x,z=rings[ind]
   m.box((s*x,h,3),(16,38,67),steel,5)
   m.box((s*(x+8),h+4,4),(9,26,46),brass,3)
  m.cord([(s*x,h,z) for x,h,z in [(86,113,-66),(197,217,-137),(158,589,-204),(98,731,-193),(57,747,-63)]],
    22,side,8,27,flat=.413)
 m.cord([(0,h,z-5) for h,x,z in rings[2:-1]],26,side,9,39,flat=.55)
 m.cord([(-157,403,3),(-194,408,10),(-214,475,10),(-215,561,10),(-177,593,6)],12,side,8,17)
 for j,(x,y,col) in enumerate([(-69,208,paper),(28,547,teal),(44,227,clay)]):
  z=(119,116,131)[j]
  m.ball((x,y,z),(52,52,6),col,16,5)
  for side0 in sides:m.box((x+side0*17,y,z+7),(11,61,4),amber,1,angle=(0,0,-.23))
 m=Prop('PocketRadio')
 # The portable player passed between the sound students.
 m.box((0,0,0),(61,102,21),ink,7)
 m.box((0,6,0),(63,84,22),teal,5)
 m.box((0,21,12),(50,31,4),'bce2c5',2)
 for i in range(10):
  m.box((-20+i*4,20,15),(2,7+13*(sin(i*1.2)**2),1),ink)
 m.ball((0,-17,13),(13,13,4),gold,14,7)
 for s in sides:m.ball((s*20,-17,13),(4,4,3),ivory,8,5)
 for s in sides:
  m.rod((s*13,42,0),(s*21,66,0),8,steel,9)
  for i in range(4):m.ball((s*(18+i),53+i*4,0),(9,2,10),ink,9,5)
 m=Prop('Earpiece')
 m.post(0,-32,0,4.72,32,ivory,11)
 m.ball((0,3,0),(16,15,13),ivory,15,9)
 m.ball((10,5,4),(9,10,11),teal,11,8)
 m.post(0,-26,0,5.33,6,brass)
 m.ball((0,4,10),(9,10,4),steel)
 m.ball((0,4,13),(5,6,3),ink)

 m=Prop('AwardKey',1)
 circle=lambda a:(21*cos(a),21*sin(a),0)
 m.cord([circle(TAU*i/24) for i in range(25)],2.1,steel,8,36)
 m.ball((0,-32,0),(16,16,4),gold)
 m.ball((0,-32,0),(7,7,6),ink)
 m.box((0,-66,0),(10,48,5),brass,1)
 for j in range(3):m.box((5,-(65+j*11),0),(9+j*4,6,5),gold,1)
 m.box((29,-41,5),(29,63,5),teal,2,(0,0,.37))
 m.ball((30,-45,7),(8,8,2),gold,8,7)
def assemble():
 # Re-use linked meshes, so edits on the source wheel and weights propagate.
 def place(tag,x,y,z=0):
  p=next(i for i in items if i.name==tag)
  p.object.location=(x,y,z);return p.object
 def other(o,x,y,z):
  t=o.copy();o.users_collection[0].objects.link(t);t.location=(x,y,z)
 place('AwaySix',-1.83,10.231)
 place('Noodles',.461,-.537,.948)
 place('MatchBall',-1.432,9.693,.122)
 place('Bucket',4.11,9.913)
 place('Keys',-.27,4.63,.402)
 place('Sampler',2.09,4.58,.402);place('Chime',1.04,4.593,.402)
 place('Wire',-2.47,0,2.08);place('Shade',-2.47,0,2.08)
 place('Barbell',0,9.429,1.046)
 for tag,x in [('Plate10',.801),('Plate20',.721),('Clamp',.88)]:
  o=place(tag,x,9.429,1.046);other(o,-x,9.429,1.046)
 o=place('Wheel',3,10.60,.34);other(o,3,9.574,.34)
 place('Crank',3,10.121,.39)
 place('Placard',-4.74,4.38)
 place('Deck',-3.38,4.10);place('Projector',-3.38,6.12)
 place('Parasol',-5.17,8,1.175);place('Cadenza',-3.93,8,.34)
 place('AwardKey',-2.716,7.22,1.032)
 place('PocketRadio',-3.17,7.22,.98);place('Earpiece',-2.90,7.22,1.009)
 place('Turtle',7,5.82);place('Willow',6.61,11.18)
 place('ParkBench',7.18,9.02)
 for j,tag in enumerate(['House','Machiya','Terrace']):
  x=(1-j)*7.87
  place(tag,x,-9.27);place(tag+'Light' if j else 'RiverLight',x,-9.27)
 place('Wall',9,-15.45);place('BankSteps',-3,-18.03)
 for a in bpy.context.screen.areas:
  if a.type=='VIEW_3D':
   s=a.spaces.active;s.region_3d.view_location=(4,5.35,1.42)
   s.region_3d.view_rotation=Euler((1.023,0,.522)).to_quaternion()
def run():
 layer('01 • Market stalls')
 for x,col,alt in [(0,clay,paper),(4,teal,paper),(8,ink,amber)]:
  tent(('Scarlet','Indigo','Marigold')[x//4],col,alt);finalize((x,0))
 lantern();finalize((-2.5,0))
 layer('02 • Student stage')
 instruments();finalize((1,5))
 layer('03 • Training')
 workout();finalize((0,10));cycle();finalize((3,10))
 layer('04 • Signs and desk')
 mapBoard();finalize((-4,5))
 layer('05 • Riverbank')
 riverside();finalize((13,12))
 layer('06 • East wing and audio club')
 weather();finalize((-4,8))
 layer('07 • Riverside townhouses')
 riversideTown();finalize((0,-9))
 layer('08 • After the bell')
 memories(Prop);finalize((-1.42,10));assemble()
 for m in items:
  if m.style!=2 and m.name in ('AwaySix','Bucket','Noodles','Wall','House','Machiya','Terrace','Stage','Bench','Keys','Sampler','Cadenza'):
   occlusion([m])
 for area in bpy.context.screen.areas:
  if area.type=='VIEW_3D':
   s=area.spaces.active;s.shading.type='SOLID';s.shading.color_type='VERTEX';s.overlay.show_overlays=False
   s.region_3d.view_distance=25
 bpy.context.view_layer.update()
 bpy.ops.wm.save_as_mainfile(filepath=str(out/'AfterClass.blend'),compress=True)
 data=packed(items);data['axis']=[0,0,0];data['style']=[p.style for p in items]
 (root/'src'/'campusPropData.js').write_text('// Blender model library from art/yoshida/festival.py\nexport default '+json.dumps(data,separators=(',',':'))+'\n',encoding='utf8',newline='\n')
 print('Props',len(items),sum(len(i.positions) for i in items),'vertices',len(data['bytes']))
run()
