// The lines of the Office of Otherwise: rails of light that climb into the
// branches, what runs on them, and the glass post tubes beside the road.
import {BufferGeometry,DoubleSide,Float32BufferAttribute,Mesh,ShaderMaterial,UniformsLib,UniformsUtils,Vector3} from './three.mjs';
import {Section} from './city-geometry.mjs';
import {can,flock,lamp,slab} from './realm-kit.mjs';
import {flareValue} from './tune.mjs';

const {sin,cos,atan2,asin,max,PI}=Math,TAU=PI*2;
const light=(name,vertexShader,fragmentShader,uniforms)=>{
 const m=new ShaderMaterial({vertexShader,fragmentShader,fog:true,transparent:true,depthWrite:false,side:DoubleSide,premultipliedAlpha:true,
  uniforms:{...UniformsUtils.clone(UniformsLib.fog),flare:flareValue,beat:{value:0},...uniforms}});
 m.name=name;return m;
};
// Light dies away in the haze instead of taking its colour.
const haze=`uniform float fogDensity;varying float deep;float clear(){return exp(-fogDensity*fogDensity*deep*deep*.8);}`;
const most=16;

// Each line is two rails, always turned to the eye and never thinner than a
// pixel, over a bed of sleepers. `grow` is how far a line has been laid, `hot`
// how fresh the pull of its lever is.
export function lightRails(parent,lines,{gauge=1.7}={}){
 const xyz=[],way=[],data=[],index=[],side=new Vector3(),up=new Vector3(0,1,0),h=new Vector3();
 lines.forEach((line,n)=>{
  const {spots,length}=line,last=spots.length-1;
  side.set(0,0,0);
  const strips=[[],[],[]];
  spots.forEach((p,i)=>{
   h.subVectors(spots[Math.min(last,i+1)],spots[max(0,i-1)]).normalize();
   if(i===0)side.crossVectors(h,up).normalize();
   else side.addScaledVector(h,-side.dot(h)).normalize();
   const along=length*i/last;
   for(const [strip,offset,edges] of [[0,-gauge,[-1,1]],[1,gauge,[-1,1]],[2,0,[-2,2]]]){
    strips[strip].push(xyz.length/3);
    for(const edge of edges){
     const d=strip===2?edge*gauge*.7:offset;
     xyz.push(p.x+side.x*d,p.y+side.y*d,p.z+side.z*d);way.push(h.x,h.y,h.z);data.push(edge,along,n,length);
    }
   }
  });
  for(const strip of strips)for(let i=1;i<strip.length;i++){const a=strip[i-1],b=strip[i];index.push(a,a+1,b,b,a+1,b+1)}
 });
 const geometry=new BufferGeometry().setIndex(index);
 geometry.setAttribute('position',new Float32BufferAttribute(xyz,3));
 geometry.setAttribute('way',new Float32BufferAttribute(way,3));
 geometry.setAttribute('data',new Float32BufferAttribute(data,4));
 const grow={value:new Float32Array(most)},hot={value:new Float32Array(most)};
 const material=light('Rails of light',`
  attribute vec3 way;attribute vec4 data;uniform float grow[${most}],hot[${most}];
  varying vec4 line;varying float fresh,deep,bed;
  void main(){
   vec4 mvPosition=modelViewMatrix*vec4(position,1.);
   int n=int(data.z+.5);
   if(abs(data.x)<1.5){
    vec3 across=cross(normalize(mat3(modelViewMatrix)*way),mvPosition.xyz);
    mvPosition.xyz+=across/max(length(across),.001)*data.x*max(.26,-mvPosition.z/projectionMatrix[1][1]*.0026);
   }
   line=vec4(data.x,data.y,data.y/data.w,(grow[n]*1.02-data.y/data.w)*data.w);fresh=hot[n];deep=-mvPosition.z;
   // Across the bed line.x runs from -2 to 2 and passes through every value of a
   // rail on the way. This number is the same all over a strip.
   bed=step(1.5,abs(data.x));
   gl_Position=projectionMatrix*mvPosition;
  }`,`
  uniform float beat,flare;varying vec4 line;varying float fresh,bed;${haze}
  void main(){
   // A slope is only defined before the first branch that depends on the pixel.
   float s=line.y/3.4,w=fwidth(s);
   if(line.w<0.)discard;
   // Lamplight gold at the foot, the green of the tree where it joins a bough.
   vec3 ink=mix(vec3(1.,.66,.26),vec3(.3,1.,.5),smoothstep(.42,.9,line.z));
   float fade=(1.-smoothstep(.74,1.,line.z))*clear(),tip=exp(-line.w*.16);
   float run=fract(line.y/64.-beat*.5),pulse=smoothstep(.66,.97,run)*(1.-smoothstep(.97,1.,run));
   vec3 c;float body;
   if(bed<.5){
    // The rail covers what is behind it, or it would bleach against the tree.
    body=exp(-line.x*line.x*3.4);
    c=mix(ink,vec3(1.,.95,.8),.3*pulse+.5*tip+.35*fresh)*body*(.72+1.1*pulse+1.2*tip+.8*fresh);body*=.9;
   }else{
    float bar=smoothstep(0.,.05+w,fract(s))*(1.-smoothstep(.2,.25+w,fract(s)));
    bar=mix(bar,.22,smoothstep(.3,.8,w))*(1.-smoothstep(1.75,2.,abs(line.x)));
    c=ink*(.2+.3*fresh+.5*tip+.25*pulse)*bar;body=.3*bar;
   }
   gl_FragColor=vec4(c*flare,body)*fade;
   #include <colorspace_fragment>
  }`,{grow,hot});
 const mesh=new Mesh(geometry,material);
 mesh.name='Lines of otherwise';mesh.frustumCulled=false;mesh.renderOrder=2;mesh.userData.opticalOnly=true;mesh.raycast=()=>{};
 parent.add(mesh);
 return {mesh,grow:grow.value,hot:hot.value,update(t){material.uniforms.beat.value=t}};
}

// Put a thing on a line: nose along the heading, wheels down.
export function ride(at,line,d,lift=0){
 const p=line.at(d),h=line.heading;
 at.position.set(p.x,p.y+lift,p.z);at.rotation.set(-asin(max(-1,Math.min(1,h.y))),atan2(h.x,h.z),0);
}

const cobalt=0x3558d8,cream=0xf4f1e8,brass=0xd8a748,iron=0x20263c;
function coach(){
 const s=new Section(),x=2.35;
 s.hull(cobalt,slab(-x,x,-8,8,1.1),slab(-x,x,-8,8,3),false);
 s.hull(cream,slab(-x-.04,x+.04,-8,8,2.9),slab(-x-.04,x+.04,-8,8,3.2),false);
 s.hull(cobalt,slab(-x,x,-8,8,5.4),slab(-x,x,-8,8,6),false);
 s.hull([0xc9d4ec,0xc9d4ec,0xf4f1e8,0xf4f1e8],slab(-x-.2,x+.2,-8.2,8.2,6),slab(-1.2,1.2,-8,8,6.9));
 for(const z of [-7.9,-4.7,-1.6,1.6,4.7,7.9])for(const d of [-1,1])s.block(cobalt,d*(x-.05),4.3,z,.2,2.3,.55);
 // The lit saloon behind the open windows, and the people who ride at night.
 for(const d of [-1,1]){
  s.face(['#c9803f','#c9803f','#ffd898','#ffd898'],[d*.5,3,-7.8],[d*.5,3,7.8],[d*.5,5.6,7.8],[d*.5,5.6,-7.8]);
  for(const [z,tall] of [[-6.2,.9],[-3.3,1.2],[-.2,1],[2.9,1.25],[6.1,.95]]){
   s.block('#2b1f33',d*1.5,3+tall*.45,z,.5,tall*.9,.9);s.drum('#2b1f33',d*1.5,3+tall*.9,z,.34,.26,.62,5);
  }
 }
 for(const z of [-5.4,5.4])s.block(iron,0,.6,z,3.6,1.1,3.4);
 s.block('#ff5636',0,5.1,-8.15,.6,.6,.1);
 return s;
}
function engine(){
 const s=new Section();
 // A round boiler laid along z.
 const lie=(z,r)=>Array.from({length:8},(_,i)=>{const a=(i+.5)/8*TAU;return [r*cos(a),3.5+r*sin(a),z]});
 s.hull(cobalt,lie(-2,2),lie(7.4,2),false);can(s,brass,lie(7.4,2.1),lie(7.9,2.1));s.hull(brass,lie(2.6,2.1),lie(3.1,2.1),false);
 s.hull(cobalt,slab(-2.4,2.4,-8,-2,1),slab(-2.4,2.4,-8,-2,6.3),false);
 s.hull(cream,slab(-2.7,2.7,-8.4,-1.6,6.3),slab(-2,2,-8,-2,7));
 s.face(['#c9803f','#c9803f','#ffd898','#ffd898'],[-1.9,4,-1.94],[1.9,4,-1.94],[1.9,5.8,-1.94],[-1.9,5.8,-1.94]);
 for(const d of [-1,1])s.face(['#c9803f','#c9803f','#ffd898','#ffd898'],[d*2.44,4,-6.8],[d*2.44,4,-3.2],[d*2.44,5.8,-3.2],[d*2.44,5.8,-6.8]);
 s.drum(iron,0,5.2,5.6,.6,1,2.4,8);s.drum(brass,0,5.3,1,.9,.5,1.1,8);
 can(s,'#fff2cf',lie(7.92,.9),lie(8.25,.8));
 s.block(iron,0,1,1,3.4,1.7,16);s.hull(0xe2442b,slab(-2.3,2.3,7.4,8,.4),slab(-1.6,1.6,7.4,8.8,1.7));
 return s;
}
// One engine and its coaches. `run(d)` puts the nose d metres along the line.
export function nightTrain(k,parent,line,coaches=5){
 const front=flock(k,parent,engine(),1,'Night train'),rest=flock(k,parent,coach(),coaches,'Night train');
 const all=[...front.meshes,...rest.meshes];
 return {show(on){for(const mesh of all)mesh.visible=on},
  run(d){
   ride(front.at,line,d-8);front.put(0);front.done();
   // Only the coaches that have left the depot.
   let n=0;for(;n<coaches&&d-26-n*17.4>0;n++){ride(rest.at,line,d-26-n*17.4);rest.put(n)}
   rest.done(n);
  }};
}
// A pump car, and the beam that two keepers work from both ends.
export function pumpCar(s){
 s.block(0xe2442b,0,1.05,0,3.2,.5,7.4);s.block(cream,0,1.36,0,3.4,.14,7.6);
 for(const z of [-2.4,2.4])for(const x of [-1.5,1.5])can(s,iron,Array.from({length:6},(_,i)=>[x-.16,.7+.7*sin(i*TAU/6),z+.7*cos(i*TAU/6)]),Array.from({length:6},(_,i)=>[x+.16,.7+.7*sin(i*TAU/6),z+.7*cos(i*TAU/6)]));
 for(const x of [-.5,.5])s.beam(brass,[x,1.3,-.9],[x*.3,3.3,0],.2);
 s.beam(brass,[0,1.3,.9],[0,3.3,0],.2);
 lamp(s,0,1.8,3.8,.42,'#ff5636',1);lamp(s,0,1.8,-3.8,.42,'#ffe2a6',1);
}
export function pumpBeam(s){
 s.beam(cream,[0,0,-2.15],[0,0,2.15],.24);for(const z of [-2.15,2.15])s.beam(0xe2442b,[-.85,0,z],[.85,0,z],.2);
}
export const beamHigh=3.35,stroke=.62;
// How far the beam leans at this moment. The keepers' clip has the same beat.
export const beamTilt=u=>.34*cos(u*TAU);

// ── Pneumatic post ─────────────────────────────────────────────────────────
// Glass tubes in one draw. A capsule overtakes the rider now and then, and the
// glass around it lights up softly as it goes by.
export function glassTubes(parent,props,tubes,{radius=1,gap=118,speed=74}={}){
 const xyz=[],normal=[],data=[],index=[],n=7,h=new Vector3(),a=new Vector3(),b=new Vector3(),up=new Vector3(0,1,0);
 for(const {line,way=1,shift=0} of tubes){
  const {spots,length}=line,last=spots.length-1,first=xyz.length/3;
  spots.forEach((p,i)=>{
   h.subVectors(spots[Math.min(last,i+1)],spots[max(0,i-1)]).normalize();a.crossVectors(h,up).normalize();b.crossVectors(a,h);
   for(let j=0;j<=n;j++){
    const w=j/n*TAU,x=cos(w),y=sin(w),out=[a.x*x+b.x*y,a.y*x+b.y*y,a.z*x+b.z*y];
    xyz.push(p.x+out[0]*radius,p.y+out[1]*radius,p.z+out[2]*radius);normal.push(...out);data.push(length*i/last,way,shift,length);
   }
   if(i)for(let j=0;j<n;j++){const c=first+(i-1)*(n+1)+j,d=c+n+1;index.push(c,c+1,d,d,c+1,d+1)}
  });
 }
 const geometry=new BufferGeometry().setIndex(index);
 geometry.setAttribute('position',new Float32BufferAttribute(xyz,3));
 geometry.setAttribute('normal',new Float32BufferAttribute(normal,3));
 geometry.setAttribute('data',new Float32BufferAttribute(data,4));
 const material=light('Post tubes',`
  attribute vec4 data;varying vec4 tube;varying vec3 face,eye;varying float deep;
  void main(){
   vec4 mvPosition=modelViewMatrix*vec4(position,1.);
   tube=data;face=normalMatrix*normal;eye=-mvPosition.xyz;deep=-mvPosition.z;gl_Position=projectionMatrix*mvPosition;
  }`,`
  uniform float beat,flare;varying vec4 tube;varying vec3 face,eye;${haze}
  void main(){
   float turn=abs(dot(normalize(face),normalize(eye))),rim=1.-turn;rim*=rim;
   // Metres behind the last capsule that came through here.
   float behind=mod(tube.z+beat*${speed.toFixed(1)}-tube.x*tube.y,${gap.toFixed(1)});
   float near=min(behind,${gap.toFixed(1)}-behind),glow=exp(-near*near*.02)+.35*exp(-behind*.07);
   float s=tube.x/19.,w=fwidth(s),band=1.-smoothstep(.02,.026+w,abs(fract(s)-.5));band*=1.-smoothstep(.25,.7,w);
   float ends=smoothstep(0.,10.,tube.x)*smoothstep(0.,10.,tube.w-tube.x);
   // Both walls of the tube are drawn, so each may only be half as strong.
   // Close to the camera a wall of glass must not bleach the picture.
   vec3 glass=(vec3(.2,.42,.66)*(.02+.42*rim*rim)+vec3(1.,.66,.34)*glow*(.04+.2*rim))*mix(.4,1.,smoothstep(8.,46.,deep));
   vec3 brass=vec3(.5,.28,.08)*(.35+.8*turn)*(1.+1.2*glow);
   float a=mix(.03+.05*rim,.92,band);
   gl_FragColor=vec4(mix(glass,brass,band)*clear()*flare,a)*ends;
   #include <colorspace_fragment>
  }`,{});
 const mesh=new Mesh(geometry,material);
 mesh.name='Post tubes';mesh.renderOrder=3;parent.add(mesh);
 const ring=(z,r)=>Array.from({length:6},(_,i)=>{const w=(i+.5)/6*TAU;return [r*cos(w),r*sin(w),z]});
 const spans=tubes.map(({line})=>Math.ceil(line.length/gap)+1),first=props.add(s=>{
  s.hull('#fff0c8',ring(-1.1,.64),ring(1.1,.64),false);
  for(const d of [-1,1]){s.hull(brass,ring(d*1.1,.7),ring(d*1.4,.7),false);s.hull(0xe2442b,ring(d*1.4,.62),ring(d*1.9,.2),false)}
 },spans.reduce((x,y)=>x+y,0));
 return {update(t,on){
   mesh.visible=on;material.uniforms.beat.value=t;
   let i=first;
   tubes.forEach(({line,way=1,shift=0},n)=>{
    const lead=(way*(shift+t*speed)%gap+gap)%gap;
    for(let j=0;j<spans[n];j++,i++){
     // The shader measures from the same place, so glass and capsule agree.
     const d=lead+j*gap;
     if(!on||d<4||d>line.length-4){props.hide(i);continue}
     ride(props.at,line,d);props.at.scale.setScalar(1);props.put(i);
    }
   });
  }};
}
