// The people of the high fields.
//
// The Terrace watch are farmers who comb water out of the fog. They wear cloaks of
// layered reed that swing as they move, and wide woven hats with a small polished
// mirror on top, so a whole hillside glints when it looks up. They fight with what
// they work with: winnowing trays, sickles, long fog combs with a paper lamp.
// Straw, river green and indigo, and one red thread round every waist.
//
// They use the moves of the Ferrylights (war-cast.mjs), so everything that war-drill
// knows can be done with them, and a few of their own for the work in the fields.
// Every body exists three times: close, middle and far.
import {figure,keys,skeleton} from './crowd.mjs';
import {TAU} from './city-geometry.mjs';
import {box,cloth,lid,moves,round,skin} from './war-cast.mjs';

const {sin,cos}=Math;
// What each look may wear. The first eleven sit where the Ferrylights have theirs, so
// a role from the drill book finds its tray, its comb or its standard.
export const gear={tray:1,comb:2,sickle:3,hat:4,scarf:5,hood:6,cloak:7,net:8,basket:9,standard:10,mallet:11,sheaf:12,sling:13,combLit:14,slingLit:15,basketLit:16};

const bamboo=0xb99a52,cane=0x8f7338,dark=0x2a2a3c,sandal=0x4d3a34,wrap=0xe2cd98,red=0xd8402f,rim=0x6e5530,mirror=0xe9f6ff,brass=0xd6a94e;
// Paper with a flame behind it: brightest in the belly. The green foot belongs to the
// Ferrylights, so these are warm all over.
const burning=['#ffd88a','#ffad4a','#e97a30'],paper=burning;

// The same paper with nothing behind it.
const cold=[0xd9c7a0,0xb89c72,0x8a6f52];

// A thin round thing: three sides and open ends. There are hundreds of people, and
// nobody sees the end of a stalk.
export function stick(s,color,a,b,w,w1=w){
 const d=b.map((x,i)=>x-a[i]),l=Math.hypot(...d),e=d.map(x=>x/l),u=Math.abs(e[1])>.9?[1,0,0]:[0,1,0];
 const p=[u[1]*e[2]-u[2]*e[1],u[2]*e[0]-u[0]*e[2],u[0]*e[1]-u[1]*e[0]],k=Math.hypot(...p),x=p.map(c=>c/k),y=[e[1]*x[2]-e[2]*x[1],e[2]*x[0]-e[0]*x[2],e[0]*x[1]-e[1]*x[0]];
 const at=(o,r,i)=>o.map((c,j)=>c+r*.62*(cos(i*TAU/3)*x[j]+sin(i*TAU/3)*y[j]));
 for(let i=0;i<3;i++)s.face(color,at(a,w,i),at(a,w,i+1),at(b,w1,i+1),at(b,w1,i));
}
// A round paper lamp on its string, hung at (x,y,z). An unlit one is a little smaller,
// so that a lit one can be worn over it: a lamp goes out when its look changes. The lit
// one is only the glow, the frame belongs to the other.
export function lantern(s,x,y,z,r=.12,h=.15,n=6,lit=true){
 const paper=lit?burning:cold;if(!lit){r*=.93;h*=.95}
 const ring=(q,v)=>Array.from({length:n},(_,i)=>[x+q*sin(-(i+.5)/n*TAU),v,z+q*cos(-(i+.5)/n*TAU)]);
 const top=ring(r*.45,y+h),mid=ring(r,y),low=ring(r*.45,y-h);
 for(let i=0;i<n;i++){const j=(i+1)%n;s.face([paper[0],paper[1],paper[1],paper[0]],mid[i],top[i],top[j],mid[j]);s.face([paper[2],paper[0],paper[0],paper[2]],low[i],mid[i],mid[j],low[j])}
 if(lit)return;
 // Closed at both ends: it swings on its pole and shows every side.
 for(let i=0;i<n;i++)s.face(rim,[x,y+h*1.35,z],top[(i+1)%n],top[i]);
 for(let i=1;i<n-1;i++)s.face(paper[2],low[0],low[i],low[i+1]);
}
// The same light from further away: eight faces.
function spark(s,x,y,z,r,h){for(let i=0;i<4;i++){const at=j=>[x+r*sin(j*TAU/4),y,z+r*cos(j*TAU/4)];s.face([burning[1],burning[0],burning[0]],[x,y+h,z],at(i),at(i+1));s.face([burning[2],burning[0],burning[0]],[x,y-h,z],at(i+1),at(i))}}
// One tier of reed: it runs round the back from one shoulder to the other and ends in
// loose tips. Seen from both sides.
function thatch(s,y0,r0,y1,r1,n,{open=.62,tip=.09,dz=0,dy=0,squash=.8}={}){
 const at=(a,r,y)=>[r*sin(a),y+dy,r*squash*cos(a)+dz];
 for(let i=0;i<n;i++){
  const a=open+(TAU-2*open)*i/n,b=open+(TAU-2*open)*(i+1)/n,m=(a+b)/2,tone=i%2?0xffffff:0xe3d6bd;
  cloth(s,[tone,0xc9b894,0xc9b894,tone],0x6f5c3c,at(a,r0,y0),at(a,r1,y1),at(b,r1,y1),at(b,r0,y0));
  cloth(s,0xe9dcc0,0x6f5c3c,at(a,r1,y1),at(m,r1+.03,y1-tip*(.7+.6*((i*5)%3)/2)),at(b,r1,y1));
 }
}
// The hat is as wide as the shoulders. Its mirror leans a little forward.
function hat(s,n,fine){
 const brim=round(n,.43,.15,-.01),mid=round(n,.23,.27,-.01),top=round(n,.09,.36,-.01);
 for(let i=0;i<n;i++){const j=(i+1)%n,t=i%2?0xffffff:0xe9dfc8;s.face([0xd8c79c,t,t,0xd8c79c],brim[i],mid[i],mid[j],brim[j]);if(fine)s.face(t,mid[i],top[i],top[j],mid[j]);else s.face(t,mid[i],[0,.38,-.01],mid[j]);s.face(0x5b4a35,[0,.22,-.01],brim[i],brim[j])}
 if(fine)lid(s,0xffffff,top);
}
function glass(s,n){ // the mirror
 const c=[0,.43,.02],u=[1,0,0],w=[0,.52,-.854],at=r=>i=>{const a=i*TAU/n;return c.map((x,k)=>x+r*(cos(a)*u[k]+sin(a)*w[k]))},p=at(.1),q=at(.128);
 for(let i=0;i<n;i++){s.face([mirror,0xb9dcf0,0xffffff],c,p(i),p(i+1));s.face(brass,p(i),q(i),q(i+1),p(i+1));s.face(cane,c.map((x,k)=>x-[0,.03,.02][k]),q(i+1),q(i))}
}
// A tray for tossing grain, held like a shield. Rings of weave, a green band, and the
// red thread across it.
function tray(s,n,fine){
 const at=(r,z)=>i=>{const a=(i+.5)*TAU/n;return [r*cos(a),r*sin(a)*1.06-.04,z]},rows=fine?[[0,.2],[.2,.17],[.36,.12],[.47,.05],[.54,.1]]:[[0,.18],[.36,.12],[.53,.07]],tones=fine?[0xe8cf8e,0xc79f52,0x3b8f74,0x8f6d35]:[0xe0c37c,0x3b8f74];
 for(let k=1;k<rows.length;k++){const [r0,z0]=rows[k-1],[r1,z1]=rows[k],p=at(r0,z0),q=at(r1,z1);
  for(let i=0;i<n;i++){if(r0)s.face(tones[k-1],p(i),q(i),q(i+1),p(i+1));else s.face(tones[0],[0,-.04,z0],q(i),q(i+1))}}
 const edge=at(rows.at(-1)[0],rows.at(-1)[1]-.02);
 for(let i=0;i<n;i++)s.face(0x54432b,[0,-.04,.02],edge(i+1),edge(i));
 if(fine){s.beam(red,[-.42,.2,.12],[.42,-.28,.12],.035,.05);s.beam(rim,[0,-.4,0],[0,.32,0],.05)}
}
// The comb that takes water out of the air: a bamboo pole, a bow at its end and five
// wires in it. The lamp hangs where a Ferrylight has the prism.
function comb(s,fine){
 stick(s,bamboo,[0,0,-.9],[0,0,1.35],fine?.05:.07);
 if(fine)for(const z of [-.5,.5])stick(s,cane,[0,0,z],[0,0,z+.06],.075);
 const bow=fine?[[-.34,0,1.86],[-.3,0,1.5],[0,0,1.32],[.3,0,1.5],[.34,0,1.86]]:[[-.36,0,1.8],[0,0,1.32],[.36,0,1.8]];
 for(let i=1;i<bow.length;i++)stick(s,cane,bow[i-1],bow[i],fine?.06:.085);
 for(let i=0;i<(fine?5:3);i++){const x=fine?-.24+.12*i:-.18+.18*i;stick(s,0xdfe9ea,[x,0,1.4+Math.abs(x)*.5],[x,0,1.98-Math.abs(x)*.25],fine?.028:.05)}
 if(fine){stick(s,rim,[0,0,1.2],[0,.08,1.2],.02);lantern(s,0,.2,1.2,.12,.15,6,false)}
}
function sickle(s,fine){
 stick(s,cane,[0,0,-.32],[0,0,.55],fine?.055:.075);
 const p=[[0,.0,.55],[0,.14,.78],[0,.36,.88],[0,.58,.8],[0,.7,.6]],q=[[0,-.04,.62],[0,.12,.9],[0,.38,1.02],[0,.64,.9],[0,.7,.6]],step=fine?1:2;
 for(let i=step;i<p.length;i+=step)cloth(s,0xdfe6e4,0x93a0a4,p[i-step],q[i-step],q[i],p[i]);
 if(fine)stick(s,red,[0,0,.42],[0,0,.5],.085);
}

function near(part,k){
 const cloth1={dye:1},straw={dye:2};
 // A wrapped skirt over wide trousers, tied with the red thread.
 part('root',s=>skin(s,0xffffff,box(.23,.2,-.36),box(.17,.13,.02),box(.14,.11,.12)),cloth1);
 part('root',s=>{s.hull(red,box(.158,.128,.05),box(.152,.122,.085),false);s.face(red,[.05,.06,.135],[.04,-.2,.18],[.075,-.19,.175]);s.face(red,[.09,.06,.13],[.1,-.13,.17],[.125,-.12,.165])});
 part('torso',s=>{skin(s,0xffffff,box(.14,.105,0),box(.195,.125,.26),box(.185,.115,.38),box(.09,.07,.47));lid(s,0xffffff,box(.09,.07,.47));
  // The coat is folded over to the left.
  s.face(0xb9c4d8,[-.05,.45,.09],[-.11,.42,.12],[.1,.06,.13],[.13,.09,.125])},cloth1);
 part('head',s=>{
  s.hull(0xffffff,box(.05,.05,-.05),box(.05,.05,.04),false);
  skin(s,0xffffff,round(7,.07,.0,.02),round(7,.108,.08,.012),round(7,.112,.17,.006),round(7,.08,.25));
  s.face(0xffffff,[-.02,.08,.108],[.02,.08,.108],[0,.09,.145]);s.face(0xffffff,[.02,.08,.108],[0,.145,.104],[0,.09,.145]);s.face(0xffffff,[0,.145,.104],[-.02,.08,.108],[0,.09,.145]);
  for(const d of [-1,1])s.face(0x241d2b,[d*.042-.019,.124,.112],[d*.042+.019,.124,.108],[d*.042,.15,.11]);
 },{dye:3});
 part('head',s=>hat(s,8,true),{dye:2,wear:gear.hat});part('head',s=>glass(s,6),{wear:gear.hat});
 // A knotted scarf, or a hood of reed, for those who left the hat at home.
 part('head',s=>{skin(s,0xffffff,round(6,.13,.13,-.015),round(6,.135,.2,-.02),round(6,.08,.29,-.03));lid(s,0xffffff,round(6,.08,.29,-.03));cloth(s,0xffffff,0x8d93a6,[-.05,.17,-.14],[-.1,-.02,-.22],[.06,.0,-.24],[.05,.17,-.14])},{dye:1,wear:gear.scarf});
 part('head',s=>{thatch(s,.3,.06,.03,.19,6,{open:.7,tip:.05,squash:1});skin(s,0xffffff,round(6,.1,.26,-.01),round(6,.03,.36,-.03))},{dye:2,wear:gear.hood});
 // Three tiers of reed. The lowest hangs from the back joint and swings.
 part('torso',s=>thatch(s,.47,.1,.27,.29,7,{open:.5}),{dye:2,wear:gear.cloak});
 part('torso',s=>thatch(s,.31,.23,.04,.34,7,{open:.62,tip:.1}),{dye:2,wear:gear.cloak});
 part('back',s=>thatch(s,.1,.25,-.3,.43,8,{open:.8,tip:.15,dz:.11,dy:-.42+.1}),{dye:2,wear:gear.cloak});
 for(const side of ['L','R']){
  part('arm'+side,s=>s.hull(0xffffff,box(.055,.058,-k.upper),box(.072,.074,.05),false),cloth1);
  part('fore'+side,s=>{s.hull(0xffffff,box(.085,.088,-.15),box(.056,.058,-.0),false);s.face(0x4a4f68,...box(.085,.088,-.15))},cloth1);
  part('fore'+side,s=>{s.hull(wrap,box(.036,.038,-k.fore+.02),box(.04,.042,-.13),false)});
  part('fore'+side,s=>s.block(0xffffff,0,-k.fore-.035,.01,.07,.11,.085),{dye:3});
  part('thigh'+side,s=>{s.hull(dark,box(.085,.088,-k.thigh),box(.1,.105,.05),false)});
  part('shin'+side,s=>{s.hull(dark,box(.085,.088,-.1),box(.085,.088,.02),false);skin(s,wrap,box(.045,.048,-k.shin-.01),box(.062,.066,-.24),box(.056,.06,-.1))});
  part('foot'+side,s=>{s.hull(sandal,[[-.055,-k.sole,-.09],[.055,-k.sole,-.09],[.06,-k.sole,.18],[-.06,-k.sole,.18]],[[-.05,-.03,-.08],[.05,-.03,-.08],[.05,-.035,.17],[-.05,-.035,.17]]);s.hull(wrap,box(.042,.05,-.03,0,.0),box(.035,.04,.05,0,-.01))});
 }
 // A fog net, rolled, over one shoulder.
 part('torso',s=>{const n=9,at=(i,r,z)=>{const a=i*TAU/n;return [.03+r*.8*cos(a),.2+r*sin(a),z+.03*sin(a)]};for(let i=0;i<n;i++){s.face(i%3?0xcfdad6:0x3b8f74,at(i+1,.27,.13),at(i,.27,.13),at(i,.19,.18),at(i+1,.19,.18));s.face(0x8a9a98,at(i+1,.19,.18),at(i,.19,.18),at(i,.17,.12),at(i+1,.17,.12))}},{wear:gear.net});
 part('back',s=>{const r=round(6,.2,.06,-.13);skin(s,[0xb08a48,0xd2ae66],round(6,.13,-.42,-.12),round(6,.19,-.18,-.13),r);for(let i=0;i<6;i++)s.face(0x4f3d25,[0,-.1,-.13],r[i],r[(i+1)%6]);stick(s,rim,[0,.02,-.13],[0,.42,-.2],.03);lantern(s,0,.36,-.32,.12,.15,6,false)},{wear:gear.basket});
 part('back',s=>lantern(s,0,.36,-.32,.12,.15),{wear:gear.basketLit});part('itemR',s=>lantern(s,0,.2,1.2,.12,.15),{wear:gear.combLit});part('itemR',s=>lantern(s,0,-.3,.62,.15,.19,6),{wear:gear.slingLit});
 part('back',s=>{ // a sheaf, tied with red
  for(let i=0;i<7;i++){const a=i*TAU/7,c=cos(a),n=sin(a);stick(s,i%2?0xe6c878:0xc79f4a,[c*.05,-.5,-.14+n*.05],[c*.03,.0,-.14+n*.03],.06);stick(s,i%2?0xf0d890:0xcfa850,[c*.03,.0,-.14+n*.03],[c*.2,.46,-.16+n*.14],.05,.09)}
  s.hull(red,round(5,.09,-.03,-.14),round(5,.09,.04,-.14),false);
 },{wear:gear.sheaf});
 // Three mirrors on a bamboo, and two streamers: the one everybody looks for.
 part('back',s=>{
  stick(s,bamboo,[0,-.35,-.12],[0,1.75,-.22],.055);
  for(const [y,r] of [[1.72,.15],[1.4,.11],[1.14,.08]]){const c=[0,y,-.15],at=(i,q)=>[q*cos(i*TAU/6),y+q*sin(i*TAU/6),-.155];for(let i=0;i<6;i++){s.face([mirror,0xb9dcf0,0xffffff],c,at(i,r),at(i+1,r));s.face(brass,at(i,r),at(i,r*1.25),at(i+1,r*1.25),at(i+1,r));s.face(cane,[0,y,-.17],at(i+1,r*1.25),at(i,r*1.25))}}
  for(const d of [-1,1]){const t=d>0?0x3c4f96:0x3b8f74;cloth(s,t,0x26335f,[d*.02,1.56,-.2],[d*.46,1.4,-.4],[d*.5,1.22,-.44],[d*.02,1.4,-.2]);cloth(s,t,0x26335f,[d*.46,1.4,-.4],[d*.82,1.12,-.7],[d*.5,1.22,-.44])}
 },{wear:gear.standard});
 part('itemL',s=>tray(s,8,true),{wear:gear.tray});
 part('itemR',s=>comb(s,true),{wear:gear.comb});part('itemR',s=>sickle(s,true),{wear:gear.sickle});
 part('itemR',s=>{stick(s,cane,[0,0,-.4],[0,0,.8],.06);s.hull(0xa07a42,round(6,.16,-.26,.85),round(6,.16,.26,.85));s.hull(red,round(6,.168,-.06,.85),round(6,.168,.06,.85),false)},{wear:gear.mallet});
 // A lamp on a cord, for the ones who only bring light.
 part('itemR',s=>{stick(s,cane,[0,0,-.1],[0,.05,.62],.045);stick(s,rim,[0,.05,.6],[0,-.12,.62],.02);lantern(s,0,-.3,.62,.15,.19,6,false)},{wear:gear.sling});
}
function mid(part,k){
 part('root',s=>s.hull(0xffffff,box(.22,.19,-.36),box(.15,.12,.12),false),{dye:1});
 part('torso',s=>{skin(s,0xffffff,box(.14,.11,0),box(.2,.13,.33),box(.08,.07,.47));lid(s,0xffffff,box(.08,.07,.47))},{dye:1});
 part('root',s=>{for(const d of [-1,1])s.face(red,[d*.165,.03,d*.136],[d*-.165,.03,d*.136],[d*-.16,.1,d*.131],[d*.16,.1,d*.131])});
 part('head',s=>s.hull(0xffffff,box(.08,.085,-.02),box(.095,.1,.2),false),{dye:3});
 part('head',s=>hat(s,6,false),{dye:2,wear:gear.hat});
 part('head',s=>s.face([mirror,0xb9dcf0,mirror,0xffffff],[.13,.42,.02],[0,.49,-.09],[-.13,.42,.02],[0,.36,.13]),{wear:gear.hat});
 part('head',s=>{const top=round(5,.07,.29,-.02);s.hull(0xffffff,round(5,.14,.1,-.01),top,false);lid(s,0xffffff,top)},{dye:1,wear:gear.scarf});
 part('head',s=>s.hull(0xffffff,round(5,.2,.02,-.02),round(5,.03,.36,-.02),false),{dye:2,wear:gear.hood});
 part('torso',s=>thatch(s,.47,.1,.1,.34,4,{open:.55,tip:.1}),{dye:2,wear:gear.cloak});
 part('back',s=>thatch(s,.1,.26,-.32,.43,5,{open:.8,tip:.15,dz:.11,dy:-.32}),{dye:2,wear:gear.cloak});
 for(const side of ['L','R']){
  part('arm'+side,s=>s.hull(0xffffff,box(.055,.055,-k.upper),box(.08,.08,.06),false),{dye:1});
  part('fore'+side,s=>s.hull(wrap,box(.045,.045,-k.fore-.07),box(.075,.075,0),false));
  part('thigh'+side,s=>s.hull(dark,box(.08,.08,-k.thigh-.03),box(.095,.1,.03),false));
  part('shin'+side,s=>s.hull(wrap,box(.05,.055,-k.shin),box(.075,.075,0),false));
  part('foot'+side,s=>{const a=[-.055,-k.sole,-.09],b=[.055,-k.sole,-.09],c=[.055,-k.sole,.18],d=[-.055,-k.sole,.18],t=[0,.03,0];s.face(sandal,d,c,t);s.face(sandal,c,b,t);s.face(sandal,a,d,t)});
 }
 // From here on a lamp that is out is too small to see.
 part('back',s=>{const r=round(5,.2,.06,-.13);s.hull(0xb08a48,round(5,.13,-.42,-.12),r,false);lid(s,0x4f3d25,r)},{wear:gear.basket});
 part('back',s=>spark(s,0,.3,-.3,.15,.19),{wear:gear.basketLit});part('itemR',s=>spark(s,0,.2,1.2,.15,.18),{wear:gear.combLit});part('itemR',s=>spark(s,0,-.3,.62,.18,.23),{wear:gear.slingLit});
 part('back',s=>{const top=round(5,.22,.46,-.16);s.hull(0xe0bf6e,round(5,.07,-.5,-.14),round(5,.08,.0,-.14),false);s.hull(0xf0d890,round(5,.08,.0,-.14),top,false);lid(s,0xf8e6a8,top)},{wear:gear.sheaf});
 part('back',s=>{stick(s,bamboo,[0,-.2,-.12],[0,1.75,-.22],.075);const at=(i,q)=>[q*cos(i*TAU/5),1.66+q*sin(i*TAU/5),-.16];for(let i=0;i<5;i++){s.face(mirror,[0,1.66,-.14],at(i,.18),at(i+1,.18));s.face(cane,[0,1.66,-.17],at(i+1,.18),at(i,.18))}
  for(const d of [-1,1])cloth(s,d>0?0x3c4f96:0x3b8f74,0x26335f,[d*.02,1.5,-.2],[d*.8,1.14,-.66],[d*.02,1.24,-.2])},{wear:gear.standard});
 part('itemL',s=>tray(s,6,false),{wear:gear.tray});
 part('itemR',s=>comb(s,false),{wear:gear.comb});part('itemR',s=>sickle(s,false),{wear:gear.sickle});
 part('itemR',s=>{stick(s,cane,[0,0,-.4],[0,0,.8],.08);s.hull(0xa07a42,round(4,.17,-.26,.85),round(4,.17,.26,.85))},{wear:gear.mallet});
 part('itemR',s=>stick(s,cane,[0,0,-.1],[0,.05,.62],.06),{wear:gear.sling});
}
// From far away they are a straw cone, a wide hat and a light.
function far(part,k){
 part('torso',s=>{const a=round(4,.42,-.26),b=round(4,.16,.42);for(let i=0;i<4;i++)s.face([0xb8a77e,0xffffff,0xffffff,0xb8a77e],a[i],b[i],b[(i+1)%4],a[(i+1)%4])},{dye:2});
 part('head',s=>{const brim=round(5,.43,.12);for(let i=0;i<5;i++){s.face(i===2?mirror:0xffffff,[0,.42,0],brim[(i+1)%5],brim[i]);}},{dye:2});
 for(const side of ['L','R'])part('thigh'+side,s=>cloth(s,dark,dark,[-.08,.0,.02],[-.05,-k.thigh-.4,.02],[.05,-k.thigh-.4,.02],[.08,.0,.02]));
 part('itemL',s=>{const q=[[-.42,-.4,.05],[.42,-.4,.05],[.42,.4,.05],[-.42,.4,.05]];cloth(s,[0x8f6d35,0xe0c37c,0x8f6d35,0xe0c37c],0x54432b,...q)},{wear:gear.tray});
 const light=(s,z,y=.1)=>{const t=[paper[0],paper[1],paper[2],paper[1]];s.face(t,[0,y+.22,z],[-.16,y,z],[0,y-.22,z],[.16,y,z]);s.face(t,[0,y+.22,z],[.16,y,z],[0,y-.22,z],[-.16,y,z]);s.face(t,[0,y+.22,z],[0,y,z-.16],[0,y-.22,z],[0,y,z+.16]);s.face(t,[0,y+.22,z],[0,y,z+.16],[0,y-.22,z],[0,y,z-.16])};
 part('itemR',s=>{cloth(s,bamboo,bamboo,[-.035,0,-.8],[.035,0,-.8],[.035,0,1.4],[-.035,0,1.4]);cloth(s,bamboo,bamboo,[0,-.035,-.8],[0,.035,-.8],[0,.035,1.4],[0,-.035,1.4]);cloth(s,cane,cane,[-.34,0,1.9],[0,0,1.3],[.34,0,1.9])},{wear:gear.comb});
 part('itemR',s=>light(s,1.25),{wear:gear.combLit});part('itemR',s=>light(s,.62,-.3),{wear:gear.slingLit});part('back',s=>light(s,-.3,.3),{wear:gear.basketLit});
 part('back',s=>{cloth(s,bamboo,bamboo,[-.04,-.2,-.12],[.04,-.2,-.12],[.04,1.7,-.22],[-.04,1.7,-.22]);cloth(s,mirror,mirror,[0,1.95,-.2],[-.22,1.68,-.2],[0,1.4,-.2],[.22,1.68,-.2]);for(const d of [-1,1])cloth(s,d>0?0x3c4f96:0x3b8f74,0x26335f,[0,1.5,-.2],[d*.85,1.1,-.6],[0,1.2,-.2])},{wear:gear.standard});
}

// --- work ---------------------------------------------------------------------------

// Bent over the grain, a handful in the left, the sickle drawn through it, and up.
const cutting={hip:[0,-.2,-.06],footL:[.16,0,.24],footR:[.18,0,-.16],torso:[.78,.1,0],head:[-.26,0,0],handL:[-.02,-.36,.34],handR:[.12,-.4,.26],itemR:[-.5,-.3,.6],elbowR:[1,-.1,-.5],back:[-.2,0,0]};
const field={
 cut:{seconds:2.4,frames:40,pose:keys([[0,{}],[.22,{torso:[.84,-.24,0],handR:[.3,-.34,.12],itemR:[.6,-.2,.5]}],[.42,{torso:[.82,.24,0],handR:[-.12,-.42,.36],itemR:[-.8,-.25,.35],handL:[-.04,-.34,.36]}],
  [.62,{hip:[0,-.12,-.04],torso:[.42,.3,0],handL:[.16,-.12,.38],handR:[.06,-.44,.16],head:[-.1,.2,0]}],[.8,{hip:[0,-.14,-.04],torso:[.5,.5,0],handL:[.3,-.26,.2],head:[-.1,.3,0]}]],true,cutting)},
 // The comb goes up into the fog, is turned, and comes down heavy with water.
 rake:{seconds:3.6,frames:48,pose:keys([[0,{}],[.3,{handR:[.0,.3,.24],handL:[-.02,.1,.34],itemR:[-.05,1,.3],torso:[-.16,.06,0],head:[-.4,0,0]}],[.55,{handR:[-.02,.24,.3],handL:[-.02,.04,.36],itemR:[-.05,1,.62],torso:[-.04,-.1,0],head:[-.3,0,0]}],
  [.8,{handR:[.04,-.24,.3],handL:[-.02,-.26,.4],itemR:[-.05,.3,1],torso:[.34,-.06,0],hip:[0,-.12,-.04],head:[.08,0,0]}]],true,
  {footL:[.12,0,.24],footR:[.16,0,-.2],hip:[0,-.05,0],torso:[.08,0,0],handR:[.04,-.06,.24],handL:[-.02,-.16,.36],itemR:[-.05,.8,.8],elbowR:[1,-.4,-.3],elbowL:[1,-.5,-.2],back:[.05,0,0]})},
 // What everybody does when the light on the hills changes: straighten up, a hand
 // over the eyes.
 gaze:{seconds:4,pose:keys([[0,{}],[.5,{torso:[-.04,.1,0],head:[-.2,.16,0],hip:[.02,-.02,0]}]],true,
  {hip:[0,-.015,0],torso:[-.03,0,0],head:[-.17,0,0],footL:[.13,0,.1],footR:[.13,0,-.08],handL:[-.13,.14,.27],elbowL:[1,.1,-.1],handR:[.09,-.5,.04],itemR:[.1,-.5,1],back:[.06,0,0]})},
 // Up the mountain with a lamp: slow, a little bent, the light held out in front.
 climb:{seconds:1.7,stride:1,pose:u=>{const p=moves.ferry.march.pose(u);return {...p,torso:[.2,p.torso[1]*.6,0],head:[-.05,0,0],handR:[.1,-.2,.36+.02*sin(TAU*u)],itemR:[-.08,.3,1],handL:[.06,-.46,.1-.1*sin(TAU*u)],itemL:[0,-.1,1],back:[.12+.05*sin(TAU*u),0,.03*cos(TAU*u)]}}}
};
field.climb.stride=moves.ferry.march.stride;

// --- who is who ---------------------------------------------------------------------

const straws=[0xe2bd68,0xcfa24c,0xefd596,0xd8b25c,0xbf9446,0xe8c87c],coats=[0x2f3f7a,0x2f7d63,0x3c4f96,0x26335f,0x3b8f74,0x34508c],faces=[0xe0a57c,0x9a6242,0xc98a5e,0x6f4430,0xf3c7a2,0x7d4b33,0xb8774f];
const g=gear,heads=[g.hat,g.hat,g.scarf,g.hat,g.hood,g.hat,g.hat];
const dressed=(n,wear,o=0)=>Array.from({length:n},(_,i)=>({a:coats[(i*5+o)%6],b:straws[(i+o*2)%6],c:faces[(i*3+o)%7],wear:wear(i)}));
// The first five sets have the order and the lengths of the Ferrylights' wardrobe:
// the drill book asks for them by number.
export const terrace={
 wardens:dressed(12,i=>[g.tray,g.sickle,heads[i%7],...(i%4?[g.cloak]:[])]),
 poles:dressed(12,i=>[g.comb,heads[(i*2+1)%7],g.cloak,...(i%4===1?[g.net]:[]),...(i%5===2?[g.basket]:[])],2),
 crews:dressed(8,i=>[...(i%2?[g.mallet]:[]),heads[(i*3+2)%7],g.net],1),
 haulers:dressed(6,i=>[heads[(i*3+1)%7],i%2?g.cloak:g.net],3),
 leaders:dressed(4,i=>[g.sickle,g.hat,g.cloak,g.standard,...(i%2?[g.tray]:[])],4),
 // At home: with a sickle, with a sheaf, with a comb, and the ones who carry a lamp.
 reapers:dressed(6,i=>[g.sickle,g.hat,...(i%3?[]:[g.cloak])],5),
 bearers:dressed(6,i=>[g.sheaf,heads[i%7]],1),
 lamps:dressed(8,i=>[g.sling,heads[(i*2)%7],g.cloak,...(i%3===2?[g.basket]:[])],2)
};
const flame=new Map([[g.comb,g.combLit],[g.sling,g.slingLit],[g.basket,g.basketLit]]);
// Every look twice: with its lamps lit, and `unlit` places further on with them out.
export const twice=(list,flames)=>[...list,...list.map(l=>({...l,wear:(l.wear??[]).filter(w=>!flames.includes(w))}))];
const first={},lit=[];
for(const [role,list] of Object.entries(terrace)){first[role]=lit.length;lit.push(...list.map(l=>({...l,wear:[...l.wear,...l.wear.filter(w=>flame.has(w)).map(w=>flame.get(w))]})))}
export const unlit=lit.length,wardrobe=twice(lit,[...flame.values()]);
export const dressAs=(role,i)=>first[role]+(i%terrace[role].length+terrace[role].length)%terrace[role].length;
// Where the light is on a body: joint, place on it, size, colour.
export const warm=[1,.66,.26];
export const lampsOf=look=>{const {wear}=wardrobe[look];
 return wear.includes(g.combLit)?[[13,0,.2,1.2,.6,warm]]:wear.includes(g.slingLit)?[[13,0,-.3,.62,.72,warm]]:wear.includes(g.basketLit)?[[15,0,.36,-.32,.6,warm]]:[]};

let made;
export function people(){
 if(made)return made;
 const rig=skeleton({shoulder:.22,shoulderY:.42,hips:.11,upper:.29,fore:.28},['idle','walk','talk','point','sit','carry'],{...moves.ferry,...field});
 return made={rig,near:figure(rig,near),mid:figure(rig,mid),far:figure(rig,far),looks:wardrobe};
}
