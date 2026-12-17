// Old playtest links remain bookmarks for the now-public course.
export function upgradeCrescentLink(url,replace){
 if(url.search!=='?preview=crescent-court')return false;
 const clean=new URL(url);
 clean.search='';
 try{replace(clean.href);return true}catch{return false}
}

// Explicit opt-in to the scenic-only story circuit. Not an authentication
// boundary. Do not retain the flag in history, bookmarks or public storage.
export function takeDoomVisit(url,replace){
 if(url.search!=='?preview=highway-to-doom'||url.hash!=='#tour-doom')return false;
 const clean=new URL(url);clean.search='';clean.hash='';
 try{replace(clean.href);return true}catch{return false}
}
export async function openDoomVisit(url,replace){
 if(!takeDoomVisit(url,replace))return null;
 const address=location.href;
 const {createDoomVisit}=await import('./doom-visit.mjs');
 return location.href===address?createDoomVisit():null;
}
