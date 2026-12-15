// Former Petroleum Chemistry Laboratory (16), Yoshida Main Campus.
// East door, court and upper sash details after Kyoto University archive
// honbu-0130, 0392, 0156. L-shaped footprint follows 649/472/592.
import {sakura} from './sakura.js'
import {Color} from 'three'
import {archHead,archStones,cutSection} from './vault.js'
import {dressed} from './cladding.js'
import {kawara} from './kawara.js'
import {rng} from './space.js'
const {PI,sin,cos,hypot,abs,round,min,max,atan2}=Math,Q=PI/2,A=.06654,both=[-1,1]
export function shien(c,t){
 const {frame,owned,ash,marble,granite,slate,pine,oak,glass,lights,kit,paving,occlude,tree,bikes,bench}=t
 const r=rng(185391)
 const m=dressed('clinker',0x994935)
 if(m)owned.push(m)
 const brick=m||c.mat('brick',0x994733),cream=0xe1dac6,wood=0x342b29,umber=0x392c26
 const satin=c.mat('copper',0x238d77),patina=c.mat('copper',0x386c61),steel=0x73746f
 const cap=c.mat('concrete',0x5c5f63),rain=0x959288,basin=0xc3bfb3
 const cuts=[0x864330,0x924132,0x974f3d,0x883624,0xa44d39,0x7d392e]
 const style={material:cap,hip:4.417,pitch:.278,curve:0,bend:1,wood:0x393637,cap:0x46464a,edge:.171}
 // Inset brick window openings. Separate stone head, frame, operable leaves,
 // transom and blind. Secondary reveals are folded into the brick mesh.
 function opening(g,x,y,z,w,h,upper,feature,lit,detailH=true){
  const height=h-(upper?.147:.107),head=y+height
  const arch=archHead(c,g,x,head,z-.142,w,upper?.147:.107,y+h+.399,.298,brick,12)
  archStones(c,g,arch,z+.023,.212,.054,cuts,15,null)
  if(!upper)g.b(x,head-.089,z-.083,w+.168,.231,.262,ash)
  const pane=t.fabric.wall(...g.p(0,0),g.a)
  const key=new Color().setRGB(.053+r()*.351,.093+r()*.436,.376+r()*.611)
  pane.pane(x-w/2-.006,x+w/2+.006,y,y+h,z-.21,t.fabric.room,key)
  g.b(x,y-.091,z-.078,w+.236,.179,.39,feature?marble:ash)
  if(feature)g.b(x,y-.224,z-.057,w+.254,.231,.341,marble)
  if(lit){
   const ht=h*(.237+r()*.58)
   g.b(x,y+h-.135-ht/2,z-.181,w-.115,ht,.025,r()<.65?0x756e5e:0x57544a)
   if(detailH)for(let i=0;i<ht/.097;i++)g.b(x,head-i*.097,z-.162,w-.211,.017,.024,0x403e36)
  }
  const color=r()>.83?umber:wood,hh=h-1.004
  for(let j of both){
    g.b(x+(w-.066)*.5*j,y+h*.5,z-.124,.072,h-.103,.142,color)
    if(detailH)g.b(x+(w-.164)*.5*j,y+hh*.5,z-.1,.028,hh,.091,color)
  }
  g.b(x,y+hh*.5,z-.118,.08,hh,.127,color)
  if(detailH)for(let s of both)g.b(x+w*.242*s,y+hh*.5,z-.102,.025,hh,.073,color)
  for(let n=0;n<=3;n++)g.b(x,y+.026+hh*n/3,z-.113,w,n===0||n===3?.077:.036,.113,color)
  g.b(x,y+hh+.119,z-.144,w-.117,.035,.052,color)
  g.b(x,head-(upper?.023:.197),z-.116,w,.087,.139,color)
  if(upper){
    for(let s of both)g.b(x+s*w*.251,head+.071,z-.103,w*.511,.078,.114,color,0,-s*.119)
  }
  if(feature)awning(g.sub(x,z),y+hh+.034,w+.782)
 }
 function pipe(f,x,H){
  const z=.168
  f.cy(x,H*.473,z,.072,.077,H*.923,rain,10)
  f.cy(x,.474,z,.093,.097,.725,steel,10)
  f.cy(x,H-.401,z,.108,.073,.317,steel,10)
  f.beam([x,H-.332,z],[x,H-.083,.443],.081,rain,9)
  for(let j=.516;j<H-.8;j+=1.869){
    f.cy(x,j,z,.085,.085,.057,0x635f56,10)
    f.b(x,j,.058,.061,.056,.112,0x403f39)
  }
 }
 function awning(f,y,w){
  f.b(0,y,.39,w,.109,.953,satin,0,0,.147)
  f.b(0,y-.088,.866,w+.099,.059,.089,patina)
  f.b(0,y-.181,.791,w-.045,.149,.088,cream)
  for(let j=1,n=round(w/.149);j<n;j++)f.cy((j/n-.5)*w,y-.227,.802,.077,.077,.083,cream,10,0,0,Q)
  for(let s of both){
    let x=s*(w*.5-.175)
    f.b(x,y-.533,.081,.084,.975,.177,cream)
    f.b(x,y-.186,.407,.118,.128,.783,cream)
    f.beam([x,y-.777,.084],[x,y-.16,.729],.041,marble,7)
    f.cy(x,y-.893,.093,.089,.069,.11,cream,8)
    f.b(s*w*.484,y-.163,.423,.073,.169,.827,cream,0,0,.145)
  }
 }
 function elevation(f,L,H,n,detail=true,feature=false,blank=[]){
  const floors=H>7?2:1,bay=(L-1.126)/n,split=H*.492
  const left=-L*.5
  const baseSkin=brick
  c.screen(...f.p(0,-.57),L-.51,f.a,.178,H-.334)
  f.b(0,H/2,-.394,L,H,.202,brick)
  for(let floor=0;floor<floors;floor++){
   const bottom=floor?split:0,top=floor?H:floors===1?H:split
   const tall=top-bottom,lower=floor===0
   const y=bottom+tall*(lower?.288:.159)
   const windowH=tall*(lower?.535:.656)
   let l=left
   f.b(0,(bottom+y)/2,-.135,L,y-bottom,.281,baseSkin)
   f.b(0,(top+y+windowH+.396)*.5,-.135,L,top-y-windowH-.396,.281,baseSkin)
   for(let j=0;j<n;j++){
    let x=bay*(j+.5-n/2)
    if(blank.includes(j))continue
    const mod=feature&&floor&&j===Math.floor(n/2),w=min(1.358,bay*.462)+(mod?.248:0)
    const Y=windowH+.409
    f.b((l+x-w*.5)*.5,y+Y/2-.004,-.135,x-w*.5-l,Y,.281,baseSkin)
    opening(f,x,y,0,w,windowH,!!floor,mod,r()>.727,detail)
    l=x+w*.5
   }
   f.b((l-left)*.5,y+(windowH+.397)/2,-.135,-left-l,windowH+.404,.281,baseSkin)
  }
  // Mortared bands, eaves cornice, drainage shoe and downpipe.
  for(let [level,height,out,m] of [[.163,.324,.064,granite],[.747,.176,.099,ash],[H-.934,.128,.084,ash],[H-.372,.293,.117,marble],[H-.146,.164,.243,basin]]){
   f.b(0,level,-.05+out/2,L+.068,height,out+.109,m)
  }
  if(floors>1)f.b(0,split,.003,L+.052,.226,.171,ash)
  f.b(0,H-.043,.394,L+.369,.142,.16,steel)
  if(L>5.3){
   const dx=n>9?bay*3.5:bay*1.5
   for(let s of both)if(dx<L*.499)pipe(f,dx*s,H)
   if(L>25)for(let s of both)pipe(f,(n/2-2)*bay*s,H)
  }
 }
 function dormer(f,Y,w=1.846,d=1.813){
  const upper=Y+.831
  f.b(0,Y,-d/2,w,1.741,d,umber)
  f.b(0,Y+.293,.031,w-.222,.977,.076,0x2e2821)
  for(let j=0;j<8;j++)f.b(0,Y-.054+j*.114,.063,w-.248,.079,.115,0x806549,0,0,.324)
  for(let s of both){
   f.b(s*(w/2-.095),Y+.237,.074,.085,1.232,.099,cream)
   f.b(w*.255*s,upper+.274,-d*.5,1.278,.099,d+.467,patina,0,-.437*s)
   f.b(w*.255*s,upper+.159,.151,1.247,.128,.099,basin,0,-.437*s)
  }
  cutSection(c,f,[[-w*.5,upper-.071],[0,upper+.421],[w*.5,upper-.071]],-d*.498,d,oak)
 }
 function wing(f,w,d,h,rise,n,opt={}){
  const {front=true,back=true,ends=true,feature=false,vents=false}=opt
  c.footprint([[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(p=>f.p(...p))],'#b97e64',opt.no)
  f.b(0,h*.5,0,w-.834,h,d-.822,brick)
  for(let s of both){
   const a=f.sub(0,s*d/2,s<0?PI:0),b=f.sub(s*w/2,0,s*Q)
   if(s<0?back:front)elevation(a,w,h,n,opt.heavy!==false,feature&&s>0,s>0?opt.hidden||[]:opt.inner||[])
   else a.b(0,h*.5,-.291,w,h,.544,brick)
   if(ends===true||ends===s)elevation(b,d,h,max(2,round(d/3.6)),false)
   else b.b(0,h*.5,-.285,d,h,.575,brick)
   if(vents)for(let x of w>30?[-w*.263,0,w*.263]:[0])dormer(a.sub(x,-2.017),h+1.187)
  }
  kawara(c,f,w+.814,d+.848,h+.081,rise,{...style,hip:min(w*.354,d*.453)})
 }
 // Boundaries derived from the four measured corners of each wing.
 const east=frame(-80.218,-42.996,Q+A)
 const north=frame(-102.741,-68.684,A)
 const south=frame(-92.553,-15.868,.0423)
 const west=frame(-111.739,-26.987,Q+.0547)
 const middle=frame(-102.408,-40.935,.0396)
 // North/east bays intersect underneath the corner hip.
 wing(north,51.162,10.083,10.487,3.087,17,{feature:true,vents:true,hidden:[14,15,16],no:16})
 wing(east,64.139,9.704,10.456,3.111,21,{vents:true,ends:-1,hidden:[8],inner:[1,2,3,9,10,11,18,19,20]})
 wing(west,36.052,13.042,7.523,2.55,11,{inner:[],hidden:[8,9,10],heavy:false})
 wing(middle,33.08,9.711,7.411,2.554,11,{ends:false,hidden:[0,1,2,3],inner:[7,8,9,10],heavy:false})
 wing(south,16.89,10.022,4.291,1.823,5,{ends:-1})
 // Small secondary volume and old service plant in the northern court.
 const oldStore=frame(-91.738,-51.05,.059)
 wing(oldStore,9.195,8.393,4.447,1.81,3,{heavy:false,back:false})
 const join=frame(-130.203,-68.137,Q+.058)
 join.b(0,5.571,0,12.031,11.142,4.228,brick)
 join.bl(0,0,12.031,4.228)
 join.rect(0,0,12.031,4.228,'#b97e64')
 kawara(c,join,12.42,4.426,11.157,1.591,{...style,hip:2.14})
 for(let j of both)for(let y of [1.082,5.878,10.604])join.b(0,y,j*2.093,12.18,.246,.212,marble)
 // Stepped corner frieze. The right-hand bay of the old laboratory is
 // raised a course and projects beyond the younger lower courtyard building.
 const inside=east.sub(.256,-4.852,PI)
 awning(inside.sub(9.817,.151),8.287,2.384)
 for(let k=0;k<9;k++){
   const q=inside.sub(2.206-k*.776,.031)
   archHead(c,q,0,8.707,0,.667,.317,9.51,.283,brick,10)
   q.b(.373,8.143,.032,.141,1.583,.239,brick)
   for(let j=0;j<4;j++)q.b(.373,7.532+j*.176,.095,.18+j*.045,.128,.217,brick)
 }
 const gate=east.sub(-6.022,4.851)
 // Bowed, green copper eyebrow over a low hip. Use normal metal geometry,
 // including its stepped inner and outer soffit.
 function copper(f){
  let e=4.195,w=5.351,z=1.643,d=3.511
  kawara(c,f.sub(0,z),w,d,e,.777,{material:satin,cap:patina,wood:patina,hip:1.68,curve:0,bend:1,pitch:.461,edge:.175,ribs:false})
  for(let s of both){
    f.b(s*(w*.5-.06),e-.237,z,.113,.353,d+.015,satin)
    f.b(s*(w*.5-.05),e-.095,z,.172,.091,d+.101,patina)
    f.b(s*1.683,e-.234,3.339,1.99,.377,.133,satin)
    f.b(s*1.716,e-.021,3.383,1.998,.091,.154,patina)
  }
  // Continuous profiles keep the underside smooth when seen from below.
  const edge=(y0,y1,clip=0)=>{
    let p=[]
    for(let i=0;i<=40;i++){
      let t=i/40,h=.423*(1-(2*t-1)**2)
      p.push([(t-.5)*1.46,y0+h])
    }
    for(let i=40;i>=0;i--){
      let t=i/40,h=.423*(1-(2*t-1)**2)
      p.push([(t-.5)*(1.46+clip),y1+h])
    }
    return p
  }
  cutSection(c,f,edge(e-.42,e-.041),3.34,.166,satin)
  cutSection(c,f,edge(e-.094,e-.041),3.428,.049,patina)
  cutSection(c,f,edge(e-.042,e+.035,.057),3.375,.203,patina)
  cutSection(c,f,edge(e+.035,e+.088),3.009,.822,satin)
  cutSection(c,f,edge(e-.219,e-.175),3.425,.073,patina)
  for(let s of both)f.b(s*1.72,e+.022,3.38,2.037,.069,.209,satin)
 }

 function entrance(f){
  const width=2.461,h=3.187,d=2.389
  // Shallow vestibule, with two side lights at the approach and a
  // recessed portico. The actual interior is closed to the player.
  f.bl(0,d*.5,4.52,d)
  f.b(0,1.899,.974,4.503,3.799,1.933,brick)
  for(let s of both){
   f.b(s*1.728,1.86,2.135,1.031,3.723,.521,brick)
   f.b(s*2.055,3.563,2.316,.257,.373,.236,ash)
   f.b(s*2.046,2.237,.912,.479,2.01,.948,wood)
   f.b(s*2.276,2.237,.912,.061,1.847,.881,glass[1])
   f.b(s*2.316,2.237,.912,.074,.051,.926,umber)
  }
  f.b(0,3.712,1.215,4.616,.316,2.441,ash)
  let lintel=archHead(c,f,0,h,2.141,width,.201,3.592,.52,brick,24)
  archStones(c,f,lintel,2.404,.197,.033,cuts,29,null)
  const green=c.mat('plaster',0x808978),rim=0x51483e
  f.b(0,1.724,1.969,2.446,3.276,.082,wood)
  for(let s of both){
   let leaf=f.sub(.554*s,2.106)
   leaf.b(0,.803,0,1.093,1.363,.151,green)
   for(let j of [-1,0,1]){
    leaf.b(.319*j,.821,.081,.281,.824,.022,0x60726f)
    leaf.b(.319*j,.821,.092,.241,.788,.038,green)
   }
   leaf.b(0,2.289,-.042,1.077,1.689,.101,glass[s>0?2:3])
   for(let k of both)leaf.b(k*.484,2.146,.032,.13,1.907,.151,green)
   leaf.b(0,2.633,.042,1.094,.152,.155,green)
   leaf.b(0,1.434,.027,1.094,.153,.148,green)
   leaf.b(0,3.059,.043,1.1,.111,.14,green,0,-s*.062)
   for(let j=0;j<11;j++){
    let a=j/11,b=a+1/11
    leaf.beam([-s*.429,1.377+a*.581,.173+.079*sin(PI*a)],[-s*.429,1.377+b*.581,.173+.079*sin(PI*b)],.027,0x272626,6)
   }
   leaf.b(-s*.429,1.66,.135,.036,.703,.066,rim)
   f.b(s*1.136,1.699,2.072,.086,3.038,.169,0x392c26)
   f.b(s*.532,3.15,2.071,1.16,.08,.153,0x392c26,0,-s*.113)
  }
  f.b(0,.112,2.572,3.565,.142,1.237,marble)
  f.b(0,.188,2.407,2.463,.045,.744,slate)
  f.b(0,.076,3.367,4.161,.097,.538,ash)
  for(let [y,text,h,col] of [[2.79,'学 務 部',.24,'#233249'],[2.496,'教育推進課',.141,'#274862'],[2.227,'学生総合支援機構',.122,'#274862'],[1.972,'Student Affairs',.109,'#284965']]){
   f.text(text,1.844,y,2.481,.819,h,col)
  }
  f.b(1.844,2.406,2.428,.903,1.335,.085,0xd9dfdd)
  for(let y of [1.856,2.38,3.035])f.b(1.844,y,2.473,.858,.023,.012,0x336083)
  f.b(-1.818,1.506,2.43,.561,.454,.051,cream)
  f.text('16',-1.913,1.576,2.459,.25,.23,'#ebe6c8','#988735','sans-serif')
  f.text('本部構内',-1.816,1.387,2.458,.421,.116,'#393b42')
  f.text('学務部',-1.674,1.607,2.46,.196,.063,'#35363b')
  f.b(0,3.98,1.521,4.822,.196,3.103,0xc5b59b)
  f.b(0,3.85,2.814,.578,.038,.234,lights)
  copper(f)
  const [x,z]=f.p(0,3.85)
  c.landmarks.push({id:649,no:16,name:'学務部棟',x,z,yaw:f.a+PI})
 }
 entrance(gate)
 // The axial walk can be approached directly from the Clock Tower.
 function approach(g){
  let path=[[-2.38,0],[2.38,0],[2.38,25.91],[1.13,28.308],[-2.38,31.129]]
  let p=path.map(q=>g.p(...q))
  t.polygon(p,.063,paving.flags)
  c.path([g.p(0,1),g.p(0,29.566)],4.55,'#e2d5bb')
  for(let s of both){
    g.b(.893*s,.06,14.017,.138,.018,25.937,slate)
    g.b(s*2.31,.073,16.665,.094,.09,20.466,ash)
    let n=12
    for(let i=0;i<=n;i++){
      let x=s*2.487,v=8.734+1.409*i,h=.554+.045*sin(i)
      g.cy(x,h*.5,v,.068,.071,h,oak,8)
      g.cy(x,h+.021,v,.073,.066,.085,0x44352d,8)
      if(i<n)g.beam([x,.458,v],[x,.458,v+1.409],.011,0x604732,5)
    }
    for(let v of [9.24,17.641,25.366]){
     let q=g.sub(2.913*s,v)
     q.b(0,.641,0,.138,1.227,.141,0x414245)
     q.b(0,1.167,0,.145,.11,.146,lights)
     q.bl(0,0,.161,.161)
    }
    for(let x of [2.443,5.387,8.341]){
      let q=g.sub(x*s,6.851)
      for(let i=0;i<=6;i++){
        let u=(i-3)*.429
        q.cy(u,.626,0,.021,.021,.799,0x95988a,7)
        if(i%6===0){
          q.b(u,.191,0,.261,.372,.583,granite)
          q.b(u,.721,0,.053,.688,.053,steel)
        }
      }
      for(let y of [.237,1.035])q.beam([-1.299,y,0],[1.299,y,0],.036,0xbab6a8,8)
      q.bl(0,0,2.734,.316)
    }
    for(let v of [8.574,15.226,24.434])kit.upright(g.sub(1.335*s,v),.826)
  }
  // A portable board, tilted outward, beside the door and facing the quad.
  let q=g.sub(-1.974,4.477,-.17)
  for(let i of both)q.b(i*.392,.674,0,.055,1.376,.071,steel)
  q.b(0,.858,.012,.796,1.016,.051,pine)
  q.b(0,.849,.045,.736,.949,.037,cream)
  q.b(0,.042,0,1.001,.096,.541,slate)
  q.text('学生総合支援機構',0,1.209,.068,.673,.093,'#f3f4ee','#1b4444','sans-serif')
  q.text('相談窓口',0,1.026,.069,.582,.132,'#254d51')
  q.text('STUDENT SUPPORT',0,.897,.069,.607,.063,'#4b5557')
  q.text('9:00 ～ 17:00',0,.674,.068,.561,.094,'#45362b')
  q.text('月曜日 ー 金曜日',0,.544,.067,.528,.082,'#45362b')
  q.bl(0,0,.847,.467)
  // Plant clusters on both sides of the approach.
  for(let [x,v,h,k] of [[-4.119,4.478,6.244,'garden'],[4.109,5.187,7.281,'maple'],[-5.675,9.484,7.913,'garden'],[5.454,9.622,8.769,'keyaki'],[4.561,13.558,7.716,'garden'],[-4.492,16.603,9.868,'maple'],[-5.776,24.621,7.332,'garden'],[6.652,24.822,8.994,'garden'],[16.363,3.139,9.596,'maple']]){
   let [X,Z]=g.p(x,v)
   if(!c.solid(X,Z,1.22))tree(X,Z,h,k)
  }
  for(let s of both)for(let j=0;j<7;j++){
    let x=s*(4.017+r()*1.757),v=5.611+j*2.434
    if(!c.solid(...g.p(x,v),.579))c.bush(...g.v(x,.097,v),1.311+r()*.97,.718+r()*.42,1.228+r()*.553,j%2?0x55692e:0x596631)
  }
  bikes.line(g.sub(-11.439,3.119),12,.83)
  bikes.line(g.sub(12.667,3.223),12,.712)
  const [X,Z]=g.p(0,18.223)
  return ['学务部 · 东门',X,Z,-(Q-A),.183]
 }
 // An open courtyard with four different wing heights. The south gap is
 // the continuous pedestrian connection between the two older buildings.
 function quietCourt(){
  let f=frame(-94.714,-28.606,.0445)
  f.b(0,.046,0,18.518,.042,15.368,paving.brick)
  let lawn=[[-8.624,-5.658],[7.2,-5.674],[7.304,-2.409],[5.299,-1.956],[2.011,-1.848],[-.641,-1.726],[-1.49,-.633],[-2.681,1.52],[-5.579,2.279],[-8.589,2.421]]
  let points=lawn.map(p=>f.p(...p))
  t.lawn(points,.091)
  for(let [u,v,h,k] of [[-6.4,-3.24,5.726,'sakura'],[-4.179,-2.06,5.965,'blossom'],[.476,-4.051,6.382,'garden'],[4.374,-4.258,5.276,'keyaki']]){
   if(k==='blossom')sakura(c,t,f.sub(u,v),h,3635)
   else tree(...f.p(u,v),h,k,.113,true)
  }
  for(let s of both){
   f.cy(-4.179+.474*s,.878,-2.092,.041,.055,1.57,oak,8)
   f.b(-4.179+.479*s,1.355,-2.092,.096,.226,.119,0x735635)
  }
  f.b(-4.179,1.487,-2.113,1.246,.107,.124,oak)
  for(let [u,v,w,d] of [[-7.025,.815,2.639,2.134],[-4.317,1.111,2.314,1.77],[-2.682,-.973,1.937,1.358],[2.266,-2.837,1.219,1.41],[6.274,-3.552,1.414,2.128]]){
    c.bush(...f.v(u,.11,v),w,.768+r()*.241,d,0x778439)
  }
  for(let [u,v,a] of [[-1.489,1.192,.012],[3.951,-1.401,-.02],[-6.442,5.721,PI]]){
    let g=f.sub(u,v,a)
    for(let s of both){
      g.b(.84*s,.245,0,.148,.394,.363,0x443f37)
      g.b(.84*s,.451,0,.102,.1,.609,0x443f37)
      g.b(.84*s,.102,0,.196,.078,.483,granite)
    }
    for(let j=-1;j<=1;j++)g.b(0,.514,.182*j,2.562,.084,.168,t.honey)
    g.bl(0,0,2.583,.571)
    occlude(g,0,.104,0,3.898,1.653)
  }
  f.b(-7.435,.093,8.511,3.11,.046,6.849,paving.flags)
  for(let z of [-6.634,6.811])f.b(.12,.079,z,16.991,.029,.263,ash)
  paving.cover(...f.p(4.346,3.387),.51,true,.044,.093)
  const [X,Z]=f.p(2.364,3.573)
  return ['学务部 · 内庭',X,Z,-.683,.134]
 }
 return [approach(gate),quietCourt()]
}
