// Where every race begins and ends. A gate whose five lamps count the start down, a
// board that knows the lap, a painted grid, stands full of fans who follow the ship
// with their eyes, and sparks for the first metre and the last.
//
//   gate(parent,course)                      the solid part, built together with the road
//   const line=startLine(scene,group,course) the living part
//   line.update(clock,motion,view,race)      once a frame
//
// Screens, lamps and light bars of a start line are one draw, its fans another, and
// the sparks a third while they fly.
import * as T from './three.mjs'
import { Section, sides } from './city-geometry.mjs'
import { stands, venueOf } from './stands.mjs'
import { fans } from './fans.mjs'
import { flareValue } from './tune.mjs'
import { rand } from './tracks.mjs'

const { abs, min, max, round, floor, sin, cos, exp, atan2, sqrt, PI } = Math
const clamp=v=>max(0,min(1,v))
// Where things sit on the gate, seen from the grid: x to the right, y up, z ahead.
const board={ half:13.4, low:9.15, high:11.85 }, lampAt=i=>[(i-2)*2.2,13.55], lampSize=.8
const front=y=>-.85-.5*(y-8.85)/3.3
const column=y=>[15.22+.58*(y+3.2)/16.4,-.95+.4*(y+3.2)/16.4]

function local(course) {
  const { p, right, up, forward }=course.at(0)
  return (x,y,z)=>[p.x+right.x*x+up.x*y+forward.x*z,p.y+right.y*x+up.y*y+forward.y*z,p.z+right.z*x+up.z*y+forward.z*z]
}

// ── The gate ──────────────────────────────────────────────────────────────
const segments=[[-1,1,1,1],[1,0,1,1],[1,-1,1,0],[-1,-1,1,-1],[-1,-1,-1,0],[-1,0,-1,1],[-1,0,1,0]]
const digits=['012345','12','01643','01623','1256','02356','023456','012','0123456','012356']
export function gate(parent,course) {
  const s=new Section(), G=local(course), light=venueOf(course).light, trim=course.accent
  const body=light?0xeceff6:0x222d5c, deep=light?0xc3cad9:0x18204a, black=0x0d1228
  const ring=(l,r,n,f,y)=>[G(l,y,n),G(r,y,n),G(r,y,f),G(l,y,f)]
  const paint=(tone,x0,s0,x1,s1)=>{ const at=(x,m)=>{ const f=course.at(m,x,.06); return [f.p.x,f.p.y,f.p.z] }; s.face(tone,at(x0,s0),at(x1,s0),at(x1,s1),at(x0,s1)) }
  // The line, and a box with a number for each of the eight.
  for(let n=0;n<26;n++)for(let i=0;i<3;i++)paint((n+i)%2?0xf2f3f8:0x10131f,n-13,i-1.5,n-12,i-.5)
  paint(trim,-13,-2.1,13,-1.8);paint(trim,-13,1.8,13,2.1)
  for(let g=0;g<8;g++) {
    const x=(g%2?1:-1)*3.4, m=-g*5
    paint(0xe9ecf5,x-1.9,m+2.9,x+1.9,m+3.12)
    for(const k of sides)paint(0xe9ecf5,x+k*1.9-.11,m+.9,x+k*1.9+.11,m+2.9)
    for(const id of digits[g+1]) {
      const [l,b,r,t]=segments[id], w=.1
      paint(0xe9ecf5,x+min(l,r)*.42-w,m-4.6+min(b,t)*.62-w,x+max(l,r)*.42+w,m-4.6+max(b,t)*.62+w)
    }
  }
  for(const k of sides) {
    const X=(a,b)=>k>0?[a,b]:[-b,-a]
    // The columns stand outside the rails and lean away from the racers.
    s.hull(body,ring(...X(14.55,15.9),-.95,.95,-3.2),ring(...X(14.7,16.9),-.55,1.5,13.2))
    s.hull(deep,ring(...X(12.4,16.3),-1.5,1.5,-4.2),ring(...X(14.45,16.4),-1.25,1.25,-2.4))
    const tube=(x,y0,y1)=>{ const at=y=>{ const [,z]=column(y); return G(k*(x+(x<15?.15:1)*(y+3.2)/16.4),y,z-.05) }; s.beam(trim,at(y0),at(y1),.15) }
    tube(14.6,-2.2,13);tube(15.85,-2.2,13)
    // Wings.
    s.hull(body,[G(k*10,12.1,.1),G(k*16.7,12.1,.1),G(k*16.7,12.1,.7),G(k*10,12.1,.7)],[G(k*13.4,14.2,.45),G(k*18.1,16.4,.6),G(k*18.1,16.4,1),G(k*13.4,14.2,.85)])
    s.beam(trim,G(k*10,12.3,.3),G(k*13.4,14.35,.62),.14);s.beam(trim,G(k*13.4,14.35,.62),G(k*18.1,16.55,.78),.14)
    // The lamps hang between two arms.
    s.hull(deep,ring(...X(3.4,4.1),-.9,-.1,12.05),ring(...X(3.4,4.1),-1.1,-.3,12.75))
  }
  // The header is wider at the top, so both of its boards look down at the road.
  s.hull(body,ring(-14.75,14.75,-.85,.85,8.85),ring(-14.75,14.75,-1.35,1.35,12.15))
  s.hull(black,ring(-13.75,13.75,-.92,.92,9),ring(-13.75,13.75,-1.39,1.39,12))
  s.hull(trim,ring(-14.6,14.6,-.8,.8,8.52),ring(-14.6,14.6,-.8,.8,8.72))
  s.hull(black,ring(-5.75,5.75,-1.25,-.45,12.6),ring(-5.35,5.35,-1.35,-.5,14.55))
  for(let i=0;i<5;i++) {
    const [x,y]=lampAt(i)
    for(let j=0;j<6;j++) {
      const at=(a,z)=>G(x+cos(a)*lampSize*1.14,y+sin(a)*lampSize*1.14,z), a=.12+(PI-.24)*j/6, b=.12+(PI-.24)*(j+1)/6
      s.face(j%5?deep:body,at(a,-1.25),at(b,-1.25),at(b,-2.05+.25*sin(b)),at(a,-2.05+.25*sin(a)))
    }
  }
  s.lit.mesh(parent,new T.MeshLambertMaterial({ vertexColors:true, side:T.DoubleSide }))
  s.lights.mesh(parent,new T.MeshBasicMaterial({ vertexColors:true, side:T.DoubleSide }))
}

// ── The screens ───────────────────────────────────────────────────────────
// All of them share one picture: a row for the front of the gate, one for its back
// and one for the ribbons along the stands. A texel is a diode, ten to the metre.
const wide=512, row=32, rows=4, dots=10
const canvas=(w,h)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; return c }
function writer(course) {
  if(typeof document==='undefined')return { texture:new T.DataTexture(new Uint8Array([90,200,190,255]),1,1), write(){} }
  // Written large and scaled down, the letters get soft edges.
  const big=4, rough=canvas(wide*big,rows*row*big), fine=canvas(wide,rows*row), p=rough.getContext('2d'), q=fine.getContext('2d')
  const texture=new T.CanvasTexture(fine)
  texture.colorSpace=T.SRGBColorSpace;texture.wrapS=T.RepeatWrapping
  const font=size=>p.font=`italic 900 ${size}px "Exo 2", "Arial Black", Arial, sans-serif`
  function fit(text,x,y,room,size) {
    font(size)
    const long=p.measureText(text).width, k=min(1,room/long)
    p.save();p.translate(x,y);p.scale(k,1);p.fillText(text,0,0);p.restore()
  }
  function head(line,{ text, ink=course.accent, ground='#000', ends='flag' }) {
    const w=board.half*2*dots*big, h=row*big, y=line*h
    p.fillStyle=ground;p.fillRect(0,y,w,h)
    p.fillStyle=ink;p.textAlign='center';p.textBaseline='alphabetic'
    fit(text,w/2,y+h*.79,w-(ends?64:12)*2*big,23*big*1.18)
    const cell=9*big
    if(ends==='flag')for(let i=0;i<6;i++)for(let j=0;j<4;j++)if((i+j)%2)for(const x of [0,w-6*cell])p.fillRect(x+i*cell,y+j*cell-2*big,cell,cell)
    if(ends==='way')for(let i=0;i<4;i++)for(const k of [0,1]) {
      const x=(8+i*13)*big, at=(a,b)=>[k?w-x-a*big:x+a*big,y+b*big]
      p.beginPath();for(const [j,point] of [[0,3],[7,3],[14,16],[7,29],[0,29],[7,16]].entries())p[j?'lineTo':'moveTo'](...at(k?14-point[0]:point[0],point[1]));p.fill()
    }
  }
  return {
    texture,
    write(ahead,behind,ribbon) {
      p.fillStyle='#000';p.fillRect(0,0,rough.width,rough.height)
      head(0,ahead);head(1,behind)
      // The ribbon runs round without a seam, so its words fill the row exactly.
      const y=(3*row-3.4)*big
      font(12.4*big);p.textAlign='left';p.fillStyle=ribbon.ink??course.accent
      p.save();p.translate(4*big,y);p.scale((wide-4)*big/p.measureText(ribbon.text).width,1);p.fillText(ribbon.text,0,0);p.restore()
      q.imageSmoothingEnabled=true;q.imageSmoothingQuality='high'
      q.clearRect(0,0,wide,rows*row);q.drawImage(rough,0,0,wide,rows*row)
      texture.needsUpdate=true
    }
  }
}

// What runs along the ribbons of the stands: how many metres it moves in a second, and
// how many times it goes dark and bright again in a metre. Nothing on them may blink
// more than three times a second.
export const pace={ arrows:[8,.3], flag:[3,.7] }
const run=([speed,times])=>`(vWhat.z-time*${speed.toFixed(1)})*${times.toFixed(2)}`

// what: 0 front, 1 back, 2 ribbon, 3 start lamp, 4 light bar; which lamp or bar; and
// how far along the race a point of a ribbon is.
const screenVertex=`
attribute vec2 cell;attribute vec3 what;varying vec2 vCell;varying vec3 vWhat;
#include <fog_pars_vertex>
void main(){
 vCell=cell;vWhat=what;
 vec4 mvPosition=modelViewMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
}`
const screenFragment=`
uniform sampler2D words;uniform vec3 trim;
uniform float time,burn,armed,go,rush,chequer,sweep,voice;
varying vec2 vCell;varying vec3 vWhat;
#include <common>
#include <fog_pars_fragment>
void main(){
 vec2 grain=fwidth(vCell);float fine=max(grain.x,grain.y),kind=vWhat.x,which=vWhat.y;
 vec3 c;
 if(kind<2.5){
  vec2 at=vCell;if(kind>1.5)at.x+=floor(time*14.);
  // Near by one sees diodes. Further away they melt into a picture.
  vec2 diode=floor(at)+.5,look=mix(diode,at,step(1.,fine));
  vec3 ink=textureLod(words,vec2(look.x/${wide}.,1.-((kind+1.)*${row}.-clamp(look.y,.5,${row-.5}))/${rows*row}.),clamp(log2(max(fine,.001)),0.,3.)).rgb;
  if(kind>1.5){
   float up=clamp(vCell.y/14.,0.,1.),arrow=fract(${run(pace.arrows)}+abs(up-.5)*.9);
   vec3 way=trim*smoothstep(0.,.12,arrow)*(1.-smoothstep(.5,.62,arrow));
   vec2 q=floor(vec2(${run(pace.flag)}*2.,up*2.));
   ink=mix(mix(ink*voice,way,rush),vec3(.92)*mod(q.x+q.y,2.),chequer);
  }else{
   // Every few seconds a light runs over the board.
   float wave=(vCell.x+vCell.y*.8)/${(board.half*2*dots).toFixed(1)}-sweep;
   ink*=1.+.9*exp(-wave*wave*220.);
  }
  vec2 off=fract(at)-.5;float bead=1.-smoothstep(.24,.47,length(off)),clear=clamp(1.-(fine-.22)*2.4,0.,1.);
  c=ink*mix(.72,bead*1.45,clear)+vec3(.007,.009,.016)+vec3(.012,.014,.022)*bead*clear;
 }else if(kind<3.5){
  float r=length(vCell),on=max(step(which+.5,armed),go);
  vec3 hue=mix(vec3(1.,.045,.02),vec3(.04,1.,.3),go);
  vec2 lens=fract(vCell*3.4)-.5;float bead=1.-smoothstep(.2,.5,length(lens)),clear=clamp(1.-(fine-.03)*9.,0.,1.);
  c=mix(vec3(.03,.012,.016)+vec3(.05,.03,.035)*bead*clear,hue*(1.5-.55*r*r)*mix(1.,.62+.6*bead,clear)+vec3(.25)*exp(-r*r*7.),on);
  c*=1.-smoothstep(.9,1.,r)*.8;
 }else{
  // Three bars on each column fill up with the lamps. When the race is on, light
  // runs up through them.
  float up=which+vCell.y,level=armed*.6,slat=smoothstep(.0,.16,fract(vCell.y*9.))*(1.-smoothstep(.78,.94,fract(vCell.y*9.)));
  slat=mix(slat,.7,clamp((grain.y*9.-.3)*2.,0.,1.));
  float full=step(up,level),pulse=fract(up*.42-time*.75);pulse=smoothstep(0.,.5,pulse)*(1.-smoothstep(.5,.62,pulse));
  vec3 idle=trim*(.1+.75*pulse),load=mix(vec3(1.,.09,.03),vec3(1.,.62,.08),clamp(up/3.,0.,1.));
  c=mix(mix(idle,load*(.08+1.1*full),step(.01,armed)*(1.-go)),vec3(.06,1.,.36)*(.45+pulse),go)*slat+vec3(.008,.01,.016);
  c*=1.-smoothstep(.42,.5,abs(vCell.x-.5));
 }
 gl_FragColor=vec4(c*burn*1.25,1.);
 #include <colorspace_fragment>
 #include <fog_fragment>
}`
function screens(course,ribbons,texture) {
  const position=[], cell=[], what=[], index=[], G=local(course), way=course.reverse?-1:1
  function quad(points,cells,kind,which=0,along=[0,0,0,0]) {
    const at=position.length/3
    points.forEach((p,i)=>{ position.push(...p);cell.push(...cells[i]);what.push(kind,which,along[i]) })
    index.push(at,at+1,at+2,at,at+2,at+3)
  }
  const { half, low, high }=board, w=half*2*dots, h=(high-low)*dots, pad=(row-h)/2
  for(const [k,kind] of [[1,0],[-1,1]]) {
    const at=(x,y)=>G(k*x,y,k*(front(y)-.12))
    quad([at(-half,low),at(half,low),at(half,high),at(-half,high)],[[0,pad],[w,pad],[w,pad+h],[0,pad+h]],kind)
  }
  for(let i=0;i<5;i++) {
    const [x,y]=lampAt(i), first=position.length/3, n=18
    position.push(...G(x,y,-1.42));cell.push(0,0);what.push(3,i,0)
    for(let j=0;j<=n;j++) { const a=j/n*2*PI; position.push(...G(x+cos(a)*lampSize,y+sin(a)*lampSize,-1.42));cell.push(cos(a),sin(a));what.push(3,i,0) }
    for(let j=1;j<=n;j++)index.push(first,first+j,first+j+1)
  }
  for(const side of sides)for(const k of [1,-1])for(let j=0;j<3;j++) {
    const at=(d,y)=>{ const [x,z]=column(y); return G(side*x+d,y,k>0?z-.07:z+2.07+.15*(y+3.2)/16.4) }, y=1.5+j*3.3
    quad([at(-.3,y),at(.3,y),at(.3,y+3),at(-.3,y+3)],[[0,0],[1,0],[1,1],[0,1]],4,j)
  }
  for(const { side, a, b, corners, high:tall } of ribbons) {
    // Read from the road: on the left the words run ahead, on the right they come back.
    // A low barrier has smaller diodes, but as many rows of them.
    const top=14.5, fine=top/tall, cells=m=>side<0?m*fine:-m*fine
    quad(corners,[[cells(a),0],[cells(b),0],[cells(b),top],[cells(a),top]],2,0,[a*way,b*way,b*way,a*way])
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geometry.setAttribute('cell',new T.Float32BufferAttribute(cell,2))
  geometry.setAttribute('what',new T.Float32BufferAttribute(what,3))
  geometry.setIndex(index)
  const material=new T.ShaderMaterial({
    vertexShader:screenVertex, fragmentShader:screenFragment, fog:true, side:T.DoubleSide,
    uniforms:{
      ...T.UniformsUtils.clone(T.UniformsLib.fog), words:{ value:texture }, trim:{ value:new T.Color(course.accent) }, burn:flareValue,
      time:{ value:0 }, armed:{ value:0 }, go:{ value:0 }, rush:{ value:0 }, chequer:{ value:0 }, sweep:{ value:-1 }, voice:{ value:1 }
    }
  })
  // The scene frees every texture that a material owns.
  material.words=texture
  const mesh=new T.Mesh(geometry,material)
  mesh.name='Start line screens';mesh.userData.dynamic=true
  return { mesh, uniforms:material.uniforms }
}

// ── Sparks ────────────────────────────────────────────────────────────────
// Fountains of cold fire along the rails, lit one after the other in the direction of
// the race when it starts and once more for whoever comes home, and then shells in the
// sky. A spark is a point on a path that is known from the start, so nothing is kept
// from frame to frame. feel: drag, fall, and how thick it is. tint.w: 0 for a fountain,
// otherwise the number of its shell.
//
// When each shell bursts, in seconds after the line, and where in the picture of
// whoever has just come home: degrees to the right, degrees up, metres away. The first
// ones wait far down the road, because the ship still races towards them. They follow
// each other slowly enough for every eye.
export const volley=[[.1,13,11,320],[.55,-15,11.5,330],[1.05,20,10,300],[1.55,-8,9,240],[2.05,-15,8,210],[2.5,8,7.5,200],[2.95,-24,8,210],[3.45,-6,8,200],[4.05,15,8,210],[4.65,-17,8,205],[5.3,2,8.5,200]]
const sparkVertex=`
attribute vec4 from,way,tint;attribute vec3 feel;
uniform vec2 since;uniform vec3 burst[${volley.length}];varying vec3 vTint;varying vec2 vAt;varying float vFar,vSoft;
void main(){
 bool shell=tint.w>.5;
 float clock=shell?since.y:since.x,age=clock-from.w;
 if(clock<0.||age<0.||age>way.w){gl_Position=vec4(2.,2.,2.,1.);return;}
 float slow=exp(-feel.x*age),part=age/way.w;
 vec3 p=shell?burst[int(tint.w+.5)-1]:from.xyz;
 p=(modelMatrix*vec4(p,1.)).xyz+way.xyz*(1.-slow)/feel.x;p.y-=.5*feel.y*age*age;
 vec3 move=way.xyz*slow-vec3(0.,feel.y*age,0.),eye=cameraPosition-p;
 float pace=max(length(move),.01),far=length(eye);
 vec3 dir=move/pace,side=cross(dir,eye);side/=max(length(side),.001);
 // Its trail is as long as it is fast, but never reaches back past the start. A very
 // thick one is no spark but the glow in the heart of a fountain or a shell.
 vSoft=step(1.,feel.z);
 float trail=min(clamp(pace*feel.z*.55,.2,14.),length(way.xyz)*(1.-slow)/feel.x+.15);
 p+=dir*(position.y-mix(1.,.5,vSoft))*mix(trail,feel.z*(shell?1.:1.8),vSoft)+side*position.x*max(feel.z,far*.0026);
 vTint=mix(mix(tint.rgb,vec3(1.,.95,.82),.75*(1.-smoothstep(0.,.35,part)))*(1.-part*part*part),tint.rgb*smoothstep(0.,.1,part)*(1.-smoothstep(.4,1.,part))*(shell?.8:.32),vSoft);
 vAt=vec2(position.x*2.,position.y);vFar=far;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
const sparkFragment=`
uniform float burn,fogDensity;varying vec3 vTint;varying vec2 vAt;varying float vFar,vSoft;
void main(){
 float a=(1.-vAt.x*vAt.x)*smoothstep(0.,.8,vAt.y)*(1.-smoothstep(.9,1.,vAt.y)),y=vAt.y*2.-1.;
 a=mix(a,max(0.,exp(-3.2*(vAt.x*vAt.x+y*y))-.041),vSoft)*exp(-fogDensity*fogDensity*vFar*vFar*.4);
 gl_FragColor=vec4(vTint*a*2.*burn,a*mix(.8,.3,vSoft)*max(vTint.r,max(vTint.g,vTint.b)));
 #include <colorspace_fragment>
}`
// Where the finish camera of render.mjs will see each shell open: it circles a ship
// that slows down on its way out. The camera tilts with the road, so on a slope a shell
// moves with it, but never below the roofs.
export function aim(course,{ s, speed }) {
  return volley.map(([start,across,high,away])=>{
    const t=start+.35, k=clamp((t-.38)/2.1), turn=2.53*k*k*(3-2*k)-across/180*PI, calm=46
    const { p, right, forward }=course.at(s+calm*t+(speed-calm)*(1-exp(-1.15*t))/1.15), look=n=>cos(turn)*forward[n]-sin(turn)*right[n]
    const flat=away/Math.hypot(look('x'),look('z')), lift=max(5/180*PI,high/180*PI+Math.asin(look('y')))
    return new T.Vector3(p.x+look('x')*flat,p.y+3.6+away*Math.tan(lift),p.z+look('z')*flat)
  })
}
// Where the fountains stand, in metres before and after the line.
const jetsAt=[-14,-7,5,12,19]
function sparks(course) {
  const G=local(course), r=rand(course.seed^0x77), from=[], way=[], tint=[], feel=[], tone=new T.Color(), axis=course.at(0)
  const put=(at,[x,y,z],start,life,color,kind,drag,fall,thick)=>{
    // Speeds are given along the road too: right, up and ahead.
    const { right, up, forward }=axis, v=n=>right[n]*x+up[n]*y+forward[n]*z
    tone.set(color);from.push(...at,start);way.push(v('x'),v('y'),v('z'),life);tint.push(tone.r,tone.g,tone.b,kind);feel.push(drag,fall,thick)
  }
  const colors=venueOf(course).colors??[course.accent,'#ffe39a','#ffffff']
  const fountain=(at,start,lean,power,n)=>{
    put([at[0],at[1]+power*.05,at[2]],[0,.6,0],start,1.75,'#ffb14a',0,1,0,power*.12)
    for(let i=0;i<n;i++)put(at,[lean+(r()-.5)*power*.24,power*(.7+r()*.5),(r()-.5)*power*.24],start+r()*1.25,.5+r()*.75,i%4?'#ffc25a':course.accent,0,.55,13,.13)
  }
  jetsAt.forEach((along,i)=>{
    for(const side of sides) {
      const { p, right, up, width }=course.at(along), x=side*(width/2+1.7)
      fountain([p.x+right.x*x+up.x*.6,p.y+right.y*x+up.y*.6,p.z+right.z*x+up.z*.6],i*.11,side*.7,15,46)
    }
  })
  for(const side of sides)fountain(G(side*18,16.7,.8),.3,side*2.6,10,34)
  volley.forEach(([start,,,away],i)=>{
    const color=colors[i%colors.length], heart=colors[(i+1)%colors.length], big=away/200, zero=[0,0,0]
    put(zero,[0,.01,0],start,.5,color,i+1,1,0,12*big)
    // A ball of long trails, and a smaller one of another colour inside it.
    for(let j=0;j<96;j++) {
      const inner=j>=68, n=inner?28:68, k=inner?j-68:j, y=1-2*(k+.5)/n, ring=sqrt(1-y*y), a=k*2.39996, speed=((inner?26:54)+r()*7)*big
      put(zero,[ring*cos(a)*speed,y*speed,ring*sin(a)*speed],start+r()*.04,1.1+r()*.8,inner?heart:k%5?color:'#fff0c8',i+1,1.9,6*big,(inner?.4:.5)*big)
    }
  })
  const geometry=new T.InstancedBufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3));geometry.setIndex([0,1,2,0,2,3])
  for(const [key,list,size] of [['from',from,4],['way',way,4],['tint',tint,4],['feel',feel,3]])geometry.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(list),size))
  geometry.instanceCount=from.length/4
  const uniforms={ ...T.UniformsUtils.clone(T.UniformsLib.fog), since:{ value:new T.Vector2(-1,-1) }, burst:{ value:volley.map(()=>new T.Vector3()) }, burn:flareValue }
  const mesh=new T.Mesh(geometry,new T.ShaderMaterial({ vertexShader:sparkVertex, fragmentShader:sparkFragment, uniforms, fog:true, transparent:true, premultipliedAlpha:true, depthWrite:false, side:T.DoubleSide }))
  mesh.name='Start line sparks';mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=112
  mesh.userData.dynamic=mesh.userData.opticalOnly=true
  return {
    mesh, aim(ship) { uniforms.burst.value=aim(course,ship) },
    set(gate,shells) { mesh.visible=gate>=0||shells>=0;uniforms.since.value.set(gate,shells) }
  }
}

// ── The whole line ────────────────────────────────────────────────────────
const places=['1ST','2ND','3RD','4TH','5TH','6TH','7TH','8TH']
// What the boards say. Laps count from zero, and the gate announces the next one.
export function announce(course,view,race,turn=0) {
  const name=course.name.toUpperCase(), plain={ text:turn%2?name:'VECTOR / TIDE' }
  if(!race||race.format==='tour')return { ahead:plain, behind:plain, mode:'calm' }
  if(race.done)return { ahead:{ text:'FINISH' }, behind:{ text:race.solo?'FINISH':places[race.me.rank-1]??'FINISH', ink:'#0b1022', ground:course.accent }, mode:'home' }
  if(view==='grid')return { ahead:{ text:'GET READY', ink:'#ffb347', ends:null }, behind:plain, mode:'grid' }
  if(race.time<3)return { ahead:{ text:'GO!', ink:'#2bff8c', ends:'way' }, behind:plain, mode:'go' }
  const next=race.me.lap+2
  if(next>race.laps)return { ahead:{ text:'FINISH' }, behind:plain, mode:'last' }
  if(next===race.laps)return { ahead:{ text:'FINAL LAP', ink:'#0b1022', ground:course.accent, ends:'way' }, behind:plain, mode:'race' }
  return { ahead:{ text:`LAP ${next}` }, behind:plain, mode:'race' }
}

export function startLine(scene,group,course) {
  const { venue, seats, ribbons }=stands(group,course), G=local(course), { forward }=course.at(0), words=writer(course)
  const screen=screens(course,ribbons,words.texture), fire=sparks(course), node=new T.Group()
  node.name='Start line';node.userData.dynamic=true
  // Two of them stand on the gate itself and wave the race in.
  const post={ yaw:atan2(-forward.x,-forward.z), along:0, away:1e5, size:2.3, role:.05, color:'#141720', first:true }
  const crowd=venue.stands.length?fans(node,[{ ...post, at:G(-7.9,12.15,.2) },{ ...post, at:G(7.9,12.15,.2) },...seats],{ ...venue, seed:course.seed, name:'Fans' }):null
  node.add(screen.mesh,fire.mesh);scene.add(node)
  const { uniforms }=screen, L=course.length
  let shown='', begun=0, last=null, salute=-99, homeward=false, aimed=null
  return {
    crowd, screen:screen.mesh, sparks:fire.mesh,
    update(clock,motion,view,race) {
      const time=motion?clock:0
      if(view!=='grid'||race!==last)begun=clock
      if(race!==last) { salute=-99;homeward=false }
      last=race
      const wait=clock-begun, said=announce(course,view,race,motion?floor(clock/6):0), { mode }=said
      const key=said.ahead.text+said.behind.text+mode
      if(key!==shown) {
        shown=key
        const name=course.name.toUpperCase()
        words.write(said.ahead,said.behind,{ text:mode==='last'||race&&race.me.lap+1===race.laps&&!race.done?`FINAL LAP  ◆  ${name}  ◆  FINAL LAP  ◆  `:`${name}  ◆  VECTOR TIDE  ◆  ${name}  ◆  ` })
      }
      const started=mode==='go', home=mode==='home'
      if(started&&abs(clock-salute-race.time)>.1)salute=clock-race.time
      // The last metres lead between the fountains. They burn once, however long the ship
      // takes, and whoever looks in later sees them as old as they would be by then.
      const left=mode==='last'?race.laps*L-race.me.s:Infinity
      if(left<75&&!homeward) { homeward=true;salute=clock-(75-left)/max(5,race.me.speed) }
      if(home&&aimed!==race) { aimed=race;fire.aim(race.arrival??race.me) }
      uniforms.time.value=time
      uniforms.armed.value=mode==='grid'?motion?min(5,floor((wait-.2)/.6)+1):5:0
      uniforms.go.value=started?1:0
      uniforms.rush.value=started?1:0
      uniforms.chequer.value=home?1:0
      // On the title screen the words stand right behind the name of the game.
      uniforms.voice.value=view==='home'||view==='pilot'?.14:1
      uniforms.sweep.value=motion?clock%5/5*1.9-.4:-1
      fire.set(motion&&race&&clock-salute<3?clock-salute:-1,motion&&home&&race.victoryTime<7.5?race.victoryTime:-1)
      if(!crowd)return
      // Everyone looks at the ship. On the title screen it hovers just past the line.
      let ship=-9999, mood=.24, joy=0
      if(race) {
        const s=race.me.s-L*round(race.me.s/L)
        ship=course.reverse?-s:s
        mood=mode==='grid'?.3+.4*clamp(wait/3.2):mode==='last'?.62:home?.95:.36
        joy=started?clamp(1.25-race.time*.45):home?clamp(1.6-race.victoryTime*.16):0
      }else if(view==='home'||view==='pilot')ship=course.reverse?-13:13
      crowd.set(time,motion?{ ship, near:race?1:.5, mood, joy }:{ near:0, mood:home?.9:.5 })
    }
  }
}
