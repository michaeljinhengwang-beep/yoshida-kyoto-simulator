import {faculties} from './faculty.js'
import {activityBlocks} from './boxhouse.js'
import {institutions} from './institution.js'
import {researchBlocks} from './researchBlocks.js'
import {innovation} from './innovation.js'
import {hokei} from './hokei.js'
import {roofKit} from './roofs.js'
import {neighbours} from './neighbours.js'
// Yoshida main and western campuses. See campusSurvey.json and CREDITS.txt.
// Buildings with accessible galleries, clockwork, stairs and historic pediments have
// separate authored interiors in campus{,West,North,Library}.js.
import plan from './campusSurvey.json'
import {masonry} from './masonry.js'
import {rng} from './space.js'
import * as T from 'three'
const {PI,cos,sin,min,max,floor,hypot,abs,atan2,round}=Math, A=.058,Q=PI*.5
// skin, colour, trim, plinth, rhythm, clear-width ratio, glazing, reveal, sill, hood
const styles={
 law:        ['concrete',0xb59373,0xc7ad88,0x847464,3.15,.56,.648,.274,.196,.12],
 oldbrick:   ['brick',0x99503a,0xd1bf9d,0x675749,3.37,.51,.612,.294,.247,.16],
 ochre:      ['brick',0xa57248,0xc5b098,0x776b5c,3.74,.42,.434,.248,.164,.091],
 letters:    ['brick',0x966543,0xc8b7a5,0x726455,3.33,.57,.471,.249,.21,.118],
 offices:    ['brick',0x8b5043,0xc6bcaa,0x656361,3.19,.659,.482,.181,.152,.08],
 ivory:      ['concrete',0xd5c9ab,0xe5d8c1,0x998e7e,2.81,.558,.587,.256,.138,.121],
 grid:       ['concrete',0xc8c2b5,0xe1d9c7,0x9a9485,3.94,.868,.664,.32,.248,.227],
 frame:      ['concrete',0xaca79b,0xd0cabf,0x7d7d76,3.768,.74,.618,.425,.174,.329],
 sand:       ['plaster',0xeadabb,0xe1d5bf,0x9b8e7b,3.55,.646,.521,.24,.176,.129],
 courtyard:  ['concrete',0xc3b7a1,0xd7cfc0,0x9a9084,3.314,.757,.55,.241,.276,.311],
 stone:      ['concrete',0xafa996,0xddd7c9,0x746d5c,2.49,.364,.347,.217,.171,.137],
 seminar:    ['plaster',0xe1dacb,0xbab4a9,0x887e71,3.2,.789,.527,.176,.129,.106],
 lab:        ['concrete',0xd2d2c8,0xe4e4da,0x828887,4.29,.823,.524,.286,.151,.157],
 gallery:    ['concrete',0xad9d8c,0xd6d2c6,0x878378,3.953,.776,.611,.467,.128,.7],
 vault:      ['brick',0xb89675,0xd3bc9f,0x776762,3.43,.541,.417,.29,.175,.08],
 physics:    ['brick',0x957569,0xbdb3a3,0x877f78,3.815,.463,.436,.313,.079,.071],
 balcony:    ['concrete',0xc5bcb0,0xddd7cd,0x756b61,3.736,.811,.62,.276,.187,.31],
 curtain:    ['brick',0x987b68,0xbeb1a1,0x72695f,3.083,.792,.661,.231,.137,.151],
 band:       ['plaster',0xd3d4cc,0xbbbeb6,0x848681,4.094,.844,.511,.14,.123,.097],
 museum:     ['concrete',0xd0d0c7,0xdedfd8,0x989995,3.284,.26,.319,.322,.11,.097],
 saka:       ['concrete',0xc0b9a5,0xe2dcc9,0x847969,3.653,.724,.734,.334,.27,.211],
 dining:     ['concrete',0xa69986,0xcfc6b9,0x746e66,4.057,.912,.553,.417,.27,.631],
 link:       ['concrete',0x9b9a90,0xd9d4c8,0x989382,3.27,.951,.642,.219,.173,.131],
 academy:    ['brick',0xb78273,0xc6b8a3,0x8d8478,3.714,.44,.396,.297,.191,.12],
 canteen:    ['plaster',0xbab1a1,0xd8cfc2,0x8c7963,3.681,.859,.66,.239,.19,.374]
}
// Campus-facing reference tones and window modules. The PLATEAU shells
// define the envelope; the faculty numbers correspond to the campus guide.
const treatments={
 333:['precast',0xacaeaa,0xd8d7d3,0x90908d,3.874,.943,.673],
 375:['mosaic',0xbec9c8,0xe7e5da,0x8c877f,3.24,.868,.634],
 664:['mosaic',0xd0ceca,0xbdbbb5,0x8e8e87,3.7,.847,.662],
 332:['kiln',0xb8956d,0xc9b291,0x857867,3.114,.488,.612,.346,.171,.129],
 314:['ashlar',0xb99c7d,0xc4ab8f,0x7d7560,2.693,.402,.578,.262,.106,.076],
 265:['kiln',0xa6784f,0xc9ac85,0x84766a,3.671,.385,.419],
 497:['kiln',0xa5784c,0xb89874,0x8f8071,3.38,.488,.511],
 701:['kiln',0x9f7653,0xcdaf8c,0xae9e8e,3.343,.548,.495],
 367:['kiln',0x9d6a49,0xa2876e,0x96826f,3.297,.448,.418],
 368:['slip',0xae7f5e,0xc5b098,0x766052,3.472,.422,.583],
 363:['precast',0xd1c4af,0xc3b29e],
 621:['kiln',0x794a42,0xb7a391,0xb4afaa,3.526,.678,.488],
 625:['slip',0x944c40,0xb4a894,0x5b4c48,3.597,.547,.611],
 490:['slip',0xa26756,0xab8876],
 692:['slip',0xac5c45,0xcbbcaa,0x72553d,3.251,.552,.639],
 647:['precast',0xdccfc7,0xc4c6bb],
 462:['mosaic',0xc2ad95,0xcdbfa9],
 632:['slip',0xa0563f,0xcfc4b5,0x665254,3.262,.516,.57],
 472:['slip',0x9a4e39,0xd8cbb8,0x675749,3.073,.596,.62],
 592:['slip',0x99503a,0xd1bf9d,0x675749,3.744,.426,.598],
 559:['slip',0x9a513b,0xd6b897],
 650:['mosaic',0xeeeae4,0xf8f6ef,0x8e8777,4.292,.899,.654],
 505:['precast',0xbab7ab,0xd0ceca,0x96938b,3.448,.45,.481],
 548:['precast',0xb8b4ab,0xd9d8cb],
 703:['ashlar',0xd1c9b3,0xe1d5c4,0x8e8679,2.56,.477,.621],
 538:['mosaic',0xe1e5e1,0xe7e8e4,0xc2c5c3,3.147,.241,.354],
 689:['precast',0xf1f2ed,0xe3e6e4,0xb0afa9,3.667,.279,.362],
 634:['mosaic',0xc4c5bf,0xd5d3cc,0x77787b,3.37,.41,.535],
 615:['mosaic',0xe4e6e5,0xf4f5ef,0xa5a8a7,4.003,.863,.578],
 605:['precast',0xc3c6c3,0xd6d7cf,0x999a96,3.717,.768,.578],
 478:['mosaic',0xd9ddd9,0xf2eee3,0x898a81,3.988,.799,.678],
 584:['precast',0xc7c5bc,0xe5e3da],
 308:['mosaic',0xe2e4e1,0xebece6,0xacaea8,3.676,.822,.532,.371,.221,.32],
 371:['precast',0xe5e5de,0xf3f2ed,0xb8b6a9,4.212,.806,.668,.366,.229,.385],
 370:['mosaic',0xe3e4db,0xd6d3ca],
 323:['mosaic',0xd0cdc1,0xe6e7db,0xa4a49b,4.417,.724,.606],
 298:['mosaic',0xebedec,0xf7f7ef,0x9f9e93,4.187,.875,.535,.177,.09,.158],
 350:['precast',0xdad8cb,0xe1e1db,0xa3a095,3.807,.762,.594],
 280:['ashlar',0xc8c2aa,0xe7ddc6,0x958c79,3.61,.677,.753],
 311:['mosaic',0xe7e6dc,0xeae9e3],
 343:['precast',0xd6dbdd,0xf2f1ec,0xa7a79f,4.64,.86,.695,.384],
 277:['mosaic',0xd2d7d7,0xdce3ea,0x829597,4.211,.831,.539],
 312:['precast',0xbdbeb4,0xdedfd4,0x999991,4.079,.803,.544,.345],
 337:['kiln',0x88675e,0xa58a7c,0x978d82,3.347,.337,.398,.254,.13,.078],
 324:['precast',0xc8c6be,0xe1e1d9,0x777772,3.86,.673,.54,.583],
 274:['precast',0xd2d6d8,0xcacdca,0x949493,4.328,.861,.441],
 293:['mosaic',0xd1d3c9,0xe1e3d7,0x9a9e96,3.935,.794,.494,.383],
 262:['kiln',0x79635c,0x948276,0xa19d96,3.916,.381,.429],
 271:['kiln',0x836a63,0x9c8b7e,0x938573,3.793,.376,.419],
 302:['precast',0xc6c6bd,0xc9c6bf],
 379:['mosaic',0xcdcbc6,0xb9b9b6,0x92928d,4.397,.843,.533],
 285:['precast',0xced0d2,0xb5b5ad,0x989995,4.319,.79,.591],
 347:['precast',0xb7b2a6,0xd1c9b9,0x75746f,4.388,.864,.58,.544,.237,.729],
 278:['precast',0xcac8c0,0xd7d2ca,0x908d80,3.61,.653,.513,.431,.235,.368],
 294:['kiln',0x927f73,0xb7bcb2,0x7c706c,3.212,.837,.682],
 284:['mosaic',0xb8b1a0,0xc8c4b6,0x786c5e,3.584,.772,.586],
 327:['precast',0xb2b4b1,0xcacdcc,0x868882,4.124,.835,.578],
 326:['precast',0xc5c5bb,0xe6e6df,0x767975,3.881,.801,.684],
 300:['precast',0xc8c7bf,0xe4e4dc,0x85827a,3.636,.827,.629],
 358:['mosaic',0xe3ded0,0xc9c4b9],
 381:['precast',0xd4c9b7,0xe3e3d4],
 320:['precast',0xc1c1be,0xe9dfd6],
 272:['mosaic',0xe2e1d4,0xe9e9de,0x8a8e8d,3.914,.857,.659,.358],
 295:['precast',0xdeeff0,0xeaf0ed,0x878c89,3.614,.84,.604],
 351:['mosaic',0xebecea,0xf6f7f1],
 304:['mosaic',0xc4c9c4,0xe5e6d8,0x8c8e85,4.062,.688,.513],
 319:['ashlar',0xd4d1c3,0xe6e4d6,0x9f9e98,3.1,.588,.655],
 299:['precast',0xc6c7bb,0xdedcd2,0x898980,4.538,.861,.563],
 555:['mosaic',0xd2d0c5,0xcecebf,0x918e86,3.903,.888,.699],
 577:['kiln',0xab6854,0xc9b4a3,0x817463],
 657:['ashlar',0xc3c2b7,0xe8ded3,0x918471],
 155:['kiln',0x976452,0xb1a58c],
 400:['precast',0xc6c5bb,0xe3e0d9],
 488:['mosaic',0xe3e9ef,0xc6c9c8],
 476:['mosaic',0xd2d3c9,0xb9b6b1],
 619:['mosaic',0xd4c6b5,0xb59176],
 679:['mosaic',0xbfbfb9,0xc6c4b7],
 702:['mosaic',0xd5d8d6,0xebebea],
 681:['mosaic',0xcec3ad,0xdddbcf],
 459:['mosaic',0xe1d8bc,0xc4bea9],
 594:['mosaic',0xdbd7c4,0xc5c1aa],
 609:['mosaic',0xdcd2bd,0xbbb39f],
 667:['mosaic',0xd1bfac,0xc4b699],
}
const finish=b=>Object.assign([...styles[b.kind]],treatments[b.sid])
const directions={N:PI,S:0,E:Q,W:-Q}
const alloys=[0x54534d,0x777972,0x979c95,0x514238,0x989383]
function sides(rings){
 const list=[]
 for(let j=0;j<rings.length;j++){
  const p=rings[j]
  for(let i=0;i<p.length;i++){
   let [x,z]=p[i],[u,v]=p[(i+1)%p.length],w=hypot(u-x,v-z)
   if(w<.012)continue
   const a=atan2(z-v,u-x)
   list.push({x:(x+u)*.5,z:(z+v)*.5,w,a,i,j})
  }
 }
 return list
}
function entry(building){
 let best=-Infinity,out=null
 const {parts,facing,sid}=building
 for(let [p,y] of parts){
  if(y>0)continue
  for(let s of sides(p)){
   if(s.j||s.w<5)continue
   const facingWeight=cos(s.a-directions[facing])
   let score=facingWeight*3.6+Math.min(s.w,31)*.078
   if(sid===332)score-=Math.abs(s.x+6.2)*.225+Math.abs(s.z+147)*.11
   if(score>best){out={...s};best=score}
  }
 }
 return out
}

export function academics(c,t){
 const {frame,owned,road,tree,bench,occlude,lampPost,lights,bicycle,polygon}=t
 const M=t.fabric||masonry(c,owned)
 const {room,wall,horizontal}=M
 const roofWork=roofKit(c,t)
 t.roofWork=roofWork
 const lawSchool=hokei(c,t,M)
 const pane=(g,a,b,y,h,d,r,blind=.96,lit=.23,bright=1)=>{
  // Attribute keys are constant on each pane. Use a distinct room for every bay.
  const color=new T.Color().setRGB(.026+blind*r(),r()<lit?.76+r()*.19:.12+r()*.52,bright*(.08+r()*.88))
  g.pane(a,b,y,h,d,room,color)
 }
 const lead=0x464841,bronze=0x5f4736,signBlue=0x163449
 function frontDoor(b,g,f,a,e,y,trim,r,primary){
  const w=e-a,h=y,clear=min(2.64,y*.695)
  const mid=(e+a)*.5,mt=b.kind==='law'||b.kind==='oldbrick'?bronze:lead
  g.panel(a,e,.053,h,-.282,'alloy',mt)
  for(let k of [-1,1]){
   const x=mid+w*.229*k
   pane(g,x-w*.207,x+w*.207,.353,clear-.12,-.214,r,.11,.88)
   g.band(x-.193*k-.031,x-.193*k+.031,.887,1.465,-.211,-.145,'alloy',0xc3b07e,.87)
  }
  g.band(a+.05,e-.05,.096,.162,-.204,.048,'alloy',0xa3a699)
  g.panel(a+.081,e-.081,.861,.904,-.198,'alloy',0xe3e5d8)
  pane(g,a+.106,e-.106,clear+.053,h-.096,-.213,r,.14,.74)
  const isOld=['oldbrick','law','letters'].includes(b.kind)
  const deep=primary?1.73:.61,m=isOld?'stone':'concrete'
  for(let x of [a-.14,e+.14]){
   g.band(x-.152,x+.152,.07,h+.23,-.07,.22,m,trim,.972)
   g.band(x-.18,x+.18,.05,.411,-.01,.261,m,0x7a7365)
  }
  g.band(a-.579,e+.579,h+.012,h+.238,-.09,deep,m,trim)
  g.band(a-.6,e+.6,h+.229,h+.289,-.104,deep+.037,'alloy',isOld?0x496b60:0x65635e)
  if(primary){
   for(let k of [-1,1]){
    f.b(mid+w*.295*k,h-.027,.66,.391,.073,.304,lights)
    if(!isOld)f.beam([mid+k*(w/2+.274),h-.04,1.31],[mid+k*(w/2+.274),h-.714,.14],.035,lead,6)
   }
   let num=String(b.no).padStart(2,'0')
   const span=min(w+.81,Math.max(1.22,b.label.length*.336)),labelY=h-.273
   f.b(mid,labelY,.141,span+.289,.451,.096,signBlue)
   f.text(b.label,mid,labelY,.195,span,.316,'#f1e6d1','transparent','serif')
   f.b(e+.527,1.531,.069,.396,.63,.13,signBlue)
   f.text(num,e+.527,1.589,.142,.332,.279,'#f7f3dc','transparent','serif')
   f.b(e+.528,1.351,.144,.264,.025,.022,0xdcba75)
   f.b(mid,.079,.34,w+.694,.109,1.711,'stone')
   f.b(mid,.141,.514,w*.744,.016,.802,0x54483a)
   const [x,z]=f.p(mid,2.38)
   c.landmarks.push({id:b.sid,no:b.no,name:b.label,x,z,yaw:f.a+PI})
  }
 }

 const legal=faculties(c,t,M,pane,frontDoor)
 const activities=activityBlocks(c,t,M,pane)
 const western=institutions(c,t,M,pane,frontDoor)
 const eastDept=researchBlocks(c,t,M,pane,frontDoor)
 function face(b,s,base,H,levels,entrance,r){
  if(legal.facade(b,s,base,H,levels,entrance,r))return
  if(activities.facade(b,s,H,r)||eastDept.facade(b,s,entrance,r)||western.facade(b,s,H,r))return
  let {kind,sid}=b
  if(sid===332&&lawSchool.facade(s,base,H,levels))return
  const {x,z,w,a,j}=s
  const g=wall(x,z,a),l=-w*.5,u=w*.5
  const f=frame(x,z,a),[skin,stone,trim,plinth,stride,ratio,glazing,reveal,sill,hood]=finish(b)
  if(w>2.457)c.screen(...f.p(0,-.466),w-1.074,a,base+(base?.04:.14),H-.066)
  const fh=(H-base)/levels,top=H>=b.roof-.001
  const historical=['law','oldbrick','ivory'].includes(kind)
  const old=['brick','slip','kiln'].includes(skin)
  const rail=kind==='balcony'||kind==='gallery'
  const curtain=kind==='curtain'
  const main=base<.05&&entrance&&hypot(entrance.x-x,entrance.z-z)<.15
  const metallic=alloys[(sid*7+s.i)%5]
  const edge=min(.77,w*.09),width=w-edge*2
  const blank=w<2.259||kind==='museum'&&(base>0||abs(sin(a))>.67&&!main)
  const count=blank?0:max(1,round(width/stride))
  const bay=width/max(count,1)
  const i0=floor((count-1)*.5)
  const plinthH=kind==='ochre'?1.163:.535
  const bottom=base<.1
  const secondary=bottom&&!main&&w>24&&r()<.57&&!j
  if(!count){
   g.panel(l,u,base,H,0,skin,stone,bottom?.646:.924,.96)
   if(bottom)g.band(l,u,.05,.529,-.034,.043,'mortar',plinth,.934,false)
   if(kind==='museum'&&w>3)for(let h=0;h<=w;h+=2.37)g.band(l+h,l+h+.063,base,H,-.018,.063,'alloy',trim,.95)
  }
  for(let k=0;k<levels&&count;k++){
   const y=base+fh*k,Y=y+fh,lower=y<.1
   const glassBand=curtain
   const fin=kind==='grid'||kind==='frame'||kind==='lab'||kind==='courtyard'
   const ledge=kind==='law'||kind==='saka'||kind==='dining'||kind==='seminar'
   let win=glassBand?.916:glazing
   if(kind==='museum'&&(k===0||k===levels-1))win=.21
   let bottomY=y+(1-win)*fh*(lower?.645:.612)
   let topY=bottomY+win*fh
   if(lower)bottomY=max(bottomY,.599)
   if(topY>Y-.173)topY=Y-.173
   const stoneFoot=kind==='physics'&&lower
   const stoneKey=stoneFoot?'precast':skin
   const surf=stoneFoot?0xbac0ba:stone
   let hasDoor=lower&&(main||secondary)&&bay>=2.242
   if(hasDoor)topY=min(Y-.35,max(2.723,topY))
   if(kind==='museum'&&main)topY=max(3.145,topY)
   const doorW=min(bay-.24,bay*.9,3.58)
   const center=-width*.5+bay*(i0+.5)
   // Continuous horizontal joints, openings in the main surface, returns
   // taper towards the glass. Geometry details cast real local shadows.
   const lowerBand=(x1,x2)=>{
    if(lower){
     let h=min(bottomY-.062,plinthH)
     if(h>.076)g.band(x1,x2,.035,h,-.052,.052,'concrete',plinth,.92,false)
     g.panel(x1,x2,y,bottomY,0,stoneKey,surf,.56,.929)
    }else g.panel(x1,x2,y,bottomY,0,stoneKey,surf,.93,.787)
   }
   if(!hasDoor)lowerBand(l,u)
   else{lowerBand(l,center-doorW*.5);lowerBand(center+doorW*.5,u)}
   g.panel(l,u,topY,Y,0,stoneKey,surf,.864,.963)
   if(!glassBand&&(kind==='band'||kind==='oldbrick'||kind==='offices'||kind==='law'))g.band(l,u,Y-.27,Y-.137,-.027,.093,'concrete',trim,.89,false)
   if((fin||ledge)&&!glassBand){
    g.band(l+.084,u-.084,topY+.028,min(Y,topY+.195),-.012,hood,'concrete',trim,.93)
    if(!lower||!hasDoor)g.band(l+.079,u-.079,bottomY-.151,bottomY+.004,-.023,sill,'concrete',trim,.913)
   }
   if(rail){
    const low=y+.09,high=y+1.039
    if(!lower&&!(sid===300&&cos(a)>.96)){
     g.band(l+.09,u-.09,y-.021,y+.144,-.039,1.164,'concrete',trim,.968)
     g.band(l+.084,u-.084,low,high,.941,1.124,'concrete',trim,.953,true,true)
     g.band(l+.029,u-.029,high,high+.047,.933,1.157,'alloy',lead)
     for(let t=.19;t<w-.1;t+=bay)g.band(l+t-.044,l+t+.044,high,Y,.847,1.014,'alloy',metallic,.96,true,true)
    }
   }
   let prev=l
   for(let i=0;i<count;i++){
    const mid=bay*(i+.5)-width*.5
    const door=i===i0&&hasDoor
    const ww=door?doorW:bay*(glassBand?.968:ratio)
    const left=mid-ww*.5,right=mid+ww*.5
    g.panel(prev,left,bottomY,topY,0,stoneKey,surf,.817,.96)
    prev=right
    if(door){
     frontDoor(b,g,f,left,right,topY,trim,r,!!main)
     g.side(left,.087,topY,-.29,.019,'concrete',trim,true,.992,.54)
     g.side(right,.087,topY,-.29,.019,'concrete',trim,false,.992,.54)
     continue
    }
    const deep=glassBand?.12:reveal
    const hKey=old?'mortar':stoneKey
    g.side(left,bottomY,topY,-deep,.005,hKey,trim,true,.94,.363)
    g.side(right,bottomY,topY,-deep,.005,hKey,trim,false,.938,.331)
    g.flat(left,right,topY,-deep,.005,hKey,trim,false,.35,.73)
    g.flat(left,right,bottomY,-deep,.004,hKey,trim,true,.84,.35)
    pane(g,left-.003,right+.003,bottomY-.002,topY+.002,-deep,r,glassBand?.66:.948,kind==='dining'?.44:.216,old?.587:1)
    if(!fin&&!ledge&&!rail&&!glassBand&&sill>.085)g.band(left-.048,right+.048,bottomY-.096,bottomY+.01,-.015,sill,'concrete',trim,.87,false)
    if((old&&historical)||kind==='ochre'){
     if(kind==='oldbrick'&&i%2===0)g.band(left-.11,right+.11,topY+.016,topY+.17,-.008,.139,'stone',trim,.973)
     if(kind==='law'&&k===levels-1)g.band(mid-.358,mid+.358,topY+.136,topY+.41,-.007,.074,'mortar',trim,.892)
    }
   }
   g.panel(prev,u,bottomY,topY,0,stoneKey,surf,.824,.96)
   if(glassBand)g.band(l+.049,u-.049,topY-.05,topY+.115,-.024,.171,'alloy',0xb3b5ac,.98,false)
   if(kind==='curtain'||kind==='saka'){
    for(let n=0;n<3;n++){
     const v=Y-.314-n*.344
     g.band(l+.203,u-.203,v,v+.068,-.016,.446,'alloy',metallic)
    }
   }
  }
  if(count&&w>=4.31){
   if(['lab','grid','frame','ivory','law','physics','courtyard','saka','museum'].includes(kind)){
    const thick=kind==='physics'?.116:kind==='grid'?.344:historical?.264:.191
    for(let i=0;i<=count;i++){
     if((kind==='law'||kind==='physics')&&i%4!==0&&i!==count)continue
     const mid=-width*.5+i*bay
     const depth=kind==='physics'?.068:kind==='frame'?.316:.189
     g.band(mid-thick*.5,mid+thick*.5,base+.034,H,-.035,depth,skin,i%2===0?stone:trim,.96)
    }
   }
   if(!j&&w>10&&r()<.702){
     let dx=r()>.5?l+.246:u-.246
     const tube=r()>.4?0x8e9083:0x81756a
     g.band(dx-.06,dx+.06,base+.163,H,-.01,.162,'alloy',tube)
     for(let k=0;k<levels;k++)g.band(dx-.092,dx+.092,base+fh*(k+.34),base+fh*(k+.34)+.077,.009,.191,'alloy',lead,.75)
   }
  }
  if(top&&![262,271,337].includes(sid)){
   let over=kind==='saka'?.947:kind==='law'?.367:kind==='gallery'?.51:.197
   g.band(l-.028,u+.028,H-.28,H+.016,-.071,over,'concrete',trim,.899)
   g.band(l,u,H-.022,H+.547,-.191,.018,skin,stone,.89,true,true)
   g.band(l-.023,u+.023,H+.535,H+.598,-.245,.077,'alloy',0x74777a,.91)
  }
 }
 function rooftop(b,r){
  if(activities.eaves(b)||roofWork.equipment(b)||b.sid===314||b.kind==='link')return
  let spans=[]
  for(let [p,base,top] of b.parts)if(top===b.roof)for(let s of sides(p))if(!s.j&&s.w>8)spans.push(s)
  if(!spans.length)return
  spans.sort((a,b)=>b.w-a.w)
  const {x,z,a,w}=spans[0],f=frame(x,z,a),H=b.roof
  const [,tint,trim]=finish(b)
  const vent=c.mat('concrete','#a4a09a')
  // Recess mechanical equipment, preserving the silhouette from pedestrian level.
  const size=min(11.78,w*.32)
  if(w>14.1&&H>10){
   const q=f.sub((r()-.5)*w*.34,-4.86)
   const h=b.kind==='oldbrick'?1.26:1.49+r()*.71
   q.b(0,H+h*.5,0,size,h,4.207,vent)
   q.b(0,H+h,.038,size+.326,.244,4.581,'iron')
   q.b(0,H+h*.54,2.129,size*.76,h*.71,.106,0x474c50)
   for(let i=0;i<6;i++)q.b(0,H+h*(.224+i*.124),2.201,size*.762,.062,.18,0x898f8f)
   if(r()<.43){
    q.cy(-size*.38,H+h+1.193,.908,.038,.063,2.427,lead,6)
    for(let k=0;k<3;k++)q.b(-size*.38,H+h+2+k*.163,.908,.866,.023,.025,0x918d83)
   }
  }
  if(w>23&&b.kind!=='oldbrick'){
   for(let k=0;k<min(6,floor(w/10));k++){
    let u=-w*.42+k*2.35
    f.b(u,H+.689,-2.194,1.918,1.219,1.567,0xaaa9a1)
    f.b(u,H+.72,-1.396,1.622,.809,.041,0x626966)
    f.cy(u,H+1.306,-2.194,.568,.568,.052,0x42474a,10)
    f.b(u,H+1.348,-2.194,1.139,.033,.083,0x929591)
    f.b(u,H+1.348,-2.194,.083,.033,1.139,0x929591)
   }
  }
 }
 for(const b of plan.buildings){
  if(b.sid===555||b.sid===664)continue // Two public levels, stairs and arcade in renais.js
  if(b.sid===692)continue // hoken.js, including exterior stair and ramp
  if(b.sid===392){innovation(c,t,M,b);rooftop(b);continue}
  if(b.sid===472||b.sid===592)continue // student affairs, modeled with courtyard
  if(b.sid===314)continue // upper east law gallery is built in hokei.js
  const r=rng(92991+b.sid*5731),front=entry(b)
  for(const [rings,y,h,n] of b.parts){
   if(b.sid===332&&rings[0].length===3)continue
   if(y<=0)c.footprint(rings,['law','offices','oldbrick','ochre','letters'].includes(b.kind)?'#c29879':'#b1afa7',b.no)
   else horizontal(rings,y,'concrete',0x888175,false)
   if(h>=b.roof-.01&&!activities.angled(b))horizontal(rings,h,'concrete',0x777775)
   for(let s of sides(rings))face(b,s,y,h,n,front,r)
  }
  if(b.sid===347)eastDept.instituteRoof(b)
  else if(b.sid!==332)rooftop(b,r)
 }
 lawSchool.finish()
 neighbours(c,t,M)
 M.finish()
 // Surveyed road axes through the engineering precinct.
 plan.roads.forEach((p,i)=>road(p,i===14?2.55:3.867,'asphalt',.028+i*.00071,'#d8d1c0'))
 road([[232,-264],[292,-269],[296,-269]],6.13,'asphalt',.048)
 road([[248,26],[258,-33],[270,-106],[280,-170],[294,-253],[307,-342],[308,-357]],7.691,'asphalt',.019,'#afa698')
 road([[242,26],[254,-38],[266,-109],[275,-172],[289,-253],[302,-343]],2.614,'paving',.022)
 road([[92,15],[93,11],[98,9],[119,12],[138,14],[166,17],[199,21],[248,26]],6.164,'asphalt',.026)
 road([[148,-100],[182,-103]],3.199,'asphalt',.044)
 road([[-81,-294],[-19,-298],[53,-307]],4.739,'asphalt',.045)
 road([[-9,-205],[-15,-244]],3.011,'paving',.047)
 road([[85,-179],[84,-199],[83,-214]],3.172,'paving',.043)
 // Ramps and lamps in the tall public passages.
 for(let [x,z,a,n] of [[31.367,-170.422,Q+A,4],[84.73,-188.57,A,2],[-11,-225,.159,4],[164.701,-102.972,Q+.04,5],[156.89,-308.483,Q+.04,2]]){
  let f=frame(x,z,a)
  for(let j=0;j<n;j++)f.b(0,n===4?4.122:3.913,(j-(n-1)*.5)*4.664,1.184,.082,.269,lights)
 }
 return {steps:lawSchool.steps,roofWork,views:[
  ['法经本馆 · 石廊',-29.83,-143.839,1.626],
  ['国际科学创新栋',113.206,-118.834,2.949,.322],
  ['工学部 · 东门',285.91,-264.71,-1.62],
  ['综合研究九号馆',160.622,-173.586,-.321,.322],
  ['综合研究二号馆 · 中庭',-26.7,-283.471,.314,.128]
 ]}
}
