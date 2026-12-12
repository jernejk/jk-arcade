import * as T from './three.mjs'
import { bridgeGarden } from './festival-bne-lights.mjs'
import { Section, sides, TAU, lampGlow } from './city-geometry.mjs'

const { cos, sin, PI } = Math

export const shots = [
  {title:'Bin night overture', hint:'Someone gave the ibis a baton. Check the chips.',
   eye:[-149,6.2,-158],end:[-145,7.9,-147],look:[-130,4.76,-159],fov:46,portraitFov:53},
  {title:'Ribbon flight', hint:'Rainbow lorikeets thread the skyline in pairs.',
   eye:[76,75,-84],end:[85,84,-147],look:[0,75,-122],fov:50,portraitFov:86},
  {title:'Golden rain', hint:'A curtain of light falls from the cantilevers.',
   eye:[108,4,-138],end:[69,6,-136],look:[0,21,-129],fov:53,portraitFov:65},
  {title:'Brisbane in bloom', hint:'Blue and gold flowers open above Story Bridge.',
   eye:[-218,19,-150],end:[-242,41,-134],look:[0,52,-121],fov:44,portraitFov:71}
]

// Folded surfaces carry their own painted highlights. All parts of a
// puppet that move together share a single mesh and a single material.
function figure(parent, name, section, x=0, y=0, z=0) {
  section.lights.mesh(parent,new T.MeshBasicMaterial({vertexColors:true}))
  const node=parent.children.at(-1)
  node.name=name
  node.position.set(x,y,z)
  return node
}

function oval(b,color,x,y,z,w,h,d,n=8) {
  const p=(i,a)=>[x+w*cos(a)*cos(i*TAU/n),y+h*sin(a),z+d*cos(a)*sin(i*TAU/n)]
  for(let k=-2;k<2;k++){
    const a=k*.5, next=a+.5
    for(let i=0;i<n;i++){
      const c=Array.isArray(color)?color[k+2]:color
      if(k===-2)b.face(c,[x,y-h,z],p(i,a),p(i+1,a))
      if(k===1)b.face(c,[x,y+h,z],p(i+1,next),p(i,next))
      b.face(c,p(i,a),p(i,next),p(i+1,next),p(i+1,a))
    }
  }
}

const navy='#181438', gold='#ffd260', ivory='#fff3ce', dark='#100c27'
const feather=['#7073aa','#a8acd7','#e1e0f8','#fffbec']
const plum=['#161731','#251d4b','#36336d','#554979']

function maestro(root) {
  const b=new Section(), h=new Section(), hand=new Section()
  // Twin pontoons, working wheels and a yellow lid propped open like a piano.
  for(const s of sides){
    b.block('#333465',s*2.62,.33,0,1.24,.96,6.36)
    b.block('#28ecd9',s*2.62,.64,0,1.28,.2,6.39)
    b.beam(navy,[s*2.62,.34,3.12],[s*2.62,.53,3.69],1.15,.85)
    oval(b,navy,s*2.35,1.2,-.28,.65,.76,.76)
    oval(b,'#dbc576',s*2.74,1.22,-.28,.29,.45,.45)
    b.beam('#b29157',[s*2.08,3.26,-1.97],[s*2.08,6.92,-4.06],.31,1.43)
    b.beam(gold,[s*2.26,3.26,-1.97],[s*2.26,6.92,-4.06],.19,1.37)
  }
  b.block('#535883',0,.77,0,6.84,.41,5.42)
  b.beam('#e4ab3c',[0,3.32,-1.98],[0,6.91,-4.03],4.26,.29)
  b.beam(gold,[-2.43,6.92,-4.02],[2.43,6.92,-4.02],.31,.52)
  const base=(r,y)=>sides.flatMap(s=>sides.map(k=>[-s*k*r,y,s*r]))
  b.hull('#0b655a',base(1.7,1),base(2.19,3.64),false)
  b.block('#128471',0,3.53,0,4.81,.47,4.85)
  b.block('#38d6a3',0,3.8,0,4.82,.14,4.86)
  b.block(navy,0,3.86,0,4.5,.06,4.54)
  // The skiff wears Brisbane's postcode on a hand-painted racing plate.
  b.block('#50ffdd',0,2.33,2.06,2.75,1.21,.18)
  b.block(navy,0,2.33,2.16,2.61,1.09,.16)
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.62
    const paint=(dx,y,w,h)=>b.block(ivory,x+dx,2.33+y,2.25,w,h,.05)
    paint(.17,0,.12,.74)
    if(i){
      paint(-.17,0,.12,.74)
      for(const s of sides)paint(0,s*.31,.23,.12)
    }else{
      paint(-.17,.14,.12,.46)
      paint(0,-.04,.28,.12)
    }
  }
  // An old milk-bar chip carton balanced on the pontoon.
  b.block('#dc465a',-2.83,1.59,.96,1.21,1.26,1.02)
  b.block(ivory,-2.83,2.19,.96,1.23,.2,1.06)
  for(let i=0;i<5;i++){
    const x=-2.83+(i-2)*.22
    b.beam(i%2?gold:'#ffa630',[x,2.18,.96],[x+.13*(i-2),2.64+.51*sin(i+1)**2,1+.32*cos(i*2)],.21)
  }
  for(const s of sides)for(let i=-2;i<=2;i++){
    b.block(i%2?'#00e9d3':'#ffda63',i*1.5,.73,s*2.74,.65,.21,.11)
  }
  // Tailcoat and bow tie.
  oval(b,feather,0,4.87,0,1.87,1.86,1.58,12)
  oval(b,feather,-.34,6.26,.31,1.11,1.64,.93)
  oval(b,feather,-1.55,4.62,.82,.71,.91,.64)
  for(const s of sides){
    oval(b,['#8d213a','#c82d51','#ff3659','#ff7990'],s*.47,5.45,1.47,.47,.38,.27,6)
    b.block(gold,0,4.41+s*.21,1.62,.19,.16,.11)
  }
  oval(b,gold,0,5.46,1.69,.21,.22,.19,6)
  const stage=figure(root,'Bin night overture',b,-130,0,-159)

  // The curving black bill has a blunter upper ridge and a pale tip.
  oval(h,plum,0,0,0,1.67,1.53,1.45,12)
  for(let k=0;k<8;k++){
    const bill=i=>[0,-.16-.025*i*i,1.16+.395*i-.013*i*i]
    h.beam(k===7?'#ffb449':navy,bill(k),bill(k+1),1.18-k*.131,.64-k*.067)
    const ridge=i=>[0,bill(i)[1]+.32-i*.029,bill(i)[2]]
    h.beam('#6c6095',ridge(k),ridge(k+1),.14-k*.013,.08)
  }
  // Turquoise ear cups and the arched band.
  const ring=i=>[1.86*cos(i*PI/10),1.86*sin(i*PI/10),-.3]
  for(let i=0;i<10;i++)h.beam(i%2?gold:ivory,ring(i),ring(i+1),.18,.34)
  for(const s of sides){
    oval(h,navy,s*1.58,.16,-.28,.63,.9,.87)
    oval(h,'#28f4e4',s*1.81,.19,-.28,.58,.79,.77)
    oval(h,'#0676a7',s*1.95,.19,-.28,.57,.61,.6)
    oval(h,gold,s*2.43,.2,-.28,.17,.29,.29,6)
    h.beam('#f86690',[s*.82,-.34,1.2],[s*1.24,-.28,1.04],.13)
  }
  const head=figure(stage,'Maestro',h,-.4,7.55,.55)
  const e=new Section()
  for(const s of sides){
    oval(e,ivory,s*.79,0,1.15,.51,.58,.35)
    oval(e,dark,s*.77,0,1.41,.33,.42,.2)
    oval(e,'#ffffff',s*.77-.11,.14,1.58,.12,.14,.09,6)
  }
  const eyes=figure(head,'Looking for a snack',e,0,.33,0)
  oval(hand,feather,.84,.01,0,1.27,.71,.57)
  for(const s of sides)oval(hand,feather,1.54,s*.33,.16,.86,.37,.43,6)
  hand.beam(gold,[1.69,-.84,.62],[2.21,2.52,.62],.14)
  hand.beam(ivory,[1.92,.63,.62],[2.22,2.54,.62],.16)
  hand.drum('#fff9c4',2.22,2.16,.62,.01,.39,.51,5)
  hand.drum(gold,2.22,2.67,.62,.39,0,.51,5)
  const wand=figure(stage,'Downbeat',hand,1.42,5.02,.51)
  lampGlow(wand,[[2.22,2.67,.99,'#ffcb4f']],9)

  return (t,show)=>{
    stage.visible=show
    if(!show)return
    stage.rotation.set(.018*sin(PI*t),-1.04+.025*cos(PI*t/3),.025*sin(PI*t/2),'YXZ')
    stage.position.y=.13*sin(PI*t)
    const beat=cos(TAU*t),sweep=sin(PI*t)
    head.rotation.set(.082*beat-.06,.46+.22*sin(PI*t/3),sweep*.18,'YXZ')
    eyes.scale.y=1-.95*Math.max(0,1-Math.abs(t%3-1.34)*11)
    wand.rotation.z=.23-.38*beat-.13*sweep
  }
}

// A pair of glass lorikeets bank above the truss. Their folded wings and
// trailing ribbons all use the same path, even when seeking to a new shot.
function lorikeets(root) {
  const body=new Section(), wing=new Section()
  oval(body,['#ea3439','#fa6b2d','#ffd431','#95ef37'],0,0,0,2.07,2.11,4.39,10)
  oval(body,['#2b2993','#313be7','#008eff','#18d0ff'],0,1.69,3.02,2.28,2.18,2.46,10)
  for(const s of sides){
    oval(body,ivory,s*1.77,2.12,4.18,.46,.76,.77)
    oval(body,navy,s*1.98,2.11,4.47,.37,.47,.46)
    oval(body,'#4bdb73',s*.86,.74,-2.55,1.08,1.33,3.04,7)
    body.face('#00d1a5',[s*1.55,.93,-3.5],[0,1.32,-2],[s*1.55,1.99,-9.2])
    body.face(gold,[0,1.21,-3.6],[s*1.55,.93,-3.5],[s*1.55,1.99,-9.2])
  }
  oval(body,['#ff5d20','#fc2f11','#ff523b','#ff7a26'],0,1.18,5.17,1.21,1.25,1.25)
  body.drum('#fc2f11',0,-.55,5.81,.01,.65,1.8,5)
  const colors=['#c7ff38','#5fe961','#22fa8a','#02e5b9','#0cdfed','#2f99ff']
  for(let i=0;i<6;i++){
    const a=[0,.43,1-i*.89], d=[0,.41,a[2]-.96]
    const tip=[13.8-i*1.51,.83-.39*i,-1.1-1.54*i]
    const fold=[tip[0]*.51,1.57-i*.35,a[2]+1.59-i*.57]
    wing.face(colors[i],a,fold,tip,d)
    wing.face(i<3?'#fcff85':'#93f8ff',a,[fold[0],fold[1]+.19,fold[2]-.35],fold)
    wing.face(i<3?'#fff9c3':'#92ffed',fold,[fold[0],fold[1]+.19,fold[2]-.35],tip)
  }
  const flock=new T.Group()
  flock.name='Ribbon flight'
  root.add(flock)
  flock.position.set(0,76,-122)
  function instances(section,count) {
    const shape=new T.Group()
    section.lights.mesh(shape,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
    const source=shape.children[0]
    const mesh=new T.InstancedMesh(source.geometry,source.material,count)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.boundingSphere=new T.Sphere(new T.Vector3(),51)
    flock.add(mesh)
    return mesh
  }
  const birds=instances(body,2), feathers=instances(wing,4)
  const bank=new T.Object3D(), hinge=new T.Object3D()
  const trail=new T.BufferGeometry(), count=32, faces=[], shades=[]
  const xyz=new T.BufferAttribute(new Float32Array(2*3*(count+1)*2*3),3).setUsage(T.DynamicDrawUsage)
  for(let i=0;i<6;i++){
    const hue=new T.Color(['#ffe35f','#ff5989','#ff87f1','#5cfff1','#82f25e','#59bcff'][i])
    for(let k=0;k<=count;k++){
      const n=(i*(count+1)+k)*2, fade=1-k/count
      if(k<count)faces.push(n,n+1,n+2,n+2,n+1,n+3)
      for(let j=0;j<2;j++)shades.push(hue.r,hue.g,hue.b,fade*.81)
    }
  }
  trail.setIndex(faces)
  trail.setAttribute('position',xyz)
  trail.setAttribute('color',new T.Float32BufferAttribute(shades,4))
  trail.boundingSphere=new T.Sphere(new T.Vector3(),42)
  const silk=new T.Mesh(trail,new T.MeshBasicMaterial({
    side:T.DoubleSide,vertexColors:true,depthWrite:false,transparent:true,forceSinglePass:true,blending:T.AdditiveBlending
  }))
  flock.add(silk)
  const v=new T.Vector3()
  function fly(a){
    bank.position.set(19*sin(a),10.8*sin(a+.44),23*cos(a))
    const dx=19*cos(a),dy=10.8*cos(a+.44),dz=-23*sin(a)
    bank.rotation.set(-Math.atan2(dy,Math.hypot(dx,dz)),Math.atan2(dx,dz),.44+.28*sin(a*2),'YXZ')
    bank.updateMatrix()
  }
  return (t,show,chapter)=>{
    flock.visible=!show||chapter===1||chapter===3
    if(!flock.visible)return
    silk.visible=show
    for(let i=0;i<2;i++){
      const a=t*TAU/6+i*PI
      fly(a)
      birds.setMatrixAt(i,bank.matrix)
      const flap=.64*sin(t*PI*2.5+i*PI*.6)
      for(const s of sides){
        hinge.position.set(s*1.52,.11,.87)
        hinge.rotation.z=s*flap
        hinge.scale.x=s
        hinge.updateMatrix()
        hinge.matrix.premultiply(bank.matrix)
        feathers.setMatrixAt(i*2+(s+1)/2,hinge.matrix)
      }
      if(show)for(let k=0;k<=count;k++){
        const u=k/count
        fly(a-1.52*u)
        for(let j=0;j<3;j++)for(let d=0;d<2;d++){
          v.set((j-1)*1.14,1.06+(j-1.5+d)*(1+.8*u),-4.5).applyMatrix4(bank.matrix)
          xyz.setXYZ(((i*3+j)*(count+1)+k)*2+d,v.x,v.y,v.z)
        }
      }
    }
    if(show)xyz.needsUpdate=true
    birds.instanceMatrix.needsUpdate=feathers.instanceMatrix.needsUpdate=true
  }
}

// Round the western river bend with a violet ridge and the red aviation
// lamps of the transmission towers. These distant silhouettes take one draw.
function ridge(root) {
  const b=new Section()
  const y=z=>8+47*Math.exp(-((z+125)**2)/60000)+5*cos(z*.026)+2*cos(z*.119)
  const pt=(z,i)=>[-382+i*24+2*sin(.06*z),y(z)*(1-i*.24),z]
  for(let j=-24;j<20;j++){
    const a=j*15,d=a+15
    b.face('#341f56',pt(a,0),pt(d,0),pt(d,1),pt(a,1))
    b.face('#201338',pt(a,1),pt(d,1),[-319,-1,d],[-319,-1,a])
    const h=3+1.5*cos(j*8.2)
    b.block('#220f43',-318,h/2,a,3,h,15)
    b.block(j%3?'#ffc46f':'#f7558c',-316,h*.6,a,1,1.1,j%2?10:3)
  }
  for(const z of [-204,-175,-149]){
    const peak=y(z),h=z===-175?47:33
    for(const s of sides)b.beam('#201338',[-379,peak-4,z+s*4],[-379,peak+h,z],1.6)
    for(let i=0;i<6;i++)b.block('#240d42',-379,peak+h*i/6,z,1.5,1.2,9-i*1.2)
    b.block('#ff6176',-379,peak+h,z,2,1.7,2)
  }
  figure(root,'Western ridge',b)
}

export function festival(scene,course) {
  const root=new T.Group()
  root.name='Story Bridge in bloom'
  scene.add(root)
  ridge(root)
  const conduct=maestro(root), fly=lorikeets(root), glow=bridgeGarden(root,course.seed)
  return (time,{motion,saver,charge,show})=>{
    const phase=time%24, chapter=Math.floor(phase/6)
    const t=motion?phase:show?[.2,6.75,14,23.83][chapter]:23.83
    conduct(t,show&&chapter===0)
    fly(t,show,chapter)
    glow(t,show,saver,charge)
  }
}
