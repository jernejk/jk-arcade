// No registry or URL-derived import paths. Consume the invitation once, before
// any optional requests. Reload, install and ordinary links get the public game.
export function takeVisit(url,replace){
 const exact=url.search==='?preview=crescent-court';
 const entry=exact&&(url.hash==='#moon'||url.hash==='#tour-moon');
 const lunar=/^#(?:tour-)?moon/.test(url.hash);
 if(!lunar&&!url.searchParams.has('preview'))return null;
 const clean=new URL(url);
 clean.searchParams.delete('preview');
 if(lunar)clean.hash='';
 try{replace(clean.href)}catch{return null}
 return entry?(url.hash==='#moon'?'race':'tour'):null;
}

export async function openVisit(){
 const kind=takeVisit(new URL(location.href),url=>history.replaceState(history.state,'',url));
 if(!kind)return null;
 const address=location.href;
 const {createVisit}=await import('./moon-visit.mjs');
 // The user may already have followed an ordinary fragment during the load.
 return location.href===address?createVisit(kind):null;
}
