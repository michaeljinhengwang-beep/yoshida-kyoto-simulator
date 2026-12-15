import {V,sstep,round} from './heroMesh.js'
const {cos,sin,abs,max,min,PI}=Math
const sides=[-1,1]
export const skin=[0xffdfd4,0xffdbc9,0xf6c09c]
const navy=[0x272436,0x20263e,0x27304e],edge=[0x39364b,0x333c60,0x3d4b75],shade=[0x141321,0x121729,0x161a30]
const red=0x9f1c29,bright=0xcd3340,dark=0x53101c,gold=0xc1944b
const crease=(p,a,t,amp=1)=>{
  const wave=.8*sin(p.y*.043+sin(t*3))+.5*cos(p.y*.076+t*1.5)
  p.z+=amp*wave*cos(t)*2.2
  a.shade*=.967+.065*wave+.055*sin(t*5-p.y*.013)
}
function snap(m,x,y,z,r){
  const a=[0,0,1]
  m.cord([[x,y,z-4,r*1.12],[x,y,z+2,r],[x,y,z+4,r*.7]],gold,4,14,[1,0,0])
  const ring=[]
  for(let i=0;i<=14;i++){
    const f=i/14,u=f*PI*2.66,d=r*(1-f*.7)*.7
    ring.push([x+d*cos(u),y+d*sin(u),z+4.2])
  }
  m.thread(ring,r*.081,0x644423,15,a)
}
function hands(m,source,hero,side=0){
  const g=source.geometry,attr=g.attributes
  const first=1017,last=1950,at=m.points.length/3,pos=new V()
  // These two closed hand islands in Male_Adult_10.mid match every finger
  // of the skeleton, including the distal joints used for the hand signs.
  const map=source.skeleton.bones.map(o=>m.joints[o.name.slice(6)])
  for(let i=first;i<last;i++){
    source.getVertexPosition(i,pos).applyMatrix4(source.matrixWorld)
    const s=Math.sign(pos.x)
    const p=new V(pos.x*1000,pos.y*1000,pos.z*1000)
    p.x=s*588+(p.x-s*588)*.973
    m.vertex(p,skin[hero],.78+.14*sstep(p.z,52,160))
    for(let k=0;k<4;k++){
      m.skin[m.skin.length-4+k]=map[attr.skinIndex.getComponent(i,k)]??0
      m.weights[m.weights.length-4+k]=attr.skinWeight.getComponent(i,k)
    }
  }
  for(let j=0;j<g.index.count;j+=3){
    const k=g.index.getX(j)
    if(k<first||k>=last||side&&side*m.points[3*(k-first+at)]<0)continue
    for(let o=0;o<3;o++)m.indices.push(g.index.getX(j+o)-first+at)
  }
}
function shoe(m,s,hero){
 const high=hero===2,k=s>0?'L_':'R_',shoe=high?0x9c2330:hero===1?0x55342d:0x201f28
 const tread=high?0x3a1c27:0x17151b
 const foot=m.joints[k+'Foot'],toe=m.joints[k+'Toe0']
 const yaw=.25*s
 const project=(x,y,z)=>new V(133*s+x*cos(yaw)+z*sin(yaw),y,49+z*cos(yaw)-x*sin(yaw))
 m.binding=p=>[foot,toe,sstep(p.z,77,167)*.95]
 const slices=[[-125,1,61,6],[-119,27,98,3],[-104,42,143,1],[-84,47,high?176:151,0],[-56,48,high?179:162,0],[-29,47,149,1],[-4,46,108,2],[25,49,83,2],[50,52,68,1],[85,52,60,0],[114,45,48,4],[143,28,39,9],[151,15,32,11],[156,1,28,14]]
 function layer(col,extra,lo,hi,power){
  m.rows(slices.length,16,(i,t)=>{
    const [z,r,h,rise]=slices[i]
    const high=hi??h-rise
    const y=rise+(lo+high)*.5+round(sin(t),power)*(high-lo)*.5
    m.vertex(project((r+extra)*round(cos(t),power),y,z),col,.83+.16*cos(t*2)+.04*i)
  },false,false,true)
 }
 layer(tread,2,0,15,.4)
 layer(high?0x6c1726:0x2d2731,2.5,11,22,.42)
 layer(shoe,0,17,null,.69)
 const local=(arr)=>arr.map(([x,y,z])=>project(x,y,z).toArray())
 if(high){
   for(const d of sides){
    m.thread(local([[d*45,58,-68],[d*48,64,-34],[d*46,45,25],[d*49,37,68]]),4,bright,8)
    m.thread(local([[d*41,33,-80],[d*46,38,-33],[d*47,34,21]]),2,dark,6)
   }
   m.thread(local([[-25,74,-112],[0,77,-124],[25,74,-112]]),8,dark,8)
 }
 for(let j=0;j<(high?6:4);j++){
   const z=-3+j*10.3,y=[108,99,90,82,75,70][j]
   m.thread(local([[-24,y-5,z],[0,y+2,z+1],[24,y-5,z+5]]),high?3.4:2.6,high?0x471822:0x211c22,4,[0,1,0])
 }
}
function trousers(m,h){
 const wide=h===2,n=m.joints,col=h===0?0x242330:h===1?0x222337:0x252843
 m.lock('Pelvis')
 m.loft([[785,110,40,-12],[817,145,84,-9],[848,171,98,-11],[898,169,112,-8],[1002,155,105,-5]],col,28,
   (p,a,t)=>{p.y+=36*abs(sin(t));a.shade=.69;crease(p,a,t)},true)
 for(const s of sides){
   const k=s>0?'L_':'R_'
   shoe(m,s,h)
   const [thigh,leg,foot]=['Thigh','Calf','Foot'].map(b=>n[k+b])
   m.binding=({y})=>{
     if(y>765)return [thigh,n.Pelvis,sstep(y,765,962)*.79]
     if(y>340)return [leg,thigh,sstep(y,397,593)]
     return [leg,foot,1-sstep(y,80,211)]
   }
   if(wide)m.loft([[112,38,40,-15,117*s],[197,46,45,-12,117*s],[266,44,46,0,117*s]],0x12141e,16)
   const bottom=wide?168:106
   const rows=[
     [bottom,wide?53:68,65,-16,117],[bottom+11,wide?52:70,66,-14,117],[bottom+22,56,59,-12,117],
     [bottom+31,72,68,-14,117],[bottom+47,77,72,-13,117],[bottom+66,67,65,-15,117],
     [bottom+84,72,70,-12,117],[337,74,73,-13,114],[386,76,77,-6,113],
     [421,70,69,5,112],[452,72,75,7,111],[462,71,70,12,110],[478,80,84,12,109],
     [507,74,78,18,109],[523,78,77,17,108],[541,76,74,16,108],[572,81,83,12,106],
     [642,85,94,6,102],[753,96,109,-1,94],[795,99,114,-3,90],[840,99,116,-7,88],[921,94,101,-8,87]]
   const profile=rows.map(([y,w,d,z,x])=>{
     const mul=(wide&&y>190?1.142:h===0?.924:.985)*(1-.14*sstep(y,702,856))
     return [y,w*mul,d*mul,z,x*s,.91]
   })
   m.loft(profile,col,24,(p,a,t,i)=>{
     const inside=max(0,-s*sin(t))
     const f=sstep(p.y,680,840)
     p.x+=s*inside*f*min(13,max(0,abs(p.x)*.6))
     const folds=cos(t*2.1+s)+sin(t*3+i*.28)
     p.y+=(i<7?7:4)*folds
     p.z+=cos(t)*sin(t*3+p.y*.033)*4
     a.shade=(1-inside*f*.31)*(.79+.14*cos(t)+.16*cos(t*4+.21)+.15*folds)
     if(i===2||i===11||i===14)a.shade*=.73
     crease(p,a,t)
   },true)
   m.thread(profile.filter((r,i)=>i%2===0).map(([y,w,d,z,x])=>[x+s*w,y,z-6]),1.6,shade[h],21)
 }
}

function arms(m,h){
 const n=m.joints,wide=h===2
 for(const s of sides){
  const prefix=s>0?'L_':'R_'
  const arm=n[prefix+'UpperArm'],clav=n[prefix+'Clavicle'],elbow=n[prefix+'Forearm'],wrist=n[prefix+'Hand']
  m.binding=p=>[elbow,wrist,sstep(abs(p.x),552,607)]
  m.cord([[552*s,1084,58,20,27],[570*s,1066,73,21,27],[589*s,1044,81,20,26],[599*s,1029,89,14,21]],skin[h],6,12,[0,0,1],(p,a)=>{a.shade=.75})
  m.binding=p=>{
    const d=(abs(p.x)+1638-p.y)*.5
    if(d<285)return [clav,arm,.12+sstep(d,139,286)*.88]
    if(d>519)return [elbow,wrist,sstep(d,568,640)*.55]
    return [arm,elbow,sstep(d,342,470)]
  }
  const r=wide?1.005:h===0?.887:.932
  const sleeve=[
   [146,1425,-23,59,56],[170,1423,-24,79,69],[204,1419,-23,83,73],[236,1396,-25,83,75],
   [272,1367,-24,76,71],[330,1311,-25,69,68],[365,1278,-25,67,64],
   [386,1258,-25,71,68],[397,1247,-23,66,62],[413,1230,-19,70,65],[428,1210,-9,65,60],
   [444,1194,-4,69,60],[468,1175,11,64,65],[504,1134,33,65,58],[537,1103,48,58,53],
   [555,1081,61,51,48],[574,1060,72,48,46],[592,1043,83,47,44]
  ].map(([x,y,z,a,b],i)=>[s*x,y,z,a*r,b*r])
  m.cord(sleeve,navy[h],34,20,[0,0,1],(p,a,t,f,i)=>{
    const wave=sin(2*t+f*4+sin(i*.8))*3
    const kf=sstep(f,.27,.55)*(1-sstep(f,.75,.91))
    const pinch=sin(i*1.66+sin(2*t)*1.54)
    p.y+=wave
    p.z+=pinch*5*kf*cos(t)
    p.x+=wave*s
    a.shade*=1+pinch*.3*kf
    a.shade*=(.89+.14*cos(t*2+i*.13)+.097*sin(t*4+i*.33))*(1-.24*abs(sin(i*.78))*(f>.4?1:.3))
    if(i===30)a.tint=edge[h]
    if(i>30)a.tint=wide?red:shade[h]
  },.93)

 }
}
function torso(m,h){
 const n=m.joints,wide=h===2
 const profile=[
  [h===1?798:814,198,149,-6],[832,197,149,-7],[846,195,147,-7],[876,191,143,-9],
  [913,189,136,-6],[948,178,130,-6],[981,177,128,-5],[1002,176,129,-7],
  [1023,169,119,-8],[1044,163,117,-8],[1071,155,111,-8],[1094,153,112,-5],
  [1122,151,109,-7],[1159,155,114,-6],[1207,167,128,-8],[1286,188,146,-12],
  [1351,201,154,-13],[1391,215,153,-13],[1429,221,141,-15],[1458,212,128,-17],
  [1477,187,101,-16],[1490,151,89,-12],[1510,95,76,-10],[1519,48,53,-9]
 ].map(([y,x,d,z],i)=>[y,(wide?1.064:1)*x,d*(wide?1.08:1),z,0,.84])
 m.binding=({x,y})=>{
  if(y<1059)return[n.Pelvis,n.Spine,sstep(y,900,1046)]
  if(y<1175)return[n.Spine,n.Spine1,sstep(y,1030,1170)]
  if(y>1341&&abs(x)>109)return[n.Spine2,n[x>0?'L_Clavicle':'R_Clavicle'],.51*sstep(abs(x),102,209)*sstep(y,1340,1440)]
  return[n.Spine1,n.Spine2,sstep(y,1170,1326)]
 }
 function drape(p,a,t,i){
   const tall=p.y>1160
   const fold=(tall?4:9)*sin(t*4.33+i*.166)+sin(t*1.23-i*.11)*4
   p.y+=fold
   if(i<3)p.y+=4*cos(t*2+.55)-sin(t)*6
   p.z+=cos(t)*(fold*.57+sin(i*.81+t*5)*3)
   a.shade=(.93+.12*cos(3*t-.55)+.072*cos(t*7+i*.316))*(i===8||i===4?.78:1)
   if(i===1)a.tint=shade[h]
   if(i===2)a.tint=edge[h]
   if(i===17||i===18)a.shade*=.89
   if(i>=17)a.shade*=1-.51*sstep(i,17,23)
   // Bias-cut creases across the waist, lower ribs and shoulder blades.
   // The darker side and bright lip share the actual displaced geometry.
   const x=p.x,y=p.y,k=cos(t),back=k<0
   const line=(delta,width,amp,strength)=>{
      const u=delta/width
      const top=Math.exp(-u*u)
      const base=Math.exp(-((u+.86)**2))
      const d=amp*(top-base*.7)
      p.z+=k*d
      p.x+=sin(t)*d*.6
      a.shade*=1+strength*(top*.54-base*.69)
   }
   if(y<1160){
     const f=1-sstep(Math.abs(x),119,199)
     line(y-953+x*.27+14*sin(x*.009),15,4.7*f,.45*f)
     line(y-979+x*.24+5*sin(x*.014),10,2.7*f,.22*f)
     line(y-1054-x*.28,16,4.5*f,.39*f)
     line(y-1084-x*.21,12,3.4*f,.26*f)
   }
   if(y>1158&&Math.abs(x)>35){
     const f=sstep(Math.abs(x),35,130)
     line(y-1186-.83*Math.abs(x),19,5*f,.45*f)
     line(y-1241-.74*Math.abs(x),12,4*f,.32*f)
     line(y-1360-.43*Math.abs(x),15,4*f,.41*f)
   }
   if(back){
     const b=Math.exp(-((x/6)**2))
     p.z+=1.54*b
     a.shade*=1-.21*b
   }
 }
 const dense=[],indices=[]
 for(let i=0;i<profile.length-1;i++){
   const n=Math.max(1,Math.ceil((profile[i+1][0]-profile[i][0])/10))
   for(let j=0;j<n;j++){
     dense.push(profile[i].map((a,k)=>a+(profile[i+1][k]-a)*j/n))
     indices.push(i+j/n)
   }
 }
 dense.push(profile.at(-1));indices.push(profile.length-1)
 m.loft(dense,navy[h],48,(p,a,t,i)=>drape(p,a,t,indices[i]),true)
 // Placket follows the curve of the coat. Pocket welt and edge stitching.
 const line=profile.map(([y,w,d,z],i)=>{
   const x=h===0?0:h===1?28+sstep(y,1270,1500)*38:44
   const t=Math.asin((x/w)**1.19||0)
   const p=new V(x,y,d*round(cos(t),.84)+z+1.1)
   drape(p,{},t,i)
   return p.toArray()
 }).slice(0,-1)
 m.thread(line,h===0?1.8:2.6,shade[h],34)
 m.thread(line.map(([x,y,z])=>[x+3,y,z]),1.16,edge[h],33)
 for(const s of sides){
   m.cord([[s*145,1002,wide?93:75,3],[s*156,956,wide?81:61,5.7],[s*170,900,wide?67:58,2]],shade[h],7,6)
 }
 if(h===2)snap(m,42,1382,151,10)
 m.lock('Spine2')
 // The collar stays open above the clavicles, with a dark lining.
 if(h!==2){
   const tall=h===0,top=tall?1581:1572
   const data=[[1430,91,87,-4],[1461,101,97,-2],[1483,103,105,0],[1502,101,108,0],[1523,102,109,-2],[top-24,108,116,-3],[top-8,114,121,-4],[top,114,123,-4],[top+2,110,119,-4],[top-4,106,115,-5],[top-39,93,101,-6],[1487,75,79,-7]]
   m.loft(data,navy[h],38,(p,a,t,i)=>{
     p.y+=(1-cos(t))*11+sin(3*t-.3)*4
     p.z+=sin(i*.7+2*t)*3
     if(i===7||i===8)a.tint=edge[h]
     if(i===2||i>8)a.tint=shade[h]
     a.shade=.8+.23*cos(t*3-i*.167)
   })
   if(tall){
     // Seamed lips and raised bias folds travel with the front of the coat.
     for(let j=0;j<4;j++){
       let path=[]
       for(let i=-10;i<=9;i++){
        let t=i*.129,lip=1579-j*17.31
        let depth=[123,117,113,109][j],w=[114,109,105,102][j]
        path.push([w*sin(t),lip+10.7*(1-cos(t))+3.8*sin(t*3.-.3)-j*(2.4*sin(t+.4)+1.6),depth*cos(t)-3.4+sin((7-j)*.7+2*t)*3.])
       }
       m.thread(path,j===0?2.8:1.94,j===0?0x54506a:shade[h],28)
       if(j>0)m.thread(path.map(([x,y,z])=>[x,y-3.3,z+.31]),1.54,edge[h],28)
     }
   }else{
     m.thread([[68,1469,79],[70,1514,85],[70,1541,94],[63,1574,98]],3,shade[h])
     snap(m,40,1534,103,10.4)
   }
 }else{
   // The folded red hood, deep hollow behind the head and a high scarf.
   m.loft([[1266,3,2,-165],[1272,55,25,-166],[1306,103,41,-171],[1367,151,57,-172],[1446,183,65,-159],[1495,172,70,-139],[1552,142,58,-121],[1572,124,51,-114],[1579,116,45,-114],[1565,109,35,-114],[1482,127,34,-132],[1371,72,24,-159]],red,36,(p,a,t,i)=>{
     p.y+=sin(3*t+.4)*14+cos(t)*12
     p.z+=sin(t*4+cos(t*2))*8
     a.shade=.84+.2*cos(t*6-.65)+.114*sin(i*2+t*2)
     if(i>8)a.tint=dark
     if(i===7||i===8)a.tint=bright
   })
   m.loft([[1411,103,100,-3],[1422,121,142,0],[1431,147,152,0],[1444,153,157,0],[1463,155,145,2],[1478,169,147,0],[1499,175,155,-4],[1518,169,151,-3],[1535,152,127,-7],[1548,156,130,-8],[1563,152,133,-7],[1574,146,134,-7],[1578,139,127,-6],[1570,134,121,-5],[1519,105,99,-12]],red,44,(p,a,t,i)=>{
     p.y+=24*(1-cos(t))+sin(3*t+.2)*9-sin(t)*8
     p.z+=(i<9?sin(t*4+i*.41)*5:0)
     if(i===4||i===8||i>=13)a.tint=dark
     if(i===6||i===11)a.tint=bright
     a.shade=.86+.13*cos(t*4-i*.21)+.05*cos(t*8)
   })
   snap(m,55,1512,140,9.4)
   m.thread([[28,1432,155],[24,1467,149],[16,1504,152],[14,1554,126]],2.4,dark)
 }
 m.binding=({y})=>[n.Neck,n.Head,sstep(y,1538,1602)]
 m.loft([[1440,82,75,-11],[1510,60,57,1],[1542,50,53,8],[1566,49,54,12],[1614,59,63,8],[1647,55,59,8]],skin[h],26,(p,a,t)=>{a.shade=.55+.155*cos(t)})
}
export function uniform(m,hero,body){
 trousers(m,hero)
 torso(m,hero)
 arms(m,hero)
 if(hero===2)hands(m,body,hero)
 m.finish('Uniform',{roughness:.88,shine:.13})
 if(hero<2){
  hands(m,body,hero,hero===0?-1:0)
  m.finish('Hands',{roughness:.79,shine:.109,outline:.86})
  if(hero===0){hands(m,body,hero,1);m.finish('OtherHand',{roughness:.79,shine:.109,outline:.86})}
 }
}

