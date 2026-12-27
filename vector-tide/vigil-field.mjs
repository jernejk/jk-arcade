// Sunwell, from the airport to the mouth of the mine. The valley runs
// on the scenic clock. A distance, including a seek backwards, determines
// the poses, the pulse front and exactly which flakes are still in the air.
import * as T from './three.mjs';
import {Section} from './city-geometry.mjs';
import {crowd} from './crowd.mjs';
import {clockwork,draw,look,measure,soft,Stage} from './war-field.mjs';
import {effects,enlight} from './war-effects.mjs';
import {battleground,groundMaterial,layGround,quarry} from './war-ground.mjs';
import {flareValue,glow} from './tune.mjs';
import {doomMarks as m,fall as town,ramp,tourPace} from './route-doom.mjs';
import {noShadow} from './unmake.mjs';
import {join} from './vigil-bind.mjs';
import {fires,watch} from './vigil-cast.mjs';
import {mouth,rest,survey} from './vigil-rest.mjs';
import {craters,dust,earthen,falls,glows,landing,ripples} from './vigil-landing.mjs';
import {amberline} from './land-amberline.mjs';
import {banks,channel,city,earth,granite,plant,savannah,tram,wind} from './land-sunwell.mjs';
import {pockets,swarm,wrecks} from './land-swarm.mjs';

const {abs,cos,floor,hypot,max,min,sin,sqrt,PI}=Math,TAU=PI*2;
const ridge=[.612,-31],piece=(.6725-.5565)/15;
const laps=[.5565-15*piece,.5565+18*piece];
const clock=length=>clockwork(length,{pace:tourPace,from:.38,to:.71,start:.545});
export const stills=[[.39,-12.6],[.4785,-6.2],[.53,5.42],[.5935,10.4],[m.snap,17],[.6385,20.2],[.6835,24.6]];
const warm=[1,.66,.26];

// --- the front of light -----------------------------------------------------------------

// How far it has run, so many seconds after the pinch. It leaves with the ring that was
// always there and then gets faster and faster.
const ringed=.77,first=47,speed=first*1.2/ringed,gain=105;
export const reach=s=>s<=0?0:s<ringed?first*(s/ringed)**1.2:first+speed*(s-ringed)+gain*(s-ringed)**2;
export const passes=far=>far<first?ringed*(far/first)**(1/1.2):ringed+(sqrt(speed*speed+4*gain*(far-first))-speed)/(2*gain);

// Stage supplies the planted walk, safe shoulder, turn towards another
// actor and exact interpolation between clips. The watch supplies the rig.
export const spans={amber:2.3};
class Field extends Stage{
 constructor(ground,length){
  super(ground,length,{clock:clock(length),stills});
  const amber=amberline();
  this.shapes={amber};this.rigs={amber:amber.rig,ferry:amber.rig};
  const p=this.flat(...ridge);this.centre=[p.x,p.z];
 }
 settle(scene){
  for(const part of scene.parts){
   part.kind='amber';part.base=part.look;part.lamps=[];
  }
  super.settle(scene);
  for(const part of scene.parts){
   part.kind='ferry';measure(part);part.kind='amber';
   part.ball.radius+=spans.amber*part.scale-part.reach;
   part.reach=spans.amber*part.scale;
  }
 }
}

const level={0:-.95,21:-.6,26:-.2,33:.5,42:1.6,54:3.2,70:5.6,92:9.4,118:14,150:20,188:28};
const crest=(i,side)=>i>92?30:50+13*sin((i-45)*.277+side*1.9)+7*sin((i-45)*.633+side*.7+1);
// The older platforms keep their own height: the ground dips under each.
const dips=[[.597,-1,14,60,20,-4],[.602,-1,38,84,20,-.4],[.612,-1,16,46,14,-1.2]];
const shape={rough:.45,crest,dips,level};
export function land(course){
 const surface=battleground(course,{...shape,laps,pieces:33}),flat=battleground(course,{...shape,laps:[laps[0],laps[1]+piece],pieces:34});
 channel(surface);channel(flat);
 const rock=survey(course),up=new T.Vector3(0,1,0);
 return {...flat,course,flat,surface,rock,place(q,x,out){
  const n=flat.place(q,x,out),y=q>.669?rock.height(q,x):-1e3;
  if(y<=out.y)return n;
  out.y=y;return up;
 }};
}
export function raise(ground,length){
 const stage=new Field(ground,length);
 stage.play('The Amberline',{from:.401,to:.7045},watch);
 stage.play('The landing',{from:.5452,to:.638},landing);
 stage.play('The wrecks',{from:.401,to:.638},fires);
 return stage;
}

// What of the ground lies deep inside the mountain is never seen. And from the last row to
// the mouth of the mine it needs a small piece more.
function finish(store,stage,ground,course){
 const c=new T.Vector3(),sheet=store.lit.at(-1),keep={at:[],tone:[]},{at,tone}=sheet;
 for(let i=0;i<at.length;i+=9){
  const [q,x]=stage.back((at[i]+at[i+3]+at[i+6])/3,(at[i+2]+at[i+5]+at[i+8])/3,.69,c);
  if((mouth-q)*course.length<62&&abs(x)>74)continue;
  for(let k=0;k<9;k++){keep.at.push(at[i+k]);keep.tone.push(tone[i+k])}
 }
 sheet.at=keep.at;sheet.tone=keep.tone;
 const n=3,cols=[0,21,26,33],turf=[0x804837,0x935a3c].map(store.rgb),dark=store.rgb(0x563c3e),spot=(i,j,side)=>{const q=laps[1]+(mouth-laps[1])*i/n;ground.flat.place(q,side*max(ground.edge(q),cols[j]),c);return c.toArray()};
 for(const side of [-1,1])for(let i=0;i<n;i++){
  for(let j=0;j<3;j++){const p=[spot(i,j,side),spot(i+1,j,side),spot(i+1,j+1,side),spot(i,j+1,side)],t=turf[(i+j)%2];store.face(laps[1],p[0],p[1],p[2],t);store.face(laps[1],p[0],p[2],p[3],t)}
  const a=spot(i,0,side),b=spot(i+1,0,side),drop=([x,y,z])=>[x,y-15,z];store.face(laps[1],a,b,drop(b),dark);store.face(laps[1],a,drop(b),drop(a),dark);
 }
 for(const side of [-1,1])for(let j=0;j<3;j++){const a=spot(n,j,side),b=spot(n,j+1,side),drop=([x,y,z])=>[x,y-6,z];store.face(laps[1],a,b,drop(b),dark);store.face(laps[1],a,drop(b),drop(a),dark)}
}

// The same two draws follow the road from the open basin to the mine.
// Each shadow camera and the rider choose their own run of visible sheets.
function sheets(parent,name,list,paint,receiveShadow){
 const group=new T.Group();
 for(const {at,tone} of list){
  if(!at.length)continue;
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(at,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(tone,3));
  geometry.computeVertexNormals();
  const sheet=new T.Mesh(geometry,paint);sheet.receiveShadow=receiveShadow;group.add(sheet);
 }
 return join(parent,name,[...group.children]);
}
function cover(store,stage,sites){
 for(const [q,x] of pockets){
  const s=new Section(),side=Math.sign(x);
  granite(s,0,0,0,4.8,3.7,q*300);granite(s,4,-.4,1,3.2,2.1,x*2);
  plant(store,stage,q+.001,x+side*5,s,stage.heading(q));sites.push([q+.001,x+side*5,6]);
 }
 for(const [q,x] of wrecks){
  const s=new Section();
  for(let i=0;i<10;i++){
   const p=(j,r,y)=>[cos(j*TAU/10)*r,y,sin(j*TAU/10)*r];
   s.face(0x432f34,[0,.2,0],p(i,6,.65),p(i+1,6,.65));
   s.face(0x713932,p(i,6,.65),p(i+1,6,.65),p(i+.43,8.5,1.5+sin(i*12+x)));
   s.face(0x9b5739,p(i,6,.65),p(i+1,6,.65),p(i+.5,10,-.4));
  }
  plant(store,stage,q,x,s);sites.push([q,x,8]);
 }
}
// The ground and everybody on it know eight lights. Those that no fire needs go to the
// lamps nearest to the lens, so a lamp also shines on the face behind it.
function glimmer(light){
 const n=light.pool.value.length,best=Array.from({length:n+1},()=>({w:0,x:0,y:0,z:0,k:0})),eye=new T.Vector3();
 return {
  begin(at){eye.copy(at);for(const b of best)b.w=0},
  offer(x,y,z,power){
   const w=power/(16+hypot(x-eye.x,y-eye.y,z-eye.z)),last=best[n];
   if(w<=last.w)return;
   last.w=w;last.x=x;last.y=y;last.z=z;last.k=power;
   for(let i=n;i>0&&best[i].w>best[i-1].w;i--){const b=best[i];best[i]=best[i-1];best[i-1]=b}
  },
  end(strength){
   const pool=light.pool.value,tint=light.tint.value;let free=0;
   for(const t of tint)if(t.r+t.g+t.b<.002)free++;
   // Whoever comes in next stands in for the last one without a jump.
   const next=best[free].w;
   for(let i=0,j=0;i<n;i++)if(tint[i].r+tint[i].g+tint[i].b<.002){
    const b=best[j++];
    if(!b.w)continue;
    const k=strength*b.k*soft((b.w-next)/(.25*b.w));
    pool[i].set(b.x,b.y-4.4,b.z,17);tint[i].setRGB(warm[0]*k,.86*warm[1]*k,.7*warm[2]*k);
   }
  }
 };
}

// --- the light itself ------------------------------------------------------------------------------

// A low curtain that stands on the ground all the way round and runs over hill and road.
function curtain(parent,stage,ground){
 const n=120,steps=22,stride=20,heights=new Float32Array((n+1)*steps),p=new T.Vector3(),c=new T.Vector3(),[cx,cz]=stage.centre,home=stage.flat(...ridge).y;
 for(let i=0;i<=n;i++){
  let q=ridge[0];
  for(let j=0;j<steps;j++){const a=i/n*TAU,wx=cx+sin(a)*j*stride,wz=cz+cos(a)*j*stride,[q1,x]=stage.back(wx,wz,q,c);q=max(laps[0],min(laps[1],q1));ground.place(q,x,p);heights[i*steps+j]=abs(x)<ground.edge(q)?stage.flat(q,x,c).y:p.y}
 }
 const geometry=new T.BufferGeometry(),position=new Float32Array((n+1)*9),fade=new Float32Array((n+1)*6),index=[];
 for(let i=0;i<=n;i++)for(let r=0;r<3;r++){fade[(i*3+r)*2]=i/n;fade[(i*3+r)*2+1]=r/2;if(i<n&&r<2){const a=i*3+r;index.push(a,a+3,a+1,a+1,a+3,a+4)}}
 geometry.setAttribute('position',new T.BufferAttribute(position,3).setUsage(T.DynamicDrawUsage));geometry.setAttribute('at',new T.BufferAttribute(fade,2));geometry.setIndex(index);
 const uniforms={burn:flareValue,power:{value:0},run:{value:0}};
 const mesh=new T.Mesh(geometry,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,premultipliedAlpha:true,
  vertexShader:`attribute vec2 at;varying vec2 v;varying float near;
void main(){v=at;vec4 mv=modelViewMatrix*vec4(position,1.);near=smoothstep(4.,26.,length(mv.xyz));gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform float burn,power,run;varying vec2 v;varying float near;
float hash(float n){return fract(sin(n*91.345)*47453.5453);}
float ripple(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(hash(i),hash(i+1.),f);}
void main(){
 // Tongues of different height, hard at the foot and frayed at the top.
 float tall=.38+.42*ripple(v.x*170.)+.2*ripple(v.x*53.+run*.02),y=clamp(v.y/max(tall,.05),0.,1.);
 float k=pow(1.-y,2.4)*power*near;
 vec3 c=mix(vec3(1.,.62,.24),vec3(1.,.93,.74),pow(1.-y,5.));
 gl_FragColor=vec4(c*k*burn,k*.35);
 #include <colorspace_fragment>
}`}));
 mesh.name='Front of light';mesh.userData.opticalOnly=true;mesh.raycast=()=>{};mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=114;parent.add(mesh);
 const high=(i,r)=>{const f=min(steps-1.001,r/stride),j=floor(f),w=f-j;return heights[i*steps+j]*(1-w)+heights[i*steps+j+1]*w};
 return s=>{
  const r=reach(s),live=s>.35&&r<steps*stride;
  mesh.visible=live;
  if(!live)return;
  uniforms.power.value=soft((s-.35)/.4)*(1-soft((r-250)/170))*1.5;uniforms.run.value=r;
  for(let i=0;i<=n;i++){
   const a=i/n*TAU,x=cx+sin(a)*r,z=cz+cos(a)*r,y=high(i,r),k=i*9,tall=9+r*.055;
   for(let j=0;j<3;j++){position[k+j*3]=x;position[k+j*3+1]=y-1+tall*j*.5;position[k+j*3+2]=z}
  }
  geometry.attributes.position.needsUpdate=true;
 };
}

// When there is anything to see of a crowd of sprites or clods: from the first that is born
// until the last is gone, and a clod stays where it fell. Every such crowd is a draw of its
// own, also in all the seconds in which nothing flies.
const spell=mesh=>{
 const {born,flow,hold,kind}=mesh.geometry.attributes;let from=1e9,to=-1e9;
 for(let i=0;i<(born??kind).count;i++){
  const at=born?born.getW(i):kind.getY(i),life=!born?1e9:flow.getW(i)<0?hold.getX(i):flow.getW(i);
  from=min(from,at);to=max(to,at+life);
 }
 return S=>S>from&&S<to;
};
// How dark it is for the lamps.
const night=p=>.2*ramp(p,.476,.5)+.14*ramp(p,.552,.578)+.66*ramp(p,.6275,.6345);

// Use the common crowd's selective unmake pass. Only somebody actually
// crumbling pays for flakes. The nearest pairs keep their place on Saver.
function company(parent,stage,light){
 const pools={},all=[],shape=stage.shapes.amber;
 const make=(key,level,count,flakes)=>{
  const options=flakes?{wind:[8,5,-4],life:.63,ember:'#cfbaa4',size:.93,crumb:.76,swirl:3.6,rough:.54,flakes}:null;
  const c=crowd(parent,shape[level],count,{name:(flakes?'Dust of the Amberline':'Amberline')+' · '+level,looks:shape.looks,cast:level==='near'&&!flakes,reach:2.3,unmake:options});
  const spent=new T.InstancedBufferAttribute(new Float32Array(count),1).setUsage(T.DynamicDrawUsage);
  c.mesh.geometry.setAttribute('spent',spent);enlight(c.mesh.material,light);
  // With reduced motion nothing hangs in the air: the front stands in the body, without flakes.
  let n=0,still=false;
  const pool={at:c.at,mesh:c.mesh,full:()=>n>=count,begin(held){n=0;still=held;c.begin()},hide:c.hide,
   put(id,clip,u,other,v,blend){if(!c.put(id,clip,u,other,v,blend))return false;n++;return true},
   gone(u){c.gone(u,still)},spent(value){spent.setX(n-1,value)},
   end(){c.end(n);if(n){spent.clearUpdateRanges();spent.addUpdateRange(0,n);spent.needsUpdate=true}}};
  pools[key+level]=pool;all.push(pool);
 };
 const total=stage.scenes[0].parts.length;
 make('amber','near',10,0);make('amber','mid',22,0);make('amber','far',total,0);
 make('looseamber','near',12,124);make('looseamber','mid',20,68);make('looseamber','far',total,24);
 return {pools,all};
}

export function standField(k,{course,group,scene,camera,sky}){
 const ground=land(course),stage=raise(ground,course.length),[guard,fall,fire]=stage.scenes;
 const store=quarry(22,...laps),sites=[];
 for(const part of guard.parts)for(const a of part.list)sites.push([a.q,a.x,1.4]);
 sites.push([.597,-38,25],[.602,-61,26],[.612,-31,18]);
 for(const f of falls)sites.push([f.q,f.x,f.wide+9]);
 const busy=(q,x,room=9)=>sites.some(([a,b,r])=>((a-q)*course.length)**2+(b-x)**2<(room+r)**2);
 layGround(ground.surface,store,earth);banks(store,ground.surface);finish(store,stage,ground,course);
 cover(store,stage,sites);
 const way=city(store,stage);
 sites.push(...savannah(store,stage,busy));
 const old=rest(ground.rock,store);
 const bank=k.node(group,0,0,0,'Sunwell · basin'),live=k.node(group,0,0,0,'Sunwell · company');
 bank.userData.dynamic=live.userData.dynamic=true;
 const {material,uniforms:light}=groundMaterial(),lamp=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});lamp.color=glow;
 const soil=sheets(bank,'Sunwell · granite and grass',store.lit,material,true),panes=sheets(bank,'Sunwell · seams',store.bright,lamp,false);
 panes.mesh.customDepthMaterial=noShadow;
 const steps=old.start(live),rail=tram(live,way),grass=wind(live,stage,busy);
 const {pools,all}=company(live,stage,light),battle=swarm(live,stage),broken=craters(live,stage,material);
 const front=curtain(live,stage,ground),fx=effects(live,stage,light),near=glimmer(light);
 live.children.find(o=>o.name==='Chains on the cantor').removeFromParent();
 fall.rings.push(...ripples(stage));fall.lights.push(...glows(stage));earthen(fall);
 const aloft=stage.scenes.flatMap(one=>one.effects.map(mesh=>[mesh,spell(mesh)]));
 const halo=(x,y,z,size,tone,seed,power)=>{fx.halo(x,y,z,size,tone,seed,power);near.offer(x,y,z,power)};
 const spare=new T.PerspectiveCamera(74,16/9,1,1100),from=new T.Vector3(),to=new T.Vector3();
 const on=stage.clock.at(m.snap),[cx,cz]=stage.centre,waves=[0,1].map(()=>({x:0,z:0,r:-99,power:0}));
 function ringing(S,s){
  let n=0;
  if(s>0&&s<9){
   const a=waves[0],b=waves[1];
   a.x=b.x=cx;a.z=b.z=cz;a.r=reach(s);a.power=1.25*(1-soft((s-2.2)/1.4));
   b.r=22+46*s;b.power=.62*soft((s-.5)/.6)*(1-soft((s-4)/4));return;
  }
  if(fall.live)for(const r of fall.rings){
   const age=S-r.at;
   if(n>1||age<=0||age>=r.life)continue;
   const w=waves[n++];w.x=r.x;w.z=r.z;w.r=age*r.speed;w.power=.5*r.power*min(1,3*(1-age/r.life));
  }
  for(;n<2;n++){waves[n].r=-99;waves[n].power=0}
 }
 bank.visible=live.visible=false;
 function update(t,p){
  const air=scene?.fog?.color??sky?.haze?.value;
  if(air)ground.rock.haze.value=air;
  bank.visible=p>=town.back&&p<.7045;live.visible=p>=.401&&p<.7045;
  soil.show(p<.5615?0:p<.638?9:13,p<.401?10:p<.44?21:22);
  panes.show(0,p<.5615?panes.mesh.userData.starts.length-1:0);
  // At the mountain people lie in its shade already. The tree keeps its shadow on the
  // cliff until the cliff has left the picture.
  pools.ambernear.mesh.castShadow=p<.638;soil.mesh.castShadow=p<.6945;
  if(!live.visible){
   for(const c of all)c.hide();
   fx.hide(stage.scenes);front(-1);steps.group.visible=false;steps.glim.power=0;
   return;
  }
  let i=stills.length-1;while(i>0&&p<stills[i][0])i--;
  const S=t?stage.clock.at(p):stills[i][1],s=t?S-on:-1;
  guard.live=true;fall.live=!!t&&p>=fall.from&&p<fall.to;fire.live=!!t&&p<fire.to;
  rail(t,p);battle(S,t,p);broken.set(p,!t);ringing(S,s);grass(t,p,waves);
  let lens=camera;
  if(!lens){
   lens=spare;
   stage.flat(p-.0036,0,from);stage.flat(p+.0036,0,to);from.y+=6;to.y+=4;
   lens.position.copy(from);lens.lookAt(to);
  }
  const zoom=look(lens),dark=night(p);
  fx.begin(S,t,air,dark);near.begin(lens.position);
  for(const c of all)c.begin(!t);
  // Keep the detailed coats for the front pairs when the whole line
  // comes into view. The figures further back read as silhouettes.
  draw(guard,pools,S,S,lens,p>=.638?zoom*.48:zoom,halo,fx.shade);
  for(const c of all)c.end();
  steps.update(S,t,halo);fx.end(stage.scenes,S,t,lens.position);near.end(.95*dark*dark);
  for(let j=0;j<aloft.length;j++)if(!aloft[j][1](S))aloft[j][0].visible=false;
  front(s);
  if(s>0&&s<4){
   for(const tone of light.ringTone.value)tone.setRGB(...dust);
   light.ring.value[0].set(cx,cz,reach(s),3.4*soft(s/.6)*(1-soft((s-2)/1.6)));
   light.ring.value[1].set(cx,cz,reach(s-.16),1.6*soft((s-.2)/.6)*(1-soft((s-2)/1.6)));
  }
 }
 // Keep the older valley's trees out of the river and transit corridor.
 return {bank,ground,stage,update,busy,glim:steps.glim,
  framed:(q,x)=>q<.5565||q>.6725||x<0&&q>.571&&q<.62,
  holds:q=>q>laps[0]-.004&&q<laps[1],back:q=>q>.5565?74:30,
  high(q,x){ground.place(q,x,from);return from.y-course.point(q,x).p.y}};
}
