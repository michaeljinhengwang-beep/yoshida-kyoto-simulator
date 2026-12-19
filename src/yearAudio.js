// Original eight-bar motif for the lunchtime duo. Offline synthesis keeps
// phase, cue length and mix identical across mobile and desktop devices.
const {sin,cos,PI,floor,min,max,exp}=Math
const scale=22050,tau=PI*2,beat=60/102
export const concertLength=32*beat
const bars=[
 [[41,52,57,60],[69,72,76,null,74,null,72,69]],
 [[43,50,59,64],[67,71,72,74,null,71,67,null]],
 [[40,50,55,59],[67,71,74,null,76,74,71,67]],
 [[45,52,60,64],[69,null,null,64,67,69,72,null]],
 [[38,48,53,57],[74,null,72,69,null,65,69,72]],
 [[43,50,53,59],[71,69,67,null,65,67,71,null]],
 [[36,47,52,55],[67,71,74,76,null,72,71,67]],
 [[36,50,52,57],[64,null,62,null,60,null,null,null]]
]
export function sessionPCM(encore=false){
 const n=Math.ceil(scale*(concertLength+1.91))
 const left=new Float32Array(n),right=new Float32Array(n)
 const synth=(midi,onset,dur,vol,pan,soft=1)=>{
  const pitch=440*2**((midi-69)/12),w=tau*pitch/scale
  const off=floor((.118+onset*beat)*scale)
  let len=min(floor(dur*beat*scale),n-off)
  const a=vol*Math.sqrt(1-pan),b=vol*Math.sqrt(pan)
  for(let j=0;j<len;j++){
   const t=j/scale,p=w*j
   const body=.852*sin(p)+.201*sin(p*1.00371+.31)
   const tine=sin(2.0015*p)*.297+sin(p*3.005)*.101+sin(p*5.015+.13)*.044
   const atk=(1-exp(-t*(soft?124:46)))*min(1,(len-j)/(scale*.146))
   const v=(body*exp(-t*(soft?2.11:1.72))+tine*exp(-t*7.41))*atk
   left[off+j]+=v*a;right[off+j]+=v*b
  }
 }
 for(const [j,[chord,notes]] of bars.entries()){
  const start=j*4
  synth(chord[0],start,3.18,.159,.493,0)
  if(j!==7)synth(chord[0]+7,start+2.36,1.73,.093,.397,0)
  for(const [k,key] of chord.slice(1).entries()){
   synth(key,start+.023*(k+1),3.147,.079,.28+.191*k,0)
   if(j<7)synth(key,start+2.514+.017*k,1.472,.062,.43+.137*k)
  }
  for(const [i,note] of notes.entries())if(note){
   const lead=start+i*.5+(i%2?.038:0)
   synth(note,lead,1.45+(notes[i+1]?0:1.89),i%2?.133:.171,.638)
   if(encore&&j>=4&&i%2===0)synth(note-12,lead+.071,1.694,.072,.227)
  }
 }
 // Last three beats quote the chime the two students built.
 for(let j=0;j<3;j++)synth([76,79,84][j],29+j,2.1,.094,.282)
 for(let i=0;i<n;i++){
  if(i>=4671){left[i]+=right[i-4671]*.125;right[i]+=left[i-4547]*.131}
  if(i>=1682){left[i]+=left[i-1682]*.151;right[i]+=right[i-1524]*.143}
  left[i]=Math.tanh(left[i]*1.21);right[i]=Math.tanh(right[i]*1.21)
 }
 return [left,right]
}
function riverPCM(){
 let seed=689318
 const rand=()=>((seed=Math.imul(16807,seed)>>>0)/2147483648-1)
 const n=scale*7
 return [0,1].map(s=>{
  const a=new Float32Array(n)
  let low=0,high=0,surf=0
  for(let i=0;i<n;i++){
   const v=rand(),x=i/n*tau
   low+=(v-low)*.083;high+=(v-high)*.397;surf+=(low-surf)*.021
   const ripples=.017*sin(x*5+s)+.03*cos(x*7.0)
   a[i]=((high-low)*(.144+ripples)+(low-surf)*.397)*min(1,i*.014,(n-i)*.014)
  }
  for(let k=0;k<83;k++){
   const at=floor((rand()+1)*n*.48),h=(rand()+1)*390+481
   for(let i=0;i<3624;i++){
    const u=i/scale
    a[at+i]+=.026*sin(tau*h*u*(1+u*.885))*min(1,i/137)*exp(-41*u)
   }
  }
  return a
 })
}
let context,water,note
const cache=new Map()
function ready(){
 const Audio=globalThis.AudioContext||globalThis.webkitAudioContext
 if(!Audio)return
 try{
  context??=new Audio()
  if(context.state==='suspended')context.resume()?.catch(()=>{})
  return true
 }catch{return false}
}
function sample(name,factory,volume,loop=false){
 if(!ready())return
 let buffer=cache.get(name)
 if(!buffer){
  const pcm=factory()
  buffer=context.createBuffer(2,pcm[0].length,scale)
  pcm.forEach((a,i)=>buffer.copyToChannel(a,i))
  cache.set(name,buffer)
 }
 const node=context.createBufferSource(),out=context.createGain()
 node.buffer=buffer;node.loop=loop
 node.connect(out);out.connect(context.destination)
 node.onended=()=>{node.disconnect();out.disconnect()}
 out.gain.value=volume;node.start()
 return {node,gain:out.gain}
}
function hush(n){
 if(!n)return
 try{n.gain.setTargetAtTime(.00001,context.currentTime,.058);n.node.stop(context.currentTime+.33)}catch{}
}
export function playDuo(encore=false){
 stopDuo()
 note=sample(encore?'concert':'lunch',()=>sessionPCM(encore),.41)
 return !!note
}
export function duoGain(g){
 if(note)note.gain.setTargetAtTime(.41*g,context.currentTime,.068)
}
export function stopDuo(){hush(note);note=null}
let previous=-1
export function stream(distance){
 if(!(distance>=0)){
  hush(water);water=null;previous=-1;return
 }
 if(!water)water=sample('bank',riverPCM,.001,true)
 const v=.218+.832*exp(-.133*distance)
 if(water&&Math.abs(v-previous)>.009){
  water.gain.setTargetAtTime(v,context.currentTime,.27);previous=v
 }
}
if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{
 if(document.hidden){stopDuo();stream(-1)}
})

export function courtSound(kind,gain){
 sample('ball'+kind,()=>{
  const a=new Float32Array(Math.floor(scale*.364))
  let rnd=66791,prior=0
  for(let i=0;i<a.length;i++){
   const t=i/scale
   rnd=(Math.imul(1664525,rnd)+1013904223)>>>0
   const n=rnd/2147483648-1
   prior=prior*.62+n*.38
   const hit=sin(tau*(84*t+.54*(1-exp(-76*t))))*exp(-18*t)
   let value=.685*hit+.13*sin(tau*162.6*t)*exp(-36*t)+.41*prior*exp(-54*t)
   if(kind==='catch')value=.323*hit+.694*prior*exp(-36*t)
   if(kind==='rim')value=hit*.35+.136*sin(tau*t*452)*exp(-9*t)+.129*sin(tau*t*924)*exp(-12*t)
   if(kind==='net')value=(n-prior)*.193*exp(-14*t)*(1-exp(-103*t))*(1.25+.78*cos(139*t))
   a[i]=value*(1-exp(-720*t))*min(1,(a.length-i)/332)
  }
  return [a,a]
 },gain*.596)
}
