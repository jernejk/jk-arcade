// What Slip Nine has built by the time everybody is back, in metres, facing +Z. The haulers,
// the cabins and the lamps all come out of the same yard as the courier, so they share its
// copper, its teal and its pale shell.
import {TAU} from './city-geometry.mjs';
import {ink,steel,wheel} from './place-props.mjs';

const {sin,cos,PI}=Math;
const shell=0xb2c4c3,teal=0x286271,copper=0xc06c45,frame=0x3a4a5c,glass=0x17304a;

// Packhorse: six wheels, a cab that sits over the left pair only, and two cells of light
// on an open back. The mast lies folded along the right side.
export function packhorse(s){
 for(const d of [-1,1])for(const z of [-3.7,0,3.5])wheel(s,d*1.86,.9,z,.9,d,{hub:copper,w:.62,n:9});
 s.block(ink,0,1.42,-.1,2.9,.5,10.2);
 s.block(frame,0,1.86,-.4,4.1,.42,9.6);
 for(const d of [-1,1])s.block(copper,d*2.07,1.88,-.4,.09,.2,9.62);
 // The cab: a sloped front, one window all the way round.
 const ring=(y,l,r,b,f)=>[[l,y,b],[r,y,b],[r,y,f],[l,y,f]];
 s.hull(shell,ring(1.7,-2,.7,2.2,5.3),ring(2.75,-2,.7,2.2,5.05),false);
 s.hull(glass,ring(2.75,-1.94,.64,2.26,5),ring(3.75,-1.86,.56,2.3,4.35),false);
 s.block(shell,-.65,3.86,3.3,2.62,.24,2.3);
 s.beam(teal,[-1.96,2.75,3.6],[-1.9,3.8,3.3],.13);
 s.block('#ffe6b8',-.65,4.06,4.2,1.9,.16,.2);
 // A low deck beside it with the winch, and the lamps in front.
 s.block(teal,1.4,2.2,4,1.2,.5,2.1);s.drum(steel,1.4,2.45,3.9,.42,.42,.5,8);
 for(const x of [-1.6,.35,1.55])s.pane('#fff0cc',x,2.05,5.32,.5,.3);
 // Two cells. The light in them sits behind bars and shows on both sides.
 for(const z of [.55,-2.75]){
  s.block(frame,0,3.25,z,3.3,2.35,2.5);s.block(shell,0,4.5,z,3.5,.2,2.7);
  for(const d of [-1,1])s.on(d*1.66,3.2,z,d*PI/2,t=>{
   t.pane(ink,0,0,.01,2.2,1.9);
   for(let i=0;i<3;i++)t.pane(['#7fdccb','#ffc27a','#7fdccb'][i],-.66+.66*i,0,.04,.34,1.5);
  });
 }
 for(const x of [-.8,.8])s.pane('#e8644a',x,1.9,-5.22,.42,.2);
 s.beam(steel,[2.02,2.3,-4.9],[2.02,3.1,2.6],.16);s.beam(copper,[2.02,3.1,2.6],[2.02,3.2,3.2],.3);
}

// A lamp on three legs. Two panels, turned a little away from each other.
export function floodlight(s,h=7,yaw=0){
 for(let i=0;i<3;i++){const a=i*TAU/3+.4;s.beam(steel,[1.25*cos(a),0,1.25*sin(a)],[0,2.1,0],.15)}
 s.beam(steel,[0,1.5,0],[0,h,0],.17);
 s.on(0,h,0,yaw,t=>{
  t.beam(frame,[-1.2,0,0],[1.2,0,0],.16);
  for(const d of [-1,1])t.lean([d*.75,.1,.12],[.24,d*.28,0],u=>{u.cube(ink,0,0,0,1.3,.86,.2);u.pane('#fff1d4',0,0,.12,1.12,.68)});
 });
 s.block(frame,-.1,.36,-.2,.95,.72,.7);
}

// A cabin with one long side folded up into a roof. Racks inside, light over them.
export function cabin(s,seed=0,name){
 const tone=[teal,0x6b7c80,0x53616e][seed%3],w=7.4,h=3.5,d=3.6;
 s.block(frame,0,.2,-d/2,w+.3,.4,d+.2);
 s.block(tone,0,.4+h/2,-d+.1,w,h,.2);
 for(const e of [-1,1])s.block(tone,e*(w/2-.1),.4+h/2,-d/2,.2,h,d);
 s.cube(shell,0,.5+h,-d/2,w+.2,.2,d+.2);
 s.pane(['#7b4a35','#7b4a35','#d59a60','#d59a60'],0,.4+h/2,-d+.23,w-.4,h-.1);
 s.block('#ffe2ae',0,h+.18,-d/2,w-1.2,.12,.28);
 // The side that is folded up, on two struts.
 s.face(tone,[-w/2,h+.42,.02],[w/2,h+.42,.02],[w/2,h+1.05,2],[-w/2,h+1.05,2]);
 s.face(copper,[-w/2,h+1.05,2],[w/2,h+1.05,2],[w/2,h+1.22,2.02],[-w/2,h+1.22,2.02]);
 for(const e of [-1,1])s.beam(steel,[e*(w/2-.15),2.2,.02],[e*(w/2-.15),h+1.02,1.9],.13);
 for(let i=0;i<4;i++){
  const x=-w/2+1.1+i*1.72;
  s.block(ink,x,1.5,-d+.85,1.35,2.2,.9);
  s.pane(['#7fdccb','#ffc27a'][(i+seed)%2],x,2.1,-d+1.32,.9,.16);s.pane(steel,x,1.35,-d+1.32,1,.5);
 }
 s.block(0x7e8a8f,0,1.32,-.35,w-1.4,.14,.8);s.block(frame,0,.8,-.3,w-1.8,.9,.4);
 if(name)s.sign({w:4.6,h:.72,at:[0,h+.86,2.1],plate:'#1c2a3a',rim:'#c06c45',lines:[{text:name,color:'#f1dcb4',font:'round',size:.66}]});
}

// A case that opens into a table: the ground ahead, drawn in light.
export function fieldTable(s){
 for(const e of [-1,1])s.block(ink,e*1.15,.8,0,.2,1.6,1.3);
 s.block(frame,0,1.7,0,3,.22,1.9);s.block('#5fb9ab',0,1.83,0,2.7,.05,1.6);
 for(let i=0;i<5;i++)s.stick(0x173a44,[-1.2+.52*i,1.88,-.7+.2*(i%3)],[-.8+.52*i,1.88,.1+.15*(i%2)],.06);
 s.stick(0x173a44,[-1.3,1.88,.45],[1.3,1.88,.2],.06);
}

// A field case with one lit seam.
export function kit(s,w=1.3,tone=frame){
 s.block(tone,0,w*.32,0,w,w*.64,w*.7);s.block(copper,0,w*.45,0,w*1.02,w*.07,w*.72);s.pane('#ffc27a',w*.28,w*.24,w*.355,w*.18,w*.1);
}
