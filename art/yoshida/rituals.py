"""Still lifes linked to player decisions. One prop is one batched game mesh."""
from atelier import *
import random
def memories(Prop):
 m=Prop('AwaySix')
 ink='133954';gold='ffc057';red='cc4527';wood='976144';linen='fff2d7';silk='b2bab9'
 # Complete training top on a curved hanger. Borders and the number are
 # knitted into the same undulating surface, so folds continue through them.
 for f in sides:
  x=f*434
  m.box((x,43,0),(57,45,496),ink,7)
  for z in (-177,177):m.ball((x,29,z),(31,28,34),'292238',8,5)
  m.post(x,66,0,21,1667,silk)
  m.post(x,779,0,25,77,ink)
  m.ball((x,1743,0),(24,29,24),ink,10,6)
 m.rod((-433,1733,0),(433,1733,0),21,silk,12)
 m.cord([(-20,1709,6),(-37,1737,0),(0,1769,0),(38,1744,0),(0,1693,0),(0,1657,0)],7,wood,7,17)
 m.cord([(-184,1583,0),(-101,1646,0),(0,1652,0),(100,1649,0),(185,1585,0)],14,wood,9,16)
 def jersey(p,t,d=1,h=0):
  x=p*(250-t*32-72*smooth(.58,.89,t)+27*smooth(.93,1,t))
  a=abs(p)
  neck=94*(1-smooth(.12,.55,a))
  y=919+731*t-p*5+2*sin(p*13)-pow(t,7)*neck
  z=(24+13*(1-t)+7*sin(p*11+t*2)+4*cos(p*23-t*5)+h)*d
  return (x,y,z)
 for d in sides:
  m.grid(56,21,lambda u,t:jersey(u*2-1,t,d),red,False,d==-1)
  for height in [.028,.061,.968]:
   m.grid(56,2,lambda u,v:jersey(2*u-1,height+.022*v,d,2),gold if height==.028 else linen,False)
  for f in sides:
   m.grid(5,23,lambda u,t:jersey(f*(.885+.115*u),t,d,2.5),ink,False)
   m.grid(1,20,lambda u,t:jersey(f,.626*t,u*2-1),ink,False)
 def mark(x1,x2,y1,y2,color=linen):
  m.grid(6,6,lambda u,t:jersey(mix(x1,x2,u),mix(y1,y2,t),1,3.54),color,False)
 # No. 06, matching the player's court assignment.
 for x in (-.48,.079):
  mark(x,x+.088,.33,.597)
  mark(x,x+.381,.309,.354);mark(x,x+.381,.584,.629)
 mark(-.178,-.092,.337,.606)
 mark(.385,.465,.34,.456);mark(.114,.464,.436,.481)
 m=Prop('MatchBall')
 m.ball((0,0,0),(119,119,119),'df682d',36,27)
 for j in range(4):
  def pt(t):
   a=t*TAU
   if j<2:return (119.4*cos(a),119.4*sin(a),0) if j==0 else (0,119.4*sin(a),119.4*cos(a))
   x=sin(a)*(.84-.18*sin(a)**2)
   y=(1-x*x)**.5*sin(a*.0+1.42)*cos(a)
   z=(1-x*x-y*y)**.5
   return (x*119.4,y*119.4,z*119.4*(j*2-5))
  m.cord([pt(i/28) for i in range(29)],2.6,'43232a',5,56,ref=(.51,.76,.87))
 m=Prop('Noodles')
 m.spin([(0,126,76,0),(4,133,81,0),(36,155,93,0),(39,156,94,0),(41,156,94,0),(41,148,87,0)],'f7ebdf',23,2,.51)
 m.ball((0,36,0),(139,28,83),'87411c',18,8)
 rng=random.Random(323)
 for i in range(23):
  def noodle(t):
   a=i*3.184+t*6.27
   return (102*sin(a)+16*sin(a*5+i),55+5*sin(3*a+i)+3*sin(2*a-i),57*cos(a)*cos(.741*i)+14*cos(a*5))
  m.cord([noodle(t/28) for t in range(29)],2.83,rng.choice(['de9137','d58940','efc364','b76121']),4,27)
 for j in range(22):
  x=rng.uniform(-94,94);z=rng.uniform(-43,43)
  m.box((x,63,z),(rng.uniform(13,30),6,rng.uniform(6,10)),rng.choice(['3c802e','779944','ce3127','669459','e6834c']),0,(rng.random(),rng.random()*pi,0))
 for z in [60,77]:m.rod((-129,74,z),(119,64,z-38),4,'e2c092')
 m=Prop('Bucket')
 m.spin([(5,116,116,0),(18,118,118,0),(223,144,144,0),(225,149,149,0),(239,149,149,0),(239,138,138,0),(218,137,137,0)],'4dadaf',23)
 m.post(0,191,0,135,16,'becfd1',24)
 m.cord([(143*cos(i*pi/18),204+149*sin(i*pi/18),0) for i in range(19)],5.9,silk,6,23)
 m.box((57,219,86),(113,57,79),gold,14,(.28,-.26,0))
 for j in range(29):
  k=rng.uniform(0,116)
  r=rng.uniform(11,31)
  m.ball((k*sin(j*3.77),212+r*.61,k*cos(j*3.77)),(r,r,r),rng.choice(['c9dbe6','ffffef','dbebf1']),8,5)
