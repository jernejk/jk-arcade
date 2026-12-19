import {Mesh,PlaneGeometry,ShaderMaterial,AdditiveBlending,DoubleSide} from './three.mjs';
import {Section,TAU} from './city-geometry.mjs';
import {hero} from './doom-cast-forms.mjs';
import {ramp} from './route-doom.mjs';

export function hydraFort(k,at){
 const site=k.site(at);site.name='Strucker’s HYDRA fortress';site.userData.dynamic=true;
 const s=new Section();
 s.hull(0x4b5161,[[-77,-7,-22],[-26,-7,-22],[-26,-7,25],[-77,-7,25]],[[-72,1,-17],[-30,1,-17],[-30,1,18],[-72,1,18]]);
 s.block(0x4a4b5a,-53,7,-5,31,14,14);
 for(const [x,z,h] of [[-68,5,21],[-39,5,17],[-65,-15,25],[-44,-18,21]]){
  s.block(0x61616b,x,h/2,z,8,h,7);
  s.block(0x38384b,x,h,z,9,2,8);
  for(const d of [-3,0,3])s.face(0x292838,[x+d-.6,h-5,z+3.52],[x+d+.6,h-5,z+3.52],[x+d+.5,h-2.6,z+3.52],[x+d-.5,h-2.6,z+3.52]);
 }
 s.face(0x652b3d,[-59,13,2.08],[-47,13,2.08],[-47,4,2.08],[-53,2,2.08],[-59,4,2.08]);
 for(let i=0;i<8;i++){
  const a=i*TAU/8,b=(i+1)*TAU/8;
  s.face(0xd36b67,[-53,8.8,2.12],[-53+Math.cos(a)*1.4,8.8+Math.sin(a)*1.4,2.12],[-53+Math.cos(b)*1.4,8.8+Math.sin(b)*1.4,2.12]);
 }
 for(const d of [-1,1])for(let j=0;j<3;j++)s.face(0xd36b67,[-53+d*.6,8-j*.55,2.13],[-53+d*(2.4+j*.43),7.1-j*.52,2.13],[-53+d*.6,7.71-j*.55,2.13]);
 k.faces(site,s);
 const shieldState={value:0},fade={value:0};
 const shield=new Mesh(new PlaneGeometry(53,39),new ShaderMaterial({
  uniforms:{shatter:shieldState,fade},side:DoubleSide,blending:AdditiveBlending,transparent:true,depthWrite:false,
  vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v;uniform float shatter,fade;
   void main(){
    vec2 u=(v-vec2(.5,.04))*2.; float d=length(u*vec2(1.,.57));
    float lines=abs(sin(u.y*19.+sin(u.x*24.)*.76));
    float shell=(.085+pow(lines,17.)*.09+smoothstep(.81,.98,d)*.31)*(1.-smoothstep(.98,1.,d));
    vec2 cell=floor(v*vec2(17.,11.));float hash=fract(sin(dot(cell,vec2(41.7,73.1)))*4353.76);
    float crack=1.-smoothstep(.017,.036,abs(sin(atan(u.y-.54,u.x+.24)*7.+d*17.)));
    float broken=smoothstep(hash*.74,hash*.74+.19,shatter);
    gl_FragColor=vec4(mix(vec3(.21,.47,1.),vec3(.83,.93,1.),crack*shatter),fade*(shell*(1.-broken)+crack*shatter*(1.-shatter)*.65));
   }`
 }));
 shield.position.set(-53,18,10);shield.userData.opticalOnly=true;shield.name='HYDRA energy shield fractures';site.add(shield);
 const suit=k.node(site,-25,13,20,'Iron Man circles the HYDRA shield');hero(k,suit,'hover',.92);
 const staff=new Section();
 staff.face(0xbaa27d,[-1.15,-3,-.4],[-.84,-3,-.4],[.72,2,.2],[.41,2,.2]);
 for(const d of [-1,1])staff.beam(0xcdab71,[.55,1.6,.2],[.55+d*.68,3.42,.24],.24,.07);
 staff.face('#bfdfff',[.08,2.21,.36],[.56,3.15,.36],[1,2.26,.36],[.58,1.83,.36]);
 const relic=k.actor(site,'Loki’s scepter · the Mind Stone',-45,12,5,staff);
 return (t,p)=>{
  site.visible=p>.143&&p<.183;
  if(!site.visible)return;
  const flight=ramp(p,.149,.172),a=flight*Math.PI*.99-.42;
  suit.position.set(-53+29*Math.cos(a),18+8*Math.sin(flight*Math.PI),8+17*Math.sin(a));
  suit.rotation.set(-.87,-a-.45,-.26);
  shieldState.value=ramp(p,.163,.172);
  fade.value=ramp(p,.149,.156)*(1-ramp(p,.172,.178));
  relic.visible=p>.169&&p<.180;
  relic.position.z=5+6*ramp(p,.169,.178);
 };
}
