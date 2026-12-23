// Things that stand, roll or float beside the story road: our own cabs and buses, shop
// fronts, carts, boats, tents and street furniture.
//
// All of it is drawn to the scale of a person, 1.8 tall, on y=0 with its front towards
// +Z. A place puts it down with place.at(p,x,h,yaw,draw,size), at the size its people
// have. Numbers are lit colours, hex strings are lamps.
import {TAU} from './city-geometry.mjs';
import {rand} from './tracks.mjs';

const {sin,cos,abs,PI}=Math;
export const ink=0x20233a,rubber=0x1b1a26,steel=0x8d9ab6,wood=0x8a5a38,plank=0xb98350,linen=0xf4ead6;
const glassDark=0x2a3c66,warm=['#ffd992','#ffd992','#ff9f4d','#ff9f4d'];
// Eight corners, clockwise from above like every ring here.
const oct=(w,l,y,c=.25,z=0)=>[[-w+c,y,z-l],[w-c,y,z-l],[w,y,z-l+c],[w,y,z+l-c],[w-c,y,z+l],[-w+c,y,z+l],[-w,y,z+l-c],[-w,y,z-l+c]];
const box=(w,l,y,z=0,x=0)=>[[x-w,y,z-l],[x+w,y,z-l],[x+w,y,z+l],[x-w,y,z+l]];
const cap=(s,tone,ring)=>{for(let i=1;i<ring.length-1;i++)s.face(tone,ring[0],ring[i+1],ring[i])};
const stack=(s,tones,...rings)=>{for(let i=1;i<rings.length;i++)s.hull(Array.isArray(tones)?tones[i-1]:tones,rings[i-1],rings[i],false);cap(s,Array.isArray(tones)?tones.at(-1):tones,rings.at(-1))};
// A disc that looks along x, from `side`.
export function wheel(s,x,y,z,r,side,{tone=rubber,hub=steel,w=.2,n=7,spokes=0}={}){
 const at=(i,q,d)=>[x+d,y+q*sin(i*TAU/n),z+q*cos(i*TAU/n)];
 for(let i=0;i<n;i++)s.face(tone,at(i,r,0),at(i+1,r,0),at(i+1,r,-side*w),at(i,r,-side*w));
 if(!spokes){for(let i=1;i<n-1;i++)s.face(tone,at(0,r,0),at(i,r,0),at(i+1,r,0));s.face(hub,...[0,1,2,3,4].map(i=>at(i*n/5,r*.5,side*.01)))}
 if(spokes)for(let i=0;i<spokes;i++){const j=i*n/spokes/2;s.beam(hub,at(j,r*.95,-side*w*.5),at(j+n/2,r*.95,-side*w*.5),.05)}
}
const disc=(s,tone,x,y,z,r,n=8)=>{for(let i=0;i<n;i++)s.face(tone,[x,y,z],[x+r*cos(i*TAU/n),y+r*sin(i*TAU/n),z],[x+r*cos((i+1)*TAU/n),y+r*sin((i+1)*TAU/n),z])};

// --- on wheels ----------------------------------------------------------------------------

// The Bumblecab: round, yellow, with one big lamp for a nose.
export function cab(s,{body=0xffc42c,trim=0x1f9c9a,lit=true,door=false,moss=false}={}){
 stack(s,[0x3a3346,body,trim,body],oct(.7,1.62,.2),oct(.84,1.8,.42,.4),oct(.86,1.82,.72,.42),oct(.84,1.78,.86,.42),oct(.72,1.5,.98,.4));
 stack(s,[glassDark,body],oct(.72,1.02,.98,.3,-.12),oct(.62,.76,1.42,.28,-.16),oct(.5,.6,1.54,.26,-.16));
 for(const d of [-1,1]){s.beam(body,[d*.7,.96,-.14],[d*.61,1.44,-.16],.09);for(const z of [-1.05,1.08])wheel(s,d*.86,.32,z,.33,d,{hub:0xf4ead6});s.face(0x3a3346,[d*.862,.74,-1.6],[d*.862,.74,1.5],[d*.862,.8,1.5],[d*.862,.8,-1.6])}
 disc(s,lit?'#fff2c4':0x9aa3ba,0,.6,1.83,.24);
 for(const d of [-1,1])s.pane(lit?'#ff4a4a':0x7a2f3a,d*.45,.62,-1.83,.2,.12);
 if(lit)s.block('#ffe9a8',0,1.63,-.16,.5,.15,.2);else s.block(0x6d6a80,0,1.63,-.16,.5,.15,.2);
 if(door){const a=[.87,.3,.35],b=[1.5,.3,.75];s.face(body,a,b,[1.5,1.05,.75],[.87,1.05,.35])}
 if(moss)garden(s,0,.98,1.2,.9,.8,7,6);
}
// The Loaf: a double-decker with the top of a fresh bread. Two rows of lit windows.
export function loaf(s,{crust=0xd88235,crumb=0xffe7bf,band=0x9c3f4f,lit=true}={}){
 stack(s,[0x3a3346,crumb,band,crumb],box(1.05,4,.22),box(1.12,4.1,.5),box(1.12,4.1,.95),box(1.12,4.1,1.1),box(1.12,4.1,2.9));
 stack(s,crust,box(1.14,4.14,2.9),box(1.3,4.26,3.12),box(1.22,4.1,3.5),box(.8,3.6,3.78));
 for(const d of [-1,1]){
  for(const [y,h] of [[1.55,.62],[2.5,.56]])for(let i=0;i<7;i++){const z=-3.4+i*1.08;s.face(lit?warm:glassDark,[d*1.13,y-h/2,z-.42],[d*1.13,y-h/2,z+.42],[d*1.13,y+h/2,z+.42],[d*1.13,y+h/2,z-.42])}
  for(const z of [-2.7,2.6])wheel(s,d*1.14,.46,z,.48,d,{hub:crumb});
 }
 s.pane(glassDark,0,1.6,4.11,1.9,.8);s.pane(lit?'#ffd992':glassDark,0,2.46,4.11,1.9,.56);
 for(const d of [-1,1])disc(s,lit?'#fff2c4':0x9aa3ba,d*.75,.75,4.11,.17,6);
 s.pane(lit?'#ff4a4a':0x7a2f3a,0,.75,-4.11,1.7,.12);
}
export function van(s,{body=0xf27ca0,roof=0xfff2df,open=false}={}){
 stack(s,[0x3a3346,body,body,roof],oct(.86,2.1,.25,.2),oct(.95,2.25,.45,.25),oct(.95,2.25,1.2,.25),oct(.93,2.2,1.95,.25),oct(.8,2,2.08,.25));
 s.pane(glassDark,0,1.5,2.24,1.5,.55);
 for(const d of [-1,1]){disc(s,'#fff2c4',d*.62,.72,2.27,.15,6);for(const z of [-1.35,1.35])wheel(s,d*.96,.36,z,.37,d,{hub:roof});s.pane('#ff4a4a',d*.7,.8,-2.26,.16,.2)}
 if(open)for(const d of [-1,1])s.face(body,[d*.9,.5,-2.24],[d*1.5,.5,-2.9],[d*1.5,1.9,-2.9],[d*.9,1.9,-2.24]);
}
// Airfield: a small tug, and the carts it pulls.
export function tug(s,{body=0xff9b2e,lamp=true}={}){
 stack(s,[rubber,body],box(.7,1.25,.25),box(.72,1.3,.5),box(.7,1.25,.86));
 s.block(ink,0,1.05,-.25,.9,.4,.16);s.beam(steel,[0,.9,.4],[0,1.28,.25],.06);s.beam(steel,[-.22,1.28,.25],[.22,1.28,.25],.05);
 for(const d of [-1,1]){for(const z of [-.8,.8])wheel(s,d*.74,.3,z,.31,d,{hub:linen});disc(s,'#fff2c4',d*.45,.66,1.31,.12,6)}
 if(lamp){s.beam(steel,[-.5,.86,-1.1],[-.5,1.7,-1.1],.05);s.block('#ffb03c',-.5,1.78,-1.1,.2,.18,.2)}
}
const cases=[0xd1495b,0x2fb5c4,0x5b6fd8,0xffc94a,0x9c5b38,0x5cc07a,0x8a6fe0];
export function bags(s,seed=1,{spilt=false}={}){
 const r=rand(seed);
 stack(s,0x6b7896,box(.72,1.25,.34),box(.72,1.25,.44));
 for(const d of [-1,1]){for(const z of [-.8,.8])wheel(s,d*.74,.2,z,.2,d);s.beam(steel,[d*.68,.44,-1.2],[d*.68,1.5,-1.2],.05)}
 s.beam(steel,[-.68,1.5,-1.2],[.68,1.5,-1.2],.05);
 for(let i=0;i<9;i++){const j=i%6,y=i<6?.62:.98;s.block(cases[Math.floor(r()*cases.length)],-.36+.72*(j%2)+.06*r(),y,-.75+.72*(j>>1)+.1*r(),.6,.34,.5+.15*r())}
 if(spilt)for(let i=0;i<4;i++)s.block(cases[(seed+i)%cases.length],1.1+.8*r(),.16,-1+2*r(),.55,.32,.4);
}
// The fire engine of the airfield: coral, long, with a folded water arm.
export function pumper(s,{arm=.5}={}){
 const red=0xff5a4a,white=0xfff4e6;
 stack(s,[rubber,red,white,red],box(1.05,3.3,.4),box(1.1,3.4,.7),box(1.1,3.4,1.15),box(1.1,3.4,1.3),box(1.08,3.4,1.9));
 stack(s,[glassDark,red],box(1.05,.75,1.9,2.55),box(.95,.6,2.45,2.5),box(.9,.55,2.6,2.5));
 s.pane(glassDark,0,1.75,3.41,1.8,.6);
 for(const d of [-1,1]){for(const z of [-2.2,-1.1,2.2])wheel(s,d*1.12,.5,z,.52,d,{hub:white});disc(s,'#fff2c4',d*.75,.9,3.42,.17,6);for(let i=0;i<4;i++)s.face(i%2?white:0xd8dfee,[d*1.105,1.36,-2.9+i],[d*1.105,1.36,-2.1+i],[d*1.105,1.84,-2.1+i],[d*1.105,1.84,-2.9+i])}
 s.block('#4aa8ff',0,2.7,2.5,1.3,.16,.26);
 const tip=[0,2.4+2.6*arm,1.6+1.2*arm],elbow=[0,2.2+3.4*arm,-1.4-1*arm];
 s.beam(white,[0,1.9,-2.2],elbow,.26);s.beam(white,elbow,tip,.2);s.block(steel,...tip,.3,.3,.5);
 return tip;
}
// A two-wheeled cart, its shafts to the front.
export function cart(s,{load=0,seed=1,lantern=true}={}){
 stack(s,plank,box(.62,1,.62),box(.72,1.1,.98));s.face(wood,...box(.66,1.04,.9).reverse());
 for(const d of [-1,1]){wheel(s,d*.86,.55,-.1,.55,d,{tone:0x5d3b28,hub:plank,w:.1,n:10,spokes:5});s.beam(wood,[d*.4,.66,.9],[d*.4,.78,2.3],.07)}
 if(lantern)post(s,-.6,.9,-.9,.7);
 const r=rand(seed);
 for(let i=0;i<load;i++)s.block([0xd9b25a,0x9c5b38,0xc8b28e,0x5c7fb0][i%4],-.35+.7*r(),1.1+.36*Math.floor(i/3),-.65+.6*(i%3),.5,.36,.5);
}
// The tram of Clockmakers' Row has the moon for a headlamp.
export function moonTram(s,{body=0x6b4fd0,trim=0xffd58a}={}){
 stack(s,[rubber,body,trim,body],oct(1.05,3.6,.3,.5),oct(1.2,3.9,.6,.7),oct(1.2,3.9,1.15,.7),oct(1.2,3.9,1.28,.7),oct(1.18,3.85,1.4,.7));
 stack(s,[glassDark,trim,body],oct(1.14,3.75,1.4,.7),oct(1.1,3.6,2.35,.7),oct(1.24,3.95,2.5,.7),oct(.9,3.3,2.85,.6));
 for(const d of [-1,1])for(let i=0;i<6;i++){const z=-2.6+i*1.04;s.face(warm,[d*1.165,1.48,z-.4],[d*1.165,1.48,z+.4],[d*1.125,2.24,z+.4],[d*1.125,2.24,z-.4])}
 disc(s,'#fff6d8',0,2.02,3.96,.72,14);disc(s,'#e9dcb4',.2,2.2,3.97,.15,6);disc(s,'#e9dcb4',-.26,1.86,3.97,.11,6);
 s.beam(steel,[0,2.85,-.6],[0,4.1,-1.6],.07);
}

// --- on water ----------------------------------------------------------------------------------

export function boat(s,{hull=0x2f6f8f,rim=0xffe2a8,long=2.2,lantern=true,sail=null}={}){
 const ring=(w,l,y)=>[[-w*.55,y,-l],[w*.55,y,-l],[w,y,-l*.3],[w*.9,y,l*.35],[0,y+.12,l*1.1],[-w*.9,y,l*.35],[-w,y,-l*.3]];
 const low=ring(.42,long*.86,0),high=ring(.72,long,.55),inside=ring(.58,long*.88,.16);
 s.hull(hull,low,high,false);s.hull(wood,high,inside,false);cap(s,plank,inside);
 for(let i=0;i<7;i++){const a=high[i],b=high[(i+1)%7];s.beam(rim,a,b,.07)}
 for(const z of [-.9,.3])s.block(plank,0,.38,z*long/2.2,1.1,.06,.3);
 if(lantern)post(s,0,.5,-long*.86,1.3);
 if(sail){s.beam(wood,[0,.2,.3],[0,4.2,.3],.09);s.face(sail,[0,.9,.25],[0,4.1,.3],[.15,.95,-long]);}
}

// A rowing boat under a paper lantern. The flame sits low, so the paper is bright there
// and dark at the crown.
export function lanternBoat(s){
 boat(s,{hull:0xa8545c,rim:0xffe2a8,long:1.9,lantern:false});
 const band=(low,high)=>[low,high,high,low];
 turned(s,[band('#ffdf9c','#ffc268'),band('#ffbd60','#ef8c40'),band('#e88740','#c25a35'),band('#b95233','#7c3437'),0x5a2f3c],0,2.45,0,[[.4,0],[1.2,.55],[1.48,1.45],[1.2,2.4],[.42,3.05],[0,3.1]],9,.2);
 s.drum('#fff3cc',0,2.12,0,.2,.1,.34,5);
 for(const [x,z] of [[-1,-1],[1,-1],[1,1],[-1,1]])s.stick(0x6a4a3a,[x*.3,2.5,z*.3],[x*.6,.56,z*1.15],.07);
 s.block('#ffd98c',0,.98,1.86,.14,.2,.14);s.stick(ink,[0,.5,1.9],[0,1.1,1.86],.05);
}

// --- ground -------------------------------------------------------------------------------------

// A raised pavement along the road from p0 to p1, between x0 and x1. With `piers` it
// stands on arches that go down into the dark.
export function terrace(town,p0,p1,x0,x1,{h=-.6,tones=[0x333a5c,0x3b4368,0x2d3353],edge=0x66709a,joint=0x2a304e,step=.0016,deep=1.1,piers=0}={}){
 const n=Math.max(2,Math.round((p1-p0)/step)),{pen}=town,at=(i,x,y)=>town.point(p0+(p1-p0)*i/n,x,y),side=Math.sign(x0),mid=x0+(x1-x0)*.42;
 for(let i=0;i<n;i++){
  pen.face(tones[i%2],at(i,x0,h),at(i+1,x0,h),at(i+1,mid,h),at(i,mid,h));
  pen.face(tones[1+(i+1)%2],at(i,mid,h),at(i+1,mid,h),at(i+1,x1,h),at(i,x1,h));
  pen.face(edge,at(i,x0,h+.02),at(i+1,x0,h+.02),at(i+1,x0+side*.7,h+.02),at(i,x0+side*.7,h+.02));
  pen.face(edge,at(i,x0,h-deep),at(i+1,x0,h-deep),at(i+1,x0,h+.02),at(i,x0,h+.02));
  if(joint&&i%3===1)pen.face(joint,at(i,x0,h+.03),at(i+.05,x0,h+.03),at(i+.05,x1,h+.03),at(i,x1,h+.03));
  if(piers&&i%4===0){
   const ring=(q,w,y)=>[at(i+q,x0+side*w,y),at(i+1.2-q,x0+side*w,y),at(i+1.2-q,x1-side*w,y),at(i+q,x1-side*w,y)];
   pen.hull([0x151a30,tones[2],tones[2],0x151a30],ring(.34,4,h-piers),ring(0,.9,h-deep),false);
  }
 }
 for(const i of [0,n])pen.face(edge,at(i,x0,h-deep),at(i,x1,h-deep),at(i,x1,h),at(i,x0,h));
}
// Something turned on a lathe: rings of [radius, height], one tone for each band.
export function turned(s,tone,x,y,z,rings,n=8,yaw=0){
 const at=([r,h],i)=>[x+r*cos(i*TAU/n+yaw),y+h,z+r*sin(i*TAU/n+yaw)];
 for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){
  const c=Array.isArray(tone)?tone[(j-1)%tone.length]:tone,a=at(rings[j-1],i),b=at(rings[j-1],i+1),u=at(rings[j],i),v=at(rings[j],i+1);
  if(rings[j][0]<.01)s.face(c,a,u,b);else if(rings[j-1][0]<.01)s.face(c,a,u,v);else s.face(c,a,u,v,b);
 }
}
// The face of a clock, without its hands, looking towards +Z.
export function dial(s,x,y,z,r,{face=['#fff0c4','#f2b968','#f2b968'],rim=0xc98f3c,mark=0x2c2140,n=12,deep=.14}={}){
 const at=(i,q,d)=>[x+q*sin(i*TAU/n),y+q*cos(i*TAU/n),z+d];
 for(let i=0;i<n;i++){
  s.face(rim,at(i,r*1.15,0),at(i+1,r*1.15,0),at(i+1,r*1.15,deep),at(i,r*1.15,deep));
  s.face(rim,at(i,r*1.15,deep),at(i+1,r*1.15,deep),at(i+1,r,deep),at(i,r,deep));
  s.face(face,[x,y,z+deep*.6],at(i,r,deep*.6),at(i+1,r,deep*.6));
  const k=i*12/n,w=k%3?.09:.2,h=k%3?.84:.74;s.face(mark,at(i-w,r*.94,deep*.7),at(i+w,r*.94,deep*.7),at(i+w,r*h,deep*.7),at(i-w,r*h,deep*.7));
 }
}

// --- lamps and small furniture ----------------------------------------------------------------

export function post(s,x,y,z,h=2.6,{glow='#ffd48a',tone=ink,r=.13}={}){
 s.beam(tone,[x,y,z],[x,y+h,z],.07);
 stack(s,[glow,tone],box(r,r,y+h,z,x),box(r*1.35,r*1.35,y+h+.3,z,x),box(.03,.03,y+h+.48,z,x));
}
// Little lamps on a wire between two points.
export function bulbs(s,a,b,n=8,{sag=.4,tones=['#ffd98a','#ff9aa8','#9ae8ff'],r=.07}={}){
 let last=a;
 for(let i=1;i<=n;i++){
  const u=i/n,p=a.map((v,k)=>v+(b[k]-v)*u-(k===1?sag*4*u*(1-u):0));
  s.face(ink,last,p,[p[0],p[1]+.03,p[2]],[last[0],last[1]+.03,last[2]]);last=p;
  if(i<n)s.drum(tones[i%tones.length],p[0],p[1]-.2,p[2],r*1.15,0,.2,3,i);
 }
}
export function bench(s,x=0,z=0,yaw=0,tone=plank){s.on(x,0,z,yaw,t=>{t.block(tone,0,.44,0,1.7,.07,.42);t.block(tone,0,.78,-.2,1.7,.3,.06);for(const d of [-1,1])t.block(ink,d*.7,.22,0,.08,.44,.36)})}
export function table(s,x=0,z=0,{r=.42,cloth=linen,chairs=2,cup=true}={}){
 s.drum(cloth,x,.7,z,r,r,.06,7);s.beam(ink,[x,0,z],[x,.7,z],.08);
 for(let i=0;i<chairs;i++){const a=i*TAU/chairs+.5,cx=x+cos(a)*r*1.9,cz=z+sin(a)*r*1.9;s.block(0xd1495b,cx,.42,cz,.4,.06,.4);s.block(0xd1495b,cx+cos(a)*.18,.68,cz+sin(a)*.18,.1+.3*abs(sin(a)),.5,.1+.3*abs(cos(a)));s.beam(ink,[cx,0,cz],[cx,.42,cz],.07)}
 if(cup)s.block('#fff2d8',x+.1,.8,z,.1,.12,.1);
}
export function crate(s,x,y,z,w=.6,tone=plank,yaw=0){s.on(x,y,z,yaw,t=>{t.block(tone,0,w/2,0,w,w,w);for(const d of [-1,1]){t.block(wood,0,w/2+d*w*.43,w/2+.01,w*1.02,w*.12,.03);t.block(wood,d*w/2+d*.01,w/2,0,.03,w*.12,w*1.02)}})}
export function barrel(s,x,y,z,tone=wood){s.drum(tone,x,y,z,.24,.3,.32,7);s.drum(tone,x,y+.32,z,.3,.24,.32,7)}
export function cone(s,x,z,fallen=false){if(fallen){s.beam(0xff7a2e,[x,.12,z],[x+.5,.1,z+.2],.2);return}s.drum(0xff7a2e,x,0,z,.2,.04,.6,6);s.drum(0xfff4e6,x,.22,z,.15,.11,.13,6)}
// Leaves and flowers, as many as `n`, in a box of w by d.
const petals=[0xff6f8f,0xffd23c,0xfff4e6,0xb48cff,0xff9f43],greens=[0x3f8f55,0x58ad5e,0x2f6f4c,0x7cc26a];
export function garden(s,x,y,z,w=1,d=1,n=8,seed=1,{flowers=.5,tall=.5}={}){
 const r=rand(seed);
 for(let i=0;i<n;i++){
  const px=x+(r()-.5)*w,pz=z+(r()-.5)*d,h=tall*(.6+.8*r()),a=r()*TAU,q=.12+.14*r(),g=greens[Math.floor(r()*4)];
  for(let k=0;k<3;k++){const b=a+k*TAU/3,c=cos(b),e=sin(b);s.face(g,[px-e*.05,y,pz+c*.05],[px+e*.05,y,pz-c*.05],[px+c*(q+.1)+e*.06,y+h*.7,pz+e*(q+.1)-c*.06],[px+c*q*1.5,y+h,pz+e*q*1.5])}
  if(r()<flowers)s.drum(petals[Math.floor(r()*5)],px,y+h*.92,pz,.15,0,.13,3,a);
 }
}
export function tree(s,x,y,z,h=3,tone=0x3f8f55,seed=1){
 const r=rand(seed);s.beam(0x5d3b28,[x,y,z],[x+.1,y+h*.55,z],.16);
 for(let i=0;i<3;i++){const q=h*(.26-.04*i);s.drum(i%2?tone:0x58ad5e,x+(r()-.5)*.6,y+h*(.42+.2*i),z+(r()-.5)*.6,q*.75,q,h*.14,6);s.drum(i%2?tone:0x58ad5e,x+(r()-.5)*.3,y+h*(.55+.2*i),z+(r()-.5)*.3,q,.1,h*.2,6)}
}
export function tank(s,x,y,z,tone=wood){
 for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])s.beam(ink,[x+a*.5,y,z+b*.5],[x+a*.42,y+1.1,z+b*.42],.08);
 s.drum(tone,x,y+1.1,z,.68,.68,1.2,7);s.drum(ink,x,y+2.3,z,.78,0,.5,7);
}
export function ladder(s,a,b,w=.5,{tone=plank,step=.36}={}){
 const long=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),n=Math.floor(long/step),dx=b[0]-a[0],dz=b[2]-a[2],flat=Math.hypot(dx,dz)||1,ox=dz/flat*w/2,oz=-dx/flat*w/2;
 for(const d of [-1,1])s.beam(tone,[a[0]+d*ox,a[1],a[2]+d*oz],[b[0]+d*ox,b[1],b[2]+d*oz],.06);
 for(let i=1;i<n;i++){const p=a.map((v,k)=>v+(b[k]-v)*i/n);s.beam(tone,[p[0]-ox,p[1],p[2]-oz],[p[0]+ox,p[1],p[2]+oz],.045)}
}
export function tent(s,{w=1.6,d=2,h=2,tone=linen,stripe=0x2f9d9c,open=true,glow=true}={}){
 const a=[-w,0,d],b=[w,0,d],c=[w,0,-d],e=[-w,0,-d],p=[0,h,d*.9],q=[0,h,-d*.9];
 s.face(tone,a,p,q,e);s.face(tone,b,c,q,p);s.face(tone,c,e,q);
 for(const [u,v] of [[.25,.45],[.65,.8]])for(const d2 of [-1,1]){const at=(k,f)=>[d2*w*(1-k),h*k,d*(1-.1*k)*f];s.face(stripe,[at(u,1)[0]*1.01,at(u,1)[1],at(u,1)[2]],[at(v,1)[0]*1.01,at(v,1)[1],at(v,1)[2]],[at(v,-1)[0]*1.01,at(v,-1)[1],at(v,-1)[2]],[at(u,-1)[0]*1.01,at(u,-1)[1],at(u,-1)[2]])}
 if(open){s.face(tone,a,[-w*.62,0,d*1.35],p);s.face(tone,b,p,[w*.62,0,d*1.35]);if(glow)s.face(['#ff9f4d','#ff9f4d','#ffd992'],[-w*.55,0,d*.75],[w*.55,0,d*.75],[0,h*.85,d*.75])}
}

// --- fronts ---------------------------------------------------------------------------------------

// A lit window with a frame. `who` puts somebody behind it.
export function window(s,x,y,z,w,h,{lit=true,frame=linen,who=false,sill=true,tones=warm}={}){
 s.pane(frame,x,y,z,w+.16,h+.16);
 s.pane(lit?tones:glassDark,x,y,z+.02,w,h);
 s.pane(frame,x,y,z+.03,.05,h);
 if(sill){const b=y-h/2-.09,a=w/2+.15;s.face(frame,[x-a,b,z+.17],[x+a,b,z+.17],[x+a,b,z],[x-a,b,z]);s.face(frame,[x-a,b-.08,z+.17],[x+a,b-.08,z+.17],[x+a,b,z+.17],[x-a,b,z+.17])}
 if(who){const d=who===true?.18:who;s.face(0x5a2f3c,[x+d-.17,y-h/2,z+.035],[x+d+.17,y-h/2,z+.035],[x+d+.13,y+.08,z+.035],[x+d-.13,y+.08,z+.035]);s.pane(0x5a2f3c,x+d,y+.18,z+.035,.15,.17)}
}
const wares={bread:[0xd88235,0xf0b469,0xb96a2c],books:[0xd1495b,0x2fb5c4,0xffc94a,0x8a6fe0],flowers:[0xff6f8f,0xffd23c,0xb48cff,0x58ad5e],hats:[0x3a3346,0xd1495b,0xf4ead6],fish:[0x9ad7e8,0xff9f8a,0xd8dfee],clocks:[0xffd58a,0xd8a748,0x8f6632]};
// The ground floor of a street: a warm window full of things, a door, a board for the
// name. Returns where the board is. The awning goes to the place's own cloth.
export function shop(s,{w=2.7,h=1.95,tone=0x2f5d73,trim=linen,goods='bread',seed=1,door=1,open=true}={}){
 const r=rand(seed*31+7),dx=door*(w/2-.52),wx=-door*.36,ww=w-1.35;
 // A finger in front of the wall behind it: in one plane the two colours would flicker.
 s.pane(tone,0,h/2,.01,w,h);
 s.pane(trim,wx,1.02,.02,ww+.14,1.36);s.pane(open?warm:glassDark,wx,1.02,.04,ww,1.22);
 // Behind glass, goods are flat: from the road nobody sees the side of a loaf.
 for(const y of [.5,.98]){s.pane(0x7a4b32,wx,y,.1,ww,.05);const list=wares[goods]??wares.bread;let x=wx-ww/2+.14;while(x<wx+ww/2-.1){const g=.1+.12*r(),t=.12+.2*r();s.pane(list[Math.floor(r()*list.length)],x,y+.025+t/2,.12,g,t);x+=g+.05+.05*r()}}
 s.pane(trim,dx,.98,.02,.86,1.96);s.pane(open?['#ffb866','#ffb866','#ffe0a4','#ffe0a4']:0x4b3346,dx,.96,.04,.7,1.86);
 s.block(trim,dx-.26*door,.95,.1,.05,.18,.06);s.block(steel,dx,.03,.18,.95,.06,.36);
 s.block(tone,0,h+.17,.09,w,.42,.18);
 return {at:[0,h+.17,.19],w:w*.9,h:.34};
}
// A whole town house over it: floors with windows, a cornice, and a roof with a life.
export function townhouse(s,{w=2.8,d=3,floors=2,tone=0x8f4e4a,trim=linen,seed=1,dark=.4,top='tank',ground=true,sides=true}={}){
 const r=rand(seed*17+3),g=ground?2.35:0,f=1.5,h=g+floors*f;
 s.walls(tone,0,0,-d/2,w,h,d,0x4a4658);
 for(let i=0;i<floors;i++)for(const x of w>2.4?[-w*.27,w*.27]:[0]){const on=r()>dark;window(s,x,g+f*(i+.52),.015,.62,.86,{lit:on,frame:trim,who:on&&r()<.35})}
 if(sides)for(const side of [-1,1])s.on(side*w/2,0,-d/2,side*PI/2,t=>{for(let i=0;i<floors;i++)window(t,r()<.5?-.6:.6,g+f*(i+.52),.015,.55,.8,{lit:r()>.6,frame:trim,sill:false})});
 s.block(trim,0,h+.08,.06,w+.16,.2,.3);if(ground)s.block(trim,0,g-.02,.05,w+.06,.1,.16);
 for(const [x,z,a,b] of [[-w/2+.06,-d/2,.12,d],[w/2-.06,-d/2,.12,d],[0,-d+.06,w,.12]])s.block(tone,x,h+.16,z,a,.32,b);
 if(top==='tank')tank(s,-w*.15,h,-d*.6);
 else if(top==='garden'){garden(s,0,h+.1,-d*.5,w*.7,d*.5,8,seed);s.block(wood,0,h+.12,-d*.5,w*.76,.2,d*.55)}
 else if(top==='chimney')for(const x of [-w*.3,w*.32]){s.block(0x7a4038,x,h+.5,-d*.7,.36,1,.36);s.block(0x3a2a34,x,h+1.03,-d*.7,.44,.1,.44)}
 else if(top==='hut'){s.block(tone,w*.2,h+.6,-d*.6,1,1.2,1);s.pane('#ffcf7a',w*.2,h+.5,-d*.6+.51,.4,.8)}
 return h;
}
// A dog-eared newspaper kiosk, a hot-chestnut barrow and a flower stall.
export function kiosk(s,{tone=0x2f8f86,top=0xff6f59}={}){
 stack(s,[tone,tone],oct(.95,.75,0,.3),oct(.95,.75,.95,.3));s.block(plank,0,.98,.68,1.9,.07,.4);
 for(const [x,z] of [[-.86,-.62],[.86,-.62],[.86,.62],[-.86,.62]])s.beam(tone,[x,.95,z],[x,2.1,z],.09);
 s.pane(warm,0,1.52,-.6,1.6,1.05);for(let i=0;i<5;i++)s.pane([0xf4ead6,0xffc94a,0x9ad7e8,0xff9aa8,0xf4ead6][i],-.66+i*.33,1.35+.2*(i%2),-.57,.24,.32);
 stack(s,top,oct(1.2,1,2.1,.4),oct(1.05,.85,2.3,.35),oct(.3,.2,2.8,.1));
}
export function barrow(s,{tone=0xd1495b,top=[0xfff4e6,0xff6f59],glow=true}={}){
 s.block(tone,0,.75,0,1.5,.5,.8);for(const d of [-1,1]){wheel(s,d*.78,.38,-.1,.38,d,{hub:linen,tone:ink,w:.08,spokes:4});s.beam(ink,[d*.68,1,-.3],[d*.68,2.1,-.3],.06);s.beam(wood,[d*.55,.8,.3],[d*.55,.95,1.1],.06)}
 if(glow)s.block('#ff8f3a',0,1.03,0,1.1,.08,.5);
 for(let i=0;i<6;i++){const a=-1+i/3,b=a+1/3;s.face(top[i%2],[a,2.05,.75],[b,2.05,.75],[b,2.35,-.35],[a,2.35,-.35])}
}
// A ring of teeth with a hub and six spokes, flat in x and y.
export function gear(s,r=1,{tone=0xd8a748,dark=0x8f6632,teeth=12,w=.24,hub=.24,flat=false}={}){
 const n=teeth*2,at=(i,q,z)=>[q*cos(i*TAU/n),q*sin(i*TAU/n),z];
 // One that lies about or hangs on a wall shows its face and its rim.
 if(flat){
  for(let i=0;i<n;i++){const o=i%2?r:r*.82;s.face(tone,at(i,r*.62,w/2),at(i+1,r*.62,w/2),at(i+1,o,w/2),at(i,o,w/2));if(i%2)s.face(dark,at(i,o,-w/2),at(i+1,o,-w/2),at(i+1,o,w/2),at(i,o,w/2))}
  for(let i=0;i<3;i++){const a=i*PI/3+.3,c=cos(a)*r*.66,e=sin(a)*r*.66,u=-sin(a)*r*.08,v=cos(a)*r*.08;s.face(tone,[c+u,e+v,w*.4],[c-u,e-v,w*.4],[-c-u,-e-v,w*.4],[-c+u,-e+v,w*.4])}
  disc(s,dark,0,0,w*.6,r*hub,6);return;
 }
 for(let i=0;i<n;i++){
  const o=i%2?r:r*.84,i2=(i+1);
  for(const z of [w/2,-w/2])s.face(tone,at(i,r*.64,z),at(i2,r*.64,z),at(i2,o,z),at(i,o,z));
  s.face(dark,at(i,o,-w/2),at(i2,o,-w/2),at(i2,o,w/2),at(i,o,w/2));
  s.face(dark,at(i,r*.64,-w/2),at(i2,r*.64,-w/2),at(i2,r*.64,w/2),at(i,r*.64,w/2));
  s.face(dark,at(i2,r*.84,-w/2),at(i2,r,-w/2),at(i2,r,w/2),at(i2,r*.84,w/2));
 }
 for(let i=0;i<3;i++)s.beam(tone,at(i*n/6+1,r*.7,0),at(i*n/6+1+n/2,r*.7,0),r*.13,w*.7);
 disc(s,tone,0,0,w*.7,r*hub,8);disc(s,dark,0,0,w*.72,r*hub*.5,6);
}
