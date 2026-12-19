// One 112 BPM clock from the latch to the tree. Position changes the players
// and harmony, never the oscillator rate. A jump starts a fresh local phrase.
import {pit} from './doom-orchestra.mjs';
const ramp=(p,a,b)=>{
 const x=Math.max(0,Math.min(1,(p-a)/(b-a)));
 return x*x*(3-2*x);
};
const arc=(p,a,b,c,d)=>ramp(p,a,b)*(1-ramp(p,c,d));
export const snapAt=1.847;
export const portals=[1.388,1.500,1.603,1.679];
export const engineLevel=p=>Number.isFinite(p)?1-.82*arc(p,1.792,1.844,1.922,1.955):1;
export const scoreLevel=p=>1-.39*arc(p,snapAt,1.901,1.911,1.946);

// Bass, cello, viola, first and second violins. The fifth voice carries
// the ninth or sixth through a change, leaving it suspended over the bass.
const D=[38,50,57,62,66,76],A=[33,45,52,59,64,69],G=[31,43,50,59,62,69],
 Bm=[35,47,54,62,66,69],Em=[40,47,55,59,64,74],C=[36,48,55,60,64,74],
 Dm=[38,50,57,62,65,76],Bb=[34,46,53,62,65,69],Am=[33,45,52,60,64,71],
 F=[29,41,48,57,60,67],Gm=[31,43,50,58,62,69],Eb=[39,46,55,58,63,67],
 Asus=[33,45,52,57,62,71],Fsharp=[30,42,49,57,61,69],Cadd=[36,43,52,60,64,67];
// The van's E G A D C moves up a whole tone at the first portal.
// The lake restates it in minor, at the pace of the moving camera.
export const melody=[[1.847,66],[1.853,69],[1.858,71],[1.865,76],[1.871,74],
 [1.889,65],[1.894,69],[1.900,70],[1.906,76],[1.913,74]];
const clockwork=[Am,F,C,G,Am,Dm,F,G];
const field=[D,Bm,G,Asus,D,Fsharp,G,Em];
const answers=[Em,G,D,Asus,Bm,G,Em,A];
const movement=(p,bar)=>{
 const i=bar%8;
 if(p<.917)return clockwork[i];
 if(p<1.016)return p<.936?F:p<.956?G:Cadd;
 if(p<1.228)return clockwork[i];
 if(p<1.247)return C;
 if(p<1.335)return [Am,Bb,Dm,Gm,Am,F,Dm,Bb][i];
 if(p<1.37)return G;
 if(p<1.388)return Asus;
 if(p<1.775){
  for(const mark of portals)if(p>=mark-.009&&p<mark+.013)return D;
  return (p<1.57?field:answers)[i];
 }
 if(p<1.816)return Bm;
 if(p<1.832)return G;
 if(p<snapAt)return Asus;
 if(p<1.856)return D;
 if(p<1.869)return Bm;
 if(p<1.881)return G;
 if(p<1.891)return Gm;
 if(p<1.904)return Dm;
 if(p<1.919)return Bb;
 if(p<1.936)return F;
 if(p<1.977)return [Am,F,C,G][bar%4];
 return Eb;
};

// F#–A–B–E–D is the long form of the five little van notes. The horns
// enter on the crossing frame, independent of the sixteenth look-ahead.
function orchestra(ctx,bank,out){
 const band=pit(ctx,bank,out);
 const {pitch,hit,air}=band;
 function open(at,force,final){
  const v=force;
  hit(at,'kick',.27*v,.77);hit(at+.012,'tom',.205*v,.83,1);
  air(at,1.78,.066*v);
  pitch(at,'bass',38,1.72,.15*v);
  for(const [i,note] of [50,57,62,69].entries())
   pitch(at+i*.006,'brass',note,final?2.05+i*.42:1.27,.068*v,i%2?3:1);
  for(const [i,note] of [62,66,69,76].entries())
   pitch(at+i*.008,'bow',note,final?2.57+i*.55:1.64,.064*v,i%2?1:3);
  pitch(at,'bell',86,1.56,.036*v,3);
  if(final)pitch(at,'felt',74,2.88,.12,1);
 }
 function cross(from,to){
  const pass=p=>from<p&&p<=to,at=ctx.currentTime+.003;
  if(pass(.98)){
   pitch(at,'brass',60,1.38,.083,1);pitch(at,'bow',76,1.32,.054,3);
   pitch(at,'bass',36,1.24,.092);air(at,1.13,.041);
  }
  if(pass(1.234)){hit(at,'tom',.14,.61);pitch(at,'bell',79,1.74,.051,1)}
  if(pass(1.379))air(at,1.59,.052,true);
  for(const [i,mark] of portals.entries())if(pass(mark))open(at,[.82,.52,.57,.62][i],false);
  if(pass(1.664))hit(at,'tom',.18,.68);
  if(pass(1.84))air(at,1.83,.083,true);
  if(pass(snapAt))open(at,1.22,true);
  for(const [mark,n] of melody)if(pass(mark)){
   const quiet=mark>=1.889;
   pitch(at,'felt',n,quiet?2.36:1.89,quiet?.158:.093,1);
   pitch(at+.029,'bow',n-12,quiet?1.72:2.37,quiet?.051:.071,3);
   if(!quiet)pitch(at,'brass',n,1.75,.071*(1-ramp(mark,snapAt,1.875)),1);
  }
 }
 return {...band,cross};
}

function arrange({s,bar,progress:p,ensemble,time,beat,note,drum,side}){
 if(!Number.isFinite(p))return;
 const chord=movement(p,bar);
 // Old installed shells may still provide the stock note() API only.
 const play=(kind,key,d,v,lane=2,offset=0)=>{
  if(v<.0005)return;
  if(ensemble)ensemble.pitch(time+offset,kind,key,beat*d,v,lane);
  else note(({bow:'choir',reed:'beam',pizz:'tine',felt:'tine',bell:'glass'})[kind]||kind,
   key,d,v,Math.round(lane/2),0,offset);
 };
 const hit=(voice,v,rate=1,lane=2)=>{
  if(v<.0005)return;
  if(ensemble)ensemble.hit(time,voice,v,rate,lane);
  else drum(voice,v,rate,Math.round(lane/2));
 };
 const [root,lo,mid,third,high,top]=chord;
 const seat=side===0?1:3;
 const van=1-.91*arc(p,.768,.797,.838,.881);
 const charge=arc(p,.892,.978,.991,1.045);
 const heist=van*(1+.28*(1-ramp(p,.902,.94)))*(1-.87*charge)*(1-ramp(p,1.208,1.253));
 const storm=arc(p,1.237,1.271,1.321,1.368);
 const fieldIn=ramp(p,1.313,1.351);
 const waves=Math.max(...portals.map((m,i)=>arc(p,m-(i?.021:.036),m+.002,m+.012,m+.042)*(i?.73:1)));
 const fight=fieldIn*(1-ramp(p,1.744,1.801));
 const rise=ramp(p,1.807,1.846)*(1-ramp(p,snapAt,1.87));
 const grief=ramp(p,1.851,1.889)*(1-ramp(p,1.917,1.956));
 const tree=ramp(p,1.91,1.952);
 const drive=charge*.78+fight*(.52+.45*waves)+rise*1.08*(1-ramp(p,snapAt,1.856));
 const carry=arc(p,1.846,1.856,1.859,1.881);
 const bed=.031+.014*storm+.015*fieldIn+.023*drive+.025*carry-.009*grief-.014*tree;
 if(s%8===0&&carry){
  play('brass',lo,9.31,.066*carry,1);
  play('bow',high+12,8.7,.028*carry,3,.034);
 }
 // Stagger the desks so the previous harmony is still breathing when
 // one row turns the page. The lower pair stays beneath the whole elegy.
 if(s%8===0){
  play('bass',root,8.9,.048+.031*drive+.012*storm-.019*grief);
  play('bow',lo,9.1,bed,3);
  play('bow',third,9.6,bed*.89,1,.025);
 }
 if(s%8===4){
  play('bow',mid,9.6,bed*.87,1);
  play('bow',high,9.4,bed*.76,3,.018);
 }
 // Bassoon, muted plucks and the winding key in the van. Let the street
 // in between the two appearances carry just the last few notes.
 if(heist>.003){
  if([0,3,7,10,14].includes(s)){
   const k=[0,7,12,7,10][[0,3,7,10,14].indexOf(s)];
   play('pizz',s===14?third:root+12+k,1.95,(s===0?.159:.107)*heist,seat);
   if(s===0||s===7)play('reed',root+12,1.53,.062*heist,3, .012);
  }
  if(s===2||s===11||s===15)hit('hat',.038*heist,.81,seat);
  if(s===4||s===12)hit('iron',.026*heist,1.36,3);
  const shape=[[64,67,69,74,72],[60,64,67,69,65],[67,69,72,76,74],[62,67,69,71,67]][bar%4];
  const j=[1,4,7,11,14].indexOf(s);
  if(j>=0&&!(bar%2===1&&j===1)){
   play('reed',shape[j],j===3?2.63:1.18,.075*heist,1);
   play('pizz',shape[j]+12,1.62,.054*heist,3,.022);
  }
 }
 const glint=arc(p,.758,.769,.844,.861)+arc(p,1.196,1.233,1.242,1.256);
 if((s===3||s===9)&&glint)play('felt',s===3?high+12:third+12,6.4,.062*glint,seat);
 if(storm){
  if(s===0||s===10)hit('tom',storm*.119,.72,seat);
  if(s===2||s===8)play('brass',mid,s===2?4.5:6,.055*storm,3);
  if(s===12&&bar%2===0)play('bell',high+12,8,.039*storm,1);
 }
 // The same semiquavers widen into bowed strings, with the brass
 // changing to half-time for the final climb. No competing BPM clocks.
 if(drive>.002){
  const pace=(charge+.7*waves+rise)*(1-ramp(p,1.843,snapAt));
  if(!(s%2)||pace>.68&&s%4===3){
   const k=[lo,mid,third,high,mid,third,high,mid][s>>1];
   play('bow',k,1.58,.048*drive*(s%2?.6:1),seat);
   play('pizz',k+12,1.24,.033*pace,4-seat);
  }
  const pulse=charge+fight+rise*(1-ramp(p,1.841,1.847));
  if(s===0||s===6||s===10){
   hit('tom',(s===0?.165:.088)*pulse,s===6?1.26:.76,seat);
   play('bass',s===6?root+7:root,2.8,.061*pulse);
  }
  if(s===0||s===10)hit('kick',.133*pulse,.87);
  if(s===4||s===12)hit('snap',.054*pulse,.79,seat);
  if(s===0||s===8){
   play('brass',lo,8.15,.061*drive,3);
   play('brass',high,7.76,.046*drive,1,.017);
   play('bow',top,8.34,.041*(charge+waves+rise),1,.033);
  }
  const j=[0,3,6,10,14].indexOf(s);
  if(j>=0){
   const line=(chord===D?[66,69,71,76,74]:chord===Asus?[64,69,71,76,74]:
    [third,high,mid+12,top,high])[j];
   play('brass',line,[3,3,4,4,2][j],.077*drive,2);
   if(waves+rise>.4)play('bow',line+12,3.76,.031*(waves+rise),1,.012);
  }
 }
 // The five-note figure slows and its third falls by a semitone. The
 // orchestra hands it to felt piano, while a cello sustains the answer.
 const intimate=arc(p,1.751,1.805,1.819,1.84)+arc(p,1.868,1.881,1.882,1.889)+arc(p,1.913,1.923,1.928,1.956);
 if(intimate){
  const j=[0,6,12].indexOf(s);
  if(j>=0){
   const line=bar%2===0?[high,mid+12,top]:[third+12,high,third];
   play('felt',line[j],j===2?8.7:6.25,.123*intimate,1);
   play('bow',line[j]-12,6.51,.035*intimate,3,.041);
  }
 }
 if(tree){
  if(s===0||s===9)play('felt',s===0?third:high,7,.086*tree,1);
  if(s===5||s===13)play('bell',high+12,4,.033*tree,3);
  if(s===3||s===11)hit('tom',.064*tree*(1-ramp(p,1.958,1.997)),.77,3);
 }
}
export const suite={bpm:112,swing:0,chords:clockwork,melody:clockwork.map(()=>[]),ensemble:orchestra,arrange};
