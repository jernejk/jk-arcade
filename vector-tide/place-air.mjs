// What is in the air beside the story road: dust, sparks, steam, water, broken glass,
// smoke, flames, snow and petals.
//
// A place lists what happens, once, at the start: “something lands here at story
// distance .0186”. After that every sprite works out by itself, in the shader, where
// it is right now. A jump into the middle of a landing shows the middle of a landing,
// and a thousand sparks cost nothing per frame.
//
//   const air=airs(root,course,{seed:3});
//   air.thud([.0186,31,0],.0186,{size:1.4});            // once, at that story distance
//   air.steam([.031,24,-.6],{from:.02,to:.045});         // for as long as the ride is there
//   air.close(scene);  …  air.set(t,p);
//
// What happens once follows the story. What goes on and on follows the clock, and with
// Reduce Motion that clock stands still.
import * as T from './three.mjs';
import {flareValue} from './tune.mjs';
import {spotText,spotUniforms} from './spots.mjs';
import {rand} from './tracks.mjs';
import {ground,lapTime} from './place-road.mjs';

const {sin,cos,PI,hypot}=Math,TAU=PI*2;
export const tones={stone:[.62,.56,.6],brick:[.6,.4,.36],earth:[.5,.38,.34],soot:[.13,.11,.15],steam:[.86,.9,.98],snow:[.92,.95,1],
 gold:[1,.7,.3],amber:[1,.46,.12],white:[1,.95,.82],ice:[.62,.88,1],blue:[.34,.62,1],rose:[1,.42,.6],teal:[.3,.95,.86],lamp:[1,.82,.5]};
const fog={value:new T.Color(0x5a5678)};
// How much thicker than on a clear evening the air is, right now: in the mine, and in the light
// at the end of a lap. Smoke that is not in front of the haze has to be inside it. Whoever draws asks at that moment:
// the world grades its air after everything has been moved.
let mist=null;
export const veil={get value(){return Math.max(0,(mist?.density??0)-.0026)}},uniforms={S:{value:0},t:{value:0},tall:{value:800},haze:fog,veil,burn:flareValue,...spotUniforms};

// born xyz and second, flow xyz and life (below zero: again and again), form: size,
// last size, fall (below zero: drag), seed. tint: colour, and how dense or what kind.
const flight=`
attribute vec4 born,flow,form,tint;attribute float hold;
uniform float S,t;
float aged(out float there){
 float s=S-born.w,life=abs(flow.w);
 if(flow.w<0.){there=smoothstep(0.,.8,s)*(1.-smoothstep(hold-.8,hold,s));return fract(t/life+form.w);}
 float a=s/life;there=step(0.,a)*step(a,1.);return a;
}
vec3 moved(float sec,float wind){
 vec3 p=born.xyz;
 if(form.z<0.)p+=flow.xyz*(1.-exp(form.z*sec))/-form.z+vec3(1.,.12,.6)*wind*sec*min(1.,sec*.5);
 else p+=flow.xyz*sec-vec3(0.,.5*form.z*sec*sec,0.);
 return p;
}`;
export const grain=`
float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float noise(vec2 p){vec2 j=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(j),hash(j+vec2(1,0)),f.x),mix(hash(j+vec2(0,1)),hash(j+vec2(1)),f.x),f.y);}`;
// Clear shapes in two tones, bright on top and dark below, that fray into nothing.
// Whatever shines near by (an engine, a bolt, a forge) lights them.
const dustPaint=uniforms=>new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
 vertexShader:flight+spotText+`
uniform float veil;varying vec2 at,flat_;varying vec4 tone;varying vec3 lamp;varying float far,above,puff,age,lip;
void main(){
 float there,a=aged(there);
 if(there<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
 float sec=a*abs(flow.w),size=mix(form.x,form.y,1.-(1.-a)*(1.-a)),turn=form.w*41.+(form.w-.5)*1.2*a;
 vec3 centre=moved(sec,1.);
 vec4 mv=viewMatrix*vec4(centre,1.);
 float d=length(mv.xyz),c=cos(turn),s=sin(turn);
 float dense=tint.w*smoothstep(0.,.08,a)*(1.-smoothstep(.5,1.,a))*there*smoothstep(3.+size,9.+size*2.2,d)*exp(-pow(d*veil,2.));
 // What nobody can see is not painted either: in thick air that would be a whole screen of nothing, many times over.
 if(dense<.004){gl_Position=vec4(2.,2.,2.,1.);return;}
 mv.xy+=position.xy*size;
 at=vec2(position.x*c-position.y*s,position.x*s+position.y*c);flat_=position.xy;
 vec3 world=centre+(vec4(position.xy*size,0.,0.)*viewMatrix).xyz;
 above=(world.y-born.y+form.x*.45)/size+(flow.w<0.?1.:0.);puff=form.w;age=a;
 lip=clamp(.4/size,.04,.2);
 lamp=spotsAt(centre+vec3(0.,size*.4,0.),normalize(vec3(.1,1.,.1)));
 tone=vec4(tint.rgb,dense);
 far=1.-exp(-pow(d*.0021,2.));
 gl_Position=projectionMatrix*mv;
}`,
 fragmentShader:`
uniform vec3 haze;varying vec2 at,flat_;varying vec4 tone;varying vec3 lamp;varying float far,above,puff,age,lip;`+grain+`
void main(){
 float r=length(at);
 if(r>1.)discard;
 float n=noise(at*1.55+puff*37.)*.72+noise(at*3.7-puff*19.)*.28,k=atan(at.y,at.x+1e-5);
 float lobes=.5+.5*abs(sin(k*2.5+puff*23.));
 float edge=r*(1.22-.26*lobes)+(n-.5)*.55+.8*age*age*age;
 float body=(1.-smoothstep(.86-lip,.86,edge))*smoothstep(0.,.26,above);
 float top=smoothstep(-lip,lip*1.3,flat_.y*.75+flat_.x*.22-.05+(n-.5)*1.1+.12*lobes);
 vec3 air=mix(vec3(1.),haze/max(.02,dot(haze,vec3(.34,.36,.3))),.42);
 vec3 c=tone.rgb*air*mix(.42,1.,top)*(.7+.45*fract(puff*7.3))+lamp*(tone.rgb+.12)*mix(.35,1.1,top);
 c=mix(c,haze,.08+.72*far);
 gl_FragColor=vec4(c,tone.a*body*(1.-.4*far));
 #include <colorspace_fragment>
}`});
// Kinds: 0 a flash, 1 a streak as long as it is fast, 2 a flame on its foot, 3 a small
// ember, 4 a lamp, 5 a glow, 6 a star, 7 a flake or a petal, 8 a splinter of glass.
const glowPaint=uniforms=>new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,premultipliedAlpha:true,
 vertexShader:flight+`
uniform float tall,veil;varying vec2 at;varying vec4 tone;varying float kind,seed;
void main(){
 float there,a=aged(there);
 if(there<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
 kind=tint.w;seed=form.w;
 float sec=a*abs(flow.w),size=mix(form.x,form.y,a),fade=1.-a;
 vec3 centre=moved(sec,kind>6.5&&kind<7.5?0.:.6);
 if(kind>6.5&&kind<7.5)centre+=vec3(sin(a*9.+seed*40.),0.,cos(a*7.+seed*23.))*min(1.6,abs(flow.w)*.16);
 vec4 mv=viewMatrix*vec4(centre,1.);
 float d=length(mv.xyz),px=2.*d/(projectionMatrix[1][1]*tall);
 at=position.xy;
 if(kind>.5&&kind<1.5){
  vec3 go=form.z<0.?flow.xyz*exp(form.z*sec):flow.xyz-vec3(0.,form.z*sec,0.);
  vec2 way=(viewMatrix*vec4(go,0.)).xy;float speed=length(way);way=speed>.01?way/speed:vec2(0.,1.);
  float w=max(size,px*.8);
  // Turned, never mirrored: a mirrored square shows its back, and nobody draws that.
  mv.xy+=way*position.y*(w+speed*.04)+vec2(way.y,-way.x)*position.x*w;
 }else if(kind>1.5&&kind<2.5){
  fade=smoothstep(0.,.16,a)*pow(max(0.,1.-a),.7);
  mv.xy+=vec2(position.x*size*.55,(position.y*.5+.5)*size*1.5);
 }else if(kind>5.5&&kind<6.5){
  float s=sin(seed*6.3),c=cos(seed*6.3);
  fade=1.-a*a;at=vec2(at.x*c-at.y*s,at.x*s+at.y*c);
  mv.xy+=position.xy*max(size,px*2.5);
 }else if(kind>6.5){
  // It turns over as it falls, and catches the light twice a second at most.
  float s=sin(seed*50.+sec*2.1),c=cos(seed*50.+sec*2.1),flip=kind>7.5?.35+.65*abs(cos(seed*31.+sec*5.)):.55+.45*abs(cos(seed*31.+sec*1.7));
  fade=smoothstep(0.,.08,a)*(1.-smoothstep(.86,1.,a))*(kind>7.5?.35+.65*pow(abs(cos(seed*17.+sec*5.)),3.):1.);
  vec2 q=position.xy*vec2(1.,flip)*max(size,px*1.1);
  mv.xy+=vec2(q.x*c-q.y*s,q.x*s+q.y*c);
 }else{
  if(kind>3.5)fade=smoothstep(0.,.08,a)*(1.-smoothstep(.8,1.,a));else fade*=fade;
  if(kind>3.5&&flow.w<0.)fade=1.;
  mv.xy+=position.xy*max(size,px*1.6);
 }
 tone=vec4(tint.rgb,there*fade*exp(-pow(d*.0016,2.)-pow(d*veil*.7,2.)));
 gl_Position=projectionMatrix*mv;
}`,
 fragmentShader:`
uniform float t,burn;varying vec2 at;varying vec4 tone;varying float kind,seed;`+grain+`
vec4 shone(vec3 c,float a,float hide){return vec4(c*pow(max(a,0.),2.3),min(1.,max(a,0.))*hide);}
void main(){
 float r=length(at),k,hide;vec3 c=tone.rgb;
 if(kind>1.5&&kind<2.5){
  vec2 p=vec2(at.x,at.y*.5+.5);
  float n=noise(vec2(p.x*2.2+seed*31.,p.y*2.6-t*1.9+seed*17.));
  float w=(1.-p.y)*.8*smoothstep(0.,.12,p.y)+.05,edge=abs(p.x+(n-.5)*.9*p.y);
  k=(1.-smoothstep(w*.62,w,edge))*(1.-smoothstep(.62,.9,p.y+(n-.5)*.5));
  float heart=(1.-smoothstep(w*.3,w*.62,edge))*(1.-smoothstep(.26,.5,p.y+(n-.5)*.4));
  c=mix(c,vec3(1.,.5,.1)*1.7,heart);k*=.94;hide=.9;
 }else if(kind>.5&&kind<1.5){k=pow(max(0.,1.-r),1.2)*1.5;hide=.8;}
 else if(kind>5.5&&kind<6.5){float f=max(0.,1.-r);k=min(1.4,f*exp(-abs(at.x*at.y)*85.)*1.7+pow(f,7.)*2.);c=mix(c,vec3(1.,.97,.9),f*f);hide=.7;}
 else if(kind>6.5){ // no light of its own, or only what it mirrors
  k=1.-smoothstep(.72,.95,abs(at.x)+abs(at.y)*(kind>7.5?.7:.95));
  gl_FragColor=vec4(c*k*tone.a*(kind>7.5?burn:1.),k*tone.a);
  #include <colorspace_fragment>
  return;
 }else{
  float f=max(0.,1.-r),hard=kind>3.5&&kind<4.5?1.:0.,glow=kind>4.5?1.:0.,core=hard*(1.-smoothstep(.12,.34,r));
  k=f*f*mix(1.,f,glow)*(.9+.35*hard)+core;
  c=mix(c,vec3(1.,.96,.86),(1.-smoothstep(.05,.42,r))*.8*(1.-glow));
  hide=mix(mix(.6,.95,core),.22,glow);
 }
 gl_FragColor=shone(c*burn,tone.a*k,hide);
 #include <colorspace_fragment>
}`});

// When any of them is in the air, as seconds of the story: [from,to, from,to, …]. In between
// there is nothing to draw, and nothing is drawn.
function airborne(list){
 const all=[],out=[];
 for(let i=0;i<list.length;i+=17)all.push([list[i+3],list[i+3]+(list[i+7]<0?list[i+16]:list[i+7])]);
 for(const [from,to] of all.sort((a,b)=>a[0]-b[0]))if(out.length&&from<=out.at(-1))out[out.length-1]=Math.max(out.at(-1),to);else out.push(from,to);
 return out;
}
const quad=new T.PlaneGeometry(2,2);
let paints;
function sprites(parent,list,paint,name,order){
 if(!list.length)return null;
 const geometry=new T.InstancedBufferGeometry(),buffer=new T.InstancedInterleavedBuffer(new Float32Array(list),17);
 geometry.index=quad.index;geometry.setAttribute('position',quad.attributes.position);
 for(const [i,key] of ['born','flow','form','tint'].entries())geometry.setAttribute(key,new T.InterleavedBufferAttribute(buffer,4,i*4));
 geometry.setAttribute('hold',new T.InterleavedBufferAttribute(buffer,1,16));
 geometry.instanceCount=list.length/17;
 const mesh=new T.Mesh(geometry,paint);
 mesh.name=name;mesh.renderOrder=order;mesh.frustumCulled=false;mesh.raycast=()=>{};
 mesh.userData.opticalOnly=mesh.userData.dynamic=true;mesh.userData.airborne=airborne(list);parent.add(mesh);
 return mesh;
}
function drawn(mesh,S){
 const {airborne}=mesh.userData;let i=0;
 while(i<airborne.length&&S>airborne[i+1])i+=2;
 mesh.visible=i<airborne.length&&S>=airborne[i];
}

// With `warp` this air has a story clock of its own: given the story distance, it answers
// with the one that its sparks should think it is. That is how a blow can be held.
export function airs(parent,course,{seed=5,name=parent.name,warp=null}={}){
 const own=warp?{...uniforms,S:{value:0}}:uniforms;
 const next=rand(seed*7919+13),dust=[],glow=[],spread=(a=1)=>(next()-.5)*2*a;
 const spot=at=>Array.isArray(at)?ground(course,...at):at,when=p=>p*lapTime;
 const add=(list,x,y,z,at,vx,vy,vz,life,s0,s1,fall,rgb,w,hold=0,phase=next())=>list.push(x,y,z,at,vx,vy,vz,life,s0,s1,fall,phase,rgb[0],rgb[1],rgb[2],w,hold);
 // Puffs that roll outwards along the ground.
 function ring({x,y,z},at,n,speed,size,grow,life,rgb,dense){
  const turn=next()*TAU;
  for(let i=0;i<n;i++){
   const a=turn+(i+spread(.4))/n*TAU,v=speed*(.6+.7*next()),r=size*.5;
   add(dust,x+cos(a)*r,y+size*.4,z+sin(a)*r,at+next()*.06,cos(a)*v,speed*.14*next(),sin(a)*v,life*(.7+.6*next()),size*(.7+.5*next()),grow*(.7+.6*next()),-1.7,rgb,dense);
  }
 }
 const kit={
  meshes:[],
  // --- once, at story distance `at`
  thud(where,at,{size=1,n=9,rgb=tones.stone,dense=.8,chips=7,late=0}={}){
   const p=spot(where),s=when(at)+late;
   ring(p,s,n,6*Math.sqrt(size),1.3*size,4.4*size,2.1,rgb,dense);
   for(let i=0;i<chips;i++){const a=next()*TAU,v=(3+6*next())*Math.sqrt(size);add(glow,p.x,p.y+.3,p.z,s,cos(a)*v,(5+6*next())*Math.sqrt(size),sin(a)*v,.9+.6*next(),.16*size,.12*size,17,rgb.map(c=>c*.34),7)}
  },
  // The front of a blast. It sets out from a circle round `where`, between two directions, and slows down as it goes.
  wave(where,at,{reach=20,n=20,speed=60,drag=.6,size=5,last=24,life=3,rgb=tones.stone,dense=.8,lift=.1,from=0,to=TAU,late=0}={}){
   const p=spot(where),s=when(at)+late;
   for(let i=0;i<n;i++){
    const a=from+(to-from)*(i+.5+spread(.45))/n,v=speed*(.84+.28*next());
    add(dust,p.x+cos(a)*reach,p.y+size*.5*next(),p.z+sin(a)*reach,s+.1*next(),cos(a)*v,v*lift*(.4+next()),sin(a)*v,life*(.8+.4*next()),size*(.7+.6*next()),last*(.7+.6*next()),-drag,rgb,dense);
   }
  },
  // And what goes straight up.
  plume(where,at,{wide=8,n=10,speed=40,drag=.7,size=5,last=20,life=4,rgb=tones.stone,dense=.8,late=0}={}){
   const p=spot(where),s=when(at)+late;
   for(let i=0;i<n;i++){
    const a=next()*TAU,r=wide*Math.sqrt(next()),v=speed*(.35+.75*(i+next())/n);
    add(dust,p.x+cos(a)*r,p.y,p.z+sin(a)*r,s+.16*next(),cos(a)*r*.22,v,sin(a)*r*.22,life*(.75+.4*next()),size*(.7+.6*next()),last*(.7+.6*next()),-drag,rgb,dense);
   }
  },
  puff(where,at,{size=1,n=4,rgb=tones.stone,dense=.7,rise=1.4,life=2,late=0,wide=1}={}){
   const p=spot(where),s=when(at)+late;
   for(let i=0;i<n;i++)add(dust,p.x+spread(wide*size),p.y+next()*size,p.z+spread(wide*size),s+.12*next(),spread(1.6)*size,rise*(.5+next())*size,spread(1.6)*size,life*(.7+.6*next()),.8*size,3.2*size,-.9,rgb,dense);
  },
  // With `way` they fly off to that side, as they do from a wall or a shield.
  sparks(where,at,{n=16,speed=13,rgb=tones.gold,size=.12,fall=16,life=.7,flash=2.4,late=0,up=.25,way=[0,0,0]}={}){
   const p=spot(where),s=when(at)+late;
   if(flash)add(glow,p.x,p.y,p.z,s,0,0,0,.34,flash,flash*.6,0,rgb,6);
   for(let i=0;i<n;i++){
    const a=next()*TAU,b=spread(.9)+.2,v=speed*(.4+.8*next());
    add(glow,p.x,p.y,p.z,s,cos(a)*cos(b)*v+way[0]*speed,sin(b)*v+(up+way[1])*speed,sin(a)*cos(b)*v+way[2]*speed,life*(.5+.9*next()),size,size*.4,fall,rgb,1);
   }
  },
  // Water that somebody has only just turned on: it grows out of the nozzle.
  squirt(where,way,{from,to,n=50,size=.4,span=2,wide=.05,rgb=[.62,.8,1]}){
   const p=spot(where),v=hypot(...way);
   for(let i=0;i<n;i++)add(glow,p.x,p.y,p.z,when(from+(to-from)*i/n),way[0]+spread(v*wide),way[1]+spread(v*wide),way[2]+spread(v*wide),span*(.92+.16*next()),size*.7,size*2,9.8,rgb,1);
  },
  flash(where,at,{size=5,life=.6,rgb=tones.white,last=size*1.4,late=0}={}){const p=spot(where);add(glow,p.x,p.y,p.z,when(at)+late,0,0,0,life,size,last,0,rgb,0)},
  // A window that comes down: splinters that turn over and catch the light. `yaw` is
  // where the wall looks, `out` how hard they fly off it.
  glass(where,at,{n=40,wide=6,high=5,deep=1,rgb=tones.ice,out=2,yaw=0,size=.26,life=1.9,late=0}={}){
   const p=spot(where),s=when(at)+late,c=cos(yaw),e=sin(yaw);
   for(let i=0;i<n;i++){
    const w=spread(wide/2),d=spread(deep),v=out*(.3+next());
    add(glow,p.x+w*c+d*e,p.y+spread(high/2),p.z-w*e+d*c,s+next()*.25,v*e+spread(1.8),.4*out+spread(1.6),v*c+spread(1.8),life*(.6+.5*next()),size*(.5+next()),size*.5,9.5,rgb,8);
   }
  },
  // Paper that a blow throws into the air. It loses its speed and sails on with the wind.
  scatter(where,at,{n=24,speed=16,up=.7,rgb=[.95,.91,.84],mixed=null,size=.36,life=4,wide=2,late=0}={}){
   const p=spot(where),s=when(at)+late;
   for(let i=0;i<n;i++){const a=next()*TAU,v=speed*(.3+.9*next());add(glow,p.x+spread(wide),p.y+.4*next(),p.z+spread(wide),s+.15*next(),cos(a)*v,speed*up*(.4+.8*next()),sin(a)*v,life*(.6+.7*next()),size*(.6+.8*next()),size*.8,-1.1,mixed?mixed[Math.floor(next()*mixed.length)]:rgb,7)}
  },
  // Something heavy that drops from `where` for `span` seconds, with its own dust.
  streak(where,to,at,{span=1.2,size=.5,rgb=tones.stone,late=0,n=5}={}){
   const p=spot(where),q=spot(to),s=when(at)+late,g=9;
   for(let i=0;i<n;i++)add(dust,p.x,p.y,p.z,s+i*.05,(q.x-p.x)/span,(q.y-p.y)/span+.5*g*span,(q.z-p.z)/span,span,size*(1-i/n*.6),size*(1.3-i/n*.5),g,rgb,.8);
  },
  // --- again and again while the ride is between `from` and `to`
  steam(where,{from=-1,to=9,size=1,n=5,rise=2.2,rgb=tones.steam,dense=.34,life=3.4,lean=0}={}){
   const p=spot(where),s=when(from),hold=when(to)-s;
   for(let i=0;i<n;i++)add(dust,p.x+spread(.2*size),p.y,p.z+spread(.2*size),s,spread(.4)+lean,rise*(.8+.5*next())*size,spread(.4),-life*(.85+.3*next()),.45*size,2.5*size,-.18,rgb,dense,hold,(i+next()*.4)/n);
  },
  smoke(where,o={}){kit.steam(where,{rgb:tones.soot,dense:.62,size:1.6,rise:2.4,life:4.6,n:6,...o})},
  // Dust that streams off an edge, or rolls over the ground, along a line.
  drift(a,b,{from=-1,to=9,n=12,size=1.2,go=[0,1,0],rgb=tones.stone,dense=.45,life=3}={}){
   const p=spot(a),q=spot(b),s=when(from),hold=when(to)-s;
   for(let i=0;i<n;i++){const w=(i+next())/n;add(dust,p.x+(q.x-p.x)*w,p.y+(q.y-p.y)*w,p.z+(q.z-p.z)*w,s,go[0]*(.6+.8*next())+spread(.5),go[1]*(.6+.8*next()),go[2]*(.6+.8*next())+spread(.5),-life*(.7+.6*next()),.7*size,2.8*size,-.3,rgb,dense,hold)}
  },
  fire(where,{from=-1,to=9,size=1,smoke=true,n=5}={}){
   const p=spot(where),s=when(from),hold=when(to)-s;
   for(let i=0;i<n;i++){const w=i/n,r=.9*size*Math.sqrt(w);add(glow,p.x+cos(i*2.4)*r,p.y-.1*size,p.z+sin(i*2.4)*r,s,0,.5,0,-(.8+.5*next()),(1.9-.9*w+.4*next())*size,(1.1-.5*w)*size,0,[1,.3,.05],2,hold)}
   add(glow,p.x,p.y+.9*size,p.z,s,0,0,0,-3,5*size,5.2*size,0,[.3,.105,.025],5,hold);
   for(let i=0;i<4;i++)add(glow,p.x+spread(.8*size),p.y+.6*size,p.z+spread(.8*size),s,spread(.6)+.6,2.4+1.8*next(),spread(.6),-(1.5+1.3*next()),.08*size,.03,-.3,tones.gold,3,hold);
   if(smoke)kit.smoke({x:p.x,y:p.y+1.4*size,z:p.z},{from,to,size:.9*size,n:4});
  },
  // A grinder, a welder, a wire that hangs in a puddle.
  shower(where,{from=-1,to=9,n=12,speed=7,way=[0,0,0],rgb=tones.gold,size=.09,life=.7,star=1.6}={}){
   const p=spot(where),s=when(from),hold=when(to)-s;
   if(star)add(glow,p.x,p.y,p.z,s,0,0,0,-3,star,star,0,rgb,5,hold);
   for(let i=0;i<n;i++){const a=next()*TAU,v=speed*(.4+.8*next());add(glow,p.x,p.y,p.z,s,way[0]*speed+cos(a)*v*.6,way[1]*speed+2+3*next(),way[2]*speed+sin(a)*v*.6,-life*(.6+.8*next()),size,size*.4,14,rgb,1,hold)}
  },
  // A hammer that comes down every so many seconds, `hit` into its swing: sparks fly
  // at the blow and are on the ground before the next one.
  blows(where,{from=-1,to=9,every=1.5,hit=.55,n=10,speed=9,rgb=tones.gold,size=.1}={}){
   const p=spot(where),s=when(from),hold=when(to)-s;
   for(let i=0;i<n;i++){const a=next()*TAU,v=speed*(.4+.8*next());add(glow,p.x,p.y,p.z,s,cos(a)*v*.7,3+5*next(),sin(a)*v*.7,-every,size,size*.3,19,rgb,1,hold,1-hit)}
   add(glow,p.x,p.y,p.z,s,0,0,0,-every,1.9,.7,0,rgb,0,hold,1-hit);
  },
  // Water under pressure: a white jet that arches over and comes down as spray.
  jet(where,way,{from=-1,to=9,n=26,size=.3,life=1.5,wide=.12,rgb=[.62,.78,1],mist=true}={}){
   const p=spot(where),s=when(from),hold=when(to)-s,v=hypot(...way);
   for(let i=0;i<n;i++)add(glow,p.x,p.y,p.z,s,way[0]+spread(v*wide),way[1]+spread(v*wide),way[2]+spread(v*wide),-life*(.85+.3*next()),size*.6,size*1.7,9.8,rgb,1,hold,(i+next())/n);
   if(mist)for(let i=0;i<5;i++)add(dust,p.x+way[0]*life*.7+spread(1.5),p.y,p.z+way[2]*life*.7+spread(1.5),s,spread(1),1+next(),spread(1),-(1.6+next()),.9,3.4,-.6,tones.steam,.32,hold);
  },
  // Snow, ash, petals or paper, slowly down through a box of air beside the road.
  fall([p0,p1],[x0,x1],[h0,h1],{from=-1,to=9,n=60,rgb=tones.snow,size=.16,speed=1.5,mixed=null}={}){
   const s=when(from),hold=when(to)-s;
   for(let i=0;i<n;i++){
    const q=ground(course,p0+(p1-p0)*next(),x0+(x1-x0)*next(),h1),life=(h1-h0)/speed*(.8+.4*next());
    add(glow,q.x,q.y,q.z,s,.5+spread(.5),-(h1-h0)/life,.3+spread(.5),-life,size*(.6+.8*next()),size,0,mixed?mixed[Math.floor(next()*mixed.length)]:rgb,7,hold);
   }
  },
  // Paper, hats and leaves that something far away pulls out of the street, from the
  // line a to b. They come `reach` of the way to `goal`.
  pull(a,b,goal,{from=-1,to=9,n=24,rgb=[.92,.88,.8],mixed=null,size=.3,life=4,reach=.6,wide=2}={}){
   const p=spot(a),q=spot(b),g=spot(goal),s=when(from),hold=when(to)-s;
   for(let i=0;i<n;i++){
    const w=next(),x=p.x+(q.x-p.x)*w+spread(wide),y=p.y+(q.y-p.y)*w+next()*wide,z=p.z+(q.z-p.z)*w+spread(wide),k=reach*(.6+.7*next())/life;
    add(glow,x,y,z,s,(g.x-x)*k,(g.y-y)*k,(g.z-z)*k,-life*(.8+.4*next()),size*(.6+.8*next()),size*.6,0,mixed?mixed[Math.floor(next()*mixed.length)]:rgb,7,hold);
   }
  },
  // Small warm lights that rise and go out: embers, or the hope of a crowd.
  motes([p0,p1],[x0,x1],h,{from=-1,to=9,n=24,rgb=tones.lamp,size=.16,rise=1.2,life=6}={}){
   const s=when(from),hold=when(to)-s;
   for(let i=0;i<n;i++){const q=ground(course,p0+(p1-p0)*next(),x0+(x1-x0)*next(),h);add(glow,q.x,q.y,q.z,s,spread(.5),rise*(.6+.8*next()),spread(.5),-life*(.7+.6*next()),size,size*.5,-.05,rgb,3,hold)}
  },
  // A lamp or a soft light that stays. `size` is its radius in metres.
  lamp(where,{from=-1,to=9,size=1.6,rgb=tones.lamp,soft=false}={}){const p=spot(where),s=when(from);add(glow,p.x,p.y,p.z,s,0,0,0,-3,size,size,0,rgb,soft?5:4,when(to)-s)},
  close(scene){
   paints??=[dustPaint(uniforms),glowPaint(uniforms)];
   const [dusty,bright]=warp?[dustPaint(own),glowPaint(own)]:paints;
   if(scene?.fog){fog.value=scene.fog.color;mist=scene.fog}
   kit.meshes=[sprites(parent,dust,dusty,name+' · dust',109),sprites(parent,glow,bright,name+' · sparks',112)].filter(Boolean);
   kit.count=(dust.length+glow.length)/17;
  },
  set(t,p){
   const S=own.S.value=(warp?warp(p):p)*lapTime;
   uniforms.t.value=t;uniforms.tall.value=typeof innerHeight==='number'?innerHeight:800;
   for(const mesh of kit.meshes)drawn(mesh,S);
  }
 };
 return kit;
}
