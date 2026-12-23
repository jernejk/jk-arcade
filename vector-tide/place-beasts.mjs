// Animals beside the story road: goats, foxes and street dogs share one body, and
// pigeons and gulls another. Both go through troupe() in place-kit.mjs like people do.
//
// Drawn to the scale of a person, 1.8 tall: a goat is .95 at the horns.
import {Vector3} from './three.mjs';
import {TAU} from './city-geometry.mjs';
import {bake,body,hang,limb,through,tread,tween} from './war-rig.mjs';
import {box,lid,round,skin} from './war-cast.mjs';

const {sin,cos,max,PI}=Math,white=0xffffff;
const v=(x,y,z)=>new Vector3(x,y,z);
// A shape drawn standing up, laid down with its top to the front.
const lying=([x,y,z])=>[x,-z,y];

// --- on four legs --------------------------------------------------------------------

export const fur={goat:1,fox:2,dog:3,bell:4};
const B={high:.6,wide:.115,front:.25,back:-.27,upper:.3,lower:.31,ankle:.03};
const names=['trunk','neck','head','tail','upFL','loFL','upFR','loFR','upBL','loBL','upBR','loBR'];
const paws=[[1,B.front],[-1,B.front],[1,B.back],[-1,B.back]];
function pose({x=0,y=0,z=0,pitch=0,roll=0,yaw=0,nod=0,look=0,face=0,turn=0,tail=0,wag=0},feet){
 const trunk=hang(null,x,B.high+y,z,pitch,yaw,roll),neck=hang(trunk,0,.07,.27,nod,look),out=[trunk,neck,hang(neck,0,.25,.15,face-nod-pitch,turn),hang(trunk,0,.08,-.36,tail,wag)];
 paws.forEach(([side,at],i)=>{
  const hip=v(side*B.wide*.8,-.06,at).applyMatrix4(trunk);
  out.push(...limb(hip,v(...feet[i]),B.upper,B.lower,v(0,.1,i<2?-1:1)).slice(0,2));
 });
 return out;
}
const planted=(f=0,b=0)=>paws.map(([side,at],i)=>[side*B.wide,B.ankle,at+(i<2?f:b)]);
const pace=(reach,duty,lift,offsets)=>u=>paws.map(([side,at],i)=>{const [h,z]=tread(u+offsets[i],reach,duty,lift);return [side*B.wide,B.ankle+h,at+z]});
const ambling=pace(.36,.66,.07,[.25,.75,0,.5]),trotting=pace(.52,.44,.13,[0,.5,.5,0]),running=pace(.8,.3,.2,[.5,.6,0,.1]);
const clips={
 stand:{seconds:4,pose:u=>pose({y:.006*sin(TAU*u),look:.5*sin(TAU*u)**3,turn:.2*sin(TAU*u),wag:.4*sin(TAU*u*3),tail:.1},planted())},
 // Head up, ears up: what was that?
 alert:{seconds:3,pose:u=>pose({y:.015,pitch:-.06,nod:-.18,face:-.1,look:.28*sin(TAU*u)**5,wag:.05*sin(TAU*u),tail:.3},planted(.02))},
 graze:{seconds:2.6,pose:u=>pose({y:-.03,pitch:.08,nod:1.62+.05*sin(TAU*u*2),face:1.05+.08*sin(TAU*u*2),look:.18*sin(TAU*u),wag:.5*sin(TAU*u*2)},planted(.08))},
 walk:{seconds:1.15,stride:.36/.66,pose:u=>pose({y:-.01+.012*cos(TAU*u*2),roll:.03*sin(TAU*u),nod:.06+.06*sin(TAU*u*2),wag:.2*sin(TAU*u),tail:.1},ambling(u))},
 trot:{seconds:.62,stride:.52/.44,pose:u=>pose({y:-.01+.03*cos(TAU*u*2+.6),pitch:.02*sin(TAU*u*2),nod:.1,wag:.2*sin(TAU*u),tail:.4},trotting(u))},
 bolt:{seconds:.5,stride:.8/.3,pose:u=>pose({y:-.02+.07*cos(TAU*(u+.1)),pitch:-.16*sin(TAU*(u+.1)),nod:.42,face:.1,tail:.7},running(u))},
 // On its haunches, tail round its feet.
 sit:{seconds:4.4,pose:u=>pose({y:-.13,z:-.03,pitch:-.62,nod:.36+.03*sin(TAU*u),look:.5*sin(TAU*u)**3,face:.05,wag:.7+.1*sin(TAU*u),tail:.7},[[.1,B.ankle,.14],[-.1,B.ankle,.14],[.14,B.ankle,-.02],[-.14,B.ankle,-.02]])},
 lie:{seconds:5,pose:u=>pose({y:-.42+.008*sin(TAU*u),nod:.5+.05*sin(TAU*u),look:.3,face:.2,wag:.9,tail:.2},[[.1,B.ankle,.5],[-.12,B.ankle,.44],[.22,B.ankle,-.2],[-.18,B.ankle,-.14]])},
 // Two goats, one plank.
 butt:{seconds:1.7,frames:34,pose:(k=>u=>{const p=k(u);return pose(p,planted(p.step,p.step*.7))})(tween([[0,{y:0,z:0,pitch:0,nod:.2,face:.2,step:0,tail:.3}],[.3,{y:.05,z:-.12,pitch:-.2,nod:-.1,face:0}],[.44,{y:-.05,z:.16,pitch:.1,nod:.95,face:1.1,step:.1}],[.6,{y:-.04,z:.1,pitch:.06,nod:.9,face:1.05,step:.1}]]))}
};
let four;
export function beasts(){
 return four??={label:'animals',...body(bake(names,clips,B),part=>{
  part('trunk',s=>{const b=through(s,lying);
   skin(b,white,round(6,.09,-.38,-.02),round(6,.15,-.24),round(6,.155,.1,.02),round(6,.115,.33,-.03));
   lid(b,white,round(6,.115,.33,-.03));s.face(white,...round(4,.09,-.38,-.02).map(lying).reverse());
  },{dye:1});
  part('neck',s=>s.hull(white,box(.075,.09,-.06,0,-.02),box(.05,.06,.3,0,.17),false),{dye:1});
  part('head',s=>{s.hull(white,box(.06,.09,-.03,0,.0),box(.055,.07,.09,0,-.01));s.hull(white,box(.034,.09,-.045,0,.15),box(.03,.08,.03,0,.13))},{dye:1});
  part('head',s=>{for(const d of [-1,1])s.block(0x17131f,d*.056,.045,.05,.012,.026,.028);s.block(0x2a2430,0,.005,.245,.036,.03,.02)});
  for(const leg of ['FL','FR','BL','BR']){
   part('up'+leg,s=>s.hull(white,box(.035,.045,-B.upper-.02),box(.05,.08,.06),false),{dye:1});
   part('lo'+leg,s=>s.hull(white,box(.024,.026,-B.lower-.02),box(.034,.042,.03),false),{dye:2});
  }
  part('head',s=>{for(const d of [-1,1]){s.beam(0xe8dcc0,[d*.035,.08,-.02],[d*.06,.22,-.1],.035,.03);s.beam(0xe8dcc0,[d*.06,.22,-.1],[d*.09,.26,-.21],.025,.02);s.face(white,[d*.05,.06,-.02],[d*.16,.05,-.05],[d*.06,.02,-.05])}s.hull(0xf6efe0,box(.018,.018,-.14,0,.15),box(.026,.03,-.03,0,.14))},{dye:0,wear:fur.goat});
  part('tail',s=>s.hull(white,box(.018,.02,.1,0,-.06),box(.03,.03,0,0,0)),{dye:2,wear:fur.goat});
  part('head',s=>{for(const d of [-1,1]){s.face(white,[d*.015,.08,-.01],[d*.07,.08,-.03],[d*.055,.2,-.03]);s.face(0x3a2028,[d*.07,.08,-.034],[d*.015,.08,-.014],[d*.055,.2,-.034])}},{dye:1,wear:fur.fox});
  part('head',s=>s.hull(0xfff4e4,box(.025,.07,-.05,0,.17),box(.03,.06,.0,0,.16)),{wear:fur.fox});
  part('tail',s=>{const b=through(s,([x,y,z])=>[x,-y*.35+z,-y]);skin(b,white,round(5,.03,-.02),round(5,.085,.2),round(5,.07,.36))},{dye:1,wear:fur.fox});
  part('tail',s=>{const b=through(s,([x,y,z])=>[x,-y*.35+z,-y]),top=round(5,.012,.54);skin(b,0xfff4e4,round(5,.07,.36),top);lid(b,0xfff4e4,top)},{wear:fur.fox});
  part('head',s=>{for(const d of [-1,1]){s.face(white,[d*.055,.08,-.03],[d*.06,.075,.05],[d*.1,-.05,.02]);s.face(white,[d*.06,.075,.05],[d*.055,.08,-.03],[d*.1,-.05,.02])}},{dye:2,wear:fur.dog});
  part('tail',s=>{s.beam(white,[0,0,0],[0,.1,-.12],.035);s.beam(white,[0,.1,-.12],[0,.24,-.1],.028)},{dye:1,wear:fur.dog});
  part('neck',s=>s.block('#ffd46b',0,.02,.14,.06,.07,.05),{wear:fur.bell});
 })};
}
const pelts={goat:[0xf2e7d2,0xc79a6b,0x6d5648,0xe3cfa8,0xfaf3e6],fox:[0xf0762e,0xe0602a],dog:[0xd9a760,0x5d4a45,0xf0e6d6]};
export const herd=(kind,count,extra=[])=>Array.from({length:count},(_,i)=>{
 const a=pelts[kind][i%pelts[kind].length];
 return {a,b:kind==='fox'?0x3a2430:kind==='goat'?0x4d3b36:a,wear:[fur[kind],...(i%3?[]:extra)]};
});

// --- on the wing ---------------------------------------------------------------------------

const wings=['trunk','head','wingL','tipL','wingR','tipR','tail','feet'];
function bird({y=0,z=0,pitch=0,roll=0,nod=0,look=0,poke=0,lift=0,tip=0,fold=0,fan=0,legs=1}){
 const trunk=hang(null,0,.12+y,z,pitch,0,roll),out=[trunk,hang(trunk,0,.07,.13+poke,nod-pitch,look)];
 for(const d of [1,-1]){
  const wing=hang(trunk,d*.05,.045,.03,0,d*fold*1.25,d*(lift+fold*.12));
  out.push(wing,hang(wing,d*.24,0,0,0,d*fold*.35,d*tip));
 }
 out.push(hang(trunk,0,.02,-.15,-fan*.3),hang(null,0,legs?0:.1+y,z,legs?0:1.3));
 return out;
}
const flight={
 perch:{seconds:3.6,pose:u=>bird({fold:1,look:.9*sin(TAU*u)**5,nod:.1*sin(TAU*u*2),pitch:-.12})},
 peck:{seconds:1.5,frames:26,pose:(k=>u=>bird({fold:1,...k(u)}))(tween([[0,{pitch:-.1,nod:0,poke:0}],[.2,{pitch:.55,nod:1.3,poke:.04}],[.3,{pitch:.3,nod:.7,poke:.02}],[.42,{pitch:.55,nod:1.3,poke:.04}],[.62,{pitch:-.1,nod:0,poke:0}]]))},
 walk:{seconds:.7,stride:.3,pose:u=>bird({fold:1,poke:.03*sin(TAU*u*2),y:.008*cos(TAU*u*2),roll:.04*sin(TAU*u)})},
 // Two and a half beats a second. The tips come after.
 flap:{seconds:.4,frames:16,pose:u=>bird({legs:0,lift:.12+.85*sin(TAU*u),tip:.75*sin(TAU*u-1.1),y:-.05*sin(TAU*u),pitch:-.06,fan:.5})},
 glide:{seconds:3,pose:u=>bird({legs:0,lift:.16+.06*sin(TAU*u),tip:-.12+.08*sin(TAU*u+.7),roll:.16*sin(TAU*u),fan:.4})}
};
let aloft;
export function birds(){
 return aloft??={label:'birds',...body(bake(wings,flight),part=>{
  part('trunk',s=>{const b=through(s,lying),top=round(5,.045,.17,-.03);skin(b,white,round(5,.02,-.19,-.02),round(5,.075,-.02),top);lid(b,white,top)},{dye:1});
  part('head',s=>{s.hull(white,box(.032,.036,-.035),box(.028,.032,.045));},{dye:3});
  part('head',s=>s.hull(0xff9f43,box(.012,.03,-.012,0,.05),box(.012,.02,.012,0,.045)));
  part('tail',s=>{s.face(white,[-.03,0,0],[.03,0,0],[.07,0,-.14],[-.07,0,-.14]);s.face(white,[-.07,-.004,-.14],[.07,-.004,-.14],[.03,-.004,0],[-.03,-.004,0])},{dye:2});
  for(const [name,d] of [['L',1],['R',-1]]){
   const both=(s,...q)=>{s.face(white,...q);s.face(white,...q.slice().reverse())};
   part('wing'+name,s=>both(s,[0,0,.07],[0,0,-.09],[d*.24,0,-.1],[d*.24,0,.09]),{dye:1});
   part('tip'+name,s=>both(s,[0,0,.09],[0,0,-.1],[d*.26,0,-.13]),{dye:2});
  }
  part('feet',s=>{for(const d of [-1,1])s.beam(0xff9f43,[d*.03,.1,0],[d*.035,0,.015],.012)});
 })};
}
export const flock={
 pigeon:[{a:0x8a93b8,b:0x3f4668,c:0x4fa08c},{a:0xb9c0d6,b:0x5a628a,c:0x5a628a},{a:0x6b7196,b:0x2f3452,c:0x7a5f9e},{a:0xefe9e4,b:0x8f8aa0,c:0xefe9e4}],
 gull:[{a:0xffffff,b:0x4a5068,c:0xffffff},{a:0xe9eef8,b:0x39405a,c:0xffffff}],
 lark:[{a:0xffc94a,b:0x9a5b2a,c:0xff8a4c}]
};
