// The largest bell of the Rust Choir. It stands at the far end of the valley, as
// high as a hill, and swings while the last push is fought out below it.
//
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
 // A stilt seen from the front: a flat strut with a lit edge.
 const strut=(k,[x0,y0],[x1,y1],w0,w1,z,s)=>{
  const l=Math.hypot(x1-x0,y1-y0),nx=(y1-y0)/l,ny=-(x1-x0)/l,p=(x,y,w)=>[x+nx*w,y+ny*w,z],q=(x,y,w)=>[x-nx*w,y-ny*w,z];
  quad(k,p(x0,y0,w0),q(x0,y0,w0),q(x1,y1,w1),p(x1,y1,w1),s);
  quad(k,p(x0,y0,w0),p(x0,y0,w0*.35),p(x1,y1,w1*.35),p(x1,y1,w1),s+.2);
 };
 for(const [z,s,push] of [[-.1,.42,.05],[.1,.16,0]])for(const d of [-1,1]){
  const top=[d*.035,.9],hip=[d*(.2+push),.715],knee=[d*(.33+push),.47],foot=[d*(.415+push*1.4),-.05];
  strut(0,top,hip,.021,.026,z,s);strut(0,hip,knee,.024,.03,z,s);strut(0,knee,foot,.028,.013,z,s);
  // Braces, and a knuckle at every joint.
  strut(0,[d*(.18+push),.735],[d*.03,.79],.008,.008,z,s);strut(0,[d*(.33+push),.47],[d*(.215+push),.6],.007,.007,z-.001,s);
  for(const [[x,y],r] of [[hip,.036],[knee,.043]])for(let i=0;i<7;i++){const a=i/7*TAU,b=(i+1)/7*TAU;tri(0,[x,y,z+.002],[x+r*cos(a),y+r*sin(a),z+.002],[x+r*cos(b),y+r*sin(b),z+.002],s+(a>PI?0:.12))}
 }
 // The yoke with the fork of the Choir on it.
 quad(0,[-.075,.865,.12],[.075,.865,.12],[.055,.935,.12],[-.055,.935,.12],.12,.12,.34,.34);
 strut(0,[0,.93],[0,.965],.011,.011,.12,.14);strut(0,[-.04,.968],[.04,.968],.009,.009,.12,.18);
 for(const d of [-1,1])strut(0,[d*.036,.965],[d*.036,1.045],.008,.007,.12,.2);
 // The bell: rings from the crown to the lip, brighter towards the light.
 const rings=[[.86,.028],[.835,.062],[.79,.09],[.68,.108],[.56,.135],[.49,.17],[.465,.186]],n=14;
 for(let i=1;i<rings.length;i++)for(let j=0;j<n;j++){
  const p=(r,m)=>{const a=PI*m/n;return [-r[1]*cos(a),r[0],.04+r[1]*sin(a)*.8]},s=m=>.08+.42*(m/n)**2.2+(i===4?.1:0);
  quad(1,p(rings[i-1],j),p(rings[i],j),p(rings[i],j+1),p(rings[i-1],j+1),s(j),s(j),s(j+1),s(j+1));
 }
 // The crack, with the fire showing through it.
 const crack=[[.012,.462,.015],[-.014,.53,.012],[.013,.59,.009],[-.004,.655,.003]];
 for(let i=1;i<crack.length;i++){const [x0,y0,w0]=crack[i-1],[x1,y1,w1]=crack[i];quad(3,[x0-w0,y0,.2],[x0+w0,y0,.2],[x1+w1,y1,.2],[x1-w1,y1,.2],.9,.9,.5,.5)}
 // The mouth, and what falls out of it through the smoke.
 for(let j=0;j<n;j++){const p=m=>{const a=TAU*m/n;return [.176*cos(a),.462+.017*sin(a),.1]};tri(3,[0,.462,.1],p(j),p(j+1),1.3,.7,.7)}
 // The light is thin long before it reaches the ground, so it has no end.
 const lip=[-.17,-.085,0,.085,.17],way=[-.29,-.145,0,.145,.29],far=[-.4,-.2,0,.2,.4],rays=[0,.2,.34,.2,0],thin=[0,.05,.085,.05,0];
 for(let i=1;i<5;i++){
  quad(3,[lip[i-1],.46,.11],[lip[i],.46,.11],[way[i],.21,.11],[way[i-1],.21,.11],rays[i-1],rays[i],thin[i],thin[i-1]);
  quad(3,[way[i-1],.21,.11],[way[i],.21,.11],[far[i],-.02,.11],[far[i-1],-.02,.11],thin[i-1],thin[i],0,0);
 }
 // What a stroke sends out: a thin ring round the mouth. Its corners say which way they
 // go and on which edge of the ring they are, the shader knows how far it has come.
 for(let i=0;i<48;i++)for(const [a,b,s,t] of [[1,2,0,1],[2,3,1,0]]){const p=(j,r)=>[r*cos(j/48*TAU),r*sin(j/48*TAU),-.2];quad(4,p(i,a),p(i,b),p(i+1,b),p(i+1,a),s,t,t,s)}
 // Somebody lives up there: a few small lamps on the struts.
 for(const [x,y] of [[-.16,.755],[.21,.7],[-.31,.5],[.345,.44],[-.36,.3],[.385,.2],[.03,.9],[-.045,.885]]){const r=.0045;quad(2,[x-r,y-r,.13],[x+r,y-r,.13],[x+r,y+r,.13],[x-r,y+r,.13],1)}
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
 const mesh=new T.Mesh(shape(),new T.ShaderMaterial({uniforms,side:T.DoubleSide,transparent:true,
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
 mesh.name='The great bell at the end of the valley';mesh.renderOrder=-1;mesh.frustumCulled=false;
 mesh.userData.opticalOnly=true;mesh.raycast=()=>{};mesh.visible=false;
 parent.add(mesh);
 return (t,p)=>{
  mesh.visible=p>=stretch[0]&&p<stretch[1];
  if(!mesh.visible)return;
  const S=stage.clock.at(p),[one,two]=strokes,a=PI*(S-one)/(two-one),age=S<one?99:S-(S<two?one:two);
  uniforms.swing.value=t?.36*cos(a):.22;
  // It is loudest at the end of every swing, and loudest of all at those two.
  const struck=t&&age<9?exp(-1.3*age):0;
  uniforms.flare.value=t?.7+.35*cos(a)**4+1.5*struck:.95;
  uniforms.ring.value.set(.19+1.5*(1-exp(-.42*age)),struck?.42*exp(-1.15*age)*min(1,age*9):0);
  uniforms.there.value=1;
 };
}
