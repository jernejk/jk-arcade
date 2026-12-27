// Stories are Scenic-only rides with their own score and controls. Each one
// loads when it is opened, so the racing game never waits for its art.
export const stories=Object.freeze([
 Object.freeze({id:'doom',name:'Highway to Doom',region:'Unofficial fan tribute · 3 laps',
  detail:'A time heist, a fractured future and 32 chapters. Sit back, or drag to steer.',
  poster:'./story-doom.jpg',spoilers:'Show Doomsday film spoilers',
  sketch:Object.freeze({href:'../highway-to-doom/',label:'Play the original Lap One sketch'}),
  load:async spoilers=>(await import('./doom-visit.mjs')).createDoomVisit(spoilers)})
]);
// The address also says whether the visitor asked for the spoilers of a film.
export const storyHash=(id,spoilers=false)=>'#story-'+id+(spoilers?'-spoilers':'');
export const spoilersAt=url=>stories.some(story=>story.spoilers&&url.hash===storyHash(story.id,true));
export const storyAt=url=>stories.find(story=>url.hash===storyHash(story.id)||story.spoilers&&url.hash===storyHash(story.id,true))??null;

// Everything that once needed a preview address is public now. Old invitations
// stay good as bookmarks and open the same place.
export function publicLink(url){
 const clean=new URL(url);clean.search='';
 if(url.search==='?preview=crescent-court')return clean;
 if(url.search==='?preview=highway-to-doom'){clean.hash=storyHash('doom');return clean}
 if(url.search==='?preview'||url.search==='?preview=all'){clean.hash=url.hash||'#stories';return clean}
 return url;
}
