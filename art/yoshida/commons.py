"""Secondary cast for the school, independently drawn heads on shared tailoring.
The 16 regulars reuse the same motion set as the 9 leads. The full clothes
are kept in the .blend; game meshes collapse the tailoring at export.
"""
import sys,random
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from atelier import *
from faces import profiles,part,visage,setup
from tailor import wardrobe,looks
from bake import occlusion
from types import SimpleNamespace
# role, outfit pattern, cloth, trim, hair, eyes, walk scale, hairstyle
extras=[
 ('singer','aoi','437477','eabd6e','593b36','8baa63',.945,'buns'),
 ('reserve','riku','315990','dcebf4','2e2842','63a3b9',.978,'crew'),
 ('guide','chiharu','8c4b41','efb96d','232744','6aa4ad',.956,'plait'),
 ('runner','new1','397565','ffcb78','51352a','da8d4d',.944,'sweep'),
 ('bakery','saki','678e88','e6ab50','855229','94723d',.981,'braids'),
 ('drummer','zhou','35465b','7fc6c4','814640','71a6ca',.993,'wave'),
 ('cellist','arai','b58245','2e4c5a','342c40','8c8774',.94,'bowl'),
 ('porter','kiryu','3a404d','bcc4bb','63524d','af8a5b',.972,'side'),
 ('reader','new0','7c556c','ffedd8','2b2537','cc8072',.99,'tail'),
 ('botany','zhou','596a4c','aea77e','2f2b26','738871',.958,'curl'),
 ('clerk','chiharu','514864','e19576','412936','d4b55a',.955,'loop'),
 ('writer','arai','a04450','f7ecd1','3b4053','797a85',.966,'mod'),
 ('theatre','saki','528488','b95a47','301e2b','b66142',.937,'straight'),
 ('painter','aoi','a27447','e1d995','662e34','79beae',.968,'lob'),
 ('coffee','new0','8f576e','f5c472','463832','66936c',.936,'bob'),
 ('tutor','kiryu','495167','ca773d','211e2c','9c7343',.959,'layers')
]
# Passers-by use a different cast so a student at her regular table will not
# walk past herself. Keep familiar faces exclusively for their speaking roles.
neighbors=[
 ('shogi','arai','304660','d1a464','32211e','986b43',.947,'part'),
 ('shrine','aoi','983f39','efe1bc','332029','bb7655',.944,'chignon'),
 ('flute','chiharu','34395a','feb35c','27283c','8555af',.976,'hime'),
 ('hockey','riku','214c4d','f5d175','252331','d0914a',.993,'brush'),
 ('law','new1','345787','e5dcb8','642d21','946745',.946,'layers'),
 ('gardener','kiryu','536d5b','c9a56d','7e7776','b69870',.946,'part'),
 ('teahouse','saki','b2702f','64405a','513526','987159',.951,'loop'),
 ('paper','new0','615382','e7c8a0','362b25','996853',.947,'plait'),
 ('clinic','zhou','7483a3','ae4058','2b2630','527878',.947,'mod'),
 ('assembly','riku','894531','e2ce82','7b5143','a48157',.971,'sweep'),
 ('design','aoi','566e73','f78d50','835139','8bb8bc',.979,'ringlet'),
 ('vendor','saki','9b3446','edc492','28233a','c77d56',.971,'chignon'),
 ('chess','arai','433756','80958b','563944','5a7698',.972,'bowl'),
 ('soprano','new0','348485','db846c','453831','66827d',.974,'hime'),
 ('lecturer','kiryu','41424e','efa665','443d3c','83613d',.935,'brush'),
 ('history','chiharu','a8694f','f4d7b6','543436','b09859',.955,'straight')
]
def head(c,cut,seed):
 rnd=random.Random(seed*761+51)
 m=part(c,'Hair');base=c.hair[1];hi=c.hair[2];dark=c.hair[0]
 short=c.male
 side=-1 if seed%2 else 1
 brush=cut in ('crew','brush')
 high=139 if brush else 145
 w=94 if brush else 97
 def shell(a,v):
  back=smooth(.81,-.29,cos(a))
  n=mix(48,-56 if short else -72,back)+sin(a*9+.642*seed)*10-4*cos(15*a)
  if cos(a)>.167:n=max(16+9*abs(sin(8*a)),n)
  if brush:n+=12+7*cos(6*a)
  y=mix(n,high,sin(pi*v/2))
  z=sqrt(max(.002,1-(max(0,y-23)/(high-23))**2))*(1-(.322 if short else .242)*smooth(13,-65,y))
  # Keep the crop outside the skull as the temples turn over the crown.
  bulge=1+.08*bell(y,88,39)
  return sin(a)*w*z*bulge,y,cos(a)*z*(w+6)*bulge-5
 def hue(u,t,p):
  return blend(dark,base,.66+.19*cos(u*TAU*22)+.113*sin(u*TAU*15))
 m.grid(40,17,lambda u,t:shell(TAU*u,t),hue,caps=True)
 def strand(path,size,color=base,ref=(0,0,1),flat=.48,n=7):
  width=size if isinstance(size,list) else [5,size*.89,size,size*.81,.41]
  shine=.472+.322*rnd.random()
  streak=blend(hi,('ffd191' if seed%4==2 else 'fead92') if seed in (0,3,4,5,12,13,17,20,25,26,28,31) else '9dc6fc',.39)
  rows=m.cord(path,width,lambda u,t,p:blend(blend(dark,color,.63+.29*cos((u-.21)*TAU)),hi,.65*shine*bell(t,.434,.092)*max(0,sin(u*TAU))),n,10,ref=ref,flat=flat)
  # Two ribbons interpolate the very same faceted section as the hair.
  # The edge line stays on the lock even when it rolls beyond the ear.
  if n<7 or path[0][1]<79 or (ref[2]<.39 and shine<.62):return
  def draw(v0,v1,angle,band,paint,steps=4):
   def stripe(u,t):
    v=10*mix(v0,v1,t);i=int(v)
    tx=(angle+(u-.5)*band*sin(pi*t)**.76+.096*sin(4*t))*n/TAU
    j=int(tx)
    def layer(idx):
     p,w,l=rows[idx]
     def edge(a):return w*cos(TAU*a/n)+l*sin(TAU*a/n)
     return p+edge(j).lerp(edge(j+1),tx-j)*1.078
    return layer(i).lerp(layer(i+1),v-i)
   m.grid(4 if band>.2 else 1,steps,stripe,paint,False)
  mark=(.365 if short else .342)+.048*sin(shine*83+seed)
  draw(mark-.02,mark+.038,1.53,1.23,blend(color,streak,.76*shine))
  if shine>.68:draw(mark-.048,mark-.028,1.43,.68,blend(color,streak,.87*shine),3)
  if shine>.56:
   draw(.09,.83,2.344,.097,dark,8)
   if not ambient:draw(.137,.733,.821,.066,blend(color,streak,.74*shine),7)
 length={'hime':-251,'chignon':-83,'ringlet':-134,'straight':-262,'lob':-184,'bob':-133,'braids':-97,'tail':-79}.get(cut,-73 if short else -119)
 for j in range(18):
  a=(.766+4.75*j/17)
  f=cos(a);s=sin(a)
  low=length+(19 if short else 13)*(rnd.random()-.5)
  if j in (0,1,16,17):low=-21+13*cos(seed+j*.91) if short else max(low,-106)
  if short and j not in (0,1,16,17):low+=7+17*sin(j*1.93+seed*.41)
  if brush:low+=26
  if cut=='layers':low-=17
  # Follow the skull into a turned fringe, or out into a long straight back.
  wave=cut in ('wave','curl','layers','braids','lob','ringlet')
  ofs=(5 if short else 0)+rnd.uniform(-7,6)
  r=(.922 if short else 1.02)+(.136 if wave and j%2 else 0)
  y0=126 if brush else 129
  near=91 if brush else 99
  path=[(s*38,y0,f*50-9),(s*77,near,f*83-11),(s*(86 if brush else 97),51,f*99-6)]
  path+=[(s*97,16,f*108-8),(s*(84 if short else 93)*r+ofs,low*.66,f*111-12),(s*(72 if short else 91)*r,low,f*99-23)]
  if short and j in (0,1,16,17):
   path[3]=(s*108,24,f*93-14);path[4]=(s*112,low*.44,f*87-11);path[5]=(s*112,low,f*87-17)
  if wave and j not in (0,1,16,17):path[-1]=(s*(104+8*sin(j)),low+16,f*122-14)
  if cut in ('plait','loop','buns','tail','braids') and f<0:
   path[-1]=(s*57,low*.34,-97)
  if cut=='chignon' and f<-.21:
   path[-1]=(s*45,18,-118);path[-2]=(s*77,-17,-103)
  if cut=='ringlet' and j%2==1:
   path[-1]=(s*127,low+9,f*120-12)
  strand(path,17 if brush else 18+rnd.uniform(0,6),blend(base,hi,rnd.uniform(.03,.286)),(s,.14,f))
 for s in sides:
  for k in range(4):
   dy=[-6,-38,-27,-55][k]-(0 if short else (51+cos(k*3.316)*31))
   if cut=='hime':dy=-88+6*cos(k*2.57) if k<3 else -201
   x0=s*(82+5*k)
   q=[(s*(49+k*7),103,69-11*k),(x0,65,78-8*k),(x0,27,66-k*11),(x0+s*6,dy*.62,51-k*13),(x0+s*(11-k*6),dy,37-k*9)]
   if cut=='hime' and k<3:strand(q,[4,11,13,12,7],blend(base,hi,.15),(s,.12,.64))
   strand(q,[4,10,9,6,.33],blend(base,hi,.18+k*.06),(s,.12,.64),.43)
   m.cord(q,[.27,1.54,1.8,1.72,.22],dark,4,11)
 if brush:
  for j in range(20):
   a=TAU*j/20
   s=sin(a);z=cos(a)
   strand([(s*6,131,z*10),(s*34,135,z*41),(s*63,107,z*71),(s*85,78,z*94),(s*99,45,z*97)], [3,14,17,15,.7],blend(base,hi,rnd.uniform(.11,.27)),(s,.12,z))
 if cut in ('wave','curl'):
  for j in range(22):
   a=TAU*j/22
   h=rnd.uniform(73,104)
   w0=rnd.uniform(24,37)
   m.ball((69*sin(a),h,71*cos(a)-3),(w0,h*.286,w0),blend(base,hi,rnd.random()*.33),8,6)
 offset={'mod':-49,'side':-47,'sweep':34,'plait':45,'layers':28,'bob':-27,'loop':-41,'buns':22}.get(cut,0)
 for j in range(9):
  t=j/4-1;u=sin(t*1.03);v=cos(t*1.03)
  x0=91*u;z0=101*v
  p=offset+u*19
  y0=41 if brush else (43 if cut in ('side','loop') else 14)
  if cut in ('bowl','straight','hime'):y0=9
  if cut=='part':y0=18+43*(1-abs(u))
  if cut in ('sweep','bob','layers','mod'):y0=23+sin(j*4.5)*16
  if cut in ('wave','curl','lob','braids'):y0=8+cos(j*4.7)*9
  y0+=rnd.uniform(-5,6)+4
  drift=(15*u if cut in ('bob','mod','side') else -13*u if cut in ('straight','bowl') else sin(j*2.89)*13)
  p0=(p,high-4,21);p1=(p*.57+x0*.42,high*.806,z0*.697)
  p2=(x0*.823,high*.511,z0*.97)
  p3=(x0,32+(y0*.53),z0*1.037)
  p4=(x0+drift,y0,z0*.98)
  if brush:
   p0=(p,128,25);p2=(x0,84,z0*.884)
   p3=(x0,64,z0*.91);p4=(x0,y0+8,z0*.897)
  if cut in ('mod','sweep','side','layers'):
   p2=(x0-offset*.34,74,z0)
   p3=(x0-offset*.53,45,z0*1.088)
   p4=(x0-offset*.39+drift,y0,z0*.988)
  if cut=='part':
   v0=-1 if j<3 else 1
   p0=(-22+12*u,133,23);p1=(x0*.67-21,118,z0*.654)
   p2=(x0+v0*12,86,z0*1.011)
   p3=(x0+v0*14,55,z0*1.04)
   p4=(x0+v0*26,y0,z0*.899)
  if cut=='hime':
   p4=(x0,13+rnd.random()*6,z0*1.013)
   strand([p0,p1,p2,p3,p4],[5,17,19,19,12],blend(base,hi,.19))
  strand([p0,p1,p2,p3,p4],14 if brush else 18+(j%2)*6,blend(base,hi,.16+rnd.random()*.254))
  if j%2==0 and not brush:
   m.cord([p1,(p2[0]-6,p2[1],p2[2]+10),(p3[0]-5,p3[1],p3[2]+9),p4],[.41,1.03,.98,.18],dark,4,10)
  if j%3==1 and not brush:
   strand([p1,(p2[0]+9,p2[1],p2[2]+7),(p3[0]+12,p3[1]+3,p3[2]+11),(p4[0]+5,p4[1]-8,p4[2]+10)],5,hi,n=5)
 if seed in (0,2,5,7,8,9,10,13,14,15,18,22,23,24,26,28,31):
  x=side*(-54+seed%4*5)
  strand([(2,128,-6),(x*.39,152,6),(x,155,14),(x*1.46,133,22)],[2.02,3.22,1.9,.13],blend(base,hi,.24),flat=.68,n=5)
 if cut in ('tail','lob','loop','braids','buns','hime'):
  for k in range(2 if cut in ('tail','hime','buns') else 1):
   x=side*(75-k*4);y=49-k*8
   m.cord([(x-8*side,y-7,83),(x,y,78),(x+9*side,y+6,70)],[.77,2.74,1.33],'f0be6d' if cut!='lob' else 'd22d30',6,6)
 if cut=='chignon':
  m.ball((0,55,-119),(62,57,46),base,17,12)
  for j in range(10):
   a=TAU*j/10
   strand([(51*sin(a),62+48*cos(a),-108),(60*sin(a-.28),55+53*cos(a-.28),-138),(31*sin(a-.61),55+28*cos(a-.61),-162),(0,55,-163)],[4,18,16,7],blend(base,hi,rnd.random()*.21),(0,0,-1))
  m.cord([(-68,68,-116),(12,47,-127),(101,30,-109)],4,'d1a853',7,8)
  m.ball((96,30,-110),(11,11,11),'c13949',9,6)
 if cut in ('plait','braids','tail','loop','buns'):
  for s in (sides if cut in ('braids','buns') else [side]):
   x0=98*s if cut!='tail' else 44*s
   y0=86 if cut in ('loop','buns') else 3
   z0=-81 if cut!='tail' else -108
   m.ball((x0,y0,z0),(45,47,43),base,13,9)
   m.cord([(x0-28,y0-24,z0+6),(x0,y0-33,z0+31),(x0+27,y0-19,z0+11)],6,'e7a044',7,9)
   if cut in ('plait','braids'):
    for j in range(9):
     r=24-j*.69
     m.ball((x0+9*s*sin(j*3.23+1.341),-26-j*21,z0+6*j),(r,r*1.51,r),blend(base,hi,.098*(j%3)),9,5,rotation=(0,.2,(-1)**j*.714))
    m.ball((x0,-205,z0+52),(18,11,17),'d8aa64')
    strand([(x0,-211,z0+52),(x0+13,-242,z0+51),(x0+19,-251,z0+22)],19)
   if cut=='tail':
    for j in range(9):
     path=[(x0,11,-114),(x0+j*3,22,-152),(x0+j*7,-93,-187+j*2),(x0+j*6,-202,-141-j*3),(x0+j*12,-277+8*sin(j*3),-123-j*4)]
     strand(path,21,blend(base,hi,j%3*.074))
 return m

def fit(i,id,shape,shirt,trim,hair,eye,scale,style):
 t=time.monotonic();rng=random.Random(101*i+29)
 ambient=i>=16
 folder=bpy.data.collections.new(id+' • '+style);bpy.context.scene.collection.children.link(folder)
 seed=list(profiles[shape])
 vals=(0,.036,.097,4,.09,1.198,2.46,2,1,1,.612,3.21,2.45,2.824,.41)
 for j in range(1,15):seed[j]+=rng.uniform(-1,1)*vals[j]
 seed[16]=eye;profiles[id]=tuple(seed)
 c=SimpleNamespace(id=id,hair=(shade(hair,.511),hair,blend(hair,'886880',.455),blend(hair,'eead85',.61)),collection=folder,material=material)
 setup(c);c.skin=['ffd7b8','f9cba9','ffe2c4','f1b997','f8d5c6'][i%5]
 c.blush=.092 if id in ('lecturer','gardener','porter') else .189 if c.male else .317
 c.shadow=blend(c.skin,'b45955',.33)
 c.arm=armature(c,(i%16)*1.253)
 parts=visage(c)+[head(c,style,i)]
 for p in parts:p.build(c)
 c.id=shape
 preset=looks[shape]
 colors=list(preset);colors[1]=shirt;colors[2]=shade(shirt,1.087) if shape not in ('riku','saki','arai') else 'eddec7';colors[3]=trim
 looks[shape]=tuple(colors)
 clothes=wardrobe(c)[:2]
 looks[shape]=preset
 c.id=id
 for p in clothes:p.build(c)
 occlusion(parts+clothes)
 for p in clothes:p.name='Coat'
 # Preserve an editable, full-resolution outfit. The two game versions
 # are kept hidden, each bound to the same armature and body origin.
 near=low(c,clothes,.229 if ambient else .346)
 near.name='Everyday';near.channel=0
 far=low(c,parts+clothes,.066 if ambient else .096)
 data=packed(parts+[near,far])
 print(id,round(time.monotonic()-t,2),'seconds',len(data['bytes']),'bytes',flush=True)
 return dict(**data,axis=c.face_axis,iris=c.iris,male=c.male,height=scale,style=style)

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.unit_settings.system='METRIC'
bpy.context.preferences.filepaths.save_version=0
ambient='--neighbors' in sys.argv
material=color_material('Kyoto • daily dress')
roll={row[0]:fit(i+16*ambient,*row) for i,row in enumerate(neighbors if ambient else extras)}
for area in bpy.context.screen.areas:
 if area.type=='VIEW_3D':
  s=area.spaces.active;s.shading.type='SOLID';s.shading.color_type='VERTEX';s.overlay.show_overlays=False
  s.region_3d.view_location=(9.3,0,1.27)
  s.region_3d.view_distance=11.7
  s.region_3d.view_rotation=(.707107,.707107,0,0)
  s.region_3d.view_perspective='ORTHO'
bpy.context.view_layer.update()
bpy.ops.wm.save_as_mainfile(filepath=str(out/('Neighbors.blend' if ambient else 'Classmates.blend')),compress=True)
(root/'src'/('campusNeighbors.js' if ambient else 'campusDailyData.js')).write_text('// Blender • art/yoshida/commons.py\nexport default '+json.dumps(roll,separators=(',',':'))+'\n',encoding='utf8',newline='\n')
