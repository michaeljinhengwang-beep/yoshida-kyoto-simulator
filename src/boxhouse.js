// West extracurricular activity buildings. At the lane one sees the
// concrete end walls, narrow windows and open-air stairs between buildings.
import {kawara} from './kawara.js'
const {cos,sin,atan2,hypot,abs,round,min,max,PI}=Math,Q=PI/2
const clubs={
 // PLATEAU id, centre, wide/long spans, hip height, E–A sequence in the lane
 459:[-303.7,-191,16.74,20.44,1.613,'E',-.226],
 667:[-282.69,-188.27,16.97,16.16,1.579,'D',-.206],
 594:[-262.59,-181.57,17.72,22.29,1.695,'C',-.217],
 609:[-242.64,-177.229,16.76,20.67,1.573,'B',-.207],
 681:[-225.107,-173.907,13.251,18.276,1.011,'A',-.204]
}
const grey=0xbab9b5,pearl=0xd6d7cf,chrome=0x8b9091,slate=0x53595c,coal=0x3b4043,blue=0x193952
const skin='precast',metal='alloy'
export function activityBlocks(c,t,M,pane){
 const {frame,occlude,lights}=t
 const sheet=c.mat('concrete',0x747c81),caps=0x687177
 const [edge,hook]=[c.mat('concrete',0x939593),c.mat('concrete',0xafafaa)]
 function eaves(b){
  if(b.sid===488){
   // Pale metal slope over the pool annex with a channel gutter on its west side.
   const f=frame(-329.93,-233.93,-.214)
   f.b(0,9.084,0,11.937,.231,21.365,0x7aa1ab,0,.06193)
   for(let i=-13;i<=13;i++)f.b(0,9.204,.794*i,11.959,.064,.051,0x9fb3b9,0,.06193)
   for(let d of [-1,1]){
    f.b(.067,8.995,d*10.551,11.53,.332,.187,pearl,0,.06193)
    f.b(2.075,8.764,d*10.444,7.174,.387,.179,edge,0,.06193)
    f.b(d*5.64,8.869+.298*d,0,.097,.523,20.927,edge)
   }
   f.b(5.414,8.648,0,.21,.384,20.8,hook)
   return true
  }
  const data=clubs[b.sid]
  if(!data)return false
  let [x,z,w,d,h,,a]=data
  const f=frame(x,z,a)
  const H=b.roof-h-.173
  // Shallow folded-metal roofs, with a hip on each end, one continuous ridge.
  kawara(c,f.sub(0,0,Q),d+.914,w+.941,H+.124,h,{hip:w*.412,edge:.143,wood:edge,curve:.013,bend:1,ribs:false,segments:2,cap:caps,material:sheet})
  for(let s of [-1,1]){
   let g=f.sub(0,0,s*Q)
   let W=(d+.914)*.5,D=(w+.941)*.5,hip=w*.412
   for(let j=-Math.floor(W/.817);j<=W/.817;j++){
    let u=j*.817,v=min(1,(W-abs(u))/hip)
    g.beam([u,H+.166,D],[u,H+.166+h*v,D*(1-v)],.021,0x95999a,4)
   }
   for(let j=-Math.floor(D/.815);j<=D/.815;j++){
    let u=j*.815,v=1-abs(u)/D
    g.beam([s*W,H+.164,u],[s*(W-v*hip),H+.164+h*v,u],.02,0x888f94,4)
   }
  }
  if(b.sid===609){
    f.b(-1.689,H+.013,d*.5+1.137,6.714,.203,3.151,sheet)
    f.b(-1.684,H+.104,d*.5+2.562,6.737,.154,.17,edge)
  }
  return true
 }
 function opening(f,g,u,w,y,h,r,primary=false){
   let a=u-w*.5,b=u+w*.5,d=primary?-.483:-.238
   g.flat(a,b,y,d,.013,skin,grey,true,.471,.836)
   g.flat(a,b,h,d,.011,skin,grey,false,.429,.541)
   for(let s of [-1,1]){
    let x=s>0?b:a
    g.side(x,y,h,d,.012,skin,grey,s<0,.811,.446)
    g.band(x-.041,x+.041,y,h,d-.012,d+.074,metal,chrome)
   }
   g.panel(a,b,y,h,d-.089,metal,coal)
   if(primary){
    let M=a+.39*w
    for(let [l,v] of [[a,M],[M,b]]){
     pane(g,l+.036,v-.027,y+.164,h-.442,d,r,.097,.337)
     g.band(l,v,y,y+.168,d-.022,d+.071,metal,0x858a8e)
     g.band(v-.046,v,y,h-.393,d-.053,d+.062,metal,chrome)
    }
    pane(g,a+.046,b-.046,h-.329,h-.078,d,r,.053,.317)
    g.band(a,b,h-.437,h-.324,d-.028,d+.074,metal,chrome)
    f.b(M+.153,1.292,d+.087,.029,.502,.039,pearl)
    f.b(M+.153,1.051,d+.063,.033,.031,.121,chrome)
    f.b(M+.153,1.529,d+.063,.033,.031,.121,chrome)
    f.b(M+.283,1.616,d+.063,.165,.126,.018,0x3a795c)
    f.b(u,.075,.053,w+.138,.058,.787,edge)
    f.b(u,.109,-.058,w-.403,.009,.509,coal)
    f.b(u,h-.167,.005,w*.549,.049,.147,lights)
   }else{
    pane(g,a+.036,b-.036,y+.051,h-.052,d,r,.577,.186)
    g.band(u-.025,u+.033,y,h,d-.014,d+.044,metal,chrome)
    g.band(a+.014,u,y+.59,y+.619,d-.036,d+.052,metal,chrome)
    g.band(a-.012,b+.012,y-.04,y+.041,d-.022,.057,metal,pearl)
   }
   g.band(a,b,h-.061,h,d-.033,d+.059,metal,chrome)
 }
 function board(f,w){
   f.b(0,1.609,.055,w,1.375,.111,0xc8c6b6)
   for(let s of [-1,1]){
    f.b(0,1.617+s*.679,.085,w+.135,.057,.154,chrome)
    f.b((w*.5+.034)*s,1.617,.086,.058,1.392,.162,chrome)
   }
   const posters=[['軽音',0x263c56,0xffe4bf],['写真部',0xd1c2a4,0x253f40],['書道',0xebe8db,0x202221],['演劇',0x9a3b2a,0xe3c883],['美術',0x2e5551,0xeae0cf]]
   for(let i=0;i<5;i++){
    let x=(i-2)*w*.187,y=1.775+.114*sin(i*2.551)
    const [name,paper,ink]=posters[i]
    f.b(x,y,.124,w*.165,.648,.021,paper,0,.043*cos(i*2.377))
    f.text(name,x,y+.082,.142,w*.144,.182,ink)
    for(let j=0;j<3;j++)f.b(x,y-.109-j*.057,.146,w*(.133-.015*j),.014,.008,ink)
   }
   f.text('新入生歓迎　　サークル体験',.014,1.098,.139,w*.778,.184,'#36382c')
 }
 function balcony(f,w,H){
   const fh=H/3
   f.b(0,.319,-1.365,w,.577,2.606,edge)
   for(let j=1;j<3;j++){
    const y=fh*j
    f.b(0,y-.168,-1.157,w,.296,2.467,edge)
    for(let k=0;k<2;k++)f.b(0,y+.118+.784*k,-.012,w,.076,.072,pearl)
    for(let s of [-1,1])f.b(s*(w*.5-.129),y+.539,-.018,.086,1.092,.097,chrome)
    for(let k=0;k<=13;k++)f.b(w*(k/13-.5)*.908,y+.523,-.039,.029,.855,.031,pearl)
    f.b(0,y+1.068,-.042,w,.057,.104,chrome)
    for(let k=0;k<8;k++)f.b(.474,y-.179-k*.193,-.553-k*.223,.977,.219,.249,hook)
    f.b(0,y-.367,-1.084,.613,.056,.194,lights)
   }
   f.b(0,1.364,-1.839,w,1.983,.107,coal)
   for(let k=0;k<13;k++)f.b(w*(k/12-.5),1.255,-1.78,.066,2.141,.069,edge)
 }
 function facade(b,s,H0,r){
  const data=clubs[b.sid]
  if(!data)return false
  let {x,z,w,a}=s
  const f=frame(x,z,a),g=M.wall(x,z,a),l=-w*.5,u=w*.5
  const H=H0-data[4]-.173,front=cos(a-data[6])<-.94&&w>8
  const letter=data[5],levels=letter==='A'?1:3
  const tint=b.sid===594?0xc9c5bf:b.sid===459?0xc5c3bf:b.sid===681?0xb3b3ac:0xc3c3c0
  // Back and side walls use daylight openings where the plan permits.
  // No generic ribbon of windows on the ends facing the clubs lane.
  const pier=front&&levels===3&&letter!=='E'?2.154:0
  const cut=pier?l+.65:l
  if(w>2.863)c.screen(...f.p(0,-.527),w-.7,a,.107,H-.27)
  if(pier){
   g.panel(l,cut,0,H,0,skin,tint,.731,.964)
   g.panel(cut,cut+pier,0,H,-2.557,skin,0x93928c,.431,.57)
   g.side(cut,0,H,-2.571,0,skin,tint,true,.687,.966)
   g.side(cut+pier,0,H,-2.571,0,skin,tint,false,.839,.58)
   balcony(f.sub(cut+pier/2,0),pier,H)
  }
  const L=cut+pier,span=u-L
  let n=front?1:span>17?4:span>11?3:span>4.6?1:0,fh=H/levels
  if(n===0)g.panel(L,u,0,H,0,skin,tint,.819,.971)
  for(let j=0;j<n;j++){
   let a=L+j*span/n,b=a+span/n,m=front?(letter==='E'?-.135:(a+b)/2-.537):(a+b)/2
   for(let i=0;i<levels;i++){
    let door=front&&!i,sw=door?1.911:front?1.496:min((b-a)*.696,2.132)
    let y=i*fh,top=(i+1)*fh,low=door?0:y+.938,high=door?2.643:top-.69
    let l=m-sw*.5,v=m+sw*.5
    if(!front&&(j%2===0&&i===0||span<6)){
      g.panel(a,b,y,top,0,skin,tint,i?.937:.677,.94)
      continue
    }
    g.panel(a,l,y,top,0,skin,tint,i?.91:.673,.926)
    g.panel(v,b,y,top,0,skin,tint,i?.91:.673,.926)
    g.panel(l,v,y,low,0,skin,tint,i?.934:.633,.928)
    g.panel(l,v,high,top,0,skin,tint,.95,.927)
    opening(f,g,m,sw,low,high,r,door)
    if(door){
     let [x,z]=f.p(m,2.783)
     c.landmarks.push({id:b.sid,no:b.no,name:b.label+' '+letter,x,z,yaw:s.a+PI})
     f.b(v+.326,1.719,.049,.433,.561,.077,blue)
     f.text(letter,v+.326,1.784,.11,.254,.292,'#f5f3e6','transparent','sans-serif')
     f.text('BOX',v+.329,1.588,.108,.203,.084,'#e7d575','transparent','sans-serif')
     if(letter!=='E')board(f.sub(u-3.336,0),min(4.814,span/3))
     else{
      f.b(u-2.144,2.568,.126,.416,.097,.222,chrome)
      f.b(u-2.144,2.512,.133,.348,.031,.2,lights)
     }
    }
   }
  }
  g.band(l-.025,u+.018,H-.196,H+.044,-.181,.177,'concrete',0xb0aeab,.813)
  if(w>8){
   let x=front?u-.471:l+.461
   f.cy(x,H*.496,.139,.061,.065,H-.18,chrome,8)
   for(let j=0;j<levels;j++)f.b(x,1.126+j*fh,.097,.163,.053,.214,slate)
  }
  return true
 }
 return {facade,eaves,board,angled:b=>!!clubs[b.sid]}
}
