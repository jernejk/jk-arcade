import {suite,engineLevel,scoreLevel} from './doom-suite.mjs';
import {doomMarks} from './route-doom.mjs';
import {sounds} from './doom-sounds.mjs';
import {createReels,fetchEarly,roadLevel} from './doom-reels.mjs';
import {lap3Crown,lap3EndTime,lap3Escape} from './doom-lap3-end.mjs';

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
  doombranches:suite,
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
const recognition={
 ...scores.doomsnap,bpm:66,
 chords:[[29,41,48,53,56],[28,40,47,52,55],[29,41,48,53,56],[28,40,47,52,55]],
 melody:[[[1,72,4],[10,67,4]],[[4,63,5]],[[1,60,8]],[]],
 arrange({s,root,note,harmony,hook}){
  if(!s){harmony('choir',15,.07);note('bass',root,12,.104);}
  hook('tine',.071,-.14);
 }
};

scores.doomsplit={...scores.doomrift,bpm:82};
scores.doomdominion={...scores.doomtitan,bpm:76};
scores.doomthrone={...recognition,bpm:60};

// Effects run on the native, separately muted SFX bus. A real crossing
// fires each accent once. No timers survive a pause or a chapter seek.
const cues={
 titanReveal({tone,sweep}){
  // One impact: a short dark-brass strike and its simultaneous air transient.
  tone('brass',151,53,.42,.19,0,.008,.19);
  sweep(2700,185,.2,.10,.013);
  // The weight arrives under the strike: a falling floor and moved air.
  tone('sine',76,30,1.2,.31,.008,.004,.5);
  sweep(410,72,1.0,.17,.012,.02,.8);
 },
 rally({tone,chime}){tone('brass',110,165,.58,.116,0,.07,.69);chime([60,64,67],.12,.3,.067,'bloom');},
 pass({tone,sweep}){tone('tine',587,881,.23,.09,0,.04,.09);sweep(440,1580,.24,.06,.28);},
 mjolnir({tone,sweep}){tone('brass',81,159,.49,.17,0,.02,.88);sweep(4800,210,.86,.17,.008);},
 ironsnap({tone,sweep}){
  // The downbeat lives on the music bus. Leave only finger and palm here.
  sweep(5700,1700,.041,.19,.002);
  tone('sine',660,190,.072,.13,.007,.002,.045);
 },
 roots({sweep,chime}){sweep(130,2030,1.7,.07,.79);chime([60,67,71,76],.18,.86,.058,'glass');},
 branch({sweep,chime}){sweep(880,220,.83,.074,.23);chime([72,65,58],.14,.48,.064,'glass');},
 break({tone,sweep}){tone('bass',153,48,1.31,.113,.02,.11,.53);sweep(4500,620,.32,.115,.06);},
 edict:lift(1),
 ascend({tone,chime}){tone('bloom',165,258,1.52,.075,.04,.91,.38);chime([48,55,58],.18,.62,.092,'tine');},
 // Something holds the camera: the catch, the weight behind it, and iron that creaks.
 crown({tone,sweep}){
  sweep(3100,420,.13,.27,.003);
  tone('brass',131,62,.41,.17,0,.004,.3);
  tone('sine',88,37,.62,.27,.006,.004,.4);
  tone('blade',214,187,.5,.036,.55,.2,.14);
 },
 drawn({sweep,tone}){
  sweep(190,120,3.6,.12,.8);
  for(let i=0;i<6;i++)tone('blade',96-i*3,88-i*3,.09,.05,.5+i*.58,.01,.07);
 },
 // Four fingers and a thumb, and the last one is the heaviest.
 grip({tone,sweep}){
  for(const [i,delay] of [.03,.26,.48,.67].entries()){sweep(2100-i*250,700,.05,.13,.003,delay);tone('blade',240-i*28,150,.05,.05,delay,.003);}
  tone('brass',104,55,.2,.17,.86,.004,.3);sweep(1500,240,.12,.31,.003,.86);
 },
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
 // The engines of the town cough and go out, one sooner after the other, and the big one runs down.
 enginesOut({tone,sweep}){
  for(const [i,at] of [0,.36,.63,.83,.97].entries()){sweep(980-i*130,210,.1,.15,.004,at);tone('bass',94-i*7,58,.11,.11,at,.004,.06);}
  tone('bass',118,29,.95,.17,1.02,.03,.2);sweep(620,90,.95,.09,.03,1.02);
 },
 // It falls: nothing but air, and stones that come loose.
 townFalls({tone,sweep}){
  sweep(170,980,2.1,.2,1.9);tone('bass',57,41,2.1,.08,0,1.4,.05);
  for(let i=0;i<7;i++)sweep(2600-i*190,1300,.03,.035+.01*i,.003,.5+i*.23);
 },
 // The blow, the second edge that comes down, and what breaks loose after it.
 townLands({tone,sweep}){
  tone('sine',86,23,1.7,.36,0,.004,.7);sweep(1700,64,2.1,.36,.006);sweep(3600,420,.42,.17,.01,.07);
  tone('sine',61,25,.9,.2,.31,.006,.4);
  for(let i=0;i<8;i++)sweep(1900-i*130,500,.07,.075-.008*i,.004,.62+i*i*.05+i*.14);
 },
 // The front of the dust comes by.
 dustWave({sweep}){sweep(230,1700,1.05,.16,.95);sweep(1700,320,1.6,.13,.05,1.05);},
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
 // Six stones light up one after the other in the silence before the snap. They fall: what climbs sounds like a prize.
 // And once more in the hand that ends it, where they climb. There the orchestra does too, so the first have to be the strongest.
 stones({tone}){[102,97,96,90,85,84].forEach((note,i)=>{const hz=440*2**((note-69)/12);tone('glass',hz,hz,.12,.032,i*.11,.004,i<5?.5:.9);tone('sine',hz*2.76,hz*2.76,.03,.009,i*.11,.002,.16);});},
 gems({tone}){[69,74,76,78,81,86].forEach((note,i)=>tone('glass',440*2**((note-69)/12),440*2**((note-69)/12),.3,[.12,.11,.1,.085,.06,.045][i],i*.24,.012,1.3));},
 // Light gathers in a palm and pushes.
 palm({tone,sweep}){
  tone('beam',310,940,.28,.066,0,.2,.04);sweep(900,3600,.28,.07,.24);
  tone('sine',190,58,.16,.2,.29,.003,.1);sweep(3800,700,.16,.17,.004,.29);
 },
 // Sparks run into the blade and an arc jumps; later the blade comes down on a shield.
 axe({tone,sweep}){
  for(let i=0;i<9;i++)sweep(5200-i*170,3300,.022,.045+.012*i,.002,.73*(1-(1-i/9)**2),2);
  sweep(6100,900,.17,.42,.003,.73,.8);tone('blade',620,118,.16,.11,.73,.003,.1);
 },
 guard({tone,sweep}){
  sweep(5600,900,.2,.42,.002);tone('blade',508,496,.34,.085,0,.002,.4);tone('sine',142,49,.22,.25,.002,.003,.2);
 },
 // A stone lets go of its force inside a blow.
 strike({tone,sweep}){
  sweep(2300,240,.09,.4,.002);tone('sine',121,42,.24,.32,.002,.003,.17);tone('blade',93,58,.26,.12,.03,.01,.1);
 },
 // Five rings of light lock along the barrel. Then it fires, and a world bursts.
 fills({tone,sweep}){
  for(let i=0;i<5;i++){sweep(2600+i*240,620,.06,.2+.02*i,.002,i*.75);tone('blade',131*2**(i/6),131*2**(i/6),.1,.07,i*.75,.003,.12);}
  tone('bass',37,74,3.7,.17,0,1.6,.14);
 },
 shot({tone,sweep}){
  sweep(6400,520,.32,.55,.002);tone('sine',188,31,.9,.36,.002,.003,.5);
  sweep(900,64,2.1,.44,.03,.07,.6);tone('bass',66,28,1.9,.15,.08,.02,.7);
 },
 crust({tone,sweep}){
  sweep(4700,1100,.12,.33,.002);tone('blade',173,71,.3,.11,0,.002,.2);
  for(let i=0;i<7;i++)sweep(3100-i*260,900,.05,.2-.018*i,.002,.16+i*i*.035);
  sweep(420,90,1.5,.16,.3,.1);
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
  sweep(280,2100,.96,.086,.41);
  chime([55,62,67],.124,.63,.044,'bloom');
 },
 push:lift(1),launch:lift(2),leap:lift(3),through:lift(4)
};
// Two giants run into each other later on. Without its file it sounds like the landing of the first.
cues.blow=cues.rally;
cues.crush=cues.titanReveal;
cues.ram=cues.rally;
cues.restore=cues.finger;
cues.shadow=cues.uplift;
cues.shell=cues.rock;
cues.spin=cues.pass;
function lift(grade){
 return ({sweep,tone,chime})=>{
  const peak=grade*grade*265+820,level=grade===1?1:.37;
  sweep(217,peak,.24+.117*grade,(.07+.063*grade)*level,.123);
  tone('beam',102,160+99*grade,.23+.089*grade,(.061+.022*grade)*level,0,.059,.18);
  if(grade>1)chime(grade>=3?[60,64,67,72,76,79,...(grade===4?[84]:[])]:[55,62,67],.103,.21,(.062+.012*grade)*level,'tine');
 };
}
// The held breath before the first lap's heaviest hit. Everything falls away
// for close to a second, the strike lands alone, then the score comes back
// in underneath its tail. Position-keyed, so a chapter seek is safe.
const breath=p=>{
 const d=p-doomMarks.thanos;
 return ease(d,-.0115,-.0055)*(1-ease(d,.001,.0065));
};
// At the crown the craft leaves without us. Its engine goes with it, and is gone before the camera is drawn back.
const left=p=>p<=lap3Crown?1:(1-ease(lap3EndTime(p),2.4,3.6))/(1+lap3Escape(p)/22);
// Do not reopen the synth clock when the Wakanda chapter starts. Its
// narrow crossfade to Thanos gives the drum tails room before the silence.
export const soundtrack={
 scores,cues,sounds,
 // An orchestra plays it, written for this road and recorded. What is coded here steps in when its reels cannot be had.
 film:{open:createReels,early:fetchEarly,level:.74},
 // A thruster hum under the pause would fill the very gap it is there for. Before every other hit the engine and the road
 // hold their breath together with the orchestra.
 engineLevel:p=>engineLevel(p)*(Number.isFinite(p)?(1-.94*breath(p))*roadLevel(p)*left(p):1),
 roadLevel:p=>Number.isFinite(p)?roadLevel(p):1,
 // Score clock keeps running through the breath. Position-keying lets a
 // chapter seek restore the correct level with no timers or replayed hits.
 level:(id,p)=>{
  if(!Number.isFinite(p))return 1;
  if(id==='doombranches'||id==='doomsacrifice')return scoreLevel(p);
  // Resolve under the final reveal before the results pause at 2.996.
  // The crown chime rings out independently on the effects bus.
  if(id==='doomthrone')return 1-ease(p,2.981,2.995);
  if(id!=='doomtitan')return 1;
  return 1-.975*breath(p);
 },
 // Each visual beat keeps its own name in the Director. The van, launch,
 // battle and farewell keep a single pulse through the first branch.
 themes:{doomdefence:'doomrift',doomafter:'doombranches',doomhope:'doombranches',
  doomheist:'doombranches',doomrecognition:'doombranches',doombattle:'doombranches',
  doomlaststand:'doombranches',doomsacrifice:'doombranches'},
 transition:(from,to)=>{
  const segue=from+':'+to;
  if(segue==='doomrift:doomtitan')return {out:.46,in:.37,duration:2.8};
  if(segue==='doombranches:doomsplit'||segue==='doomsplit:doomdominion'||segue==='doomdominion:doomthrone')
   return {out:.93,in:.78,duration:5};
  return null;
 }
};
