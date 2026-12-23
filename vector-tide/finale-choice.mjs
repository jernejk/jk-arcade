// 1.797 to 1.889 · The choice, and the quiet after it.
//
// Six stones leave one gauntlet on threads of light and settle in the other. Then the field
// holds its breath: the day goes down, the embers hang in the air, and the stones wake one
// after another, each in its own colour, on the armour round it and on both faces. Arcs crawl
// from stone to stone, up the fingers and down over the cuff. Just before the fingers meet all
// of it is drawn in, and for a moment nothing moves. What comes after the light is grey and
// slow: ash that sinks, one last breath, and the glow of a small lamp from below.
//
// What happens hangs on the story distance, told in seconds of the ride from 1.329 on. Time
// only lets the arcs writhe and somebody breathe.
import * as T from './three.mjs';
import {bolts} from './bolts.mjs';
import {at,hand as middle} from './finale-blows.mjs';
import {kept} from './finale-quiet.mjs';
import {clamp,soft,swell} from './finale-rig.mjs';
import {warmth} from './finale-wave.mjs';
import {spot} from './spots.mjs';
import {rand} from './tracks.mjs';
import {flareValue} from './tune.mjs';
import {patch} from './unmake.mjs';

const {sin,exp,max,min,PI}=Math,snapped=at.snap;
// When each of the six wakes (violet, blue, red, orange, green, yellow), and when they hold it in.
const wakes=[75.3,76.1,76.9,77.7,78.45,79.2],hold=snapped-.36;

// The day goes down round them, and comes back with the light.
export const gathering=S=>swell(S,73.4,78.4,snapped-.02,snapped+.06);
// How far he leans into a breath, and how far the head goes down with the last one.
export function breath(S,t,out){
 const calm=soft((S-73)/1.5)*(1-soft((S-79.6)/.7)),after=soft((S-86.2)/1.4)*(1-soft((S-88.4)/1.2)),last=soft((S-88.7)/2.5);
 out.lean=.007*sin(t*1.6)*calm+.013*sin(t*1.15)*after+.03*last;out.nod=.012*sin(t*1.6-.5)*calm+.02*sin(t*1.15-.6)*after+.1*last;
 return out;
}
// How bright a stone is, 0 to about 1.6. It flares as it wakes and goes on glowing, and all of
// them swell towards the end. The light that leaves the hand takes theirs along.
function awake(i,S,crossing){
 const s=S-wakes[i],own=s<0?0:soft(s/.24)*(.42+.62*exp(-2.4*max(0,s-.24))),all=.4*soft((S-78.8)/1.3);
 const before=(own+all*min(1,own*2))*(1-.8*soft((S-hold)/.24)),gone=S<snapped?0:1.2*soft((S-snapped)/.05)*exp(-1.25*(S-snapped));
 return max(.42*crossing,S<snapped?before:max(.2*(1-soft((S-snapped)/.6)),gone));
}

// --- light on the armour -----------------------------------------------------------------------

// Each stone colours the plates round its socket. The glove has six moving parts, so a corner is
// looked up in the frame of the glove.
const pools=[['vertexShader','void main() {','uniform mat4 chBack;varying vec3 vGlove;\nvoid main() {'],
 ['vertexShader','#include <begin_vertex>','#include <begin_vertex>\n vGlove=(chBack*modelMatrix*vec4(transformed,1.)).xyz;'],
 ['fragmentShader','void main() {',`uniform vec4 chGem[6];uniform vec3 chTint[6];uniform float chBurn;varying vec3 vGlove;
vec3 chPool(vec3 p){
 vec3 sum=vec3(0.);
 for(int i=0;i<6;i++){vec3 d=(p-chGem[i].xyz)/chGem[i].w;float q=dot(d,d);sum+=chTint[i]*(.75*exp(-q*.17)+.9*exp(-q*.8));}
 return sum;
}
void main() {`],
 ['fragmentShader','#include <opaque_fragment>','outgoingLight+=chPool(vGlove)*(.7*diffuseColor.rgb+.1)*chBurn;\n#include <opaque_fragment>']];

// --- the stars in the stones ----------------------------------------------------------------------

const unseen=(mesh,name,order)=>{mesh.name=name;mesh.renderOrder=order;mesh.frustumCulled=false;mesh.visible=false;mesh.userData.dynamic=mesh.userData.opticalOnly=true;mesh.raycast=()=>{};return mesh};
const paint=(uniforms,vertexShader,fragmentShader)=>new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:false,premultipliedAlpha:true,side:T.DoubleSide,forceSinglePass:true});
function quads(n){
 const position=[],index=[];
 for(let i=0;i<n;i++){for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]])position.push(x,y,i);index.push(4*i,4*i+1,4*i+2,4*i,4*i+2,4*i+3)}
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(position,3));geometry.setIndex(index);
 return geometry;
}
function stars(parent,places,tints){
 const uniforms={seat:{value:places},tint:{value:tints},lit:{value:new Float32Array(6)},burn:flareValue};
 const mesh=unseen(new T.Mesh(quads(6),paint(uniforms,`
uniform vec3 seat[6],tint[6];uniform float lit[6];varying vec2 way;varying vec3 hue;varying float power;
void main(){
 int i=int(position.z+.5);power=lit[i];hue=tint[i];way=position.xy;
 vec4 at=modelViewMatrix*vec4(seat[i],1.);
 // A hand's breadth nearer than the stone, or the setting would cut into it.
 at.xyz*=1.-.4/max(1.,length(at.xyz));
 at.xy+=position.xy*(.3+1.15*power);
 gl_Position=power>0.?projectionMatrix*at:vec4(2.,2.,2.,1.);
}`,`
uniform float burn;varying vec2 way;varying vec3 hue;varying float power;
void main(){
 float a=abs(way.x),b=abs(way.y),r=length(way),halo=pow(max(0.,1.-r),3.);
 float ray=exp(-b*34.)*pow(max(0.,1.-a),2.4)+exp(-a*34.)*pow(max(0.,1.-b),2.4),core=exp(-r*r*70.);
 // The stone keeps its colour. Only the very middle of the star is white.
 vec3 c=hue*(halo*.2+ray*.62)+vec3(1.)*(ray*.4*exp(-r*6.)+core*.34);
 float k=min(1.2,power);
 gl_FragColor=vec4(c*k*burn,min(.4,(halo*.05+ray*.25+core*.2)*k));
 #include <colorspace_fragment>
}`)),'Stars in the stones',115);
 parent.add(mesh);
 return {mesh,uniforms};
}

// --- what hangs in the air --------------------------------------------------------------------------

// Embers ride the wind until the field holds its breath, and then they hang there and take the
// colour of the stones. The front of light throws them outwards. What sinks afterwards is ash.
const count=170,box=[[13,47],[0,27],[-18,45]],steady=x=>x<=0?0:x<1?x*x*x-x**4/2:x-.5;
// How far the wind has carried them, and how far the ash has come down, in metres.
const travel=S=>2.1*(S-71-.94*3.5*steady((S-71)/3.5))+1.1*3*steady((S-82.4)/3),fallen=S=>1.3*3.4*steady((S-81.6)/3.4);
function air(parent){
 const next=rand(211),seed=[];
 for(let i=0;i<count;i++){const s=[next(),next(),next(),next()];for(let j=0;j<4;j++)seed.push(...s)}
 const geometry=quads(count);geometry.setAttribute('seed',new T.Float32BufferAttribute(seed,4));
 const uniforms={S:{value:0},gone:{value:0},sunk:{value:0},glow:{value:0},mild:{value:0},tall:{value:800},heart:{value:new T.Vector3()},near_:{value:new T.Color()},far_:{value:new T.Color()},burn:flareValue};
 const span=([a,b])=>`${a.toFixed(1)}+mod(`,[X,Y,Z]=box;
 const mesh=unseen(new T.Mesh(geometry,paint(uniforms,`
uniform float S,gone,sunk,glow,mild,tall,burn;uniform vec3 heart,near_,far_;attribute vec4 seed;
varying vec2 way;varying vec4 tone;varying float flake;
float border(float x,float a,float b,float w){return smoothstep(a,a+w,x)*(1.-smoothstep(b-w,b,x));}
void main(){
 vec3 at=vec3(${span(X)}seed.x*${X[1]}.+.72*gone+1.1*sin(seed.w*40.+gone*.21),${X[1]}.),
  ${span(Y)}seed.y*${Y[1]}.+.34*gone*(.5+seed.w)-sunk*(.62+.76*seed.w),${Y[1]}.),${span(Z)}seed.z*${Z[1]}.+1.9*gone*(.75+.5*seed.x),${Z[1]}.));
 float edge=border(at.x,${X[0]}.,${X[0]+X[1]}.,5.)*border(at.y,0.,${Y[1]}.,1.6)*border(at.z,${Z[0]}.,${Z[0]+Z[1]}.,5.);
 vec3 out_=at-vec3(${middle.map(v=>v.toFixed(1)).join(',')});float far=length(out_);out_/=max(far,.1);
 // When the front is here (see arrival in finale-blows.mjs).
 float age=S-(${snapped.toFixed(2)}+(sqrt(900.+96.*far)-30.)/48.),after=max(0.,age);
 at+=out_*(5.*(1.-exp(-2.2*after)));
 flake=smoothstep(.25,1.6,age);
 // Two in five are there before it. The others come loose in it.
 float here=mix(step(seed.w,.42),1.,smoothstep(0.,.4,age))*(1.-smoothstep(89.6,91.6,S+seed.x));
 float close=glow*exp(-dot(at-heart,at-heart)*.014),blaze=age>0.?exp(-2.6*age):0.;
 vec3 hot=mix(vec3(1.,.36,.09),mix(near_,far_,step(heart.x,at.x+4.*seed.x-2.)),min(1.,close*1.7))*(.75+1.5*close)*(.72+.28*sin(seed.x*50.+S*2.4));
 hot+=vec3(1.,.86,.62)*blaze*1.1;
 vec4 eye=modelViewMatrix*vec4(at,1.);float d=length(eye.xyz),pixel=2.*d/(projectionMatrix[1][1]*tall);
 float want=mix((.06+.06*seed.z)*(1.-.45*blaze),.1+.15*seed.z*seed.z,flake),size=max(want,pixel*1.1),turn=seed.x*30.+(1.6+2.*seed.w)*sunk*.55;
 vec2 p=position.xy;p=mix(p,vec2(p.x*cos(turn)-p.y*sin(turn)*.55,p.x*sin(turn)+p.y*cos(turn)*.55),flake);
 eye.xy+=p*size;way=position.xy;
 float seen=edge*here*min(1.,want/(pixel*.9))*smoothstep(8.,17.,d)*(1.-smoothstep(70.,95.,d));
 vec3 dust=mix(vec3(.13,.13,.155),vec3(.2,.15,.125),mild)*(.6+.8*abs(sin(turn*1.3)));
 tone=vec4(mix(hot*burn,dust,flake),seen);
 gl_Position=seen>.003?projectionMatrix*eye:vec4(2.,2.,2.,1.);
}`,`
varying vec2 way;varying vec4 tone;varying float flake;
void main(){
 // A crumb of light, or a scrap with three ragged sides.
 float r=length(way),dot_=pow(max(0.,1.-r),1.8),side=max(way.x*.93+way.y*.36,max(way.y*.88-way.x*.5,-way.x*.32-way.y*.95))+.09*sin(way.x*9.+way.y*4.)+.06*sin(way.y*13.);
 float k=mix(dot_*1.5,(1.-smoothstep(.4,.54,side))*.85,flake)*tone.a;
 gl_FragColor=vec4(tone.rgb*k,k*mix(.25,1.,flake));
 #include <colorspace_fragment>
}`)),'Embers and ash in the air',113);
 parent.add(mesh);
 return {mesh,uniforms};
}

// --- the whole of it ----------------------------------------------------------------------------------

// `snap` is the frame of the last stand, `stones` the six on their way, `fist` the glove they end
// in, `shell` the gauntlet they leave, `sockets` where they sit in both: [x, y, size, colour].
export function theChoice(snap,{stones,fist,hand,shell,plates,sockets}){
 const seats=sockets.map(([x,y])=>new T.Vector3(x,y,.5)),places=seats.map(()=>new T.Vector3()),was=seats.map(()=>new T.Vector3());
 // Pure light, a little paler than the stone itself.
 const hues=sockets.map(([,,,tint])=>new T.Color(tint).lerp(new T.Color('#ffffff'),.1)),levels=new Float32Array(6);
 const on={chBack:{value:new T.Matrix4()},chGem:{value:sockets.map(([x,y,r])=>new T.Vector4(x,y,.44,.09+.3*r))},chTint:{value:hues.map(()=>new T.Color(0,0,0))},chBurn:flareValue};
 for(const plate of plates)patch(plate,on,'finale-choice',pools);
 const star=stars(snap,places,hues),dust=air(snap);
 star.uniforms.lit.value=levels;
 const cool=bolts(snap,9,{core:'#ffffff',body:'#a9bdff',edge:'#7a2bff',name:'Arcs of the cool stones'}),warm=bolts(snap,9,{core:'#fffdf2',body:'#ffc873',edge:'#ff4a1a',name:'Arcs of the warm stones'});
 // The ways they crawl. A point is a stone, a place on the glove, or one on a finger.
 const gem=i=>({node:fist,at:seats[i]}),on_=(x,y,z)=>({node:fist,at:new T.Vector3(x,y,z)}),finger=(i,y,z=.17)=>({node:hand.fingers[i],at:new T.Vector3(0,y,z)});
 const ways=[
  // [which colour, from the waking of which stone, how long one takes, where in it a still picture finds it, …points]
  [cool,1,2.3,.5,gem(0),gem(1)],[warm,2,2.6,.42,gem(1),gem(2)],[warm,3,2.2,.55,gem(3),gem(2)],[warm,4,2.7,.5,gem(3),gem(4)],[cool,4,3.1,.24,gem(1),gem(4)],
  [warm,5,2.4,.47,gem(4),gem(5)],[cool,5,2.8,.58,gem(5),gem(0)],[warm,5,2.5,.85,gem(5),gem(2)],
  [cool,1,3.4,.44,gem(0),finger(0,.3),finger(0,.62,.1)],[cool,2,3.7,.7,gem(1),finger(1,.34),finger(1,.8,.05)],[warm,3,3.3,.36,gem(3),finger(3,.28),finger(3,.55,.1)],
  [cool,2,3.6,.52,gem(0),on_(-.74,.02,.42),on_(-.6,-.62,.36),on_(-.72,-.98,.1)],[warm,5,3.9,.6,gem(5),on_(-.2,-.6,.47),on_(-.12,-1.02,.42)],[warm,4,3.5,.34,gem(4),on_(.68,-.36,.42),on_(.52,-.72,.42),on_(.66,-1,.05)]
 ].map(([batch,by,over,phase,...points],n)=>({batch,by,over,phase,points,n}));
 // Where the light falls: on the face of the one who chose, on the other one, on his gauntlet
 // that is empty now, and from below on the breastplate. The lamps stand between the glove and
 // the faces, or the glove itself would burn out.
 const lights=[
  {of:[0,1],off:[-2.6,2.1,-3.6],reach:24,k:.95},{of:[2,3],off:[9.4,-1.2,-3.6],reach:31,k:1.9},{of:[4],off:[5.4,-4.4,-4],reach:26,k:1},{of:[5],off:[-2.4,-3.4,-2.6],reach:25,k:.8}
 ].map(l=>({...l,spot:spot('#ffffff',l.reach,snap)}));
 const lamp=spot('#ffab55',34,snap),into=new T.Matrix4(),centre=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),tone=new T.Color();
 const find=({node,at},out)=>out.copy(at).applyMatrix4(node.matrixWorld).applyMatrix4(into);
 // A place on the way, 0 to 1.
 const along=(points,u,out,help)=>{const j=min(points.length-2,Math.floor(u*(points.length-1)));return find(points[j],out).lerp(find(points[j+1],help),u*(points.length-1)-j)};
 const c=new T.Vector3();
 return {
  // Call it when all of them have taken their places. `take` is how far the stones have come, `W`
  // the second of the ride, and `A` the one the armies and the front of light are at.
  set(W,A,t,take){
   snap.updateWorldMatrix(true,false);into.copy(snap.matrixWorld).invert();
   fist.updateWorldMatrix(true,true);shell.updateWorldMatrix(true,false);
   on.chBack.value.copy(fist.matrixWorld).invert();
   const crossing=sin(PI*clamp(take)),settled=take>=1;
   centre.set(0,0,0);
   for(let i=0;i<6;i++){
    levels[i]=awake(i,W,crossing);
    places[i].copy(seats[i]).multiply(stones.scale).applyQuaternion(stones.quaternion).add(stones.position);centre.add(places[i]);
    on.chTint.value[i].copy(hues[i]).multiplyScalar(settled?1.05*levels[i]:0);
   }
   centre.multiplyScalar(1/6);
   star.mesh.visible=levels.some(l=>l>.01);
   // Threads from the old sockets, until they tear.
   cool.begin();warm.begin();
   const drawn=take>0&&take<1?swell(take,0,.1,.62,.98):0;
   if(drawn>0)for(let i=0;i<6;i++){
    a.copy(seats[i]).applyMatrix4(shell.matrixWorld).applyMatrix4(into);
    (i<2||i===4?cool:warm).put(a.x,a.y,a.z,places[i].x,places[i].y,places[i].z,{width:.13,power:.85*drawn,seed:11+7*i,sway:.06,run:1});
   }
   const drawnIn=(1-soft((W-hold)/.2))*(W<snapped?1:0);
   if(settled&&drawnIn>0)for(const {batch,by,over,phase,points,n} of ways){
    const open=soft((W-wakes[by]-.15-.09*(n%4))/.5)*drawnIn;
    if(open<=0)continue;
    // The head runs ahead, and the tail comes after it.
    const u=(t/over+phase)%1,head=soft(u/.45),tail=soft((u-.55)/.45),power=open*min(1,sin(PI*u)*1.8);
    along(points,head,a,c);along(points,tail,b,c);
    batch.put(b.x,b.y,b.z,a.x,a.y,a.z,{width:.12,power:.95*power,seed:3+5*n,sway:.15,fork:n%3?0:1,run:1});
   }
   cool.end(t);warm.end(t);
   for(const {of,off,k,spot:s} of lights){
    let sum=0;tone.setRGB(0,0,0);
    for(const i of of){sum+=levels[i];tone.r+=hues[i].r*levels[i];tone.g+=hues[i].g*levels[i];tone.b+=hues[i].b*levels[i]}
    s.power=k*min(1.25,sum/of.length)*(W<snapped?1:max(0,1-(W-snapped)*1.2));
    if(s.power<.002)continue;
    s.color.copy(tone).multiplyScalar(1/max(sum,1e-3));
    snap.localToWorld(s.position.set(centre.x+off[0],centre.y+off[1],centre.z+off[2]));
   }
   const {uniforms:u,mesh}=dust;
   mesh.visible=A>66&&A<91.8;
   if(mesh.visible){
    u.S.value=A;u.gone.value=travel(A);u.sunk.value=fallen(A);u.mild.value=warmth(A);u.tall.value=typeof innerHeight==='number'?innerHeight:800;
    u.heart.value.copy(centre);u.glow.value=min(1,(levels[0]+levels[2]+levels[4]+levels[5])*.42);
    u.near_.value.copy(hues[0]).lerp(hues[1],.5);u.far_.value.copy(hues[3]).lerp(hues[4],clamp((W-78.2)/1.2)*.5);
   }
   // It shines on him from below, and a hand's breadth nearer to him than it hangs, or whoever
   // kneels beside it would get all of it.
   lamp.power=1.75*soft((A-86.8)/2.6);
   if(lamp.power>.001)snap.localToWorld(lamp.position.set(kept.at[0]-1.7,kept.high-.7,kept.at[1]+2));
  },
  // The glove is lent to another scene. It goes there without any of this on it.
  rest(){for(const c of on.chTint.value)c.setRGB(0,0,0)}
 };
}
