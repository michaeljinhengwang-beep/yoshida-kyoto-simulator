import {unzlibSync} from 'three/addons/libs/fflate.module.js'
// Decode just the active district. Avoid spreading an encoded block into many JS numbers.
export function unpack(raw){
 if(Uint8Array.fromBase64)return unzlibSync(Uint8Array.fromBase64(raw))
 const s=atob(raw),b=new Uint8Array(s.length)
 for(let j=0;j<s.length;++j)b[j]=s.charCodeAt(j)
 return unzlibSync(b)
}
export function delta(a,stride){for(let j=stride;j<a.length;j++)a[j]+=a[j-stride];return a}
