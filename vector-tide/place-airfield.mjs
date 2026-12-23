// The airfield, story distance .262 to .4445.
//
// It was an ordinary bad day here: everything was late. Then two people who used to be
// friends came to settle something on the apron. Now the baggage tugs stand where their
// drivers jumped off, the fire engine goes the wrong way, and the only thing that leaves on
// time is a parcel of a hundred and fifty metres. What the two do to each other is told in
// place-clash.mjs, and everybody here lives by that clock.
import * as T from './three.mjs';
import {TAU} from './city-geometry.mjs';
import {doomMarks} from './route-doom.mjs';
import {flareValue} from './tune.mjs';
import {clamp,dress,ground,heading,lapTime,place,ramp,wear} from './place-kit.mjs';
import {site} from './place-road.mjs';
import {airs,grain} from './place-air.mjs';
import {beat,clashFrame,deck,held,hook,loose,nick,parcel,shoved,slid,soles,winch} from './place-clash.mjs';
import {birds,flock} from './place-beasts.mjs';
import {ink,linen,loaf,pumper,rubber,steel} from './place-props.mjs';
import {onWatch} from './place-keepers.mjs';

const {sin,cos,exp,PI,min,max}=Math,U=2.6,slate=0x46536f,brass=0xc08754,cases=[0xd1495b,0x2fb5c4,0xffc94a,0x9c5b38,0x8a6fe0,0x5cc07a];
const one=new T.Vector3(1,1,1),up=new T.Vector3(0,1,0),along=new T.Vector3(0,0,1);

// --- what stands about, in the measures of a person ----------------------------------------------
const roll=(s,x,y,z,r,side,hub=linen)=>{const at=(i,q,d=0)=>[x+d,y+q*sin(i*TAU/6),z+q*cos(i*TAU/6)];s.face(rubber,...[0,1,2,3,4,5].map(i=>at(i,r)));s.face(hub,...[0,1.5,3,4.5].map(i=>at(i,r*.46,side*.02)))};
const suitcase=(s,x,y,z,yaw,tone,w=.62,h=.42)=>s.on(x,y,z,yaw,t=>t.block(tone,0,h/2,0,w,h,.3));
// The tug that pulls the baggage, and what it pulls.
function mule(s){
 s.block(rubber,0,.32,0,1.36,.24,2.5);s.block(0xff9b2e,0,.66,.1,1.4,.46,2.4);s.block(0xfff1d8,0,1.02,.95,1.2,.3,.6);s.block(ink,0,1.06,-.45,.9,.36,.4);
 for(const d of [-1,1]){for(const z of [-.8,.85])roll(s,d*.73,.34,z,.34,d);s.pane('#fff2c4',d*.42,.76,1.31,.22,.16)}
 s.stick(steel,[-.5,.9,-1.1],[-.5,1.9,-1.1],.08);s.block('#ffb03c',-.5,1.98,-1.1,.24,.22,.24);
}
function wagon(s){
 s.block(0x5d6a8c,0,.42,0,1.5,.14,2.6);
 for(const d of [-1,1]){for(const z of [-.85,.85])roll(s,d*.77,.24,z,.24,d,steel);s.stick(steel,[d*.68,.5,-1.25],[d*.68,1.6,-1.25],.07)}
 s.stick(steel,[-.68,1.6,-1.25],[.68,1.6,-1.25],.07);
 for(const [i,[x,y,z,yaw]] of [[-.34,.49,-.7,1.6],[.36,.49,-.5,1.4],[-.1,.91,-.6,.2],[.1,.49,.55,1.7]].entries())suitcase(s,x,y,z,yaw,cases[i],.8,.42);
}
// A ring from one place on the hull to the next.
const tube=(s,list,tones,n)=>{
 const at=([x,r],i)=>{const a=(i+.5)*TAU/n;return [x,r*sin(a),r*cos(a)]};
 for(let j=1;j<list.length;j++)for(let i=0;i<n;i++)s.face(tones[j-1][(i+1)%n%tones[j-1].length],at(list[j-1],i-1),at(list[j],i-1),at(list[j],i),at(list[j-1],i));
};

// --- the wet concrete -----------------------------------------------------------------------------
// One skin over the apron and the road between the two. It holds the puddles with the two of
// them and their ray upside down in it, the rings that every blow drives through the water,
// and the marks that heels and tyres leave. It has no body: nothing can hit it.
function concrete(field,A,home,tracks){
 const xyz=[],spot=[],index=[],V=new T.Vector3(),{course}=field,from=.3665,n=26,step=.0027;
 const put=(x,y,z,a,b,kind,rim)=>{V.set(x,y,z).applyMatrix4(A);xyz.push(V.x,V.y,V.z);spot.push(a,b,kind,rim)};
 for(let i=0;i<=n;i++){
  const q=from+i*step,rim=min(1,i/2,(n-i)/9);
  for(const x of [-150,-19.3,-14.7,0,14.7,19.3,150]){
   ground(course,q,Math.abs(x)>100?Math.sign(x)*19.3:x,.05,V).applyMatrix4(home);
   const apron=Math.abs(x)>15,side=Math.abs(x)>100?x:V.x,z=V.z,y=apron?deck(z)+.055:V.y;
   put(side,y,z,side,z,apron?1:0,Math.abs(x)>100?0:rim);
  }
  if(i)for(const k of [0,2,3,5]){const a=(i-1)*7+k,b=i*7+k;index.push(a,b,a+1,a+1,b,b+1)}
 }
 for(const [k,{wide,list}] of tracks.entries())for(const line of list){
  const first=xyz.length/3;
  for(const [i,[x,z]] of line.entries()){
   const a=line[max(0,i-1)],b=line[min(line.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;
   for(const d of [-1,1])put(x+d*dz/l*wide/2,deck(z)+.075,z-d*dx/l*wide/2,i/(line.length-1),d,2+k,1);
   if(i){const j=first+i*2;index.push(j-2,j,j-1,j-1,j,j+1)}
  }
 }
 const uniforms={home:{value:home},rings:{value:Array.from({length:5},()=>new T.Vector4())},done:{value:[0,0,0]},clash:{value:0},shot:{value:new T.Vector4(-14.2,31.3,18,21)},
  red:{value:new T.Vector3()},blue:{value:new T.Vector3()},t:{value:0},burn:flareValue,haze:{value:new T.Color(0x8a6a78)},high:{value:new T.Color(0x3b3350)}};
 const paint=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,premultipliedAlpha:true,side:T.DoubleSide,forceSinglePass:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
  vertexShader:`
attribute vec4 spot;uniform mat4 home;varying vec4 at;varying vec3 here,eye;
void main(){at=spot;here=(home*vec4(position,1.)).xyz;eye=(home*vec4(cameraPosition,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  fragmentShader:`
uniform vec4 rings[5],shot;uniform vec3 red,blue,haze,high;uniform float done[3],clash,t,burn;varying vec4 at;varying vec3 here,eye;${grain}
// Somebody forty-five metres tall who stands on his head in the water: two legs, a chest, a
// head. The higher it is, the softer.
vec4 stands(vec3 who,vec3 back,vec3 low,vec3 mid,vec3 top){
 float flat_=max(.02,length(back.xz));vec2 d=who.xy-here.xz,w=back.xz/flat_;
 float s=dot(d,w),off=abs(d.x*w.y-d.y*w.x),h=s*back.y/flat_-who.z,soft=.5+max(0.,h)*.075;
 float wide=mix(mix(10.,6.5,clamp(h/17.,0.,1.)),mix(9.5,3.6,smoothstep(33.,38.,h)),smoothstep(15.,21.,h));
 float on=step(0.,s)*step(0.,h)*(1.-smoothstep(41.,49.,h))*(1.-smoothstep(wide-soft,wide+soft,off))*mix(smoothstep(.6,2.8,off),1.,smoothstep(9.,16.,h));
 return vec4(mix(mix(low,mid,smoothstep(14.,20.,h)),top,smoothstep(33.,38.,h)),on*exp(-max(0.,h)*.014));
}
void main(){
 float kind=at.z,rough=noise(at.xy*1.35),broad=noise(at.xy*.23+7.);
 if(kind>1.5){
  // Rubber and steel on concrete, as far as they have got.
  int k=int(kind-1.5);float to=k==0?done[0]:k==1?done[1]:done[2];
  if(at.x>to||to<.01)discard;
  float edge=1.-smoothstep(.55,1.,abs(at.y)+(noise(here.xz*2.3)-.5)*.5),hot=k==0?0.:exp((at.x-to)*7.)*(1.-smoothstep(.96,1.,to)*.8);
  gl_FragColor=vec4(vec3(1.,.34,.07)*hot*edge*burn*.9,edge*(.34+.4*noise(here.xz*vec2(3.1,.9))));
  #include <colorspace_fragment>
  return;
 }
 float crest=0.,wake=0.,swell=0.;vec2 push=vec2(0.);
 for(int i=0;i<5;i++){
  vec2 d=here.xz-rings[i].xy;float r=length(d),k=r-rings[i].z,w=1.5+rings[i].z*.035,s=rings[i].w;
  crest+=s*exp(-k*k/(w*w));wake+=s*step(k,0.)*exp(k*.05);
  float c=s*cos(k*1.05)*exp(min(0.,k)*.06)*(1.-smoothstep(0.,w,k));swell+=c;push+=d/max(r,.1)*c;
 }
 vec3 go=here-eye;float far=length(go);go/=far;
 // Water lies where the concrete has sunk, and in the ruts of the road.
 float lie=noise(at.xy*.047+vec2(3.7,9.1))*.68+noise(at.xy*.14+5.)*.32;
 float pool=smoothstep(kind>.5?.5:.55,kind>.5?.53:.585,lie)*at.w;
 vec2 tremble=push*.16+(vec2(noise(here.xz*.9+t*.7),noise(here.xz*.9-t*.6+31.))-.5)*.018;
 vec3 back=reflect(go,normalize(vec3(tremble.x,1.,tremble.y)));back.y=abs(back.y)+.004;
 float mirror=.05+.95*pow(1.-clamp(-go.y,0.,1.),3.6);
 vec3 seen=mix(haze*1.25,high,smoothstep(0.,.42,back.y));
 vec4 a=stands(red,back,vec3(.34,.025,.03),vec3(.42,.03,.035),vec3(.5,.13,.05)),b=stands(blue,back,vec3(.03,.075,.24),vec3(.05,.16,.5),vec3(.045,.14,.46));
 seen=mix(seen,a.rgb,a.a*.8);seen=mix(seen,b.rgb,b.a*.8);
 // The shield, the light in the chest and the ray, all in the plane that the two stand in.
 float k=(8.-here.z)/(abs(back.z)<.001?.001:back.z),front=step(0.,k);vec2 there=vec2(here.x+back.x*k,here.y+back.y*k);
 float rim=length((there-shot.zw)*vec2(1.3,1.));
 vec3 paint=mix(vec3(.2,.26,.5),mix(vec3(.5,.035,.045),mix(vec3(.62,.62,.68),vec3(.5,.035,.045),smoothstep(7.2,8.,rim)),smoothstep(5.2,6.,rim)),smoothstep(3.2,4.,rim));
 seen=mix(seen,paint,front*(1.-smoothstep(9.4,10.8,rim))*.62);
 vec2 heart=there-vec2(red.x+3.,red.z+28.5);seen+=front*burn*vec3(.5,.9,1.)*exp(-dot(heart,heart)*.11)*.8;
 float u=clamp((there.x-shot.x)/(shot.z-shot.x),0.,1.),miss=length(there-mix(shot.xy,shot.zw,u));
 seen+=front*clash*burn*vec3(.5,.86,1.)*(exp(-miss*miss*.3)*1.9+exp(-miss*.2)*.4);
 // Every ring lifts the water a little, so it shows some sky and then some night.
 seen=seen*max(.3,1.+.75*swell)+haze*max(0.,swell)*.5;
 vec4 wet=vec4(seen*mirror,.22+.72*mirror)*pool;
 float film=max(0.,swell)*(.35+.9*rough)*.26*(1.-pool)*at.w;wet+=vec4(haze*1.3*film,film);
 // A light like that shines on dry stone too.
 wet.rgb+=front*clash*burn*vec3(.36,.78,1.)*(exp(-miss*miss*.05)*.2+exp(-miss*.16)*.04)*(.25+.75*pool)*(.3+1.2*rough)*at.w;
 // Spray and dust that the blow drives before it. Right under the lens it would only be fog.
 float spray=clamp(crest*(.4+1.3*rough)*(.7+.9*broad),0.,1.)*.88,veil=clamp(wake*(.2+.9*broad),0.,1.)*.1;
 float cover=(spray+veil*(1.-spray))*at.w*(.16+.84*smoothstep(26.,88.,far));
 vec3 tone=mix(vec3(.66,.6,.68),haze,.2)*.86+vec3(.2,.5,.7)*clash*.24;
 wet=wet*(1.-cover)+vec4(tone*cover,cover);
 float fade=1.-smoothstep(210.,330.,far);
 if(wet.a<.004)discard;
 gl_FragColor=wet*fade;
 #include <colorspace_fragment>
}`});
 const mesh=new T.Mesh(new T.BufferGeometry().setIndex(index),paint);
 mesh.geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));mesh.geometry.setAttribute('spot',new T.Float32BufferAttribute(spot,4));
 mesh.name='Wet concrete';mesh.userData.dynamic=mesh.userData.opticalOnly=true;mesh.renderOrder=20;mesh.raycast=()=>{};field.root.add(mesh);
 return {mesh,uniforms};
}

export function theAirfield(context){
 // Right after the cut from the rising town nothing of this is in the picture yet. What flies
 // or drives comes with the cut at .32, so that nobody sees it switched on.
 const field=place(context,'The airfield',{from:.222,to:.4445,seed:31,wind:[1.4,.3,.4]}),{pen,air,course,root}=field,cut=.32;
 const A=site(course,doomMarks.airport),home=A.clone().invert(),north=heading(course,doomMarks.airport),V=(x,y,z,m=A)=>new T.Vector3(x,y,z).applyMatrix4(m);
 // From story distance and metres beside the road to a place on the apron, and back.
 const spare=new T.Vector3(),spot=(q,x,h=0,out=[])=>{ground(course,q,x,0,spare).applyMatrix4(home);out[0]=spare.x;out[1]=deck(spare.z)+h;out[2]=spare.z;return out},bend=q=>heading(course,q)-north;
 const at=(q,x,yaw,draw,size=U,h=0)=>pen.inside(A,s=>s.on(...spot(q,x,h),bend(q)+yaw,draw,size));
 const burst=airs(root,course,{seed:37,name:'The clash',warp:held});

 // --- .262 to .325: the gallery of the transfer hall -------------------------------------------------
 // It hangs over the road, and everybody who has nothing to catch stands there and films.
 const f=course.point(.325),hall=new T.Matrix4().compose(f.p,f.q,one),floor=14.7;
 pen.inside(hall,s=>{
  s.cube(slate,0,floor-.28,14,43,.56,4.3);s.cube(brass,0,floor-.1,16.25,43.4,.7,.3);
  // The light sits under the ceiling, so the glass is brighter at the top.
  for(let i=0;i<6;i++){const x=-18+i*7.2;s.pane(0x2a3350,x,floor+4.1,12.44,6.5,6.9);for(const d of [-1,1])s.pane(['#d9793c','#d9793c','#ffd792','#ffd792'],x+d*1.55,floor+4.1,12.47,2.8,6.3)}
  for(let i=0;i<=8;i++)s.stick(steel,[-21+i*5.25,floor,16.1],[-21+i*5.25,floor+2.9,16.1],.24);
  s.beam(brass,[-21.4,floor+3,16.1],[21.4,floor+3,16.1],.3);s.stick(steel,[-21,floor+1.5,16.1],[21,floor+1.5,16.1],.16);
  s.sign({w:27,h:5.6,at:[0,27,12.6],px:18,plate:'#101a2e',rim:'#ffcf7a',lines:[{text:'EVERYWHERE · DELAYED',color:'#ffd98a',font:'mono',size:.3},{text:'ANYWHERE BUT HERE · BOARDING',color:'#8ff0d8',font:'mono',size:.3}]});
 });
 const onGallery=[[-17.6,15,'film',.35],[-14.4,14.2,'talk',1.5],[-12.6,14.4,'pointUp',.5],[-9,15.1,'lean',.4],[-6.4,14.2,'film',.3],[-3.4,15,'shade',.45],[.4,14.6,'cradle0',.3],[3,15.1,'wave',.2],[6.6,14.3,'phone',-.6],[9,15,'pointUp',.4],[11.4,14.4,'hug',.9],[13.6,14.4,'hug',.9+PI],[17.4,15,'film',.3]];
 const gallery={when:[.262,.3245],on:hall,home:.322,looks:dress(13,411,{0:[wear.phone],3:[wear.pack],4:[wear.phone],6:[wear.child],8:[wear.phone],12:[wear.phone]}),people:onGallery.map(([x,z,clip,yaw],i)=>({at:[x,floor,z],yaw,look:i,acts:[{do:clip==='cradle0'?'lean':clip},{p:.3135+.0006*(i*5%7),do:['cheer','warn','waveOff','film','cower'][i%5],yaw:0}]}))};

 // --- .325 to .363: along the apron ------------------------------------------------------------------
 // Nobody is on the tugs any more. One of them still goes round.
 const zigzag=[[.3362,22.6,.75],[.3417,33,-.55],[.3474,23,.6],[.3531,32,-.7]],mules=field.fleet('Baggage tugs',mule,5),wagons=field.fleet('Baggage carts',wagon,11);
 const seat=(x,y,z,yaw,size,out)=>out.compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(up,yaw),new T.Vector3(size,size,size)),M=new T.Matrix4();
 for(const [i,[q,x,turn]] of zigzag.entries()){
  let [px,,pz]=spot(q,x),yaw=bend(q)+turn+(i%2?0:PI);
  mules.set(i,seat(px,deck(pz),pz,yaw,U,M).premultiply(A));
  for(let j=0;j<2;j++){const bent=yaw+(j+1)*(i%2?.55:-.6);px-=sin(yaw)*4+sin(bent)*4.6;pz-=cos(yaw)*4+cos(bent)*4.6;yaw=bent;wagons.set(i*2+j,seat(px,deck(pz),pz,yaw,U,M).premultiply(A))}
  for(let j=0;j<3;j++)at(q-.0011-.0007*j,x+(i%2?-3.2-1.5*j:3.4+1.3*j),j*1.3+i,s=>{suitcase(s,0,0,0,0,cases[(i*2+j)%6],.8,j===1?.3:.55);if(j===1)s.face(0xf4ead6,[.5,.02,.1],[1.3,.02,.3],[1.1,.02,.9],[.4,.02,.7])});
 }
 const circle=spot(.3588,43),ringTug=(i,t)=>{const a=i*.82-t*.42,r=11.5;return seat(circle[0]+r*cos(a),circle[1],circle[2]+r*sin(a),-a+PI,U,M).premultiply(A)};

 // The fire engine overtakes, thinks better of it, and stops across the way.
 const engine=field.actor('The foam engine',s=>{
  pumper(s,{arm:.3});
  s.sign({w:4.4,h:.5,at:[-1.13,1.6,-.6],yaw:-PI/2,px:70,plate:'#fff4e6',lines:[{text:'FOAM PARTY',color:'#e0403c',font:'round',size:.8}]});s.sign({w:4.4,h:.5,at:[1.13,1.6,-.6],yaw:PI/2,px:70,plate:'#fff4e6',lines:[{text:'FOAM PARTY',color:'#e0403c',font:'round',size:.8}]});
  s.sign({w:1.9,h:.62,at:[0,1.42,-3.45],yaw:PI,px:110,plate:'#ffcf4a',rim:'#e0403c',lines:[{text:'NOT THIS WAY',color:'#3a1d2a',font:'round',size:.52}]});
  s.block(steel,0,.5,-3.7,2,.1,.7);for(const d of [-1,1])s.stick(steel,[d*.95,1.9,-3.62],[d*.95,1,-3.62],.09);
 },{sheet:1024});
 const big=2.3,brakes=.3595,drive=(q,out)=>{
  const w=clamp((q-brakes)/.016),go=q<brakes?q+.015:.3745+.016*(w-w*w/2),x=-22-9.5*ramp(w,.15,1);
  out.at=spot(go,x,0,out.at);out.yaw=bend(go)+PI+.3*sin(PI*min(1,w/.45))*(w<.45?1:0)-.95*ramp(w,.3,.94);out.w=w;return out;
 };
 const way={},rig=new T.Matrix4(),rear=[[],[]];
 for(let i=0;i<=16;i++){drive(brakes+.001*i,way);const c=cos(way.yaw),e=sin(way.yaw);for(const [k,x] of [-2.4,2.4].entries())rear[k].push([way.at[0]+x*c-4.6*e,way.at[2]-x*e-4.6*c])}
 for(let i=1;i<14;i+=2)for(const line of rear)air.puff(V(line[i][0],deck(line[i][1])+.5,line[i][1]),brakes+.001*i,{size:1.25,n:3,rgb:[.5,.5,.58],dense:.5,rise:1,life:2.4});
 // Where it stands in the end, and who sits behind it.
 const parked=drive(.38,{}),stop=seat(...parked.at,parked.yaw,1,new T.Matrix4()),nozzle=new T.Vector3(0,3.18*big,1.96*big).applyMatrix4(stop).toArray();
 const brave={a:0xffb648,b:0x35406a,c:0xe0a57c,wear:[wear.helmet,wear.vest,wear.coat]},crewLooks=[brave,{...brave,c:0x9a6242},{...brave,a:0xff8a5a,c:0xf3c7a2},{...brave,c:0x6f4430},{...brave,a:0xff8a5a,c:0xc98a5e,wear:[wear.helmet,wear.vest,wear.goggles]},{...brave,wear:[wear.helmet,wear.vest,wear.phone]}];
 // Two ride on the step at the back. When it stops, they all get behind it.
 const cover=[[-4.7,-5.4],[-4.5,-2.8],[-4.9,.2],[-4.6,2.9],[-5.2,5.4]];
 const crew={needed:true,when:[cut,.413],on:rig,home:.366,looks:crewLooks,people:[
  {at:[-1.35,1.3,-8.4],yaw:.1,look:0,size:2.7,acts:[{do:'press'},{p:.3752,do:'dash',to:[[-3.6,0,-9.4],[cover[0][0],0,cover[0][1]]],speed:6,yaw:1.1,then:'cower'},{p:.3797,do:'duck',once:true,rate:.8},{p:.3885,do:'cower'},{p:.3985,do:'lookUp',yaw:.95}]},
  {at:[1.35,1.3,-8.4],yaw:PI-.3,look:1,size:2.7,acts:[{do:'waveOff'},{p:.3754,do:'dash',to:[[0,0,-10.4],[-3.8,0,-9],[cover[1][0],0,cover[1][1]]],speed:7,yaw:.9,then:'lean'},{p:.3799,do:'cower'},{p:.3985,do:'cheer',yaw:.95}]},
  ...[2,3,4].map((look,i)=>({at:[-.6,.6,5.2],yaw:-PI/2,look,size:2.7,when:[.3753+.0006*i,.413],acts:[{do:'run',p:.3753+.0006*i,to:[[-3.4,0,5],[cover[4-i][0],0,cover[4-i][1]]],speed:6.5,yaw:[.7,1.2,.9][i],then:['pointUp','lean','warn'][i]},{p:.3798+.0002*i,do:'cower',yaw:[.7,1.2,.9][i]},{p:.3986,do:['cheer','heave','lookUp'][i],yaw:.95}]}))
 ]};

 // Away from it, towards the rider.
 const run=(q,x,look,how,speed=5.8,then='cower',more={})=>({at:spot(q,x),home:q-.012,yaw:bend(q)+PI,look,...more,acts:[{do:['lookUp','pointUp','talk'][look%3]},{p:q-.031,do:how,to:[spot(q-.004,x+(look%2?1.6:-1.2)),spot(q-.0115,x+(look%3-1)*2)],speed,then}]});
 const rushing={when:[.285,.374],on:A,looks:dress(18,431,{1:[wear.vest],2:[wear.child],4:[wear.bag],5:[wear.vest,wear.helmet],7:[wear.vest],9:[wear.child],10:[wear.bag],12:[wear.vest,wear.helmet],14:[wear.pack],16:[wear.vest]}),people:[
  run(.3445,-32,0,'flee'),run(.3462,-34.5,2,'cradle',4.8),run(.3478,-31.5,5,'dash',6.6),run(.3525,-29.5,4,'lug',4.6),run(.3546,-33,1,'scurry',5),run(.3578,-29,6,'flee',6),run(.359,-31,8,'run',5.6,'cower',{size:2.1}),run(.3634,-33,12,'dash',6.4),run(.3655,-30,9,'cradle',5),
  run(.3402,28,3,'flee',5.4),run(.3455,29,7,'dash',6.4),run(.3512,28.5,10,'lug',4.4),run(.3567,24,13,'flee',6),run(.3575,26.6,15,'scurry',5),run(.3618,23,11,'run',5.8),run(.3631,25.4,17,'flee',5.8),run(.367,22.6,14,'dash',6.2)
 ]};
 // Somebody will not leave without that suitcase. Somebody else sits down on his.
 const stayed={when:[.285,.374],on:A,looks:dress(8,443,{0:[wear.vest],2:[wear.vest,wear.helmet],3:[wear.bag],5:[wear.vest],6:[wear.phone]}),people:[
  [.3369,27.4,'heave',2.2],[.3376,30,'pointUp',PI],[.3425,27.4,'warn',-.1],[.348,28,'sit',-.5],[.3489,30.4,'talk',-2.2],[.3552,-27,'warn',.15],[.3601,26,'film',PI-.2],[.3536,27,'waveOff',-.2]
 ].map(([q,x,clip,yaw],i)=>({at:spot(q,x,clip==='sit'?1.5:0),home:q-.012,yaw:bend(q)+yaw,look:i,acts:[{do:clip}]}))};
 at(.348,28,-.5,s=>suitcase(s,0,0,0,0,0x9c5b38,1,.62));
 // On the ledge of the terminals, with their noses to the glass, or their backs.
 const ledge=[-1,1].flatMap((side,j)=>[92,88,84,56,52,47.6,20,15,10].map((z,i)=>({at:[side*(i%3===1?107:109),11.65,z+j*7],home:.35,yaw:-side*PI/2+(i%3-1)*.4,look:j*9+i,size:2.8,acts:[{do:['press','pointUp','film','hug','press','cower','phone','press','warn'][(i+j*4)%9]}]})));
 const watching={when:[cut,.3685],on:A,home:.35,looks:dress(18,457,{2:[wear.phone],6:[wear.phone],8:[wear.vest],11:[wear.child],15:[wear.phone]}),people:ledge};

 // --- .363 to .401: round the two of them ----------------------------------------------------------------
 // A cart that fell over, with two behind it and one who still films.
 const wreck=[27,deck(56),56],pole=new T.Vector3(-27.4,deck(-66)+10.1,-66);
 pen.inside(A,s=>{
  s.lean(wreck,[.1,.5,1.35],t=>wagon(t),U);
  for(const [i,[x,z]] of [[22.6,58],[24,52.4],[21.4,49],[30.4,60],[25.4,62.6],[20.9,54]].entries())s.on(x,deck(z),z,i*1.4,t=>suitcase(t,0,0,0,0,cases[i%6],.85,i%2?.55:.3),U);
  // The pole of the windsock, so far out that the sock never blows over the road.
  s.stick(linen,[pole.x,pole.y-10.1,pole.z],[pole.x,pole.y+.3,pole.z],.36);s.block('#ff5a4a',pole.x,pole.y+.6,pole.z,.6,.6,.6);
  // What holds the airship.
  for(const {x,y,z} of winch){s.block(0xffb648,x,y+1.6,z,6,3.2,5);s.drum(ink,x,y+3.2,z,1.6,1.6,1.4,7);s.block('#ff5a4a',x+2.4,y+3.7,z+1.6,.8,.9,.8)}
 });
 const hidden={when:[.331,.402],on:A,home:.382,looks:dress(4,467,{0:[wear.vest],1:[wear.phone],2:[wear.vest,wear.helmet]}),people:[
  {at:[25.4,deck(61),61],yaw:PI-.2,look:0,acts:[{do:'pointUp'},{p:.3797,do:'cower'},{p:.399,do:'raise'}]},{at:[29.6,deck(62),62],yaw:PI+.1,look:1,acts:[{do:'film'},{p:.3798,do:'duck',once:true,rate:.7},{p:.3868,do:'film'}]},{at:[22.4,deck(63.5),63.5],yaw:PI-.1,look:2,acts:[{do:'warn'},{p:.38,do:'cower'},{p:.3988,do:'cheer'}]}
 ]};
 const sock=field.fleet('Windsock',s=>{const ring=(z,r)=>[0,1,2,3,4,5].map(i=>[r*cos(i*TAU/6),r*sin(i*TAU/6),z]);s.hull(0xffffff,ring(0,1),ring(1,.84),false)},6,{tints:[0xff6a3a,0xfff4e6]});

 // SLOW PARCEL: teal paper, string, a bow on top, and which way is up.
 const ship=field.actor('The slow parcel',s=>{
  const teal=[0x35a09c,0x2f8f96,0x2b7f8c,0x276d80,0x235c74,0x235c74,0x276d80,0x2b7f8c,0x2f8f96,0x35a09c],paper=k=>Array.from({length:10},(_,i)=>teal[(i+k)%10]),string=[0xfff0d2];
  // Facet 0 looks at the rider, 2 and 3 are the top.
  const tone=paper(8);
  tube(s,[[-75,1.6],[-69,8.6],[-58,15],[-41,20],[-37.4,20.6],[-12,22],[14,22],[37.4,20.4],[41,19.6],[57,14],[69,7.6],[75,2.6]],[tone,tone,tone,string,tone,tone,tone,string,tone,tone,tone],10);
  s.sign({w:58,h:13,at:[1,-.2,22.3],px:12,plate:'#fff3da',rim:'#e2574f',lines:[{text:'THIS WAY UP',color:'#c23c4a',font:'round',size:.7}]});
  // Arrows, for whoever cannot read.
  for(const x of [-33,35])s.on(x,0,21.2,0,t=>{t.face(0xe2574f,[-1.5,-5.4,0],[1.5,-5.4,0],[1.5,.6,0],[-1.5,.6,0]);t.face(0xe2574f,[-3.8,.6,0],[3.8,.6,0],[0,6,0])});
  for(const d of [-1,1]){s.face(0xff6f59,[0,21.6,0],[d*13,33,3],[d*17,25,0],[d*10,21.2,-2]);s.face(0xe2574f,[0,21.6,0],[d*13,33,3],[d*11,30,-5],[d*2,22,-3]);s.face(0xff6f59,[0,21.8,1],[d*5,22,1],[d*13,16,17],[d*8,15.6,18])}
  s.block(0xffb648,0,23,0,4.4,4.4,4.4);
  s.face(0xff6f59,[46,17,0],[62,33,0],[80,33,0],[73,3,0]);s.face(0xe2574f,[46,-17,0],[62,-31,0],[78,-31,0],[73,-3,0]);
  for(const d of [-1,1])s.face(d>0?0xff8a6a:0xc8484a,[46,0,d*17],[62,0,d*33],[79,0,d*33],[73,0,d*3]);
  // The cabin under it, and the hatch where the light things go overboard.
  s.cube(0xfff0d2,-10,-25.6,0,34,6.4,9);s.cube(0x235c74,-10,-22,0,38,1.6,10);for(let i=0;i<7;i++)s.pane('#ffd992',-24+i*4.7,-25,4.55,3.2,2.8);
  s.sign({w:26,h:2.5,at:[-10,-28,4.6],px:20,plate:'#7a2f4a',lines:[{text:'SLOW PARCEL · IT WILL GET THERE',color:'#ffe9b4',font:'round',size:.62}]});
  s.block('#ff4a4a',73,-6,0,1.8,1.8,1.8);s.block('#ff4a4a',-10,-30.2,0,1.6,1.4,1.6);
 },{sheet:1024});
 ship.rotation.order='YZX';
 const ropes=field.fleet('Ropes of the slow parcel',s=>s.stick(0xb89c7c,[0,0,-.5],[0,0,.5],.7),5);
 // What it throws out to go up faster, on striped silk.
 const drops=[[-66,-64,132,.33],[4,24,118,.327],[-30,-14,140,.334],[-98,-118,74,.332],[104,-126,82,.329],[2,186,74,.316],[34,148,62,.312],[-40,116,66,.318]];
 // And once more when it has got loose: these hang over the road behind the airfield.
 const above=[.4192,.4238,.4312,.4396],late=[[24,56],[-13,84],[8,66],[-36,88]].map(([x,top],i)=>ground(course,above[i],x,top).applyMatrix4(home));
 const silk=field.fleet('Parcels on silk',s=>{
  const ring=(r,y)=>Array.from({length:8},(_,i)=>[r*cos(i*TAU/8),y,r*sin(i*TAU/8)]),a=ring(5.4,8),b=ring(3.7,10.6);
  for(let i=0;i<8;i++){const j=(i+1)%8,c=i%2?0xfff0d2:0xff6f59;s.face(c,a[i],b[i],b[j],a[j]);s.face(c,b[i],[0,11.8,0],b[j]);if(i%2)s.stick(0xffe9c0,a[i],[0,1.7,0],.12)}
  s.cube(0x2f8f96,0,0,0,3,3,3);s.cube(0xfff0d2,0,0,0,3.1,.6,3.1);
 },drops.length+late.length);

 // --- the blow itself, in dust and sparks ------------------------------------------------------------------
 const grey=[.4,.37,.45],blue=[.55,.86,1];
 const foot=([x,z],h=.2)=>V(x,h,z),[aL,aR]=soles.armour,[sL,sR]=soles.shield,mix=([[x0,z0],[x1,z1]],w)=>[x0+(x1-x0)*w,z0+(z1-z0)*w];
 // Its jets blow the apron clean before it lands.
 for(let i=0;i<5;i++)burst.thud(V(-42.5+i*.5,.2,-6),.3748+.0012*i,{size:2+.35*i,n:9,rgb:grey,dense:.34,chips:2});
 for(const q of [sL[0],[39.1,4.2]])burst.thud(foot(q),beat.land,{size:3.1,n:12,rgb:grey,dense:.74,chips:11});
 for(const line of [aL,aR]){
  burst.thud(foot(line[0]),beat.down,{size:3.6,n:13,rgb:grey,dense:.78,chips:13});
  for(let i=1;i<6;i++){const q=beat.down+.0008*i,w=slid(q);burst.puff(foot(mix(line,w)),q,{size:1.7,n:3,rgb:grey,dense:.6,rise:.9,life:2.2});burst.sparks(foot(mix(line,w)),q,{n:12,speed:15,rgb:[1,.62,.22],size:.3,life:.7,flash:0,up:.35})}
 }
 // The ray on the shield. Sparks go out like the spokes of a wheel, hang, and fall.
 const star=(q,off=0)=>{const w=shoved(q);return V(12.6+4.5*w-off,24.3-3.2*w,8+off)},aside=V(-.42,.1,.34).sub(V(0,0,0)).toArray();
 burst.flash(star(beat.fire,4),beat.fire,{size:14,last:24,life:.5,rgb:[.7,.92,1]});burst.flash(star(.389,4),beat.glance,{size:10,last:19,life:.5,rgb:[1,.9,.66]});
 for(let i=0;i<11;i++){const q=beat.fire+.00055*i;burst.sparks(star(q),q,{n:i<4?24:13,speed:i<4?34:25,rgb:i%3===1?blue:[1,.72,.3],size:.42,life:1.5,flash:0,fall:13,up:.1,way:aside})}
 for(let i=0;i<5;i++){const q=beat.fire+.0003+.0005*i,w=shoved(q);for(const line of [sL,sR])burst.puff(foot(mix(line,w)),q,{size:1.9,n:3,rgb:grey,dense:.66,rise:1.1,life:2.3});burst.sparks(foot(mix(sR,w)),q,{n:10,speed:14,rgb:[1,.62,.22],size:.3,life:.7,flash:0,up:.35})}
 burst.thud(V(30,.2,4),beat.step,{size:2.6,n:11,rgb:grey,dense:.7,chips:8});
 const snap=V(nick.x,nick.y,nick.z);
 burst.sparks(snap,beat.cut,{n:26,speed:30,rgb:[1,.74,.34],size:.9,life:1.6,flash:0,fall:9});burst.flash(snap,beat.cut,{size:13,last:24,life:.7,rgb:[1,.86,.6]});
 // Somebody's papers: out of the carts and over the road.
 const paper=[[.95,.91,.84],[.95,.91,.84],[.9,.6,.5],[.55,.78,.8]];
 burst.scatter(V(24,1,54),beat.land+.0006,{n:34,speed:22,up:.75,mixed:paper,size:.62,life:5});burst.scatter(V(-24,1,46),beat.down+.0006,{n:26,speed:20,up:.8,mixed:paper,size:.6,life:5});burst.scatter(V(21,1,40),beat.fire+.0012,{n:26,speed:26,up:.7,mixed:paper,size:.62,life:5});
 // Warm air over the concrete, and the little fire that the sparks have lit. FOAM PARTY has
 // been looking forward to this.
 for(const [a,b,z] of [[-62,-24,-22],[24,66,-18],[-70,-28,60]])air.drift(V(a,.4,z),V(b,.4,z-8),{from:.355,to:.41,n:7,size:2.6,go:[0,1.1,0],rgb:[.52,.42,.46],dense:.16,life:4.5});
 const flame=[25.5,deck(27),27];
 burst.fire(V(...flame),{from:.3886,to:.3992,size:1.25});burst.smoke(V(flame[0],2.6,flame[2]),{from:.389,to:.43,size:1.5,n:5});
 const span=1.9,goal=[flame[0]-nozzle[0],1-nozzle[1],flame[2]-nozzle[2]],throwing=V(goal[0]/span,goal[1]/span+4.9*span,goal[2]/span).sub(V(0,0,0)).toArray();
 burst.squirt(V(...nozzle),throwing,{from:.3914,to:.404,n:130,size:.27,span,wide:.035,rgb:[.5,.72,1]});burst.steam(V(...flame),{from:.3976,to:.43,size:1.5,n:7,rgb:[.5,.52,.6]});
 const tyre={wide:1.15,list:rear},heel={wide:3.1,list:[aL,aR].map(line=>Array.from({length:7},(_,i)=>mix(line,i/6)))},brace={wide:3.1,list:[sL,sR].map(line=>Array.from({length:5},(_,i)=>mix(line,i/4)))};
 const wet=concrete(field,A,home,[tyre,heel,brace]);

 // --- .401 to .43: the far end ----------------------------------------------------------------------------
 // Gate 13½. The glass is full of noses.
 const gate=.4158,lift=Math.max(2.4,ground(course,gate,0).applyMatrix4(home).y-spot(gate,-38)[1]+1),turn=.78,G=new T.Matrix4();
 {const [x,y,z]=spot(gate,-39);seat(x,y,z,bend(gate)+turn,1,G).premultiply(A)}
 pen.inside(G,s=>{
  s.cube(slate,0,lift-.5,-4,30,1,11);for(const x of [-12,0,12])s.beam(0x35425e,[x,-1,-1],[x,lift-1,-1],1.3);
  s.pane(0xc98f5c,0,lift+4.6,-9,29,9.2);for(const d of [-1,1])s.face(0x8a6a68,[d*14.6,lift,-9],[d*14.6,lift,1.2],[d*14.6,lift+9.2,1.2],[d*14.6,lift+9.2,-9]);
  for(let i=0;i<4;i++)s.pane('#ffdf9c',-10.8+i*7.2,lift+7.7,-8.8,5.6,.7);s.pane('#8ff0d8',11.6,lift+3,-8.8,3.2,4.6);s.pane('#ffb45e',-11.6,lift+3,-8.8,3,5.4);
  s.cube(0x3a4766,0,lift+9.8,-3.4,32,1.3,13.4);s.cube(brass,0,lift+9.3,3.2,32.2,.4,.5);
  for(let i=0;i<=5;i++)s.beam(brass,[-14.6+i*5.84,lift,1.3],[-14.6+i*5.84,lift+9.2,1.3],.3);
  s.beam(brass,[-14.6,lift+6.4,1.3],[14.6,lift+6.4,1.3],.22);
  s.sign({w:19,h:3,at:[0,lift+11.9,3],px:26,plate:'#17324a',rim:'#ffcf7a',lines:[{text:'GATE 13½ · PLEASE REMAIN CALM',color:'#ffeec4',font:'round',size:.46}]});
  s.block(0x2f8f96,3,lift+.9,-5.4,8,.4,1.6);s.block(0x2f8f96,3,lift+1.9,-6.1,8,1.8,.3);
 });
 const noses={when:[.363,.43],on:G,home:.4,looks:dress(12,479,{2:[wear.child],4:[wear.phone],7:[wear.bag],9:[wear.phone],11:[wear.broom,wear.apron]}),people:[
  [-12.6,'press'],[-10.4,'press',.1,2.1],[-7.4,'pointUp'],[-4.6,'press'],[-1.4,'film'],[1.4,'press'],[4.4,'press',-.2,2.05],[6.8,'hug',.6],[9,'waveOff'],[12.4,'press']
 ].map(([x,clip,yaw=0,size],i)=>({at:[x,lift,clip==='press'?.2:-.5],yaw,look:i,size,acts:[{do:clip}]})).concat([
  // One has slept through all of it, and one has a floor to do.
  {at:[1.4,lift+1.15,-5],yaw:.3,look:10,acts:[{do:'sit'}]},{at:[-9,lift,-4.6],yaw:PI/2,look:11,acts:[{do:'push',p:.38,to:[[8.6,lift,-3.2]],round:'back',speed:1.6}]}
 ])};
 // The bus and its queue. Nobody pushes in.
 at(.4216,27.6,.06,s=>{loaf(s,{crust:0x2f8f96,crumb:0xfff0d2,band:0xe2574f});s.sign({w:1.94,h:.42,at:[0,2.06,4.16],px:120,plate:'#1d1833',rim:'#ffcf7a',lines:[{text:'ANYWHERE BUT HERE',color:'#8ff0d8',font:'mono',size:.56}]})});
 const queue={when:[.363,.43],on:A,looks:dress(9,487,{0:[wear.vest],1:[wear.bag],3:[wear.child],4:[wear.bag],6:[wear.pack],7:[wear.phone]}),people:[['direct',-.5],['trudge0',PI],['talk',PI-.4],['hug',PI],['phone',PI/2],['lookUp',.2],['talk',PI+.5],['film',0],['warn',0]].map(([clip,yaw],i)=>({at:spot(.4226-.00062*i,21.7+.5*(i%2)),home:.41,yaw:bend(.42)+yaw,look:i,acts:[{do:clip==='trudge0'?'idle':clip}]}))};
 // FOLLOW ME, QUICKLY.
 const guide=field.actor('The follow-me cart',s=>{mule(s);for(const d of [-1,1])s.stick(ink,[d*.6,.9,-.9],[d*.6,2.2,-.9],.09);s.sign({w:2.5,h:.96,at:[0,2.5,-.95],yaw:PI,px:110,plate:'#ffcf4a',rim:'#3a1d2a',lines:[{text:'FOLLOW ME',color:'#3a1d2a',font:'round',size:.44},{text:'QUICKLY',color:'#c23c4a',font:'round',size:.3}]})},{sheet:512});
 const pace=2.2,led=p=>.4172+(p-.4)*lapTime*pace/course.length;
 const behind={when:[.363,.43],on:A,looks:dress(7,499,{0:[wear.bag],2:[wear.child],4:[wear.bag],5:[wear.pack]}),people:[[-.0016,-22,'lug'],[-.0019,-24.4,'walk'],[-.0025,-22.6,'carryOn'],[-.0028,-25,'walk'],[-.0034,-22.4,'trudge'],[-.0039,-24,'jog'],[-.0043,-22.2,'walk']].map(([back,x,clip],i)=>({at:spot(led(.363)+back,x),home:.41,yaw:bend(.415)+PI,look:i,size:i===3?2.1:undefined,acts:[{do:clip,p:.363,to:[spot(led(.44)+back,x)],speed:pace}]}))};
 // The three who were told to hold on to the airship.
 const letGo={needed:true,when:[.401,.4445],on:A,home:.425,looks:dress(3,509,{0:[wear.vest,wear.helmet],1:[wear.vest],2:[wear.vest,wear.cap]}),people:[[59.4,-247.6,'lookUp',-2.5],[62.6,-250,'pointUp',-2.2],[71.2,-251.6,'wave',-2.6]].map(([x,z,clip,yaw],i)=>({at:[x,deck(z),z],yaw,look:i,acts:[{do:clip}]}))};
 // Birds sit on the lamps of the runway. The first landing gets them up, right over the road.
 const start=i=>[[-20.5,52],[-22,45],[20.6,60],[21.6,50],[-21,63],[22.4,42],[-20.4,38],[20.8,69],[-23,56],[23,64]][i%10];
 const gulls={looks:flock.gull,people:[
  ...Array.from({length:10},(_,i)=>{const [x,z]=start(i),d=Math.sign(x),h=.95+deck(z);return {at:[x,h,z],on:A,home:.38,look:i%2,size:3.4+.2*(i%3),when:[.329,.392],yaw:i*1.7,acts:[{do:i%3?'perch':'peck'},{p:beat.land+.0002*(i%4),do:'flap',to:[[x+d*2,h+9,z+5],[x-d*(6+i),20+i%5*2,z+26],[-d*(4+3*i),30+i%4*4,z+80],[-d*(20+3*i),44,z+150]],speed:25+i}]}}),
  ...[[.4186,-27.1,3],[.4187,-25.6,3.1],[.4243,-27.4,3.4],[.4243,27.1,3.4],[.4244,28.8,3.4],[.43,-26.4,3.6]].map(([q,x,h],i)=>({at:spot(q,x,h+.45),on:A,home:.41,look:i%2,size:3.2,when:[.363,.4445],yaw:i*2,acts:[{do:i%2?'peck':'perch'},{p:q-.0085,do:'flap',to:[spot(q+.004,x*1.5,16),spot(q+.016,x*2.6,40)],speed:22}]}))
 ]};

 const people=field.folk('People of the airfield',[gallery,crew,rushing,stayed,watching,hidden,noses,queue,behind,letGo],{seed:17});
 const sky=field.folk('Birds of the airfield',[gulls],{shape:birds(),wardrobe:[],seed:19});
 // One of the parcels has a passenger, who has already begun to write.
 const seated=drops.length-1,lid=new T.Matrix4(),keeper=onWatch(field,{when:[cut,.386],on:lid,moves:true,home:.352,at:[-.2,1.55,.95],acts:[{do:'jot'}]});
 field.close();burst.close(context.scene);
 // The lamp on the engine, and one for the gate.
 const beacon=field.light('#5aa8ff',26),lounge=field.light('#ffbe70',30);
 lounge.position.set(0,lift+5,-1).applyMatrix4(G);

 const P=new T.Vector3(),Q=new T.Vector3(),turned=new T.Quaternion(),size=new T.Vector3(),m=new T.Matrix4(),far=new T.Matrix4(),posture={},euler=new T.Euler(0,0,0,'YXZ');
 // A piece of rope from P to Q.
 const taut=(i,a,b)=>{far.lookAt(b,a,up);turned.setFromRotationMatrix(far);size.set(1,1,a.distanceTo(b));m.compose(Q.copy(a).add(b).multiplyScalar(.5),turned,size);ropes.set(i,m.premultiply(A))};
 const E=[new T.Vector3(),new T.Vector3(),new T.Vector3()],rings=wet.uniforms.rings.value,kerb=[];
 // The cut rope in three pieces, winch first: how far up it reached, where it comes to lie
 // beside the winch, and how fast it drops.
 const heap=[[.34,5,9,.55],[.68,16,15,.9],[1,26,5,1]];
 const blows=[[32,1,beat.land,.8],[-40,-5.5,beat.down,1],[-33,0,beat.fire,.5],[34,0,beat.fire+.0002,1],[33,3,beat.step,.62]];
 return (t,p)=>{
  if(!field.set(p,t))return false;
  const frame=clashFrame(p,t),q=held(frame);
  // People and falling parcels still travel with the ride between the stills.
  const travel=frame===p?q:held(p);
  burst.set(t,frame);
  const luggage=p>=.285&&p<.366;for(const {list} of [mules,wagons])for(const mesh of list)mesh.visible=luggage;
  if(luggage){mules.set(4,ringTug(0,t));for(let i=0;i<3;i++)wagons.set(8+i,ringTug(i+1,t))}

  engine.visible=p>=cut&&p<.413;
  if(engine.visible){
   drive(p,way);const {at:[x,y,z],yaw,w}=way,brake=w>0&&w<1?sin(PI*w):0;
   engine.position.set(x,y,z).applyMatrix4(A);engine.rotation.order='YXZ';engine.scale.setScalar(big);
   engine.rotation.set((z>16?.037:0)*-cos(yaw)+.045*brake+.004*sin(t*11)*(w<1?1:0),north+yaw,.06*sin(TAU*w)*(w<1?1:0));
   rig.compose(P.set(x,y,z),turned.setFromAxisAngle(up,yaw),one).premultiply(A);
   beacon.position.set(x+2.5*sin(yaw)*big,y+7.4,z+2.5*cos(yaw)*big).applyMatrix4(A);beacon.power=.95*(.55+.45*sin(t*8))*(1-ramp(p,.404,.41));
  }else beacon.power=0;

  // The sock takes the blow a ring at a time, spins, and finds the wind again.
  P.copy(pole);
  for(let i=0;i<6;i++){
   const blow=(at,power)=>{const s=(q-at)*lapTime-.35-.05*i;return s>0?power*exp(-s*.75)*min(1,s*6):0},wild=blow(beat.down,1)+blow(beat.fire,.8);
   const yaw=1.2+.22*sin(t*.8-i*.22)-3.4*wild+.5*sin(q*lapTime*7-i*.7)*wild,dip=.42+.1*i*(1-min(1,wild))+.1*sin(t*2.3-i*.6)-.6*min(1,wild);
   Q.set(sin(yaw)*cos(dip),-sin(dip),cos(yaw)*cos(dip));turned.setFromUnitVectors(along,Q);const r=1.25*.86**i;
   m.compose(P,turned,size.set(r,r,1.55));sock.set(i,m.premultiply(A));P.addScaledVector(Q,1.5);
  }

  ship.visible=p>=cut;for(const mesh of ropes.list)mesh.visible=p>=cut;
  if(ship.visible){
   parcel(q,t,posture);ship.position.set(posture.x,posture.y,posture.z).applyMatrix4(A);ship.rotation.set(posture.roll,north+posture.yaw,posture.pitch);
   // By now it is above the picture. Only its shadow is still on the road, and goes slowly.
   ship.scale.setScalar(1.001-ramp(p,.436,.4442));
   const s=loose(q);
   hook(1,q,t,E[0]);
   // Its last rope slips off the winch a little later, and it takes it along.
   const slip=ramp(s,1.1,3.4);taut(0,E[0],E[1].copy(winch[1]).lerp(E[0],.86*slip));
   hook(0,q,t,E[0]);
   if(!s){taut(1,E[0],winch[0]);for(const i of [2,3,4])ropes.hide(i)}
   else{
    // The short end swings under the tail. The long one jumps back to its winch, as ropes do
    // that were tight, and comes down in a heap beside it, far from the road.
    const a=.32*cos(s*1.1)*exp(-s*.25),long=30;taut(1,E[0],E[1].set(E[0].x+long*sin(a),E[0].y-long*cos(a),E[0].z+6*exp(-s)));
    const back=1-exp(-s*1.1);
    for(let k=0;k<3;k++){
     const [part,x,z,drop]=heap[k],e=E[k].lerpVectors(winch[0],nick,part),low=max(winch[0].y+.6,e.y-14*s*s*drop);
     e.lerp(P.set(winch[0].x+x,e.y,winch[0].z+z),back);e.y=low;
    }
    taut(2,E[2],E[1]);taut(3,E[1],E[0]);taut(4,E[0],winch[0]);
   }
  }
  // The last three come down beside the road behind the rider, and nobody waits for them.
  for(const mesh of silk.list)mesh.visible=p>=cut;
  const float=(i,x,h,z,fallen,big=1.05)=>{
   P.set(x+3*sin(t*.31+i)+1.7*fallen,h-4.4*fallen,z+2*cos(t*.27+i));if(i<drops.length)P.y=max(2,P.y)+deck(z);
   m.compose(P,turned.setFromEuler(euler.set(.11*sin(t*.9+i*2),i+.1*t,.09*cos(t*.7+i))),size.setScalar(big));silk.set(i,m.premultiply(A));
  };
  for(let i=0;i<drops.length;i++){
   if(p>(i>4?.386:.415)){silk.hide(i);continue}
   const [x,z,top,since]=drops[i];float(i,x,top,z,(travel-since)*lapTime);
   if(i===seated)lid.copy(m);
  }
  // The cut back to the rider hides that the others were not there before. Once they are
  // overhead and out of the picture, their shadows leave the road the same way as the ship's.
  for(let i=0;i<late.length;i++){
   const k=drops.length+i,{x,y,z}=late[i],big=1.05*(1-ramp(p,above[i]-.0015,above[i]+.004));
   if(p<.4012||!big)silk.hide(k);else float(k,x,y,z,(travel-.4012)*lapTime,big);
  }
  keeper(t,p);

  guide.visible=p>=.363&&p<.43;
  if(guide.visible){const here=led(p);guide.position.fromArray(spot(here,-23,0,kerb)).applyMatrix4(A);guide.rotation.set(0,heading(course,here)+PI+.05*sin(t*1.3),0);guide.scale.setScalar(U)}

  // Too far away to see, until .312.
  wet.mesh.visible=p>.312;
  if(wet.mesh.visible){
   const {red,blue:other,done,clash,t:clock}=wet.uniforms;
   for(const [i,[x,z,when,power]] of blows.entries()){const s=(q-when)*lapTime;rings[i].set(x,z,8+118*(1-exp(-max(0,s)*.9)),s>0?power*exp(-s*1.15)*min(1,s*14):0)}
   const slide=slid(q),shove=shoved(q),fall=clamp((q-.3695)/.0115);
   red.value.set(-44+4*fall+7*slide,-6+.5*fall+5.5*slide,15*(1-fall**2.4));other.value.set(q<beat.hop?36.5:32+5.4*shove,0,q>beat.hop&&q<beat.land?4:0);
   done.value[0]=clamp((p-brakes)/.016)*.97;done.value[1]=slide;done.value[2]=shove;
   clash.value=ramp(q,beat.fire,beat.fire+.0007)*(1-ramp(q,.394,.4));clock.value=t;
  }
  people(t,travel);sky(t,travel);
  lounge.power=1.1*ramp(p,.392,.402);
  return true;
 };
}
