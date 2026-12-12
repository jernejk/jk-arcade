import * as T from './three.mjs'
import { sides, TAU } from './city-geometry.mjs'
import { rand } from './tracks.mjs'

const {sin,cos,PI}=Math

// A harvest embroidery stitched in the air, viewed from the west.
// Each point lifts from Stari most and follows its own swaying path.
// No dependence on frame deltas, so skipping and still poses work too.
const vertexShader=`
 uniform float beat, rise, strength;
 attribute vec4 target, lamp;
 varying vec2 offset;
 varying vec4 tint;
 void main(){
   float a=target.w;
   vec3 p=target.xyz;
   float phase=beat*3.141593+a;
   float m=0.72+0.28*cos(phase*.5+p.y*.06);
   if(p.y>36.){
     float u=smoothstep(.08+.24*fract(a),.8+.2*fract(a),rise);
     vec3 start=vec3(0.,37.+9.*sin(a)+12.*fract(9.31*a),-120.+71.*cos(a));
     p=mix(start,p,u);
     p+=sin(u*3.14159)*vec3(35.*sin(a),21.+11.*cos(a),29.*sin(phase*.5));
     p.y+=1.3*sin(beat*3.141593-.02*p.z);
     m*=.26+.74*u;
   }
   float radius=lamp.w;
   tint=vec4(lamp.rgb,strength*m);
   offset=position.xy;
   #ifdef GLINT
     vec2 ray=p.xz-cameraPosition.xz;
     vec2 along=ray/max(length(ray),.1);
     vec2 side=vec2(along.y,-along.x);
     float u=cameraPosition.y/max(.1,cameraPosition.y+p.y);
     vec2 where=cameraPosition.xz+ray*u;
     float wave=sin(beat*6.283185+dot(where,vec2(.61,1.03)));
     where+=radius*(along*(wave*2.5+position.y*.67)+side*(.95*wave+.52*position.x));
     tint.a*=.37;
     gl_Position=projectionMatrix*viewMatrix*vec4(where.x,.22,where.y,1.);
   #else
     vec4 center=modelViewMatrix*vec4(p,1.);
     center.xy+=radius*position.xy;
     gl_Position=projectionMatrix*center;
   #endif
 }`

const fragmentShader=`
 varying vec2 offset;
 varying vec4 tint;
 void main(){
   float d=min(1.,length(offset));
   float halo=1.-d;
   float core=1.-smoothstep(.105,.235,d);
   gl_FragColor=vec4(tint.rgb+core*.135,tint.a*(.43*halo*halo+.94*core));
   #include <colorspace_fragment>
 }`

export function sky(root,seed) {
  const g=new T.InstancedBufferGeometry()
  const targets=[],lamps=[], random=rand(seed)
  const colors=new Map()
  function dot(x,y,z,r,c) {
    if(!colors.has(c))colors.set(c,new T.Color(c).toArray())
    targets.push(x,y,z,random()*TAU)
    lamps.push(...colors.get(c),r)
  }
  // Alternate samples, not alternate shapes. Even the first pass contains
  // a complete graphic on the reduced particle budget.
  const cream='#ffcd61',gold='#ff840e',violet='#700dff',pink='#ff459f',jade='#16ff81'
  let sparse=0
  for(let pass=0;pass<2;pass++) {
    function line(n,at) {
      for(let i=pass;i<n;i+=2) {
        const [z,y,r,c,x=54]=at(i/n)
        dot(x,y+18,z-120,r,c)
      }
    }
    for(const s of sides) {
      // Three lit arches trace the existing girders. Lamps live outside
      // the race envelope, leaving the road free for the relay.
      for(let j=0;j<3;j++) {
        const lamp=-30-j*60
        for(let i=pass;i<32;i+=2){
          const u=i/32,z=lamp-u*60
          dot(17.91*s,17-15*(2*u-1)**2,z,2.23,cream)
          dot(17.91*s,19,z,1.67,pink)
        }
      }
      for(const scale of [1,.925])line(116,u=>{
        const a=u*PI
        const y=13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)
        return [s*69*scale*sin(a)**3,99+3.42*scale*y,scale===1?4.01:3.24,scale===1?gold:pink,52+6*sin(a)]
      })
      // Lobed leaves + veins.
      for(const h of sides)line(24,u=>{
        const w=sin(PI*u)
        return [s*(2+30*u),106+16*u+h*w*(8.2+1.25*sin(TAU*u*3)),3.36,jade]
      })
      line(16,u=>[s*(2+30*u),106+16*u,2.8,'#8ada19'])
      for(let j=0;j<3;j++){
        const x=s*(88+j*24),y=80+21*sin(j*2.1)
        line(52,u=>{
          const k=u*TAU,r=10+5*sin(6*k)
          return [x+r*cos(k),y+r*sin(k),3.38,j%2?pink:cream,65]
        })
        line(16,u=>[x+3*cos(u*TAU),y+3*sin(u*TAU),3.1,j%2?cream:pink,65])
      }
    }
    for(let row=0;row<4;row++) {
      for(let i=0;i<4-row;i++){
        const z=15.1*(i+.5*row-1.5), y=96-row*12.7
        line(26,u=>[z+6.78*cos(TAU*u),y+6.78*sin(TAU*u),3.62,'#aa21ff',51])
        line(12,u=>[z+3.2*cos(TAU*u),y+3.2*sin(TAU*u),3.18,violet,49])
        line(5,u=>[z-3.9+u*3.4,y+2+2*Math.sqrt(1-(u-1)**2),3.02,'#ff9afe',47])
      }
    }
    line(23,u=>[-2+4*sin(7*u),101+10*u,3.1,cream])
    if(!pass)sparse=targets.length/4
  }
  g.setIndex([0,1,2,2,1,3])
  g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3))
  g.setAttribute('target',new T.InstancedBufferAttribute(new Float32Array(targets),4))
  g.setAttribute('lamp',new T.InstancedBufferAttribute(new Float32Array(lamps),4))
  g.boundingSphere=new T.Sphere(new T.Vector3(31,75,-120),203)
  const count=targets.length/4
  const uniforms={beat:{value:0},rise:{value:0},strength:{value:1}}
  function batch(mirror) {
    const m=new T.ShaderMaterial({
      vertexShader,fragmentShader,uniforms,
      defines:mirror?{GLINT:1}:{},transparent:true,depthWrite:false,
      side:T.DoubleSide,forceSinglePass:true,blending:T.AdditiveBlending
    })
    const node=new T.Mesh(g,m)
    node.name=mirror?'Drava · embroidery glints':'Stari most · harvest embroidery'
    node.frustumCulled=!mirror
    root.add(node)
    return node
  }
  const points=batch(false),glints=batch(true)
  return (t,show,saver,charge)=>{
    points.visible=!show||t>=18
    glints.visible=show&&points.visible&&!saver
    if(!points.visible)return
    g.instanceCount=show&&!saver?count:sparse
    uniforms.beat.value=t
    uniforms.rise.value=show?(t-16.92)/4.03:1
    // The two reed voices reunite at second 46 of the full score.
    uniforms.strength.value=show?.88+.29*T.MathUtils.smoothstep(t,21,22):.37+.41*charge
  }
}
