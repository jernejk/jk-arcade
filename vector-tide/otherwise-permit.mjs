// One small branch has grown without a permit. Two keepers go after it with a
// pump car and the great seal, corner it in front of the form that forbids it,
// and look at the tiny lamp it carries. They look at each other. Then they do it
// properly, and it may grow wherever it likes.
import {BufferGeometry,DoubleSide,Float32BufferAttribute,Mesh,Object3D,ShaderMaterial,Vector3} from './three.mjs';
import {Section} from './city-geometry.mjs';
import {clamp,ease,lamp,mix,pour,slab,still,swell,track,wall} from './realm-kit.mjs';
import {keeperWear as wear} from './otherwise-people.mjs';
import {paint as c} from './otherwise-boxes.mjs';
import {beamHigh,beamTilt,pumpBeam,pumpCar,ride,stroke} from './otherwise-lines.mjs';
import {spot} from './spots.mjs';
import {flareValue} from './tune.mjs';

const {sin,cos,atan2,hypot,max,min,PI}=Math,TAU=PI*2;
// Laps of the story, in order: it bolts, they give chase, it is cornered, they
// are off the car, they bend down to it, they look at each other, the seal goes
// up, the seal lands, and the branch is free.
export const permit={bolt:1.9922,chase:1.994,corner:2.0108,stop:2.0123,off:2.012,peer:2.0144,look:2.0179,lift:2.0203,seal:2.0228,free:2.0234,gone:2.0273};
const m=permit,size=3.3;
// What a still shows: still on their car, bent over it, looking at each other, and the
// branch long gone with its papers.
const rests=[2.0119,2.0146,2.0195,m.gone+.0002];
// Gather speed over the first part of the way and lose it over the last.
const roll=(u,i=.16,o=.22)=>{const x=clamp(u),v=1/(1-i/2-o/2);return x<i?v*x*x/(2*i):x>1-o?1-v*(1-x)*(1-x)/(2*o):v*(x-i/2)};

export function permitScene({k,layer,course,cast,ground,props}){
 const at=(q,x,y)=>course.point(q%1,x,y).p,g=k.node(layer,0,0,0,'Without a permit'),s=new Section();
 // The siding runs right beside the road and turns away in front of the desk, so
 // that the car never stands between the desk and the rider.
 const q0=1.0014,home=1.0302,q1=home-.0003,n=36,siding=q=>20+9*ease((q-home+.0041)/.0036);
 const rail=track(Array.from({length:n+1},(_,i)=>{const q=mix(q0,q1,i/n);return at(q,siding(q),.45)}),2);
 for(let i=0;i<n;i++){
  const a=mix(q0,q1,i/n),b=mix(q0,q1,(i+1)/n),p=(q,x,y)=>at(q,siding(q)+x,y).toArray();
  s.face(0x1c2546,p(a,-1.9,-.25),p(b,-1.9,-.25),p(b,2,-.25),p(a,2,-.25));
  s.face(0x141b36,p(a,-1.9,-1.2),p(b,-1.9,-1.2),p(b,-1.9,-.25),p(a,-1.9,-.25));
  for(const x of [-1.5,1.5])s.face('#aebbd8',p(a,x-.14,.02),p(b,x-.14,.02),p(b,x+.14,.02),p(a,x+.14,.02));
  for(const u of [.2,.7]){const q=mix(a,b,u),w=.00016;s.face(0x8a5a34,p(q-w,-1.8,-.16),p(q+w,-1.8,-.16),p(q+w,1.8,-.16),p(q-w,1.8,-.16))}
 }
 // An apron, and on it the form, already filled in, on an easel as tall as a
 // house and turned to whoever comes along the road.
 const f=course.point(home%1).forward,yaw=atan2(-f.x,-f.z),base=at(home,22,-.2),apron=wall(s,base.x,base.y,base.z,yaw);
 const deck=(x0,x1,z0,z1,y)=>slab(x0,x1,z0,z1,y).map(([x,v,z])=>apron.at(x,v,z));
 s.hull(c.navy,deck(-4.6,12,-8,9.5,-1.3),deck(-4.6,12,-8,9.5,-.1));
 s.face(c.porcelain,...deck(-4.6,-4,-8,9.5,-.04));
 for(const [x,z] of [[-2,-6],[9,-6],[9,7],[-2,7]])s.beam(c.navy,apron.at(x,-60,z),apron.at(x,-1,z),1.1);
 const turn=yaw-.3,stage=wall(s,...apron.at(2.7,0,0),turn),tilt=.38;
 const page=(u,v,out=0)=>stage.at(u,.9+v*cos(tilt)+out*sin(tilt),-1.2-v*sin(tilt)+out*cos(tilt));
 const sheet=(tone,u0,v0,u1,v1,out)=>s.face(tone,page(u0,v0,out),page(u1,v0,out),page(u1,v1,out),page(u0,v1,out));
 for(const x of [-4.4,4.4]){s.beam(0x7b4a30,stage.at(x,-.1,-.6),page(x,7.9,-.35),.5);s.beam(0x5c3a28,stage.at(x,-.1,-6.6),page(x,7,-.5),.4)}
 // Lamplight falls on it from above. The foot stays dark, for what is held there.
 sheet(0x7b4a30,-5.6,-.35,5.6,7.75,0);sheet(['#4b4238','#75684f','#b9a982','#a08f6c'],-5.25,0,5.25,4.2,.08);sheet(['#a08f6c','#b9a982','#eadcb8','#eadcb8'],-5.25,4.2,5.25,7.4,.08);
 for(const [v,w] of [[4.75,9.2],[4.3,7.1],[.55,9.4]])sheet('#7a6d54',-4.6,v,-4.6+w,v+.17,.13);
 // Letters on the slope: written flat, then laid down and turned a little.
 const write=(tone,words,u,v,high,out,to=s,lean=0)=>{
  const ct=cos(lean),st=sin(lean),paper={face:(colour,...corners)=>to.face(colour,...corners.map(([x,y,z])=>page(u+x*ct-y*st,v+x*st+y*ct,out+z)))};
  wall(paper,0,0,0).text(tone,words,0,-high/2,high,{out:0,weight:.2});
 };
 write('#c2432c','NO PERMIT',0,6.2,1.28,.14);
 pour(ground,s,g);
 // What the seal leaves behind.
 const mark=new Section(),middle=[1.25,2.75],ink='#0b7a4c';
 const ringed=(r,wide)=>{for(let i=0;i<14;i++){const p=(j,q)=>{const a=j*TAU/14;return page(middle[0]+q*1.62*cos(a),middle[1]+q*sin(a),.2)};mark.face(ink,p(i,r),p(i+1,r),p(i+1,r+wide),p(i,r+wide))}};
 ringed(1.95,.24);write(ink,'APPROVED',...middle,1.02,.22,mark,.1);
 const centre=new Vector3(...page(...middle,.2)),back=new Object3D();back.position.copy(centre).negate();
 const stamped=props.add(s=>pour(s,mark,back));

 // The branch: along the siding, up into a crook between the two of them, and,
 // once it is allowed to, over the road and away.
 const spotAt=([u,v,out])=>new Vector3(...stage.at(u,v,out));
 const first=Array.from({length:16},(_,i)=>{const u=i/15;return at(mix(1.0002,home-.0039,u),20+(i?.8*sin(i*2.1):3),i?1.6+.8*sin(i*2.7):.4)});
 first.push(...[[-1.6,.2,8.6],[-1.9,.2,6.2],[-2,.7,4.6],[-1.9,2.4,3.8],[-2.1,4.2,3.3],[-2.7,4.8,3.1],[-3.2,4,3.1]].map(spotAt));
 const caught=track(first,1.5),rise=[[-3.4,8.8,.6],[-5.6,13.6,-5],[-13,18,-9],[-22,21.5,-9],[-32,26,-6],[-40,36,-6],[-43,52,-12],[-40,72,-22],[-44,100,-36]].map(p=>new Vector3(...apron.at(...p)));
 const whole=track([...caught.spots,...rise],1.5),shoot=growing(whole);g.add(shoot.mesh);
 const lantern=k.node(g,0,0,0,'Its own small lamp'),glow=spot('#ffd27a',38,lantern);
 const bud=props.add(s=>{lamp(s,0,0,0,.66,'#ffb03a',1.35);lamp(s,0,0,0,.4,'#fff6d2',2.7)});
 // How far along the whole branch the crook is.
 const hook=(()=>{let best=0,near=1e9;const end=caught.spots.at(-1);whole.spots.forEach((p,i)=>{const d=p.distanceTo(end);if(d<near){near=d;best=i}});return best/(whole.spots.length-1)*whole.length})();
 const reach=(p,t)=>{
  const run=hook*roll((p-m.bolt)/(m.corner-m.bolt),.1,.08),over=ease((p-m.free)/(m.gone-m.free));
  // It bumps the end, shrinks back and sits there trembling.
  return run-(t?2.6*swell(p,m.corner,m.corner+.0007,m.corner+.0009,m.corner+.003):0)+(whole.length-hook)*over;
 };

 const car=props.add(pumpCar),beam=props.add(pumpBeam),mine=[stamped,bud,car,beam],put=props.at;
 const carAt=p=>4+(rail.length-9)*roll((p-m.chase)/(m.stop-m.chase));
 // Two keepers. The first pumps, the second has the seal. Off the car, one runs
 // round to the far side, so that the branch has a face on either hand.
 const spots=[[-5.5,-.1,3.1],[-.2,-.1,3.2]].map(spotAt),aside=spotAt([5.4,-.1,3]),strike=spotAt([1.1,-.1,3.7]);
 const place=new Vector3(),near=(a,b,u)=>{let d=b-a;d=atan2(sin(d),cos(d));return a+d*u};
 const actor=(i,p,t,to)=>{
  const hop=ease((p-m.off)/(m.peer-m.off)),facing=turn+(i?-PI/2:PI/2);
  if(hop<1){
   place.copy(rail.at(clamp((carAt(p)+(i?2.3:-2.3))/rail.length)*rail.length));place.y+=1.45;
   const h=rail.heading,way=atan2(h.x,h.z),jump=clamp(hop/.45);
   to.position.copy(place).lerp(spots[i],hop);to.position.y+=2.6*4*jump*(1-jump);
   to.rotation.set(0,hop<.7?near(way,turn-PI/2,ease(hop/.3)):near(turn-PI/2,facing,ease((hop-.7)/.3)),0);
   if(hop<=0)return i?['seal',t/.52]:['pump',t/stroke];
   return ['run',hop*place.distanceTo(spots[i])/(2.17*size)];
  }
  const up=ease((p-m.look)/.0008),party=ease((p-m.seal-.0009)/.0012);
  if(i){
   const swing=ease((p-m.lift+.0006)/.0012);
   to.position.copy(spots[1]).lerp(strike,swing).lerp(aside,party);
   to.rotation.set(0,near(near(facing,turn+PI,swing),turn-1,party),0);
   if(party>0)return ['slam',1,'cheer',t/.92+.4,party];
   if(p>m.lift)return ['slam',(p-m.lift)/(m.seal-m.lift)*.5,null,0,0];
   return ['lean',.25,'ready',(p-m.look)/(m.lift-m.look)*.8,up];
  }
  to.position.copy(spots[0]);to.rotation.set(0,near(facing,turn-1,party),0);
  return party>0?['nod',.2,'cheer',t/.92,party]:['peer',.25,'nod',(p-m.look)/(m.lift-m.look)*.8,up];
 };
 cast.push(...[0,1].map(i=>({spot:new Vector3(),yaw:0,from:1.951,to:m.gone+.004,scale:size,carry:i?[wear.seal]:[],play:(t,p,to)=>actor(i,still(t,p,rests),t,to)})));
 return {rest(){glow.power=0},update(t,p){
  g.visible=p>=1.951&&p<2.036;
  if(!g.visible){glow.power=0;for(const i of mine)props.hide(i);return}
  p=still(t,p,rests);
  const length=reach(p,t),wild=t===0?0:swell(p,m.bolt,m.bolt+.002,m.corner,m.corner+.001),shy=t===0?0:swell(p,m.corner,m.corner+.0012,m.seal,m.free);
  shoot.set(length,t,.9*wild+.14*shy,ease((p-m.seal)/.0012));
  const tip=whole.at(max(.1,length));
  lantern.position.copy(tip);lantern.position.y+=.55*wild*sin(t*13)-.45;
  // It shrinks a little when they come close, and burns twice as big when free.
  const proud=ease((p-m.seal)/.0014);
  lantern.scale.setScalar(1-.25*swell(p,m.corner,m.peer,m.look,m.lift)+1.1*proud);
  if(length>1&&p<m.gone+.006)props.follow(bud,lantern);else props.hide(bud);
  glow.position.copy(lantern.position);glow.power=(.5+.8*proud)*ease(length/12)*(1-ease((p-m.gone)/.004));
  const moving=1-ease((p-m.stop+.001)/.0016),d=carAt(p);
  put.scale.setScalar(1);ride(put,rail,d);props.put(car);
  ride(put,rail,d,beamHigh);put.rotation.x+=beamTilt(t/stroke)*moving;props.put(beam);
  const hit=(p-m.seal)/.0011;
  if(hit>0){put.position.copy(centre);put.rotation.set(0,0,0);put.scale.setScalar(1+.5*(1-ease(hit)));props.put(stamped)}else props.hide(stamped);
 }};
}

// A living twig that is only as long as it has grown. Leaves open behind the tip
// once it has its papers.
function growing(line){
 const xyz=[],data=[],index=[],{spots,length}=line,last=spots.length-1,h=new Vector3(),a=new Vector3(1,0,0),b=new Vector3(),n=5;
 spots.forEach((p,i)=>{
  h.subVectors(spots[min(last,i+1)],spots[max(0,i-1)]).normalize();
  a.addScaledVector(h,-a.dot(h)).normalize();b.crossVectors(h,a);
  const along=length*i/last;
  for(let j=0;j<n;j++){const w=j/n*TAU;xyz.push(p.x,p.y,p.z);data.push(a.x*cos(w)+b.x*sin(w),a.y*cos(w)+b.y*sin(w),a.z*cos(w)+b.z*sin(w),along)}
  if(i)for(let j=0;j<n;j++){const u=(i-1)*n+j,v=(i-1)*n+(j+1)%n;index.push(u,v,u+n,u+n,v,v+n)}
 });
 for(let i=6;i<last;i+=4)for(const d of [-1,1]){
  const p=spots[i],q=spots[min(last,i+1)],first=xyz.length/3,along=length*i/last,big=1.5+.7*((i*7)%5)/5;
  h.subVectors(q,p).normalize();b.set(-h.z,.35,h.x).normalize().multiplyScalar(d*big);
  for(const [x,y,z] of [[0,0,0],[b.x*.55+h.x*.2,b.y*.55+.3,b.z*.55+h.z*.2],[b.x*1.25+h.x*.9,b.y+.5,b.z*1.25+h.z*.9],[b.x*.5+h.x*.9,b.y*.5,b.z*.5+h.z*.9]]){xyz.push(p.x,p.y,p.z);data.push(x,y,z,-along-1)}
  index.push(first,first+1,first+2,first,first+2,first+3);
 }
 const geometry=new BufferGeometry().setIndex(index);
 geometry.setAttribute('position',new Float32BufferAttribute(xyz,3));geometry.setAttribute('data',new Float32BufferAttribute(data,4));
 // The shader gives the twig its thickness, opens the leaves and lets the tip whip
 // about. The ball the lens asks for has room for all of that.
 geometry.computeBoundingSphere();
 const {center}=geometry.boundingSphere;let far=0;
 for(let i=0,j=0;i<xyz.length;i+=3,j+=4)far=max(far,hypot(xyz[i]-center.x,xyz[i+1]-center.y,xyz[i+2]-center.z)+(data[j+3]<0?hypot(data[j],data[j+1],data[j+2]):.6));
 geometry.boundingSphere.radius=far+1.4;
 const uniforms={reach:{value:0},wild:{value:0},open:{value:0},clock:{value:0},flare:flareValue};
 const mesh=new Mesh(geometry,new ShaderMaterial({uniforms,side:DoubleSide,
  vertexShader:`attribute vec4 data;uniform float reach,wild,open,clock;varying vec3 twig;
  void main(){
   float leafy=step(data.w,-.5),along=leafy>.5?-data.w-1.:data.w,left=reach-along;
   float thick=mix(.22,.6,smoothstep(0.,16.,left))*(1.-leafy);
   vec3 p=position+data.xyz*mix(thick,open*smoothstep(1.,14.,left),leafy);
   // The tip whips about while it runs, the rest lies still.
   float whip=wild*exp(-max(left,0.)*.09);
   p.y+=whip*sin(clock*13.-along*.4);p.x+=whip*.8*sin(clock*11.-along*.33+1.);
   twig=vec3(left,leafy,dot(normalize(mat3(modelViewMatrix)*data.xyz+vec3(0.,0.,.0001)),vec3(0.,0.,1.)));
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`,
  fragmentShader:`uniform float flare,open;varying vec3 twig;
  void main(){
   if(twig.x<0.)discard;
   float face=max(twig.z,0.),tip=exp(-twig.x*.2);
   vec3 bark=mix(vec3(.02,.2,.1),vec3(.24,.95,.48),face*face),c=mix(bark,mix(vec3(.18,.72,.36),vec3(.62,1.,.55),step(.02,fract(twig.x*.31)-.5)),twig.y);
   c=mix(c,vec3(1.,.86,.5),tip*.75)*(1.+.25*open);
   gl_FragColor=vec4(c*flare,1.);
   #include <colorspace_fragment>
  }`}));
 mesh.name='A branch without a permit';
 return {mesh,set(length,t,wild,open){uniforms.reach.value=length;uniforms.wild.value=wild;uniforms.open.value=open;uniforms.clock.value=t}};
}
