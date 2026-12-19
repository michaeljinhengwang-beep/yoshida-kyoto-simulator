"""The Yoshida wardrobe. Pattern blocks follow motion in the supplied bind pose.
Separate continuous rings through each elbow and knee avoid segmented mannequin limbs.
"""
from atelier import *
from satchel import kit
gold='e7b166';white='fff0dc';steel='9eabbc'
# Trousers, coat, sleeves, accent, blouse, footwear and leather.
looks={
 'new0':('40577e','97a2b3','97a2b3','2f7074','fff4e1','faf1d7','834730'),
 'new1':('233755','b7293b','a32432','ffb24a','fff1db','aa2738','1c2034'),
 'riku':('22233d','e27d37','fff1ce','ffdf7c','222438','da5142','582a26'),
 'aoi':('544253','2b756d','337d74','ffbd5b','fff3d3','794136','7e462f'),
 'kiryu':('282d43','2e3348','31364b','853345','efeadc','422738','432b32'),
 'zhou':('3a4356','37566d','496988','8ae1cf','232539','273145','b76b39'),
 'arai':('393a4b','777990','dce2ed','345572','e8edf1','31283d','49323a'),
 'saki':('284956','94364a','ffead7','fdca6b','fff5e4','fff5e4','803836'),
 'chiharu':('643544','e8bf8e','edc499','42645d','fff5e4','55313b','7d4934')
}
def joint(c,n):return Vector(c.pose[n][:3])
def spine(v):
 y=v[1]
 if y<1095:return weights('Pelvis','Spine',smooth(945,1095,y))
 if y<1220:return weights('Spine','Spine1',smooth(1095,1220,y))
 return weights('Spine1','Spine2',smooth(1220,1360,y))

def waistband(c,q,r):
 ink,base,sleeve,accent,shirt,shoe,leather=looks[c.id];male=c.male
 pel=joint(c,'Pelvis');y=pel.y
 if c.id in ('aoi','saki'):return
 q.spin([(y-97,134,79,-14),(y-66,167,107,-10),(y-21,171 if male else 165,113,-12),(y+25,151,107,-6),(y+92,130,96,-2),(y+113,119,88,0)],base if hasattr(c,'team') else ink,32,2,.89)
def leg(c,q,r,s):
 n=c.id;male=c.male
 ink,base,sleeve,accent,shirt,shoe,leather=looks[n]
 side='L_' if s==1 else 'R_'
 thigh,knee,foot,toe=[joint(c,side+b) for b in ('Thigh','Calf','Foot','Toe0')]
 def at(y):
  if y<knee.y:return foot.lerp(knee,(y-foot.y)/(knee.y-foot.y))
  return knee.lerp(thigh,(y-knee.y)/(thigh.y-knee.y))
 def legskin(u,t,p):
  if p.y>thigh.y-87:return weights(side+'Thigh','Pelvis',smooth(thigh.y-87,thigh.y+77,p.y))
  if p.y>279:return weights(side+'Calf',side+'Thigh',smooth(knee.y-62,knee.y+62,p.y))
  return weights(side+'Foot',side+'Calf',smooth(80,159,p.y))
 def ring(y,w,d,cx=0,cz=0):
  p=at(y);return (y,w,d,p.z+cz,p.x+cx*s)
 skirt=n in ('aoi','saki')
 wide=n in ('chiharu','zhou')
 sport=n in ('riku','new1')
 if skirt:
  sh='282436' if n=='aoi' else '392d39'
  q.spin([ring(y,w,d,0,dz) for y,w,d,dz in [(81,30,37,0),(132,33,35,2),(207,34,39,-1),(281,44,51,-6),(344,53,57,-9),(391,54,58,-6),(459,49,50,0),(503,51,56,5),(551,53,57,0),(641,62,65,1),(747,66,69,1),(816,59,61,0),(871,46,42,-5)]],sh,18,2,skin=legskin)
  r.spin([ring(469,50,53),ring(478,51,55),ring(483,51,55)],shade(sh,1.22),18,1,skin=legskin)
 else:
  # Jean, pressed wool, jogger and wide pleated suit trousers.
  rows=[]
  hem=(143 if male else 174) if not wide else 114
  for y,w,d,dz in [(102,34,35,-2),(hem+22,38,41,-2),(200,38,41,1)]:
   rows.append(ring(y,w,d,0,dz))
  q.spin(rows,base if n=='riku' else white,14,1,skin=legskin)
  b=67 if wide else 48 if sport else 54
  shape=[(hem,b,b+3,0),(hem+12,b+4,b+6,0),(hem+35,b+1,b+4,1),(hem+53,b+8,b+12,-2),(hem+74,b+2,b+7,-2),
    (298,70 if wide else 58,75 if wide else 66,-5),(372,74 if wide else 64,75 if wide else 69,-6),
    (444,75 if wide else 57,76 if wide else 64,-1),(470,73 if wide else 61,73 if wide else 66,-1),
    (504,74 if wide else 61,76 if wide else 68,1),(527,77 if wide else 63,81 if wide else 71,1),
    (565,79 if wide else 65,84 if wide else 72,3),(620,83 if wide else 69,88 if wide else 79,2),(735,87 if wide else 79,98,0),
    (796,89,109,-6),(847,94,115,-7),(thigh.y+22,90,112,-5),(thigh.y+61,81,104,-4)]
  def folds(p,a,t):
   y=p.y;seam=sin(a*6+.55)
   loose=bell(y,hem+55,63)+bell(y,495,69)
   wr=(sin(.102*y+a*2.5)+.6*cos(.095*y-3.61*a))*loose
   p.z+=cos(a)*(seam*1.4+wr*3.28)
   p.x+=sin(a)*(seam+wr*2.95)
   return p
  def dyes(u,t,p):
   a=TAU*u
   k=.976+.072*cos(a*5+.12)+.048*sin(p.y*.12+a*4)*bell(p.y,480,78)+.091*cos(a)*bell(p.y,660,144)
   return shade(base if hasattr(c,'team') and p.y>540 else ink,k)
  q.spin([ring(y,w,d,-smooth(760,933,y)*10,dz) for y,w,d,dz in shape],dyes,22,2,.94,folds,legskin)
  cuff=shade(ink,1.3) if n=='new0' else shade(ink,.9)
  r.spin([ring(hem-3,b+1,b+5),ring(hem+3,b+6,b+8),ring(hem+23,b+6,b+10),ring(hem+25,b+5,b+8)],cuff,20,1,skin=legskin)
  points=[(v[4]+s*(v[1]+1),v[0],v[3]+3) for v in [ring(y,w,d,-smooth(760,933,y)*10,dz) for y,w,d,dz in shape[2:-1]]]
  r.cord(points,4 if sport else 1.7,accent if sport else shade(ink,1.31),5,28,skin=legskin)
  if n=='zhou':
   p=at(656)
   r.ball((p.x+s*80,659,p.z-4),(19,83,75),shade(ink,1.18),12,7,sharp=.45,skin=legskin)
   r.ball((p.x+s*92,706,p.z-3),(12,29,78),shade(ink,1.34),12,6,sharp=.44,skin=legskin)
  if hasattr(c,'team'):
   # Loose shorts over close-fitting compression leggings.
   base0=[(496,87,97),(502,89,99),(534,89,97),(637,91,108),(732,102,121),(828,105,126),(905,94,116),(943,87,112)]
   q.spin([ring(y,w,d,-5,1) for y,w,d in base0],base,27,3,.933,skin=legskin)
   for k in [0,1]:
    y=508+17*k
    r.spin([ring(y,91,101,-5,1),ring(y+7,91,101,-5,1)],shirt if k else accent,27,1,.933,skin=legskin)
   r.cord([(a[4]+s*a[1],a[0],a[3]) for a in [ring(y,w,d,-5,0) for y,w,d in base0]],6,accent,5,29,skin=legskin)
  if n=='new0' and not hasattr(c,'team'):
   r.cord([ring(y,w,d)[4:]+(y,ring(y,w,d)[3]+d+1) for y,w,d,dz in shape[8:11]],1.04,shade(ink,1.13),5,7,skin=legskin)
 def fs(u,t,p):
  return weights(side+'Foot',side+'Toe0',smooth(105,188,(p-foot).dot(forward)))
 # Last, rubber rand, heel seam and individual laces.
 forward=toe-foot;forward.y=0;forward.normalize()
 across=Vector((forward.z,0,-forward.x))
 origin=Vector((foot.x,0,foot.z));factor=1.025 if male else .956
 def xy(x,y,z):return origin+across*x*factor+forward*z*factor+Vector((0,y,0))
 leatherShoe=n in ('aoi','kiryu','arai','chiharu')
 sole=shade(leather,.69) if leatherShoe else white
 def last(rows,col):
  def pt(u,t):
   y,w,d,z=curve(data,t)
   a=TAU*u;return xy(w*pwr(sin(a),.9)*(1-.107*cos(a)),y,d*pwr(cos(a),.77)+z)
  data=[Vector(t) for t in rows]
  q.grid(20,2*(len(rows)-1),pt,col,caps=True,skin=fs)
 last([(4,49,122,65),(7,55,131,66),(16,57,135,66),(23,57,135,65),(30,54,133,66)],sole)
 last([(9,57,135,65),(11,58,136,65),(14,58,136,65)],shade(shoe,.64))
 last([(25,55,133,65),(42,55,132,64),(62,53,118,51),(78,49,92,34),(102,47,73,10),(117,44,59,4),(128 if not sport else 142,43,53,3)],shoe)
 r.cord([xy(0,114 if not sport else 138,-47),xy(0,73,-57),xy(0,29,-64)],6,shade(shoe,1.24),6,6,skin=fs)
 if leatherShoe:
  r.cord([xy(-49,53,111),xy(0,77,114),xy(49,53,111)],6,leather,6,12,skin=fs)
  r.ball(xy(0,76,115),(16,4,6),gold,10,5,skin=fs)
 else:
  for j in range(5):
   z=65+17*j;y=116-j*11
   r.cord([xy(-29,y-9,z-6),xy(0,y,z),xy(29,y-9,z+8)],2.9,white if n!='new0' else accent,6,7,skin=fs)
  for j in range(2):
   r.cord([xy(s*(46+j),82,-22+j*25),xy(s*50,49,30+j*24),xy(s*51,77,84+j*23)],4,accent if n!='riku' else white,6,7,skin=fs)
  r.ball(xy(46*s,94,-1),(5,13,11),accent if n=='new0' else white,10,6,skin=fs)
def skirt(c,q,r):
 ink,base,sleeve,accent,shirt,shoe,leather=looks[c.id];saki=c.id=='saki'
 bottom=594 if saki else 651
 def pleat(u,t):
  a=TAU*u
  k=sin(18*a)*8+3*sin(36*a)
  y=mix(bottom,1027,t)+cos(9*a)*2
  w=mix(268,147,t)+k*(1-t*t)+sin(t*pi)*20
  d=mix(202,112,t)+k*(1-t*t)+sin(t*pi)*12
  return (w*sin(a),y,d*cos(a)-9)
 def hem(u,v,p):
  return weights('Pelvis',('L' if p.x>=0 else 'R')+'_Thigh',smooth(949,643,p.y)*smooth(0,117,abs(p.x)))
 def plaid(u,t,p):
  k=.935+.098*cos(TAU*18*u)+.071*cos(TAU*36*u)
  return shade(ink,k)
 q.grid(126,14,pleat,plaid,skin=hem)
 for i in (0,1):
  def band(u,v):
   x,y,z=pleat(u,.031+.036*i+.009*v)
   return (x*1.006,y,z*1.006)
  r.grid(126,1,band,shade(ink,1.72) if i else accent,skin=hem)
 r.spin([(960,161,121,-2),(962,163,123,-2),(989,157,117,0),(998,150,109,0)],leather,28,2,.86)

def arm(c,q,r,s):
 n=c.id;male=c.male
 ink,base,sleeve,accent,shirt,shoe,leather=looks[n]
 side='L_' if s==1 else 'R_'
 j=lambda b:joint(c,side+b)
 U,E,H=[j(b) for b in ('UpperArm','Forearm','Hand')]
 upper,fore,hand=[side+b for b in ('UpperArm','Forearm','Hand')]
 path=[U+(U-E)*.12,U,U.lerp(E,.42),U.lerp(E,.78),E,E.lerp(H,.32),E.lerp(H,.67),H]
 def shift(t):
  if t<1:return U.lerp(E,t)
  return E.lerp(H,t-1)
 def jointWeight(t):
  if t<.24:return weights(side+'Clavicle',upper,smooth(-.2,.205,t))
  if t<1.5:return weights(upper,fore,smooth(.79,1.196,t))
  return weights(fore,hand,smooth(1.897,2.072,t))
 def limb(rows,color,wrinkle=0,detail=0):
  # Ring normals interpolate through the elbow. A bend redistributes
  # weight gradually across four loops rather than separating the sleeve.
  data=[Vector(tuple(row)+(1,)*(3-len(row))) for row in rows]
  def pt(u,v):
   t,w,flat=curve(data,v);p=shift(t)
   d=(E-U).normalized().lerp((H-E).normalized(),smooth(.81,1.18,t)).normalized()
   b,l=frame(d,Vector((0,0,1)))
   a=u*TAU
   fold=(sin(t*32+s*a*2.9)+.71*cos(t*25-a*2.7))*wrinkle*(.25+bell(t,1,.178)+.61*bell(t,1.726,.256))
   return p+b*(w+fold)*cos(a)*flat+l*(w+fold)*sin(a)
  def bind(u,v,p):return jointWeight(curve(data,v).x)
  (q if not detail else r).grid(16 if not detail else 18,(len(rows)-1)*(1 if detail else 2),pt,color,caps=True,skin=bind)
 def stripe(a,b,w,color,flat=.945):
  limb([(a,w-1,flat),(a+.005,w+1,flat),(b-.005,w+1,flat),(b,w-1,flat)],color,0,1)
 def dye(u,v,p):
  return shade(sleeve,.966+.052*sin(TAU*u*4+.7)+.035*sin(32*v+u*9))
 short=n in ('new0','saki') or hasattr(c,'team')
 rolled=n in ('arai','saki')
 knit=n in ('new0','aoi','arai')
 if short or rolled:
  rr=1.039 if male else .979
  limb([(x,w*rr,z) for x,w,z in [(.37,48,1),(.63,44,.96),(.814,40,.927),(.93,39,.923),(1,39,.94),(1.09,39,.92),(1.24,43,.913),(1.39,42,.89),(1.566,37,.83),(1.81,31,.77),(1.92,30,.74),(2.065,28,.67)]],lambda u,v,p:blend(c.skin,c.shadow,clamp(.32*cos(TAU*u)+.66*bell(v,.042,.13))),.15)
 start=[(-.205,23),(-.134,44),(-.048,61),(0,62),(.15,68),(.28,67),(.397,66)]
 if male:start=[(x,w*1.044) for x,w in start]
 if short and not rolled:
  limb(start+[(.445,69),(.49,72),(.544,66),(.58,67)],dye,2.3)
  stripe(.536,.607,69,shirt,1)
  stripe(.56,.572,70.4,accent,1)
 elif rolled:
  limb(start+[(.54,63),(.688,61),(.74,63),(.811,58),(.94,59),(1.034,61),(1.087,64),(1.12,59),(1.181,57),(1.24,62),(1.35,51)],dye,3.2)
  stripe(1.194,1.27,64,shade(sleeve,.93))
  stripe(1.267,1.408,60,shirt)
  stripe(1.39,1.404,61,shade(sleeve,.89))
 else:
  loose=1.074 if n in ('riku','zhou','aoi') else .986
  suit=n in ('kiryu','chiharu')
  if suit:loose=.931
  limb(start+[(x,w*loose,.95) for x,w in [(.534,65),(.72,62),(.81,63),(.88,59),(.952,61),(1,62),(1.086,59),(1.17,63),(1.35,60),(1.56,54),(1.65,54),(1.723,57),(1.79,48),(1.84,47),(1.89,42)]],dye,1.6 if suit else 3.71)
  stripe(1.795,1.96,46*loose,shade(sleeve,.83))
  stripe(1.93,2.012,43*loose,white if suit else shade(sleeve,.78))
  if n in ('riku','aoi','new1','zhou'):
   for t in [1.822,1.9]:stripe(t,t+.024,47.7*loose,accent)
  if suit:
   for t in (1.639,1.74,1.841):
    p=shift(t)+Vector((s*34,26,-8))
    r.ball(p,(6,6,6),gold if n=='chiharu' else shade(base,1.48),8,5,skin=fore)
  if n in ('new1','riku'):
   a=.344 if n=='riku' else .458
   stripe(a,a+.115,74 if n=='riku' else 70,base if n=='riku' else shirt,1)
   stripe(a+.128,a+.173,73 if n=='riku' else 69,base if n=='riku' else accent,1)
   if n=='new1':
    for i in (0,1):
     points=[]
     for t in [.07,.3,.6,.81,1.02,1.2,1.4,1.7,1.81]:
      p=shift(t);d=mix(52,36,t/2)
      points.append((p.x+s*(d+i*2),p.y+d-5,p.z-6+i*13))
     r.cord(points,4,shirt,5,20,skin=lambda u,t,p:jointWeight(t*1.75+.07))
 if (n=='new0' and s<0) or (n in ('arai','saki') and s>0):
  stripe(1.79,1.93,34,leather,.92)
  p=shift(1.87)+Vector((s*20,21,6))
  r.ball(p,(20,21,20),gold,12,8,skin=fore)
  r.ball(p+Vector((s*5,5,0)),(16,16,17),'253a46',12,8,skin=fore)
 # A sculpted palm tapering out into twenty finger segments.
 bones=[j('Finger'+str(i)) for i in range(5)]
 center=sum(bones[1:],Vector((0,0,0)))*.25
 axis=(center-H).normalized();across=(bones[1]-bones[4]).normalized()
 normal=across.cross(axis).normalized()*s
 def palmPt(u,t):
  p=H.lerp(center,t*1.2-.165)
  a=TAU*u
  w=curve([27,33,43,45,42,28],t);d=curve([18,22,24,19,15,9],t)
  return p+across*(w*cos(a))+normal*d*sin(a)
 q.grid(16,13,palmPt,lambda u,t,p:blend(c.skin,c.shadow,.13+.095*cos(TAU*u)),caps=True,skin=hand)
 q.ball(H.lerp(bones[0],.96)+axis*12,(18,21,18),c.skin,10,7,skin=hand)
 for i in range(5):
  k='Finger'+str(i);A,B,C=[j(k+suffix) for suffix in ('','1','2')]
  lead=H.lerp(A,.57) if i==0 else A-axis*21-across*((2.5-i)*2.46)
  end=C+(C-B).normalized()*(17 if i!=4 else 14)+normal*2
  w=[12.8,10.1,10.5,9.8,8.6][i]*(1.045 if male else .99)
  def grip(u,t,p):
   if t<.375:return weights(hand,side+k,smooth(.081,.343,t))
   if t<.64:return weights(side+k,side+k+'1',smooth(.381,.593,t))
   return weights(side+k+'1',side+k+'2',smooth(.66,.842,t))
  q.cord([lead,A,B,C,end],[w*1.12,w*1.04,w*.99,w*.937,w*.935,w*.857,w*.86,w*.79,w*.68,1.74],lambda u,v,p:blend(c.skin,'ee9580',.12+.28*v*v),8,15,ref=normal,skin=grip)
  if i:
   p=C.lerp(end,.55)+normal*(w*.698)
   r.ball(p,(4.2,5.1,4.2),blend(c.skin,'fff4d9',.68),6,4,skin=side+k+'2')

def torso(c,q,r):
 n=c.id;male=c.male
 ink,base,sleeve,accent,shirt,shoe,leather=looks[n]
 rx=1.176 if male else 1
 rz=1.056 if male else 1
 hi=1 if male else 0
 suit=n in ('kiryu','chiharu')
 vneck=n in ('arai','aoi','saki')
 sporty=n in ('new1','zhou','riku')
 tee=n=='new0'
 extra=1.067 if sporty else 1.011
 def sy(y):return y+(mix(-21,55,smooth(926,1456,y)) if male else 0)
 def sz(z,y):return z+(mix(6,45,smooth(1104,1451,y)) if male else 0)
 def xyz(x,y,z):return Vector((x*rx,sy(y),sz(z*rz,y)))
 def block(y,w,d,z):return (sy(y),w*rx,d*rz,sz(z,y))
 # The collar and the chin overlap the neck in rest, crouch and sprint.
 def neck(u,t,p):
  return weights('Spine2','Neck',smooth(sy(1379),sy(1467),p.y)) if t<.73 else weights('Neck','Head',smooth(sy(1490),sy(1565),p.y))
 q.spin([block(*v) for v in [(1314,68,72,-36),(1384,66,63,-46),(1413,56,55,-49),(1442,51,52,-50),(1490,46,52,-45),(1521,47,52,-40),(1564,53,51,-30)]],lambda u,v,p:blend(c.skin,c.shadow,.12+.57*smooth(.46,.88,v)+.14*(1-cos(u*TAU))),24,3,skin=neck)
 # Centre-front panel cut into the same continuous shell as the back.
 lower=905 if hasattr(c,'team') else 877 if suit else 923 if sporty else 979
 if n=='saki':lower=991
 if n=='aoi':lower=970
 sections=[(lower,173,131,-4),(lower+8,175,134,-5),(lower+36,172,132,-4)]
 if lower<940:sections+=[(985,168,128,-5)]
 sections+=[(1047,152,115,-5),(1077,153 if sporty else 140,109,-4),(1108,153 if sporty else 132,103,-4),(1162,144 if male else 133,101,-7),
    (1212,147,113,-7),(1266,155,121,-13),(1312,159,119,-22),(1363,169,108,-32),(1385,179,95,-40),(1401,171,87,-45),
    (1420,151,76,-47),(1438,106,68,-48),(1447,69,59,-49)]
 rows=[Vector(v) for v in sections]
 def at(a,t,lift=0):
  y,w,d,z=curve(rows,t)
  w*=extra;d*=extra
  if n=='chiharu':w+=22*smooth(1083,987,y);d+=11*smooth(1083,987,y)
  if n=='new0':w+=4*smooth(1051,986,y)
  wrinkle=sin(7*a+1.9*t)+.42*cos(12*a+9*t)
  drape=sin(64*t+a*4)+cos(86*t-a*5)
  w+=wrinkle*3.11+drape*bell(y,1060,77)*1.79
  d+=wrinkle*2.23+drape*bell(y,1081,89)*3.41
  x=sin(a)*(w+lift)
  dy= -23*bell(a,0,.72)*smooth(1378,1444,y)+sin(a*3.2)*bell(y,lower,71)*3
  return xyz(x,y+dy,z+cos(a)*(d+lift))
 def sample(y):
  i=1
  while i<len(rows)-1 and y>rows[i][0]:i+=1
  a,b=rows[i-1][0],rows[i][0]
  return (i-1+clamp((y-a)/(b-a)))/(len(rows)-1)
 def shell(a,y,h=0):return at(a,sample(y),h)
 def front(x,y,lift=0):
  w=curve(rows,sample(y)).y*extra
  return shell(math.asin(max(-.99,min(.99,x/w))),y,lift)
 def coatskin(p):
  x,y,z=p
  if abs(x)>104*rx and y>sy(1322):
   return weights('Spine2',('L' if x>0 else 'R')+'_Clavicle',smooth(109*rx,181*rx,abs(x))*smooth(sy(1322),sy(1404),y))
  return spine(p)
 q.skin=coatskin;r.skin=coatskin
 def dye(u,t,p):
  a=(u-.5)*TAU
  k=.965+.051*cos(9*a+2*t)+.061*cos(59*t+5*a)*bell(t,.183,.134)
  return shade(base,k)
 q.grid(52,(len(rows)-1)*3,lambda u,t:at((u-.5)*TAU,t),dye,caps=True)
 def edge(a0,a1,y0,y1,col,lift=2,nu=28,nv=4):
  r.grid(nu,nv,lambda u,t:shell(mix(a0,a1,u),mix(y0,y1,t),lift),col,False)
 def inset(widths,ys,tone,d=3):
  def geom(u,t):return front((u-.5)*2*curve(widths,t),curve(ys,t),d)
  r.grid(16,len(ys)*4,geom,tone,False)
 def path(xx,yy,d=5):return [front(x,y,d) for x,y in zip(xx,yy)]
 def piping(xx,yy,th,clr,d=5):
  r.cord(path(xx,yy,d),th,clr,6,max(9,len(yy)*3))
 def collar(w,h,clr,rr=62,z=-45):
  def flap(u,t):
   a=mix(.39,TAU-.39,u)
   radius=w+(1-t)*14
   y=mix(1391,h-27*cos(a),t)
   return xyz(radius*sin(a),y,z+(rr+7-5*t)*cos(a))
  r.grid(34,6,flap,clr,False)
  r.cord([flap(i/34,1) for i in range(35)],2.4,shade(clr,.836),5,34)
 if hasattr(c,'team'):
  # Athletic knit with inset side panels and a double collar.
  for side in (-pi/2,pi/2):
   edge(side-.243,side+.243,lower+8,1345,ink,4,10,23)
   edge(side-.068,side+.068,lower+15,1354,accent,5.4,4,26)
  for a,col in [(3,ink),(29,shirt)]:edge(-pi,pi,lower+a,lower+a+13,col,3,58)
  edge(-pi,pi,1412,1422,accent,4,42)
  edge(-pi,pi,1422,1445,ink,4,42)
  for v in [-1,1]:
   piping([v*i for i in [20,63,114,146]],[1301,1314,1344,1356],4,accent,6)
   piping([v*i for i in [20,64,117,140]],[1317,1332,1358,1369],2.4,shirt,6)
  q.skin=spine;r.skin=spine
  return shell,xyz,front
 if not suit:
  edge(-pi,pi,lower,lower+27,shade(base,.81),3.4,48)
  if sporty:edge(-pi,pi,lower+16,lower+21,accent,4.4,48)
 if tee:
  # Double collar and box-pleat camp shirt over a soft ivory tee.
  # Bind the neckline to the shell, turn it back, and close the seam
  # below the nape rather than hanging a separate ring from the neck.
  def folded(u,t):
   a=(u-.5)*TAU
   lower=shell(a,1436,5.3)
   upper=xyz(56*sin(a),1459-23*cos(a),-48+60*cos(a))
   return lower.lerp(upper,t)
  r.grid(46,8,folded,shirt)
  r.cord([folded(i/44,1) for i in range(45)],2.1,accent,6,46)
  inset([8,19,52,57],[1369,1391,1421,1447],shirt,9.45)
  for s in sides:
   a=path([s*5,s*33,s*54],[1373,1404,1443],13.5)
   b=path([s*47,s*73,s*79],[1348,1388,1435],11)
   r.strip(a,b,shirt,9,5,3);r.cord(b,2.45,accent);r.cord(a,1.7,'d4af92')
   piping([s*5]*9,[984,1044,1087,1133,1192,1244,1300,1349,1375],1.45,shade(base,.71))
  # A small woven silk scarf with brass clasp.
  r.cord(path([-38,-26,0,26,38],[1427,1412,1391,1412,1427],14),8,accent,8,14,flat=.55)
  r.cord(path([0,-5,-1,9],[1390,1361,1338,1314],16),[7,9,11,2],accent,8,13,flat=.53)
  r.ball(front(0,1393,20),(9,9,6),gold,10,7)
  for y in range(1014,1312,65):r.ball(front(0,y,5),(5.6,5.6,3.6),white,9,6)
  for x in (-111,-92):piping([x]*5,[1102,1171,1248,1312,1357],1.41,shade(base,1.12))
  for i in range(3):
   p=front(67+13*i,1276+9*(i%2),9)
   r.ball(p,(8,9,4),[shirt,accent,'faa282'][i],9,6)
  r.strip(path([-91,-93,-93,-87,-71],[1314,1275,1242,1222,1213],6),path([-52,-53,-54,-55,-71],[1314,1275,1242,1229,1213],6),shade(base,1.09),12,4,1.3)
  r.cord(path([-52,-54,-55,-71,-84,-91,-91],[1314,1261,1229,1213,1222,1260,1314],7),1.5,shirt)
  piping([-91,-74,-52],[1309,1311,1313],2.2,shirt)
 if sporty:
  if n=='new1':
   def upstand(u,t):
    a=mix(.445+.19*t,TAU-.445-.19*t,u);w=105-18*t;d=91-t*9
    return xyz(sin(a)*w,1381+(87+27*sin(a*.5))*t,cos(a)*d-45)
   r.grid(36,12,upstand,lambda u,t,p:accent if t>.9 else '912738',False)
   for s in sides:
    seam=[upstand(1 if s>0 else 0,i/4) for i in range(5)]
    r.cord(seam,4.64,'741f36')
    r.strip(seam,path([-s*x for x in (53,55,55,54,51)],[1384,1406,1421,1435,1446],4.41),shade(base,.78),12,4,1.41)
  elif n=='riku':collar(68,1449,ink,70)
  else:
   # Soft double-layer hood. Two drawstrings at different lengths.
   for j in range(2):
    p=[xyz(x,y,z) for x,y,z in [(-8,1352+j*28,101),(-102,1394+j*12,6),(-122,1446+j*12,-112),(0,1397+j*30,-180),(121,1446+j*12,-99),(95,1398+j*11,9),(8,1352+j*28,101)]]
    r.cord(p,[14,38,48,54,48,39,15],shade(base,1.14 if j else .84),12,27,flat=.79)
   for s in sides:
    xy=path([s*37,s*45,s*46,s*58],[1379,1345,1280,1202+29*s],18)
    r.cord(xy,3.8,accent);r.ball(xy[-1],(5,11,5),steel)
  width=56 if n!='zhou' else 11
  if n!='zhou':
   inset([9,22,width,56,47],[1242,1287,1362,1421,1447],shirt,6)
   for s in sides:
    piping([s*x for x in [2,15,29,49,60,57,48]],[1220,1260,1311,1341,1386,1424,1447],6,shade(base,.73),9)
    piping([s*x for x in [63,84,111,146]],[1301,1310,1323,1332],7,shirt if n=='new1' else ink)
    piping([s*x for x in [62,84,111,146]],[1285,1294,1307,1316],3.1,accent)
   for s in sides:piping([s*4]*10,[lower+4,lower+25,1000,1035,1070,1103,1129,1158,1196,1237],3.6,shade(base,.61))
   r.ball(front(0,1232,10),(7.5,21,5.8),gold,10,7,sharp=.53)
  else:
   inset([121,123,98,75],[1003,1042,1094,1144],shade(base,1.16),6)
  for s in sides:
   piping([s*x for x in [79,102,133]],[1010,1060,1148],4.2,shade(base,.61))
   piping([s*x for x in [81,105,136]],[1004,1059,1146],2.22,accent,10)
  r.ball(front(83,1222,6),(29,31,7),ink,12,7,sharp=.62)
  for x in (59,71,83):piping([x,x+9],[1211,1234],2.99,accent,21)
 if suit or vneck:
  collar(63,1455,shirt,61)
  if n=='kiryu':shade0=shade(base,1.26)
  else:shade0=shade(base,.78)
  length=1128 if suit else 1261 if n!='saki' else 1308
  inset([2,38,66,72,59],[length,length+55,(length+1430)/2+9,1408,1446],shirt,6)
  for s in sides:
   # Button-down collar points.
   a=path([s*1,s*34,s*55],[1406,1430,1440],10)
   b=path([s*33,s*64,s*83],[1362,1402,1440],11)
   r.strip(a,b,shade(shirt,1.06),9,4,2);r.cord(b,1.83,shade(shirt,.79))
   if suit:
    # Notched lapels on a single-breasted jacket.
    a=path([s*x for x in (4,49,73,99,105)],[1110,1198,1270,1336,1405],11)
    b=path([s*x for x in (2,78,118,128,97)],[1102,1199,1287,1336,1351],11)
    r.strip(a,b,shade0,13,5,1.5);r.cord(a,2.41,shade(shade0,.72),5,12)
    r.strip(path([s*63,s*63,s*77],[1346,1381,1442],10),path([s*118,s*126,s*87],[1338,1369,1431],12),shade0,9,5)
    r.cord(path([s*74,s*118,s*147],[1007,1015,1026],6),8,shade0,7,9,flat=.56)
   else:
    piping([s*x for x in [4,46,69,73,61]],[length,length+55,(length+1430)/2+9,1408,1446],9.9,shade0,9)
    piping([s*x for x in [6,46,69,73,61]],[length,length+55,(length+1430)/2+9,1408,1446],2.25,accent,20)
  if n in ('kiryu','arai'):
   r.ball(front(0,1389,14),(19,23,12),accent,12,8,sharp=.65)
   inset([1,22,14,11,17],[length-4,length+29,(length+1410)/2,1369,1373],accent,17)
   for y in range(length+51,1360,34):piping([-11,11],[y,y+13],1.45,shade(accent,1.48),21)
  if n in ('aoi','chiharu'):
   for s in sides:
    r.ball(front(23*s,1366,21),(24,18,9),accent,14,7,(0,0,s*.33),.86)
    piping([0,s*13,s*24,s*21],[1355,1320,1288,1234],7.7,accent,17)
   r.ball(front(0,1361,26),(11,12,8),gold,11,7)
   r.ball(front(0,1362,32),(7,8,6),base,12,7)
  if n=='saki':
   r.cord(path([-46,-16,0,16,46],[1419,1348,1330,1348,1419],16),1.53,gold,6,16)
   r.ball(front(0,1329,19),(7,9,4),accent)
   r.cord(path([55,73,107],[1270,1274,1283],11),13,shirt,8,8,flat=.47)
   r.cord(path([62,74,84],[1271,1273,1276],19),1.8,base)
  if n!='arai':
   piping([0]*7,[lower+4,lower+35,1030,1071,1112,1160 if not suit else 1123,length],3.45,shade0,6)
   for y in range(lower+53,length,71):r.ball(front(-9,y,9),(8,8,4),gold if n!='kiryu' else '625765',10,6)
   if n=='kiryu':
    r.cord(path([68,96,132],[1246,1256,1268],8),6,shade0)
    r.strip(path([73,94,108,122],[1256,1284,1274,1286],9),path([73,94,108,122],[1255,1260,1265,1268],9),white,8)
 q.skin=spine;r.skin=spine
 return shell,xyz,front

def wardrobe(c):
 q=Patch('Coat',spine,channel=0);r=Patch('Stitches',spine,channel=0)
 waistband(c,q,r)
 for s in sides:
  leg(c,q,r,s)
  arm(c,q,r,s)
 if c.id in ('aoi','saki'):skirt(c,q,r)
 shell,xyz,front=torso(c,q,r)
 items=[q,r]
 bag=kit(c,shell,xyz,front,spine,looks[c.id])
 if bag:items.append(bag)
 if c.id in ('riku','saki'):items.append(apron(c,shell,xyz,front))
 return items

def apron(c,shell,xyz,front):
 # Bib, woven straps and a half skirt are a separate skinned garment.
 # The hem follows each thigh while the bib stays on the torso.
 m=Patch('Cafe • apron',spine,channel=6)
 ink='285555' if c.id=='riku' else '273e52'
 tint='ffdaa0'
 dark=shade(ink,.51)
 def bib(u,t,lift=0):
  y=mix(1054,1331,t)+5*sin(pi*u)
  w=146-35*smooth(.12,.74,t)+3*sin(t*pi)
  return front((u-.5)*w*2,y,26+lift+2*sin(13*u+t))
 m.grid(28,19,bib,lambda u,t,p:shade(ink,1+.047*cos(TAU*5*u)),False)
 for end in [.02,.97]:
  m.cord([bib(i/10,end,2.4) for i in range(11)],2.56,tint,7,14)
 for s in sides:
  m.cord([front(s*x,y,25) for x,y in [(92,1313),(99,1348),(102,1379),(107,1415),(94,1430)]]+
    [xyz(s*x,y,z) for x,y,z in [(94,1457,-45),(104,1432,-135),(81,1354,-178),(19,1243,-171),(s*-68,1156,-161),(s*-121,1079,-156)]],
    12.32,ink,9,28,flat=.64)
  m.ball(front(s*94,1314,34),(6,6,4),gold,10,7)
 def skirt(u,t,lift=0):
  wide=c.id=='saki'
  a=(u-.5)*2.596
  y=678+t*412+7*cos(5*TAU*u)*smooth(.6,0,t)
  w=curve([234 if wide else 206,209,191,192,182,166],t)
  r=curve([219 if wide else 192,202 if wide else 177,172,175,163,144],t)
  fold=sin(8*a)*6*(1-t)+4*cos(14*a)*(1-t)
  return xyz((w+lift)*sin(a),y,18+(r+lift+fold)*cos(a))
 def hem(u,t,p):
  if p.y>969:return spine(p)
  return weights('Pelvis',('L' if p.x>=0 else 'R')+'_Thigh',smooth(948,657,p.y)*smooth(0,108,abs(p.x)))
 def band(u,t,p):
  return shade(ink,1+.053*cos((u-.5)*31)+.037*sin((u-.42)*79))
 m.grid(39,18,skirt,band,False,skin=hem)
 for h in [.035,.062,.961]:
  m.grid(36,2,lambda u,t:skirt(u,h+t*.013,2),tint,False,skin=hem)
 m.grid(44,4,lambda u,t:shell(TAU*u,1065+34*t,9+34*abs(cos(TAU*u))**3+2*cos(t*3.1)),shade(ink,.83))
 # Split pocket and two pen caps.
 def pocket(u,t):return skirt(mix(.272,.731,u),mix(.465,.816,t),8+sin(u*pi)*5.3)
 m.grid(21,11,pocket,shade(ink,1.18),False)
 for k in [0,.5,1]:
  m.cord([pocket(k,i/5)+Vector((0,0,2)) for i in range(6)],1.78,tint,5,11)
 for k in [0,1]:
  m.cord([pocket(i/9,k)+Vector((0,0,2)) for i in range(10)],1.86,tint,6,13)
 for u,c1 in [(.713,'ac3130'),(.803,'edb354')]:
  v=pocket(u,.938)
  m.cord([v,v+Vector((-4,37,1)),v+Vector((-5,42,1))],[5.5,5.2,2.3],c1,8,6)
 # Tea cup embroidered on the bib. Its small steam lines are actual thread.
 def thread(xy,col,w):
  m.cord([front(x,y,38) for x,y in xy],w,col,7,len(xy)*3)
 thread([(-38,1223),(-23,1195),(0,1184),(23,1195),(38,1223)],tint,4)
 thread([(-38,1223),(0,1221),(38,1223)],tint,2.6)
 thread([(-28,1178),(0,1178),(28,1178)],tint,3)
 for h in [-14,0,14]:
  thread([(h,1233),(h-4,1245),(h+3,1254),(h,1266)],'f9c57b',2.36)
 return m
