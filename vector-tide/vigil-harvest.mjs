// Evening on the flooded terraces, and the alarm.
//
// The harvest is coming in. Reapers stand in the grain and planters in the water, stilt
// walkers empty the fog combs, cranes wade between the seedlings. Then somebody sees what
// comes over the crest, and the first iron basket burns. Each one lights the next, faster
// than the rider, all the way up to the woven shield, and everybody who can run runs there.
//
// Like the rest of the field (see vigil-field.mjs) it is a play with a clock: the distance
// says who is where. Places are (lap, metres from the centre line), left is negative.
import * as T from './three.mjs';
import {Section,TAU} from './city-geometry.mjs';
import {drill,size} from './war-drill.mjs';
import {rand} from './tracks.mjs';
import {stick} from './vigil-cast.mjs';
import {GRAIN,homes} from './vigil-terraces.mjs';
import {stones} from './vigil-weave.mjs';
import {walled} from './vigil-landing.mjs';

const {abs,ceil,cos,floor,hypot,max,min,sin,PI}=Math;
const mix=(a,b,w)=>a+(b-a)*w,clamp=x=>x<0?0:x>1?1:x,soft=x=>{x=clamp(x);return x*x*(3-2*x)};
const bamboo=0xb99a52,cane=0x7d6a35,pale=0xc4a95a,wood=0x6e5530,red=0xd8402f,iron=0x2c2733;

// --- when ---------------------------------------------------------------------------------

// Where they come over the crest: everybody looks up there.
export const crest=[.5805,-150];
// The second at which the alarm gets to lap q. It starts with the first basket, and it is
// quicker up the road than back.
const first=[.4925,-10.7];
export const alarm=q=>first[1]+abs(q-first[0])*(q>first[0]?120:60);
// The iron baskets: beside the road on the first dyke, and far out on the hills.
export const baskets=[[.4925,27.8],[.4976,-27.8],[.5035,27.8],[.5094,-27.8],[.5155,27.8],[.5215,-27.8]].map(([q,x])=>[q,x,alarm(q)]);
const hills=[[.4805,-150,-9.9],[.4960,150,-9.5],[.5090,152,-8.4],[.5205,-150,-7.6],[.5330,150,-6.4],[.5440,-152,-5.6]];

// --- what stands there ----------------------------------------------------------------------

// A fog comb: two poles, a bow like the back of a wave, a trough under it. The wires and the
// fog that is caught in them are light, see `breath`.
const bow=[[-6.4,11.2],[-4.7,13.3],[-1.7,15],[1.9,14.1],[4.8,10.5],[6.5,7]],trough=1.6;
const back=x=>{let i=1;while(i<bow.length-1&&x>bow[i][0])i++;const [a,b]=[bow[i-1],bow[i]];return mix(a[1],b[1],clamp((x-a[0])/(b[0]-a[0])))};
// Side, row and column of the dyke they stand on, and how far along it (see `along`).
export const combs=[[0,2,3,.6],[0,4,2,.3],[0,6,4,.6],[0,8,3,.2],[1,1,3,.2],[1,3,4,.2],[1,5,2,.7],[1,7,5,.4],[1,10,3,.4],[1,13,3,.5]];
function comb(){
 const s=new Section();
 for(const d of [-1,1]){
  stick(s,pale,[d*5.7,-2.6,0],[d*4.7,d<0?13.3:10.6,0],.66,.44);stick(s,cane,[d*5.4,-1.6,-4.6],[d*4.95,8.2,0],.36,.28);
  s.block(red,d*5.2,6.3,0,.86,.5,.86);
 }
 for(let i=1;i<bow.length;i++)stick(s,i%2?pale:bamboo,[...bow[i-1],0],[...bow[i],0],.54-.05*i,.49-.05*i);
 stick(s,cane,[-5.2,4.4,0],[5.2,4.4,0],.28);
 s.block(wood,0,1.1,0,10.9,.9,1.8);s.face(0x9fc3d0,[-5.1,trough,.62],[5.1,trough,.62],[5.1,trough,-.62],[-5.1,trough,-.62]);
 return s;
}
// Three legs, an iron basket on top, dry wood in it.
function brazier(){
 const s=new Section(),ring=(r,y)=>Array.from({length:5},(_,i)=>[r*sin(-i*TAU/5),y,r*cos(-i*TAU/5)]);
 for(let i=0;i<3;i++){const a=i*TAU/3+.5;stick(s,wood,[1.9*cos(a),-1.7,1.9*sin(a)],[.35*cos(a),9,.35*sin(a)],.42,.3)}
 s.hull(iron,ring(.55,8.7),ring(1.4,10.4),false);
 for(let i=0;i<4;i++){const a=i*TAU/4+.3;stick(s,0x6b4a34,[.2*cos(a),9,.2*sin(a)],[1.25*cos(a),11.3,1.25*sin(a)],.36,.2)}
 return s;
}
// A clump of reed on a dyke. It breaks the long level lines.
function clump(seed){
 const s=new Section(),next=rand(seed),tones=[[0x3f6b3c,0x7ba34f,0xb7c465],[0x49734a,0x8aa94e,0xc9c878]];
 for(let i=0;i<6;i++){
  const a=(i+next())*TAU/6,r=.9+1.7*next(),h=4.4+4.4*next(),w=.34+.2*next(),c=cos(a),d=sin(a),[low,mid,top]=tones[i%2];
  s.face([low,mid,top,mid],[.3*c,-1,.3*d],[.8*r*c-w*d,h*.6,.8*r*d+w*c],[1.9*r*c,h,1.9*r*d],[.8*r*c+w*d,h*.6,.8*r*d-w*c]);
 }
 return s;
}
const lampPost=()=>{const s=new Section();stick(s,wood,[0,-.8,0],[0,5.6,0],.28);stick(s,wood,[0,5.4,0],[1.3,5.7,0],.18);return s};
// Where they sit down beside the road.
export const pause=[.4724,-25.6];

// Puts all of it into the store. `house` and `bench` are drawn in vigil-field.mjs. Returns
// the lamps (dark until the alarm, and dark for good when the light has passed) and what
// floats in the air.
export function furnish(store,{ground,stage,house,bench}){
 const {low}=ground,next=rand(733),p=new T.Vector3(),m4=new T.Matrix4(),turn=new T.Quaternion(),up=new T.Vector3(0,1,0),one=new T.Vector3(1,1,1);
 const put=(section,q,x,yaw,scale=1,y=null)=>{ground.place(q,x,p);if(y!==null)p.y=y;store.stamp(q,section,m4.compose(p,turn.setFromAxisAngle(up,yaw),one.setScalar(scale)))};
 const lamps=[],air=[],taken=[],tall=comb(),fire=brazier(),post=lampPost();
 for(const [n,[s,i,k,w]] of combs.entries()){
  const [q,x]=low.along(s,i,k,w,.7),side=s?1:-1,scale=.98+.14*next();
  put(tall,q,x,stage.facing(q,x,180-side*8+16*next()),scale);taken.push([q,x,12]);
  air.push({kind:'wires',at:m4.clone(),seed:next()});
  // The fog comes down the valley, along the slope, and goes no further than the comb.
  const to=[0,8.4,-.4],from=[side*(26+12*next()),11+3*next(),-62-16*next()],bend=[side*3,8+2*next(),-30];
  air.push({kind:'fog',wide:3.6,strength:.62,seed:next(),path:[from,[mix(from[0],bend[0],.5)+side*5,10.5,-46],bend,[-side*1,8.7,-13],to].map(v=>new T.Vector3(...v).applyMatrix4(m4)),into:true,pace:n%2?1:1.25});
 }
 for(const [q,x] of baskets){put(fire,q,x,next()*TAU);taken.push([q,x,6])}
 for(const [q,x] of hills)put(fire,q,x,next()*TAU,1.5);
 for(const [n,[s,i,k]] of homes.entries()){
  const f=low.beside(s,i,k),q=f.at.reduce((a,c)=>a+c[0]/4,0),x=(s?1:-1)*f.at.reduce((a,c)=>a+c[1]/4,0),yaw=stage.facing(q,x,-90)+.5*(next()-.5);
  put(house,q,x,yaw,1.05,f.y-.5);taken.push([q,x,16]);
  for(const at of [[-6.9,3,3.9],[.6,3.2,3.9]])lamps.push({p:new T.Vector3(...at).applyMatrix4(m4),size:.85,out:-1e3,lit:alarm(q)+.8+next(),end:stage.dusk(q,x),on:true,day:true});
  const top=new T.Vector3(-5,10.4,-1).applyMatrix4(m4),drift=[[0,0,0],[.6,3,.2],[2.6,7,.8],[6.4,11,2],[12,14.5,3.6],[20,17,6]];
  air.push({kind:'fog',wide:2.6,strength:.3,seed:next(),path:drift.map(v=>top.clone().add(new T.Vector3(...v))),smoke:true,pace:.8});
 }
 // A slim dark smoke stands over every basket as soon as it burns. It leans up the valley,
 // away from the rider, so none of it drifts into the walls beside the road.
 for(const [list,h,k] of [[baskets,11.4,1],[hills,17,1.5]])for(const [q,x,on] of list){
  ground.place(q,x,p);p.y+=h;const foot=p.clone(),lean=[[0,0,0],[-.2,5,.8],[-.8,11,2.8],[-1.9,17,6.2],[-3.4,22,10.6],[-5.6,27,16.4]];
  air.push({kind:'fog',wide:1.9*k,strength:.6,seed:next(),path:lean.map(v=>foot.clone().add(new T.Vector3(...v).multiplyScalar(k))),smoke:true,pace:1.6,from:on,dark:1});
 }
 // Lamps on posts along the path. They are lit when the alarm runs past them.
 for(let i=0;i<12;i++){
  const q=.4470+.0068*i,side=i%2?-1:1,x=side*26.9,yaw=stage.facing(q,x,0)+(side>0?0:PI);
  if(taken.some(([a,b])=>abs(a-q)<.0012&&abs(b-x)<6))continue;
  put(post,q,x,yaw);lamps.push({p:new T.Vector3(1.3,4.9,0).applyMatrix4(m4),size:.8,out:-1e3,lit:alarm(q)+.35+.3*next(),end:stage.dusk(q,x),on:true,day:true});
 }
 put(bench,...pause,stage.heading(pause[0]));
 // Reed at the corners of the fields.
 for(let i=0,made=0;i<200&&made<30;i++){
  const s=i%2,row=1+floor(next()*18),k=3+floor(next()*5);
  if(!low.beside(s,row,k)||!low.beside(s,row-1,k))continue;
  const [q,x]=low.along(s,row,k,.03,.6);
  if(taken.some(([a,b,r])=>hypot((a-q)*low.long,b-x)<r+4))continue;
  taken.push([q,x,5]);made++;put(clump(i),q,x,next()*TAU,.9+.5*next());
 }
 // Where the evening is coldest the mist already lies on the water.
 for(const [q0,q1,x0,x1] of [[.4440,.4590,-128,-150],[.4560,.4700,124,140],[.4700,.4860,-132,-118],[.4790,.4930,152,128],[.4960,.5110,-150,-138],[.5010,.5160,118,140],[.5230,.5390,128,112],[.5290,.5460,-120,-136]]){
  const path=Array.from({length:7},(_,i)=>{const w=i/6,q=mix(q0,q1,w),x=mix(x0,x1,w)+5*sin(i*1.9+q0*900);ground.place(q,x,p);return new T.Vector3(p.x,p.y+3.4,p.z)});
  air.push({kind:'fog',wide:3.4,strength:.55,seed:next(),path,pace:.35});
 }
 return {lamps,air,taken};
}

// --- who is there ------------------------------------------------------------------------------

// Metres along a way of [lap, metres out], in steps of about `each`. Its corners are worn
// round: whoever gallops through a sharp one lies flat on their side.
function pace(stage,way,each){
 let out=[];
 for(const [i,b] of way.slice(1).entries()){const a=way[i],n=max(1,ceil(stage.stretch(...a,...b)/each));for(let j=0;j<n;j++)out.push([mix(a[0],b[0],j/n),mix(a[1],b[1],j/n)])}
 out.push(way.at(-1));
 for(let k=0;k<24;k++)out=out.map((b,i)=>i&&i<out.length-1?b.map((v,j)=>(out[i-1][j]+2*v+out[i+1][j])/4):b);
 let far=0;
 return out.map((b,i)=>[...b,far+=i?stage.stretch(...out[i-1],...b):0]);
}
export function harvest(stage){
 const d=drill(stage),next=rand(451),{ground}=stage,{low}=ground,p=new T.Vector3(),{clock}=stage,splash=stage.scene.splash=[];
 // How high over the road the water stands there, for whoever flies up from it.
 const water=(q,x)=>low.level(q,x)-.3-stage.flat(q,x).y;
 const spray=(S,q,x,power,n=5)=>{
  const at=stage.flat(q,x),{x:X,z:Z}=at,Y=low.level(q,x);
  splash.push([X,Y+.06,Z,S,0,0,0,1.5,3.4*power,1]);
  for(let i=0;i<n;i++){const a=next()*TAU,v=(1.6+3.4*next())*power;splash.push([X+cos(a)*.5,Y+.1,Z+sin(a)*.5,S+.05*next(),cos(a)*v,(4.4+4*next())*power,sin(a)*v,.75+.5*next(),(.24+.3*next())*power,0])}
 };
 // Somebody at work. When the alarm gets to them they straighten up and look, and most of
 // them run.
 const work=(role,i,q,x,clip,{face=0,by=size,run=null,rate,late=0}={})=>{
  const who=stage.person(role,i,q,x,face,by*(.93+.12*next())),on=alarm(q)+.7*next()+late;
  who.idle(-99,clip,rate?{rate}:undefined);who.lit=on+1.1+.8*next();
  who.idle(on,'gaze',{face:crest,mix:.6,over:.9});
  if(run)who.go(on+1.5+.8*next(),'storm',q+run[0],x+run[1],{ease:3,mix:.3});
  return who;
 };
 const looks=(q,x,phi)=>stage.facing(q,x,phi);

 // Right: a row of planters goes backwards through the water, one hands them the bundles.
 for(let j=0;j<6;j++)work(j%2?'haulers':'crews',j,.4483+j*.00066,30.6+j*1.65,'cut',{face:looks(.45,30,148+14*next()),run:[.004,3],rate:.7});
 work('bearers',2,.4524,35.5,'carry',{face:looks(.4524,35,200)});
 // Left: a line of reapers in the grain, and who takes the sheaves away.
 for(let j=0;j<6;j++)work('reapers',j,.4551+.0005*(j%2),-(30.4+j*3.9+(j>2?4.4:0)),'cut',{face:looks(.455,-30,165+24*next()),run:[.004,2]});
 for(let j=0;j<3;j++)work('bearers',j,.4583+.0009*j,-(33+4.6*j),j?'carry':'talk',{face:looks(.458,-33,150-60*j)});
 const mule=stage.add('wagon',1,0,.4600,-32,looks(.46,-32,-125),3.1);mule.idle(-99,'parked');
 // On the path to the right a small train comes home, a walker before each animal.
 for(let j=0;j<3;j++){
  const q=.4652-j*.0027,b=stage.add('wagon',[0,2,4][j],0,q,24.7,looks(q,24,180),3+.12*next()),w=stage.person(j?'poles':'lamps',j*3+1,q-.00125,24.4,looks(q,24,180));
  b.idle(-99);w.idle(-99,'stand');b.lit=alarm(q);w.lit=alarm(q);
  const there=b.go(-20,'plod',q-.0044,24.7,{rate:.9});w.go(-20,'walk',q-.0044-.00125,24.4,{end:there});
 }
 // Two and two at the combs beside the road, up in the fog with both hands.
 for(const [n,[s,i,k,w]] of [combs[1],combs[6]].entries()){
  const [q,x]=low.along(s,i,k,w,.7);
  for(const e of n?[-1]:[-1,1]){
   const l=stage.add('rasp',n*2+(e>0?1:0),0,q-.00085,x+e*2.9,looks(q,x,0),3.35+.2*next()),on=alarm(q)+next();
   l.idle(-99,'gather');l.lit=on+.6;l.go(on+1,'stride',q+.0085,x+e*2.9,{rate:.95,ease:1});
  }
 }
 const far=stage.add('rasp',3,0,.4790,56,looks(.479,56,140),3.4);far.idle(-99,'glide');far.lit=-9.6;far.go(-19,'stride',.4752,50,{rate:.9});
 // Left, in front of the water: a rest on the wall, and two small ones who wave.
 for(let j=0;j<3;j++){const [q,x]=stage.from(...pause,stage.heading(pause[0]),(j-1)*3.5+.4*next());work(['reapers','crews','haulers'][j],j+1,q,x,'sit',{face:looks(q,x,-90)+.3*(j-1)})}
 for(const [j,[q,x]] of [[.4708,-22.8],[.4742,-22.9]].entries()){const who=stage.person('crews',j*2+2,q,x,looks(q,x,-140),2.35);who.idle(-99,'cheer',{rate:.7});who.idle(alarm(q),'gaze',{face:crest,mix:.5})}
 // Out on the terraces, one here and one there, as far as one can see.
 for(let i=0,made=0;i<400&&made<36;i++){
  const q=.4445+.064*next(),x=(i%2?1:-1)*(44+100*next()**1.2),{field,rim}=low.find(q,x);
  if(!field||rim<3||field.k<2||x>-78&&x<0&&q>.4975||walled(stage,q,x))continue;
  made++;
  const who=work(field.kind===GRAIN?'reapers':['haulers','crews','bearers'][i%3],i,q,x,field.kind===GRAIN||field.open&&i%4?'cut':'rake',{face:next()*TAU,run:next()<.7&&!walled(stage,q+.006,x-Math.sign(x)*12)?[.006,-Math.sign(x)*12]:null,rate:.6+.2*next()});
  who.rank=who.seed;
 }

 // Cranes. Five come home while the rider is still between the runways: they glide over the
 // road ahead of them, down into the valley, and land in the first water. Five others get up
 // then, fly beside the rider for a while, let them catch up, go over their head and leave
 // between the towers. Three don't let anybody disturb them.
 const crane=(l,points,moves)=>stage.fly('clapper',l%3,2.8+.3*next(),points,moves);
 // Nobody wades in a dyke: the nearest open water with room for legs and tail.
 const pond=(q,x,room=2.3)=>{
  let best=[q,x],least=1e9;
  for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++){const a=q+i*.0002,b=x+j*.6,{field,rim}=low.find(a,b),d=hypot(i*.0002*low.long,j*.6);if(d<least&&field?.open&&rim>=room){best=[a,b];least=d}}
  return best;
 };
 for(let j=0;j<5;j++){
  const wing=((j+1)>>1)*(j%2?1:-1),far=abs(wing),[q,x]=pond(.4452+.0004*(j%3)+.0002*next(),33+2.1*wing),h=water(q,x),late=.14*j,by=(S,q,x,h)=>[S+.05*far,q-.0006*far,x+3*wing,h+.8*far];
  // A wide curve, and each lands on its own side: in a tight one they stand on edge, and
  // from behind that is five thin lines. They clear the last lights of the runway.
  crane(j+2,[by(-23.6,.4040,50,27),by(-22.3,.4111,31,21.8),by(-21,.4195,18,19.2),by(-19.8,.4279,11.5,18.2),by(-18.8,.4346,14,17.6),by(-18,.4396,22,15.6),[-17.3+late,q-.0018,x-4.6,h+6.8],[-16.8+late,q-.0005,x-1.3,h+1.8],[-16.4+late,q,x,h],[-4,q+.0006,x+1.2,h]],[[-99,'glide'],[-22.6+.2*j,'flap'],[-20.9+.25*j,'glide'],[-18-.1*j,'flap'],[-16.45+late,'wade']]);
  for(let i=0;i<2;i++)spray(-16.6+late+.18*i,q-.0003+.0003*i,x-.4+.4*i,.6,4);
 }
 for(let j=0;j<5;j++){
  const [q,x]=pond(.4478+.0012*(j%3)+.0004*next(),-(31+2.2*j)),on=-17.9+.12*j+.1*next(),h=water(q,x),wing=((j+1)>>1)*(j%2?1:-1),by=(S,gap,x,h)=>[S+.1*j,clock.when(S)+gap+.0009*abs(wing),x+2.6*wing,h+.8*abs(wing)];
  crane(j,[[-30,q-.0002,x+.8,h],[on,q,x,h],[on+.7,q+.0006,x+.9,h+2.4],[on+1.6,q+.0032,x+3,6.6],by(-15.2,.0076,-26,9.6),by(-14.2,.0050,-19.5,14.2),by(-13.2,.0044,-10.5,18.4),by(-12.2,.0070,-1,19.6),by(-11,.0114,11,20.4),by(-9.6,.0146,28,25),by(-8,.0134,62,33),by(-6,.0075,128,50),by(-3.6,-.0025,198,74)],[[-99,'wade'],[on,'flap'],[-14.6+.15*j,'glide'],[-13+.12*j,'flap'],[-9.4+.3*j,'glide']]);
  for(let i=0;i<3;i++)spray(on+.12+.2*i,q+.0002*i,x,.55,3);
 }
 for(const [j,[q,x]] of [[.4659,31.5],[.4673,36],[.4689,32.5]].entries()){const h=water(q,x);crane(j,[[-30,q,x,h],[-4,q+.0009-.0018*(j%2),x+1.4,h]],[[-99,'wade']])}
 // The others are there when the first basket burns: they rise like a sheet and go over
 // the road and over the towers.
 for(let j=0;j<8;j++){
  const [q,x]=pond(.4926+.0021*j+.0005*next(),-(29.6+3.1*((j*3)%4)+next())),on=alarm(q)-.3+.3*next(),h=water(q,x),o=(j%3-1)*4.5,up=[0,2.6,-.6,3.4][j%4];
  crane(j+1,[[-30,q-.0003,x+1,h],[on,q,x,h],[on+.8,q+.0008,x+1.4,h+3],[on+2,q+.0028,x+6,10+up],[on+3.5,q+.0054,-10+o,15.6+up],[on+5,q+.0080,8+o,18+up],[on+6.8,q+.0110,33+o,23+up],[on+9.6,q+.0160,82,34],[on+13,q+.024,150,50]],[[-99,'wade'],[on,'flap'],[on+4.6+.5*(j%3),'glide'],[on+6.8,'flap']]);
  for(let i=0;i<3;i++)spray(on+.1+.2*i,q+.0002*i,x,.6,3);
 }
 // The lookout, on paper, over all of it. It is their lamp that burns first.
 const kite=stage.fly('kite',0,3.4,[[-26,.4700,12,62],[-21,.4800,24,64],[-16.5,.4880,-4,57],[-13,.4908,-12,51],[-10.8,.4965,-16,34],[-8.6,.5075,2,29],[-6.4,.5180,14,36],[-3.6,.5330,12,50],[2,.5560,34,62]],[[-99,'soar'],[-11.2,'swoop'],[-7.6,'heel'],[-5,'soar']]);
 kite.lit=-11.2;

 // The alarm. Whoever watches the basket holds a light into it.
 for(const [n,[q,x,on]] of baskets.entries()){
  const side=Math.sign(x),who=stage.person('lamps',n,q-.0007,x-side*3.4,[q,x]);
  who.idle(-99,'stand');who.act(on-.95,'raise',{face:[q,x],mix:.4,rate:1.1});
  stage.event('fire',on,q,x,{h:9.7,size:2.5,until:7,clean:true});
  stage.event('spark',on+.05,q,x,{h:11,size:2.6,n:20});
 }
 for(const [q,x,on] of hills)stage.event('fire',on,q,x,{h:14.8,size:3.6,until:7,clean:true,dark:true});
 // They run up the road on both sides, lamps first.
 d.column({path:[[.4958,23.4],[.5085,23.2],[.5228,24]],files:2,ranks:7,clip:'storm',at:-10,seed:471,role:r=>r%3?'poles':'wardens',gap:[2.9,4.7]});
 d.column({path:[[.5045,-23.4],[.5165,-23.2],[.5265,-24]],files:2,ranks:6,clip:'storm',at:-8.8,seed:473,role:r=>r%2?'poles':'wardens',gap:[2.9,4.7]});
 // And riders come straight down over the terraces, from dyke to dyke, through the water. All
 // evening the five have been waiting up there, two and two, where one sees the crest.
 for(let j=0;j<5;j++){
  const lane=(j%2?1:-1)*2.3,row=j>>1,on=-10.55+.25*j,way=pace(stage,[[.5072-.0011*row,86+lane],[.5108,68+lane],[.5136,46+lane],[.5185,31.5+lane*.8],[.5270,30+lane*.6],[.5400,31+lane*.8]],3.4),raw=way.map(([q,x])=>{ground.place(q,x,p);return p.y-stage.flat(q,x).y}),n=raw.length;
  // Over a dyke they leap: never lower than what they come from or go to.
  const over=raw.map((h,i)=>max(h,raw[max(0,i-1)],raw[min(n-1,i+1)])),line=over.map((h,i)=>(over[max(0,i-1)]+2*h+over[min(n-1,i+1)])/4);
  // It takes them ten metres to get up to speed.
  const speed=16.5,gather=10,when=far=>on+(far<gather?2*Math.sqrt(far*gather):far+gather)/speed;
  // They stand with their heads towards the way down. The last step before they go is a
  // long one: with a short one the curve swings back first, and they whip round on the spot.
  const [q0,x0]=way[0],[q1,x1]=way[1],wait=[[-40,q0-.32*(q1-q0),x0-.32*(x1-x0),raw[0]],[on-.4,q0-.2*(q1-q0),x0-.2*(x1-x0),raw[0]]];
  stage.fly('wagon',6+j%3,3.1+.2*next(),[...wait,...way.map(([q,x,far],i)=>[when(far),q,x,i?line[i]:raw[0]])],[[-99,'parked'],[on-.1,'gallop',.82]]);
  for(let i=1;i<n;i++)if(line[i]-raw[i]<.55&&low.find(way[i][0],way[i][1]).field?.open)spray(when(way[i][2])-.03,way[i][0],way[i][1],1.05,6);
 }
 stage.scene.stones=stones(stage,ground.course);
 for(const o of stage.scene.stones)if(low.find(...o.landing).field?.open)spray(o.down,...o.landing,2.6*o.size,14);
 shelter(stage,next);
}

// Between the forks that carry the woven shield they hand out trays and hold on to them.
const bays=[.530,.536,.542,.548,.554];
function shelter(stage,next){
 const roles=['wardens','poles','lamps','wardens','crews'],p=new T.Vector3();
 // Sparks and dust where a stone hits, and a splash where it ends. That is behind the
 // rider or below the edge of the road: nobody would see clods fly there.
 for(const {q,on,down,size:big,hit,landing} of stage.scene.stones){
  const [a,x]=stage.back(hit.x,hit.z,q);stage.ground.place(a,x,p);const h=hit.y-p.y;
  stage.event('spark',on+.02,a,x,{h:h-4.2*big,size:1.7*big,n:34});
  stage.event('puff',on+.08,a,x,{h:h-4.6*big,size:1.3*big,n:6,dense:.36});
  stage.event('thud',down,...landing,{n:6,size:1.5*big,clods:0});
 }
 for(const [n,q0] of bays.entries())for(const side of [-1,1])for(let j=0;j<3;j++){
  if((n+j+(side>0?1:0))%4===3)continue;
  const q=q0+(j-1)*.0011+.0004*(next()-.5),x=side*(21+1.7*(j%2)+.8*next()),role=roles[(n+j*2+(side>0?1:0))%5],who=stage.person(role,n*3+j,q,x,crest,size*(.94+.1*next())),rest=role==='wardens'?'lock':role==='poles'?'ready':'stand';
  who.idle(-99,rest);
  // What hits the shield above them makes them duck, and then they look up.
  const near=stage.scene.stones.filter(o=>abs(o.q-q)<.0135);
  for(const [i,{on}] of near.entries()){
   who.idle(on-.06+.1*next(),'brace',{mix:.13});
   if(!(near[i+1]?.on<on+1.7))who.idle(on+.95+.4*next(),next()<.5?'gaze':rest,{mix:.5});
  }
 }
}

// --- what floats in the air ----------------------------------------------------------------------

const noise=`
float dice(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float grain(vec2 p){vec2 j=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(dice(j),dice(j+vec2(1.,0.)),f.x),mix(dice(j+vec2(0.,1.)),dice(j+vec2(1.)),f.x),f.y);}`;
const veil=mesh=>{mesh.userData.opticalOnly=true;mesh.raycast=()=>{};mesh.frustumCulled=false;return mesh};
// The wires of the combs with the water running down them, the fog that is drawn into them,
// mist on the fields and smoke over the houses. One draw. A band of fog always turns its
// broad side to the lens.
export function breath(parent,list){
 const position=[],way=[],form=[],more=[],index=[],v=new T.Vector3(),q=new T.Vector3();
 for(const one of list){
  if(one.kind==='wires'){
   for(let i=0,n=12;i<=n;i++){
    const x=mix(-4.85,4.8,i/n),y=back(x)-.1;
    for(const h of [trough,y]){v.set(x,h,0).applyMatrix4(one.at);position.push(v.x,v.y,v.z);way.push(0,0,0);form.push(x+6,h,1,0);more.push(0,one.seed,-1e3,0)}
    if(i<n){const a=position.length/3-2;index.push(a,a+2,a+1,a+1,a+2,a+3)}
   }
   continue;
  }
  const curve=new T.CatmullRomCurve3(one.path),n=one.path.length*3,long=curve.getLength();
  for(let i=0;i<=n;i++){
   const w=i/n;curve.getPointAt(w,v);curve.getTangentAt(w,q);
   const strength=one.strength*soft(w/(one.smoke?.08:.3))*(1-soft((w-(one.into?.94:.55))/(one.into?.06:.45))),wide=one.wide*(one.smoke?.35+1.5*w:one.into?1.25-.45*w:.7+.6*sin(PI*w));
   for(const s of [-1,1]){position.push(v.x,v.y,v.z);way.push(q.x,q.y,q.z);form.push(w*long,s,strength,one.pace);more.push(wide,one.seed,one.from??-1e3,one.dark??0)}
   if(i<n){const a=position.length/3-2;index.push(a,a+2,a+1,a+1,a+2,a+3)}
  }
 }
 const geometry=new T.BufferGeometry(),color=c=>({value:new T.Color(c)});
 for(const [key,data,n] of [['position',position,3],['way',way,3],['form',form,4],['more',more,4]])geometry.setAttribute(key,new T.Float32BufferAttribute(data,n));
 geometry.setIndex(index);
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,fog:true,
  uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),t:{value:0},S:{value:0},topColor:color(0x244368),midColor:color(0xfcb480)},
  vertexShader:`attribute vec3 way;attribute vec4 form,more;uniform float t,S;varying vec4 vForm;varying float vSeed,vNear,vDark;
#include <common>
#include <fog_pars_vertex>
void main(){
 vForm=form;vSeed=more.y;vDark=more.w;vec3 spot=position;float clear=1.;
 if(form.w>0.){
  // Smoke climbs from the second its fire is lit.
  clear=smoothstep(0.,5.,(S-more.z)*8.-form.x);
  spot.y+=.45*sin(form.x*.11+t*.4+more.y*9.);
  vec3 to=normalize(cameraPosition-spot),up=cross(way,to);float broad=length(up);
  spot+=up/max(broad,.001)*form.y*more.x;clear*=smoothstep(.06,.34,broad);
 }
 vec4 mvPosition=viewMatrix*vec4(spot,1.);vNear=clear*smoothstep(5.,24.,-mvPosition.z);
 gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
}`,
  fragmentShader:`uniform float t;uniform vec3 topColor,midColor;varying vec4 vForm;varying float vSeed,vNear,vDark;
#include <common>
#include <fog_pars_fragment>`+noise+`
void main(){
 float wire=vForm.x/.52,thin=fwidth(wire);vec3 c;float a;
 if(vForm.w<=0.){
  // A hundred wires far away are a grey veil. Near by each has its own drops.
  float id=floor(wire),off=abs(fract(wire)-.5),line=mix(1.-smoothstep(.05,.09+thin,off),.17,smoothstep(.35,.9,thin));
  float run=fract(vForm.y*.21+t*(.28+.22*dice(vec2(id,3.)))+dice(vec2(id,7.+vSeed*9.))),bead=1.-smoothstep(0.,.09,run);
  c=mix(topColor*2.6+vec3(.16,.2,.22),midColor*1.25,.35+.4*bead)+bead*.35;a=line*(.5+.5*bead);
 }else{
  // Fog lies in long bands, smoke comes in puffs.
  float x=vForm.x*(.075+.16*vDark)-t*.16*vForm.w*(1.+vDark),y=vForm.y,n=grain(vec2(x,y*(.9+.7*vDark)+vSeed*31.))*.62+grain(vec2(x*2.7-t*.05,y*2.1+vSeed*17.))*.38;
  float body=(1.-y*y)*(.45-.3*vDark+(1.1+.5*vDark)*n);
  a=vForm.z*smoothstep(.2,.95,body);
  c=mix(topColor*1.5+vec3(.1,.13,.17),midColor*1.02,.42+.22*y+.3*(n-.5));
  // Over a fire it is dark, and red at the foot.
  c=mix(c,mix(vec3(.9,.3,.08),vec3(.06,.05,.08)+.06*midColor,smoothstep(0.,8.,vForm.x)),vDark);
 }
 gl_FragColor=vec4(c,a*vNear);
 #include <colorspace_fragment>
 #include <fog_fragment>
}`});
 material.userData.sky=['topColor','midColor'];
 const mesh=veil(new T.Mesh(geometry,material));mesh.name='Fog and wires on the terraces';mesh.renderOrder=88;parent.add(mesh);
 return {mesh,set(t,S){material.uniforms.t.value=t;material.uniforms.S.value=S}};
}

// Water that hooves and feet kick up: drops that fly and fall, and a ring that runs over the
// field. Each knows its own second, so a seek finds every drop where it belongs.
const quad=new T.PlaneGeometry(2,2);
export function splashes(parent,list){
 const geometry=new T.InstancedBufferGeometry(),buffer=new T.InstancedInterleavedBuffer(new Float32Array(list.flat()),10);
 geometry.index=quad.index;geometry.setAttribute('position',quad.attributes.position);
 for(const [key,n,o] of [['born',4,0],['flow',4,4],['form',2,8]])geometry.setAttribute(key,new T.InterleavedBufferAttribute(buffer,n,o));
 geometry.instanceCount=list.length;
 const uniforms={S:{value:0},midColor:{value:new T.Color(0xfcb480)},topColor:{value:new T.Color(0x244368)}};
 const material=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  vertexShader:`attribute vec4 born,flow;attribute vec2 form;uniform float S;varying vec2 at;varying float k,ring;
void main(){
 float s=S-born.w,a=s/flow.w;at=position.xy;ring=form.y;
 if(a<=0.||a>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec3 p=born.xyz+flow.xyz*s-vec3(0.,8.5*s*s,0.);vec4 mv;
 if(ring>.5){mv=viewMatrix*vec4(p+vec3(position.x,0.,position.y)*form.x*(.25+.75*sqrt(a)),1.);k=(1.-a)*(1.-a);}
 else{mv=viewMatrix*vec4(p,1.);mv.xy+=position.xy*max(form.x*(1.-.4*a),-mv.z*.0012);k=min(1.,(1.-a)*3.);}
 gl_Position=projectionMatrix*mv;
}`,
  fragmentShader:`uniform vec3 midColor,topColor;varying vec2 at;varying float k,ring;
void main(){
 float r=length(at),a=ring>.5?smoothstep(.62,.84,r)*(1.-smoothstep(.88,1.,r))*.8:1.-smoothstep(.55,1.,r);
 vec3 c=mix(topColor*2.+vec3(.35,.45,.5),midColor*1.5+.12,ring>.5?.4:.35+.4*at.y);
 gl_FragColor=vec4(c,a*k);
 #include <colorspace_fragment>
}`});
 material.userData.sky=['topColor','midColor'];
 const mesh=veil(new T.Mesh(geometry,material));mesh.name='Splashes on the terraces';mesh.renderOrder=91;mesh.visible=false;parent.add(mesh);
 return {mesh,set(S){uniforms.S.value=S}};
}
