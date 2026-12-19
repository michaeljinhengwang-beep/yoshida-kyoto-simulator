"""Hairdresser. Overlapping tapered locks, directional highlights and flyaways
are modelled into the silhouette. No photos, hair cards or billboard faces.
"""
from atelier import *
from faces import part
import random
palette={
 'new0':('271831','4c2c3c','774449','ce8270'),
 'new1':('10152b','23263e','334461','7590b2'),
 'riku':('2f1c28','532831','874338','e88343'),
 'aoi':('3c2129','714034','a86440','f4ad65'),
 'kiryu':('17202d','34303a','546070','b0b8b6'),
 'zhou':('12132b','26203e','454066','6b87a3'),
 'arai':('141c29','232536','394454','647992'),
 'saki':('381126','692337','a34452','f69572'),
 'chiharu':('19162c','3d2c3f','594059','b59599')
}
def coiffure(c):
 name=c.id;shadow,base,light,glaze=c.hair
 hair=part(c,'Hair');details=part(c,'Embroidery')
 tail=part(c,'Ponytail',7)
 dice=random.Random(name)
 male=c.male
 W=98 if male else 96
 D=106
 # Top follows the cranium. The nape varies with the hairstyle.
 short=name in ('kiryu','riku','arai','new1','zhou','new0')
 rim={'riku':44,'kiryu':63,'new1':54,'arai':58,'chiharu':52,'zhou':50}.get(name,48)
 def scalp(a,t):
  cs=cos(a);back=smooth(.86,-.61,cs)
  end=mix(rim,-76 if short else -114,back)
  if cs>=.62:end=rim-11*abs(sin(3*a+.94))+9*cos(a*7.4)-12*abs(sin(a))
  if cs<.42:end+=14+9*cos(13*a)+7*sin(8*a)
  y=mix(150,end,t)
  w=sqrt(max(.001,1-(max(0,y-27)/123)**2))
  fall=smooth(6,-104,y)
  return (sin(a)*(W+fall*(-19 if short else 5))*w,y,cs*(D+fall*(-12 if short else 5))*w-5-fall*21)
 def tint(u,t,p):
  x,y,z=p
  return blend(shadow,base,(.66+.1*cos(TAU*u*18)+.16*cos(TAU*u*9))*(1-.65*smooth(17,-108,y)))
 hair.grid(48,22,lambda u,t:scalp(TAU*u,1-t),tint)
 # Each lock has a continuous elliptical section. The wide axis is tangent to the scalp.
 def lock(path,w,depth=None,ref=(0,0,1),tone=.49,shine=.0,stroke=0,dest=None,roll=0,n=10,m=0,color=None):
  dest=dest or hair;m=m or max(13,3*len(path)+1)
  guide=[vec(p) for p in path];normal=vec(ref)
  widths=w if isinstance(w,(list,tuple)) else [w*.24,w*.87,w,w*.65,.36]
  depth=depth or [.71,.54,.52,.45,.53]
  main=color or blend(base,light,tone)
  bright=dice.uniform(-.042,.046)
  rows=[]
  for i in range(m+1):
   v=i/m;p=curve(guide,v)
   t=(curve(guide,v+.002)-curve(guide,v-.002)).normalized()
   side,nor=frame(t,normal)
   normal=nor
   angle=line(roll,v);r=max(.12,line(widths,v))
   w1=(side*cos(angle)+nor*sin(angle))*r
   w2=(nor*cos(angle)-side*sin(angle))*r*max(.16,line(depth,v))
   rows.append((p,w1,w2))
  def surface(u,v):
   p,a,b=rows[round(v*m)]
   return p+a*cos(u*TAU)+b*sin(u*TAU)
  def col(u,v,p):
   v1=(.13+.8*smooth(-.57,.9,sin(TAU*u-.29)))
   v1*=.69+.31*sin(v*pi)
   return blend(blend(shadow,main,v1),glaze,max(0,shine*.365*bell(v,.418+bright,.093)*sin(u*TAU)))
  dest.grid(n,m,surface,col,caps=True)
  def mark(a,b,c0,rgb,band,taper,who):
   steps=max(4,round((b-a)*m*1.42))
   points=[mix(a,b,i/steps) for i in range(steps+1)]
   def ribbon(u,v):
    f=mix(a,b,v)*m;j=int(f);k=clamp(f-j)
    t=(c0+(u-.5)*band*sin(v*pi)**taper+.063*sin(v*pi+.37))*n/TAU
    q=int(t)
    def row(j0):
     p,w,l=rows[min(j0,m)]
     def edge(h):return w*cos(TAU*h/n)+l*sin(TAU*h/n)
     return p+edge(q).lerp(edge(q+1),t-q)*1.077
    return row(j).lerp(row(j+1),k)
   who.grid(5 if band>1 else 2 if band>.5 else 1,steps,ribbon,rgb,False)
  marks=details if dest==hair else dest
  if shine>.465:
   center=.38+dice.uniform(-.061,.046)
   mark(center-.016,center+.037,1.53,blend(main,glaze,.587*shine),1.51,.8,marks)
   if shine>.71:mark(center-.038,center-.02,1.73,blend(main,glaze,.62*shine),.74,.83,marks)
  if stroke:
   mark(.075,.89,2.515,blend(shadow,main,.12),.102,.7,marks)
   mark(.17,.69,1.035,blend(main,glaze,.39),.077,.58,marks)
 # Keep the sides flowing into the form instead of a spherical cap.
 for s in sides:
  for j in range(9):
   a=s*(.97+j*.266)
   az=s*(.95+j*.256+.047*sin(j*14))
   drift= -.255*s if name in ('new0','kiryu') else (s*.13+(.125 if name in ('new1','arai') else -.07)+.061*sin(j*5))
   fg=cos(a)
   end=(-51-18*sin(j*5+1.5)-17*(1-fg)) if short else (-102-15*sin(j*1.83)-21*(1-fg))
   if name=='aoi':end-=8
   if name=='chiharu':end-=31
   if name=='saki':end-=9
   if name=='new0':end=-40-15*sin(j*2)
   if j<2 and short:end+=18
   if j==0:end+=13
   if name=='aoi':end+=41+14*sin(j*1.33)
   if name=='chiharu':end+=39+8*sin(5*j)
   if short and name!='new0' and j>1:end-=17+13*cos(j*4.2+s*.57)
   if name in ('kiryu','riku') and j<3:end+=36
   if name=='riku':end+=15
   q=[]
   for k,(y,r) in enumerate([(140,.43),(115,.773),(67,1.),(12,1.033),((end+8)*.62,1),(end,.91)]):
    ang=mix(a,az,k/5)+drift*sin(k*.68)+(.184*sin(j*3.037)*((k/5)**2))
    push=1 if k<=3 else (.99 if short else 1.062)
    if k==5 and name in ('new1','riku','zhou'):push=1.142+(.118*sin(j))
    if k==5 and name=='saki':push=1.156
    if k>3 and name=='new0':
     ang+=s*(k-3)*.214;push=.963
    if k==5 and name=='chiharu':push=1
    if k>2 and name in ('kiryu','riku') and j<2:ang+=s*.193*(k-2)
    z=cos(ang)*r*D*push-6-(k-3)*10 if k>3 else cos(ang)*r*D*push-6
    q.append((sin(ang)*r*W*push,y,z))
   lock(q,[9,20,23,22,15,.36],[.47,.48,.513,.52,.49,.43],ref=(sin(a),.07,cos(a)),tone=.195+.26*dice.random(),shine=.29+.27*dice.random(),stroke=(j%2==0),m=14)
 # A divergent second layer breaks up the nape. Short hair leaves the ears
 # free, long locks fan out from a parting and gather again at the tips.
 if name in ('new1','riku','kiryu','zhou','arai','new0'):
  for s in sides:
   count=7 if name!='kiryu' else 5
   for j in range(count):
    a=s*(1.33+1.8*j/count)
    si,co=sin(a),cos(a)
    h=-53-dice.random()*40+12*cos(j*3.5)
    if j==0:h+=46
    drift={'riku':.34,'new1':.17,'zhou':-.13,'arai':.25,'kiryu':.38,'new0':.48}[name]*s
    if name=='new0':
     guide=[(si*86,74,co*95-4),(si*102,34,co*109-5),(sin(a+drift)*87,57,cos(a+drift)*115-19),(s*14,80,-113)]
    else:
     guide=[(sin(a-drift)*36,131,cos(a-drift)*45-5),(sin(a-drift*.84)*88,102,cos(a-drift*.84)*96-8),
        (si*108,56,co*116-9),(sin(a+drift*.57)*112,14,cos(a+drift*.57)*121-9),
        (sin(a+drift*.75)*107,h*.64,cos(a+drift*.75)*114-17),(sin(a+drift)*118,h,cos(a+drift)*116-17)]
     if name=='kiryu':
      guide[3]=(sin(a+drift)*102,17,cos(a+drift)*109-5);guide[4]=(sin(a+drift)*88,-21,cos(a+drift)*98-10)
      guide[5]=(sin(a+drift)*82,h*.81,cos(a+drift)*84-17)
     if name=='riku':
      guide=guide[:3]+[(sin(a+drift)*114,38,cos(a+drift)*121-13),(sin(a+drift)*133,5+26*cos(j*2.8),cos(a+drift)*139-12)]
     if j==0 and name in ('kiryu','riku'):continue
     if name=='zhou':
      guide[-2]=(sin(a)*123,h*.46,cos(a)*128-7)
      guide[-1]=(sin(a-.25*s)*109,h,cos(a-.25*s)*106-12)
    lock(guide,[5,15,17,13,7,.24],[.58,.52,.44,.42,.32,.49],ref=(si,.08,co),tone=.285+.28*dice.random(),shine=.73,stroke=1,m=17)
    if name in ('new1','arai','zhou') and j in (3,5):
     q=guide[-1]
     guide[-1]=(q[0]+s*4,q[1]-6,q[2]-4)
     details.cord(guide,[.62,1.36,1.81,1.34,.1],base,5,18)
 # A second layer on the crown. Different root direction for each part.
 parting={'new0':-26,'new1':-11,'riku':-30,'aoi':23,'kiryu':36,'zhou':14,'arai':48,'saki':7,'chiharu':-37}[name]
 for j in range(10):
  a=TAU*j/10;co=cos(a);si=sin(a)
  path=[(parting*.48,138,-21),(si*50+parting*.34,139,co*47-4),(si*85+parting*.15,104,co*88-5),(si*100,69,co*99-5),(si*102,38,co*102-5)]
  if name=='riku':path[-1]=(si*118,65+sin(3*j)*25,co*113-2)
  if name=='zhou':path[-1]=(si*102,33+sin(3*j)*18,co*105-2)
  if name=='new0' and co<-.34:path[-1]=(si*74,77,co*118-5)
  if name=='kiryu' and co>.48:continue
  lock(path,[12,26,29,16,.36],.437,(si,.6,co),.276,.21,1 if j%3==2 else 0,m=12,roll=.3*sin(j))
 def bang(path,width,brightness=.6,dark=.5,**kw):
  lock(path,width,tone=dark,shine=brightness,stroke=1,**kw)
 # Stray locks that leave small windows of light around the temple.
 for s in sides:
  if name=='new1':
   bang([(s*48,134,44),(s*84,103,72),(s*99,46,51),(s*90,4,48),(s*99,-32,29)],14,.58,.24,ref=(s,.03,.86))
   bang([(s*41,127,43),(s*54,92,97),(s*63,37,90),(s*69,-17,76)],7,.75,.48)
  if name=='riku':
   lock([(s*66,101,47),(s*93,51,45),(s*91,7,28),(s*80,-30,24)],12,ref=(s,0,.45),tone=.68,shine=.48)
  if name=='aoi':
   lock([(s*82,67,39),(s*96,16,59),(s*97,-69,47),(s*78,-116,61),(s*52,-105,69)],11,ref=(s,0,.54),tone=.76,shine=.92,stroke=1)
 # Character-specific fronts. Tips at the temples frame the curved face.
 if name=='new0':
  # A fine outer tier across the temples breaks up the broad locks.
  for sign in sides:
   bang([(sign*41,107,81),(sign*65,71,93),(sign*74,24,79),(sign*82,-19,68),(sign*89,-73,42)],10,.807,.38)
   bang([(sign*34,97,79),(sign*55,68,103),(sign*63,36,95),(sign*71,-6,83)],4.7,.57,.45)
   details.cord([(sign*68,59,84),(sign*82,19,78),(sign*91,-17,71),(sign*92,-51,59),(sign*81,-82,51)],[.14,1.34,2.05,1.32,.24],base,5,17)
  bang([(-19,139,33),(-7,114,75),(18,82,98),(36,51,104),(72,18,73)],25,.83)
  bang([(-19,142,32),(-20,109,77),(-7,70,102),(3,37,106),(-10,10,97)],20,.68,.39)
  bang([(-17,142,35),(-39,102,78),(-46,65,93),(-70,27,73),(-82,-4,52)],23,.84)
  bang([(-34,114,60),(-30,86,91),(-28,45,99),(-37,12,88)],12,.91,.44)
  bang([(-3,128,48),(26,101,82),(57,81,82),(81,53,63),(93,13,34)],26,.87,.32)
  bang([(-6,119,67),(14,89,98),(25,54,106),(24,32,108),(8,17,101)],11,.94)
 elif name=='new1':
  for sign in sides:
   bang([(sign*58,113,75),(sign*78,88,77),(sign*99,55,56),(sign*111,22,27),(sign*108,4,16)],10,.62,.36,ref=(sign,.27,.76))
   bang([(sign*20,141,41),(sign*51,117,86),(sign*71,74,94),(sign*75,33,73)],7,.78,.64)
   details.cord([(sign*36,135,52),(sign*78,102,71),(sign*95,68,63),(sign*109,55,64)],[.53,1.31,1.43,.15],base,5,16)
  bang([(-12,140,27),(5,125,74),(33,84,103),(44,49,93),(26,6,97)],26,.87,.36)
  bang([(-14,134,28),(-32,103,86),(-51,61,94),(-64,32,83),(-57,4,76)],25,.63)
  bang([(-11,124,63),(-11,91,98),(-19,47,110),(-37,18,102)],16,.78)
  bang([(-15,141,33),(-52,114,64),(-75,81,79),(-85,36,58),(-101,13,27)],24,.55,.33)
  bang([(9,148,26),(46,124,67),(65,78,87),(70,31,79),(87,6,42)],25,.82)
  bang([(4,125,55),(26,80,96),(36,37,106),(61,7,84)],15,.91,.63)
  bang([(-38,128,61),(-40,85,99),(-50,41,103),(-78,22,70)],13,.65,.66)
  bang([(-8,126,56),(6,91,94),(17,51,116),(7,14,107)],10,.62)
 elif name=='riku':
  for i in range(11):
   u=i/5-1;side=1 if u>=0 else -1
   x=88*u;z=cos(u*1.12)
   bang([(x*.59-12,81,51*z),(x*.69,96,86*z),(x*1.05,132+8*sin(i*1.8),66*z),(x*1.33+16,145+29*sin(i*6.98)-30*u*u,49*z-16)],19+.57*sin(i),.67+(i%3)*.1,.42+.17*sin(i))
  for s in sides:
   for j in range(4):
    bang([(s*(31+j*10),103,54-j*14),(s*(68+j*7),113-j*17,69-j*19),(s*(94+7*j),118-j*18,46-j*16),(s*(112+6*j),125-j*17,13-j*24)],19-j,.5,ref=(.72*s,.22,.65))
  bang([(-35,128,51),(-44,103,85),(-42,72,101),(-56,48,93),(-78,34,65)],14,.8)
  bang([(18,143,52),(32,117,83),(45,84,94),(49,47,94),(42,22,93)],12,.85)
  # Woven headband with a small double-chevron.
  def band(u,t):
   a=TAU*u
   return (sin(a)*(108+sin(pi*t)*2),31+8*cos(a)+32*t,cos(a)*(110+sin(pi*t)*2)-3)
  hair.grid(48,7,band,lambda u,t,p:'f5d9af' if .09<t<.26 else '982339' if t in (0,1) else 'cc3540')
  for x in (-2,8):details.cord([(x-5,63,109),(x,58,110),(x-5,53,109)],1.7,'fff4df',5,3)
 elif name=='aoi':
  bang([(23,146,25),(7,119,75),(-20,73,103),(-56,37,92),(-85,11,41)],31,.87)
  bang([(22,143,27),(33,109,77),(55,69,87),(72,34,69),(70,-5,68)],26,.92,.51)
  bang([(26,130,59),(9,86,98),(2,46,111),(-23,11,98)],17,.93,.49)
  bang([(20,117,71),(29,86,99),(38,50,99),(56,19,82)],16,.74)
  bang([(-8,134,44),(-48,113,82),(-70,70,86),(-80,22,67),(-86,-26,48)],25,.7,.34)
  bang([(15,145,28),(-25,118,81),(-33,74,107),(-57,38,94)],14,.71)
  # Messy half-up bun tied with a gingham bow.
  hair.ball((63,108,-82),(51,48,51),base,18,12)
  for i in range(7):
   a=TAU*i/7
   lock([(59,87,-80),(62+46*sin(a),96,-82+43*cos(a)),(66+43*sin(a+.64),131,-87+41*cos(a+.64)),(67+14*sin(a+.95),153,-84+14*cos(a+.95)),(62,143,-81)],19,ref=(sin(a),.84,cos(a)),shine=.67,stroke=1)
  for s in sides:
   hair.ball((57+s*28,74,-112),(34,17,11),'29504c',14,7,(0,0,s*.45),.78)
   hair.cord([(58,79,-111),(55+s*31,49,-119),(50+s*47,14,-118)],[10,12,8],'456e5c',7,10,flat=.28)
  hair.ball((58,74,-124),(15,12,7),'f7c655')
 elif name=='kiryu':
  for i in range(5):
   bang([(36,62+8*i,76-i*4),(4-i*4,87+i*10,102-i*12),(-46-i*4,89+i*9,87-i*10),(-86-i*3,66+i*8,56-i*11),(-100,32+i*8,13-i*12)],16+i,.31,.21+i*.095,roll=-.2)
  for i in range(3):
   bang([(31,66+i*17,75),(60,85+i*12,75-i*10),(89,65+i*10,53-i*17),(101,18+i*14,6-i*19)],18,.47,.35)
  for s in sides:
   for i in range(5):
    lock([(s*(69+i*3),63+i*6,66-i*5),(s*91,31+i*8,48-i*10),(s*90,-15+i*6,26-i*14),(s*79,-43+i*5,18-i*17)],9+i*.82,ref=(s,.12,.2),color=blend('9ba2b1','52566a',i/5),shine=.4)
  bang([(41,98,61),(15,87,92),(-17,76,109),(-46,65,91),(-68,39,71)],11,.5,.43)
 elif name=='zhou':
  for i in range(8):
   u=(i-3.5)/3.5;x=79*u
   bang([(12,138,29),(x*.56+16,128+14*sin(i*2),68-14*u*u),(x+16,83,106-35*u*u),(x-4,38+18*sin(i*4.3),112-37*u*u),(x+13,17+11*cos(i*5.7),98-13*u*u)],
     [6,19,18,14,.4],.51+.3*cos(i*4),.24+.33*abs(u),roll=.46*sin(i))
  for s in sides:
   for j in range(4):
    lock([(s*49,99,41-j*21),(s*81,86-j*9,58-j*31),(s*101,56-j*14,46-j*21),(s*89,12-j*16,32-j*28),(s*(107+4*sin(j)),3-j*16,18-j*34)],17,ref=(s,.12,.29),shine=.45)
  bang([(-32,104,67),(-22,93,102),(-18,48,122),(-32,25,103),(-21,10,102)],14,.74)
 elif name=='arai':
  for j in range(5):
   bang([(48-j*4,124+j*3,42),(19-j*9,109+j*2,84),(3-j*12,72+j*5,106-j*2),(-33-j*12,27+j*6,98-j*5),(-54-j*13,2+j*8,79-j*12)],[8,22,22,15,.41],.81-.06*j,.4-.04*j)
  for j in range(3):
   bang([(45,121+j*3,54),(63+j*4,86+j*8,77-j*8),(73+j*8,36+j*8,67-j*14),(82+j*6,-9+j*12,34-j*11)],21,.74,.42)
  bang([(48,114,46),(40,87,88),(26,62,99),(3,12,98)],12,.74)
  bang([(-62,121,51),(-89,81,73),(-95,44,54),(-103,17,9)],16,.47,.16)
 elif name=='saki':
  for s in sides:
   bang([(4,136,26),(s*22,130,72),(s*45,87,99),(s*58,45,84),(s*83,2,56)],28,.91,.58)
   bang([(4,124,46),(s*18,83,99),(s*23,42,107),(s*46,12,95)],14,.84,.41)
   bang([(s*9,145,38),(s*57,104,79),(s*70,74,86),(s*91,32,60),(s*109,13,29)],21,.6,.32)
  bang([(9,139,21),(-3,104,96),(-17,79,111),(-3,34,107)],12,.72)
  for s in sides:
   # Two loose twists gather at the nape.
   for i in range(3):
    lock([(s*75,62,26),(s*103,4,-18-i*7),(s*76,-72,-61-i*11),(s*10,-106,-66-i*12),(-64,-129,-49-i*17)],27,ref=(s,0,-1),shine=.49)
  for i in range(7):
   s=1 if i%2 else -1;h=-100-i*24;r=25-i*1.8;x=-76-i*3.1;z=-70+i*8
   lock([(x-s*r,h,z),(x+s*11,h-16,z+7),(x+s*r,h-31,z),(x,h-60,z-7)],[16,18,17,6],.81,ref=(-1,0,.61),tone=.46,shine=.65,dest=tail)
  tail.ball((-95,-282,-16),(18,11,16),'ebb454')
  for i in (-1,0,1):lock([(-95,-279,-13),(-92+i*11,-311,4),(-91+i*18,-349,17)],16,ref=(-1,0,0),tone=.54,dest=tail)
 else: # Graduating senior. Long precise bob with a narrow side part.
  for j in range(5):
   bang([(-40,136,32),(-28+j*6,97+j*7,88),(-6+14*j,62+j*5,105-j*4),(32+j*10,24+j*6,92-j*5),(48+j*9,11-j*5,85-j*9)],
     [10,24,20,17,.59],.57+j*.063,.38,roll=-.15)
  for j in range(3):
   bang([(-4-j*6,136,56),(-43-j*6,92+j*6,89-j*7),(-58-j*9,51,90-j*15),(-74-j*7,6-j*11,72-j*13)],19,.57,.36)
  bang([(-37,114,63),(-24,72,99),(3,36,108),(5,10,98)],9,.75)
 # Face-framing curls, longer than the fringe, and flyaways.
 if name in ('new0','saki','aoi','chiharu'):
  for s in sides:
   end={'new0':-132,'saki':-152,'aoi':-103,'chiharu':-157}[name]
   lift= -17 if s<0 and name=='new0' else 0
   path=[(70*s,94,59),(86*s,44,60),(80*s,-11,56),(87*s,-64,42),(s*(69 if name!='saki' else 97),end+lift,52)]
   lock(path,[7,18,15,11,.44],.55,(s*.46,.04,1),.44,.8,1,roll=-s*.41)
   lock([(62*s,75,61),(73*s,34,76),(70*s,-4,66),(79*s,-54,59),(71*s,end*.76,61)],8,.53,(s*.37,.1,1),.51,.56,1)
   lock([(89*s,61,32),(102*s,13,26),(104*s,-37,19),(s*(88 if name!='aoi' else 101),end*.71,21),(s*(83 if name!='aoi' else 73),end*1.02,28)],23,.55,(s,.07,.28),.33,.65,1)
   details.cord([(64*s,82,69),(78*s,17,67),(73*s,-31,61),(s*86,-76,48),(s*76,end*.87,64)],[.14,1.23,1.39,1.15,.19],base,5,16)
   if name in ('aoi','saki','chiharu'):
    for j in range(6):
     a=(1.41+j*.312)*s
     y=end+dice.uniform(-17,6)
     q=[(sin(a)*82,98,cos(a)*86),(sin(a)*101,52,cos(a)*105-3),(sin(a)*105,-23,cos(a)*115-14),(sin(a)*108,y*.74,cos(a)*115-23),(sin(a)*98,y,cos(a)*97-23)]
     if name=='saki':q[-1]=(-33,-124,-88)
     lock(q,[11,22,25,23,3 if name!='chiharu' else 9],.54,(sin(a),.05,cos(a)),.28,.6,1)
 if name=='new0':
  # Ponytail, twisted elastic and a pair of fine loose ribbons.
  for j in range(9):
   a=TAU*j/9;r=cos(a);x=sin(a)
   path=[(34*x,79,-69),(30*x,86,-130),(53*x+7,53,-165-19*r),(58*x+18,-14,-187-31*r),(52*x+8,-113,-171-32*r),(49*x-24,-196,-148-23*r),(41*x-35,-263+13*r,-171-16*r),(21*x-17,-294+18*r,-184)]
   lock(path,[11,19,26,29,27,21,14,.3],[.72,.7,.76,.72,.61,.51,.49,.3],(x,.16,-r),.25+.29*dice.random(),.74,True,dest=tail,roll=.16*r,m=22)
  hair.ball((0,89,-105),(49,42,27),'245a61',16,11)
  for s in sides:
   hair.ball((49*s,109,-149),(43,20,14),'258a92',16,9,(0,.18*s,.49*s),.76)
   hair.cord([(27*s,90,-142),(45*s,59,-189),(65*s,-17,-217),(s*69,-78,-211),(s*54,-142,-186)],[7,10,11,12,8],'329e9b',8,17,ref=(s,0,-1),flat=.265)
  for x,y in [(-72,40),(-83,54)]:
   for i in range(5):
    a=i*TAU/5
    details.ball((x+sin(a)*5,y+cos(a)*5,94 if x==-72 else 85),(4.8,4.8,3.6),'ffaeaa',8,5)
   details.ball((x,y,97 if x==-72 else 88),(3.1,3.1,3.7),'ffe4a9',8,5)
 if name=='chiharu':
  for i in range(2):details.cord([(-69,41+i*9,79),(-79,47+i*9,72),(-89,54+i*9,62)],2.13,'edc784')
 if name=='aoi':
  for i in range(6):
   a=i*TAU/6
   details.ball((79+sin(a)*7,52+cos(a)*7,84),(5.9,6.1,4.6),'ef6040',10,5)
  details.ball((79,52,89),(5,5,5),'ffe476')
 if name in ('riku','new1','zhou','new0','aoi'):
  s=-1 if name in ('new1','aoi') else 1
  lock([(-18*s,137,-3),(-3*s,156,6),(23*s,170,11),(51*s,168,21),(70*s,152,23)],[3,4,3.4,1.9,.25],.6,ref=(0,.42,1),tone=.37,shine=.27)
 items=[hair,details]
 if tail.positions:items.append(tail)
 return items
