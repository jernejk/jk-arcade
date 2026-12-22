// Moving machines: a whole crew in one draw.
//
//   const crew=machines(ctx.group,{name:'Kitchen',at:[-51,13,-103],yaw:1.57,reach:[0,6,0,60]})
//   const arm=crew.part(s=>s.beam(0xff8a2a,[0,0,0],[0,5,0],1),{at:[0,3,0]})
//   const hand=crew.part(s=>s.block(0x20263a,0,0,0,1,1,1),{on:arm,at:[0,5,0],shine:.8})
//   crew.finish()
//   arm.rotation.x=.4; crew.show()             // on every update, from the time alone
//
// `part` returns a plain Object3D: move it, turn it, scale it to nothing, or
// change its `tint`. The parts share one mesh. Their matrices travel in a small
// float texture, so sixty moving parts cost the same single draw as one. The
// machines carry their own key light, because a night sky alone paints them blue,
// and `shine` (0–1) gives a part the sheen of lacquer or metal.
import * as T from './three.mjs'
import { Mason, passed, tone } from './city-valley-kit.mjs'
import { glowValue } from './tune.mjs'

const row=64
const lookup=`
attribute vec3 part;
uniform highp sampler2D moves;
vec4 mX,mY,mZ,mT;
void pose(){
 int k=int(part.x+.5);ivec2 at=ivec2((k&${row-1})*4,k/${row});
 mX=texelFetch(moves,at,0);mY=texelFetch(moves,at+ivec2(1,0),0);
 mZ=texelFetch(moves,at+ivec2(2,0),0);mT=texelFetch(moves,at+ivec2(3,0),0);
}
`
const placed='vec4 own=vec4(position,1.);vec3 transformed=vec3(dot(mX,own),dot(mY,own),dot(mZ,own));'

function finishOf(moves,light) {
  const material=new T.MeshLambertMaterial({vertexColors:true})
  material.moves=moves   // released with the material
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{moves:{value:moves},machineGlow:glowValue,...light})
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>'+lookup)
      .replace('void main() {','uniform vec3 keyWay;\nvarying vec2 vPart;\nvarying vec3 vKey,vSky;\nvoid main() {\n pose();')
      .replace('#include <color_vertex>','vColor=color*mT.rgb;vPart=part.yz;vKey=normalize(normalMatrix*keyWay);vSky=normalize(normalMatrix*vec3(0.,1.,0.));')
      .replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(dot(mX.xyz,normal),dot(mY.xyz,normal),dot(mZ.xyz,normal));')
      .replace('#include <begin_vertex>',placed)
    shader.fragmentShader=shader.fragmentShader
      .replace('void main() {','varying vec2 vPart;\nvarying vec3 vKey,vSky;\nuniform vec3 key,fill;\nuniform float machineGlow;\nvoid main() {')
      .replace('#include <opaque_fragment>',`
      vec3 lens=normalize(vViewPosition),keyed=normalize(vKey);
      outgoingLight=outgoingLight*.8+diffuseColor.rgb*(fill*.6+key*.62*max(0.,dot(normal,keyed)*.82+.18));
      // Lacquer and metal mirror a warm ceiling and a dark street.
      float above=dot(reflect(-lens,normal),normalize(vSky)),edge=1.-max(0.,dot(normal,lens));
      vec3 room=mix(vec3(.05,.03,.12),vec3(.9,.72,.62),smoothstep(-.25,.75,above));
      outgoingLight+=vPart.y*mix(vec3(1.),diffuseColor.rgb,.45)*room*(.12+.42*edge*edge*edge);
      #include <opaque_fragment>
      // By now shine.mjs has added what the signs near by throw on it. But paint is
      // no lamp: however many lights meet on a white robot, it stops short of the
      // brightness that blooms. Only the glint on its lacquer may sparkle.
      float bright=max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b));
      if(bright>.3)gl_FragColor.rgb*=(.7-.4*exp((.3-bright)/.4))/bright;
      gl_FragColor.rgb+=vPart.y*key*.7*pow(max(0.,dot(normal,normalize(lens+keyed))),30.);
      // What does glow burns the way every lamp of the city does: pale or vivid
      // colours do, dark ones stay paint.
      float vivid=max(vColor.r,max(vColor.g,vColor.b));
      gl_FragColor.rgb=mix(gl_FragColor.rgb,vColor.rgb*mix(1.,machineGlow,.8*smoothstep(.13,.56,vivid)),vPart.x);`)
  }
  material.customProgramCacheKey=()=>'valley-machine'
  const shadow=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
  shadow.moves=moves
  shadow.onBeforeCompile=shader=>{
    shader.uniforms.moves={value:moves}
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>'+lookup)
      .replace('void main() {','void main() {\n pose();').replace('#include <begin_vertex>',placed)
  }
  shadow.customProgramCacheKey=()=>'valley-machine-shadow'
  return {material,shadow}
}

export function machines(parent,{name='Machines',at=[0,0,0],yaw=0,reach=[0,0,0,30],key=[.95,.76,.58],fill=[.2,.17,.2],from=[.35,.75,.55],size=2048}={}) {
  const s=new Mason(size,true), root=new T.Object3D(), parts=[], back=[], way=new T.Matrix4()
  let mesh, moves
  const crew={
    root,parts,
    // A joint without a shape of its own.
    joint({on=root,at:[x,y,z]=[0,0,0],turn=[0,0,0]}={}) {
      const node=new T.Object3D()
      node.rotation.order='YXZ'
      node.position.set(x,y,z)
      node.rotation.set(...turn)
      on.add(node)
      return node
    },
    part(draw,{on,at,turn,shine=0}={}) {
      const node=crew.joint({on,at,turn})
      node.tint=[1,1,1]
      s.at()
      s.part=parts.length
      s.shine=shine
      // Its share of the corners and of the triangles.
      node.first=s.lit.n; node.from=s.lit.k
      draw(s)
      node.last=s.lit.n; node.to=s.lit.k
      parts.push(node)
      return node
    },
    finish() {
      const lines=Math.ceil(parts.length/row)
      moves=new T.DataTexture(new Float32Array(row*4*lines*4),row*4,lines,T.RGBAFormat,T.FloatType)
      const {material,shadow}=finishOf(moves,{key:{value:new T.Vector3(...key)},fill:{value:new T.Vector3(...fill)},
        keyWay:{value:new T.Vector3(...from).normalize()}})
      rest()
      if(reach[3]>100&&!yaw&&!at.some(Boolean))acts=chart()
      const geometry=s.lit.geometry()
      geometry.boundingSphere=new T.Sphere(new T.Vector3(reach[0],reach[1],reach[2]),reach[3])
      mesh=crew.mesh=new T.Mesh(geometry,material)
      mesh.name=name
      mesh.position.set(...at)
      mesh.rotation.y=yaw
      mesh.userData.dynamic=true
      mesh.userData.moves=moves.image.data
      mesh.castShadow=true
      mesh.customDepthMaterial=shadow
      parent.add(mesh)
      return crew
    },
    show() {
      mesh.visible=true
      if(acts)sweep()
      root.updateMatrixWorld(true)
      const out=moves.image.data
      for(let i=0;i<parts.length;i++) {
        const {matrixWorld,tint}=parts[i], {elements:e}=way.multiplyMatrices(matrixWorld,back[i]), k=i*16
        out[k]=e[0]; out[k+1]=e[4]; out[k+2]=e[8]; out[k+3]=e[12]
        out[k+4]=e[1]; out[k+5]=e[5]; out[k+6]=e[9]; out[k+7]=e[13]
        out[k+8]=e[2]; out[k+9]=e[6]; out[k+10]=e[10]; out[k+11]=e[14]
        out[k+12]=tint[0]; out[k+13]=tint[1]; out[k+14]=tint[2]; out[k+15]=1
      }
      moves.needsUpdate=true
    },
    hide() { mesh.visible=false }
  }
  // Some crews play along half a mile of road. Everything that hangs on one joint
  // of the root lies together in the list of triangles, in the order of the lap,
  // so the acts the lens has passed are cut off at either end of that list.
  let acts=null
  function chart() {
    return root.children.map(node=>{
      const act={node,from:Infinity,to:0,size:0}
      let far=0
      node.traverse(({first,last,from,to})=>{
        if(!(to>from))return
        act.from=Math.min(act.from,from); act.to=Math.max(act.to,to)
        far=Math.max(far,farthest(s.lit.xyz,first*3,last*3,node.position))
      })
      // An arm may reach further than it does in the first pose.
      act.size=Math.sqrt(far)*1.4+4
      return act
    })
  }
  function sweep() {
    let first=Infinity, last=0
    for(const {node:{position:{x,y,z}},from,to,size} of acts) {
      if(to<=from||passed(x,y,z,size))continue
      if(from<first)first=from
      if(to>last)last=to
    }
    mesh.geometry.setDrawRange(first<last?first:0,Math.max(0,last-first))
  }
  // The shape is stored in its first pose, every part where it belongs, so the
  // tests and tools that read plain triangles see the machine and not a heap of
  // parts. What travels to the shader is the way each part has come since.
  function rest() {
    root.updateMatrixWorld(true)
    for(const {matrixWorld,first,last} of parts) {
      back.push(matrixWorld.clone().invert())
      carry(s.lit,first*3,last*3,matrixWorld.elements)
    }
  }
  return crew
}
// The two loops over every corner stand on their own: the browser speeds up one
// function sooner than a copy of it for each crew.
function carry({xyz,nor},from,to,[ax,ay,az,,bx,by,bz,,cx,cy,cz,,px,py,pz]) {
  for(let i=from;i<to;i+=3) {
    const x=xyz[i],y=xyz[i+1],z=xyz[i+2], u=nor[i],v=nor[i+1],w=nor[i+2]
    xyz[i]=ax*x+bx*y+cx*z+px; xyz[i+1]=ay*x+by*y+cy*z+py; xyz[i+2]=az*x+bz*y+cz*z+pz
    nor[i]=ax*u+bx*v+cx*w; nor[i+1]=ay*u+by*v+cy*w; nor[i+2]=az*u+bz*v+cz*w
  }
}
function farthest(xyz,from,to,{x,y,z}) {
  let far=0
  for(let i=from;i<to;i+=3) { const d=(xyz[i]-x)**2+(xyz[i+1]-y)**2+(xyz[i+2]-z)**2; if(d>far)far=d }
  return far
}

// Give a part that was drawn in white a colour of its own, brighter or darker.
export const dye=(node,color,power=1)=>{
  const [r,g,b]=tone(color)
  node.tint[0]=r*power; node.tint[1]=g*power; node.tint[2]=b*power
}

// Two straight bones that reach for a point in the vertical plane of a turning
// base, as every kitchen arm does. `out` and `up` are measured from the shoulder.
// Returns the pitch of both bones from upright, elbow high.
export function reachFor(upper,fore,out,up,to=[0,0]) {
  const far=Math.min(Math.hypot(out,up),(upper+fore)*.9995), near=Math.max(far,Math.abs(upper-fore)*1.02)
  const aim=Math.atan2(out,up), bend=Math.acos(Math.max(-1,Math.min(1,(upper*upper+near*near-fore*fore)/(2*upper*near))))
  const elbow=Math.acos(Math.max(-1,Math.min(1,(upper*upper+fore*fore-near*near)/(2*upper*fore))))
  to[0]=aim-bend
  to[1]=Math.PI-elbow
  return to
}
