// The timeline grows across the sky behind the real road and Loki's
// physical stage. It is not a billboard or a foreground obstacle.
import {BackSide,CanvasTexture,Mesh,ShaderMaterial,SphereGeometry,SRGBColorSpace,Vector3} from './three.mjs';
import {Section} from './city-geometry.mjs';
import {ramp} from './route-doom.mjs';

export function timelineGrowth(p){
 return ramp(p,1.912,1.958)*(1-ramp(p,2.001,2.042));
}

function atlas(){
 const canvas=document.createElement('canvas');
 canvas.width=1024;canvas.height=512;
 const c=canvas.getContext('2d');
 let state=7261;
 const rng=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 // The trunk rises out of the luminous horizon. Forks bend and taper,
 // with many slower green stars visually caught at the split points.
 const trunks=[
  [493,491,451,383,163,257,0,69,15],
  [507,492,513,349,320,66,151,-25,20],
  [527,491,576,327,591,65,490,-21,22],
  [545,490,600,300,797,91,846,-32,18],
  [549,491,613,383,886,310,1029,61,13],
 ];
 const boughs=trunks.map(t=>t.slice());
 const tips=[];
 function point(d,t){
  const a=1-t,b=a*a*a,k=3*a*a*t,l=3*a*t*t,m=t*t*t;
  return [b*d[0]+k*d[2]+l*d[4]+m*d[6],b*d[1]+k*d[3]+l*d[5]+m*d[7]];
 }
 for(const [index,stem] of trunks.entries()){
  for(let i=0;i<4;i++){
   const t=.27+i*.135+rng()*.04,[x,y]=point(stem,t);
   const side=(i+index)%2?1:-1,dx=side*(64+rng()*129),dy=63+rng()*85;
   const branch=[x,y,x+dx*.35,y-dy*.14,x+dx*.65,y-dy*.81,x+dx,y-dy,3.6+2.4*rng()];
   boughs.push(branch);
   for(let j=0;j<2;j++){
    const [a,b]=point(branch,.50+j*.25),dx2=(j?1:-1)*(26+rng()*54),dy2=22+rng()*56;
    const twig=[a,b,a+dx2*.12,b-dy2*.42,a+dx2*.78,b-dy2*.69,a+dx2,b-dy2,1.0+1.6*rng()];
    boughs.push(twig);tips.push([twig[6],twig[7]]);
   }
   tips.push([branch[6],branch[7]]);
  }
 }
 const stroke=(d,colour,width,blur=0)=>{
  c.beginPath();c.moveTo(d[0],d[1]);c.bezierCurveTo(...d.slice(2,8));
  c.strokeStyle=colour;c.lineWidth=width;c.shadowBlur=blur;c.shadowColor='#28ddab';c.stroke();
 };
 c.lineCap='round';
 for(const d of boughs){
  stroke(d,'rgba(25,111,85,.29)',d[8]*2.8,21);
  stroke(d,'rgba(42,151,109,.78)',d[8]*1.16,9);
  stroke(d,'rgba(147,234,156,.87)',Math.max(.75,d[8]*.23),5);
 }
 c.shadowBlur=0;
 for(const [x,y] of tips){
  const r=1.3+rng()*2.9;
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);
  c.fillStyle=rng()>.8?'#d4ffc7':'#7af5bf';c.fill();
 }
 // Pinpoints are sparse and fixed in the same world-facing sky as the boughs.
 c.fillStyle='rgba(137, 239, 196, 0.67)';
 for(let i=0;i<190;i++){
  const x=rng()*1024,y=rng()*500,r=.65+rng()*1.25;
  c.fillRect(x,y,r,r);
 }
 const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;
 return map;
}

export function timelineSky({course,scene,camera}){
 if(!scene||!camera||typeof document==='undefined')return ()=>{};
 const tangent=course.point(.972).forward;
 const direction=new Vector3(tangent.x,0,tangent.z).normalize(),side=new Vector3(-direction.z,0,direction.x);
 const growth={value:0},uniforms={growth,atlas:{value:atlas()},direction:{value:direction},side:{value:side}};
 const material=new ShaderMaterial({uniforms,side:BackSide,transparent:true,depthWrite:false,
  vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
   uniform float growth;uniform sampler2D atlas;uniform vec3 direction,side;
   varying vec3 ray;
   void main(){
    vec3 d=normalize(ray);
    float az=atan(dot(d,side),dot(d,direction));
    float y=asin(clamp(d.y,-1.,1.));
    vec2 uv=vec2(.5+az/3.72,y/1.29);
    float scope=(1.-smoothstep(1.39,1.86,abs(az)))*smoothstep(-.012,.066,y);
    vec4 ink=texture2D(atlas,clamp(uv,0.,1.));
    float reach=1.-smoothstep(growth*1.43,growth*1.43+.22,y);
    float sky=scope*growth*mix(.86,.57,smoothstep(.08,.94,y));
    float branches=ink.a*scope*growth*reach;
    float veil=branches+sky*(1.-branches);
    vec3 dusk=mix(vec3(.008,.05,.049),vec3(.026,.146,.105),exp(-7.*abs(y-.12)));
    vec3 colour=(ink.rgb*branches+dusk*sky*(1.-branches))/max(.0001,veil);
    gl_FragColor=vec4(colour,veil);
    #include <colorspace_fragment>
   }`
 });
 material.addEventListener('dispose',()=>uniforms.atlas.value.dispose());
 const dome=new Mesh(new SphereGeometry(886,28,16),material);
 dome.name='Yggdrasil · emerging cosmic boughs';
 // Similar depth to the ordinary sky, but composited before other alpha
 // layers. Foreground architecture, ship and Loki all write nearer depth.
 dome.renderOrder=-100;dome.frustumCulled=false;dome.visible=false;scene.add(dome);
 return p=>{
  growth.value=timelineGrowth(p);dome.visible=growth.value>0;
  if(dome.visible)dome.position.copy(camera.position);
 };
}

export function keeperRise(p){
 return ramp(p,1.918,1.946)*(1-ramp(p,1.969,1.995));
}
export function stageKeeper(k,keeper){
 // The keeper arrives on a root that actually continues into the tree,
 // rather than appearing to hang in the air beside the road.
 const perch=new Section();
 perch.hull(0x285049,[[-27,26,-36],[-22,26,-36],[-21,29,-33],[-26,30,-33]],
  [[-29.5,30.2,-21.8],[-22.4,30.4,-21.6],[-22.8,33.9,-16],[-29.3,33.9,-15]]);
 perch.face(0x406858,[-29.3,33.9,-15],[-22.8,33.9,-16],[-22.8,33.9,-22],[-28.9,33.9,-22]);
 perch.beam('#6db993',[-29.3,33.88,-14.95],[-22.8,33.88,-15.95],.17,.1);
 const rise=k.node(keeper.parent,0,0,0,'Keeper’s living root');
 k.faces(rise,perch);
 const form=new Section();
 // Brushed gold, an olive shoulder mantle and a cape read from the road.
 form.hull(0x2f3237,[[-1.60,1.2,-.71],[1.28,1.43,-.72],[1.08,1.65,-1.15],[-1.42,1.6,-1.15]],
  [[-1.46,5.32,-.72],[1.46,5.32,-.72],[1.61,5.03,-1.22],[-1.60,5.03,-1.25]]);
 form.beam(0xc8ab67,[-1.42,5.14,.76],[.76,3.72,.9],.25,.14);
 form.beam(0xc8ab67,[1.54,5.14,.76],[.16,4.24,.91],.2,.14);
 form.face('#ac8b74',[-.54,5.99,.65],[.48,5.99,.65],[.57,6.69,.73],[-.59,6.67,.73]);
 form.beam(0x323f35,[-.43,6.40,.77],[-.14,6.42,.82],.09,.04);
 form.beam(0x323f35,[.13,6.42,.82],[.45,6.40,.77],.09,.04);
 form.beam(0xdeb66f,[-.66,6.68,.63],[.68,6.68,.63],.16,.1);
 k.faces(keeper,form);
 const materials=[];
 keeper.traverse(o=>{
  if(!o.isMesh)return;
  o.material=o.material.clone();
  o.material.transparent=true;
  materials.push(o.material);
 });
 return p=>{
  const height=keeperRise(p),arrival=ramp(p,1.918,1.946),vanish=ramp(p,1.969,1.995);
  keeper.visible=height>0;
  if(!keeper.visible)return;
  const opacity=ramp(p,1.918,1.939)*(1-ramp(p,1.978,1.995));
  keeper.position.set(-28+2*arrival,21+13*arrival-6*vanish,-18);
  keeper.rotation.set(.14*(1-arrival),.31-.42*arrival,-.10*(1-arrival));
  for(const m of materials){m.opacity=opacity;m.depthWrite=opacity>.999;}
 };
}
