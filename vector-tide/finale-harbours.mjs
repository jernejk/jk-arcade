// The other harbours answer.
//
// The road that the Ferrylights hold leads from harbour to harbour, and every one of them
// has somebody who once needed it. High on the slopes, one after another, four gates of
// their own open: a night market in the rain, a white town with a lighthouse, a yard in the
// ice, a river city that is mostly bridges. Each closes round its opening in its own way,
// opens in its own way, and lets its own weather out with the people.
//
// The places beyond are drawn in radii of the gate, with z behind the sill (see
// finale-gates.mjs). Who comes through is in finale-scenes.mjs.
import {Group,Vector3} from './three.mjs';
import {Beyond,drift,foot,gateway,gull,halo,haze,hoop,lamp,pace,plain,rain,ray,snow,spark,steam,steps,water} from './finale-gates.mjs';
import {rand} from './tracks.mjs';

const {sin,cos,PI,abs,max,min}=Math,TAU=PI*2;
const soft=w=>{w=max(0,min(1,w));return w*w*(3-2*w)};

// --- Lanternwade ----------------------------------------------------------------------------

// A market on stilts. It never closes, and it is always raining.
function lanternwade(people){
 const s=new Beyond(),next=rand(811),low=foot-.22,shine=['#ffb347','#ff6a3d','#ffe3a0','#43e8d0'];
 s.sky();
 // The far bank: gables, and over them the house where the lamps are made.
 for(const [z,c,n,high] of [[-13,0x1b5360,11,1.5],[-10,0x143f50,10,.95]]){
  for(let i=0;i<n;i++){
   const x=(i-(n-1)/2)*1.05+.4*next(),a=.42+.22*next(),h=low+high*(.65+.75*next());
   s.card(c,z,[[x-a,low-.3],[x+a,low-.3],[x+a,h],[x,h+.34+.16*next()],[x-a,h]]);
   for(let j=0;j<2;j++)if(next()<.75)s.light(shine[j*2],x+(j-.5)*.4,h-.25-.3*next(),z+.02,.055,1.6);
  }
 }
 for(let i=0;i<4;i++){
  const y=low+.55+i*.62,u=.66-.11*i;
  s.card(0x2a6470,-11,[[-u*.72,y-.12],[u*.72,y-.12],[u*.68,y+.44],[-u*.68,y+.44]]);
  for(let j=-1;j<2;j++)s.card('#ffc56b',-10.98,[[j*u*.42-.07,y+.04],[j*u*.42+.07,y+.04],[j*u*.42+.07,y+.34],[j*u*.42-.07,y+.34]],lamp);
  s.card(0x0d2f3d,-10.96,[[-u*1.32,y+.4],[u*1.32,y+.4],[u*.66,y+.64],[-u*.66,y+.64]]);
 }
 s.card(0x0d2f3d,-10.96,[[-.05,low+2.98],[.05,low+2.98],[0,low+3.6]]);
 s.floor([0x0b3a44,0x0b3a44,0x1a7f86,0x1a7f86],water,-15,15,0,-15,low);
 // The landing stage, plank by plank, down the middle.
 for(let i=0;i<11;i++){const z=-i*.66;s.floor([0x6b4d3a,0x7d5a41,0x5a4236][i%3],plain,-.4,.4,z,z-.63,foot)}
 for(const d of [-1,1])for(let i=0;i<5;i++){
  const x=.43*d,z=-.3-1.5*i;
  s.card(0x33272c,z,[[x-.025,low-.2],[x+.025,low-.2],[x+.025,foot+.3],[x-.025,foot+.3]]);
  s.light('#ffd08a',x,foot+.35,z+.01,.036);
 }
 // Two rows of stalls over the water. Their open sides look at the landing stage.
 for(const d of [-1,1])for(let i=5;i>=0;i--){
  const z=-.5-1.25*i-.3*next(),deep=.95,x0=(.86+.1*next())*d,x1=x0+(.72+.2*next())*d,h=.62+.55*next(),top=foot+h,mid=foot+.34,wall=[0x2c6266,0x7c4640,0x3d5470,0x856a42][(i+(d>0?1:0))%4],cloth=[['#f06a43','#ffe2b0'],['#2fbfae','#f3efd2'],['#f0b03c','#7a2f3f']][(i+(d>0?2:0))%3].map(c=>parseInt(c.slice(1),16));
  for(const x of [x0,x1])for(const b of [z-.04,z-deep+.05])s.card(0x2b2630,b,[[x-.03,low-.3],[x+.03,low-.3],[x+.03,foot],[x-.03,foot]]);
  // Towards the water: one bright opening from post to post, wares in front of it.
  s.face('#ffae52',lamp,[x0,foot+.03,z],[x0,foot+.03,z-deep],[x0,mid,z-deep],[x0,mid,z]);
  for(let j=0;j<4;j++){const u=z-deep*(j+.15+.2*next())/4;s.face([0x5a2c33,0x1f5a5c,0x7a5a2a][j%3],plain,[x0-.01*d,foot+.02,u],[x0-.01*d,foot+.02,u-.13],[x0-.01*d,foot+.13+.06*next(),u-.13],[x0-.01*d,foot+.13,u])}
  s.face(0x24414d,plain,[x0,mid,z],[x0,mid,z-deep],[x0,top,z-deep],[x0,top,z]);
  s.face(wall,plain,[x0,foot,z],[x1,foot,z],[x1,top,z],[x0,top,z]);
  s.light('#ffd48a',x0+(x1-x0)*.5,foot+h*.62,z+.01,.06,1.5);
  // Striped cloth on two poles, sagging a little from the rain.
  for(let j=0;j<5;j++){const a=z-deep*j/5,b=z-deep*(j+1)/5,o=x0-.27*d;s.face(cloth[j%2],plain,[x0,mid+.12,a],[x0,mid+.12,b],[o,mid-.05-.02*(j%2),b],[o,mid-.05-.02*((j+1)%2),a])}
  s.light(shine[i%4],x0-.3*d,mid-.12,z-.3,.045);s.light(shine[(i+1)%4],x0-.3*d,mid-.12,z-.72,.045);
  // A roof with wide eaves.
  const g=(x0+x1)/2;
  s.face(0x17323f,plain,[x0-.14*d,top-.04,z+.05],[x1+.12*d,top-.04,z+.05],[g,top+.34,z+.05]);
  s.face(0x20485a,plain,[x0-.14*d,top-.04,z+.05],[g,top+.34,z+.05],[g,top+.34,z-deep],[x0-.14*d,top-.04,z-deep]);
 }
 // Lanterns on ropes from side to side.
 for(let i=0;i<5;i++){
  const z=-.75-1.3*i,y=.12+.16*(i%2)+.05*i,x=1.02,sag=.16,at=u=>[x*(2*u-1),y-sag*4*u*(1-u)];
  for(let j=0;j<6;j++){const [a,b]=at(j/6),[c,e]=at((j+1)/6);s.card(0x101f2a,z,[[a,b-.006],[c,e-.006],[c,e+.006],[a,b+.006]])}
  for(let j=1;j<7;j++){const [a,b]=at((j-.5)/6);s.light(shine[(i+j)%4],a,b-.06,z+.01,.036+.012*(j%2),1.35)}
 }
 // Two boats with nowhere to go tonight.
 for(const [x,z,d] of [[.63,-.55,1],[-.62,-1.9,-1]]){
  s.card(0x3a2830,z,[[x-.2,low],[x+.2,low],[x+.27,low+.12],[x-.25,low+.12]]);
  s.card(0x864a3a,z-.02,[[x-.12,low+.1],[x+.1,low+.1],[x+.08,low+.23],[x-.09,low+.23]]);s.light('#ffe0a0',x+.2*d,low+.24,z+.02,.032);
 }
 for(const one of people)s.person(one,0x0b1b24);
 // Paper lamps all round the hoop, lit from the feet to the top.
 for(let i=0;i<13;i++){const a=PI*(-.1+1.2*i/12),r=1.17+.03*(i%2);s.beacon(shine[(i*3)%4],r*cos(a),r*sin(a)-.07,.17,.058+.014*(i%2),1-abs(a/PI-.5)/.6,1.4)}
 return s;
}
// Twelve lengths of pressure pipe in brass clamps, hung in a dock gantry.
const pipework=[
 ...Array.from({length:12},(_,i)=>{const at=j=>[1.07*cos(TAU*j/12),1.07*sin(TAU*j/12),.02+.05*(i%2)],a=at(i-.12),b=at(i+1.12);
  return [at(i+.5),abs(((i+3.5)%12)-6)/6,s=>{s.beam([0x35596a,0x47717c][i%2],a,b,.1,.12);const c=at(i+1);s.beam(0xc99a58,[c[0]*.97,c[1]*.97,.06],[c[0]*1.045,c[1]*1.045,.06],.13,.13)}]}),
 ...[-1,1].map(d=>[[1.2*d,.1,0],.35,s=>{s.beam(0x27354b,[1.24*d,-1.2,-.03],[1.24*d,.72,-.03],.16,.14);s.beam(0x3d5165,[1.24*d,.72,-.03],[.8*d,1.2,-.03],.13,.12)}]),
 [[0,1.22,0],.8,s=>{s.beam(0x3d5165,[-.82,1.19,-.03],[.82,1.19,-.03],.13,.12);s.beam(0xe0a753,[-.4,1.2,.05],[.4,1.2,.05],.05,.04)}]
];

// --- Chalkhaven ------------------------------------------------------------------------------

// Midday, and a wind from the sea. White cliffs, white houses, and a lamp that burns by day
// as well, because somebody might be looking.
function chalkhaven(people){
 const s=new Beyond(.5),next=rand(823),low=foot-.28;
 s.sky();
 s.floor([0x1f8fa6,0x1f8fa6,0x4fb9c4,0x4fb9c4],water,-18,18,0,-15,low);
 // An island out there, and sails on the way in.
 s.card(0x8fb4c4,-14.5,[[3.6,low],[8.4,low],[7.2,low+.8],[6.1,low+1.15],[5,low+.7]]);
 for(const [x,z,h] of [[2.9,-11,1],[1.35,-7.2,.86],[4.6,-9,.9]]){
  s.card(0x7b3b3a,z,[[x-.3*h,low],[x+.26*h,low],[x+.36*h,low+.14*h],[x-.34*h,low+.14*h]]);
  s.card(0xfff4e2,z+.01,[[x+.02,low+.2*h],[x+.4*h,low+.24*h],[x+.04,low+1.3*h]]);s.card(0xf0a24e,z+.01,[[x-.03,low+.2*h],[x-.03,low+1.12*h],[x-.34*h,low+.26*h]]);
 }
 // The cliff in three steps, each nearer and lower, cut by shadows from top to bottom.
 for(const [z,c,shade,line] of [
  [-10,0xdfe8ec,0xa9bfd0,[[-9,3],[-5,2.75],[-3.1,2.2],[-1.6,1.95],[-.5,1.3],[.4,1.05],[.9,.55],[2.1,.45],[2.5,low]]],
  [-7.6,0xf5f1e6,0xc3cdd4,[[-8,2.2],[-4.2,1.9],[-2.9,1.35],[-1.5,1.25],[-.6,.75],[-.1,low]]],
  [-5.2,0xfffaf0,0xd0d3d4,[[-7,1.15],[-3.3,.95],[-2.2,.5],[-1.5,.42],[-1.15,low]]]]){
  for(let i=1;i<line.length;i++){
   const [a,h]=line[i-1],[b,g]=line[i];
   s.card(i%2?c:shade,z,[[a,low-.2],[b,low-.2],[b,g],[a,h]]);
   if(b-a>.7){const m=a+(b-a)*(.3+.3*next());s.card(i%2?shade:c,z+.01,[[m,low-.2],[m+.16+.1*next(),low-.2],[m+.05,h+(g-h)*.4-.12]])}
   s.card(0x86a35a,z+.02,[[a,h-.04],[b,g-.04],[b,g+.05],[a,h+.06]]);
  }
 }
 // Houses on every step, with roofs in the colours that were left over from the boats.
 const roofs=[0xd96a4a,0x3d8f94,0xe0a13c,0x5a6f9c];
 const house=(x,y,z,w,h,i)=>{
  s.box(0xfffdf6,x,y,z,w,h,.4,0xc9d4dc);
  s.card(roofs[i%4],z+.02,[[x-w*.6,y+h],[x+w*.6,y+h],[x+w*.42,y+h+.18],[x-w*.42,y+h+.18]]);
  s.card(0x3f6478,z+.02,[[x-w*.22,y+h*.42],[x-w*.02,y+h*.42],[x-w*.02,y+h*.74],[x-w*.22,y+h*.74]]);
  s.card(roofs[(i+1)%4],z+.02,[[x+w*.14,y],[x+w*.34,y],[x+w*.34,y+h*.5],[x+w*.14,y+h*.5]]);
 };
 for(const [i,[x,y,z,w,h]] of [[-2.35,2.02,-9.9,.62,.5],[-1.72,1.92,-9.9,.5,.42],[-.05,1.12,-9.9,.5,.42],[-3.6,1.66,-7.5,.62,.56],[-2.3,1.3,-7.5,.56,.5],[-1.75,1.28,-7.5,.4,.42],[-3,.76,-5.1,.56,.5],[-2.2,.5,-5.1,.46,.44],[-1.72,.44,-5.1,.34,.38],[-1.5,foot,-4.5,.56,.66],[-.86,foot,-4.7,.5,.56]].entries())house(x,y,z,w,h,i);
 // The tower, red and white, with its lamp.
 const X=1.5,Z=-9.7,base=.42,w=y=>.28-.05*y;
 for(let i=0;i<5;i++){const a=i*.35,b=a+.35;
  s.card(i%2?0xf0452f:0xfffaf0,Z,[[X-w(a),base+a],[X+w(a),base+a],[X+w(b),base+b],[X-w(b),base+b]]);
  s.card(i%2?0xa8302c:0xb4c4d0,Z+.01,[[X+w(a)*.35,base+a],[X+w(a),base+a],[X+w(b),base+b],[X+w(b)*.35,base+b]])}
 s.card(0x35505e,Z+.02,[[X-.3,base+1.75],[X+.3,base+1.75],[X+.3,base+1.83],[X-.3,base+1.83]]);
 s.card('#fff3c0',Z+.02,[[X-.16,base+1.83],[X+.16,base+1.83],[X+.16,base+2.15],[X-.16,base+2.15]],lamp);
 s.card(0xf0452f,Z+.03,[[X-.23,base+2.13],[X+.23,base+2.13],[X,base+2.45]]);
 // The quay: pale stone, a stair up to the houses, a mast with the signal for “coming”.
 s.floor([0xe9dfc8,0xe9dfc8,0xcfd2cc,0xcfd2cc],plain,-1.5,.62,0,-5.2,foot);
 s.face(0xa79f94,plain,[.62,low-.2,0],[.62,low-.2,-5.2],[.62,foot,-5.2],[.62,foot,0]);
 for(let i=0;i<6;i++)s.box(0xf4ecd8,-1.55-.2*i,foot+.2*i,-3.1-.32*i,.9,.2,.34,0xcfc6b4,0xfff8e8);
 for(let i=0;i<4;i++)s.box(0x4c6470,.5,foot,-.35-1.2*i,.09,.16,.09,0x324450,0x7d95a0);
 s.card(0x6d4a3a,-1.2,[[.8,low],[.86,low],[.85,1.15],[.81,1.15]]);s.card(0x6d4a3a,-1.2,[[.55,.62],[1.1,.62],[1.1,.66],[.55,.66]]);
 for(const [i,c] of ['#f2674a','#ffd35c','#36a7b0'].entries())s.card(parseInt(c.slice(1),16),-1.19,[[.85,.98-.34*i-(i?.12:0)],[1.24-.05*i,.93-.34*i-(i?.12:0)],[.85,.78-.34*i-(i?.12:0)]]);
 for(const one of people)s.person(one,0x24405a);
 return s;
}
// A great lens that has come apart: sixteen prisms in a band of brass.
const prisms=Array.from({length:16},(_,i)=>{
 const at=(j,r,z)=>[r*cos(TAU*j/16),r*sin(TAU*j/16),z],a=i+.06,b=i+.94;
 return [at(i+.5,1.1,.05),((i*5)%16)/16,s=>{
  s.face(i%2?0xbfe6ea:0xe6f7f4,at(a,.99,.03),at(b,.99,.03),at(b,1.08,.16),at(a,1.08,.16));
  s.face(i%2?0x7fb9c6:0xa3d3d8,at(a,1.08,.16),at(b,1.08,.16),at(b,1.17,.05),at(a,1.17,.05));
  s.face(0xc99a4b,at(a-.06,1.17,.09),at(b+.06,1.17,.09),at(b+.06,1.235,.06),at(a-.06,1.235,.06));
  s.face(0x8a6230,at(a-.06,1.235,.06),at(b+.06,1.235,.06),at(b+.06,1.235,-.09),at(a-.06,1.235,-.09));
  s.face(0x6d8f9a,at(a,.99,.03),at(a,.99,-.08),at(b,.99,-.08),at(b,.99,.03));
 }];
});

// --- Rimewharf --------------------------------------------------------------------------------

// The yard in the ice. For half a year nothing sails here, and they build what will.
function rimewharf(people){
 const s=new Beyond(),next=rand(839);
 s.sky();
 // Mountains, with the green light on their snow.
 for(const [z,c,snowy,n,high,seed] of [[-14,0x1a4a5a,0x6fd6b4,7,2.9,5],[-11,0x123848,0x9fe6d2,6,1.7,9]]){
  const wild=rand(seed);
  for(let i=0;i<n;i++){
   const x=(i-(n-1)/2)*2.3+wild(),h=high*(.55+.6*wild()),a=1.5+.5*wild(),m=x+.3*(wild()-.5);
   s.card(c,z,[[x-a,foot-.2],[x+a,foot-.2],[m,foot+h]]);
   const cap=(u,k)=>[m+(u-m)*k,foot+h-(h+.2)*k];
   s.card(snowy,z+.01,[[m,foot+h],cap(x-a,.5),[m-.28*a,foot+h*.46],[m-.1*a,foot+h*.62],[m+.04*a,foot+h*.5]]);
  }
 }
 s.floor([0xb9dfe6,0xb9dfe6,0x3f8f96,0x3f8f96],plain,-15,15,0,-15,foot);
 // Cracks, and the tracks of a hundred sledges.
 for(let i=0;i<9;i++){const x=(next()-.5)*5,z=-.6-6*next(),k=.5+next();s.face(0x6fa9b8,plain,[x,foot+.004,z],[x+k,foot+.004,z-.35-.4*next()],[x+k*.98,foot+.004,z-.5-.4*next()],[x,foot+.004,z-.06])}
 for(const x of [-.17,.17])s.floor([0x86b9c6,0x86b9c6,0x5fa0aa,0x5fa0aa],plain,x-.035,x+.035,0,-9,foot+.006);
 // Two ships that wait in the ice, and one on the slip that is all ribs still.
 for(const [x,z,d,k] of [[-1.72,-3.3,1,1.15],[2.15,-5.2,-1,1.35]]){
  const p=(u,y)=>[x+d*(u*k+.1*y),foot+y*k];
  s.card(0x3a2f3f,z,[p(-.85,-.04),p(.72,-.04),p(1.02,.5),p(-.95,.42)]);s.card(0x5b4350,z+.01,[p(-.95,.42),p(1.02,.5),p(1.04,.58),p(-.96,.5)]);
  s.card(0xd8f3f2,z+.02,[p(-.97,.5),p(1.05,.58),p(1.02,.64),p(-.6,.6),p(-.95,.56)]);
  for(const [u,h] of [[-.42,1.75],[.28,2.05]]){
   s.card(0x2b2634,z-.01,[p(u-.028,.4),p(u+.028,.4),p(u+.016,h),p(u-.016,h)]);
   for(const y of [.62,.84])s.card(0x3b3444,z,[p(u-.4*(1.3-y),h*y),p(u+.4*(1.3-y),h*y+.02),p(u+.4*(1.3-y),h*y+.06),p(u-.4*(1.3-y),h*y+.04)]);
   s.card(0xc9efe9,z+.01,[p(u-.4*.46,h*.84+.05),p(u+.4*.46,h*.84+.07),p(u+.1,h*.84+.12),p(u-.1,h*.84+.1)]);
   for(const o of [-.62,.62])s.card(0xa9d9da,z-.02,[p(u,h*.97),p(u+.012,h*.97),p(u+o+.012,.5),p(u+o,.5)]);
   s.light(u<0?'#7dffc4':'#ffd38a',...p(u,h+.05),z+.02,.055);
  }
 }
 for(let i=0;i<7;i++){const x=-3.6+.34*i,h=.9-.06*abs(i-3)**1.6;for(const d of [-1,1])s.card(d<0?0x6b5147:0x8a6a55,-6.4+.02*d,[[x+.02,foot],[x+.09,foot],[x+.09+d*.16,foot+h*.6],[x+.07+d*.1,foot+h],[x+d*.1,foot+h],[x+.02+d*.16,foot+h*.6]])}
 // Sheds under a metre of snow.
 for(const [x,z,w,h,i] of [[1.42,-1.1,.62,.5,0],[-1.5,-1.35,.6,.46,1],[1.7,-2.5,.66,.52,2],[-2.55,-4.6,.8,.56,3]]){
  s.box(0x5a3f42,x,foot,z,w,h,.8,0x38303c);
  s.card(0xe9fbfa,z+.03,[[x-w*.66,foot+h-.03],[x+w*.66,foot+h-.03],[x+w*.5,foot+h+.17],[x+.05,foot+h+.31],[x-w*.52,foot+h+.15]]);
  s.card('#ffbf66',z+.02,[[x-w*.34,foot+.03],[x-w*.02,foot+.03],[x-w*.02,foot+h*.66],[x-w*.34,foot+h*.66]],lamp);s.light('#ffdb9a',x+w*.28,foot+h*.62,z+.03,.045,1.2);
 }
 // Blocks they have cut out of it, stacked like bricks. The light comes through.
 for(const [x,z,rows] of [[-.86,-.5,3],[.92,-.42,2],[1.05,-3.6,4],[-.95,-2.7,3]])for(let r=0;r<rows;r++)for(let j=0;j<rows-r;j++){
  const u=x+(j-(rows-r-1)/2)*.27+.03*next(),y=foot+.17*r;s.box([0x8fe0dd,0xaaf0e6,0x74cbd2][(r+j)%3],u,y,z,.25,.16,.2,0x4a9fae,0xe2fffa)}
 for(const one of people)s.person(one,0x0c2430);
 return s;
}
// It grows out of the hill: long splinters of ice, and short ones between them.
const splinters=Array.from({length:26},(_,i)=>{
 const next=rand(61+i),a=TAU*(i+.3*(next()-.5))/26,big=i%2===0,long=big?.24+.26*next():.12+.1*next(),w=big?.12:.09,lean=a+.5*(next()-.5),r=.985;
 const seat=[r*cos(a),r*sin(a),.03*(i%3)],tip=[seat[0]+long*cos(lean),seat[1]+long*sin(lean),seat[2]+.1*(next()-.3)],o=[-sin(a)*w,cos(a)*w],n=[cos(a)*w*.5,sin(a)*w*.5];
 const base=[[seat[0]+o[0],seat[1]+o[1],seat[2]],[seat[0]-n[0],seat[1]-n[1],seat[2]+w*.9],[seat[0]-o[0],seat[1]-o[1],seat[2]],[seat[0]-n[0],seat[1]-n[1],seat[2]-w*.7]];
 return [seat,abs(((i/26+.25)%1)*2-1),s=>{const c=[0xdffaf4,0x9fdfe0,0x5aa6b8,0x7cc7d0];for(let j=0;j<4;j++)s.face(c[(j+i%2)%4],base[j],base[(j+1)%4],tip)}];
});

// --- Manybridge ---------------------------------------------------------------------------------

// Dusk over the river. Nobody has counted the bridges since they began to build houses on
// them, and then bridges between the houses.
function manybridge(people){
 const s=new Beyond(),next=rand(853),low=foot-.75;
 s.sky();
 const arches=(z,y,x0,x1,n,c,dark,thick=.14,flat=.86)=>{
  const w=(x1-x0)/n,pier=w*.15;
  for(let i=0;i<n;i++){
   const a=x0+i*w+pier/2,b=a+w-pier,m=(a+b)/2,r=(b-a)/2,h=min(r*flat,y-thick-low-.05);let last=[a,y-thick-h];
   for(let j=1;j<=6;j++){const t=PI*(1-j/6),p=[m+r*cos(t),y-thick-h+h*sin(t)];s.card(j<3?dark:c,z,[last,p,[p[0],y],[last[0],y]]);last=p}
   s.card(dark,z,[[a-pier,low-.4],[a,low-.4],[a,y],[a-pier,y]]);
  }
  s.card(dark,z,[[x1-pier/2,low-.4],[x1+pier/2,low-.4],[x1+pier/2,y],[x1-pier/2,y]]);
 };
 const homes=(z,y,x0,x1,n,tones,roof,k=1)=>{
  const w=(x1-x0)/n;
  for(let i=0;i<n;i++){
   if(next()<.16)continue;
   const x=x0+(i+.5)*w,h=k*(.42+.6*next()),a=w*(.42+.06*next());
   s.card(tones[i%tones.length],z,[[x-a,y],[x+a,y],[x+a,y+h],[x-a,y+h]]);
   if(i%3)s.card(roof,z+.01,[[x-a*1.15,y+h-.01],[x+a*1.15,y+h-.01],[x+a*.5,y+h+.2*k],[x-a*.5,y+h+.2*k]]);else s.card(roof,z+.01,[[x-a*1.1,y+h-.01],[x+a*1.1,y+h-.01],[x+a,y+h+.09*k],[x+a*.6,y+h+.17*k],[x-a*.6,y+h+.17*k],[x-a,y+h+.09*k]]);
   for(let j=0;j<2;j++)for(let l=0;l<2;l++)if(next()<.62){const u=x+(j-.5)*a*.9,v=y+h*(.28+.36*l);s.card(next()<.75?'#ffc06a':'#ff8f5a',z+.02,[[u-.05*k,v-.075*k],[u+.05*k,v-.075*k],[u+.05*k,v+.075*k],[u-.05*k,v+.075*k]],lamp)}
  }
 };
 // Far away one runs over the other.
 arches(-14,2.1,-9,9,7,0x9088cc,0x6c64ac,.2);homes(-13.95,2.1,-8,8,13,[0x8478c0,0x6f66ac,0x9a8ad0],0x46407e,.9);
 arches(-11.6,.8,-8,8,6,0x6660ae,0x46448c,.18);homes(-11.55,.8,-7.4,-1.6,6,[0x5c58a4,0x4e4a92],0x2c2a62);homes(-11.55,.8,2.2,7.4,5,[0x5c58a4,0x4e4a92],0x2c2a62);
 s.floor([0x1a1f52,0x1a1f52,0xa08ae6,0xa08ae6],water,-18,18,0,-15,low);
 // Banks with their towers: round windows and flat roofs.
 for(const [x,z,w,h,c,side] of [[-3.1,-7.6,1.05,2.75,0x413e88,0x232358],[3.3,-8.4,1.15,3.1,0x474494,0x26265e]]){
  s.box(c,x,low-.3,z,w,h+.3,.9,side);s.box(0x5c58a4,x,low+h,z+.02,w*1.16,.16,.95,0x2f2e6a,0x9088d0);
  for(let i=0;i<4;i++){const y=low+.75+.56*i,r=.13;s.card('#ffcf85',z+.03,Array.from({length:6},(_,j)=>[x+(i%2?.18:-.18)+r*cos(j*TAU/6),y+r*sin(j*TAU/6)]),lamp)}
 }
 arches(-6.3,.02,-6.5,-.62,3,0x4c4a96,0x302e6c,.13);homes(-6.25,.02,-6,-1,5,[0x4a4a9a,0x6e5cae,0x3a3880],0x1e1c4e,.92);
 arches(-4.6,-.34,.62,6.4,3,0x5a58a8,0x39377a,.13);homes(-4.55,-.34,1.1,5.8,5,[0x54509e,0x7e6ab8,0x434088],0x222050,.8);
 // The one they come over. Lamps on both sides, all the way.
 s.floor([0x5e5c90,0x5e5c90,0x958ac8,0x958ac8],plain,-.46,.46,0,-10,foot);
 for(let i=0;i<9;i++)s.floor(0x403e72,plain,-.46,.46,-.4-1.1*i,-.46-1.1*i,foot+.004);
 for(const d of [-1,1]){
  s.face(0x302f66,plain,[.46*d,foot-.55,0],[.46*d,foot-.55,-10],[.46*d,foot+.13,-10],[.46*d,foot+.13,0]);
  s.face(0xb0a8e0,plain,[.46*d,foot+.13,0],[.46*d,foot+.13,-10],[.52*d,foot+.13,-10],[.52*d,foot+.13,0]);
  for(let i=0;i<7;i++){const z=-.28-1.35*i,x=.49*d;s.card(0x16143a,z,[[x-.018,foot+.1],[x+.018,foot+.1],[x+.014,foot+.62],[x-.014,foot+.62]]);s.light('#ffe0a0',x,foot+.7,z+.01,.05,1.25)}
 }
 // Half a span on the left, still being built, and a barge under the bridges.
 arches(-1.7,-.5,-2.4,-.78,1,0x6a66b2,0x44428a,.12);
 s.card(0x14143a,-3.1,[[.95,low],[2.3,low],[2.5,low+.2],[.85,low+.2]]);s.card(0xc2704f,-3.08,[[1.5,low+.2],[1.86,low+.2],[1.84,low+.62],[1.52,low+.62]]);s.light('#ffd9a0',1.05,low+.34,-3.06,.045);
 for(const one of people)s.person(one,0x0e0e2e);
 // Every stone of the arch has a lamp of its own.
 for(let i=0;i<15;i+=2){const a=PI/2+TAU*i/15;s.beacon(i?'#ffb35e':'#fff0c4',1.13*cos(a),1.13*sin(a),.19,i?.036:.07,abs(((i/15+.5)%1)*2-1),1.2)}
 return s;
}
// Fifteen wedges of stone and a larger one on top.
const voussoirs=Array.from({length:15},(_,i)=>{
 const m=PI/2+TAU*i/15,h=TAU/15*.475,key=i===0,r0=key?.96:1,r1=key?1.34:1.21+.035*(i%2),z=key?.18:.13,p=(a,r,z)=>[r*cos(a),r*sin(a),z],c=[0xa98796,0x8f6f86,0xb79aa0][i%3];
 return [p(m,1.1,0),abs(((i/15+.5)%1)*2-1),s=>{
  s.face(c,p(m-h,r0,z),p(m+h,r0,z),p(m+h,r1,z),p(m-h,r1,z));
  s.face(0xcbb0ae,p(m-h,r1,z),p(m+h,r1,z),p(m+h,r1,-z),p(m-h,r1,-z));s.face(0x5a4358,p(m+h,r0,z),p(m-h,r0,z),p(m-h,r0,-z),p(m+h,r0,-z));
  s.face(0x6d5268,p(m-h,r0,z),p(m-h,r1,z),p(m-h,r1,-z),p(m-h,r0,-z));s.face(0x6d5268,p(m+h,r1,z),p(m+h,r0,z),p(m+h,r0,-z),p(m+h,r1,-z));
 }];
});

// --- where they open, and when ----------------------------------------------------------------

const glory=(c,w=1.5)=>({at:[0,0,.05],form:[halo,w,0,w],c});
// `at` and `x`: where on the hill. `eye`: the lap of the rider it looks at. `opens`: the
// seconds in which it opens. `from` and `to`: the stretch of the ride that sees it. `again`:
// from this cut of the camera on it looks at another place, where the lens is then, and its
// people come out on that side.
export const harbours=[
 {name:'Lanternwade',at:1.4400,x:-95,r:28,eye:1.407,opens:[13.5,15],from:1.381,to:1.4205,light:[.16,.86,.8],
  look:{look:1,high:'#07202e',low:'#2aa6a4',mist:'#1d6d76',thick:.1},view:lanternwade,ring:pipework,
  air:()=>[...drift(1,3,()=>glory('#4ff0dc')),...drift(64,5,next=>({at:[(next()-.5)*2.3,0,-1.4+2.6*next()],form:[rain,.0045,1.1+.5*next(),.07+.05*next()],c:'#bdf6f0'})),
   ...drift(5,7,(next,i)=>({at:[(next()-.5)*2,foot+.2+.1*next(),-1.2-1.7*i],form:[haze,.26+.08*i,.05+.04*next(),2.4+.7*i],c:i%2?'#2a8d92':'#5fd0c4'}))]},
 {name:'Chalkhaven',at:1.5600,x:-110,r:28,eye:1.531,opens:[33.2,34.7],from:1.493,to:1.549,light:[.7,.88,1],
  look:{look:2,high:'#1c5f9c',low:'#8fc0d0',mist:'#86b4c4',thick:.03},view:chalkhaven,ring:prisms,
  air:()=>[...drift(1,3,()=>glory('#cfe9f4')),...drift(9,15,next=>({at:[(next()-.5)*1.2,-.1+.8*next(),0],form:[gull,.062+.03*next(),.085+.04*next(),4+3*next()],c:'#fbfbf4'})),
   ...drift(1,16,()=>({at:[1.5,2.41,-9.6],form:[ray,.8,.11,9],c:'#fff0b8'})),...drift(3,17,(next,i)=>({at:[(next()-.5)*3,foot+.05,-3-3*i],form:[haze,.16+.05*i,.03,3+i],c:'#a9ccd6'}))]},
 {name:'Rimewharf',at:1.7350,x:-100,r:28,eye:1.705,opens:[56.2,57.7],from:1.674,to:1.7215,light:[.2,.95,.62],
  look:{look:3,high:'#050f22',low:'#14505c',mist:'#2c7d80',thick:.07,deepest:12},view:rimewharf,ring:splinters,
  air:()=>[...drift(1,3,()=>glory('#7dffc8')),...drift(90,25,next=>({at:[(next()-.5)*2.6,.95*next(),-1.6+2*next()],form:[snow,.012+.012*next(),.1+.09*next(),2.4+2*next()],c:'#e9fffb'})),
   ...drift(4,27,(next,i)=>({at:[(next()-.5)*2,foot+.12,-1.4-2.2*i],form:[haze,.2+.07*i,.05+.03*next(),2.6+.7*i],c:i%2?'#7fd8cc':'#c4f4ee'}))]},
 {name:'Manybridge',at:1.7600,x:88,r:26,eye:1.712,opens:[57.6,59.2],from:1.674,to:1.79,light:[.5,.46,1],again:[1.721,1.7724,-15.8],
  look:{look:4,high:'#0c1140',low:'#a48cf2',mist:'#7f78d4',thick:.05},view:manybridge,ring:voussoirs,
  air:()=>[...drift(1,3,()=>glory('#a99cff')),...drift(16,35,(next,i)=>({at:[(i%2?1.68:-2.8+.5*next()),foot-.2,i%2?-3.1:-6.4],form:[steam,.2+.12*next(),.09+.05*next(),1.6+next()],c:i%3?'#b7b0ea':'#8a84cc'})),
   ...drift(18,36,next=>({at:[0,0,0],form:[spark,.006+.004*next(),.16+.1*next(),.3+.5*next()],c:'#ffc98a'})),...drift(4,37,(next,i)=>({at:[(next()-.5)*2,foot-.35,-1.8-2.4*i],form:[haze,.24+.08*i,.04+.03*next(),2.8+.7*i],c:i%2?'#6a63c4':'#9c90ea'}))]}
];
// How long the ring takes to close before the gate opens.
const closing=2.3;
// One of them: its ring, what lies beyond, and what comes out into the air.
export function gate(parent,{name,r,view,ring,look,air},people=[]){
 const g=new Group();
 g.name=name+' answers';g.userData.dynamic=true;g.scale.setScalar(r);parent.add(g);
 // Nobody in the Silt Union carries a pole, so neither do their shadows.
 const land=gateway(g,view(people.map(one=>({...one,pole:false}))),{...look,name,air:air(),pace:pace(people)});
 hoop(g,name+' · ring',ring,land.uniforms);
 return {g,land};
}
// Which way it looks when its people come out.
export const outward=(stage,{at,x,eye,again})=>again?stage.bearing(at,x,again[1],again[2]):stage.bearing(at,x,eye,0);
export function answers(parent,stage){
 const all=harbours.map(h=>{
  const {name,at,x,r,eye,again}=h,place=new Vector3(),later=outward(stage,h),yaw=again?stage.bearing(at,x,eye,0):later;
  stage.ground.place(at,x,place);
  const made=gate(parent,h,steps(stage,name,place,later,r));
  made.g.position.copy(place);made.g.position.y+=.8*r;made.g.visible=false;
  return {...h,...made,yaw,later,cut:again?again[0]:0};
 });
 return (t,p,S)=>{
  for(const {g,land,from,to,yaw,later,cut,opens:[a,b]} of all){
   g.visible=p>=from&&p<to&&S>a-closing;if(!g.visible)continue;
   g.rotation.y=p<cut?yaw:later;
   land.set(t,S,soft((S-a)/(b-a)),min(1,(S-a+closing)/closing));
  }
 };
}
