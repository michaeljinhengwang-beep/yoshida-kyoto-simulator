// Common marks, controls and display helpers. No global input listeners:
 // the campus shell owns keyboard, touch, save and time advancement.
export const money=n=>(n<0?'−':'')+'¥'+Math.abs(n).toLocaleString('en-US')
export const minute=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
export const dayName=n=>'周'+('一二三四五六日'[n%7]||'一')
export const cap=(n,a,b)=>Math.min(b,Math.max(a,n))
export const safe=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const pts=(x,y)=>x+','+y
export const svg=(w,h,xml,name='示意图')=>'<svg class="els-diagram" viewBox="0 0 '+w+' '+h+'" aria-label="'+safe(name)+'" role="img" xmlns="http://www.w3.org/2000/svg">'+xml+'</svg>'
export const label=(x,y,t,fill='#164945',size=13,align='middle')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+fill+'" text-anchor="'+align+'" font-weight="600">'+safe(t)+'</text>'
const pen={
 econ:'M3 21V4M3 21H22M7 17V13M12 17V10M17 17V6M4 9L11 5L15 6L21 2',
 sound:'M2 10V15M6 6V19M10 3V21M14 8V17M18 5V19M22 10V15',
 sport:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M5 5l14 14M5 19 19 5M2 10q9 2 12-8M10 22q2-10 12-12',
 design:'M3 4h18v16H3zM9 4v6m0 4v6m0-6h6m3 0h3M5 9h2M13 8h4M15 6l2 2-2 2',
 psych:'M2 12q10-15 20 0-10 15-20 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 cs:'M7 6l-5 6 5 6M17 6l5 6-5 6M14 3l-4 18',
 photo:'M2 7h5l2-3h6l2 3h5v13H2Z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0M18 9h1',
 lit:'M3 5q5-3 9 0 4-3 9 0v15q-4-3-9 0-4-3-9 0zM12 5v15M6 9h3M6 12h3M15 9h3',
 social:'M9 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0M12 20c0-9-10-9-10 0M21 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 20c0-7-5-9-9-5',
 seminar:'M3 21V4h15v5M3 20h12v-2M7 8h6M7 12h3M21 7l-7 7-1 4 4-1 6-7z',
 group:'M2 4h20v13H2zM12 17v5M7 22h10M6 12l3-3 4 3 4-5',
 seat:'M6 11V3h12v8M4 11h16v5H4zM6 16v5m12-5v5',
 plus:'M4 12h16M12 4v16',minus:'M4 12h16',tick:'M4 12l6 6L21 5',back:'M14 5l-7 7 7 7',next:'M9 5l7 7-7 7',ear:'M4 12a8 8 0 1 1 14 5q-3 7-7 3M8 11q1-6 6-3t-2 7',
 play:'M7 4l13 8-13 8z',swap:'M3 7h17l-3-3M21 17H4l3 3'
}
export const icon=id=>'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"><path d="'+(pen[id]||pen.seminar)+'"/></svg>'
export function pills(b,op,options,selected){
 return '<div class="els-pills">'+options.map((label,i)=>b(op+':'+i,label,i===selected?'picked':'')).join('')+'</div>'
}
export function dial(b,op,name,value){
 return '<div class="els-dial"><small>'+name+'</small><div>'+
  b(op+':-1',icon('minus')+'<span class="els-sr">减少'+name+'</span>','knob')+
  '<strong>'+value+'</strong>'+b(op+':1',icon('plus')+'<span class="els-sr">增加'+name+'</span>','knob')+'</div></div>'
}
export const note=(title,words,kind='')=>'<div class="els-note '+kind+'"><strong>'+safe(title)+'</strong>'+safe(words)+'</div>'
export const section=(title,caption='')=>'<div class="els-row"><b>'+title+'</b><small>'+caption+'</small></div>'
export const bars=(values)=>'<div class="els-bars">'+values.map(([label,num,kind])=>'<div class="'+(kind||'')+'"><small>'+label+'</small><strong>'+num+'</strong></div>').join('')+'</div>'
