import assert from 'node:assert/strict'
import {initStudy,classesAt,studyDay,studyReport,studyView,studyAction} from '../src/electiveStudy.js'
const current=()=>({d:0,time:540,energy:88,stats:{fitness:38},flags:{helpRiku:true,helped:true,dry:true,sign:'钟楼',partner:'白石澪',photoQuality:3},path:'court',scope:'area'})
const s=current()
let last,finish,records=0
const btn=(code,inner,css)=>'<button type="button" class="'+css+'" data-e="'+code+'">'+inner+'</button>'
const ctx={
 ui:{},btn,tip(){},save(){},go(tab){assert.equal(tab,'learn')},refresh(){},
 finishCourse(id,score){finish={id,score}},
 done(title,summary,minutes,effects,place){last={title,summary,minutes,effects,place};records++}
}
function html(){
 const markup=studyView(s,ctx)
 assert.doesNotMatch(markup,/undefined|NaN|<script/i)
 return markup
}
function click(code,external=false){
 if(!external)assert.ok(html().includes('data-e="learn:'+code+'"'),'Missing button '+code+' on '+ctx.ui.study?.id)
 assert.equal(studyAction(s,code,ctx),true)
 html()
}
function lab(id,ops,minimum=0){
 click('course:'+id,true)
 assert.ok(!html().includes('learn:submit:'))
 const count=records
 for(const op of ops)click('work:'+op)
 click('submit:'+id)
 assert.equal(records,count+1)
 assert.equal(finish.id,id)
 assert.ok(finish.score>=minimum&&finish.score<=100,id+': '+finish.score+' '+last.summary)
 assert.ok(last.minutes>0)
 assert.ok(['gym','hall'].includes(last.place))
 // The same button cannot give credit twice on a delayed second tap.
 assert.equal(studyAction(s,'submit:'+id,ctx),false)
 assert.equal(records,count+1)
}
initStudy(s)
assert.equal(classesAt(s,2).length,0)
assert.deepEqual(classesAt(s,3).map(x=>x.id),['group'])
click('select')
for(const id of ['econ','sound','sound','econ','design','sport','psych','cs','social','lit','photo'])click('toggle:'+id)
assert.equal(s.study.selected.length,7)
assert.deepEqual(classesAt(s,1).map(x=>x.id),['seminar','cs','econ'])
assert.deepEqual(classesAt(s,3).map(x=>x.at),[540,645,810])
assert.deepEqual(classesAt(s,3).map(x=>x.code),['learn:course:group','learn:course:social','learn:course:sport'])
click('course:group',true)
for(const op of ['a:1','b:1','c:0'])click('work:'+op)
assert.ok(!html().includes('learn:submit:'))
studyDay(s,ctx)
lab('psych',['a:2','b:1'],100)
assert.equal(last.effects.talk,3)
s.time=900
lab('photo',['lens:1','shift:1','shift:1','ev:1'],95)
s.d=1;s.time=540
lab('seminar',['a:0','b:0','c:1'],100)
assert.equal(last.minutes,90)
assert.equal(s.study.attendance.seminar,true)
s.time=645
lab('cs',['b:0','c:1'],100)
s.time=810
lab('econ',['capture','price:1','price:1','helpers:1','capture'],95)
assert.equal(s.study.works.econ.details.income,13800)
assert.equal(s.study.attendance.econ,true)
s.time=920
lab('sound',['listen','pos:1','clip:0','clip:1','clip:2','preview'],100)
assert.equal(s.study.attendance.sound,undefined)
assert.equal(last.effects.creative,2)
s.d=2;s.time=720
const game=['pick','pass:1','shoot','next','swap','pass:2','shoot','next','pick','coach','shoot','next','pick','pass:2','shoot']
lab('sport',game,75)
const great=structuredClone(s.study.team)
assert.ok(great.won&&great.delegated&&great.shared)
assert.equal(great.last,'小野')
assert.equal(great.trace.length,4)
assert.equal(last.minutes,40)
assert.equal(s.study.attendance.sport,undefined)
assert.equal(last.place,'gym')
s.d=3;s.time=540;s.flags.wed='practice'
lab('group',['a:2','b:2','c:0'],100)
s.time=645
lab('social',['line:0','line:1','line:3','b:1'],100)
s.time=810
lab('sport',['shoot','next','shoot','next','shoot','next','shoot'])
assert.equal(s.study.attendance.sport,true)
assert.ok(!s.study.team.won&&!s.study.team.shared)
assert.ok(s.study.team.points[0]<great.points[0])
assert.equal(last.minutes,90)
s.time=905
lab('design',['eye:1','pole:2',...Array(8).fill('height:1'),'eye:0'],100)
s.d=4;s.time=540
lab('lit',['line:1','line:0','line:2'],100)
for(const d of [5,6,7])assert.deepEqual(classesAt(s,d),[])
const a=studyReport(s)
assert.equal(a.passed+a.failed,11)
assert.equal(a.failed,0)
assert.ok(a.average>93)
assert.deepEqual(studyReport(JSON.parse(JSON.stringify(s))),a)
console.log('Week one classes and interventions passed.',a,'Team and solo:',great.points,s.study.team.points)
