// The Split Sound, a carrier silhouetted above the far ridge.
// It is one draw: a shape in the colour of the haze, and light on top. It stands
// further away than the lens can see, so it is drawn closer by and smaller by
// just as much, which looks exactly the same.
import * as T from './three.mjs';
import {at} from './finale-blows.mjs';

const {sin,cos,exp,min,PI}=Math,TAU=PI*2;
const tall=236,axle=.885;
export const stretch=[1.606,1.721];

function shape(){
 const at=[],tone=[],kind=[];
 // tone: a shade of the haze from 0 (dark) to 1, or how strong a light is.
 const tri=(k,a,b,c,s,t=s,u=s)=>{at.push(...a,...b,...c);tone.push(s,t,u);kind.push(k,k,k)};
 const quad=(k,a,b,c,d,s,t=s,u=s,v=s)=>{tri(k,a,b,c,s,t,u);tri(k,a,c,d,s,u,v)};
 // Broad outboard docks, split by three light wells. The smaller shapes
 // dropping below them let the eye measure the carrier against its landers.
 for(const d of [-1,1]){
  const p=(x,y,z=0)=>[d*x,y,z];
  quad(0,p(.02,.71),p(.64,.83),p(.91,.99),p(.11,.94),.14,.05,.38,.26);
  quad(0,p(.12,.73,.02),p(.55,.69,.02),p(.83,.9,.02),p(.3,.86,.02),.21,.1,.4,.29);
  for(let i=0;i<6;i++){
   const x=.07+i*.112,h=.69+.086*i/5;
   quad(0,p(x,h,.05),p(x+.087,h+.014,.05),p(x+.126,.91,.05),p(x+.036,.89,.05),.14,.22,.55,.28);
   quad(2,p(x,h,.06),p(x+.087,h+.014,.06),p(x+.087,h+.022,.06),p(x,h+.008,.06),.9);
  }
  for(const [x,y,w] of [[.42,.58,.09],[.18,.42,.054],[.75,.49,.054],[.32,.28,.04]]){
   quad(1,p(x-w,y),p(x,y-.034),p(x+w,y),p(x+.03,y+.017),.15,.04,.3,.26);
   quad(3,p(x-w*.7,y),p(x+w*.7,y),p(x+w*1.6,y-.15),p(x-w*1.6,y-.15),.24,.21,0,0);
  }
 }
 quad(0,[-.24,.63,.1],[.24,.63,.1],[.19,.85,.1],[-.19,.85,.1],.13,.17,.4,.37);
 for(const x of [-.14,0,.14]){
  quad(3,[x-.051,.66,.12],[x+.051,.66,.12],[x+.036,.7,.12],[x-.036,.7,.12],.98,.84,.36,.36);
  quad(3,[x-.051,.66,.12],[x+.051,.66,.12],[x+.19,.14,.12],[x-.19,.14,.12],.3,.27,0,0);
 }
 // What a stroke sends out: a thin ring round the mouth. Its corners say which way they
 // go and on which edge of the ring they are, the shader knows how far it has come.
 for(let i=0;i<48;i++)for(const [a,b,s,t] of [[1,2,0,1],[2,3,1,0]]){const p=(j,r)=>[r*cos(j/48*TAU),r*sin(j/48*TAU),-.2];quad(4,p(i,a),p(i,b),p(i+1,b),p(i+1,a),s,t,t,s)}
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(at,3));
 geometry.setAttribute('tone',new T.Float32BufferAttribute(tone,1));
 geometry.setAttribute('kind',new T.Float32BufferAttribute(kind,1));
 return geometry;
}

// It is at the end of its swing, once on this side and once on that, just when somebody
// down there is struck very hard. `strokes` are those two seconds of the ride.
export function horizon(parent,stage,{haze,burn},strokes=[at.ram,at.fall]){
 const uniforms={haze,burn,swing:{value:0},there:{value:1},flare:{value:1},ring:{value:new T.Vector2(0,0)}};
 const mesh=new T.Mesh(shape(),new T.ShaderMaterial({uniforms,side:T.DoubleSide,transparent:true,forceSinglePass:true,
  blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  vertexShader:`
attribute float tone,kind;uniform float swing;uniform vec2 ring;varying float shade,sort,high;
void main(){
 shade=tone;sort=kind;high=position.y;
 vec3 p=position;
 if(kind>3.5){float l=length(p.xy);p.xy=vec2(0.,.5)+p.xy/l*(ring.x+(l-2.)*(.02+.07*ring.x));shade*=ring.y;}
 else if(kind<1.5&&kind>.5||kind>2.5){float s=sin(swing),c=cos(swing);p.xy=vec2(0.,${axle})+mat2(c,s,-s,c)*(p.xy-vec2(0.,${axle}));}
 // As far as the lens reaches, and no further.
 vec3 centre=(modelMatrix*vec4(0.,.5,0.,1.)).xyz-cameraPosition,world=(modelMatrix*vec4(p,1.)).xyz-cameraPosition;
 gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+world*min(1.,960./length(centre)),1.);
}`,
  fragmentShader:`
uniform vec3 haze;uniform float burn,there,flare;varying float shade,sort,high;
void main(){
 if(sort>3.5)gl_FragColor=vec4(vec3(1.,.5,.2)*shade*there*burn,0.);
 else if(sort>1.5){ // light is added, and what burns hides the iron behind it
  vec3 c=mix(vec3(1.,.36,.08),vec3(1.,.72,.34),clamp(shade,0.,1.));
  gl_FragColor=vec4(c*shade*there*burn*(sort>2.5?flare:.9),.6*smoothstep(.35,1.,shade)*there);
 }else{
  vec3 c=haze*mix(.3,.86,shade);
  gl_FragColor=vec4(mix(c,haze,clamp(.86-.62*high,.3,.94)),1.)*there;
 }
 #include <colorspace_fragment>
}`}));
 // Straight on from the last stretch of the push, a little to the left.
 const q=1.6913,yaw=stage.heading(q)+.53,p=stage.flat(q,0),far=905;
 mesh.position.set(p.x+sin(yaw)*far,p.y-9,p.z+cos(yaw)*far);
 mesh.rotation.y=yaw+PI;mesh.scale.setScalar(tall);
 mesh.name='Split Sound · carrier';mesh.renderOrder=-1;mesh.frustumCulled=false;
 mesh.userData.opticalOnly=true;mesh.raycast=()=>{};mesh.visible=false;
 parent.add(mesh);
 return (t,p)=>{
  mesh.visible=p>=stretch[0]&&p<stretch[1];
  if(!mesh.visible)return;
  const S=stage.clock.at(p),[one,two]=strokes,a=PI*(S-one)/(two-one),age=S<one?99:S-(S<two?one:two);
  uniforms.swing.value=t?.064*cos(a):.04;
  // It is loudest at the end of every swing, and loudest of all at those two.
  const struck=t&&age<9?exp(-1.3*age):0;
  uniforms.flare.value=t?.7+.35*cos(a)**4+1.5*struck:.95;
  uniforms.ring.value.set(.19+1.5*(1-exp(-.42*age)),struck?.42*exp(-1.15*age)*min(1,age*9):0);
  uniforms.there.value=1;
 };
}
