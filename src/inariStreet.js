// Honmachi-dori and the bend of the Shinko-michi (裏参道).
// Road survey and shop anchors © OpenStreetMap contributors, ODbL.
// Interpreted architecture, merchandise and prices. See CREDITS.txt.
import * as T from 'three'
const {PI,sin,cos,atan2,abs,floor,hypot,max,min}=Math
const east=PI/2,west=-PI/2,cedar=0x563a29,indigo=0x283647,ink=0x22241f,scarlet=0xae2d1e,cream=0xf1e6cf
const glass=new T.MeshPhongMaterial({color:0x92bbcc,transparent:true,opacity:.175,depthWrite:false,shininess:90,specular:0xfdf7db,side:T.DoubleSide})
const luminous=new T.MeshBasicMaterial({color:0xfff3d2})
const bottle=new T.LatheGeometry([[.001,0],[.05,0],[.051,.185],[.032,.208],[.019,.214],[.019,.236],[.001,.236]].map(a=>new T.Vector2(...a)),7)
const sachet=new T.CylinderGeometry(.077,.078,.062,3,1)
sachet.rotateX(-PI/2)

export function surface(x,z){
 const t=max(0,min(1,(-z-4)/82))
 return 30.686+.71*t*t*(3-2*t)
}
export function shopFloor(x,z){
 if(z>-.81||z<-9.26||x<70.44||x>82.3)return null
 return 30.80
}
export function network(add){
 add('honmachi',[[86.54,38],[86.47,16.29],[86.26,-5.23],[86.4,-97.59],[86.41,-101.19],[86.33,-117.61]],6.1,'asphalt')
 add('shinko',[[86.41,-101.19],[92.16,-102.55],[118.75,-99.57],[158.99,-90.37],[181.02,-88.4],[185.11,-84.33],[190.95,-81.25],[205.49,-65.13],[223.38,-40.83],[223.08,-36.2]],5.28,'market')
}
function outline(c,l,w,d,color='#a88266'){
 c.outline([[-w/2,0],[w/2,0],[w/2,-d],[-w/2,-d]].map(([u,v])=>{const [x,,z]=l.pt(u,0,v);return [x,z]}),color)
}
function vendor(c,l,id,name,desc,items,u,saleV,workerV,variant,radius=2.6){
 const [X,Y,Z]=l.pt(u,0,workerV),[x,y,z]=l.pt(u,0,saleV)
 c.npc(X,Y,Z,atan2(x-X,Z-z),variant)
 l.block(u,workerV,.488,.438)
 c.vendor?.(id,name,x,y+1.5,z,desc,items,radius)
}
function lamp(l,x,y,z,w=.17){
 l.cylinder(x,y,z,w*.186,w*.186,w*1.72,bronze,8)
 l.ball(x,y,z,w,w*1.23,w,scarlet,10)
 for(let i=-4;i<=4;i++){
  const h=i*.215,r=w*Math.sqrt(1-(h/1.23)**2)
  l.cylinder(x,y+w*h,z,r*1.041,r*1.045,.015,0xd6512d,10)
 }
 for(const k of [-1,1])l.cylinder(x,y+w*1.15*k,z,.6*w,.6*w,w*.23,ink,8)
 l.label('稲\n荷',x,y,z+w*1.042,w*.947,w*1.71,'#fff7de','transparent')
}
const bronze=0x35302a
function noren(l,u,v,h,w,n,text,hue=indigo){
 l.box(u,h+.08,v,w+.25,.056,.059,'darkwood')
 for(let i=0;i<n;i++){
  const x=u+w*((i+.5)/n-.5),dy=.013*sin(x*6)
  l.box(x,h-.312+dy,v,w/n-.024,.667,.039,hue,0,0,.024*sin(x*7))
  for(const j of [-1,1])l.box(x+j*w/n*.365,h+.043,v,w/n*.15,.161,.047,hue)
  if(text[i])l.label(text[i],x,h-.324+dy,v+.032,w*.81/n,.46,cream,'transparent')
 }
}
function umbrella(l,x,z){
 l.cylinder(x,.088,z,.272,.289,.161,'concrete',10)
 l.cylinder(x,1.359,z,.032,.045,2.652,'wood',10)
 l.cylinder(x,2.45,z,.081,1.603,.644,0xa7261b,28)
 l.cylinder(x,2.101,z,1.602,1.608,.061,scarlet,28)
 l.cylinder(x,2.788,z,.065,.1,.15,bronze,8)
 for(let i=0;i<28;i++){
  const X=1.591*cos(PI*i/14),Z=1.591*sin(PI*i/14)
  l.rod([x,2.733,z],[x+X,2.103,z+Z],.013,cedar,4)
  if(i%2===0)l.rod([x,1.863,z],[x+.49*X,2.383,z+.49*Z],.009,0xd5b082,4)
 }
 l.block(x,z,.42,.42)
}
function crate(l,x,y,z,w,h,d,color){
 l.box(x,y+h*.5,z,w,h,d,color)
 for(const i of [-1,1])l.box(x,y+h*.5+i*h*.45,z,w+.022,.029,d+.024,color)
 for(let i=-3;i<=3;i++)l.box(x+i*w*.133,y+.5*h,z+d*.503,.015,.92*h,.03,color)
 for(let i=-2;i<=2;i++)l.box(x+i*w*.166,y+.681*h,z+d*.51,.062,.041,.017,0x392922)
}
function awning(l,h,w,d,mat,title,fg=cream){
 const a=.34
 l.box(0,h,d/2,w,.087,d*1.067,mat,0,0,a)
 l.box(0,h-d*.172-.116,d,w,.251,.051,mat)
 if(title)l.label(title,0,h-d*.172-.117,d+.032,w*.92,.207,fg,'transparent')
 for(const i of [-1,1]){
  l.rod([i*(w*.5-.143),h-.71,0],[i*(w*.5-.143),h-.17*d,d],.028,bronze,7)
  l.rod([i*(w*.5-.143),h+.17*d,0],[i*(w*.5-.143),h-.17*d,d],.027,bronze,7)
 }
}
function road(c,env,local){
 const r=env.roads.honmachi
 const base=(z)=>surface(86,z)
 // Soft northward increase in grade, also used for the playable pavement.
 for(let s=0;s<r.L;s+=3.24){
  const p=r.at(s),q=r.at(min(r.L,s+3.24)),a=atan2(q.y-p.y,p.z-q.z)
  const dz=hypot(q.x-p.x,q.z-p.z,q.y-p.y),l=local(c,(p.x+q.x)*.5,(p.y+q.y)*.5,(p.z+q.z)*.5,-atan2(q.x-p.x,p.z-q.z))
  l.box(0,-.109,0,6.2,.224,dz+.019,'asphalt',0,0,a)
  for(const i of [-1,1]){
   l.box(i*2.669,.011,0,.101,.019,dz+.008,cream,0,0,a)
   l.box(i*3.892,-.063,0,1.673,.194,dz+.014,'concrete',0,0,a)
   l.box(i*3.155,.048,0,.21,.04,dz+.004,'sand',0,0,a)
   if(abs(p.z+6)>9&&abs(p.z+101)>8)l.box(i*2.943,.018,0,.191,.021,dz-.012,'iron',0,0,a)
  }
  if(abs(p.z+6)>7&&abs(p.z+101)>9)l.box(0,.011,.33,.107,.019,dz*.48,0xd68934,0,0,a)
 }
 for(const z of [-103.2,-84.85,-5.38,16.21]){
  for(let j=-4;j<=4;j++){
   const x=86.38+.662*j
   c.box(x,base(z)+.027,z,.374,.018,3.01,cream)
  }
 }
 for(const z of [-98.76,-8.46,13.11])c.box(86.45,base(z)+.029,z,5.01,.018,.206,cream)
 for(const [x,z,r] of [[82.5,33.5,0],[82.19,-84,0],[90.36,-75.52,0],[90.42,-22.34,0],[81.89,11.06,0],[90.37,10.6,0],[90.45,33.1,0],[81.82,-37.5,0],[90.62,-96.86,0]]){
  const y=base(z)
  c.cyl(x,y+3.571,z,.088,.137,7.412,'concrete',10)
  c.cyl(x,y+.956,z,.149,.146,.81,0xefbe44,10)
  for(let j=0;j<3;j++)c.cyl(x,y+.644+j*.261,z,.154,.151,.123,ink,10)
  c.box(x,y+6.22,z,.17,.079,1.54,'iron',r)
  c.block(x,z,.325,.325)
 }
 // One service line each side, sagging gently between the utility poles.
 for(const [x,list] of [[82,[-84,-37.5,11.06,33.51]],[90.45,[-96.86,-75.52,-22.34,10.6,33.1]]]){
   for(let k=1;k<list.length;k++)for(let n=0;n<3;n++){
    const p=t=>{const z=list[k-1]+(list[k]-list[k-1])*t;return [x+.252*n,base(z)+6.35+n*.22-.64*sin(t*PI),z]}
    for(let j=0;j<6;j++)c.beam(p(j/6),p((j+1)/6),.017,0x333432,4)
   }
 }
 for(const z of [-12.44,-92.2,22.4]){
  const l=local(c,89.5,base(z),z,west)
  l.cylinder(0,1.763,0,.036,.042,3.504,0x585763,8)
  l.box(0,3.23,.045,.536,.627,.034,0x215d90)
  l.label('Ｐ',0,3.253,.069,.462,.583,cream,'#215d90','sans');l.block(0,0,.144,.144)
 }
}


function drink(c,l,r,x,y,z,kind=0){
 const hue=[0xd1dbc2,0xafbd70,0xa8ccdb,0xd39438,0x503628,0xe46937,0xbbdedc][kind%7]
 const lab=[0x6c8c37,0x2f5536,0x3d8598,0x963420,0xa78056,0xf3e4ba,0x8eafbd][kind%7]
 c.mesh(bottle,hue,...l.pt(x,y,z),r)
 l.cylinder(x,y+.114,z,.052,.052,.102,lab,7)
 const title=['天然水','お茶','水','紅茶','珈琲','果汁','炭酸'][kind%7]
 c.label(title,...l.pt(x,y+.116,z+.056),.071,.057,r,kind%7===5?0x57251b:cream,lab,'sans')
 l.cylinder(x,y+.237,z,.022,.022,.025,kind%2?cream:0x3477a4,7)
}
function vending(c,l,r,x,z){
 l.box(x,.933,z,1.02,1.857,.712,0xe7e6db)
 l.box(x,1.28,z+.367,.897,.918,.035,0x9cb8bb)
 for(let i=0;i<3;i++){
  l.box(x,.865+i*.269,z+.415,.894,.033,.11,luminous)
  for(let j=0;j<7;j++){
   const u=x+(j-3)*.119
   drink(c,l,r,u,.884+i*.269,z+.407,(i+j)%7)
   l.cylinder(u,.847+i*.269,z+.47,.026,.027,.02,0x4084b9,6)
  }
 }
 l.box(x-.101,.361,z+.371,.693,.199,.053,ink)
 l.box(x+.311,.632,z+.392,.196,.228,.054,bronze)
 l.label('つめたい',x-.126,.643,z+.382,.603,.192,cream,0x1d5577,'sans')
 l.block(x,z,1.04,.738)
}
function counter(l,u,v,w,h,body){
 l.box(u,h*.5,v,w,h,.671,body)
 l.box(u,h+.029,v,w+.075,.072,.758,0xe2d3bb)
 l.box(u,.112,v,w+.03,.206,.694,0x4d423b)
 l.block(u,v,w+.035,.723)
}
function till(l,x,h,z){
 l.box(x,h+.043,z,.326,.072,.284,0xd8d5ce)
 l.box(x,h+.156,z,.044,.214,.059,ink)
 l.box(x,h+.24,z,.32,.217,.057,ink,0,0,-.21)
 l.box(x,h+.234,z+.025,.287,.173,.031,0x5c7980,0,0,-.21)
 l.label('¥  0',x,h+.24,z+.065,.217,.08,'#9fd872','#172b24','sans')
}
function gacha(l,x,z,i){
 const color=[0xcf3946,0x1b91b2,0x327153,0xca7413,0x79449c][i%5]
 l.box(x,.816,z,.46,1.56,.506,0xdfdfd9)
 l.box(x,.09,z,.45,.14,.5,0x565651)
 for(let k=0;k<2;k++){
   const y=.512+k*.735
   l.box(x,y-.038,z+.265,.421,.68,.029,0xedece6)
   l.box(x,y+.076,z+.294,.38,.387,.046,color)
   l.label(['京　都','おみくじ','招き猫','狐　面','稲荷山'][(i+k)%5],x,y+.182,z+.331,.358,.096,cream,color,'sans')
   for(let j=-1;j<=1;j++){
    l.ball(x+j*.11,y+.041+(j===0?.028:0),z+.34,.051,.053,.045,cream,7)
    l.ball(x+j*.11,y+.018+(j===0?.028:0),z+.349,.051,.035,.053,j===0?0xf6d04f:0xed9c78,7)
   }
   l.box(x,y+.071,z+.403,.402,.379,.02,glass)
   l.ball(x-.053,y-.21,z+.352,.074,.072,.061,color,8)
   l.box(x-.053,y-.21,z+.411,.123,.029,.037,cream,0,.56)
   l.box(x+.101,y-.21,z+.334,.051,.121,.017,bronze)
   l.box(x-.053,y-.333,z+.322,.201,.071,.019,0x555653)
 }
 l.block(x,z+.035,.458,.638)
}
function refrigerated(c,l,r,x,z){
 l.box(x,1.214,z,2.46,2.421,.651,0xb7c5c5)
 l.box(x,1.313,z+.332,2.384,2.028,.021,0x2d4147)
 for(let i=0;i<5;i++){
   l.box(x,.418+i*.342,z+.423,2.4,.03,.202,0xc4ced0)
   for(let j=0;j<16;j++){
    const u=x+(j-7.5)*.143
    drink(c,l,r,u,.44+i*.342,z+.436,floor(j*.34)+i)
    if(j%4===0)l.label('¥160',u+.06,.412+i*.342,z+.532,.162,.046,ink,0xf4e6cc,'sans')
   }
 }
 for(let i=-1;i<=1;i++){
   l.box(x+i*.77,1.265,z+.572,.763,1.966,.026,glass)
   l.box(x+i*.77-.379,1.265,z+.594,.03,2.036,.04,bronze)
   l.box(x+i*.77-.312,1.25,z+.635,.028,.463,.056,0xa6b3b1)
   l.box(x+i*.77,2.293,z+.531,.731,.058,.09,luminous)
 }
 l.label('冷たい飲みもの　　COLD DRINKS',x,2.373,z+.447,2.331,.127,cream,0x225068,'sans')
 for(let j=-8;j<=8;j++)l.box(x+j*.127,.186,z+.366,.071,.117,.072,0x364145)
 l.block(x,z+.1,2.48,.897)
}
function rack(c,l,r,u,v,len,rice=false){
 l.box(u,.835,v,len,1.647,.316,0x787570)
 for(let n=0;n<4;n++){
  const h=.321+n*.334
  l.box(u,h,v+.188,len+.051,.037,.43,0xd3d0bc)
  l.box(u,h+.012,v+.414,len+.02,.052,.029,n%2?0xa78852:0xf8e5a3)
  const N=floor((len-.085)/.189)
  for(let i=0;i<N;i++){
    const x=u+.188*(i-(N-1)/2),k=floor(i/3)+n
    if((i+n*3)%13===11)continue
    if(rice&&n<2){
      c.mesh(sachet,0x21231f,...l.pt(x,h+.093,v+.29),r)
      l.label(['鮭','梅','昆布','鶏'][k%4],x,h+.094,v+.328,.052,.052,0x35231a,cream)
    }else{
      const color=[0xdbba65,0xe4ebe7,0xb1351c,0x709265,0x396685,0xbc7645,0x6b4430][k%7]
      l.box(x,h+.121,v+.284,.16,.199,.092,color,.03,0,-.065)
      l.box(x,h+.226,v+.302,.158,.012,.069,cream)
      l.label(['京飴','わかめ','海苔','抹茶','塩','栗','珈琲'][k%7],x,h+.14,v+.339,.118,.089,0x372d27,0xfff1d4)
    }
    if(i%3===0)l.label('¥180',x,h+.019,v+.434,.142,.044,ink,0xfff6dc,'sans')
  }
 }
 l.block(u,v+.118,len+.042,.613)
}
function daily(c,env,local){
 const x=81.55,z=-5.039,y=30.8,l=local(c,x,y,z,east),width=8.45,d=10.62
 const frame=0x4a4240,wall=c.mat('plaster',0xcbbeaa),warm=0xefe9d9
 outline(c,l,width,d,'#8e7563')
 // Open sliding entry and broad display windows on Honmachi-dori.
 l.box(0,-.287,-5.267,width,.57,d,'concrete')
 for(let i=0;i<10;i++)for(let j=0;j<12;j++)l.box((i-4.5)*.821,.008,-.481-.85*j,.814,.024,.842,(i+j)%3?0xdfddd0:0xd7d6c9)
 l.box(0,3.216,-5.347,width,.413,d,0xe3dfd5)
 l.box(0,1.438,-d,8.47,4.482,.188,0xb8b9ad);l.block(0,-d,8.47,.216)
 for(const k of [-1,1]){
   l.box(4.18*k,1.222,-d*.5,.18,4.393,d,0xd1c8b4)
   l.block(4.18*k,-d*.5,.203,d)
   for(let i=0;i<4;i++)l.box(k*1.812,2.973,-1.32-i*2.498,.17,.048,1.87,luminous)
 }
 for(const [u,w] of [[-2.454,3.217],[2.58,2.913]]){
  l.box(u,1.52,-.02,w,2.79,.055,glass)
  l.box(u,.243,-.02,w,.46,.097,0x735349)
  l.box(u,1.013,.033,w,.092,.057,0xb72e19)
  l.box(u,1.09,.033,w,.045,.052,0xf4ce43)
  for(let j=-1;j<=1;j++)l.box(u+j*w*.5,1.516,0,.069,2.809,.106,frame)
  l.block(u,-.02,w,.091)
 }
 l.box(.133,2.695,.016,1.942,.483,.145,frame)
 l.box(.133,2.701,.092,1.84,.352,.021,glass)
 l.label('いらっしゃいませ',.133,2.633,.133,1.52,.16,cream,0x80371e,'sans')
 l.box(.129,.022,-.442,1.803,.042,.874,0x564c4b)
 l.box(.129,-.029,.359,1.913,.069,.689,'concrete',0,0,.123)
 for(const i of [-1,1]){
   const u=.133+i*1.439
   l.box(u,1.217,.082,1.028,2.394,.04,glass)
   for(const j of [-1,1])l.box(u+j*.506,1.219,.122,.043,2.424,.071,frame)
   l.box(u,1.126,.124,.099,.45,.046,0xcac6ac)
   l.label(i>0?'ATM':'おでん',u,1.746,.152,.553,.214,cream,i>0?0x9c2415:0xa35518,'sans')
 }
 // Illuminated fascia, projecting sign and neighbouring fruit daifuku counter.
 l.box(0,3.296,.355,8.626,1.002,.844,0x803021)
 l.box(0,3.295,.794,8.53,.844,.054,0xb82119)
 for(const j of [-1,1])l.box(0,3.294+j*.381,.829,8.51,.076,.024,0xe8be4d)
 l.label('Daily',-1.803,3.299,.842,1.791,.658,0xffcf2a,0xb82119,'sans')
 l.label('YAMAZAKI',.993,3.293,.842,3.226,.51,0xffde5c,0xb82119,'sans')
 l.label('たばこ',-3.652,3.294,.84,.797,.205,cream,0xa12414,'sans')
 l.label('ATM',3.223,3.28,.843,1.017,.176,cream,0xa12414,'sans')
 l.box(3.939,3.91,1.124,.166,1.327,1.062,0x8a3522)
 for(const side of [-1,1])c.label('Daily\nYAMAZAKI',...l.pt(3.939+.089*side,3.91,1.124),.982,1.263,east+side*PI/2,0xfad473,0xad2719,'sans')
 for(let i=0;i<5;i++)gacha(l,-3.742+i*.491,.3,i)
 for(let j=0;j<2;j++)crate(l,3.426,.078+j*.267,.403,.849,.261,.531,0x87613b)
 l.block(3.426,.402,.869,.568)
 // The building is shared with the adjacent fruit shop.
 const a=local(c,81.334,y,-11.878,east)
 a.box(0,1.119,-4.446,5.019,4.215,8.741,wall)
 a.block(0,-4.42,5.021,8.783)
 a.box(0,1.86,.035,4.526,2.44,.23,'darkwood')
 a.box(0,1.416,.249,3.67,1.96,.245,0x3b2921)
 a.box(0,.484,.434,3.81,1.085,.512,cream)
 a.box(0,1.071,.523,3.89,.069,.609,'wood')
 a.block(0,.507,3.93,.611)
 for(let j=-7;j<=7;j++){
  a.ball(j*.232,1.209,.603,.086,.071,.084,j%3?0xefebdf:0xf1aeae,7)
  a.box(j*.232,1.132,.605,.192,.021,.199,0x613d2c)
 }
 a.box(0,2.583,.09,4.982,.831,.312,'wood')
 a.label('フルーツ大福　 一 果',0,2.575,.257,4.733,.684,0x332423,0xf4e7d2)
 noren(a,0,.615,2.211,3.853,5,'一果　大福',0x942c25)
 a.box(-1.426,.611,1.012,.597,1.151,.086,0x423028)
 a.label('季節の\n果 実\n大 福',-1.426,.62,1.068,.501,.927,0xa33321,cream)
 a.block(-1.426,1.018,.632,.291)
 // Three-storey station-side block with repeating balcony bays and AC units.
 const b=local(c,81.2,y,-7.58,east)
 b.box(0,6.773,-7.071,13.77,6.51,14.232,wall)
 b.box(0,9.979,-7.071,14,.212,14.724,'concrete')
 for(const h of [4.209,7.111]){
  b.box(0,h,-.115,13.892,.247,1.741,'concrete')
  for(let j=-2;j<=2;j++){
   const u=j*2.619
   b.box(u,h+1.296,.163,2.004,2.228,.158,frame)
   for(const i of [-1,1])b.box(u+i*.484,h+1.289,.257,.906,2.093,.036,'glass')
   b.box(u,h+.628,.573,2.54,.852,.263,0x816756)
   b.box(u,h+1.102,.563,2.579,.045,.302,bronze)
   b.box(u-1.282,h+1.291,.373,.123,2.442,.893,wall)
  }
 }
 // A staffed counter, shelves, packaged rice and chilled drinks. Leave a 1.3 m aisle.
 counter(l,2.558,-2.273,2.79,.874,0xb48e69)
 till(l,2.036,.949,-2.293)
 l.box(3.43,1.194,-2.271,.754,.527,.424,glass)
 for(let i=0;i<2;i++){
  l.box(3.43,.974+i*.221,-2.268,.764,.024,.428,0xccc5a2)
  for(let j=-1;j<=1;j++)l.ball(3.43+j*.202,1.029+i*.221,-2.182,.084,.062,.076,0xbb6b28,7)
 }
 l.label('お会計',2.503,.593,-1.932,.83,.267,0x4d2f1f,0xffedcd)
 l.label('レジ',2.306,2.491,-2.322,.862,.343,cream,0x94512e)
 for(const q of [1.983,2.619])l.cylinder(q,2.835,-2.322,.008,.008,.376,bronze,5)
 for(const i of [-1,1]){
  l.box(3.43+i*.369,1.211,-2.271,.025,.531,.432,bronze)
  l.box(3.43,1.183+i*.269,-2.27,.749,.028,.447,0x75502a)
  l.box(i*4.061,2.558,-5.322,.092,.074,10.317,0x9c2320)
  l.box(i*4.061,2.483,-5.322,.092,.049,10.317,0xf7b428)
  l.box(i*4.06,.157,-5.322,.086,.175,10.318,0x554136)
 }
 l.label('ホットスナック',3.43,1.434,-2.039,.702,.102,0xffecc1,0xa82419,'sans')
 l.box(2.491,.885,-1.915,2.727,.061,.041,0xaf2019)
 l.box(2.491,.811,-1.915,2.727,.043,.041,0xf4af32)
 l.box(1.563,1.051,-2.284,.409,.13,.286,'iron')
 l.box(1.561,1.119,-2.263,.332,.019,.194,0x83b19a)
 l.box(1.568,1.19,-2.351,.361,.17,.079,0x302926)
 l.label('交通系 IC',1.566,1.202,-2.302,.277,.086,cream,0x1a7759,'sans')
 l.box(2.691,1.253,-2.266,.331,.532,.043,0x472d27)
 l.label('おにぎり\n朝　市\n新　米',2.692,1.246,-2.221,.303,.474,cream,0x3e6540)

 l.box(2.986,1.228,-4.337,2.211,2.496,.431,0x695c52)
 l.block(2.986,-4.337,2.228,.43)
 for(let j=0;j<5;j++){
   const y=.473+j*.361
   l.box(2.981,y,-4.09,2.208,.049,.187,0xe4d7c3)
   for(let i=0;i<14;i++){
    const x=2.107+i*.141
    l.box(x,y+.161,-4.071,.121,.258,.094,[0x926553,0x894133,0x3d665d,0x475466,0xe5d3a1,0xc9c681][(i+j)%6])
    l.box(x,y+.207,-4.015,.095,.043,.013,cream)
   }
 }
 l.label('D A I L Y    C O F F E E',2.997,2.273,-4.096,1.931,.252,cream,0x473329,'sans')
 l.box(0,-.38,-5.1,8.282,.477,10.1,'concrete')
 rack(c,l,east,-1.676,-3.627,3.33,true)
 rack(c,l,east,-1.76,-6.273,3.364,false)
 refrigerated(c,l,east,1.818,-9.863)
 refrigerated(c,l,east,-1.045,-9.863)
 const posterWall=local(c,...l.pt(-4.014,0,-1.562),PI)
 posterWall.label('朝の おいしさ\n手づくりパン',0,1.943,.03,1.724,.839,0x783916,0xf4d299,'sans')
 const aWall=local(c,...l.pt(4.028,0,-1.596),0)
 aWall.label('京都のおみやげ',.043,2.016,.035,1.749,.481,0x683322,0xf4ce76)
 for(const [text,u,v] of [['おにぎり',-1.625,-3.368],['お菓子',-1.749,-5.993],['飲料・茶',.409,-9.229]]){
  l.box(u,2.451,v,1.452,.282,.024,0x993321)
  l.label(text,u,2.452,v+.019,1.427,.238,cream,0x993321,'sans')
  for(const s of [-1,1])l.cylinder(u+s*.489,2.797,v,.009,.01,.439,ink,5)
 }
 const side=local(c,...l.pt(3.728,0,-6.801),0)
 rack(c,side,0,0,0,3.11)
 l.box(1.079,1.426,-2.187,.029,.853,.696,glass)
 l.box(1.079,1.835,-2.187,.047,.038,.733,0x907b66)
 const pick=local(c,...l.pt(-3.72,0,-7.889),PI)
 pick.box(0,1.154,.027,1.324,2.301,.627,0xc7bda9)
 pick.box(0,1.578,.364,1.197,.779,.048,0x633c2c)
 pick.label('挽きたて　珈琲',0,2.103,.376,1.145,.218,cream,0x683825,'sans')
 for(const u of [-.267,.267]){
  pick.box(u,1.584,.413,.366,.29,.157,'iron')
  pick.box(u,1.681,.495,.307,.068,.024,luminous)
  pick.cylinder(u,1.279,.49,.073,.051,.145,cream,8)
 }
 pick.block(0,.076,1.384,.769)
 vendor(c,l,'inariShopDaily','Daily Yamazaki · 伏见稻荷大社前','站前便利店的店员帮你把饭团和茶分开装好。',[
  ['梅子饭团',155,'酸梅包在米饭中央，外层配脆海苔。'],['京都焙茶',160,'带麦香的无糖焙茶，适合带上稻荷山。'],['奶油面包',185,'松软面包里裹着一层卡仕达酱。']
 ],2.025,-1.429,-3.173,3,2.058)
}


function roof(l,w,d,h,front=.79){
 const e=w+.391,run=d*.5+front,tilt=.306
 for(const s of [-1,1]){
   const v=-d*.5+run*s*.5
   l.box(0,h,v,e,.194,run*1.051,'tile',0,0,s*tilt)
   l.box(0,h-.205,v,e-.118,.174,run*1.027,'darkwood',0,0,s*tilt)
   l.box(0,h-.178*run,-d*.5+run*s,e,.133,.143,0x433127)
   l.cylinder(0,h+.162*run,-d*.5,.086,.086,.31,'tile',8)
 }
 l.rod([-e*.5,h+.166*run+.067,-d*.5],[e*.5,h+.166*run+.067,-d*.5],.124,'tile',8)
 const n=Math.round(e/.268)
 for(let i=0;i<n;i++){
  const x=(i+.5-n/2)*e/n
  l.rod([x,h+.16*run+.093,-d*.5],[x,h-.158*run+.094,front],.046,0x464848,6)
  l.box(x,h-.163*run-.162,front-.334,.106,.12,.84,'wood',0,0,tilt)
  l.box(x,h-.163*run-.294,front+.058,.11,.107,.079,0xb58d62)
 }
}
function machiya(c,l,w,d,h,style=0,open=false){
 outline(c,l,w,d)
 const dark=style===0?'darkwood':style===1?'wood':0x382e24
 const wall=style===2?0xcab591:'plaster'
 const top=h+1.04
 // Recessed shop behind its deep eaves, with a raised upper storey.
 l.box(0,h*.46-.53,-d*.5-(open?1.071:.099),w,h*.95+1.78,d-(open?2.11:.208),wall)
 l.box(0,-.523,-d*.5+.209,w+.028,1.141,d+.97,'concrete')
 l.block(0,-d*.5,w-.053,d+.042)
 for(const i of [-1,1]){
   l.box(i*(w*.5-.071),h*.453,-.999,.144,h*.914,2.152,dark)
   l.box(i*(w*.5-.085),1.539,.144,.177,3.122,.18,'darkwood')
   l.box(i*(w*.5-.056),.238,.143,.203,.448,.248,'stone')
 }
 l.box(0,4.528,-1.017,w-.27,2.932,1.941,wall)
 const n=max(2,Math.round(w/1.948)),bay=(w-.337)/n
 for(let j=0;j<n;j++){
  const u=(j-(n-1)/2)*bay
  l.box(u,4.691,-.028,bay-.046,1.619,.172,dark)
  l.box(u,4.701,.072,bay-.172,1.381,.034,style===1?0x364144:'glass')
  l.box(u,4.766,.122,bay-.15,.052,.072,dark)
  for(let k=-3;k<=3;k++)l.box(u+bay*k/8.11,4.693,.123,.048,1.476,.069,dark)
  if(!open){
   l.box(u,1.526,-.092,bay-.059,2.67,.211,dark)
   l.box(u,1.684,.03,bay-.163,1.768,.058,'glass')
   for(let k=-2;k<=2;k++)l.box(u+bay*k*.146,1.64,.078,.044,1.811,.057,dark)
   l.box(u,1.201,.086,bay-.173,.064,.043,dark)
   l.box(u,.616,.035,bay-.174,.514,.041,style===2?'darkwood':'wood')
  }
 }
 for(const k of [3.221,3.689,5.642,h-.057])l.box(0,k,.103,w,.151,.185,dark)
 l.box(0,4.156,.478,w,.089,.074,dark)
 l.box(0,3.813,.471,w,.071,.071,dark)
 for(let i=0;i<=n;i++)l.box(i*bay-w*.5+.173,3.921,.47,.077,.628,.081,dark)
 l.box(0,3.251,.362,w+.107,.153,1.058,'tile',0,0,.233)
 l.box(0,3.064,.877,w+.117,.181,.161,dark)
 if(open){
  l.box(0,1.505,-2.012,w-.28,2.996,.282,'darkwood')
  for(let k=0;k<5;k++)l.box((k-2)*w*.161,1.824,-1.837,w*.138,1.77,.079,k%2?0x6c492c:0x875735)
  for(const k of [-1,1])l.box(k*w*.324,1.497,-1.763,.19,2.789,.176,0x3d2b1a)
  l.box(0,3.029,-1.073,w-.316,.232,2.225,dark)
  for(let j=-1;j<=1;j++)l.box(j*w*.224,2.888,-1.067,1.178,.042,.222,luminous)
 }
 roof(l,w,d,top,.721)
}
function sign(l,x,y,z,w,h,text,back=0x40281c,fg=0xf7d594){
 l.box(x,y,z,w+.137,h+.139,.133,'darkwood')
 l.box(x,y,z+.069,w+.054,h+.051,.028,0xa88d5b)
 l.label(text,x,y,z+.093,w,h,fg,back)
}
function poster(l,x,z,w,h,text,hue=scarlet){
 for(const k of [-1,1])l.box(x,h*.485,z+k*.185,w+.082,h,.064,'wood',0,0,-k*.279)
 l.label(text,x,h*.604,z+.316,w*.92,h*.618,cream,hue)
 l.block(x,z,w+.091,.476)
}
function flag(l,x,z,text,hue){
 l.cylinder(x,.083,z,.152,.167,.154,'concrete',9)
 l.cylinder(x,1.251,z,.014,.021,2.541,'iron',7)
 l.box(x+.276,2.454,z,.633,.03,.033,'wood')
 l.label(text,x+.289,1.654,z+.013,.495,1.51,cream,hue)
 l.block(x+.217,z,.572,.26)
}
function backdrop(c,l,w,title,variant){
 const hue=[0x772823,0x33453e,0x2c3644,0x704023,0x893b28,0x5d2020][variant%6]
 sign(l,0,2.548,.223,min(w-.591,4.051),.533,title,variant%2?0x513422:0x33221b)
 // Bamboo blinds, projecting menus and painted panels distinguish individual shops.
 if(variant%4===0){
   for(let i=0;i<23;i++)l.box(-w*.216,5.239-i*.047,.318,w*.438,.036,.093,0x9b7953)
   for(const k of [-1,1])l.box(-w*.216+k*w*.181,4.748,.366,.013,1.178,.018,0x625041)
 }else if(variant%4===1){
   l.box(.151,4.877,.337,w*.541,.603,.091,0xe8debf)
   l.label(title,.151,4.877,.397,w*.487,.47,0x392613,0xe8debf)
 }
 if(variant%2===0&&variant%3!==2){
   const j=w*.444
   l.box(j,2.287,.573,.062,.872,1.039,hue)
   const [x,,z]=l.pt(0,0,0),[X,,Z]=l.pt(1,0,0),angle=atan2(X-x,Z-z)
   for(const k of [-1,1])c.label(title,...l.pt(j+.039*k,2.265,.573),.939,.361,angle+(k===1?0:PI),cream,hue)

   for(const k of [-1,1])l.rod([j,2.587+k*.13,.034],[j,2.587+k*.13,.976],.027,0x463124,5)
   l.box(-j,.296,.403,.437,.412,.441,'wood')
   l.block(-j,.403,.461,.47)
   c.plant(...l.pt(-j,.452,.403),.623,'fern',variant+17)
 }
 if(variant%3===0)noren(l,0,.414,2.197,w*.719,5,title.slice(0,5),hue)
 if(variant%3===1)awning(l,2.622,w-.093,1.014,hue,title)
 if(variant%3===2){
  for(const i of [-1,1])lamp(l,i*w*.411,2.207,.634,.155)
  l.box(0,.404,.27,w*.618,.724,.52,'wood')
  l.block(0,.277,w*.626,.531)
  for(let i=0;i<8;i++){
   const x=(i-3.5)*w*.069
   l.box(x,.792,.31,w*.061,.079,.361,0xb48c51)
   if(i%3===0){
    for(const k of [-1,1])l.box(x+k*.093,.988,.363,.028,.309,.029,scarlet)
    l.box(x,1.09,.363,.294,.024,.043,scarlet)
    l.box(x,1.153,.363,.354,.036,.064,ink)
    l.box(x,1.126,.363,.033,.071,.049,scarlet)
   }else if(i%3===1){
    l.ball(x,.96,.335,.079,.117,.082,cream,7)
    l.ball(x,1.089,.372,.089,.079,.08,cream,7)
    for(const k of [-1,1]){
      l.cylinder(x+k*.05,1.158,.361,.007,.031,.093,cream,5)
      l.box(x+k*.038,1.09,.441,.022,.012,.008,ink)
    }
    l.box(x,1.027,.427,.115,.054,.024,scarlet)
   }else{
    l.box(x,.938,.332,w*.047,.214,.309,0xb97742)
    l.box(x,.998,.332,w*.049,.025,.313,scarlet)
    l.label('京　都',x,.93,.49,.191,.063,0x5a2e1b,cream)
   }
  }
 }
}
function nezame(c,env,local){
 const l=local(c,81.926,31.424,-93.072,east)
 machiya(c,l,7.41,11.641,5.937,0,true)
 sign(l,-.127,3.411,.972,4.718,.607,'祢 ざ め 家',0x38291d,0xf6d78e)
 awning(l,2.764,7.331,1.032,0xa7865e,'名物　いなり寿し　　　炭火焼　うなぎ')
 noren(l,-1.464,.194,2.326,2.713,5,'いなり寿し',0x763429)
 for(const i of [-1,1])lamp(l,3.364*i,2.084,.756,.192)
 counter(l,.173,.181,5.67,.857,'darkwood')
 const basket=0xcc8c47
 for(let j=0;j<3;j++){
   const u=-2.136+j*.517
   l.box(u,.958,.222,.451,.056,.462,0x3a241a)
   l.box(u,.987,.224,.432,.028,.44,0x647039)
   for(let k=0;k<9;k++)l.ball(u+(k%3-1)*.131,1.052,.222+(floor(k/3)-1)*.121,.069,.056,.053,k%2?basket:0xc58035,7)
  }
 l.box(-1.653,1.169,.203,1.716,.53,.561,glass)
 l.box(-1.653,1.457,.211,1.753,.049,.598,'wood')
 for(const sign of [-1,1])l.box(-1.653+.844*sign,1.22,.468,.047,.511,.043,0x826542)
 l.label('いなり寿し　七個入　¥1,050',-1.646,.732,.534,1.691,.202,'#3e241b','#e9d7af')
 till(l,.077,.941,.25)
 l.box(1.759,.977,.164,1.651,.159,.592,'iron')
 for(let i=0;i<13;i++){
   const u=1.068+i*.112
   l.rod([u,1.068,-.091],[u,1.068,.532],.012,0xa9a294,5)
   if(i%3!==0){
    l.box(u,1.103,.334,.011,.022,.561,0xd3ae73)
    for(let j=0;j<4;j++)l.ball(u,1.118,.035+.083*j,.052,.04,.05,j%3===1?0x83391a:0xb96623,6)
   }
 }
 l.box(1.797,2.387,-.29,1.86,.483,.677,0x576164)
 l.box(1.797,2.138,-.083,1.969,.094,.659,'iron')
 l.box(1.811,2.669,-.42,.503,.671,.522,'iron')
 l.label('炭火焼',1.801,2.379,.063,.968,.298,cream,0x4b3825)
 flag(l,2.728,.879,'い\nな\nり\n寿\nし',0x8e3020)
 poster(l,-3.02,.74,.643,1.24,'うなぎ\n蒲　焼',0x312820)
 l.box(0,2.175,-1.667,1.968,.178,.287,'wood')
 for(const x of [-2.231,-1.811,-1.391,-.971,-.551]){
   l.box(x,1.821,-1.626,.354,.963,.042,0xe8d5aa)
   l.label(x<-1.6?'鰻\n丼':'寿\n司',x,1.879,-1.596,.266,.594,0x302321,0xe8d5aa)
 }
 const end=local(c,...l.pt(3.768,0,-4.666),PI)
 for(const j of [-1,0,1]){
  end.box(j*2.511,2.035,.095,2.204,2.592,.14,'darkwood')
  end.box(j*2.511,2.093,.195,2.064,2.363,.09,0x394247)
  for(let i=-3;i<=3;i++)end.box(j*2.511+i*.278,2.082,.27,.089,2.411,.107,'wood')
 }
 sign(end,0,4.303,.217,4.383,.826,'鰻　　祢ざめ家',0x45291a,0xe3ceb1)
 vendor(c,l,'inariShopNezame','祢ざめ家 · 稻荷寿司','灶台旁摆着刚装好的寿司。油豆腐里包了拌过芝麻的醋饭。',[
   ['稻荷寿司七枚',1050,'七枚金黄色的油豆腐寿司，装在一个纸盒里。'],['狐狸乌冬',800,'甜煮豆皮铺在热腾腾的乌冬面上。']
 ],.633,1.113,-.717,4)
}
function chaya(c,env,local){
 const l=local(c,123.68,32.466,-103.18,-.204)
 machiya(c,l,8.583,11.4,6.016,1,true)
 sign(l,.291,3.384,.997,4.029,.64,'伏見稲荷　参道茶屋')
 noren(l,-.184,.281,2.505,5.31,6,'お茶と甘味',0x3d5b36)
 counter(l,.713,.115,4.491,.844,'wood')
 l.box(.713,.446,.464,4.402,.628,.038,0xe6d0aa)
 l.label('京だんご　・　稲荷あまざけ',.746,.437,.49,3.634,.494,0x573823,0xe6d0aa)
 umbrella(l,-2.749,.897)
 l.box(-2.841,.439,.596,1.794,.142,.529,'darkwood')
 l.box(-2.841,.532,.596,1.746,.05,.591,0xb12d27)
 l.block(-2.85,.596,1.839,.643)
 for(const i of [-1,1])l.box(-2.841+i*.611,.275,.596,.151,.477,.412,'wood')
 for(const i of [-1,1])lamp(l,3.697*i,2.192,.563,.146)
 for(let j=0;j<2;j++){
   const x=-1.036+j*.724
   l.box(x,.929,.178,.66,.039,.498,0x583221)
   for(let i=0;i<5;i++){
     const u=x+.124*(i-2)
     l.box(u,.964,.185,.014,.015,.402,0xc8ad73)
     for(let a=0;a<3;a++)l.ball(u,.992,.077+.083*a,.046,.048,.047,j?0xb76a27:[0x87995f,0xe4dda8,0xdc8f82][a],7)
   }
 }
 for(let i=0;i<8;i++){
   const u=1.824+i%4*.212,v=.084+floor(i/4)*.192
   l.cylinder(u,1.049,v,.082,.056,.232,cream,9)
   l.cylinder(u,1.173,v,.075,.072,.023,i%2?0x8d9748:0xdbbe95,9)
   l.cylinder(u,1.03,v,.076,.065,.106,0x556444,9)
 }
 l.box(-.688,1.192,.168,1.383,.518,.508,glass)
 l.box(-.688,1.465,.168,1.408,.044,.524,'wood')
 for(const sign of [-1,1])l.box(-.688+.677*sign,1.192,.406,.036,.547,.033,0x978260)
 for(let i=0;i<4;i++)l.label('茶',1.824+i*.212,1.063,.36,.067,.074,cream,0x556444)
 till(l,1.166,.93,.147)
 for(let i=-3;i<=3;i++){
  l.box(i*.518,1.973,-1.596,.438,1.135,.069,'wood')
  const title=['ぜんざい','珈琲','京だんご','甘酒','抹茶','冷やし飴','ところ天'][i+3]
  l.label(title.split('').join('\n'),i*.518,1.979,-1.55,.344,1.02,0x382714,0xe0c391)
 }
 const blk=local(c,...l.pt(-1.931,0,.302),-.204)
 blk.box(0,.947,0,.382,.071,.644,0xad2917)
 for(let i=0;i<3;i++)drink(c,blk,-.204,.069*i-.088,.987,.158,3+i)
 poster(l,3.497,.651,.671,1.183,'名物\n甘 酒',0x4a6236)
 vendor(c,l,'inariShopTea','参道茶屋','红纸伞下留了个座位。店员从茶壶里倒出一杯热饮。',[
  ['京团子',340,'糯米团子串在一起，刷上微甜的酱汁。'],['稻荷甘酒',520,'米香浓郁的甘酒配一块烤年糕。']
 ],.493,1.145,-.769,5)
}
function inariya(c,env,local){
 const l=local(c,169.595,34.173,-93.353,-.099)
 machiya(c,l,6.417,11.2,5.973,0,true)
 sign(l,0,3.381,.989,5.729,.719,'手焼き　いなり煎餅　総本家 いなりや',0x32211a,0xf0cc88)
 awning(l,2.848,6.518,1.193,0xe0c899,'総本家　いなりや　　　きつね煎餅',0x573527)
 for(const j of [-1,1]){
  lamp(l,j*2.729,2.05,.707,.174)
  l.box(j*2.42,.634,.16,.823,1.148,.76,'wood')
  l.block(j*2.42,.16,.832,.762)
 }
 counter(l,0,.211,3.966,.897,'wood')
 l.box(-1.043,1.279,.268,1.58,.636,.53,glass)
 l.box(-1.043,1.603,.269,1.616,.046,.553,'darkwood')
 l.box(-1.043,1.251,.276,1.589,.028,.502,cream)
 for(const s of [-1,1])l.box(-1.043+.769*s,1.258,.511,.038,.674,.036,0x937251)
 l.box(-1.043,1.561,.522,1.557,.051,.044,0xc1ac82)
 l.label('三枚入り　¥370',-1.066,.972,.525,.69,.079,0x4d3525,0xf1dfb4)
 const face=(x,h,z,scale)=>{
   const col=0xc77a34,s=scale
   l.ball(x,h,z,.084*s,.076*s,.022*s,col,8)
   l.ball(x,h-.046*s,z,.044*s,.056*s,.026*s,0xcd8741,7)
   for(const k of [-1,1]){
    l.cylinder(x+.055*k*s,h+.063*s,z,.005*s,.032*s,.096*s,col,5)
    l.box(x+.036*k*s,h+.008*s,z+.021*s,.026*s,.01*s,.009*s,0x472717,0,k*.386)
   }
   l.ball(x,h-.042*s,z+.029*s,.016*s,.009*s,.004*s,ink,6)
 }
 for(let j=0;j<2;j++)for(let k=0;k<6;k++)face(-1.649+k*.245,1.096+j*.291,.39,1.056)
 for(let k=0;k<6;k++){
  const u=1.03+(k%3)*.323,v=floor(k/3)*.202
  for(let j=0;j<3;j++){
   l.box(u,1.005+j*.079,.104+v,.308,.071,.194,j===1?0xa54428:0xe1c488)
   l.box(u+.061,1.005+j*.079,.104+v,.082,.074,.202,0xf1e6ce)
   if(v>0)l.label('辻 占',u+.061,1.005+j*.079,.212+v,.069,.032,0x7f3421,0xf1e6ce)
  }
 }
 for(const k of [-1,1]){
  const x=k*2.423
  for(let i=0;i<4;i++)l.box(x,1.256+i*.083,.226,.681,.076,.565,i%2?0xb79253:0xe7d5ac)
  face(x,1.891,.282,2.77)
 }
 till(l,.477,.964,.17)
 l.label('きつね煎餅',-1.052,.629,.557,1.269,.245,ink,0xf9e9bd)
 l.label('辻占煎餅',1.356,.629,.557,.979,.245,ink,0xf9e9bd)
 for(let i=0;i<3;i++){
  l.box(0,.912+i*.505,-1.807,4.479,.065,.343,'wood')
  for(let j=-6;j<=6;j++){
   const h=1.122+i*.505,x=j*.324
   l.box(x,h,-1.664,.287,.357,.193,(i+j)%2?0xd9b57f:0x9c3621)
   l.box(x,h+.118,-1.56,.281,.041,.018,(i+j)%2?0x99351b:0xe8c391)
   l.label(i===0?'辻占':'狐煎餅',x,h-.02,-1.551,.223,.083,0x883418,0xf0e3b7)
  }
 }
 vendor(c,l,'inariShopSenbei','总本家いなりや','木架上整齐摆着狐狸面具形状的煎饼，柜台后面飘来烤芝麻的香味。',[
  ['狐狸煎饼三枚',370,'用白味噌和芝麻调味，脆薄的饼上印着狐狸的眼睛。'],['辻占煎饼',320,'折起的煎饼里藏着一张小小的签纸。']
 ],.293,1.131,-.675,2)
}


function modern(c,l,w,d,h,title='',style=0){
 outline(c,l,w,d,'#b7a995')
 const panel=['plaster','concrete',0xb28f72,0xd8d3be][style%4],shade=['darkwood',0x46545b,0x5e4d39,0x706360][style%4]
 l.box(0,h*.5-.764,-d*.5,w,h+1.528,d,panel)
 l.block(0,-d*.5,w,d)
 l.box(0,h+.088,-d*.5,w+.211,.214,d+.319,'concrete')
 const n=max(2,floor(w/2.378))
 for(let y=1.56;y<h-.298;y+=3.045){
  if(y+1.201>h)continue
  for(let i=0;i<n;i++){
   const u=w*((i+.5)/n-.5),W=w/n-.357,H=y>3?1.378:2.263
   l.box(u,y,.08,W+.079,H+.111,.186,shade)
   l.box(u,y,.186,W,H,.044,'glass')
   l.box(u,y,.226,.068,H,.034,shade)
   l.box(u,y-.39,.217,W,.045,.071,shade)
   if(y>3)l.box(u,y-.761,.244,W+.164,.078,.612,'concrete')
  }
  if(y>3&&style%2===0){
    l.box(0,y-.582,.469,w-.148,.437,.107,shade)
    l.box(0,y-.199,.467,w-.197,.065,.062,'iron')
    for(let i=0;i<n;i++)l.box((i+.5)*w/n-w*.5,y-.461,.47,.04,.721,.043,'iron')
  }
 }
 if(title)sign(l,0,3.065,.4,min(4.69,w-.31),.605,title,style%2?0x42332c:0x30464b,cream)
 for(const i of [-1,1])l.box(i*(w*.5-.156),h*.475,.151,.114,h*.974,.13,'concrete')
}
function station(c,l){
 outline(c,l,25.18,7.421,'#ac6756')
 l.box(0,1.389,-3.647,25.216,4.71,7.274,'plaster');l.block(0,-3.647,25.21,7.327)
 roof(l,25.301,7.82,4.379,1.073)
 for(let j=-5;j<=5;j++){
  l.box(j*2.26,1.816,.037,2.04,2.726,.253,'darkwood')
  l.box(j*2.26,1.836,.207,1.816,2.48,.082,'glass')
  if(abs(j)>1)l.box(j*2.26,1.806,.271,.113,2.624,.144,scarlet)
 }
 for(const k of [-1,1]){
  l.box(k*4.281,1.994,.453,.326,4.019,.423,scarlet)
  l.box(k*4.276,1.989,1.232,.301,3.952,.301,scarlet)
  l.block(k*4.276,.814,.325,1.337)
  l.box(k*2.239,4.672,1.121,5.188,.198,.313,scarlet,0,-.349*k)
  l.box(k*2.239,4.917,.067,5.409,.18,3.161,'tile',0,-.349*k)
  l.box(k*2.239,4.763,1.653,5.307,.138,.128,'red',0,-.349*k)
 }
 l.box(0,3.737,.538,9.63,.26,1.487,scarlet)
 l.label('JR　稲 荷 駅',0,3.426,1.321,3.551,.59,0x34241e,0xf3ede0,'sans')
 l.label('INARI STATION',0,2.982,1.322,3.561,.286,0xf8f4e4,0x6e3a2c,'sans')
 for(let j=-2;j<=2;j++){
  l.box(j*1.193,.509,.794,.261,1.022,.911,'iron')
  l.box(j*1.193,1.028,1.074,.281,.063,.268,0x47ac8c)
 }
 l.block(0,.965,5.663,.914)
}
function lamps(c,env,local){
 for(const [x,z,r] of [[90.894,-11.311,west],[81.914,3.511,east],[90.505,9.237,west],[81.921,-62.312,east],[91.125,-85.563,west],[96.563,-104.61,.02],[131.825,-94.297,PI-.12],[161.561,-92.105,-.11],[186.39,-85.19,-.91]]){
  const y=env.height(x,z),l=local(c,x,y,z,r)
  l.cylinder(0,.357,0,.146,.188,.714,ink)
  l.cylinder(0,1.917,0,.062,.097,3.876,0x2d2c25)
  for(const sign of [-1,1]){
   l.rod([0,3.355,0],[sign*.547,3.661,0],.036,ink)
   l.rod([0,3.626,0],[sign*.547,3.663,0],.028,ink)
   l.cylinder(sign*.547,3.721,0,.118,.087,.147,ink,9)
   l.ball(sign*.547,3.968,0,.209,.224,.209,luminous,12)
  }
  l.block(0,0,.27,.27)
 }
}
function houses(c,env,local){
 const base=(x,z,r)=>local(c,x,env.height(x,z)+.034,z,r)
 station(c,base(80.046,21.88,east))
 // Honmachi-dori. The aperture at the Omae crossing leads to the lower approach.
 for(const [x,z,r,w,d,h,label,style] of [
  [81.129,-23,east,10.818,11.7,9.41,'西医院',3],
  [81.321,-35.774,east,11.46,12.31,6.633,'自転車',2],
  [81.073,-45.537,east,7.91,10.181,9.55,'',0],
  [80.767,-53.47,east,7.682,11.997,6.62,'',0],
  [81.219,-61.741,east,8.07,10.628,6.172,'珈 琲',1],
  [81.311,-69.218,east,6.643,14.216,9.531,'',3],
  [81.416,-77.17,east,8.963,16.23,6.32,'茶 房',0],
  [81.369,-84.999,east,6.489,11.613,6.19,'ちりめん山椒',1],
  [91.448,-16.707,west,6.315,15.111,9.254,'アピス薬局',1],
  [91.079,-41.19,west,7.322,13.069,6.446,'',3],
  [91.302,-48.944,west,7.461,15.627,6.421,'',2],
  [91.474,-60.96,west,8.28,14.41,6.482,'',0],
  [91.13,-76.955,west,9.769,17.65,4.217,'ドラッグ ユタカ',1],
  [91.389,-86.649,west,9.234,9.511,6.416,'珈琲店',0],
  [91.244,16.249,west,6.67,12.817,6.565,'',1],
  [95.523,29.13,west,12.14,18.42,6.78,'',0],
  [73.94,-108.643,0,18.47,7.684,6.617,'',1],
  [95.648,-117.62,0,12.61,9.388,6.391,'',0]
 ])modern(c,base(x,z,r),w,d,h,label,style)
 vending(c,base(90.842,-27.491,west),west,0,0)
 vending(c,base(90.842,-28.636,west),west,0,0)
 // Narrow awning-covered frontages of the Urasando, following the OSM road angle.
 const row=(x,side)=>{
  const [m,b]=x<118.75?[.1121,-112.877]:x<158.99?[.22863,-126.719]:[.08942,-104.584]
  const z=x*m+b,front=z+side*3.498
  return local(c,x,env.height(x,z)+.065,front,atan2(-m,1)+(side>0?PI:0))
 }
 const north=[[95.211,9.857,'京みやげ'],[102.833,5.365,'遊 膳'],[109.84,8.267,'民 芸'],[116.285,4.319,'高畠商店'],[132.438,8.717,'日野屋'],[141.053,7.918,'布遊舎'],[147.958,5.371,'はな家'],[154.487,7.347,'島田神具店'],[161.984,7.123,'本家八ツ橋'],[176.118,6.363,'稲 福'],[183.38,7.676,'和菓子']]
 const south=[[95.09,7.604,'もち焼煎餅'],[103.504,8.497,'八ツ橋'],[112.283,8.607,'末吉餅'],[120.201,6.773,'花 や']]
 for(const [list,side] of [[north,-1],[south,1]]){
  list.forEach(([x,w,title],i)=>{
    const l=row(x,side)
    machiya(c,l,w,9.017+(i%3)*.549,5.957+(i%4)*.212,i%3)
    backdrop(c,l,w,title,i)
  })
 }
 // Street-side stalls give way to walls, the grove and the main shrine precinct.
 for(let i=0;i<17;i++){
   const x=124.5+3.27*i,z=x<159?x*.22863-123.15:.08942*x-100.92
   const r=x<159?PI-.225:PI-.089,y=env.terrain(x,z)
   const l=local(c,x,y,z,r)
   l.box(0,.406,0,3.425,1.483,.464,'concrete')
   l.box(0,1.194,0,3.434,.139,.599,'tile')
   l.box(0,1.631,0,3.403,.074,.131,'darkwood')
   for(let j=-4;j<=4;j++)l.box(j*.368,1.563,0,.092,.731,.138,'wood')
   l.block(0,0,3.431,.573)
   if(i%2===0)c.tree(...l.pt(0,-.183,-2.05),7.63+i%3,'broad',i)
 }
 for(let i=0;i<6;i++){
   const x=191.19+i*3.927,z=-85.95+i*4.538,r=-.847,l=local(c,x,env.terrain(x,z),z,r)
   if(i%2===0){
    machiya(c,l,5.422,8.057,6.18,1)
    backdrop(c,l,5.422,['神祭具','','茶 店','','お土産'][i],i)
   }else c.tree(x,env.terrain(x,z),z,9.2,'broad',i)
 }
}
export const streetViews=[
 ['稻荷站前便利店',87.91,-5.249,-1.537],
 ['祢ざめ家',86.935,-98.31,-2.344],
 ['神幸道商店街',111.383,-100.28,1.738],
 ['狐狸煎饼铺',166.138,-89.608,.721]
]
export function street(c,env,local){
 road(c,env,local)
 houses(c,env,local)
 lamps(c,env,local)
 daily(c,env,local)
 nezame(c,env,local)
 chaya(c,env,local)
 inariya(c,env,local)
 surroundings(c,env,local)
 for(const [x,z,r,v] of [[82.81,19.13,-1.46,6],[103.656,-100.023,1.943,2],[143.497,-94.88,-1.328,7]]){
   c.npc(x,env.height(x,z),z,r,v)
   c.block(x,z,.375,.381)
 }
}


// Station-side railway fencing, curb furniture and the south parking forecourt.
function commuter(c,x,y,z,r,color){
 const point=(u,h,v)=>[x+cos(r)*u+sin(r)*v,y+h,z-sin(r)*u+cos(r)*v]
 const box=(u,h,v,w,H,d,m,a=0,b=0)=>c.box(...point(u,h,v),w,H,d,m,r,b,a)
 const shape=new T.BufferGeometry(),v=[],colors=[]
 const shell=[[-1.99,.533],[-1.925,.811],[-1.223,.941],[-.673,1.488],[.713,1.527],[1.348,.955],[1.906,.785],[1.995,.469]]
 const tone=new T.Color(color)
 function tri(p,q,s,k){
  v.push(...p,...q,...s)
  for(let j=0;j<3;j++)colors.push(tone.r*k,tone.g*k,tone.b*k)
 }
 for(let n=1;n<shell.length;n++){
  const [za,ha]=shell[n-1],[zb,hb]=shell[n]
  const m=ha>1.1?.704:.814,M=hb>1.1?.704:.814
  const A=point(-m,ha,za),B=point(m,ha,za),C=point(-M,hb,zb),D=point(M,hb,zb)
  tri(A,C,D,1);tri(A,D,B,1)
  for(const i of [-1,1]){
   const a=i<0?A:B,b=i<0?C:D,l=point(.825*i,.343,za),h=point(.826*i,.343,zb)
   tri(a,b,l,.84);tri(b,h,l,.84)
  }
 }
 shape.setAttribute('position',new T.Float32BufferAttribute(v,3))
 shape.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 shape.computeVertexNormals();c.mesh(shape,carPaint);shape.dispose()
 for(const i of [-1,1]){
  box(0,.539,1.962*i,1.62,.328,.078,color)
  box(0,.338,1.954*i,1.672,.117,.093,0x2b2927)
  box(0,.549,2.015*i,.38,.179,.029,0xede6d6)
  for(const j of [-1,1]){
   box(j*.559,.687,i*1.953,.426,.116,.102,i<0?0xae231b:0xdae4cd)
   c.cyl(...point(i*.81,.364,j*1.287),.299,.299,.146,0x252628,14,r,PI*.5)
   c.cyl(...point(i*.896,.364,j*1.287),.183,.183,.055,0x8f9291,12,r,PI*.5)
   box(i*.792,1.171,.47*j,.056,.437,.817,'glass',0,i*.181)
   box(i*.799,.832,.491*j,.059,.04,.198,0x8e8984)
  }
  box(i*.904,1.023,.818,.251,.104,.17,color)
 }
 box(0,1.222,1.04,1.39,.057,.764,'glass',.729)
 box(0,1.21,-.961,1.38,.051,.756,'glass',-.762)
 box(0,.214,0,1.56,.179,3.82,0x363437)
 c.block(x,z,1.79,4.04,r)
 c.contact(x,y+.021,z,2.62,4.76)
}
const carPaint=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.422,metalness:.18})
export const lotHeight=(x,z)=>32.662+(x-132)*.038+(z-17)*.015
function surroundings(c,env,local){
 const b=local(c,132,32.662,17,0)
 b.box(0,-.33,0,43,.668,22.17,'asphalt',0,.038,-.015)
 for(let i=0;i<=15;i++){
  const x=111.955+i*2.655
  for(const z of [10.569,23.47]){
   c.box(x,lotHeight(x,z)+.024,z,.088,.024,5.62,cream,0,0,-.015)
   if(i<15)c.box(x+1.334,lotHeight(x,z)+.134,z+(z<15?-1.937:1.907),1.2,.143,.251,'concrete',0,.038)
  }
 }
 for(const [i,z,color] of [[0,10,0xc4cbcb],[1,10,0x465156],[4,10,0xa0afb3],[7,10,0xe4e1d5],[11,10,0x7b3724],[14,10,0x303234],[2,24,0x934b3a],[5,24,0xbbb9ae],[6,24,0x3a4657],[9,24,0x283a4b],[12,24,0xd1ccc1],[14,24,0x947057]]){
  const x=113.273+i*2.655
  commuter(c,x,lotHeight(x,z)+.02,z,z>15?PI:0,color)
 }
 for(let j=0;j<13;j++){
  const x=111.487+j*3.41,z=6.163,y=lotHeight(x,z)
  c.box(x,y-.46,z,3.458,1.077,.388,'concrete',0,.038)
  c.cyl(x,y+.356,z,.047,.061,.681,'iron',7)
  c.box(x+1.693,y+.704,z,3.477,.054,.059,'iron',0,.038)
 }
 // Brick-paved strips and corner gutters alongside the station and the arcade.
 for(const x of [82.53,90.236])for(let j=0;j<20;j++){
   const z=8.111-j*1.352,y=surface(x,z)+.066
   if(x>89&&z>-10.521&&z<.03)continue
   for(let i=0;i<4;i++)for(let k=0;k<4;k++)c.box(x+(i-1.5)*.373,y,z+(k-1.5)*.337,.367,.037,.331,(i+j+k)%2===0?0xbcb9ae:0xb6b3aa)
 }
 const shadow=c.mat('concrete',0x736e64)
 for(const [x,z,w,d] of [[52.29,4,37,5.84],[78.5,4.291,6.44,8.118],[56.65,-101.08,57.57,7.288]]){
   c.box(x,surface(x,z)-.086,z,w,.21,d,'asphalt')
 }
 for(const z of [18.56,-62.5,-129.11]){
  const x=59.5,y=surface(x,z),l=local(c,x,y,z,east)
  l.box(0,-.18,0,63.306,.28,8.254,'gravel')
  for(const i of [-2.64,-1.27,1.085,2.469])l.box(0,.08,i,63.321,.141,.076,'iron')
  l.box(0,-.104,4.082,63,1.113,.226,'concrete')
  for(let j=-3;j<=3;j++){
   const u=j*9.134
   l.cylinder(u,3.53,4.026,.064,.106,7.514,'iron',8)
   l.box(u,6.214,.562,.063,.112,7.511,'iron')
  }
  for(const i of [-2.126,1.834])l.box(0,5.885,i,64.48,.029,.021,'iron')
 }
 for(const z of [4.041,-101.229]){
  const x=67.227,y=surface(x,z)
  c.cyl(x,y+1.522,z,.091,.116,3.142,ink,9)
  for(const i of [-1,1]){
   c.box(x,y+2.632,z,.099,1.261,.145,0xf8cb36,0,0,i*.81)
   c.cyl(x+.132,y+2.104,z+.174*i,.137,.141,.202,bronze,10,0,PI/2)
   c.cyl(x+.236,y+2.104,z+.174*i,.087,.087,.042,0x73291f,10,0,PI/2)
  }
  for(let i=0;i<6;i++)c.cyl(x,y+.29*i,z,.111,.118,.167,0xede036,7)
 }
 // A backdrop across the tracks closes the horizon beyond the playable streets.
 for(let j=-10;j<=6;j++){
  const z=-53-j*14
  const l=local(c,47.115,surface(45,z),z,east)
  modern(c,l,13.681,11.96,6.4+Math.abs(j+3)%4*2.68,'',Math.abs(j+4))
 }
 for(let j=0;j<10;j++){
  const x=71.66+j*14.9,z=48.414+5.19*sin(j)
  modern(c,local(c,x,env.terrain(x,z),z,PI),14.461,10.21,6.786+(j*3%4)*1.74,'',j)
  if(j>1)c.tree(x-5,env.terrain(x-5,z-3.443),z-3.443,8.4+j%4,'broad',43+j)
 }
 for(let j=-1;j<6;j++){
  const x=81.482+j*17.2
  const l=local(c,x,env.terrain(x,-148.24),-148.24,.05)
  modern(c,l,16.863,9.71,7.627+j%3*2.212,'',j+2)
 }
 // A lightbox, a freestanding menu and timber bench at the JR forecourt.
 const m=local(c,81.354,surface(81,1.102),1.102,east)
 m.box(0,1.13,0,.816,2.212,.218,'iron')
 m.box(0,1.169,.117,.732,2.041,.041,luminous)
 m.label('JR\n稲\n荷\n駅',0,1.396,.161,.57,1.32,0x233856,cream,'sans')
 m.label('入口',0,.492,.161,.644,.26,cream,0x8f291c)
 m.block(0,0,.851,.28)
 for(const [x,z,dir] of [[79.05,6.942,PI],[81.77,-15.84,east],[91.42,-11.619,west],[91.73,-66.26,west]]){
   const l=local(c,x,env.height(x,z),z,dir)
   l.box(0,.184,0,1.188,.431,.448,0x735039)
   l.box(0,.413,0,1.26,.047,.512,0xa47c58)
   l.block(0,0,1.25,.481)
   for(const i of [-1,0,1])c.plant(...l.pt(i*.366,.39,0),.497,'fern',i*39+177)
 }
 // Flank of the pharmacy facing the main torii. Recessed window bays and gutters.
 const f=local(c,98.764,30.874,-13.495,0)
 f.box(0,.021,.061,14.899,.73,.254,shadow)
 f.box(0,2.809,.041,14.292,.943,.384,'plaster')
 f.label('ア ピ ス 薬 局',-3.68,2.815,.255,4.484,.614,0x376854,cream,'sans')
 for(let j=-2;j<=2;j++){
  f.box(j*2.707,1.391,.152,2.414,1.538,.317,'iron')
  f.box(j*2.707,1.386,.333,2.288,1.436,.092,'glass')
  f.box(j*2.707,1.421,.398,.044,1.476,.046,0x263443)
 }
 for(let j=-2;j<=2;j++)for(const y of [4.897,7.87]){
  f.box(j*2.569,y,.043,1.723,1.366,.143,'iron')
  f.box(j*2.569,y,.124,1.616,1.237,.079,'glass')
  f.box(j*2.569,y-.69,.134,1.887,.081,.412,'concrete')
 }
 for(const x of [-6.891,6.891])f.cylinder(x,4.863,.238,.054,.079,9.582,'iron',7)
 const t=local(c,94.554,30.66,-10.364,-1.551)
 t.box(0,.806,0,.762,1.802,.83,'concrete')
 t.box(0,2.201,0,.57,1.901,.64,'stone')
 t.label('官\n幣\n大\n社\n稲\n荷\n神\n社',0,1.972,.332,.29,1.896,0x2c3028,'transparent')
 t.block(0,0,.821,.86)
}


