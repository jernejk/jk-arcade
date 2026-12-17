// An original fan-staged road, not a film-frame reconstruction. Distances are
// fractions of the measured spline and bind all art, cameras and story cues.
export const doomMarks={arrival:.023,portal:.092,sokovia:.207,warning:.305,
 airport:.392,wakanda:.511,thanos:.606,snap:.626,slab:.698,aftermath:.815,van:.94,end:.983};
const m=doomMarks;
export const doomRoute=['doom','Highway to Doom','Infinity War · Lap 1',
 'Fly from the Battle of New York to the Snap and the first spark of Endgame',
 '100d21 554672 eea77d 2b2a46 142837 8fead8',[
 [0,0,37,31],[-31,-212,46,29],[-120,-449,49,31],[-74,-660,56,30],
 [95,-868,76,31],[333,-1002,102,30],[581,-1045,111,29],
 [831,-958,97,31],[1062,-787,81,31],[1258,-563,70,32],
 [1349,-302,58,32],[1364,-43,66,31],[1309,206,83,28],
 [1186,429,103,28],[1011,600,101,28],[836,711,87,29],
 [635,785,62,28],[420,825,33,28],[202,798,21,29],
 [25,674,30,30],[-78,489,37,31],[-103,274,34,31],[-64,111,37,31]
 ],true];
export const doomChapters=[
 {at:m.arrival,title:'01 · The Avengers assemble',hint:'New York. Six heroes become a team while the city looks up.',travel:true,side:32,y:15,pull:100},
 {at:m.portal,title:'02 · The sky opens',hint:'A portal hangs over Manhattan. Look up as the road carries you beneath it.',side:0,y:48,pull:103},
 {at:m.sokovia,title:'03 · A city rises',hint:'Ultron lifts Sokovia. The stone below the rooftops is no longer connected to the ground.',side:-55,y:72,pull:118},
 {at:m.warning,title:'04 · Tony sees a warning',hint:'The broken shield is a vision of what could happen, not a memory.',side:28,y:14,pull:85},
 {at:m.airport,title:'05 · The airport divide',hint:'Two teams face each other across the runway. The Avengers are no longer united.',side:5,y:17,pull:118},
 {at:m.wakanda,title:'06 · Wakanda holds the line',hint:'The shields glow through the trees as the road climbs into the hills.',side:-36,y:25,pull:98},
 {at:m.thanos,title:'07 · Thanos raises the Gauntlet',hint:'Six lights. One decision. The Titan turns toward the road.',side:-30,y:23,pull:81},
 {at:m.snap,title:'08 · The Snap',hint:'The sound drops out. Half of all life is gone.',travel:true,side:-19,y:17,pull:72},
 {at:m.slab-.016,title:'09 · Wanda turns to dust',hint:'Fan staging: Vision remains on the slab. The road dives underneath with no cut.',travel:true,side:0,y:34,pull:100},
 {at:m.aftermath,title:'10 · Five years later',hint:'The same skyline, fewer lights, and one train alone.',travel:true,side:23,y:29,pull:125},
 {at:m.van,title:'11 · The first spark of Endgame',hint:'Scott returns. The van turns the quiet road into a possibility.',side:28,y:17,pull:106},
 {at:m.end,title:'12 · A new hope',hint:'The time-heist idea is born. End of Lap 1.',travel:true,side:0,y:12,pull:76}
];
export const doomReveals=[
 {id:'assembly',at:m.arrival,side:32,height:12,enter:101,exit:14,drift:2.3,blend:.80},
 {id:'portal',at:m.portal,side:0,height:57,enter:154,exit:25,drift:3,blend:.92},
 {id:'sokovia',at:m.sokovia,side:-67,height:67,enter:184,exit:20,drift:3,blend:.90},
 {id:'thanos',at:m.thanos,side:-31,height:21,enter:98,exit:23,drift:2.8,blend:.93},
 {id:'underpass',at:m.slab,side:0,height:38,enter:152,exit:7,drift:0,blend:.97,lift:20},
 {id:'after',at:m.aftermath,side:23,height:16,enter:128,exit:15,drift:2.5,blend:.56},
 {id:'van',at:m.van,side:27,height:14,enter:105,exit:12,drift:2.2,blend:.86}
];
export function doomViews(base){
 return doomChapters.map(s=>{
  const f=base.point(s.at);
  const offset=(x,y,z)=>f.p.clone().addScaledVector(f.right,x).addScaledVector(f.forward,z).addScaledVector(f.up,y).toArray();
  return {...s,eye:offset(s.side*.17+5,15,-s.pull),end:offset(s.side*.17-3,12,-s.pull*.63),
   look:offset(s.side,s.y,2),fov:52,portraitFov:61};
 });
}
// Across the Snap, hold one composition on the actual Gauntlet long enough
// to see the gesture, then hand back to the continuous underpass travel shot.
export function doomHeroShot(course,s){
 const p=s/course.length,begin=m.thanos-.011,end=m.snap+.011;
 if(p<begin||p>=end)return null;
 const f=course.point(m.thanos+.006);
 const p0=(p-begin)/(end-begin);
 const offset=(x,y,z)=>f.p.clone().addScaledVector(f.right,x).addScaledVector(f.forward,z).addScaledVector(f.up,y).toArray();
 return {t:p0,eye:offset(-2,12,-67),end:offset(-11,14,-52),
  look:offset(-31,22,0),fov:48,portraitFov:58};
}
export function doomBeat(s,length){
 const p=s/length;
 if(p>=m.snap&&p<m.slab+.025)return 'snap';
 if(p>=m.slab+.025&&p<m.van-.012)return 'after';
 if(p>=m.van-.012)return 'hope';
 return 'rise';
}
