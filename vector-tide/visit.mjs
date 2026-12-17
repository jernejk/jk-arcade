// Old playtest links remain bookmarks for the now-public course.
export function upgradeCrescentLink(url,replace){
 if(url.search!=='?preview=crescent-court')return false;
 const clean=new URL(url);
 clean.search='';
 try{replace(clean.href);return true}catch{return false}
}
