import icons from './campusIcons.js'
// Same in-engine mesh on the contact list, around campus and in conversations.
export function portrait(id){
 const icon=icons[id]
 return icon?'<svg class="ep-portrait" viewBox="0 0 142 142" aria-hidden="true" style="border-radius:50%;overflow:hidden"><image width="142" height="142" href="data:image/webp;base64,'+icon+'"/></svg>':''
}
