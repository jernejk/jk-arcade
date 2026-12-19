import {doomMarks} from './route-doom.mjs';

const scores = {
  // Original motifs for the Doom scenic visit, not film recordings. The
  // motif loses its pulse at the Snap and returns one interval brighter.
  doomrise: {
    bpm: 124, swing:.045,
    chords:[[36,48,55,60,63],[39,51,58,63,67],[32,48,55,60,67],[34,50,57,62,65]],
    melody:[[[0,60,2],[4,67,3],[8,70,2],[12,67,3]],[[0,63,3],[5,67,2],[9,74,4]],
      [[0,60,4],[6,63,2],[8,67,3],[13,72,2]],[[0,62,3],[5,65,3],[10,67,5]]],
  },
  doomsnap: {
    bpm:72,swing:0,
    chords:[[29,41,48,53,56],[29,41,46,50,56],[26,38,45,50,53],[29,41,46,53,55]],
    melody:[[],[[10,56,5]],[],[[9,53,5]]],
  },
  doomafter: {
    bpm:86,swing:.017,
    chords:[[36,48,51,55,58],[32,44,51,55,60],[29,41,48,55,57],[34,46,53,57,60]],
    melody:[[[0,60,7],[11,55,4]],[[3,55,6]],[[2,57,7],[11,60,3]],[[8,58,7]]],
  },
  doomhope: {
    bpm:113,swing:0,
    chords:[[36,48,55,60,64],[33,45,52,57,60],[29,41,48,53,57],[31,43,50,55,62]],
    melody:[[[0,60,2],[4,67,3],[8,72,2],[12,67,3]],[[0,64,3],[5,69,2],[9,72,4]],
      [[0,60,4],[6,65,2],[8,69,3],[13,72,2]],[[0,62,3],[5,67,3],[10,74,5]]],
  },
}

// The keyboard plays the same falling answer at the first crossing and
// over the empty viaduct. The reprise moves the third up a semitone.
scores.doomrise.arrange=({s,bar,chord,root,side,drum,note,harmony,hook})=>{
 const thin=bar%8>=6;
 if(!s){
  harmony('choir',14,.045);
  note('bass',root,7,.115);
 }
 if(!thin&&(s===0||s===9))drum('kick',.16,.78);
 if(!thin&&(s===5||s===13))drum('tom',.073,s===5?1.3:.85,side);
 if(s===9)note('bass',root+7,5,.085);
 if(bar%8>=2&&!(s%2))note('tine',chord[[2,4,3,4][s/2%4]],1.6,.047,side);
 hook(thin?'tine':'brass',.095,-.14);
};
const ease=(p,a,b)=>{
 const t=Math.max(0,Math.min(1,(p-a)/(b-a)));
 return t*t*(3-2*t);
};

// The shield valley grows underneath the same 104 BPM motif. Use the
// local synth's tom/iron/tine voices and the 3+3+2 hand-drum feel already
// associated with the Wakanda circuit; do not switch to its recording.
// The rise from p=.405 to .504 is about 16 seconds at Scenic cruise.
const valleyDrums=p=>ease(p,.405,.504)*(1-ease(p,.553,.594));
scores.doomrift={
 ...scores.doomrise,bpm:104,
 chords:[[32,44,51,59,63],[36,48,55,58,63],[31,46,50,55,61],[29,41,48,56,60]],
 arrange({s,bar,chord,root,side,note,drum,harmony,hook,progress}){
  const valley=Number.isFinite(progress)?valleyDrums(progress):0;
  if(!s)harmony('choir',12,.051);
  if(s===0||s===6||s===10){
   drum('tom',.16-valley*.056,s===6?1.14:.67,side);
   note('bass',root+(s===10?7:0),2.75,.135);
  }
  if(s===3||s===13)drum('iron',.054,.66,side);
  hook('beam',.069,-.25);
  if(valley<=.002)return;
  // Low lead followed by syncopated upper answers and small shaker strokes.
  // The negative space stays between phrases; louder is not the only change.
  if(s===0||s===7||s===11)drum('tom',valley*(s===0?.263:.151),s===0?.69:s===7?.81:.87);
  if(s===3||s===6||s===10||s===13||s===15&&bar%2===1)
   drum('tom',valley*(s===6?.219:.142),s===6?1.32:s===13?1.22:1.09,side);
  if(s===2||s===5||s===9||s===14)drum('hat',valley*(s===9?.063:.047),.86,side);
  if(s===2||s===9)note('tine',chord[s===2?3:2]+12,1.43,valley*.063,side,0,.024);
 }
};
scores.doomdefence={
 ...scores.doomrise,bpm:136,
 arrange({s,chord,root,side,note,drum,harmony,hook}){
  if(!s)harmony('bloom',12,.058);
  if(s===0||s===3||s===8||s===11)drum('tom',.13,s===0?.9:1.37,side);
  if(s%4===0)note('bass',root,2.3,.11);
  if(s%4===2)note('tine',chord[s===6?4:3]+12,1.6,.063,side);
  hook('brass',.089,-.13);
 }
};
scores.doomtitan={
 ...scores.doomrise,bpm:72,
 arrange({s,root,drum,note}){
  if(!s||s===8){
   drum('kick',.21,.72);
   note('bass',root,7,.16);
   note('choir',root+13,7,.05);
  }
  if(s===2||s===10)drum('tom',.085,.65);
 }
};
scores.doomhold={...scores.doomtitan,arrange(){}};
scores.doomdeep={...scores.doomtitan,arrange(){}};
scores.doomsnap.arrange=({s,bar,root,note,hook})=>{
 if(bar>0&&s===7)note('choir',root+12,6,.035);
 hook('glass',.029,-.15);
};
scores.doomafter.arrange=({s,root,note,harmony,hook})=>{
 if(!s)harmony('choir',14,.038);
 if(s===2)note('bass',root,8,.071);
 hook('tine',.072,0);
};
scores.doomhope.arrange=({s,bar,root,chord,side,note,drum,harmony,hook})=>{
 if(s===0||s===9)drum('kick',.16,.98);
 if(!s){harmony('bloom',14,.057);note('bass',root,6,.135)}
 if(s===9)note('bass',root+7,5,.094);
 if(s===4||s===12)drum('snap',.092,1.1);
 if(bar&&s%2===0)note('tine',chord[[2,3,4,3][s/2%4]]+12,1.41,.068,side);
 hook('glass',.115,-.09);
};

// Lap 2 arranges the same shape in reverse: muted keys, off-beat pulse
// and an unresolved chord at the mountain. Keep this separate from Lap 1.
scores.doomheist={
 ...scores.doomhope,bpm:104,
 chords:[[33,45,52,57,60],[29,41,48,53,57],[36,48,55,60,63],[31,43,50,55,58]],
 melody:[[[1,72,2],[5,67,2],[10,64,3],[14,60,1]],[[1,69,3],[6,65,2],[11,60,4]],[[1,67,3],[7,63,3],[12,60,2]],[[1,62,4],[10,58,4]]],
 arrange({s,root,chord,side,note,drum,harmony,hook}){
  if(s===0){harmony('glass',14,.043);note('bass',root,8,.1)}
  if(s===3||s===11)drum('tom',.11,.52,side);
  if(s%4===2)note('tine',chord[(s>>2)+1]+12,1.4,.041,side);
  hook('glass',.073,-.11);
 }
};
scores.doomrecognition={
 ...scores.doomsnap,bpm:66,
 chords:[[29,41,48,53,56],[28,40,47,52,55],[29,41,48,53,56],[28,40,47,52,55]],
 melody:[[[1,72,4],[10,67,4]],[[4,63,5]],[[1,60,8]],[]],
 arrange({s,root,note,harmony,hook}){
  if(!s){harmony('choir',15,.07);note('bass',root,12,.104);}
  hook('tine',.071,-.14);
 }
};

// The motif grows a backbeat, then resolves into a still, low note at
// Tony's choice. Lap 3 recasts the phrase as a slow, descending answer.
scores.doombattle={...scores.doomdefence,bpm:133, chords:[[33,45,52,57,60],[29,41,48,53,57],[31,43,50,55,58],[28,40,47,52,56]]};
scores.doomlaststand={...scores.doomrecognition,bpm:81,arrange({s,root,side,note,harmony,hook}){
 if(!s){harmony('choir',14,.061);note('bass',root,8,.12);}
 if(s===7||s===11)note('tine',root+31,1.8,.04,side);
 hook('beam',.074,-.14);
}};
scores.doomsacrifice={...scores.doomsnap,bpm:62};
scores.doombranches={...scores.doomheist,bpm:91,
 chords:[[33,45,52,57,60],[28,40,47,52,55],[29,41,48,53,57],[36,48,55,60,64]]};
scores.doomsplit={...scores.doomrift,bpm:82};
scores.doomdominion={...scores.doomtitan,bpm:76};
scores.doomthrone={...scores.doomrecognition,bpm:60};

// Effects run on the native, separately muted SFX bus. A real crossing
// fires each accent once. No timers survive a pause or a chapter seek.
const cues={
 titanReveal({tone,sweep}){
  // One impact: a short dark-brass strike and its simultaneous air transient.
  tone('brass',151,53,.42,.19,0,.008,.19);
  sweep(2700,185,.2,.10,.013);
 },
 rally({tone,chime}){tone('brass',110,165,.58,.116,0,.07,.69);chime([60,64,67],.12,.3,.067,'bloom');},
 pass({tone,sweep}){tone('tine',587,881,.23,.09,0,.04,.09);sweep(440,1580,.24,.06,.28);},
 mjolnir({tone,sweep}){tone('brass',81,159,.49,.17,0,.02,.88);sweep(4800,210,.86,.17,.008);},
 ironsnap({tone,sweep,chime}){sweep(6300,650,.12,.17,.008);tone('bass',119,28,1.94,.155,.02,.08,.31);chime([72,67,64],.31,1.2,.07,'glass');},
 roots({sweep,chime}){sweep(130,2030,1.7,.07,.79);chime([60,67,71,76],.18,.86,.058,'glass');},
 branch({sweep,chime}){sweep(880,220,.83,.074,.23);chime([72,65,58],.14,.48,.064,'glass');},
 break({tone,sweep}){tone('bass',153,48,1.31,.113,.02,.11,.53);sweep(4500,620,.32,.115,.06);},
 edict:lift(1),
 echo({chime}){chime([65,60,56],.22,1.1,.066,'glass');},
 ascend({tone,chime}){tone('bloom',165,258,1.52,.075,.04,.91,.38);chime([48,55,58],.18,.62,.092,'tine');},
 crown({tone,chime}){tone('bass',83,44,1.83,.103,.02,.55,.74);chime([63,58,48],.2,1.1,.082,'glass');},
 arrive({chime,sweep}){
  sweep(2250,180,.65,.13,.42);
  chime([76,72,67,60],.09,.58,.063,'glass');
 },
 recognize({tone,chime}){
  tone('bass',73,43,1.7,.114,0,.33,.7);
  chime([67,63,60],.22,.93,.08,'glass');
 },
 breach({tone,sweep}){
  sweep(240,3200,1.05,.23,.51);
  tone('beam',104,41,.92,.17,.4,.12,.28);
 },
 uplift({tone,sweep}){
  tone('bass',42,107,1.6,.18,0,.46,.4);
  sweep(140,540,1.75,.26,.78);
 },
 fracture({tone,sweep}){
  sweep(4600,860,.18,.29,.006);
  tone('blade',430,126,.19,.095);
  tone('glass',1481,1352,.44,.08,.07);
 },
 clash({tone,sweep}){
  tone('brass',122,43,.54,.18);
  sweep(5300,460,.69,.39,.019);
  tone('glass',720,674,.61,.079,.03);
 },
 canopy({tone,sweep}){
  sweep(720,2700,.72,.12,.34);
  for(const [i,hz] of [392,587,880].entries())tone('glass',hz,hz*1.01,.38,.052,i*.091,.02,.23);
 },
 charge({tone,sweep}){
  sweep(420,2860,.94,.17,.56);
  tone('glass',224,804,.93,.112,0,.53,.17);
 },
 // Fingertip attack, the pad hitting the palm, then the displaced air.
 // Deliberately no music until the first glass note five seconds later.
 finger({tone,sweep}){
  sweep(6100,3150,.028,.76,.001,0,.61);
  tone('triangle',2280,581,.021,.29,0,.001,.012);
  tone('sine',573,177,.067,.41,.013,.001,.02);
  sweep(1780,450,.078,.52,.002,.013,.85);
  tone('sine',136,33,.65,.31,.054,.011,.35);
  sweep(380,84,.79,.28,.061,.065);
 },
 embers({sweep,tone}){
  sweep(3840,630,1.55,.08,.5);
  tone('choir',264,255,1.1,.04,.07,.33,.49);
 },
 turn({chime,sweep}){
  chime([72,67,64,60],.128,.18,.103,'tine');
  sweep(240,2830,.65,.088,.43);
 },
 rock({tone,sweep}){
  sweep(620,66,1.64,.32,.11,0,.65);
  tone('bass',72,31,1.11,.104,.16,.06,.4);
  for(let i=0;i<6;i++)sweep(1700-i*110,262,.14,.13-i*.011,.006,.08+i*.16,.73);
 },
 crack({tone,sweep}){
  tone('blade',227,115,.29,.16);
  sweep(3700,230,.31,.35,.005);
  sweep(530,91,1.34,.32,.065,.18);
 },
 glint({tone}){
  for(const [i,hz] of [1046,1568,2093].entries())tone('glass',hz,hz,.25,.045,i*.213,.043,.5);
 },
 latch({sweep,tone}){
  for(const delay of [0,.12]){
   sweep(2650,810,.083,.33,.004,delay);
   tone('triangle',450,111,.1,.155,delay,.004);
  }
 },
 air({chime,sweep}){
  sweep(280,2100,.96,.16,.41);
  chime([55,62,67],.124,.63,.083,'bloom');
 },
 push:lift(1),launch:lift(2),leap:lift(3),through:lift(4)
};
function lift(grade){
 return ({sweep,tone,chime})=>{
  const peak=grade*grade*265+820;
  sweep(217,peak,.24+.117*grade,.07+.063*grade,.123);
  tone('beam',102,160+99*grade,.23+.089*grade,.061+.022*grade,0,.059,.18);
  if(grade>1)chime(grade>=3?[60,64,67,72,76,79,...(grade===4?[84]:[])]:[55,62,67],.103,.21,.062+.012*grade,'tine');
 };
}
// Do not reopen the synth clock when the Wakanda chapter starts. Its
// narrow crossfade to Thanos gives the drum tails room before the silence.
export const soundtrack={
 scores,cues,
 // Score clock keeps running through the breath. Position-keying lets a
 // chapter seek restore the correct level with no timers or replayed hits.
 level:(id,p)=>{
  if(!Number.isFinite(p))return 1;
  // Both players share the music bus. Keep the hand release quiet on
  // either side of the 1.900 change, then open up as the tree appears.
  if(id==='doomsacrifice'||id==='doombranches')
   return 1-.86*ease(p,1.889,1.9)*(1-ease(p,1.909,1.935));
  // Resolve under the final reveal before the results pause at 2.996.
  // The crown chime rings out independently on the effects bus.
  if(id==='doomthrone')return 1-ease(p,2.981,2.995);
  if(id!=='doomtitan')return 1;
  const d=p-doomMarks.thanos;
  return 1-.965*ease(d,-.007,-.0025)*(1-ease(d,0,.004));
 },
 themes:{doomdefence:'doomrift'},
 transition:(from,to)=>{
  const segue=from+':'+to;
  if(segue==='doomrift:doomtitan')return {out:.46,in:.37,duration:2.8};
  if(segue==='doombranches:doomsplit'||segue==='doomsplit:doomdominion'||segue==='doomdominion:doomthrone')
   return {out:.81,in:.68,duration:4.1};
  return null;
 }
};
