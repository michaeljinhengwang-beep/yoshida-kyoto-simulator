"""Everyday kit. The shoulder harness follows the torso while the load stays rigid."""
from atelier import *
def kit(c,shell,xyz,front,spine,look):
 n=c.id
 if n not in ('new0','new1','riku','aoi','zhou','arai'):return None
 m=c.male
 bag=Patch('CampusKit',spine,channel=1)
 ct={'new0':'25545a','new1':'222f4c','riku':'512b38','aoi':'98432c','zhou':'223341','arai':'653a31'}[n]
 gold='e5ac52';cream='fff0d6'
 trim=shade(ct,1.41);deep=shade(ct,.72)
 leather='8d4731' if not m else '43303a'
 load=weights('Spine1','Spine2',.52)
 def sidePanel(s):
  guide=[shell(s*a,y,d) for a,y,d in [(.748,1020,12),(.918,1110,9),(.976,1190,11),(.901,1272,14),(.858,1349,17),(.947,1392,12)]]
  guide+=[xyz(98*s,1427,-14),xyz(99*s,1430,-64),xyz(s*88,1417,-138),xyz(s*86,1356,-175)]
  def binding(u,t,p):
   if t<.48:return spine(p)
   return 'Spine2' if t>.749 else weights('Spine2',('L' if s>0 else 'R')+'_Clavicle',bell(t,.671,.13)*.312)
  bag.cord(guide,[12,14,19,21,22,21,19,20,20],ct,12,31,ref=(s,.21,-.64),flat=.392,power=.62,skin=binding)
  x,y,z=guide[2];bag.ball((x+s*4,y,z+7),(20,16,9),gold,12,6,(0,0,-s*.24),.55)
  bag.ball((x+s*5,y,z+12),(14,11,6),deep,10,6,(0,0,-s*.24),.45)
  for d in sides:
   points=[(p.x+d*s*13,p.y,p.z+9) for p in guide[1:5]]
   bag.cord(points,1.37,trim,5,13)
  if s>0:
   for j in (0,1):
    p=guide[4].lerp(guide[3],.17+.29*j)
    bag.ball((p.x+8,p.y,p.z+8.4),(6.5,6.5,5),cream if j else 'e66449',10,5)
 if n in ('new0','new1','zhou'):
  for s in sides:
   sidePanel(s)
   bag.cord([shell(s*.748,1020,11),xyz(s*158,1014,-32),xyz(s*126,1006,-165),xyz(s*99,1024,-217)],13,ct,8,13,ref=(s,0,.14),flat=.39,power=.71)
  cy=1150 if not m else 1178
  cz=-221 if not m else -202
  def puff(x,y,z,w,h,d,clr,k=.49,tilt=0,n=16):
   bag.ball((x,cy+y,cz-z),(w,h,d),clr,n,10,(0,0,tilt),k,skin=load)
  def wire(points,d,clr,res=0):
   bag.cord([(x,cy+y,cz-z) for x,y,z in points],d,clr,6,res or max(8,len(points)*3),skin=load)
  def outline(w,h,y,z,r,clr):
   q=[(w*pwr(cos(i*TAU/32),.57),y+h*pwr(sin(i*TAU/32),.52),z) for i in range(33)]
   wire(q,r,clr,32)
  wire([(-52,189,-28),(-40,231,-15),(0,242,-7),(43,228,-13),(49,174,-32)],10,leather)
  puff(0,0,0,145,204,78,ct,.478,n=26)
  puff(0,-169,6,144,43,78,leather,.59,n=24)
  puff(0,-54,74,126,84,38,shade(ct,1.142),.477,n=24)
  outline(119,78,-53,96,3,deep)
  wire([(-126,-34,77),(-112,3,95),(-74,9,108),(0,11,112),(79,9,107),(111,4,97),(127,-32,75)],2.85,deep)
  wire([(-117,45,62),(-51,48,81),(63,48,83),(114,44,61)],1.81,trim)
  for s in sides:
   puff(s*139,-74,-6,36,75,54,deep,.493)
   wire([(s*127,3,34),(s*169,3,19),(s*177,3,-1),(s*152,3,-39)],3.1,trim)
  if n=='zhou':
   puff(0,129,51,143,70,47,'42596c',.47)
   for s in sides:
    wire([(s*79,160,101),(s*78,103,102),(s*76,24,86)],11,leather)
    puff(s*76,39,95,13,16,4,gold,.41)
   for i in range(3):
    puff(-51+i*24,-44,115,9,13,3,['ffcc72','e96153','afdace'][i],.95)
   return bag
  puff(0,117,81,36,22,8,leather,.48,n=10)
  wire([(-21,112,92),(-7,126,92),(-1,111,92),(11,121,92),(22,110,92)],2,cream)
  # Thermos and retaining elastic.
  s=1 if n=='new0' else -1
  x=144*s;flask='e48a77' if n=='new0' else '498f88'
  for y,h,w,col in [(33,67,24,flask),(95,9,24,gold),(113,15,21,cream)]:
   bag.spin([(cy+y-h,w*.94,w*.94,cz-1,x),(cy+y-h+3,w,w,cz-1,x),(cy+y+h-3,w,w,cz-1,x),(cy+y+h,w*.93,w*.93,cz-1,x)],col,12,skin=load)
  wire([(x,6,25),(x,73,25)],2,cream)
  if n=='new0':
   for i in range(5):
    a=TAU*i/5
    puff(56+sin(a)*10,-53+cos(a)*10,115,7,8,3,'f28e84',.99)
   puff(56,-53,119,6,6,3,gold,1)
   puff(90,-31,111,9,9,4,cream,1)
   # Felt fox with a knitted scarf.
   wire([(-71,10,112),(-67,-3,118),(-89,-22,126),(-84,-35,133)],2.48,gold)
   puff(-78,-95,120,24,31,23,'cf6c30',.97)
   puff(-78,-95,139,14,21,8,cream,.98)
   for d in sides:
    X=-78+24*d
    bag.spin([(cy-54,16,11,cz-124,X),(cy-45,13,11,cz-124,X+d*2),(cy-27,3,4,cz-126,X+d*5)],'e8893d',10,skin=load)
    puff(X,-43,135,7,10,4,'993e34',.92,-d*.28,10)
    puff(-78+d*15,-121,128,8,12,10,'693b2c',.86,0,10)
   puff(-78,-64,130,38,25,23,'eb8437',.88)
   puff(-78,-86,137,29,6,19,'328483',.87)
   for d in sides:
    puff(-78+13*d,-71,148,18,10,8,cream,.92)
    puff(-78+14*d,-61,152,3.1,4.2,2.6,'251a2d',1,0,8)
    puff(-78+13*d,-59,155,1.22,1.22,.64,'ffffff',1,0,6)
   puff(-78,-69,157,4,3,3,'361f26',1)
   puff(-78,-86,157,5,5,4,gold,.9)
  else:
   # Studio headphones, leather cushions and stereo cable.
   wire([(-66,-64,139),(-86,14,111),(-56,66,89),(0,81,88),(56,66,89),(86,14,111),(66,-64,139)],11,deep,26)
   wire([(-83,11,122),(-69,47,108),(0,79,95),(68,48,107),(86,12,121)],3,'e78639',19)
   for t in sides:
    puff(72*t,-64,121,37,43,17,'171928',.87,t*.18)
    puff(72*t,-64,139,34,39,14,'e67936',.87,t*.18)
    puff(72*t,-64,153,26,30,8,'303342',.93,t*.18)
    puff(72*t,-64,161,12,15,3,cream,1,t*.18)
   wire([(-71,-97,129),(-54,-148,118),(53,-166,95),(100,-132,84),(131,-28,24)],2.3,'df753a',26)
   puff(0,-48,116,19,19,6,'dd723b',1)
   wire([(-17,-48,123),(0,-48,123),(17,-48,123)],1.65,deep)
   wire([(0,-66,123),(0,-30,123)],1.65,deep)
 else:
  side=-1 if n=='riku' else 1
  guide=[xyz(-side*84,1430,-81),xyz(-side*90,1444,-22)]
  guide+=[front(side*x,y,16) for x,y in [(-84,1414),(-72,1372),(-39,1283),(13,1193),(99,1073),(147,1007)]]
  guide+=[xyz(side*182,963,-34),xyz(side*132,1052,-134),xyz(side*56,1171,-162),xyz(-side*61,1355,-139),xyz(-side*84,1430,-81)]
  bag.cord(guide,18 if n!='riku' else 24,ct,10,54,ref=(0,0,1),flat=.326,power=.57)
  p=guide[4].lerp(guide[5],.42);bag.ball((p.x,p.y,p.z+6),(22,14,7),gold,12,8,(0,0,side*.51),.45)
  bag.ball((p.x,p.y,p.z+10),(16,8,6),ct,10,6,(0,0,side*.51),.49)
  x=side*136;z=-170
  if n=='riku':
   bag.ball((x,943,z),(168,108,111),ct,22,12,(0,.31,.11),.73,skin='Pelvis')
   bag.ball((x-12,938,z-64),(136,70,65),shade(ct,1.23),18,8,(0,.31,.11),.54,skin='Pelvis')
   for d in sides:bag.ball((x+d*84,936,z-d*22),(16,113,125),'e8843e',12,12,(0,.31,.11),.66,skin='Pelvis')
  else:
   bag.ball((x,972,z),(116,119,66),ct,16,10,(.08,-.31,.08),.49,skin='Pelvis')
   bag.ball((x-9,1000,z-44),(110,66,41),trim,16,10,(.08,-.31,.08),.42,skin='Pelvis')
   bag.ball((x-25,962,z-89),(17,14,9),gold,12,7,sharp=.49,skin='Pelvis')
 return bag
