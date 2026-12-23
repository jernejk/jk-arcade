// Dust, sparks, lantern shells, small fires, clods of earth, chains and light.
//
// A scene lists what happens: “a shell leaves here at 12.4 and lands there”.
// That list is turned into sprites once, at the start. After that every sprite
// works out by itself, in the shader, where it is at this second of the ride.
// So a seek lands in the middle of an explosion as well as before it, and a
// thousand sparks cost no work per frame.
import * as T from './three.mjs';
import {Section} from './city-geometry.mjs';
import {spot as beam} from './spots.mjs';
import {flareValue,glowValue} from './tune.mjs';
import {rand} from './tracks.mjs';
import {pools,sweeping,swept} from './war-ground.mjs';
import {act,bone,clamp,note,pose,soft,TAU} from './war-field.mjs';

const {sin,cos,max,min,abs,sqrt,PI}=Math;
const dusk=[.5,.36,.33],ash=[.13,.1,.13],gold=[1,.7,.3],amber=[1,.46,.12],white=[1,.94,.78];
// What the shaders of one battle know: its second, the wall clock, how many pixels tall the
// picture is, the haze and how dark it is. There may be another battle on the same page, with an
// hour of its own, so each has a set for itself. Only what belongs to the quality mode is shared:
// `burn` is how strong light may be that is drawn over the picture, `lamp` how hot a self-lit
// surface is: above 1 it blooms by itself.
const weather=()=>({S:{value:0},t:{value:0},tall:{value:800},haze:{value:new T.Color(0x5a4456)},burn:flareValue,lamp:glowValue,night:{value:0}});
// Light is added to the picture, and alpha says how much of what is behind it
// goes away. Pure addition turns every flame white in front of lit dust. `a` is
// a strength as the eye sees it, so it is put back into linear light here.
export const glare=`
vec4 shone(vec3 c,float a,float hide){return vec4(c*pow(max(a,0.),2.3),min(1.,max(a,0.))*hide);}`;
const flight=`
attribute vec4 born,flow,form,tint;attribute float hold;
uniform float S,t;
// Age from 0 to 1, and how much of it is there. A loop runs on the wall clock
// for as long as the ride is in its stretch.
float aged(out float there){
 float s=S-born.w,life=abs(flow.w);
 if(flow.w<0.){there=smoothstep(0.,.9,s)*(1.-smoothstep(hold-.9,hold,s));return fract(t/life+form.w);}
 float a=s/life;there=step(0.,a)*step(a,1.);return a;
}
vec3 moved(float sec){
 vec3 p=born.xyz;
 if(form.z<0.)p+=flow.xyz*(1.-exp(form.z*sec))/-form.z+vec3(1.1,.12,.7)*sec*min(1.,sec*.5);
 else p+=flow.xyz*sec-vec3(0.,.5*form.z*sec*sec,0.);
 return p;
}`;
const grain=`
float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float noise(vec2 p){vec2 j=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(j),hash(j+vec2(1,0)),f.x),mix(hash(j+vec2(0,1)),hash(j+vec2(1)),f.x),f.y);}`;
// Dust is drawn like everything else here: a clear shape in two tones, bright on
// top and dark below. It frays into nothing instead of fading. What burns near
// by lights it from the side.
const dustPaint=(uniforms,light)=>new T.ShaderMaterial({uniforms:{...uniforms,pool:light.pool,glim:light.tint},transparent:true,depthWrite:false,
 vertexShader:flight+`
uniform vec4 pool[${pools}];uniform vec3 glim[${pools}];
varying vec2 at,flat_;varying vec4 tone;varying vec3 lamp;varying float far,above,puff,age,lip;
void main(){
 float there,a=aged(there);
 if(there<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
 float sec=a*abs(flow.w),size=mix(form.x,form.y,1.-(1.-a)*(1.-a)),turn=form.w*41.+(form.w-.5)*1.2*a;
 vec3 centre=moved(sec);
 vec4 mv=viewMatrix*vec4(centre,1.);
 float d=length(mv.xyz),c=cos(turn),s=sin(turn);
 mv.xy+=position.xy*size;
 at=vec2(position.x*c-position.y*s,position.x*s+position.y*c);flat_=position.xy;
 vec3 world=centre+(vec4(position.xy*size,0.,0.)*viewMatrix).xyz;
 above=(world.y-born.y+form.x*.45)/size;puff=form.w;age=a;
 // A big cloud has as sharp an edge as a small one.
 lip=clamp(.55/size,.03,.12);
 lamp=vec3(0.);
 for(int i=0;i<${pools};i++){float e=distance(centre,pool[i].xyz)/(pool[i].w*1.2),k=max(0.,1.-e*e);lamp+=glim[i]*k*k;}
 // Dust thins out in front of the eye. A big billow does so from further away,
 // so that what lies in it comes out as the rider passes.
 tone=vec4(tint.rgb,tint.w*smoothstep(0.,.08,a)*(1.-smoothstep(.55,1.,a))*there*smoothstep(3.+max(0.,size-6.)*1.4,12.+size*.6+max(0.,size-6.)*3.,d));
 far=1.-exp(-pow(d*.0021,2.));
 gl_Position=projectionMatrix*mv;
}`,
 fragmentShader:`
uniform vec3 haze;uniform float night;varying vec2 at,flat_;varying vec4 tone;varying vec3 lamp;varying float far,above,puff,age,lip;`+grain+`
void main(){
 float r=length(at);
 if(r>1.)discard;
 // Round lobes on a round body: the edge of a cloud, not of a mist.
 float n=noise(at*1.55+puff*37.)*.72+noise(at*3.7-puff*19.)*.28,k=atan(at.y,at.x+1e-5);
 // In the middle of a cloud there are none, or a star shows there.
 float lobes=.5+.5*mix(.64,abs(sin(k*2.5+puff*23.)),smoothstep(.12,.55,r));
 float edge=r*(1.22-.26*lobes)+(n-.5)*.55+.8*age*age*age;
 float body=(1.-smoothstep(.86-lip,.86,edge))*smoothstep(0.,.26,above);
 float top=smoothstep(-lip,lip*1.3,flat_.y*.75+flat_.x*.22-.05+(n-.5)*1.1+.12*lobes);
 // The hour of the day is in the haze. Each billow has a tone of its own, or
 // many of them together turn into one flat wall.
 vec3 air=mix(vec3(1.),haze/max(.02,dot(haze,vec3(.34,.36,.3))),.42);
 vec3 c=tone.rgb*air*mix(.4,1.02,top)*(.66+.5*fract(puff*7.3))*mix(1.,.3,night)+lamp*(tone.rgb+.12)*mix(.35,1.1,top);
 c=mix(c,haze,.1+.72*far);
 gl_FragColor=vec4(c,tone.a*body*(1.-.4*far));
 #include <colorspace_fragment>
}`});
const glowPaint=uniforms=>new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,premultipliedAlpha:true,
 vertexShader:flight+`
uniform float tall;varying vec2 at;varying vec4 tone;varying float kind,seed;
void main(){
 float there,a=aged(there);
 if(there<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
 kind=tint.w;seed=form.w;
 float sec=a*abs(flow.w),size=mix(form.x,form.y,a),fade=1.-a;
 vec4 mv=viewMatrix*vec4(moved(sec),1.);
 float d=length(mv.xyz),px=2.*d/(projectionMatrix[1][1]*tall);
 at=position.xy;
 if(kind>.5&&kind<1.5){ // a spark is as long as it is fast
  vec3 go=form.z<0.?flow.xyz*exp(form.z*sec):flow.xyz-vec3(0.,form.z*sec,0.);
  vec2 way=(viewMatrix*vec4(go,0.)).xy;float speed=length(way);way=speed>.01?way/speed:vec2(0.,1.);
  float w=max(size,px*.8);
  mv.xy+=way*position.y*(w+speed*.035)+vec2(-way.y,way.x)*position.x*w;
 }else if(kind>1.5&&kind<2.5){ // a flame stands on its foot
  fade=smoothstep(0.,.16,a)*pow(max(0.,1.-a),.7);
  mv.xy+=vec2(position.x*size*.55,(position.y*.5+.5)*size*1.5);
 }else if(kind>5.5&&kind<6.5){ // steel on glass: a small star, turned its own way
  float s=sin(seed*6.3),c=cos(seed*6.3);
  fade=1.-a*a;at=vec2(at.x*c-at.y*s,at.x*s+at.y*c);
  mv.xy+=position.xy*max(size,px*2.5);
 }else if(kind>8.5){ // a ring of light that runs out of a blow
  fade=pow(1.-a,1.6);mv.xy+=position.xy*mix(form.x,form.y,1.-pow(1.-a,3.));
 }else{
  if(kind>6.5)fade=smoothstep(0.,.06,a)*(1.-smoothstep(.8,1.,a));else if(kind>3.5)fade=1.;else fade*=fade;
  mv.xy+=position.xy*max(size,px*1.6);
 }
 tone=vec4(tint.rgb,there*fade*exp(-pow(d*.0014,2.)));
 gl_Position=projectionMatrix*mv;
}`,
 fragmentShader:`
uniform float t,burn;varying vec2 at;varying vec4 tone;varying float kind,seed;`+grain+glare+`
void main(){
 float r=length(at),k,hide;vec3 c=tone.rgb;
 if(kind>1.5&&kind<2.5){
  vec2 p=vec2(at.x,at.y*.5+.5);
  float n=noise(vec2(p.x*2.2+seed*31.,p.y*2.6-t*1.9+seed*17.));
  float w=(1.-p.y)*.8*smoothstep(0.,.12,p.y)+.05;
  float edge=abs(p.x+(n-.5)*.9*p.y);
  // Two clear tones: a red tongue with a yellow heart.
  k=(1.-smoothstep(w*.62,w,edge))*(1.-smoothstep(.62,.9,p.y+(n-.5)*.5));
  float heart=(1.-smoothstep(w*.3,w*.62,edge))*(1.-smoothstep(.26,.5,p.y+(n-.5)*.4));
  c=mix(c,vec3(1.,.5,.1)*1.7,heart);k*=.94;hide=.9;
 }else if(kind>.5&&kind<1.5){k=pow(max(0.,1.-r),1.2)*1.5;hide=.8;}
 else if(kind>5.5&&kind<6.5){float f=max(0.,1.-r);k=min(1.4,f*exp(-abs(at.x*at.y)*85.)*1.7+pow(f,7.)*2.);c=mix(c,vec3(1.,.97,.9),f*f);hide=.7;}
 else if(kind>8.5){ // thin, torn in places, with a faint wake behind it
  float torn=smoothstep(.3,.66,noise(vec2(atan(at.y,at.x+1e-5)*2.6+seed*31.,seed*9.))),lip=smoothstep(.87,.94,r)*(1.-smoothstep(.95,.99,r));
  k=.8*torn*lip+.1*smoothstep(.4,.93,r)*(1.-smoothstep(.93,.96,r));c=mix(c,vec3(1.,.97,.9),.5*lip);hide=.25;
 }
 else{ // a lamp has a hard core, a glow has none
  float f=max(0.,1.-r),hard=(kind>3.5&&kind<4.5)||(kind>6.5&&kind<7.5)?1.:0.,glow=kind>4.5&&hard<.5?1.:0.,core=hard*(1.-smoothstep(.12,.34,r));
  k=f*f*mix(1.,f,glow)*(.9+.35*hard)+core;
  c=mix(c,vec3(1.,.96,.86),(1.-smoothstep(.05,.42,r))*.8*(1.-glow));
  hide=mix(mix(.6,.95,core),.22,glow);
 }
 gl_FragColor=shone(c*burn,tone.a*k,hide);
 #include <colorspace_fragment>
}`});

// --- from what happens to sprites ------------------------------------------------

// Each recipe adds sprites to `dust` or `glow`: born [x,y,z,second], flow
// [vx,vy,vz,life], form [size, last size, fall (or minus drag), seed], tint.
class Kitchen{
 // `veil` is dust as well, but so much of it that it also hides the lamps.
 constructor(stage,seed){this.stage=stage;this.next=rand(seed);this.dust=[];this.veil=[];this.glow=[];this.clods=[];this.lights=[];this.rings=[];this.p=new T.Vector3()}
 spread(a=1){return (this.next()-.5)*2*a}
 sprite(list,x,y,z,at,vx,vy,vz,life,s0,s1,fall,rgb,w,hold=0){list.push(x,y,z,at,vx,vy,vz,life,s0,s1,fall,this.next(),rgb[0],rgb[1],rgb[2],w,hold)}
 // Puffs that roll outwards along the ground.
 ring({x,y,z},at,n,speed,size,grow,life,dense=.5,rgb=dusk){
  const turn=this.next()*TAU;
  for(let i=0;i<n;i++){
   const a=turn+(i+this.spread(.4))/n*TAU,v=speed*(.6+.7*this.next()),r=size*.5;
   this.sprite(this.dust,x+cos(a)*r,y+size*.4,z+sin(a)*r,at+this.next()*.06,cos(a)*v,speed*.12*this.next(),sin(a)*v,life*(.7+.6*this.next()),size*(.7+.5*this.next()),grow*(.7+.6*this.next()),-1.7,rgb,dense);
  }
 }
 sparks({x,y,z},at,n,speed,rgb=gold,size=.09,fall=16,life=.5){
  for(let i=0;i<n;i++){
   const a=this.next()*TAU,b=this.spread(.9)+.25,v=speed*(.4+.8*this.next());
   this.sprite(this.glow,x,y,z,at,cos(a)*cos(b)*v,sin(b)*v+speed*.25,sin(a)*cos(b)*v,life*(.5+.8*this.next()),size,size*.4,fall,rgb,1);
  }
 }
 flash({x,y,z},at,size,life,rgb=white,last=size*.6,w=0){this.sprite(this.glow,x,y,z,at,0,0,0,life,size,last,0,rgb,w)}
 // `high` makes it one of the few that also reach the road and the painted walls:
 // the height it burns at, `sink` metres a second lower.
 light({x,y,z},at,life,radius,rgb,power,{until=0,seed=0,high=null,sink=0,drift=0}={}){this.lights.push({at,life,x,y,z,radius,rgb,power,until,seed,high,sink,drift,beam:null})}
 // Earth, glass or iron, thrown and left where it lands.
 clod({x,y,z},at,q,speed,kind,size,up=1){
  const {stage}=this,a=this.next()*TAU,v=speed*(.45+.75*this.next()),vx=cos(a)*v,vz=sin(a)*v,vy=speed*up*(.55+.6*this.next()),g=17,p=new T.Vector3(),c=new T.Vector3();
  let rest=2*vy/g,place;
  for(let i=0;i<6;i++){
   place=stage.back(x+vx*rest,z+vz*rest,q,c);
   if(abs(place[1])<stage.ground.edge(place[0])+1.4)return; // never on the road
   stage.ground.place(...place,p);
   rest=max(.1,(vy+sqrt(max(0,vy*vy+2*g*(y-p.y))))/g);
  }
  this.clods.push({at,rest,v:[vx,vy,vz],p:p.clone(),size,kind,axis:[this.spread(),this.spread(),this.spread()],spin:3+7*this.next()});
 }
 cook(e){
  const {stage,p,next}=this,{at,q,x,h=0,size=1}=e;
  stage.ground.place(q,x,p);const ground=p.y;p.y+=h;
  switch(e.type){
   case 'spark':this.flash(p,at,2.7*size,.22,e.rgb??white,2.1*size,6);this.sparks(p,at,e.n??6,11*sqrt(size),e.rgb??gold,.1*size);break;
   case 'glint':this.flash(p,at,2.4*size,.26,e.rgb??white,1.8*size,6);break;
   case 'puff':this.ring(p,at,e.n??3,2.6*size,1.1*size,3.4*size,1.5,e.dense??.7);break;
   case 'thud':
    this.ring(p,at,e.n??6,5.4*sqrt(size),1.2*size,4*size,1.9,.78);
    for(let i=0;i<(e.clods??2);i++)this.clod(p,at,q,5.5*sqrt(size),0,.22+.25*next()*size);
    break;
   case 'quake':
    this.ring(p,at,e.n??16,13*sqrt(size),2*size,7.4*size,e.life??2.7,.82);
    for(let i=0;i<(e.clods??9);i++)this.clod(p,at,q,8.5*sqrt(size),0,.3+.55*next()*size,1.15);
    break;
   case 'clang':{ // two of the great ones meet, metal on metal: a star, a ring of light,
    // sparks that leave across the blow (`yaw` is where it was going), chips that
    // fall, and a glow that stays on the metal for a moment.
    const rgb=e.rgb??gold,yaw=e.yaw??0,rx=cos(yaw),rz=-sin(yaw),fx=sin(yaw),fz=cos(yaw),n=e.n??30,s=sqrt(size);
    this.flash(p,at,6.4*size,.34,white,4*size,6);
    this.sprite(this.glow,p.x,p.y,p.z,at,0,0,0,.42,1.2*size,7.5*size,0,rgb,9);
    this.sprite(this.glow,p.x,p.y,p.z,at,0,0,0,1.2,2.7*size,1.1*size,0,e.hot??amber,0);
    for(let i=0;i<n;i++){
     const a=(i+.6*this.spread())/n*TAU,v=(i%3?17:24)*s*(.8+.4*next()),out=cos(a)*v,on=this.spread(5)+4*s;
     this.sprite(this.glow,p.x,p.y,p.z,at,rx*out+fx*on,sin(a)*v+3,rz*out+fz*on,.42+.4*next(),.13*size,.05,15,i%4?rgb:white,1);
    }
    for(let i=0;i<(e.chips??9);i++)this.sprite(this.glow,p.x,p.y,p.z,at,this.spread(9),4+8*next(),this.spread(9),1.1+.8*next(),.2*size,.1,17,amber,1);
    this.light(p,at,e.life??.9,30*size,rgb,e.power??2.4,{high:p.y});
    break;
   }
   case 'gouge':{ // somebody heavy is pushed through the earth, and it leaves on both sides
    const {to,until}=e,n=e.n??22,b=new T.Vector3(),c=new T.Vector3();
    stage.ground.place(...to,c);
    const dx=c.x-p.x,dz=c.z-p.z,long=max(.1,Math.hypot(dx,dz)),ux=dx/long,uz=dz/long;
    for(let i=0;i<n;i++){
     const w=(i+next())/n,side=i%2?1:-1,v=(4+6*next())*sqrt(size);
     b.lerpVectors(p,c,w);b.y+=.5;
     this.sprite(this.dust,b.x-uz*side,b.y,b.z+ux*side,at+(until-at)*w,-uz*side*v+ux*3,1.6+2.4*next(),ux*side*v+uz*3,1.5+1.2*next(),.9*size,(3.4+1.6*next())*size,-1.5,dusk,.82);
     if(i%3===0)this.clod(b,at+(until-at)*w,q,7*sqrt(size),0,.2+.34*next()*size,1.1);
    }
    break;
   }
   case 'fan':{ // earth and dust thrown one way, out of a fall
    const {yaw,arc=.8,speed=17,life=2,rgb,dense=.8}=e;
    for(let i=0;i<(e.n??26);i++){
     const a=yaw+this.spread(arc),v=speed*(.35+.8*next()),s=size*(.7+.7*next());
     this.sprite(this.dust,p.x+sin(a)*2,p.y+.6,p.z+cos(a)*2,at+.08*next(),sin(a)*v,2+6*next(),cos(a)*v,life*(1+.75*next()),1.5*s,(5+3*next())*s,-1.35,rgb??(i%4?dusk:ash),dense);
    }
    for(let i=0;i<(e.clods??8);i++){const a=yaw+this.spread(arc);this.clod({x:p.x+sin(a)*3,y:p.y,z:p.z+cos(a)*3},at,q,9*sqrt(size),0,.3+.6*next()*size,1.2)}
    break;
   }
   case 'comet':{ // smoke and embers behind somebody who comes down out of the sky:
    // from here at `at` to `to` at `until`, `over` metres above the straight line
    const {to,until,over=20}=e,b=new T.Vector3(),n=e.n??70;
    stage.ground.place(...to,b);
    for(let i=0;i<n;i++){
     const w=(i+next())/n,S=at+(until-at)*w,y=p.y+(b.y-p.y)*w+4*over*w*(1-w)+(e.body??8);
     const x=p.x+(b.x-p.x)*w+this.spread(1.6),z=p.z+(b.z-p.z)*w+this.spread(1.6);
     this.sprite(this.dust,x,y,z,S,this.spread(1.2),.5,this.spread(1.2),2+1.6*next(),1.3*size,(4.4+2*next())*size,-.5,ash,.74);
     this.sprite(this.glow,x,y+this.spread(3),z,S,this.spread(4),this.spread(3),this.spread(4),.7+.9*next(),.18*size,.05,8,amber,1);
     if(i%3===0)this.sprite(this.glow,x,y,z,S,0,1,0,.5,2.4*size,.6*size,0,[1,.36,.08],0);
    }
    break;
   }
   case 'mote': // all that is left of a bell: a few points of warm light, and they rise
    for(let i=0;i<(e.n??3);i++)this.sprite(this.glow,p.x+this.spread(2.4*size),p.y+(.8+4*next())*size,p.z+this.spread(2.4*size),at+(e.over??.7)*next(),this.spread(.5),(.9+1.5*next())*(e.lift??1),this.spread(.5),2.4+2.4*next(),(.17+.15*next())*sqrt(size),.06,-.12,e.rgb??[1,.82,.52],3);
    break;
   case 'front':{ // a line of light goes over the field and is at `when(metres)` so far out. Behind
    // it points of light rise out of the ground, in the colours of `tones`, and a little dust
    const {when,tones=[white],reach=230}=e,b=new T.Vector3(),c=new T.Vector3();
    for(let r=8;r<reach;r+=4+.022*r){
     const n=Math.round(7+r*.26),turn=next()*TAU;
     for(let i=0;i<n;i++){
      if(next()<.2)continue;
      const a=turn+(i+this.spread(.8))/n*TAU,far=r+this.spread(2.4),ux=cos(a),uz=sin(a),[fq,fx]=stage.back(p.x+ux*far,p.z+uz*far,q,c);
      if(abs(fx)>175)continue;
      if(abs(fx)<stage.ground.edge(fq))stage.flat(fq,fx,b);else stage.ground.place(fq,fx,b);
      const T0=when(far)+.06*next(),v=2+5*next(),big=1+.006*r,rgb=next()<.45?white:tones[Math.floor(next()*tones.length)];
      this.sprite(this.glow,b.x,b.y+.2,b.z,T0,ux*v,2.2+4.6*next(),uz*v,1.1+1.9*next(),(.13+.15*next())*big,.05,-.95,rgb,3);
      if(i%4===0)this.sprite(this.dust,b.x,b.y+.5,b.z,T0,ux*(6+4*next()),1+1.4*next(),uz*(6+4*next()),1.6+1.2*next(),1*big,(3.4+2*next())*big,-1.5,[.62,.56,.55],.5);
     }
    }
    break;
   }
   case 'glow': // what an open gate throws on the field in front of it
    this.light(p,at,1,30*size,e.rgb,e.power??1.4,{until:e.until,seed:next()*9});
    break;
   case 'throw': // a shield, a hat, a shard of bell
    this.clod(p,at,q,e.speed??9,e.kind??1,e.scale??3.3,1.25);
    break;
   case 'roll':{ // dust that follows feet from one place to another
    const n=e.n??26,{to,until,wide=8}=e,b=new T.Vector3();
    for(let i=0;i<n;i++){
     const w=(i+next())/n,out=this.spread(wide);
     stage.ground.place(q+(to[0]-q)*w,x+(to[1]-x)*w+out,b);
     const s=(e.scale??1)*(.7+.6*next());
     this.sprite(this.dust,b.x,b.y+.7*s,b.z,at+(until-at)*w+.15*next(),this.spread(1.6),.4+.6*next(),this.spread(1.6),2+1.4*next(),1.2*s,4.6*s,-.8,dusk,e.dense??.6);
    }
    break;
   }
   case 'wake':{ // smoke and embers behind somebody who was hit in the air
    const {part,until,every=.045,scale:s=1}=e,b=new T.Vector3(),n=part.places.length/3;
    for(let S=at;S<until;S+=every){
     const i=max(0,min(n-1,Math.round((S-part.at)*20)));b.fromArray(part.places,i*3);
     if(!e.clean)this.sprite(this.dust,b.x+this.spread(.5),b.y+this.spread(.5),b.z+this.spread(.5),S,this.spread(.8),.8,this.spread(.8),1.7+1.5*next(),.9*s,3.6*s,-.5,ash,.8);
     if(next()<.6)this.sprite(this.glow,b.x,b.y,b.z,S,this.spread(3),this.spread(2),this.spread(3),.5+.7*next(),.14*s,.05,7,amber,1);
     if(next()<.4)this.sprite(this.glow,b.x,b.y,b.z,S,0,.5,0,.4,1.5*s,.4,0,amber,0);
    }
    break;
   }
   case 'flare':{ // a lantern shell that opens high up and sinks on its little sail
    const span=e.life??7,rgb=e.rgb??white;
    this.flash(p,at,9*size,.35,white,5*size);
    this.sprite(this.glow,p.x,p.y,p.z,at,.5,-(e.sink??2.2),.3,span,1.3*size,1.2*size,0,rgb,7);
    this.sprite(this.glow,p.x,p.y,p.z,at,.5,-(e.sink??2.2),.3,span,5.5*size,5*size,0,gold,6);
    this.sprite(this.glow,p.x,p.y,p.z,at,.5,-(e.sink??2.2),.3,span,17*size,15*size,0,[.6,.4,.2],8);
    for(let i=0;i<26;i++)this.sprite(this.glow,p.x,p.y-(e.sink??2.2)*i*.24,p.z,at+i*.24,this.spread(1.4),-1-1.4*next(),this.spread(1.4),1.1+.7*next(),.13*size,.04,3,rgb,1);
    this.light({x:p.x,y:ground+7,z:p.z},at,span,e.radius??52,e.shine??[1,.7,.36],e.power??2.1,{until:at+span,seed:next()*9,high:p.y,sink:e.sink??2.2,drift:.5});
    break;
   }
   case 'fire':{
    const s=size,hold=e.until-at;
    for(let i=0;i<6;i++){const w=i/6,r=.95*s*sqrt(w);this.sprite(this.glow,p.x+cos(i*2.4)*r,p.y-.2,p.z+sin(i*2.4)*r,at,0,.5,0,-(.8+.5*next()),(1.9-.9*w+.4*next())*s,(1.1-.5*w)*s,0,[1,.3,.05],2,hold)}
    this.sprite(this.glow,p.x,p.y+.9*s,p.z,at,0,0,0,-3,5*s,5.2*s,0,[.3,.105,.025],5,hold);
    for(let i=0;i<4;i++)this.sprite(this.glow,p.x+this.spread(.9*s),p.y+.6*s,p.z+this.spread(.9*s),at,this.spread(.6)+.8,2.4+1.8*next(),this.spread(.6)+.4,-(1.5+1.3*next()),.075*s,.03,-.3,gold,3,hold);
    if(!e.clean)for(let i=0;i<6;i++)this.sprite(this.dust,p.x+this.spread(.5*s),p.y+1.2*s,p.z+this.spread(.5*s),at,.7,2.6+1.1*next(),.45,-(4.2+2.4*next()),1.1*s,5*s,-.22,ash,.62,hold);
    if(!e.dark)this.light(p,at,1,15*s,[.95,.4,.13],.5,{until:e.until,seed:next()*9});
    break;
   }
   case 'pulse':{ // A short, straight packet of light, with a cooler tail.
    const b=new T.Vector3(),{to,span,rgb}=e;
    stage.ground.place(to[0],to[1],b);b.y+=to[2];
    const vx=(b.x-p.x)/span,vy=(b.y-p.y)/span,vz=(b.z-p.z)/span;
    for(let i=0;i<9;i++){
     const r=size*(1-.082*i);
     this.sprite(this.glow,p.x,p.y,p.z,at+i*.009,vx,vy,vz,span,r,r,0,i?rgb:white,i?3.6:4);
    }
    this.flash(b,at+span,2.4*size,.25,rgb);
    this.sparks(b,at+span,4,8,rgb,.094,11,.62);
    break;
   }
   case 'shell':{ // from the barrel, over the field, and down
    const [q1,x1]=e.to,span=e.span,a=p.clone(),b=new T.Vector3(),g=e.fall??7;
    stage.ground.place(q1,x1,b);
    const v=[(b.x-a.x)/span,(b.y-a.y)/span+.5*g*span,(b.z-a.z)/span],rgb=e.rgb??gold;
    for(let i=0;i<13;i++){const w=1-i/13;this.sprite(this.glow,a.x,a.y,a.z,at+i*.045,...v,span-i*.045*.6,(i?1.5*w+.25:2.5)*size,(i?1.5*w+.25:2.5)*size,g,i?rgb:white,i?3.6:4)}
    if(!e.quiet){this.flash(a,at,5*size,.22,gold);this.ring(a,at,5,3,1,3.8,1.7,.6)}
    this.burst(b,at+span,q1,size,rgb,e.clods??6);
    break;
   }
   case 'burst':this.burst(p,at,q,size,e.rgb??gold,e.clods??5);break;
   case 'ring': // the note of a great bell runs through the dust
    {const {speed,life}=note,power=e.power??1,b=new T.Vector3(),c=new T.Vector3();
     this.rings.push({at,x:p.x,z:p.z,speed,life,power,rgb:e.rgb??[.42,.27,.15]});
     this.ring({x:p.x,y:ground,z:p.z},at,e.n??22,20,2.2,6,2.2,.7);
     // The front itself: the ground jumps where it passes, and only there. If a lens stands
     // on the field, `lens` says where, [lap, metres from the centre line]: nothing jumps up
     // right in front of it.
     for(let r=12;r<speed*life*.82;r+=5.5){
      const n=Math.round(9+r*.22),turn=next()*TAU;
      for(let i=0;i<n;i++){
       if(next()<.22)continue;
       const a=turn+(i+this.spread(.8))/n*TAU,far=r+this.spread(2.4),[fq,fx]=stage.back(p.x+cos(a)*far,p.z+sin(a)*far,q,c);
       if(abs(fx)<stage.ground.edge(fq)||abs(fx)>150||e.lens&&stage.stretch(fq,fx,...e.lens)<30)continue;
       stage.ground.place(fq,fx,b);
       const s=power*(.9+1.9*next()*next())*(1-.4*r/(speed*life));
       this.sprite(this.dust,b.x,b.y+.3*s,b.z,at+far/speed,cos(a)*(7+5*next()),(2+2.6*next())*s,sin(a)*(7+5*next()),.9+.8*next(),.8*s,3.4*s,-1.6,dusk,.66);
      }
     }}
    break;
   case 'wall': // what a belfry pushes away when it comes down
    // Thickest at the foot, so that what lies at the head comes out of it. The
    // big billows stay behind, small ones run ahead of them.
    for(let i=0;i<(e.n??90);i++){
     const w=next()**(e.lean??1),a=next()*TAU,light=next()<.45,v=(light?14+16*next():5+13*next())*size,c=stage.from(q,x,e.yaw,e.long*w,this.spread(e.wide??5)),b=stage.ground.place(...c,this.p)&&this.p,thin=1-.45*w;
     this.sprite(this.veil,b.x,b.y+1.6,b.z,at+.12*next(),cos(a)*v,(light?1+3*next():2+6*next())*size,sin(a)*v,(light?1.9+1.6*next():3+2.8*next())*thin,(light?1.3:2.6)*size,(light?3.4+2.6*next():(8+6*next())*thin)*size,-1.05,dusk,light?.8:.86);
    }
    for(let i=0;i<(e.clods??26);i++){const c=stage.from(q,x,e.yaw,e.long*(.3+.7*next()),this.spread(4));stage.ground.place(...c,this.p);this.clod(this.p,at+.1*next(),c[0],11,next()<.3?3:0,.5+1*next(),1.2)}
    break;
   default:throw new Error('No effect called '+e.type);
  }
 }
 burst(b,at,q,size,rgb,clods){
  const up={x:b.x,y:b.y+1.4*size,z:b.z};
  this.flash(up,at,17*size,.3,white,9*size);this.flash(up,at,10*size,1.1,rgb,15*size);
  this.sparks(up,at,18,19*sqrt(size),rgb,.13*size,13,1.1);
  this.ring(b,at,9,9*size,1.7*size,6.6*size,2.5,.8);
  for(let i=0;i<5;i++)this.sprite(this.dust,b.x+this.spread(),b.y+1.5,b.z+this.spread(),at+.02*i,this.spread(2),6+6*this.next(),this.spread(2),2.8+1.4*this.next(),1.6*size,6.6*size,-1.5,i%2?ash:dusk,.8);
  for(let i=0;i<clods;i++)this.clod(up,at,q,10*sqrt(size),0,.25+.5*this.next()*size,1.3);
  this.light(up,at,1.5,34*size,rgb,1.9,{high:up.y+3*size});
 }
}

const quad=new T.PlaneGeometry(2,2);
const unseen=mesh=>{mesh.userData.opticalOnly=true;mesh.raycast=()=>{};mesh.frustumCulled=false;return mesh};
function sprites(parent,list,paint,name,order){
 if(!list.length)return null;
 const n=list.length/17,geometry=new T.InstancedBufferGeometry();
 geometry.index=quad.index;geometry.setAttribute('position',quad.attributes.position);
 const buffer=new T.InstancedInterleavedBuffer(new Float32Array(list),17);
 for(const [i,key] of ['born','flow','form','tint'].entries())geometry.setAttribute(key,new T.InterleavedBufferAttribute(buffer,4,i*4));
 geometry.setAttribute('hold',new T.InterleavedBufferAttribute(buffer,1,16));
 geometry.instanceCount=n;
 const mesh=unseen(new T.Mesh(geometry,paint));
 mesh.name=name;mesh.renderOrder=order;mesh.visible=false;parent.add(mesh);
 return mesh;
}

// Four things that fly through the air: a clod, a shield, a storm hat and a
// piece of bell. One draw for earth, one for the rest: a field throws a thousand
// clods and three hats. Each instance keeps the shape it asked for.
function rubble(...ids){
 const s=new Section(),shape=[],mark=(id,draw)=>{if(!ids.includes(id))return;const from=s.lit.positions.length/3;draw();for(let i=from;i<s.lit.positions.length/3;i++)shape.push(id)};
 const loop=(n,r,y,o=0)=>Array.from({length:n},(_,i)=>[r*cos((i+o)/n*TAU),y,r*sin((i+o)/n*TAU)]);
 mark(0,()=>{const a=loop(4,.9,.1);for(let i=0;i<4;i++){s.face(i%2?0x5b4a52:0x473a44,[.1,.75,0],a[(i+1)%4],a[i]);s.face(0x2f2733,[0,-.4,.1],a[i],a[(i+1)%4])}});
 mark(1,()=>{const r=[[-.7,.02,.24],[-.1,.12,.35],[.5,.22,.33],[.62,.42,.2]];for(let i=1;i<4;i++){const [a,p,u]=r[i-1],[b,q,w]=r[i],f=[[-u,p,a],[u,p,a],[w,q,b],[-w,q,b]];s.face([0x17616c,0x3fb3a9,0xe6fbf1][i-1],...f.slice().reverse());s.face(0x1b3946,...f)}});
 mark(2,()=>{const a=loop(5,.24,.05);for(let i=0;i<5;i++){s.face(0xfff0d2,[0,.24,0],a[(i+1)%5],a[i]);s.face(0x8d8272,[0,.2,0],a[i],a[(i+1)%5])}});
 mark(3,()=>{for(let i=0;i<3;i++){const p=j=>[.8*cos(j*.6-.6),-.4,.8*sin(j*.6-.6)],q=j=>[.5*cos(j*.6-.6),.45,.5*sin(j*.6-.6)],f=[p(i),p(i+1),q(i+1),q(i)];s.face(0xa4502d,...f.slice().reverse());s.face(0x4a2a26,...f)}});
 const holder=new T.Group();s.lit.mesh(holder);
 const {geometry}=holder.children[0];
 geometry.setAttribute('shape',new T.Float32BufferAttribute(shape,1));
 return geometry;
}
function stone(uniforms){
 const material=new T.MeshLambertMaterial({vertexColors:true});
 material.onBeforeCompile=shader=>{
  shader.uniforms.S=uniforms.S;
  shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
attribute float shape;attribute vec4 thrown,axis,kind;uniform float S;
vec3 rolled(vec3 v,vec3 k,float a){float c=cos(a),s=sin(a);return v*c+cross(k,v)*s+k*dot(k,v)*(1.-c);}`)
   .replace('#include <beginnormal_vertex>',`float left=max(0.,thrown.w-(S-kind.y));
vec3 objectNormal=rolled(normal,normalize(axis.xyz),-axis.w*left);`)
   .replace('#include <begin_vertex>','vec3 transformed=abs(shape-kind.x)<.5&&S>=kind.y?rolled(position,normalize(axis.xyz),-axis.w*left):vec3(0.);')
   .replace('#include <project_vertex>',`vec4 mvPosition=instanceMatrix*vec4(transformed,1.);
{float a=thrown.w-left;mvPosition.xyz+=thrown.xyz*(a-thrown.w)-vec3(0.,8.5*(a*a-thrown.w*thrown.w),0.);}
mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`);
 };
 // The text is the same for every battle, so they share one program.
 material.customProgramCacheKey=()=>'war-rubble';
 return material;
}
// A shadow map does not know this shader. It would show every clod where it will
// land, long before it is thrown. They are small and fast: no shadow.
const unshaded=new T.MeshDepthMaterial();
const pieces={};
function debris(parent,clods,earth,paint,name){
 const list=clods.filter(({kind})=>earth===!kind);
 if(!list.length)return null;
 const geometry=(pieces[earth]??=earth?rubble(0):rubble(1,2,3)).clone(),n=list.length,mesh=new T.InstancedMesh(geometry,paint,n),at=new T.Object3D();
 const spread=(key,get)=>geometry.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(list.flatMap(get)),4));
 spread('thrown',c=>[...c.v,c.rest]);spread('axis',c=>[...c.axis,c.spin]);spread('kind',c=>[c.kind,c.at,0,0]);
 for(const [i,c] of list.entries()){at.position.copy(c.p);at.position.y+=.12*c.size;at.rotation.set(c.axis[0]*.5,c.axis[1]*3,c.axis[2]*.5);at.scale.setScalar(c.size);at.updateMatrix();mesh.setMatrixAt(i,at.matrix)}
 mesh.name=name;mesh.frustumCulled=false;mesh.visible=false;mesh.userData.dynamic=true;mesh.customDepthMaterial=unshaded;mesh.castShadow=false;parent.add(mesh);
 return mesh;
}

// --- what follows the figures ------------------------------------------------------

function flock(parent,count,keys,paint,name,order){
 const geometry=new T.InstancedBufferGeometry();
 geometry.index=quad.index;geometry.setAttribute('position',quad.attributes.position);
 const lists=keys.map(key=>{const a=new T.InstancedBufferAttribute(new Float32Array(count*4),4);a.setUsage(T.DynamicDrawUsage);geometry.setAttribute(key,a);return a});
 const mesh=unseen(new T.Mesh(geometry,paint));mesh.name=name;mesh.renderOrder=order;mesh.visible=false;parent.add(mesh);
 let n=0,asked=0;
 return {mesh,begin(){n=asked=0},
  put(a,b,c,d,e,f,g,h){asked++;if(n>=count)return;lists[0].setXYZW(n,a,b,c,d);lists[1].setXYZW(n,e,f,g,h);n++},
  end(){mesh.userData.asked=asked;mesh.visible=n>0;geometry.instanceCount=n;if(n)for(const a of lists){a.clearUpdateRanges();a.addUpdateRange(0,n*4);a.needsUpdate=true}}};
}
// A soft light round every lamp and every open mouth. Far away it never gets
// smaller than a point, so a whole army still reads as lights at night. Lamps
// are pale gold and mouths are red, down to the last point on the ridge.
const lampPaint=uniforms=>new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,premultipliedAlpha:true,
 vertexShader:`
attribute vec4 spot,tone;uniform float t,tall,night,lamp;varying vec2 at;varying vec3 c;varying float k,wide,pale;
void main(){
 vec4 mv=viewMatrix*vec4(spot.xyz,1.);float d=length(mv.xyz),px=2.*d/(projectionMatrix[1][1]*tall);
 float size=max(spot.w,px*(2.4+1.5*night));
 mv.xyz*=1.-min(.5,.7/d);
 mv.xy+=position.xy*size;at=position.xy;c=tone.rgb;
 k=(.93+.07*sin(t*3.1+tone.w*41.))*exp(-pow(d*mix(.0019,.0012,night),2.))*mix(mix(.42,.62,smoothstep(30.,120.,d)),1.,night)*smoothstep(2.,8.,d);
 // Near by, a lamp that blooms has a glow already.
 wide=.42*(1.-.65*smoothstep(1.,1.3,lamp)*(1.-smoothstep(50.,150.,d)));
 pale=smoothstep(.5,.85,tone.g/max(tone.r,.001));
 gl_Position=projectionMatrix*mv;
}`,
 fragmentShader:`
uniform float burn;varying vec2 at;varying vec3 c;varying float k,wide,pale;`+glare+`
// A small hard flame in a wide weak glow. A thousand of them must still look
// like a thousand lamps and not like one white cloud.
void main(){float f=max(0.,1.-length(at)),core=smoothstep(.64,.9,f);
 gl_FragColor=shone(mix(c,vec3(1.,.93,.74)*max(c.r,max(c.g,c.b)),core*pale)*(1.+.45*core)*burn,k*(f*f*f*wide+core*.85),.25+.65*core);
 #include <colorspace_fragment>
}`});
// The dark patch under a body. It keeps feet on the ground where no shadow map
// reaches.
const shadePaint=uniforms=>new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,
 vertexShader:`
attribute vec4 spot,tone;varying vec2 at;varying float k;
void main(){
 vec3 n=normalize(tone.xyz),a=normalize(cross(n,vec3(.13,.02,1.))),b=cross(n,a);
 vec4 mv=viewMatrix*vec4(spot.xyz+n*.05+(a*position.x+b*position.y)*spot.w,1.);
 at=position.xy;k=tone.w*exp(-pow(length(mv.xyz)*.004,2.));
 gl_Position=projectionMatrix*mv;
}`,
 fragmentShader:`varying vec2 at;varying float k;void main(){float f=max(0.,1.-length(at));gl_FragColor=vec4(.05,.03,.07,k*smoothstep(0.,.75,f));
 #include <colorspace_fragment>
}`});

// At night every lamp throws a warm circle on the field, right under whoever
// carries it. Together they make the light that an army walks in.
const lightPaint=uniforms=>new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,premultipliedAlpha:true,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,
 vertexShader:`
attribute vec4 spot,tone;uniform float t,night;varying vec2 at;varying float k;
void main(){
 vec3 n=normalize(tone.xyz),a=normalize(cross(n,vec3(.13,.02,1.))),b=cross(n,a);
 vec4 mv=viewMatrix*vec4(spot.xyz+n*.12+(a*position.x+b*position.y)*spot.w,1.);
 at=position.xy;k=tone.w*night*(.92+.08*sin(t*2.7+spot.x))*exp(-pow(length(mv.xyz)*.0021,2.));
 gl_Position=projectionMatrix*mv;
}`,
 fragmentShader:`uniform float burn;varying vec2 at;varying float k;`+glare+`
void main(){float f=max(0.,1.-dot(at,at));gl_FragColor=shone(vec3(1.,.5,.17)*burn,k*f*f,.1);
 #include <colorspace_fragment>
}`});

// --- chains -------------------------------------------------------------------------

function links(parent,count){
 const s=new Section(),n=6,at=(i,r,w)=>[w,r*cos(i*TAU/n)*.42,r*sin(i*TAU/n)];
 for(let i=0;i<n;i++){const o=i+.5;s.face(0xa07c56,at(o,1,.17),at(o,1,-.17),at(o+1,1,-.17),at(o+1,1,.17));for(const d of [-1,1]){const f=[at(o,1,.17*d),at(o+1,1,.17*d),at(o+1,.5,.17*d),at(o,.5,.17*d)];s.face(0xe8c48a,...(d>0?f:f.reverse()))}}
 const holder=new T.Group();s.lit.mesh(holder);
 const mesh=new T.InstancedMesh(holder.children[0].geometry,new T.MeshLambertMaterial({vertexColors:true,emissive:0x4a3216}),count);
 mesh.name='Chains on the cantor';mesh.frustumCulled=false;mesh.visible=false;mesh.userData.dynamic=true;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);parent.add(mesh);
 mesh.setMatrixAt(0,new T.Matrix4().makeScale(0,0,0));
 return mesh;
}
const a=new T.Vector3(),b=new T.Vector3(),way=new T.Vector3(),link=new T.Object3D(),spinning=new T.Quaternion(),alongZ=new T.Vector3(0,0,1);
const m=new T.Matrix4(),one=new T.Vector3();
// Where part `name` of a beast is right now, in the world: on its joint, also while one move goes
// over into the next.
function hold({part,name,x,y,z},S,t,out){
 act(part,S,t);
 out.set(x,y,z).applyMatrix4(m.fromArray(bone(part,part.stage.rigs[part.kind].names.indexOf(name))));
 return out.applyMatrix4(m.compose(pose.position,pose.quaternion,one.setScalar(part.scale)));
}

// --- light on the figures ---------------------------------------------------------------

// What burns also shines on whoever stands near it, from its own side. The same
// lights as on the ground, so both change together.
const unswept=sweeping();
export function enlight(material,light){
 const dress=material.onBeforeCompile,key=material.customProgramCacheKey;
 material.onBeforeCompile=(shader,renderer)=>{
  dress.call(material,shader,renderer);
  shader.uniforms.pool=light.pool;shader.uniforms.glim=light.tint;
  shader.uniforms.sweep=light.sweep??unswept.sweep;shader.uniforms.sweepTone=light.sweepTone??unswept.sweepTone;
  // `spent`: a lamp that is out is dark glass, and a mouth that has gone quiet is a hole.
  shader.vertexShader='uniform vec4 pool['+pools+'];uniform vec3 glim['+pools+'];attribute float spent;varying vec3 vShine;\n'+swept+'\n'+shader.vertexShader
   .replace('vBare=rig.y;','vBare=rig.y*(1.-spent);vColor*=mix(vec3(1.),vec3(.2,.27,.33),rig.y*spent);').replace('#include <fog_vertex>',`#include <fog_vertex>
{
 vec3 w=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz,n=normalize(mat3(modelMatrix)*(mat3(instanceMatrix)*objectNormal));
 vShine=vec3(0.);
 for(int i=0;i<${pools};i++){
  vec3 to=pool[i].xyz+vec3(0.,5.,0.)-w;
  float d=length(to),e=d/(pool[i].w*1.15),k=max(0.,1.-e*e);
  vShine+=glim[i]*k*k*max(0.,.2+.8*dot(n,to/max(d,.01)));
 }
 if(sweep.w>0.){vec2 k=sweeps(w.xz);vShine+=sweep.w*sweepTone*(k.y*(.3+.7*max(0.,dot(n,normalize(vec3(sweep.x-w.x,9.,sweep.y-w.z)))))+.5*k.x);}
}`);
  shader.fragmentShader='varying vec3 vShine;\n'+shader.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=(diffuseColor.rgb*1.6+.02)*vShine;\n#include <opaque_fragment>');
 };
 material.customProgramCacheKey=()=>key.call(material)+'-war';
}

// --- all of it -----------------------------------------------------------------------

// Room for everybody who may ask for a light or a shadow in one picture, on the widest
// screen as well. `asked` in their `userData` says how many did.
const room={lamps:1700,shade:720,circles:720};
export function effects(parent,stage,light,practical){
 const uniforms=weather(),paints=[dustPaint(uniforms,light),glowPaint(uniforms),stone(uniforms)],halos=flock(parent,room.lamps,['spot','tone'],lampPaint(uniforms),'Lamps and open mouths',111),
  shades=flock(parent,room.shade,['spot','tone'],shadePaint(uniforms),'Shade under the armies',90),circles=flock(parent,room.circles,['spot','tone'],lightPaint(uniforms),'Lamplight on the ground',89),chain=links(parent,96);
 for(const [i,scene] of stage.scenes.entries()){
  const kitchen=new Kitchen(stage,901+i*77);
  for(const e of scene.events)kitchen.cook(e);
  scene.lights=kitchen.lights;scene.rings=kitchen.rings;
  scene.effects=[sprites(parent,kitchen.dust,paints[0],'Dust · '+scene.name,109),sprites(parent,kitchen.glow,paints[1],'Sparks and shells · '+scene.name,112),sprites(parent,kitchen.veil,paints[0],'Wall of dust · '+scene.name,113),debris(parent,kitchen.clods,true,paints[2],'Thrown earth · '+scene.name),debris(parent,kitchen.clods,false,paints[2],'Thrown shields and hats · '+scene.name)].filter(Boolean);
  scene.sprites=kitchen.dust.length/17+kitchen.glow.length/17;
  // Out while the scene is not on: they belong to its dust.
  const [owner]=scene.effects,tone=new T.Color();
  for(const l of scene.lights)if(l.high!==null)l.beam=beam(tone.setRGB(...l.rgb),l.radius*1.35,owner);
  for(const bell of scene.bells)bell.beam=beam(tone.setRGB(1,.42,.12),bell.reach,owner);
 }
 const best=Array.from({length:pools},()=>({w:0,l:null,k:0}));
 // The strongest lights of this second go to the ground.
 function shine(scenes,S,t,eye){
  for(const s of best){s.w=0;s.l=null}
  for(const scene of scenes)if(scene.live)for(const l of scene.lights){
   const s=S-l.at;let k=0;
   if(l.until){if(s>0&&S<l.until)k=l.power*soft(s/.9)*soft((l.until-S)/.9)*(.86+.14*sin(t*5.3+l.seed))}
   else if(s>=0&&s<l.life){const a=s/l.life;k=l.power*(1-a)*(1-a)*min(1,a*14+.25)}
   if(l.beam){l.beam.power=k*.62;if(k)l.beam.position.set(l.x+l.drift*s,l.high-l.sink*s,l.z+l.drift*.6*s)}
   if(!k)continue;
   const d=sqrt((l.x-eye.x)**2+(l.y-eye.y)**2+(l.z-eye.z)**2),w=k*l.radius/(60+d);
   let low=0;for(let i=1;i<pools;i++)if(best[i].w<best[low].w)low=i;
   if(w>best[low].w){best[low].w=w;best[low].l=l;best[low].k=k}
  }
  let top=null;
  for(let i=0;i<pools;i++){
   const {l,k}=best[i],pool=light.pool.value[i],tint=light.tint.value[i];
   if(!l){tint.setRGB(0,0,0);continue}
   pool.set(l.x,l.y,l.z,l.radius);tint.setRGB(l.rgb[0]*k,l.rgb[1]*k,l.rgb[2]*k);
   if(!l.until&&(!top||best[i].w>top.w))top=best[i];
  }
  // The one real lamp of the show helps out when the actors don't need it.
  if(practical&&!practical.intensity&&top&&top.w>.12){
   const {x,y,z,rgb}=top.l;
   practical.position.set(x,y+5,z);practical.color.setRGB(rgb[0],rgb[1],rgb[2]);practical.intensity=170*top.k;
  }
  let n=0;
  for(const scene of scenes)if(scene.live)for(const r of scene.rings){
   const s=S-r.at;if(s<0||s>r.life||n>1)continue;
   light.ringTone.value[n].setRGB(...r.rgb);light.ring.value[n++].set(r.x,r.z,s*r.speed,r.power*(1-s/r.life)*min(1,s*6));
  }
  for(;n<2;n++)light.ring.value[n].set(0,0,-99,0);
  // The mouth of a great bell. Its light swings with it, over the field and
  // over everybody who stands below.
  for(const scene of scenes)if(scene.live)for(const bell of scene.bells){
   // One of them is no longer in its belfry (`loose`, see finale-bell.mjs).
   const {part,loose}=bell,k=loose?Math.min(1,loose.glow(S)):1-soft((S-part.dark)/1.6);
   bell.beam.power=k*bell.power;
   if(k>0)if(loose)loose.mouth(S,t,bell.beam.position);else hold(bell,S,t,bell.beam.position);
  }
 }
 function haul(scenes,S,t){
  let n=0;
  for(const scene of scenes)if(scene.live)for(const c of scene.chains){
   if(S<c.at||S>c.until)continue;
   hold(c.from,S,t,a);hold(c.to,S,t,b);
   const fly=clamp((S-c.at)/c.throw),slack=c.slack(S),count=c.links;
   for(let i=0;i<count&&n<chain.instanceMatrix.count;i++){
    // The end flies over first and the rest pays out behind it.
    const w=(i+.5)/count*soft(fly*1.1),sag=slack*4*w*(1-w)+(1-fly)*-9*Math.sin(w*PI);
    link.position.copy(a).lerp(b,w);link.position.y-=sag;
    way.copy(b).sub(a);way.y-=slack*4*(1-2*w);way.normalize();
    link.quaternion.setFromUnitVectors(alongZ,way).multiply(spinning.setFromAxisAngle(alongZ,i%2*PI/2));
    link.scale.setScalar(c.size);link.updateMatrix();chain.setMatrixAt(n++,link.matrix);
   }
  }
  chain.visible=n>0;chain.count=max(1,n);
  if(n)chain.instanceMatrix.needsUpdate=true;
 }
 return {
  halo(x,y,z,size,tone,seed,power){halos.put(x,y,z,size,tone[0]*power,tone[1]*power,tone[2]*power,seed)},
  // `whole` is how much of whoever stands there is still there.
  shade(part,{position:{x,y,z},normal:n},power,whole=1){
   if(part.flight)return;
   shades.put(x,y,z,part.scale*(part.upright?.62:part.kind==='cantor'?7.5:1.5),n.x,n.y,n.z,(part.kind==='cantor'?.3:.62)*whole);
   if(power>.01&&uniforms.night.value>.01)circles.put(x,y,z,part.scale*(part.kind==='cantor'?11:part.kind==='ferry'?2.9:part.kind==='choir'?2.1:3.4),n.x,n.y,n.z,power*(part.kind==='ferry'?.15:.11));
  },
  // A shadow on the road or the field, from something in the air.
  cast(x,y,z,size,n,strength){shades.put(x,y,z,size,n.x,n.y,n.z,strength)},
  // What stands on the horizon of this battle sees the same haze.
  air:{haze:uniforms.haze,burn:uniforms.burn},
  begin(S,t,haze,night){
   uniforms.S.value=S;uniforms.t.value=t;uniforms.tall.value=typeof innerHeight==='number'?innerHeight:800;
   // The colour itself and not a copy: some battles move before the sky of the frame is mixed.
   if(haze)uniforms.haze.value=haze;
   uniforms.night.value=night;
   halos.begin();shades.begin();circles.begin();
  },
  end(scenes,S,t,eye){
   halos.end();shades.end();circles.end();
   for(const scene of scenes)for(const mesh of scene.effects)mesh.visible=scene.live;
   shine(scenes,S,t,eye);haul(scenes,S,t);
  },
  // Gone, and dark: the ground may well stay when the battle on it is over.
  hide(scenes){
   halos.mesh.visible=shades.mesh.visible=circles.mesh.visible=chain.visible=false;
   for(const scene of scenes)for(const mesh of scene.effects)mesh.visible=false;
   for(const tint of light.tint.value)tint.setRGB(0,0,0);
   for(const ring of light.ring.value)ring.set(0,0,-99,0);
  }
 };
}
