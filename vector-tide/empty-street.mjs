// The same shuttered shops and the same stopped minute on either side of the crossing.
import {rand} from './tracks.mjs';
import {dial,ink,steel,wheel} from './place-props.mjs';
import {coats} from './city-geometry.mjs';

const {sin,cos,PI}=Math,glass=0x142238,oxide=0x985747;
// What a car is made of (see coats() in city-geometry.mjs): lacquer over the body,
// glass, rubber and bright metal. Only for this drawing; the pen keeps its own after.
const parts={crystal:[glass,0x30475b,0x8796a1],rubber:[ink,0x1b1a26],steel:[steel,0x657383]},bodies=new Map();
function coated(s,body,draw){
 if(!bodies.has(body))bodies.set(body,coats({...parts,lacquer:[body,0x4e8584,0xc5c1a8]}));
 const worn=s.coats;s.coats=bodies.get(body);draw();s.coats=worn;
}
export const hour=-2.43,minute=1.8;

// Coarse grass in a split in the pavement. The tallest shoots carry a seed head.
export function split(s,seed,n=9){
 const r=rand(103+seed);
 for(let i=0;i<n;i++){
  const x=(r()-.5)*1.7,z=(r()-.5)*.32,h=.27+.52*r();
  s.face(ink,[x-.28,.022,z],[x,.022,z-.09],[x+.3,.022,z+.05]);
  for(const d of [-1,1]){
   const a=x+d*(.06+.16*r()),b=z+.16*d;
   s.face(d>0?0x718368:0x485c54,[x-.065,.012,z],[x+.065,.012,z],[a,h*.72,b],[a+d*.14,h,b]);
   if(h>.64&&d>0)s.face(0xc3ae81,[a+.09,h,b+.04],[a+.19,h,b-.04],[a+.21,h+.17,b]);
  }
 }
}

// Corrugated steel pulled down over the entrance. The paper left on it has begun to curl.
export function shutter(s,seed,rows=1,lit=false){
 const tone=[0x63505a,0x3e535e,0x695e58,0x464c62][seed%4],h=2.7+1.42*rows;
 s.walls(tone,0,-.16,-1.5,4.6,h+.16,3,0x343c4a);
 s.ledge(0x87929b,0,h,.04,4.75,.18,.36);
 for(let j=0;j<rows;j++)for(let i=-1;i<=1;i++){
  const x=1.38*i,y=3.38+1.42*j;
  s.pane(0x829097,x,y,.025,1.04,1.05);
  s.pane(lit&&i===0&&!j?'#9caaaf':glass,x,y,.044,.94,.93);
  s.pane(tone,x,y+.15,.064,.94,.06);
  if((seed+j+i)%5===1)s.beam(0x886555,[x-.52,y-.3,.13],[x+.58,y+.27,.13],.15,.06);
 }
 s.pane(glass,0,1.2,.024,4.15,2.4);
 const bent=seed%3===1;
 for(let j=0;j<10;j++){
  const y=.05+j*.22,u=bent?.42*(1-j/10):0;
  s.face(j%2?0x5b6774:0x495362,[-1.94,y,.066], [1.94,y+u,.066],[1.94,y+u+.19,.066],[-1.94,y+.2,.066]);
 }
 for(const d of [-1,1])s.ledge(0x83929a,d*2.04,1.13,.1,.12,2.26,.14);
 s.ledge(seed%2?oxide:0x54767a,0,2.39,.12,4.45,.4,.43);
 for(let j=0;j<3;j++){
  const x=-1.5+j*.59,y=.83+.29*((j+seed)%3);
  s.face(j===1?0xc0b59c:0x979d99,[x-.2,y-.26,.13],[x+.19,y-.2,.19],[x+.22,y+.27,.13],[x-.22,y+.28,.13]);
  s.pane(0x6c584f,x,y+.16,.16,.31,.055);
 }
 split(s,seed,5);
}

// A double fork cast into the kerb. The dials on the other bank use this same mounting.
export function streetClock(s,stopped=false){
 for(const d of [-1,1]){
  s.beam(0x586b79,[d*.16,0,0],[d*.16,2.35,0],.17);
  s.beam(0x8299a6,[d*.16,2.35,0],[d*1.12,3.6,0],.16);
 }
 s.block(ink,0,.23,0,.82,.46,.68);
 dial(s,0,3.82,0,1.11,{face:['#a5babc','#647c92','#647c92'],rim:0x597278,mark:ink,n:24,deep:.24});
 s.pane(0x9a6851,0,2.15,.12,.67,.25);
 if(stopped)for(const [angle,r,z] of [[hour,.67,.25],[minute,.92,.29]]){
  s.lean([0,3.82,z],[0,0,angle],hand,r);
 }
}
export function hand(s){
 s.face(0x142238,[-.08,-.17,0],[.08,-.17,0],[.05,.86,0],[0,1,0],[-.05,.86,0]);
}

// The Narrows line. A wide sliding door is stuck on its runner, with two steps to the street.
export function bus(s){coated(s,0x4e8584,()=>narrows(s))}
function narrows(s){
 const enamel=0x4e8584,ivory=0xc5c1a8;
 s.block(ink,0,.41,0,2.42,.39,9.3);
 s.block(enamel,0,.89,0,2.54,.65,9.42);
 s.block(glass,0,1.99,0,2.45,1.56,9.34);
 s.block(ivory,0,2.86,0,2.6,.28,9.5);
 s.block(0x657383,0,3.14,-.84,1.98,.33,4.9);
 for(const d of [-1,1]){
  for(const z of [-3.04,3.3])wheel(s,d*1.33,.46,z,.47,d,{n:10});
  for(let i=0;i<9;i++)s.block(ivory,d*1.23,1.97,-4.57+i*1.14,.08,1.51,.085);
  s.block(ivory,d*1.28,1.3,0,.08,.29,9.37);
  s.pane(steel,d*.89,.91,4.725,.43,.19);
 }
 s.pane(ink,0,.88,4.73,1.04,.5);
 s.pane(0x30475b,0,2.55,4.694,2.26,.33);
 s.sign({w:2.18,h:.29,at:[0,2.56,4.72],plate:'#222a38',lines:[{text:'07   NARROWS',color:'#a3b2ae',size:.81}]});
 s.on(1.34,0,1.66,PI/2,t=>{
  t.pane(0x090f19,0,1.59,0,1.72,2.21);
  for(let i=0;i<2;i++)t.ledge(steel,0,.29+.22*i,.27-.17*i,1.62,.21,.32);
  t.on(.76,0,.08,0,q=>{
   q.block(ivory,0,1.58,0,.84,2.16,.08);
   q.pane(glass,0,1.84,.05,.71,1.43);
   q.pane(enamel,0,.84,.055,.84,.4);
  });
 });
 // The broken windscreen catches the sky in a few slivers.
 for(let i=0;i<6;i++){
  const a=PI*i/3;
  s.face(0x8796a1,[.45,1.93,4.69],[.48,1.97,4.69],[.45+.55*cos(a),1.93+.42*sin(a),4.69]);
 }
}

// Brine, a low estate with a cut-off tail and a door left open towards the pavement.
export function estate(s,body,side){coated(s,body,()=>brine(s,body,side))}
function brine(s,body,side){
 s.block(ink,0,.38,0,1.91,.27,4.37);
 s.block(body,0,.72,0,2,.52,4.44);
 s.hull(glass,[[-.96,.98,-2.1],[.96,.98,-2.1],[.96,.98,1.27],[-.96,.98,1.27]],
  [[-.81,1.62,-1.87],[.81,1.62,-1.87],[.81,1.62,.54],[-.81,1.62,.54]],false);
 s.block(body,0,1.67,-.67,1.7,.11,2.52);
 for(const d of [-1,1]){
  for(const z of [-1.38,1.43])wheel(s,d*1.05,.35,z,.36,d);
  s.beam(body,[d*.97,.98,-.66],[d*.8,1.62,-.66],.09);
  s.pane(steel,d*.75,.75,2.23,.36,.18);
  s.pane(oxide,d*.72,.74,-2.23,.44,.28);
 }
 s.pane(ink,0,.61,2.24,.9,.18);
 s.on(side*1.02,0,.83,-side*1.05,t=>{
  t.block(body,0,.71,-.73,.11,.69,1.46);
  t.beam(body,[0,1.05,-1.43],[0,1.64,-1.43],.066);
  t.beam(body,[0,1.64,-1.43],[0,1.64,-.41],.066);
  t.beam(body,[0,1.64,-.41],[0,1.05,0],.066);
  t.block(ink,0,.91,-1.18,.14,.065,.26);
 });
}
