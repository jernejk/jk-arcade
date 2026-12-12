import * as T from './three.mjs'
import { rand } from './tracks.mjs'

// Every streak knows its own phase. One clock can therefore seek to a
// particular shot or settle on a still composition without a particle sim.
const vertexShader=`
  uniform float clockTime, energy, finale;
  attribute vec4 origin, reach, tint;
  varying vec2 uvLight;
  varying vec4 light;
  varying float aspect;

  vec3 flower(float t){
    return origin.xyz+reach.xyz*(t*(2.-t))-vec3(0.,12.*t*t,0.);
  }

  void main(){
    vec3 head,tail;
    float alpha, width;
    if(reach.w<0.){
      float t=fract(clockTime*.5+origin.w);
      float roll=.5+.5*cos(clockTime*3.141593-abs(origin.z+122.)*.13);
      head=origin.xyz+reach.xyz*t*t;
      tail=origin.xyz+reach.xyz*t*max(0.,t-.17);
      alpha=(.2+.8*roll)*smoothstep(.0,.2,t)*(1.-smoothstep(.88,1.,t));
      width=.38+t*.23;
    }else{
      float t=mod(clockTime+24.-origin.w,6.)/reach.w;
      if(t>1.||finale<=0.){gl_Position=vec4(0.,0.,2.,1.);return;}
      head=flower(t);
      tail=flower(max(0.,t-.18));
      alpha=finale*smoothstep(.0,.32,t)*(1.-smoothstep(.56,1.,t));
      width=1.95-.87*t;
    }
    light=vec4(tint.rgb,alpha*energy*tint.a);

    #ifdef GLINT
      // Mirror just the pinpricks. Intersect the reflected sightline with
      // the water, then break the streaks along the crosswind in world space.
      vec2 ray=head.xz-cameraPosition.xz;
      float depth=length(ray);
      vec2 along=ray/max(.01,depth);
      float split=cameraPosition.y/max(.1,cameraPosition.y+head.y);
      vec2 where=mix(cameraPosition.xz,head.xz,split);
      float wave=sin(dot(where,vec2(.32,1.21))+clockTime*6.283185);
      vec2 side=vec2(-along.y,along.x);
      vec2 p=where+side*(2.*wave+position.x)*width+along*(3.5*wave+(position.y-.5)*.77);
      gl_Position=projectionMatrix*viewMatrix*vec4(p.x,.14,p.y,1.);
      light.a*=(.42+.26*wave)*smoothstep(12.,56.,depth*split);
      uvLight=vec2(position.x,position.y*2.-1.);
      aspect=1.;
    #else
      vec3 a=(modelViewMatrix*vec4(head,1.)).xyz;
      vec3 b=(modelViewMatrix*vec4(tail,1.)).xyz;
      vec2 diff=(a-b).xy;
      float span=length(diff);
      vec2 dir=span>.001 ? diff/span : vec2(0.,1.);
      width=max(-a.z*.006,width);
      aspect=max(.01,span/width);
      vec2 p=vec2(position.x,mix(-aspect-1.,1.,position.y));
      uvLight=p;
      a.xy+=width*(dir*p.y+vec2(dir.y,-dir.x)*p.x);
      gl_Position=projectionMatrix*vec4(a,1.);
    #endif
  }`
const fragmentShader=`
  varying vec2 uvLight;
  varying vec4 light;
  varying float aspect;
  void main(){
    #ifdef GLINT
      float k=max(0.,1.-dot(uvLight,uvLight));
      gl_FragColor=vec4(light.rgb,k*light.a);
    #else
      float d=length(vec2(uvLight.x,max(0.,uvLight.y)));
      float u=clamp(1.+uvLight.y/(1.+aspect),0.,1.);
      float centre=1.-smoothstep(.0,.25,d);
      float halo=max(0.,1.-d);
      float glow=max(0.,1.-length(uvLight));
      float k=(centre*.82+halo*halo*.52)*u+glow*glow*.52;
      gl_FragColor=vec4(light.rgb+glow*glow*.22,k*light.a);
    #endif
    #include <colorspace_fragment>
  }`

const blue='#339aff',gold='#ffad37',pink='#ff5098',ice='#6afff3',cream='#ffe289'
export function bridgeGarden(root,seed) {
  const random=rand(seed), g=new T.InstancedBufferGeometry()
  const origins=[],reaches=[],tints=[]
  function stroke(p,v,colour,brightness) {
    origins.push(...p)
    reaches.push(...v)
    tints.push(...new T.Color(colour).toArray(),brightness)
  }
  // Interleave the four sets so even the first quarter has the full
  // choreography. Additional sets fill in each flower and the falling silk.
  for(let layer=0;layer<4;layer++) {
    for(const side of [-1,1])for(let i=0;i<72;i++)for(let j=0;j<2;j++){
      const z=-50-i*2, phase=(layer+4*j+random()*.73)/8
      const color=i%9===0?ice:random()>.6?gold:cream
      stroke([17.1*side,18.65,z,phase],[side*(1.7+random()*4),-18.43,random()*1.1-.55,-1],color,.76+.4*random())
    }
    function bloom(x,y,z,beat,r,petals,start,end) {
      for(let i=0;i<30;i++){
        const u=layer+4*i, a=u*2.399963
        const rim=.51+.49*Math.cos(a*petals)**2
        const d=r*rim*(.8+random()*.2)
        const depth=Math.sin(u*8.81)
        stroke([x,y,z,beat+.12*random()],[depth*d*.65,Math.sin(a)*d,Math.cos(a)*d,2.05+random()*.51],
          depth>.28?start:end,.72+random()*.46)
      }
    }
    bloom(39,96,-122,0,46,3,gold,pink)
    bloom(24,83,-64,1.38,33,4,ice,blue)
    bloom(24,83,-180,1.38,33,4,ice,blue)
    bloom(38,102,-122,2.79,41,5,cream,gold)
    bloom(10,87,-60,4.5,33,4,ice,blue)
    bloom(10,87,-184,4.5,33,4,ice,blue)
    bloom(30,105,-122,4.91,35,4,gold,cream)
  }
  g.setIndex([0,1,2,2,1,3])
  g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,-1,1,0,1,1,0],3))
  for(const [name,values] of [['origin',origins],['reach',reaches],['tint',tints]]){
    g.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(values),4))
  }
  g.boundingSphere=new T.Sphere(new T.Vector3(0,62,-122),151)
  const count=origins.length/4
  const time={value:0}, energy={value:1}, finale={value:0}
  function lights(reflect) {
    const m=new T.ShaderMaterial({
      uniforms:{clockTime:time,energy,finale},
      defines:reflect?{GLINT:1}:{},
      vertexShader,fragmentShader,
      side:T.DoubleSide,transparent:true,depthWrite:false,
      forceSinglePass:true,blending:T.AdditiveBlending
    })
    const node=new T.Mesh(g,m)
    node.name=reflect?'Rippled glints':'River blossoms'
    node.frustumCulled=!reflect
    root.add(node)
    return node
  }
  lights(false)
  const reflections=lights(true)
  return (t,show,saver,charge)=>{
    time.value=t
    g.instanceCount=show&&!saver?count:count/4
    reflections.visible=show&&!saver
    energy.value=show?.87:.42+.46*charge
    finale.value=show?T.MathUtils.smoothstep(t,16,18):.68+.32*charge
  }
}
