"""Sculpted heads and facial performances. Eyelids and lips are curved strips
conformed to the cheek topology, with editable expression keys and local iris UVs.
"""
from atelier import *
# Male, forehead, jaw, chin extension, nose scale, cheek, mouth width,
# eye centre height, inner, outer, eye height, tilt, brow height, brow slope, eyelash, iris, iris light
profiles={
 'new0':(0,1.01,.94, -1, .94,5.2,15,-12,12,60,13.3,3.6,17,1,4.3,'604339','e69255'),
 'new1':(1,1.04,1.102,6,1.14,4,16.5,-9,13,59,11.1,4.2,16,3.9,3.2,'21384e','60c1d3'),
 'riku':(1,1.06,1.167,7,1.12,4.7,19,-11,12,60,11.4,3,15,5,3.6,'61312b','e5923a'),
 'aoi':(0,.996,1.02,-2,.92,5.5,14,-14,13,60,12.9,-1.8,15,-2.5,4.5,'38472d','a1ba5a'),
 'kiryu':(1,1.06,1.236,12,1.35,2.5,18,-7,14,59,8.2,1,14,3.8,2.8,'342e39','b49960'),
 'zhou':(1,1.02,1.01,6,1.21,4,15.8,-12,13,58,10.8,-2,16,-1,3,'452844','9d7895'),
 'arai':(1,1.02,.973,6,1.27,3.7,15.7,-7,12,60,9.5,7,15,4,3,'152d4b','5f9ed2'),
 'saki':(0,1.015,1,1,.97,4.9,16,-11,12,61,12.6,5.9,15,2.9,4.7,'513023','e47b55'),
 'chiharu':(0,1,.979,2,1.06,4.3,15,-10,12,59,12.1,1,15,1,4.5,'293648','73918c')
}
# Each profile modifies the lower zygoma, mental protuberance and nose,
# rather than rescaling a whole head uniformly.
section=[
 (-111,3,6,52),(-109,13,17,45),(-105,21,29,37),(-101,27,37,32),
 (-95,35,47,25),(-86,45,57,16),(-81,50,60,14),(-76,54,64,11),(-70,59,68,8),
 (-66,63,71,6),(-60,66,74,4),(-54,70,76,3),(-50,73,78,3),(-47,75,79,2),
 (-44,76,80,2),(-41,77,81,2),(-37,78,81,2),(-33,79,82,1),(-27,80,83,1),
 (-20,80,84,1),(-14,81,85,1),(-6,81.7,85.6,.5),(2,82,86,0),(10,82,86.5,0),
 (23,82,88,-1),(48,82,86,-3),(69,78,80,-4),(84,70,72,-6),(99,58,59,-8),
 (113,40,42,-8),(121,22,24,-8),(124,4,5,-8)]
# Ease the curvature change across the cheek. Keep the local bridge,
# philtrum and eyelid geometry independent of the cranium profile.
def eased(i):
 y,*r=section[i]
 if not -93<y<-8:return section[i]
 y0,*a=section[i-1]
 y1,*b=section[i+1]
 return (y,*[mix(j,mix(h,k,(y-y0)/(y1-y0)),.57) for h,j,k in zip(a,r,b)])
for _ in range(2):section=[eased(i) for i in range(len(section))]

def setup(ctx):
 c=ctx
 (male,breadth,jaw,chin,nose,cheek,mouth,eye,inner,outer,size,tilt,brow,slant,lashes,iris,glow)=profiles[c.id]
 c.male=bool(male);c.face_axis=(0,1680,31) if male else (0,1617,-24)
 c.face_size=(1.068 if male else 1.07,1.043 if male else 1.052,1.06)
 c.iris=glow;c.pose=poses[male]
 c.skin={'riku':'f6c39f','zhou':'ffd6bb','kiryu':'f5cdb4','saki':'ffdbc2','arai':'ffdec7','new1':'ffdabe'}.get(ctx.id,'ffe0c9')
 c.shadow=blend(c.skin,'b45955',.33)
 c.ink=blend(c.hair[0],'1d1424',.65)
 c.blush={'kiryu':.1,'new1':.19,'riku':.235,'zhou':.255,'arai':.15}.get(c.id,.37)
def part(ctx,key,channel=4):
 return Patch(key,'Head',ctx.face_axis,ctx.face_size,channel)
def visage(c):
 name=c.id
 (male,breadth,jaw,chin,nose,cheek,mouth,eye,inner,outer,size,tilt,brow,slant,lashes,iris,glow)=profiles[name]
 skin=c.skin;shadow=c.shadow;ink=c.ink
 face=part(c,'Head')
 def sculpt(p,a,t):
  x,y,z=p
  x*=mix(breadth,jaw,smooth(-36,-91,y))
  if male:x*=1+(.187 if name in ("kiryu","riku") else .099)*bell(y,-104,13)
  if cos(a)>0:
   z+=4.5*nose*bell(x,0,10*nose)*bell(y,-32,23)+7.3*nose*bell(x,0,8*nose)*bell(y,-44,7.7)
   z+=2.8*nose*bell(abs(x),6*nose,4.4)*bell(y,-47,5)
   z+=3.8*bell(x,0,19)*bell(y,-68,10)+1*bell(x,0,12)*bell(y,-70,3)-1.1*bell(x,0,15)*bell(y,-79,5)
   z-=1.25*bell(abs(x),36,23)*bell(y,eye+5,14)
   z+=1.2*bell(abs(x),35,27)*bell(y,15,10)+cheek*bell(abs(x),46,17)*bell(y,-42,29)
   z+=(2.3 if male else .45)*bell(x,0,19)*bell(y,-96,9)
  y-=chin*smooth(-55,-110,y)
  return Vector((x,y,z))
 def pigment(u,t,p):
  x,y,z=p
  rouge=c.blush*bell(abs(x),47,21)*bell(y,-39,14)+.17*bell(x,0,9)*bell(y,-42,6)
  shade0=1-.19*smooth(6,47,y)-.074*bell(y,eye+10,10)-.2*smooth(-86,-114,y)-.115*smooth(12,-28,z)
  return shade(blend(skin,'fc817a',rouge),shade0)
 def pt(u,t):
  # Nonuniform longitude gives the nose and lips more topology than the occiput.
  y,w,d,z=section[round(t*(len(section)-1))]
  a=TAU*u-.41*sin(TAU*u)
  return sculpt((w*sin(a),y,z+d*pwr(cos(a),.8 if cos(a)>0 else 1)),a,t)
 face.grid(64,len(section)-1,pt,pigment,caps=True)
 tree=BVHTree.FromPolygons([(p-face.shift)/1 for p in face.positions],face.faces)
 sx,sy,sz=c.face_size
 def front(x,y):
  hit=tree.ray_cast(Vector((x*sx,y*sy,165)),Vector((0,0,-1)),230)[0]
  return hit.z/sz if hit else 35
 def at(x,y,k=1):return (x,y,front(x,y)+k)
 for s in sides:
  face.ball((s*81*breadth,-32,0),(14,24,13),blend(skin,'eb8877',.27),16,10,(0,0,-s*.2))
  face.ball((s*85*breadth,-32,10),(7,15,3.6),blend(shadow,'b35955',.4),12,8,(0,0,-s*.2))
  face.cord([(s*80*breadth,-46,12),(s*86*breadth,-32,14),(s*83*breadth,-25,13),(s*79*breadth,-28,11)],[.6,2.2,1.3,.5],skin,5,10)
  if not male or name=='zhou':
   for j in range(3):
    x=s*(42+4.7*j);y=-37-.43*j
    face.cord([at(x-1.22,y-2.6,.86),at(x+1.4,y+1,.81)],.37,'ee9586',4,2)
  if name in ('saki','chiharu','new0','aoi','zhou'):
   gold='ffc26c' if name!='zhou' else 'c3dce7'
   face.ball((s*85,-52,7),(3,3.2,3),gold)
   if name in ('saki','chiharu','zhou'):
    face.arc((s*85,-61,7),4.4,9,1.2,gold)
    face.ball((s*85,-71,7),(3.7,5.4,3.5),{'saki':'c73857','chiharu':'eddec0','zhou':'6cdbdf'}[name])
   if name=='aoi':face.ball((s*85,-58,7),(4,4,3.6),'ffffdc')
  if name in ('kiryu','gardener','lecturer'):
   for j in (0,1):
    face.cord([at(s*x,y) for x,y in [(32,-17-4*j),(47,-17-4*j),(57,-12-5*j)]],[.1,.55,.16],shadow,5,9)
  if name=='riku':
   for x,y in [(44,-40),(52,-38),(47,-35),(37,-36)]:face.ball(at(x*s,y,.6),(.65,.63,.57),'ad674d',6,5)
 if name in ('saki','arai'):
  face.ball(at(-34,-33,.72),(1.06,1.12,1.1),'653638',8,5)
 face.ball(at(-1.65,-42,.56),(1.47,1.08,1.09),'fff7df',8,6)
 face.cord([at(x,y,.91) for x,y in [(-1,-49.5),(2,-51),(6,-48.5)]],[.2,1 if male else .79,.2],blend(shadow,'ae5042',.35))
 if name=='kiryu':
  for s in sides:
   face.cord([at(s*x,y,.73) for x,y in [(11,-49),(16,-56),(19,-62)]],[.22,.54,.15],shadow)
 eyes=part(c,'Eyelids',2);shut=[];joy=[]
 for s in sides:
  base=len(eyes.positions)
  def xx(t):return s*mix(inner,outer,t)
  def top(u):return size*max(0,sin(u*pi))**(.77 if not male else .71)+tilt*(u-.5)
  def low(u):return -size*(.9 if not male else .72)*max(0,sin(u*pi))**.72+tilt*(u-.5)
  def pupil(u,t,p):
   return ((p.x-s*(inner+(outer-inner)*.476))/(size*(1.045 if not male else 1.063)),(p.y-eye-size*.075)/(size*1.088))
  def eyePaint(u,t,p):
   a,b=pupil(u,t,p);r=sqrt(a*a+b*b)
   if r>=1:return blend('fffaf0','cfadb1',smooth(.62,1,t))
   col=blend(iris,glow,clamp(.42-.78*b))
   if r>.84:col=blend(col,ink,smooth(.84,1,r))
   if r<.42:col=ink
   if (a+.34)**2+(b-.31)**2<.046 or (a-.46)**2+(b+.46)**2<.014:col='ffffff'
   return col
  eyes.grid(32,15,lambda u,t:at(xx(u),eye+mix(low(u),top(u),t),1.48+.92*sin(pi*u)*sin(pi*t)),eyePaint,closed=False,flip=s<0,uv=lambda u,t,p:(6+pupil(u,t,p)[0],pupil(u,t,p)[1]))
  lashTop=len(eyes.positions)
  def upper(u,t):
   x=xx(u)
   return at(x,eye+top(u)-.84+t*(.47+lashes*sin(u*pi*.76)**1.31),2.67)
  eyes.grid(26,2,upper,ink,closed=False,flip=s<0)
  eyes.cord([at(xx(u/20),eye+top(u/20),2.72) for u in range(21)],[.27,.87,1.28,1.4],ink,5,20)
  for j in range(1 if male else 3):
   t=.89+j*.04;edge=.105 if male else .16
   x0=xx(t-.055);x1=xx(t+edge)
   eyes.strip([at(x0,eye+top(t-.062)+2,2.9),at(x1,eye+top(t)+(4 if male else 7)-j*.971,2.91)],
    [at(xx(min(1,t+.067)),eye+top(min(1,t+.05))-.85,2.8),at(x1,eye+top(t)+(4 if male else 7.14)-j*.971,2.91)],ink,3,1)
  lashEnd=len(eyes.positions)
  eyes.cord([at(xx(u/20),eye+low(u/20),2.16) for u in range(6,21)],[.17,.49,1.02],blend(ink,'914436',.58),5,16)
  eyes.cord([at(xx(u/20),eye+top(u/20)+6.55,1.51) for u in range(3,18)],[.18,.54,.27],blend(shadow,'be6654',.34),5,16)
  browBegin=len(eyes.positions)
  def eyebrow(u,t):
   x=s*(13+49*u)
   y=brow+sin(u*pi)*(5.1 if not male else 4.2)+slant*(u-.48)+(t-.5)*((7.6 if male else 4.9)-u*(6.5 if male else 4.16))*(.2+.8*smooth(0,.088,u))
   return at(x,y,1.93)
  eyes.grid(20,3,eyebrow,blend(c.hair[0],ink,.36),False,s<0)
  for k in range(base,len(eyes.positions)):
   p=eyes.positions[k];x,y,z=[(p[j]-eyes.shift[j])/eyes.scale[j] for j in range(3)]
   u=clamp((abs(x)-inner)/(outer-inner))
   for target,smile in [(shut,False),(joy,True)]:
    cy=eye+(tilt*.62)*(u-.5)+(8*sin(pi*u)-4 if smile else -4.2*sin(pi*u))
    if k>=browBegin:pt=at(x,y+(3.6 if smile else -1.8),1.85)
    elif lashTop<=k<lashEnd:pt=at(x,cy+.82*(y-eye-top(u)),2.78)
    else:pt=at(x,cy,1.43)
    target.append(pt)
 eyes.shape('Blink',shut);eyes.shape('Laugh',joy)
 lips=part(c,'Mouth',3)
 def mouthAt(u,t,emotion,op):
  w=mouth+3.34*emotion-1.81*op
  x=(u-.5)*2*w
  y=-68-chin*.39+(.93+emotion*4.54)*((u*2-1)**2-.292)+(.995+op*6.37)*sin(pi*u)**.79*(t-.6)*2
  return at(x,y,1.28)
 n,h=26,5
 lips.grid(n,h,lambda u,t:mouthAt(u,t,0,0),lambda u,t,p:'e7867c' if t<.24 else '702639' if t<.77 else '672438',False)
 for key,mood,speak in [('Smile',1,0),('Speak',0,1),('Frown',-1,0)]:
  lips.shape(key,[mouthAt(i/n,j/h,mood,speak) for j in range(h+1) for i in range(n+1)])
 face.ball(at(0,-72.7-chin*.39,.55),(3.6,.54,.77),'fff2cf',10,5)
 if name in ('kiryu','arai','shogi','lecturer','history','paper','clerk','writer'):
  steel='423630' if name=='kiryu' else '243352';gold='bc9160' if name=='kiryu' else '86b5c8'
  for s in sides:
   x=36*s;y=eye+1;w=30;h=24 if name=='kiryu' else 18
   shape=.98 if name=='kiryu' else .68
   def rim(a,k=0):
    return (x+s*(w+k)*pwr(sin(a),shape),y+(h+k)*pwr(cos(a),shape),105-12*pwr(sin(a),shape))
   face.cord([rim(TAU*j/34) for j in range(35)],1.62,steel,7,34)
   face.cord([rim(-1.99+j*.082,.11) for j in range(16)],.92,gold,5,15)
   face.cord([(65*s,y+3,94),(70*s,y+4,91),(87*s,y+5,45),(90*s,y,8),(87*s,-19,-17)],[2.38,1.55,1.68,2.86],steel)
   face.ball((69*s,y+4,92),(3.1,2.8,2.6),gold,8,6)
  face.cord([(-6,eye+5,117),(0,eye+6.2,118),(6,eye+5,117)],1.55,gold)
 return [face,eyes,lips]
