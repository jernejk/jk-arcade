// Stories are Scenic-only rides with their own score and controls. Each one
// loads when it is opened, so the racing game never waits for its art.
export const stories=Object.freeze([
 Object.freeze({id:'doom',name:'Highway to Doom',region:'Unofficial fan tribute · 3 laps',
  detail:'A time heist, a fractured future and 31 chapters. Sit back, or drag to steer.',
  poster:'./story-doom.jpg',
  sketch:Object.freeze({href:'../highway-to-doom/',label:'Play the original Lap One sketch'}),
  load:async()=>(await import('./doom-visit.mjs')).createDoomVisit()})
]);
export const storyHash=id=>'#story-'+id;
export const storyAt=url=>stories.find(story=>url.hash===storyHash(story.id))??null;

// Everything that once needed a preview address is public now. Old invitations
// stay good as bookmarks and open the same place.
export function publicLink(url){
 const clean=new URL(url);clean.search='';
 if(url.search==='?preview=crescent-court')return clean;
 if(url.search==='?preview=highway-to-doom'){clean.hash=storyHash('doom');return clean}
 if(url.search==='?preview'||url.search==='?preview=all'){clean.hash=url.hash||'#stories';return clean}
 return url;
}
