// What walks, plods and flies with the Terrace watch.
//
// Stilt walkers harvest the tops of the fog combs and wade through a fight like
// herons. Bellnecks are the pack animals of the high fields: shaggy, with a neck as
// long as a ladder and a row of small bells down the front of it. Lampkites are paper
// kites with a seat and one lamp.
//
// All of them are drawn to the scale of a person (1.8 tall) and baked like the beasts
// of the armies: see war-rig.mjs.
import {Vector3} from './three.mjs';
import {TAU} from './city-geometry.mjs';
import {bake,body,hang,limb,through,tread,tween} from './war-rig.mjs';
import {box,cloth,lid,round,skin} from './war-cast.mjs';
import {lantern,stick,twice,warm} from './vigil-cast.mjs';

const {sin,cos,max,min,abs,PI}=Math;
const v=(x,y,z)=>new Vector3(x,y,z);
// The number that a look wears while its lamp is lit.
const burns=5;
const bamboo=0xb99a52,cane=0x8f7338,dark=0x2a2a3c,wrap=0xe2cd98,red=0xd8402f,rim=0x6e5530,mirror=0xe9f6ff,brass=0xd6a94e;

// --- stilt walkers ------------------------------------------------------------------

const S={hip:2.62,wide:.13,thigh:.62,stilt:2.16,shoulder:.23,upper:.3,fore:.31};
const stiltNames=['hips','torso','head','cloak','armL','foreL','armR','foreR','tool','upL','loL','upR','loR'];
// Hands are measured from the shoulder in the frame of the chest, as in crowd.mjs.
function stiltPose({x=0,y=0,z=0,turn=0,lean=.06,twist=0,tip=0,nod=0,look=0,sway=0,lx=.1,ly=-.4,lz=.2,rx=.1,ry=-.2,rz=.3,aimX=0,aimY=.7,aimZ=.7},feet){
 const hips=hang(null,x,S.hip+y,z,0,turn,tip),torso=hang(hips,0,.08,0,lean,twist,0),out=[hips,torso,hang(torso,0,.5,0,nod-lean*.6,look-twist),hang(torso,0,.4,-.11,.08+sway,0,sway*.4)];
 let hand;
 for(const [d,hx,hy,hz] of [[1,lx,ly,lz],[-1,rx,ry,rz]]){
  const shoulder=v(d*S.shoulder,.42,0).applyMatrix4(torso),goal=v(d*(S.shoulder+hx),.42+hy,hz).applyMatrix4(torso),pole=v(d*.8,-.5,-.6).transformDirection(torso),[a,b,end]=limb(shoulder,goal,S.upper,S.fore,pole.negate());
  out.push(a,b);hand=end;
 }
 // What the right hand holds points along its own +Z.
 const aim=v(aimX,aimY,aimZ).transformDirection(torso);
 out.push(hang(null,hand.x,hand.y,hand.z,-Math.asin(max(-1,min(1,aim.y))),Math.atan2(aim.x,aim.z)));
 for(const [d,foot] of [[1,feet[0]],[-1,feet[1]]]){
  const hip=v(d*S.wide,0,0).applyMatrix4(hips);
  out.push(...limb(hip,v(...foot),S.thigh,S.stilt,v(d*.15,.1,1)).slice(0,2));
 }
 return out;
}
const poles=[[.24,.02,0],[-.24,.02,0]];
// Nobody can stand still on stilts: one foot is always about to be put somewhere.
const shifting=u=>poles.map(([x],i)=>{const [h,z]=tread(u+i*.5,.16,.76,.2);return [x+(i?-.03:.03)*sin(TAU*u),.02+h,z]});
const wading=u=>poles.map(([x],i)=>{const [h,z]=tread(u+i*.5,2.1,.6,.62);return [x*.8,.02+h,z]});
const stiltClips={
 glide:{seconds:2.8,frames:36,pose:u=>stiltPose({x:.07*sin(TAU*u),y:-.05+.02*cos(2*TAU*u),lean:.05+.03*sin(TAU*u),tip:-.03*sin(TAU*u),look:.35*sin(TAU*u),sway:.07*sin(TAU*u-.6),lx:.22,ly:-.34+.05*sin(TAU*u),aimZ:.5},shifting(u))},
 // Long and slow, the whole body over the foot that stands.
 stride:{seconds:2,stride:2.1/.6,frames:40,pose:u=>{const s=sin(TAU*u);return stiltPose({x:.1*sin(TAU*(u+.02)),y:-.13+.06*cos(2*TAU*(u-.1)),lean:.16+.03*cos(2*TAU*u),twist:.13*cos(TAU*u),tip:-.04*s,sway:.16+.07*sin(2*TAU*u),lx:.28,ly:-.3-.08*s,lz:.16+.1*cos(TAU*u),aimY:.85,aimZ:.5},wading(u))}},
 // The long flail comes round from behind and low through the bells.
 sweep:{seconds:2.5,frames:52,pose:(k=>u=>stiltPose(k(u),shifting(0).map(([x,,z],i)=>[x*1.5,.02,z+(i?-.5:.62)])))(tween([
  [0,{x:0,y:-.24,z:0,turn:0,lean:.14,twist:0,tip:0,nod:.12,look:0,sway:.06,lx:-.12,ly:-.24,lz:.34,rx:.06,ry:-.2,rz:.32,aimX:0,aimY:.7,aimZ:.7}],
  [.24,{y:-.2,z:-.16,turn:-.3,twist:-.7,lean:0,look:.3,rx:.3,ry:.06,rz:-.16,lx:-.3,ly:-.1,lz:.34,aimX:-.7,aimY:.6,aimZ:-.6,sway:-.1}],
  [.44,{y:-.4,z:.22,turn:.05,twist:.05,lean:.5,nod:-.05,rx:.04,ry:-.3,rz:.5,lx:-.2,ly:-.34,lz:.44,aimX:-.25,aimY:-.35,aimZ:1,sway:.42}],
  [.54,{y:-.4,z:.2,turn:.2,twist:.5,lean:.46,rx:-.2,ry:-.34,rz:.36,aimX:1,aimY:-.3,aimZ:.5,sway:.34}],
  [.78,{y:-.26,z:.04,turn:.1,twist:.3,lean:.2,rx:-.04,ry:-.24,rz:.34,aimX:.7,aimY:.4,aimZ:.6,sway:.02}]]))},
 // Up into the mist with both hands.
 gather:{seconds:3.8,frames:44,pose:(k=>u=>stiltPose(k(u),shifting(u)))(tween([
  [0,{x:0,y:-.05,lean:.0,twist:0,nod:-.2,look:0,sway:.03,lx:-.05,ly:.1,lz:.4,rx:-.02,ry:.26,rz:.28,aimX:0,aimY:1,aimZ:.25}],
  [.4,{x:.05,y:-.0,lean:-.14,nod:-.36,ry:.44,rz:.16,ly:.26,lz:.34,aimZ:.1}],[.7,{x:-.04,y:-.12,lean:.16,nod:-.05,ry:-.06,rz:.4,ly:-.16,lz:.44,aimY:.7,aimZ:.7}]]))}
};
function stiltBody(part){
 const coat={dye:1},straw={dye:2};
 part('hips',s=>skin(s,0xffffff,box(.2,.17,-.42),box(.16,.13,.02),box(.14,.11,.12)),coat);
 part('hips',s=>{s.hull(red,box(.158,.128,.05),box(.152,.122,.09),false);for(const [a,l] of [[.02,-.5],[.09,-.4]])cloth(s,red,0x9c2c22,[a,.05,.135],[a+.01,l,.21],[a+.045,l+.03,.205],[a+.05,.05,.135])});
 part('torso',s=>{skin(s,0xffffff,box(.14,.105,0),box(.2,.125,.28),box(.18,.11,.4),box(.08,.07,.48));lid(s,0xffffff,box(.08,.07,.48))},coat);
 part('head',s=>{s.hull(0xffffff,box(.05,.05,-.05),box(.05,.05,.03),false);skin(s,0xffffff,round(6,.07,0,.02),round(6,.11,.1,.01),round(6,.09,.25));for(const d of [-1,1])s.face(0x241d2b,[d*.042-.02,.12,.112],[d*.042+.02,.12,.11],[d*.042,.15,.11])},{dye:3});
 part('head',s=>{const n=9,b=round(n,.46,.14,-.01),t=round(n,.08,.38,-.01);for(let i=0;i<n;i++){const j=(i+1)%n;s.face([0xd8c79c,0xffffff,0xffffff,0xd8c79c],b[i],t[i],t[j],b[j]);s.face(0x5b4a35,[0,.22,-.01],b[i],b[j])}},straw);
 part('head',s=>{const at=i=>[.11*cos(i*TAU/6),.43+.055*sin(i*TAU/6),.03-.09*sin(i*TAU/6)];for(let i=0;i<6;i++){s.face([mirror,0xb9dcf0,0xffffff],[0,.44,.03],at(i),at(i+1));s.face(cane,[0,.41,.01],at(i+1),at(i))}});
 // A cloak that reaches half way down to the knees of the stilts.
 part('cloak',s=>{const n=8;for(const [y0,r0,y1,r1,tip] of [[.06,.1,-.2,.32,.08],[-.14,.26,-.62,.45,.16],[-.56,.4,-1.06,.56,.22]])for(let i=0;i<n;i++){
  const a=.7+(TAU-1.4)*i/n,b=.7+(TAU-1.4)*(i+1)/n,m=(a+b)/2,at=(q,r,y)=>[r*sin(q),y,r*.8*cos(q)+.11],tone=i%2?0xffffff:0xe3d6bd;
  cloth(s,[tone,0xc9b894,0xc9b894,tone],0x6f5c3c,at(a,r0,y0),at(a,r1,y1),at(b,r1,y1),at(b,r0,y0));cloth(s,0xe9dcc0,0x6f5c3c,at(a,r1,y1),at(m,r1+.03,y1-tip*(.6+.5*((i*5)%3)/2)),at(b,r1,y1))}},straw);
 for(const d of ['L','R']){
  part('arm'+d,s=>s.hull(0xffffff,box(.055,.058,-S.upper),box(.074,.076,.05),false),coat);
  part('fore'+d,s=>{s.hull(wrap,box(.038,.04,-S.fore+.02),box(.06,.062,0),false)});part('fore'+d,s=>s.block(0xffffff,0,-S.fore-.03,.01,.07,.11,.085),{dye:3});
  part('up'+d,s=>s.hull(dark,box(.08,.085,-S.thigh-.02),box(.1,.105,.04),false));
  // The shin is lashed to the stilt. The stilt goes on for twice its length.
  part('lo'+d,s=>{
   s.hull(dark,box(.07,.075,-.2),box(.085,.09,.02),false);s.hull(wrap,box(.05,.055,-.46),box(.066,.07,-.18),false);s.block(0x4d3a34,0,-.5,.05,.12,.07,.28);
   s.beam(bamboo,[0,.1,-.07],[0,-S.stilt,0],.075);for(const y of [-.16,-.4])s.block(red,0,y,-.02,.17,.05,.19);for(const y of [-.9,-1.4])s.block(cane,0,y,-.03,.095,.05,.095);
   s.hull(cane,box(.07,.07,-S.stilt-.02),box(.045,.045,-S.stilt+.2));
  });
 }
 // A flail as long as the walker is tall: a bamboo, two rings, and the beater.
 part('tool',s=>{s.beam(bamboo,[0,0,-.7],[0,0,1.7],.05);for(const z of [-.3,.5,1.2])s.beam(cane,[0,0,z],[0,0,z+.05],.066);s.beam(brass,[0,0,1.66],[0,-.05,1.82],.075);s.beam(0x6b4a30,[0,-.05,1.82],[0,-.5,2.7],.13);for(const [y,z] of [[-.16,2.04],[-.4,2.5]])s.block(brass,0,y,z,.17,.1,.12);lantern(s,0,.22,1.3,.13,.16,6,false)});
 part('tool',s=>lantern(s,0,.22,1.3,.13,.16),{wear:burns});
}

// --- bellnecks ----------------------------------------------------------------------

const B={high:1.52,wide:.36,front:.62,back:-.66,upper:.72,lower:.8,ankle:.06};
const bellNames=['trunk','neck','throat','head','tail','upFL','loFL','upFR','loFR','upBL','loBL','upBR','loBR','bells','load'];
const hooves=[[1,B.front],[-1,B.front],[1,B.back],[-1,B.back]];
// `reach` lays the neck forward and down, `curl` bends it back up again.
function bellPose({x=0,y=0,z=0,pitch=0,yaw=0,roll=0,reach=0,side=0,curl=0,nod=0,look=0,tail=0,ring=0,jolt=0},feet){
 const trunk=hang(null,x,B.high+y,z,pitch,yaw,roll),neck=hang(trunk,0,.2,.82,.42+reach,side),throat=hang(neck,0,.92,0,-.3+curl,side*.6),head=hang(throat,0,.88,0,.12-reach-curl*.8+nod,look),out=[trunk,neck,throat,head,hang(trunk,0,.26,-1.02,.3+tail)];
 hooves.forEach(([d,at],i)=>{
  const hip=v(d*B.wide,-.06,at).applyMatrix4(trunk);
  out.push(...limb(hip,v(...feet[i]),B.upper,B.lower,v(d*.12,.1,i<2?1:-1)).slice(0,2));
 });
 out.push(hang(neck,0,0,.0,-.1*ring,0,.3*ring),hang(trunk,0,.52+jolt,0,0,0,-roll*.6));
 return out;
}
const placed=()=>hooves.map(([d,at])=>[d*(B.wide+.03),B.ankle,at]);
const legs=(reach,duty,lift,offsets)=>u=>hooves.map(([d,at],i)=>{const [h,z]=tread(u+offsets[i],reach,duty,lift);return [d*(B.wide+.02),B.ankle+h,at+z]});
const plodding=legs(.92,.7,.2,[.25,.75,0,.5]),galloping=legs(1.7,.3,.42,[.52,.64,0,.12]);
const bellClips={
 // Chews, looks round, shifts its weight.
 parked:{seconds:5,frames:44,pose:u=>{const s=sin(TAU*u);return bellPose({x:.03*s,y:-.03+.012*cos(2*TAU*u),roll:.015*s,reach:.05*sin(TAU*u+1),side:.2*sin(TAU*u)**3,curl:.06*s,nod:.07*sin(6*TAU*u),look:.4*sin(TAU*u)**3,tail:.12*sin(3*TAU*u),ring:.16*sin(2*TAU*u)},placed())}},
 // Two legs of one side after the other, and the neck answers every step.
 plod:{seconds:1.9,stride:.92/.7,frames:36,pose:u=>{const s=sin(TAU*u),c=cos(2*TAU*u);return bellPose({x:.04*s,y:-.05+.025*c,pitch:.02*c,roll:.035*s,reach:.1+.09*cos(2*TAU*u+.8),curl:-.05-.07*cos(2*TAU*u+.8),nod:.05*c,look:.06*s,tail:.14*s,ring:.45*sin(2*TAU*u-.6),jolt:.02*c},plodding(u))}},
 // Heads down in one line, and through.
 gallop:{seconds:.86,stride:1.7/.3,frames:32,pose:u=>{const s=sin(TAU*(u+.12)),c=cos(TAU*(u+.12));return bellPose({y:-.06+.13*c,pitch:-.13*s,reach:.66+.1*sin(TAU*(u-.1)),curl:.12+.08*s,nod:-.08+.08*c,tail:-.9+.3*s,ring:.9*sin(TAU*u),jolt:.05*c},galloping(u))}},
 graze:{seconds:4.4,frames:40,pose:u=>{const s=sin(TAU*u);return bellPose({y:-.08,pitch:.06,reach:1.62+.04*s,side:.1*s,curl:.52+.05*sin(2*TAU*u),nod:.1+.1*sin(5*TAU*u),tail:.16*sin(2*TAU*u),ring:.1*s},placed().map(([x,y,z],i)=>[x*(i<2?1.35:1),y,z+(i===0?.24:0)]))}}
};
export const pack={panniers:1,sheaves:2,saddle:3,lamp:4,rider:6};
const lance=7;
function bellBody(part){
 const wool={dye:1},cloths={dye:2},on=([x,y,z])=>[x,z,-y];
 // A long body with a high shoulder, and wool that hangs below the belly in locks.
 part('trunk',s=>{const b=through(s,on),ring=(y,w,up,down)=>Array.from({length:8},(_,i)=>{const a=-(i+.5)/8*TAU,c=cos(a);return [w*sin(a),y,c>0?-c*down:-c*up]});
  // Section.hull wants rings that run clockwise from above; `on` lays them on their side,
  // and what was below is in front then.
  skin(b,[0xefe6d8,0xffffff,0xffffff,0xd8cdbd],ring(-.98,.22,.42,.12),ring(-.55,.46,.56,.46),ring(.05,.45,.36,.46),ring(.72,.43,.42,.4),ring(1.02,.2,.28,.12));
  lid(b,0xd8cdbd,ring(1.02,.2,.28,.12));lid(b,0xffffff,ring(-.98,.22,.42,.12).reverse());
 },wool);
 // The locks are broad and lie over each other, or they would read as teeth.
 part('trunk',s=>{for(const d of [-1,1])for(let i=0;i<7;i++){const z=-.8+i*.26,l=-.52-.16*((i*5)%4)/3,o=.012*(i%2),q=[[d*(.465+o),.06,z-.2],[d*(.465+o),.06,z+.2],[d*(.44+o),l,z+.13],[d*(.43+o),l*.88,z-.13]];cloth(s,[0xffffff,0xffffff,0xd6c8b2,0xd6c8b2],0xc4b59f,...(d>0?q.reverse():q))}},wool);
 part('neck',s=>{s.hull(0xffffff,box(.2,.27,-.14,0,-.02),box(.12,.15,.96),false);for(let i=0;i<5;i++){const y=.0+i*.2;cloth(s,[0xffffff,0xffffff,0xb9a78e],0x9c8b76,[.05,y+.24,-.16],[-.05,y+.24,-.16],[0,y-.1,-.34+.02*i])}},wool);
 part('throat',s=>{s.hull(0xffffff,box(.12,.15,-.05),box(.095,.115,.92),false);for(let i=0;i<4;i++){const y=.1+i*.2;cloth(s,[0xffffff,0xffffff,0xb9a78e],0x9c8b76,[.045,y+.22,-.12],[-.045,y+.22,-.12],[0,y-.06,-.26])}},wool);
 // A long calm face, ears like leaves, and one flat horn that bends back.
 part('head',s=>{const b=through(s,on);skin(b,[0xd9ccb8,0xffffff,0xffffff],round(6,.065,-.48,-.08),round(6,.09,-.32,-.05),round(6,.14,-.02,0,1.15),round(6,.1,.16,0,1.1));lid(b,0x4a3b3a,round(6,.065,-.48,-.08).reverse());lid(b,0xffffff,round(6,.1,.16,0,1.1));
  for(const d of [-1,1])cloth(s,0xffffff,0xc79a86,[d*.1,.08,-.06],[d*.34,.12,-.14],[d*.12,.0,-.1])},wool);
 part('head',s=>{for(const d of [-1,1])s.face(0x1d1722,...(q=>d>0?q:q.reverse())([[d*.135,.02,.04],[d*.13,.09,.05],[d*.115,.04,.12]]));const p=[[0,.12,.0],[0,.32,-.06],[0,.44,-.24],[0,.42,-.42]];for(let i=1;i<p.length;i++)s.beam(0xe8dcc0,p[i-1],p[i],.13-.03*i,.05)});
 part('tail',s=>{s.beam(0xffffff,[0,0,0],[0,-.1,-.3],.08);skin(s,[0xffffff,0xb9a78e],round(5,.05,-.95,-.32),round(5,.13,-.6,-.34),round(5,.05,-.06,-.28))},wool);
 for(const leg of ['FL','FR','BL','BR']){
  part('up'+leg,s=>s.hull(0xffffff,box(.085,.1,-B.upper),box(.15,.19,.1),false),wool);
  part('lo'+leg,s=>{skin(s,[0xb9a78e,0xffffff],box(.05,.055,-B.lower+.1),box(.055,.06,-.34),box(.09,.1,.02));s.hull(0xffffff,box(.1,.11,-B.lower+.12),box(.06,.065,-B.lower+.34),false)},wool);
  part('lo'+leg,s=>s.hull(0x3a2f33,box(.085,.1,-B.lower-.06),box(.07,.08,-B.lower+.1)));
 }
 // Bells down the front of the neck. They swing on their cord.
 part('bells',s=>{s.beam(red,[0,.02,.31],[0,.9,.2],.035);for(let i=0;i<4;i++){const y=.76-i*.22,z=.25+i*.035,r=.05+.016*i;s.hull(brass,round(6,r*1.25,y-.17,z),round(6,r*.7,y,z))}});
 // A blanket with a woven border, and what lies on it.
 part('load',s=>{for(const d of [-1,1]){const a=[[d*.02,.08,-.5],[d*.02,.08,.42],[d*.5,-.14,.44],[d*.5,-.14,-.52]],b=[[d*.5,-.14,-.52],[d*.5,-.14,.44],[d*.53,-.5,.42],[d*.53,-.5,-.5]];for(const q of [a,b]){const f=d>0?q.slice().reverse():q;s.face(0xffffff,...f)}}},cloths);
 part('load',s=>{for(const d of [-1,1]){const q=[[d*.54,-.42,-.5],[d*.54,-.42,.42],[d*.545,-.5,.42],[d*.545,-.5,-.5]];s.face(red,...(d>0?q.reverse():q));for(let i=0;i<5;i++)s.beam(0xf0d890,[d*.545,-.5,-.42+i*.2],[d*.55,-.62,-.42+i*.2],.03)}});
 part('load',s=>{for(const d of [-1,1])for(const z of [-.28,.24]){skin(s,[0x9a7a3c,0xc8a45a],round(7,.16,-.5,z,1,d*.7),round(7,.23,-.22,z,1,d*.7),round(7,.24,.04,z,1,d*.7));lid(s,z>0?0xe8d06a:0x7fae58,round(7,.22,.05,z,1,d*.7))}s.beam(rim,[-.7,.12,0],[.7,.12,0],.05)},{wear:pack.panniers});
 part('load',s=>{for(const d of [-1,1])for(let i=0;i<4;i++)s.beam(i%2?0xe6c878:0xd0a850,[d*(.34+.12*(i%2)),.14+.12*(i>>1),-.7],[d*(.36+.12*(i%2)),.2+.12*(i>>1),.62],.17);s.beam(red,[-.56,.3,0],[.56,.3,0],.05,.3)},{wear:pack.sheaves});
 part('load',s=>{s.hull(0x8a4a34,box(.24,.34,.06),box(.2,.3,.14));s.beam(rim,[0,.1,.3],[0,.38,.36],.07);s.beam(rim,[-.16,.1,-.3],[.16,.1,-.3],.06,.3);for(const d of [-1,1])s.beam(rim,[d*.26,.06,0],[d*.54,-.46,.04],.035)},{wear:pack.saddle});
 part('load',s=>{s.beam(bamboo,[0,.04,-.42],[0,1.05,-.52],.05);s.beam(bamboo,[0,1.02,-.52],[0,1.0,-.12],.04);lantern(s,0,.76,-.14,.17,.21,7,false)},{wear:pack.lamp});
 part('load',s=>lantern(s,0,.76,-.14,.17,.21,7),{wear:burns});
 // Whoever rides leans into it, with the fog comb under one arm like a lance, its lamp
 // out in front, and the reed cloak flying.
 part('load',s=>{skin(s,0xffffff,box(.17,.14,.1),box(.15,.12,.34,0,.06),box(.2,.13,.6,0,.14),box(.08,.07,.76,0,.18));for(const d of [-1,1]){stick(s,0xffffff,[d*.2,.62,.14],[d*.31,.42,.2+.1*d],.14,.11);stick(s,0xffffff,[d*.31,.42,.2+.1*d],[d*.2-.06,.4,.5+.12*d],.1,.08)}},{dye:2,wear:pack.rider});
 part('load',s=>{
  for(const d of [-1,1]){stick(s,dark,[d*.1,.18,.02],[d*.47,.04,.28],.2,.16);stick(s,wrap,[d*.47,.04,.28],[d*.5,-.44,.1],.13,.09)}
  s.hull(red,box(.16,.13,.3,0,.05),box(.16,.13,.36,0,.06),false);s.hull(0xc98a5e,box(.08,.085,.76,0,.22),box(.09,.09,.98,0,.23),false);
  const n=7,b=round(n,.42,.96,.22),t=round(n,.06,1.17,.2);for(let i=0;i<n;i++){const j=(i+1)%n;s.face([0xd8b25c,0xefd596,0xefd596,0xd8b25c],b[i],t[i],t[j],b[j]);s.face(0x5b4a35,[0,1.02,.22],b[i],b[j])}
  s.face(mirror,[.12,1.19,.2],[0,1.25,.1],[-.12,1.19,.2],[0,1.12,.32]);
  for(let i=0;i<5;i++){const x=(i-2)*.13,o=Math.abs(i-2)*.04;cloth(s,[0xe8c87c,0xe8c87c,0xb99148,0xb99148],0x6f5c3c,[x-.07,.7-o,.06],[x+.07,.7-o,.06],[x*1.7+.1,.5-o,-.55-.08*(i%2)],[x*1.7-.1,.5-o,-.55-.08*(i%2)]);cloth(s,0xd8b25c,0x6f5c3c,[x*1.7-.1,.5-o,-.55-.08*(i%2)],[x*1.7+.1,.5-o,-.55-.08*(i%2)],[x*1.9,.36-o,-.88])}
  stick(s,bamboo,[-.3,.42,-.7],[-.3,.36,1.7],.06);for(const [a,b] of [[[-.3,.36,1.66],[-.62,.36,1.95]],[[-.62,.36,1.95],[-.62,.36,2.3]],[[-.3,.36,1.66],[.02,.36,1.95]],[[.02,.36,1.95],[.02,.36,2.3]]])stick(s,cane,a,b,.07);
  for(let i=0;i<4;i++)stick(s,0xdfe9ea,[-.54+.16*i,.36,1.8],[-.54+.16*i,.36,2.42],.035);
  lantern(s,-.3,.1,1.45,.14,.18,6,false);
 },{wear:pack.rider});
 part('load',s=>lantern(s,-.3,.1,1.45,.14,.18,6),{wear:lance});
}

// --- lampkites ----------------------------------------------------------------------

const kiteNames=['sail','wingL','wingR','rider','lamp','tail1','tail2','tail3'];
function kitePose({y=0,pitch=0,roll=0,wing=0,lean=0,swing=0,tail=0}){
 const sail=hang(null,0,y,0,pitch,0,roll),out=[sail,hang(sail,.5,0,.1,0,0,.16+wing),hang(sail,-.5,0,.1,0,0,-.16-wing),hang(sail,.16*lean,-.66,.05,-pitch*.6,0,-roll*.7+.35*lean),hang(sail,0,-1.12,.1,swing-pitch*.7,0,-roll*.8)];
 let last=hang(sail,0,-.02,-1.2,.12+tail);out.push(last);
 for(let i=1;i<3;i++){last=hang(last,0,0,-.86,tail*.9,tail*(i===1?1:-1));out.push(last)}
 return out;
}
const kiteClips={
 soar:{seconds:4.2,frames:44,pose:u=>{const s=sin(TAU*u);return kitePose({y:.14*s,pitch:.06*cos(TAU*u),roll:.13*sin(TAU*u+.5),wing:.05*sin(2*TAU*u),lean:.3*s,swing:.18*sin(2*TAU*u),tail:.3*sin(2*TAU*u)})}},
 swoop:{seconds:1.2,frames:24,pose:u=>kitePose({y:.03*sin(TAU*u),wing:-.1+.05*sin(2*TAU*u),swing:.5+.1*sin(2*TAU*u),tail:.16*sin(2*TAU*u)})},
 heel:{seconds:2,frames:32,pose:u=>kitePose({roll:.08*sin(TAU*u),wing:.06*sin(TAU*u),lean:1+.1*sin(TAU*u),swing:.3+.1*sin(2*TAU*u),tail:.34*sin(2*TAU*u)})}
};
function kiteBody(part){
 // Six sides, paper on bamboo, an indigo band and a red eye. It bows in the wind.
 const both=(s,a,b,...q)=>{s.face(a,...q);s.face(b,...q.slice().reverse())};
 // From below it is paper with a lamp in front of it: warm in the middle, dusky at
 // the tips. These are painted light, not lamps.
 part('sail',s=>{const n=[.5,.02,1.02],m=[-.5,.02,1.02],a=[.5,0,-1],b=[-.5,0,-1],c=[0,.16,0];for(const [p,q] of [[n,m],[m,b],[b,a],[a,n]]){s.face(0xffffff,c,p,q);s.face(['#d8a55e','#a97d4e','#a97d4e'],c,q,p)}},{dye:1});
 part('sail',s=>{const y=.1;both(s,red,0xb03426,...[0,1,2,3].map(i=>[.2*cos(i*PI/2),y+.075,.2*sin(i*PI/2)]).reverse());s.beam(bamboo,[0,.0,1.12],[0,-.03,-1.2],.05);s.beam(bamboo,[-.52,.0,.6],[.52,.0,.6],.04);s.beam(bamboo,[-.52,-.02,-.6],[.52,-.02,-.6],.04);for(const d of [-1,1])s.beam(rim,[d*.34,.0,.2],[d*.16,-.7,.05],.02);s.beam(rim,[0,-.7,.08],[0,-1.12,.1],.018)});
 for(const [name,d] of [['wingL',1],['wingR',-1]]){
  part(name,s=>{const q=[[0,.02,.92],[d*1.55,.1,.42],[d*1.62,.06,-.5],[0,0,-1.1]],f=d>0?q:q.slice().reverse(),dusk=['#a97d4e','#66514f','#66514f','#a97d4e'];s.face([0xffffff,0xe9dcbc,0xe9dcbc,0xffffff],...(d>0?q:q.slice().reverse()));s.face(d>0?dusk.slice().reverse():dusk,...f.slice().reverse())},{dye:1});
  part(name,s=>{const q=[[d*.98,.1,.6],[d*1.3,.115,.5],[d*1.34,.085,-.6],[d*1.0,.07,-.74]],f=d>0?q:q.slice().reverse();s.face(0x3c4f96,...f);s.face('#39406e',...f.slice().reverse().map(([x,y,z])=>[x,y-.05,z]))},{dye:2});
  part(name,s=>{s.beam(bamboo,[0,-.0,.62],[d*1.58,.07,.38],.04);s.beam(bamboo,[0,-.02,-.6],[d*1.6,.04,-.44],.04)});
 }
 // The rider sits upright in a sling, knees forward, hands on the two lines.
 part('rider',s=>{s.hull(0x2f7d63,box(.13,.1,-.02),box(.18,.12,.4));s.hull(dark,box(.16,.3,-.12,0,.16),box(.15,.28,.02,0,.14));for(const d of [-1,1]){s.beam(wrap,[d*.09,-.06,.42],[d*.09,-.44,.36],.09);s.beam(0x2f7d63,[d*.19,.34,.0],[d*.26,.6,.16],.09)}});
 part('rider',s=>{const n=7,b=round(n,.34,.6),t=round(n,.05,.82);s.hull(0xc98a5e,box(.08,.085,.4),box(.09,.09,.62),false);for(let i=0;i<n;i++){const j=(i+1)%n;s.face(0xe2bd68,b[i],t[i],t[j],b[j]);s.face(0x5b4a35,[0,.68,0],b[i],b[j])}});
 part('lamp',s=>{s.beam(rim,[0,0,0],[0,-.2,0],.02);lantern(s,0,-.44,0,.23,.27,8,false)});part('lamp',s=>lantern(s,0,-.44,0,.23,.27,8),{wear:burns});
 for(const [i,name] of ['tail1','tail2','tail3'].entries())part(name,s=>{s.beam(rim,[0,0,0],[0,0,-.86],.02);for(let k=0;k<2;k++){const z=-.28-k*.42,r=.16-.03*i;both(s,(k+i)%2?0x3c4f96:0xfff0cf,(k+i)%2?0x26335f:0xd9c79e,[r,0,z],[0,0,z-.17],[-r,0,z],[0,0,z+.17])}});
}

// --- cranes -------------------------------------------------------------------------

// They fish between the seedlings and are the first to know when something is wrong.
// White, with indigo in the tips of their wings and a red crown: the bird that somebody
// carved beside the way into the mine.
const craneNames=['trunk','neck','throat','head','tail','wingL','tipL','wingR','tipR','legL','shinL','legR','shinR'];
const C={hip:.86,thigh:.42,shin:.46,wing:.56,hand:.72},sized=(m,x,y,z)=>m.clone().scale(v(x,y,z));
// `spread` opens the wings, `beat` lifts them, `late` is how far the hands are behind.
function cranePose({y=0,z=0,pitch=0,roll=0,reach=0,bow=0,nod=0,look=0,spread=0,beat=0,late=0,sweep=0,drop=0},feet){
 const trunk=hang(null,0,C.hip+.12+y,z,pitch,0,roll),neck=hang(trunk,0,.1,.3,-.25+reach*1.5+bow,look*.4),throat=hang(neck,0,.32,0,.62-reach*.6-bow*.25,look*.3),head=hang(throat,0,.32,0,.1-reach*.95-bow*.55+nod,look*.5),out=[trunk,neck,throat,head,hang(trunk,0,.06+.05*drop,-.36,-.55*drop)];
 for(const d of [1,-1]){
  // Folded, a wing lies along the flank with its back to the outside. Its feathers slide
  // over each other, so it is narrower then, and the dark ones hang down over the tail.
  const shut=1-spread,wing=hang(hang(trunk,d*(.12+.035*shut),.1*spread+.01*shut,.13+.09*shut,1.16*shut,d*(1.66*shut+sweep*spread),d*beat*spread),0,0,0,0,-d*.12*shut),long=1-.08*shut;
  out.push(sized(wing,long,1,1-.4*shut),sized(hang(wing,d*C.wing*long,.012*shut,0,0,d*(sweep*.7*spread-.3*shut),d*(late*spread+.1*shut)),1-.4*shut,1,1-.42*shut));
 }
 for(const [i,d] of [1,-1].entries()){
  if(feet){const hip=v(d*.075,-.1,-.06).applyMatrix4(trunk);out.push(...limb(hip,v(...feet[i]),C.thigh,C.shin,v(0,.1,-1)).slice(0,2))}
  // In the air the legs trail behind.
  else{const thigh=hang(trunk,d*.06,-.08,-.12,1.42);out.push(thigh,hang(thigh,0,-C.thigh,0,.1))}
 }
 return out;
}
const craneClips={
 // Lift a foot, wait, put it down. In between the bill goes into the water.
 wade:{seconds:6.4,frames:44,pose:(k=>u=>cranePose(k(u),[0,.5].map((o,i)=>{const [h,z]=tread(u+o,.34,.74,.2);return [(i?-1:1)*.085,.02+h,z-.02]})))(tween([
  [0,{y:0,reach:0,bow:0,nod:0,look:.25,pitch:.02,drop:1}],[.2,{look:-.1,bow:.1}],[.34,{y:-.05,reach:.5,bow:1.55,nod:.35,look:-.1,pitch:.2}],[.42,{y:-.05,reach:.62,bow:1.7,nod:.4,pitch:.22}],[.52,{reach:0,bow:-.05,nod:-.25,look:0,pitch:-.03}],[.76,{look:.5}]]))},
 // The wing goes down as a whole, and up with a bent wrist.
 flap:{seconds:1.15,frames:26,pose:u=>{const s=sin(TAU*u),c=cos(TAU*u);return cranePose({y:-.1*s,pitch:-.05+.05*c,reach:1,spread:1,beat:.14+.62*s,late:-.3*c-.12*(s>0?0:-s)-.05,sweep:.1+.12*c})}},
 glide:{seconds:3.4,frames:30,pose:u=>{const s=sin(TAU*u);return cranePose({y:.03*s,reach:1,look:.16*sin(TAU*u+1),spread:1,beat:.12+.04*s,late:-.06-.03*s,sweep:.12,roll:.05*s})}}
};
function craneBody(part){
 const on=([x,y,z])=>[x,z,-y],down={dye:1},ink={dye:2},leg=0x5a4a48,bill=0xd39a4a;
 part('trunk',s=>{const b=through(s,on),ring=(y,w,h,z)=>round(5,w,y,z,h/w);skin(b,[0xffffff,0xf2f5f8,0xc9d2dc],ring(-.36,.06,.07,.06),ring(-.12,.17,.18,.0),ring(.2,.15,.15,.02),ring(.42,.04,.05,.03));lid(b,0xffffff,ring(-.36,.06,.07,.06).reverse())},down);
 part('neck',s=>s.hull([0xffffff,0xffffff,0xdfe5ec,0xdfe5ec],box(.055,.07,-.04),box(.036,.042,.34),false),down);
 part('throat',s=>s.hull(0xffffff,box(.036,.042,-.02),box(.03,.034,.33),false),ink);
 part('head',s=>{const b=through(s,on);skin(b,0xffffff,round(4,.028,-.1),round(4,.052,.0),round(4,.035,.1));s.face(0xe03a2e,[.04,.035,-.03],[0,.062,.03],[-.04,.035,-.03]);s.face(0xe03a2e,[.04,.035,-.03],[.03,.02,.07],[0,.062,.03]);s.face(0xe03a2e,[-.04,.035,-.03],[0,.062,.03],[-.03,.02,.07]);for(const d of [-1,1]){const q=[[0,.016,.08],[d*.02,-.004,.08],[0,-.01,.34]];s.face(bill,...(d>0?q:q.reverse()))}},down);
 // A bunch of plumes that hangs over the tail when it stands.
 part('tail',s=>{for(const d of [-1,0,1]){const q=[[d*.05-.04,.02,.05],[d*.05+.04,.02,.05],[d*.13+.03,-.02,-.36],[d*.13-.03,-.02,-.36]];cloth(s,[0xffffff,0xffffff,0x9fb0cc,0x9fb0cc],0x8d9cb8,...q)}},ink);
 for(const [name,d] of [['L',1],['R',-1]]){
  const turn=q=>d>0?q:q.map(([x,y,z])=>[-x,y,z]).reverse(),two=(s,up,low,...q)=>{const p=turn(q);s.face(up,...p);s.face(low,...p.slice().reverse())};
  // Broad at the arm, and a hand of long separate feathers.
  part('wing'+name,s=>{two(s,0xffffff,0xd4dce6,[0,0,.16],[C.wing,.03,.17],[C.wing,.02,-.06],[0,.01,-.1]);two(s,[0xf4f7fa,0xf4f7fa,0xffffff,0xffffff],0xbfcbdc,[0,.01,-.1],[C.wing,.02,-.06],[C.wing,-.01,-.36],[0,-.02,-.34])},down);
  part('tip'+name,s=>two(s,0xffffff,0xd4dce6,[0,.03,.17],[.34,.03,.12],[.26,.0,-.3],[0,-.01,-.36]),down);
  part('tip'+name,s=>{for(const [x,z,u,w] of [[.34,.12,C.hand,.06],[.33,.02,C.hand-.03,-.1],[.31,-.1,C.hand-.11,-.25],[.28,-.22,C.hand-.25,-.4]])two(s,[0xffffff,0x8fa2d0,0x8fa2d0],0x7f8fb8,[x,.03,z],[u,.02,w],[x-.03,.02,z-.11])},ink);
  part('leg'+name,s=>stick(s,leg,[0,.02,0],[0,-C.thigh,0],.034,.022));
  part('shin'+name,s=>{stick(s,leg,[0,0,0],[0,-C.shin,0],.024,.018);s.face(leg,[-.05,-C.shin+.012,.12],[.05,-C.shin+.012,.12],[0,-C.shin+.02,-.03])});
 }
}

let made;
export function herd(){
 if(made)return made;
 // `unlit` looks further on stand the same ones with their lamps out.
 const kind=(names,clips,draw,looks)=>{const shape=body(bake(names,clips),draw),lit=looks.map(({wear=[burns],...l})=>({...l,wear:[...wear,...wear.includes(pack.lamp)?[burns]:[],...wear.includes(pack.rider)?[lance]:[]]}));return {near:shape,looks:twice(lit,[burns,lance]),unlit:lit.length,moves:clips}};
 const faces=[0xe0a57c,0x9a6242,0x6f4430,0xc98a5e];
 return made={
  stilts:kind(stiltNames,stiltClips,stiltBody,[[0x2f3f7a,0xe2bd68],[0x2f7d63,0xefd596],[0x3c4f96,0xcfa24c],[0x26335f,0xe8c87c]].map(([a,b],i)=>({a,b,c:faces[i]}))),
  bellneck:kind(bellNames,bellClips,bellBody,[
   {a:0xd8c3a0,b:0x3c4f96,wear:[pack.panniers,pack.lamp]},{a:0x8a6a52,b:0xb23f33,wear:[pack.sheaves]},{a:0xe8dcc6,b:0x2f7d63,wear:[pack.panniers]},
   {a:0xb08c66,b:0x3c4f96,wear:[pack.saddle]},{a:0x6f5648,b:0xd8a748,wear:[pack.saddle,pack.lamp]},{a:0xe0cdb0,b:0xb23f33,wear:[]},
   {a:0xb08c66,b:0x3c4f96,wear:[pack.saddle,pack.rider]},{a:0x7a5c48,b:0x3b8f74,wear:[pack.saddle,pack.rider]},{a:0xe8dcc6,b:0x34508c,wear:[pack.saddle,pack.rider]}]),
  lampkite:kind(kiteNames,kiteClips,kiteBody,[{a:0xfff0cf,b:0xffffff},{a:0xf6e0b0,b:0xffffff},{a:0xf4ead8,b:0xffffff}]),
  // The one that carries no light.
  crane:{near:body(bake(craneNames,craneClips),craneBody),looks:[{a:0xffffff,b:0x34508c},{a:0xfff4e6,b:0x26335f},{a:0xeef4ff,b:0x3c4f96}],unlit:0,moves:craneClips}
 };
}
// Where their light is: joint, place on it, size, colour (see war-field.mjs).
export const lights={stilts:()=>[[8,0,.22,1.3,.62,warm]],bellneck:look=>{const {wear}=herd().bellneck.looks[look];return wear.includes(lance)?[[14,-.3,.1,1.45,.7,warm]]:wear.includes(pack.lamp)?[[14,0,.76,-.14,.75,warm]]:[]},lampkite:()=>[[4,0,-.44,0,1,warm]],crane:()=>[]};
