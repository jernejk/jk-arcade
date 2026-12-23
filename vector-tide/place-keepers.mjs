// They were watching all along: a points-keeper of the Office of Otherwise.
//
// The last lap tells who they are. On the first two there is only a blue coat and a red
// lamp at the edge of the picture, eight times, and always where the story could have
// taken another way. It is the same keeper every time, who writes it down, sets a signal
// or tips a cap at whoever flies past. Nobody in the story ever looks round.
//
//   .0845  on a roof beside the open sky               place-avenue.mjs
//   .200   on the rim of the rising town               place-hills.mjs
//   .297   on a pillar across from the warning         place-hills.mjs
//   .340   on a parcel that comes down on silk         place-airfield.mjs
//   .8076  on that first roof, five years of notes on  place-quiet.mjs
//   .9972  at the last signal before the time gate     place-hope.mjs
//   1.146  on the roof of the second stop              place-isles.mjs
//   1.244  on the roof where everybody comes back      place-muster.mjs
//
// The body is a light one for the distance, on the bones of the townsfolk, so that it
// can do whatever they can.
import * as T from './three.mjs';
import {TAU} from './city-geometry.mjs';
import {figure} from './crowd.mjs';
import {box,lid,round,skin} from './war-cast.mjs';
import {folk,lapTime,ramp,seat} from './place-kit.mjs';

const {sin,cos,PI}=Math;
const cobalt=0x4a74ff,trim='#c9d4ec',ink=0x171d33,china=0xe9e2d2,brass=0xd8a748,stop='#ff5636',clear='#7dffd2',white=0xffffff;

export const carry={lamp:1,book:2,belt:3};
const writing=[carry.book,carry.belt];
let body;
export function keeper(){
 if(body)return body;
 return body={label:'points-keeper',...figure(folk().rig,(part,k)=>{
  part('torso',s=>skin(s,white,box(.146,.094,-.1),box(.195,.112,.36),box(.088,.064,.47)),{dye:1});
  // The white sash, from the shoulder to the other hip, is what you know a keeper by.
  part('torso',s=>{
   for(const z of [1,-1])s.face(trim,...[[.15,-.04,.107],[.16,.12,.109],[-.12,.43,.09],[-.2,.29,.119]].map(([x,y,d])=>[x*z,y,d*z]));
  });
  part('head',s=>{
   skin(s,white,round(5,.056,-.05),round(5,.108,.09,.012),round(5,.1,.2,.006));
   s.face(white,[-.024,.085,.1],[.024,.085,.1],[0,.095,.146]);s.face(white,[.024,.085,.1],[0,.15,.095],[0,.095,.146]);s.face(white,[0,.15,.095],[-.024,.085,.1],[0,.095,.146]);
  },{dye:3});
  part('head',s=>skin(s,0xb9bfca,round(5,.116,.07,-.03),round(5,.124,.19,-.02)));
  // A flat cap that is wider than the head, its white band and its visor.
  part('head',s=>{const top=round(6,.12,.275,-.012);skin(s,white,round(6,.128,.18,-.012),round(6,.18,.232,-.006),top);lid(s,white,top)},{dye:1});
  part('head',s=>{skin(s,trim,round(6,.136,.165,-.012),round(6,.142,.198,-.01));s.face(ink,[-.09,.172,.1],[-.066,.15,.21],[.066,.15,.21],[.09,.172,.1]);s.face(ink,[.09,.17,.1],[.066,.148,.21],[-.066,.148,.21],[-.09,.17,.1])});
  for(const side of ['L','R']){
   part('arm'+side,s=>s.hull(white,box(.048,.048,-k.upper),box(.062,.064,.045),false),{dye:1});
   part('fore'+side,s=>s.hull(white,box(.046,.046,-k.fore+.03),box(.05,.05,.02),false),{dye:1});
   part('fore'+side,s=>{const b=box(.036,.046,-k.fore-.09);s.hull(china,b,box(.05,.052,-k.fore+.06),false);s.face(china,...b)});
   // The coat hangs from both hips and opens in front with every step.
   part('thigh'+side,s=>s.hull(white,box(.132,.14,-.5),box(.1,.108,.07),false),{dye:1});
   part('thigh'+side,s=>s.hull(trim,box(.135,.143,-.54),box(.133,.141,-.49),false));
   part('shin'+side,s=>s.hull(white,box(.046,.05,-k.shin-.01),box(.06,.064,.05),false),{dye:2});
   part('foot'+side,s=>{
    const top=[[-.045,.03,-.07],[.045,.03,-.07],[.038,-.01,.15],[-.038,-.01,.15]];
    s.hull(ink,[[-.05,-k.sole,-.08],[.05,-k.sole,-.08],[.052,-k.sole,.19],[-.052,-k.sole,.19]],top,false);s.face(ink,...top.slice().reverse());
   });
  }
  part('itemR',s=>lantern(s,0,-.47,0),{wear:carry.lamp});
  // With both hands full the lamp hangs from the belt.
  part('root',s=>lantern(s,.27,-.25,.02),{wear:carry.belt});
  // The cover looks at whoever passes, the pages look at the keeper.
  part('itemL',s=>{const [a,b,c,d]=[[-.15,-.01,0],[.15,-.01,0],[.15,.2,.13],[-.15,.2,.13]];s.face(china,a,b,c,d);s.face(china,d,c,b,a);s.face(stop,[.03,.004,.012],[.03,.204,.142],[-.02,.204,.142],[-.02,.004,.012])},{wear:carry.book});
 })};
}

// A lamp as big as a bread bin, because it has to be seen from a train. In the measures
// of a person, standing at the point.
export function lantern(s,x,y,z){
 const ring=(r,h)=>[[x-r,y+h,z-r],[x+r,y+h,z-r],[x+r,y+h,z+r],[x-r,y+h,z+r]];
 s.hull(china,ring(.115,0),ring(.115,.06),false);s.hull(stop,ring(.105,.06),ring(.105,.3),false);s.hull(china,ring(.125,.3),ring(.045,.42));
}

// The keeper at one place: a person like those in place-kit.mjs, who comes and goes with
// `when`, stands on `on` and calls `home` their own. Without `with` they have a book in one
// hand, a pencil in the other and the lamp at the belt. That lamp glows, unless what they
// stand on moves.
export function onWatch(town,{when,on,home,with:held=writing,moves=false,...who}){
 if(held.includes(carry.belt)&&!moves){
  const {at:[x,y,z],yaw=0,size=2.9,acts}=who,frame=on?on.clone().multiply(new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z)):seat(town.course,x,y,z,yaw);
  town.air.lamp(new T.Vector3(.27,acts[0].do==='jot'?.12:.86,.1).multiplyScalar(size).applyMatrix4(frame),{from:when[0],to:when[1],size:2.7,rgb:[1,.26,.12],soft:true});
 }
 return town.folk('A points-keeper',[{when,on,home,looks:[{a:cobalt,b:0x2a3352,c:0xc98a5e,wear:held}],people:[{size:2.9,...who,look:0}]}],{shape:keeper(),wardrobe:[],cast:false,seed:101});
}

// As high as the chair of somebody who keeps the score at tennis. Returns how high the
// seat is.
export function highChair(s,h=2.35){
 for(const d of [-1,1]){
  s.stick(china,[d*.66,0,.62],[d*.4,h,.16],.12);s.stick(china,[d*.66,0,-.6],[d*.4,h+.8,-.3],.12);
 }
 for(const y of [.62,1.25]){const w=.66-.26*y/h,z=.62-.46*y/h;s.stick(china,[-w,y,z],[w,y,z],.1)}
 s.ledge(cobalt,0,h-.06,-.06,.92,.12,.62);
 return h;
}

// Notebooks, filled from cover to cover. Whoever stacked them was in no hurry. Returns
// how high the pile is.
export function notebooks(s,n,seed=0){
 let y=0;
 for(let i=0;i<n;i++){
  const h=.2+.05*((i*3+seed)%4),w=.44-.02*((i*5+seed)%3),d=.33,a=.24*sin(i*2.4+seed),x=.07*sin(i*1.7+seed),z=.05*cos(i*2.9+seed),ring=v=>[[-w,-d],[w,-d],[w,d],[-w,d]].map(([p,q])=>[x+p*cos(a)+q*sin(a),v,z-p*sin(a)+q*cos(a)]);
  s.hull([china,0x4169f2,china,0xd8a748,china,0x4169f2][(i+seed)%6],ring(y),ring(y+h),i===n-1);y+=h;
 }
 return y;
}

// A signal on its post. The arm lies flat for "wait" and points up for "the line is
// clear". Its short end carries a blind that covers one of the two lamps: the red one
// hangs lower than the green one, so nobody has to know the colours. Draws the post, and
// returns the arm, to be set from 0 to 1. `at` is the frame of the platform, in metres.
export function signal(town,at,{x=0,z=0,high=10}={}){
 const r=1.75,lift=1.05,lens=a=>[x+r*cos(a),high+r*sin(a)];
 town.pen.inside(at,s=>{
  s.stick(china,[x,0,z],[x,high+1.1,z],.42);s.drum(brass,x,high+1.1,z,.36,.1,.7,5);
  s.pane(ink,x-1.35,high-.75,z+.05,2.5,3.2);
  for(const [a,tone] of [[PI+lift,stop],[PI,clear]]){const [u,v]=lens(a);s.face(tone,...Array.from({length:6},(_,i)=>[u+.62*cos(i*TAU/6),v+.62*sin(i*TAU/6),z+.12]))}
 });
 const arm=town.actor('Arm of the last signal',s=>{
  s.pane(china,2.9,0,.24,5,1);s.pane(0xff5636,2.9,0,.26,4,.56);s.pane(ink,-r,0,.22,1.34,1.34);
 });
 arm.matrixAutoUpdate=false;
 arm.set=w=>{arm.matrix.makeRotationZ(lift*w).setPosition(x,high,z).premultiply(at);arm.matrixWorldNeedsUpdate=true};
 return arm;
}
// How far the arm has come: it hangs for a moment, goes up, and rocks until it lies still.
export const pulled=(p,at)=>{const s=(p-at)*lapTime;return s<0?0:ramp(s,0,.5)+(s>.5?.09*Math.exp(-(s-.5)*2.6)*sin((s-.5)*11):0)};
