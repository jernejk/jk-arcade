// Round the lake, 1.889–1.922. The farewell itself is in doom-funeral.mjs and stays
// as quiet as it is. Here is only what a lake has at that hour: mist on the water,
// reeds, fireflies, a few fish that follow the light, and the people of the houses
// round about. They have come down to the shore, and one after the other they lift
// a lamp.
import * as T from './three.mjs';
import {Section} from './city-geometry.mjs';
import {clamp,ease,mix,shadeless} from './realm-kit.mjs';
import {airy,cards,glows,noise,quiet,swarm} from './realm-air.mjs';
import {troupe} from './realm-folk.mjs';
import {meadow} from './meadow.mjs';
import {rand} from './tracks.mjs';

const {sin,atan2,abs}=Math;

// ── Mist ───────────────────────────────────────────────────────────────────
// Low banks that turn towards the lens: {x,y,z,wide,tall,thick}.
function mist(parent,banks){
 const g=cards(banks.length,[['at',3,banks.flatMap(b=>[b.x,b.y,b.z])],['form',4,banks.flatMap((b,i)=>[b.wide,b.tall,b.thick,i*7.3])]]);
 const material=airy('Mist on the lake',`
  attribute vec3 at;attribute vec4 form;varying vec2 vAt,vForm;
  void main(){
   vec4 foot=modelMatrix*vec4(at,1.);vec2 to=normalize(cameraPosition.xz-foot.xz);
   vec3 p=foot.xyz+vec3(to.y,0.,-to.x)*position.x*form.x+vec3(0.,(position.y*.5+.5)*form.y,0.);
   vAt=position.xy;vForm=form.zw;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }`,`
  uniform float time;varying vec2 vAt,vForm;${noise}
  void main(){
   vec2 q=vec2(vAt.x*2.6+vForm.y+time*.05,vAt.y*.8+vForm.y*.7-time*.02);
   float thread=.62*noise(q*1.6)+.38*noise(q*4.3+3.1);
   float edge=(1.-smoothstep(.4,1.,abs(vAt.x)))*(1.-smoothstep(-.5,1.,vAt.y))*smoothstep(-1.,-.7,vAt.y);
   float a=edge*smoothstep(.2,.8,thread)*vForm.x;
   gl_FragColor=vec4(vec3(.17,.23,.31)*a,a*.8);
   #include <colorspace_fragment>
  }`,{});
 const mesh=quiet(new T.Mesh(g,material));mesh.name='Mist on the lake';mesh.renderOrder=3;parent.add(mesh);
 return {set(time){material.uniforms.time.value=time}};
}

// ── Lamps on the water ─────────────────────────────────────────────────────
// Each lamp lays a path of light on the lake, towards whoever is looking. It breaks
// on the same little waves as the rest of the water (see lake() in doom-funeral.mjs).
function paths(parent,count,level){
 const g=cards(1,[['at',4,new Array(count*4).fill(0)]]),{at}=g.attributes,wake={value:0};
 at.setUsage(T.DynamicDrawUsage);
 const material=airy('Lamps on the water',`
  attribute vec4 at;uniform float level;varying vec2 vAt,vPlace;varying float vOn;
  void main(){
   vec3 eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
   vec2 way=eye.xz-at.xz;float far=max(length(way),.1);way/=far;
   float high=max(at.y-level,.2),up=max(eye.y-level,.5),u=position.y*.5+.5;
   // Where a still lake would show it, and how far the waves draw it out.
   float mid=far*high/(high+up),d=mix(mid*.55,mid+(far-mid)*.34,u);
   vec2 p=at.xz+way*d+vec2(-way.y,way.x)*position.x*mix(.45,1.25,u);
   vAt=vec2(position.x,u);vPlace=p;vOn=at.w;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p.x,level+.03,p.y,1.);
  }`,`
  uniform float wake,flare;varying vec2 vAt,vPlace;varying float vOn;
  void main(){
   float x=vPlace.x,z=vPlace.y,current=sin(.74*x+.27*z)+.67*sin(1.83*x-.58*z);
   float chop=sin(5.1*z+1.6*current+.4*wake)+.6*cos(9.*z+.43*x+current);
   float band=exp(-vAt.x*vAt.x*3.4)*smoothstep(0.,.14,vAt.y)*(1.-smoothstep(.3,1.,vAt.y));
   float k=vOn*band*(.1+.9*smoothstep(.1,1.35,chop));
   gl_FragColor=vec4(vec3(1.,.56,.21)*k*flare,0.);
   #include <colorspace_fragment>
  }`,{level:{value:level},wake});
 const mesh=quiet(new T.Mesh(g,material));mesh.name='Lamps on the water';mesh.renderOrder=2;parent.add(mesh);
 let n=0;
 return {begin(){n=0},put(x,y,z,power){if(n<count)at.setXYZW(n++,x,y,z,power)},
  done(z){mesh.visible=n>0;g.instanceCount=Math.max(1,n);at.needsUpdate=true;wake.value=z}};
}

// ── Fish ───────────────────────────────────────────────────────────────────
// Seen from above, just under the surface. They come to the light on the raft and
// go with it, round and round.
function fishes(parent,count,level){
 const r=rand(57),at=[];
 for(let i=0;i<count;i++)at.push(i/count+.16*r(),.86+.5*r(),.72+.42*r(),r());
 const g=cards(count,[['at',4,at]]),raft={value:new T.Vector2()},near={value:0};
 const material=airy('Fish under the surface',`
  attribute vec4 at;uniform float time,near,level;uniform vec2 raft;varying vec2 vAt;varying vec4 vOne;
  void main(){
   float a=6.2832*at.x+time*(.24+.09*at.w),r=mix(10.,4.9,near)*at.y+.4*sin(time*.6+at.w*9.);
   vec2 out_=vec2(cos(a),sin(a)),ahead=vec2(-out_.y,out_.x),p=raft+out_*r+(ahead*position.x+out_*position.y*.45)*at.z;
   vAt=vec2(position.x,position.y*.45);vOne=vec4(time*(3.4+at.w)+at.w*20.,at.w,r,near);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p.x,level+.02,p.y,1.);
  }`,`
  varying vec2 vAt;varying vec4 vOne;
  void main(){
   // The water between us and them bends everything a little.
   float s=vAt.x+.03*sin(vAt.y*21.+vOne.x*.7),tail=.5-.5*s,y=vAt.y-.13*tail*tail*sin(vOne.x+s*2.4)+.016*sin(s*17.-vOne.x*.6),b=(s-.3)/.68;
   float body=.15*sqrt(max(0.,1.-b*b))*(1.-.22*max(0.,s)),fin=step(s,-.36)*(.015+.36*max(0.,-.44-s)),side=.24*exp(-90.*(s-.34+.6*abs(y))*(s-.34+.6*abs(y)));
   float wide=max(max(body,fin),side),on=(1.-smoothstep(wide-.05,wide+.03,abs(y)))*(1.-smoothstep(.93,1.,abs(s)))*step(.01,wide);
   // Copper with a pale back, and only as bright as the light from the raft makes it.
   float patch_=smoothstep(-.1,.7,sin(s*6.+vOne.y*31.)+.55*sin(y*19.+vOne.y*47.)),lit=exp(-max(0.,vOne.z-3.4)*.24);
   vec3 c=mix(vec3(.50,.17,.07),vec3(.52,.50,.44),patch_)*(.16+.6*lit)+vec3(.0,.045,.085);
   float a=on*vOne.w*(.34+.3*lit);
   gl_FragColor=vec4(c*a,a);
   #include <colorspace_fragment>
  }`,{raft,near,level:{value:level}});
 const mesh=quiet(new T.Mesh(g,material));mesh.name='Fish under the surface';mesh.renderOrder=2;parent.add(mesh);
 return {set(time,x,z,close){material.uniforms.time.value=time;raft.value.set(x,z);near.value=close;mesh.visible=close>.01}};
}

// `crossing(p)` is where the raft is, `level` the height of the water.
export function lakeside(k,site,{level,crossing}){
 const root=k.node(site,0,0,0,'Round the lake'),r=rand(1902);
 root.userData.dynamic=true;
 // ── The strand ─────────────────────────────────────────────────────────────
 // A strip of shingle under the trees, wide enough for one row of people.
 const shore=new Section(),strand=level+.42;
 for(const [from,to] of [[20,36],[45.8,50.4],[60.4,88]]){
  let last=null;const n=Math.max(2,Math.round((to-from)/3.4));
  for(let i=0;i<=n;i++){
   const x=mix(from,to,i/n),z=-16.9-.9*r(),row=[[x,level-.3,z+.7],[x,strand,z],[x,strand+.3,-21.4]];
   if(last)for(let j=0;j<2;j++)shore.face(j?[0x565c5e,0x4c5355,0x2e3c3f,0x33424a]:0x2a333b,last[j],row[j],row[j+1],last[j+1]);
   last=row;
  }
 }
 for(let i=0;i<9;i++){const x=i<5?21+i*3.3:62+(i-5)*5.6,s=.5+.5*r(),z=-16.5+.8*r();shore.block(i%2?0x3d464c:0x4a5458,x,level+.1,z,1.5*s,.8*s,1.1*s)}
 k.faces(root,shore);shadeless(root,true);

 // ── The people ─────────────────────────────────────────────────────────────
 // They hang on the far shore: a crowd that is out of sight rests where its node is,
 // and the middle of this scene is the road.
 const [ox,oz]=[48,-26],far=k.node(root,ox,0,oz,'The far shore'),folk=troupe(far,'kettle',{name:'People round the lake',seed:9,size:1.9,cast:false});
 const glow=glows(root,26,'Lamps round the lake'),water=paths(root,26,level),tint=new T.Color('#ffb568');
 folk.shine((x,y,z,power)=>{glow.put(x+ox,y,z+oz,mix(.5,1.15,clamp(power*1.9)),tint,power);water.put(x+ox,y,z+oz,power*1.7)});
 // Held low in both hands first. Then up, slowly, and there it stays.
 const lifts=when=>(t,p,act,me)=>{
  const w=p-when;act.look=1;
  if(w<0){act.do('cup',.02+.02*sin(t*.8+me.phase*6));act.glow=.13;return}
  act.do('raise',clamp(w/.0074),'aloft',me.phase+t/5.6,ease((w-.0068)/.0022));act.glow=mix(.13,.42,ease((w-.0012)/.0052));
 };
 const coats=[0x2c3350,0x43324a,0x2d4144,0x4a3a3a,0x35304c],skins=[0xf3c7a2,0xc98a5e,0x9a6242,0xe0a57c,0x6f4430],worn=[[10,16],[10,8,16],[3,16],[10,16],[8,3,16]];
 const [cx,cz]=crossing(1.9);
 // [x, how far up the shingle, when, size, more turn]: from the house outwards, along
 // both shores. They stand the way families do, not in a row.
 for(const [i,[x,y,z,when,size,turn=0]] of [[51.35,.32,-17.15,1.8942,1.58],[57.6,.32,-17.15,1.8952,1.6],[48.7,0,-18.6,1.8958,1.88,.3],[47.5,0,-17.6,1.8966,1.3],
  [35.1,0,-18.9,1.8962,1.94],[34,0,-17.7,1.897,1.26,.4],[32.9,0,-18.4,1.8976,1.8,.5],[29.7,0,-17.8,1.8986,1.96,-.2],[28.2,0,-19.6,1.8995,1.84],
  [25.4,0,-18.1,1.9005,1.88,.3],[24.3,0,-17.5,1.9012,1.22],[22.4,0,-19.2,1.9021,1.96],
  [62.4,0,-17.8,1.8966,1.9],[64.2,0,-19.3,1.8975,1.82,.4],[65.1,0,-17.6,1.8982,1.24],[69.8,0,-18.7,1.8994,1.95,-.3],[75,0,-17.9,1.9008,1.86,.3],[76.6,0,-19,1.9018,1.92]
 ].entries()){
  const up=y||strand+.3*clamp((-17.3-z)/4.1);
  folk.stand(root,[x,up,z],atan2(cx-x,cz-z)*.8+turn,lifts(when),{size,first:i%2===0,look:{a:coats[i%5],b:0x171a24,c:skins[(i*3)%5],wear:worn[(i*2)%5]}});
 }
 folk.build();

 // ── Reeds, fireflies, fish and mist ────────────────────────────────────────
 // Two stands of reeds: one where the raft comes to rest, and thin ones at the
 // jetty and along the other shore.
 const reeds=[],tuft=(x,z,size,y=level-.1)=>reeds.push(x,y,z,size,r());
 for(let i=0;i<13;i++){const u=i/12;tuft(23.1+1.5*r(),2.6+u*12+r(),.7+.45*r())}
 for(let i=0;i<17;i++){const u=i/16;tuft(23.6+u*13+.9*r(),18.7+2*u*u+1.3*r(),.62+.5*r())}
 for(let i=0;i<8;i++)tuft(i<4?35.5-.5*r():46.4+.5*r(),-4.2-i%4*2.6-r(),.45+.25*r());
 for(let i=0;i<14;i++)tuft(i<8?20.5+i*1.9+r():61.5+(i-8)*3.4+r(),-16.3+.5*r(),.38+.22*r());
 const field=meadow(root,reeds,{tones:[0x55684a,0x8c8458,0x3c5a50],tall:2.7,blades:5,wind:[.8,0,.5],bend:.28,seed:12,name:'Reeds'});
 site.updateWorldMatrix(true,true);
 const flies=swarm(root,[[23,1.2,17],[27,.6,9],[25,1.8,3],[31,1.2,-4],[27,2.4,-12],[35,3,-15],[47,3.2,-13],[53,1.8,-6],[46,1,3],[38,.8,9],[33,1.4,17]].map(p=>root.localToWorld(new T.Vector3(...p)).toArray()),
  'Fireflies',{n:54,light:0xe7d85c,core:0xfbffd0,size:.085,wide:3.4,speed:.004,seed:8,loose:.55});
 const shoal=fishes(root,5,level),haze=mist(root,[
  {x:28,y:level-.1,z:-14.4,wide:13,tall:3.6,thick:.42},{x:50,y:level-.1,z:-13.4,wide:15,tall:2.6,thick:.3},{x:72,y:level-.1,z:-14,wide:17,tall:3.8,thick:.4},
  {x:31,y:level-.1,z:-8.6,wide:11,tall:2,thick:.3},{x:58,y:level-.1,z:-6.4,wide:15,tall:2.2,thick:.3},{x:27,y:3,z:-22,wide:16,tall:6.5,thick:.36},{x:66,y:3.4,z:-23,wide:20,tall:7,thick:.36}
 ]);
 return (t,p)=>{
  const [x,z]=crossing(p);
  glow.begin();water.begin();folk.update(t,p);glow.done(t);water.done(z);
  field.set(t);flies.set(t);haze.set(t);shoal.set(t,x,z,ease((p-1.8985)/.011));
 };
}
