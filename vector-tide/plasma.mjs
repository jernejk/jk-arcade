// The plasma behind every ship: a small volume per jet, found by walking a few
// steps along each view ray. It therefore holds up from straight behind, from
// the side, from above in photo mode and beside a rival in nose view.
import * as T from './three.mjs'
import { flareValue, tune } from './tune.mjs'
import { glaze, paint } from './fx-batch.mjs'

const tau=2*Math.PI
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v))
const ease=v=>{v=clamp(v);return v*v*(3-2*v)}

// One signature per pilot, in the order of `pilots`. Lengths are in metres,
// widths in sizes of the port, and `rate` is the heartbeat in beats a second.
// Nothing here may flash: at any one point behind the ship, light and dark take
// turns less than three times a second. That goes for the heartbeat and for all
// that streams or swings past, taken together. Longer shapes look faster, higher
// numbers only flicker.
//   section   diamond, round and square share of the cross-section
//   tube      0 is a solid flame, more than 0 the radius of a hollow one
//   petals    lobes around the flame [count, depth, twist per metre, spin]
//   beads     swellings that travel along it [spacing, depth, speed, start]
//   hoops     how sharply the beads cut the light into separate rings
//   wave      how the tail swings [sideways, up, per metre, rate]
//   rags      turbulence [amount, across, along, flow in m/s]
//   comb      parallel strands across a wide port
//   shocks    spacing and strength of the shock diamonds
export const plumes=[
  // Slipstream: two needles, dead straight, with evenly ruled shock diamonds.
  { length:1.34, girth:.94, taper:.60, swell:.0, core:-.16, tube:0, hoops:0, comb:0,
    section:[.35,.65,0], petals:[6,.05,0,0], beads:[1,0,0,1], wave:[.012,.010,2.2,4.5],
    rags:[.06,1.5,1.2,6], shocks:[.66,1], rate:1.3, breath:.025,
    mouth:'#8df3ff', sheath:'#00b9ff', burn:'#2f62ff' },
  // Overbite: one wide blowtorch that bares its teeth.
  { length:1.22, girth:1.18, taper:.40, swell:.26, core:-.17, tube:0, hoops:0, comb:0,
    section:[0,1,0], petals:[5,.46,.5,1.3], beads:[1,0,0,1], wave:[.05,.05,1.8,4],
    rags:[.46,1.9,1.4,5.5], shocks:[.86,.9], rate:1.1, breath:.10,
    mouth:'#ff9a74', sheath:'#ff1f45', burn:'#ff3fb4' },
  // Sunspot: a broad, slow corona. Three ports melt into one warm fan.
  { length:.90, girth:1.62, taper:.74, swell:.40, core:-.14, tube:0, hoops:0, comb:0,
    section:[0,1,0], petals:[3,.14,-.5,.8], beads:[1.1,.10,1.6,.1], wave:[.04,.05,1.3,2.6],
    rags:[.44,1.2,1.0,7], shocks:[.88,.25], rate:.55, breath:.13,
    mouth:'#fff0a0', sheath:'#ff6a1a', burn:'#ff9d1c' },
  // Night Kite: thin blades that end in a fluttering tail of little bows.
  { length:1.46, girth:1.0, taper:.44, swell:-.12, core:.0, tube:0, hoops:0, comb:0,
    section:[1,0,0], petals:[4,0,0,0], beads:[.70,.78,1.1,.30], wave:[.22,.09,1.9,3.6],
    rags:[.12,1.4,1.2,6], shocks:[.70,.5], rate:1.1, breath:.05,
    mouth:'#8bfff0', sheath:'#8f4dff', burn:'#4f7dff' },
  // Sugar Rush: a bouncing string of gumballs.
  { length:1.16, girth:1.30, taper:.34, swell:.06, core:-.03, tube:0, hoops:0, comb:0,
    section:[0,1,0], petals:[4,0,0,0], beads:[.88,.66,1.5,.05], wave:[.03,.12,2.1,4],
    rags:[.10,1.3,1.2,6], shocks:[.80,0], rate:1.5, breath:.09,
    mouth:'#e4ff7a', sheath:'#ff2f9d', burn:'#ff8a5c' },
  // Undertow: two currents that wind around each other like a whirlpool.
  { length:1.24, girth:1.24, taper:.50, swell:.14, core:-.04, tube:0, hoops:0, comb:0,
    section:[0,1,0], petals:[2,.80,4.4,6.4], beads:[1,0,0,1], wave:[.06,.06,1.5,3.6],
    rags:[.18,1.3,1.1,6], shocks:[.90,0], rate:.8, breath:.06,
    mouth:'#7cffd6', sheath:'#1f6cff', burn:'#16cfd0' },
  // Twin Halo: open rings that throw off hoops of light around a thin thread.
  { length:1.10, girth:1.06, taper:.20, swell:.10, core:.0, tube:.80, hoops:2.6, comb:0,
    section:[0,1,0], petals:[6,0,0,0], beads:[.70,0,.72,0], wave:[.015,.015,1.4,3],
    rags:[.08,1.5,1.2,5], shocks:[.86,0], rate:.6, breath:.05,
    mouth:'#b18cff', sheath:'#ffc51f', burn:'#a866ff' },
  // Crosswind: wide combed sheets that lean and roll like a flag.
  { length:1.02, girth:1.02, taper:.26, swell:.04, core:.0, tube:0, hoops:0, comb:4,
    section:[0,.2,.8], petals:[4,0,0,0], beads:[1,0,0,1], wave:[.10,.20,1.7,3.8],
    rags:[.30,1.1,1.1,6], shocks:[.82,.2], rate:1.2, breath:.06,
    mouth:'#ffb45c', sheath:'#86e81c', burn:'#d2f21e' }
]

// Length in metres and strength of a steady flame. `speed` and `boost` run
// from 0 to 1, `t` is the clock, and `throttle` tells coasting from pushing.
export function steady(index,t,speed,boost=0,throttle=1) {
  const p=plumes[index]
  const beat=Math.sin(t*p.rate*tau+index*1.7)
  const push=.34+.66*throttle
  const run=Math.pow(clamp(speed,0,1.15),.72)*push
  return {
    length:p.length*(.95+1.95*run)*(1+boost)*(1+p.breath*beat),
    girth:p.girth*(.80+.20*run+.16*boost)*(1+.55*p.breath*beat),
    shocks:ease((speed*push-.30)*1.9)*(1+.35*boost)
  }
}

const vertexShader=`
  uniform vec4 drive, wave;
  uniform vec3 burst;
  uniform vec2 bend;
  attribute vec4 port;      // centre of the jet, then half its width
  attribute vec3 bore;      // half its height, a phase, 1 for the flare quad
  varying vec3 eye, ray;
  varying vec4 size;
  varying vec3 mouthSize;   // half width and height of the port, and the phase
  varying vec2 disc;
  varying float flare;
  void main() {
    float r=sqrt(port.w*bore.x);
    flare=bore.z;
    disc=position.xy;
    mouthSize=vec3(port.w,bore.xy);
    if (flare>.5) {
      // A soft lamp in the mouth. It keeps its size in every view.
      vec4 p=modelViewMatrix*vec4(port.xyz+vec3(0.,0.,.10),1.);
      p.xy+=position.xy*r*(2.1+.9*drive.z);
      p.z+=.06;
      size=vec4(1.);eye=ray=vec3(0.);
      gl_Position=projectionMatrix*p;
      return;
    }
    // Half width, half height and length of the hull around the flame.
    vec2 room=max(vec2(port.w,bore.x)*drive.y*1.55,vec2(r*burst.y))+wave.xy+.35*abs(bend)+.04;
    float reach=max(drive.x,step(.01,burst.z)*(burst.x+burst.y*r*1.4));
    size=vec4(room,reach,r);
    vec3 p=vec3(position.xy*room+bend*position.z,position.z*reach);
    eye=(inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz-port.xyz;
    ray=p-eye;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p+port.xyz,1.);
  }`

const fragmentShader=`${glaze}
  uniform float time, power, steps, comb;
  uniform vec4 drive;       // length, girth, heat of the boost, shock diamonds
  uniform vec4 form;        // taper, swell, tube, hoops
  uniform vec4 section;     // diamond, round, square, extra heat in the core
  uniform vec4 petals, beads, wave, rags;
  uniform vec2 bend, shock; // spacing and strength of the diamonds
  uniform vec3 mouth, sheath, burn;
  uniform vec3 burst;       // a detached fireball: metres behind, size, heat
  uniform vec4 tint;        // colour lent by an item, and how much of it
  varying vec3 eye, ray;
  varying vec4 size;
  varying vec3 mouthSize;
  varying vec2 disc;
  varying float flare;

  float wisp(vec3 p) {
    return .42*dot(sin(p),cos(p.yzx*1.37+1.9));
  }

  // Heat (x) and surrounding haze (y) at a point behind the port.
  vec2 plasma(vec3 p) {
    float u=min(p.z/drive.x,1.), tail=u*u, phase=mouthSize.z;
    vec2 c=p.xy-bend*tail;
    c+=wave.xy*tail*vec2(sin(p.z*wave.z-time*wave.w+phase),cos(p.z*wave.z*.87-time*wave.w*.83+phase*2.));
    // A square or oval port relaxes into a rounder tail, except for the comb.
    vec2 n=c/mix(mouthSize.xy,vec2(size.w),comb>0.?.12*u:.8*smoothstep(0.,.6,u));
    float beat=max(0.,.5+.5*cos(6.2832*(p.z/beads.x-time*beads.z)+phase));
    float wide=drive.y*(.86+form.y*4.*u*(1.-u))*pow(max(0.,1.-u),form.x);
    wide=max(.002,wide*(1.-beads.y*smoothstep(beads.w,beads.w+.18,u)*beat));
    float rho=dot(section.xyz,vec3(abs(n.x)+abs(n.y),length(n),max(abs(n.x),abs(n.y))));
    // Most steps of most rays end here: whatever the gas does, it never gets this far.
    float torn=rags.x*(.12+u);
    if (burst.z<=0.&&rho*(1.-1.5*torn)>wide*1.55+.02) return vec2(0.);
    float flow=(p.z-time*rags.w)*rags.z+phase*5.;
    // Fine across the flame but long along it, so that it streaks and doesn't boil.
    float a=wisp(vec3(n*rags.y,flow)),b=wisp(vec3(n*rags.y*2.3+a,flow*1.45));
    rho*=1.+torn*max(-1.5,a+.6*b);
    if (petals.y>0.) rho/=1.-petals.y*smoothstep(0.,.32,u)*(.5-.5*cos(atan(n.y,n.x+1e-4)*petals.x+p.z*petals.z-time*petals.w+phase));
    float x=1.-rho/wide;
    if (form.z>0.) {
      // The wall of a tube, cut into hoops, and a thread through its middle.
      float wall=1.-abs(rho/wide-form.z)*3.6;
      // The last hoops blur into the haze before they get too thin to draw.
      wall*=mix(1.,1.25*pow(beat,form.w),min(1.,form.w*smoothstep(0.,.10,u)))*(1.-.75*smoothstep(.62,.95,u));
      x=max(wall*mix(.86,.54,smoothstep(0.,.12,u)),(1.-rho/(wide*.15))*.9);
    }
    if (comb>0.) x-=(.34+.4*u)*pow(max(0.,.5-.5*cos(n.x*3.1416*comb+a*1.5*u)),1.5);
    // Hot at the port and cooler, thinner and torn towards the end.
    float heat=x*(1.06+section.w+.10*drive.z-.62*u)-.16*tail*(1.+a+b)*step(.05,rags.x);
    // Diamonds stand still behind the port while the gas rushes through.
    float cell=abs(fract(p.z/shock.x+.34)-.5)*2.;
    float gem=max(0.,1.-cell*1.25-rho/(wide*.86));
    heat+=.64*(1.-exp(-gem*3.4))*drive.w*shock.y*(1.-.55*u)*step(.16*shock.x,p.z);
    float haze=max(0.,1.-rho/(wide*1.55+.02));
    haze*=haze*(1.-u);
    if (burst.z>0.) {
      float ball=1.-length(vec3(c/size.w,(p.z-burst.x)/(size.w*1.3)))*(1.+.35*a)/burst.y;
      heat=max(heat,ball*burst.z);
    }
    return vec2(heat,haze);
  }

  void main() {
    vec3 color;
    float cover,hot;
    if (flare>.5) {
      float r=max(0.,1.-dot(disc,disc));
      if (r<=0.) discard;
      hot=1.-exp(-pow(r,16.)*(.25+.4*drive.z)*power);
      float light=1.-exp(-(.16+.22*drive.z+.45*burst.z*max(0.,1.-burst.x))*r*r*r*power);
      cover=max(hot,light);
      color=mix(mix(mix(mouth,sheath,.35),tint.rgb,tint.a*.7),mix(mouth,vec3(1.),.45),hot);
    } else {
      vec3 dir=normalize(ray);
      // Undo the lean, scale the hull to a unit cylinder and find both walls.
      vec3 o=vec3((eye.xy-bend*eye.z/size.z)/size.xy,eye.z/size.z);
      vec3 v=vec3((dir.xy-bend*dir.z/size.z)/size.xy,dir.z/size.z);
      float A=dot(v.xy,v.xy),B=dot(o.xy,v.xy),C=dot(o.xy,o.xy)-1.;
      float D=B*B-A*C;
      if (D<=0.) discard;
      D=sqrt(D);
      float from=(-B-D)/A,to=(-B+D)/A;
      float vz=abs(v.z)<1e-5?1e-5:v.z;
      float z0=-o.z/vz,z1=(1.-o.z)/vz;
      from=max(max(from,min(z0,z1)),.6);
      to=min(to,max(z0,z1));
      if (to<=from) discard;
      // Most of the flame sits where the ray passes its axis. Pack the steps
      // around that point, and keep the hottest one instead of the sum: beads
      // and diamonds then stay crisp however long the way through is.
      float middle=clamp(-B/A,from,to),peak=0.,haze=0.,best=middle,reach=(to-from)/steps;
      // A tube is hottest where the ray enters and leaves its wall.
      float inner=form.z*.94*drive.y*size.w/size.x;
      float wall=form.z>0.?sqrt(max(0.,B*B-A*(C+1.-inner*inner)))/A:0.;
      for (float i=0.;i<steps;i++) {
        float k=(i+.5)/steps*2.-1.;
        float at=middle+k*abs(k)*(k<0.?middle-from:to-middle),stride=(to-from)*(abs(k)+.12)/steps;
        if (wall>0.) {
          // Counted by hand, because mod() may round the wrong way on a phone.
          float lap=floor((i+.5)/3.),side=i-3.*lap-1.,q=(lap+.5)/ceil(steps/3.)*2.-1.;
          stride=(abs(side)<.5?.4:1.)*min(wall*.55+size.w*.4,size.w*2.4);
          at=clamp(-B/A+side*wall+q*stride,from,to);
          stride*=3./steps;
        }
        vec2 s=plasma(eye+dir*at);
        if (s.x>peak) {peak=s.x;best=at;reach=stride;}
        haze=max(haze,s.y);
      }
      // Close in on the hottest point, so that no edge shows the steps.
      for (int j=0;j<3;j++) {
        reach*=.5;
        float up=min(to,best+reach),down=max(from,best-reach);
        float a=plasma(eye+dir*up).x,b=plasma(eye+dir*down).x;
        if (a>peak&&a>=b) {peak=a;best=up;} else if (b>peak) {peak=b;best=down;}
      }
      // Thin out in front of the lens instead of filling it.
      float near=smoothstep(1.1,3.6,best),place=(eye.z+dir.z*best)/drive.x;
      peak*=near;haze*=near;
      // An item lends its colour to the whole flame, the bright end included.
      vec3 port=mix(mouth,mix(tint.rgb,vec3(1.),.25),min(1.,tint.a*1.2));
      vec3 skin=mix(port,mix(sheath,burn,.85*drive.z*fall(.0,.85,place)),smoothstep(-.02,.24,place+.20*(.7-peak)));
      skin=mix(skin,tint.rgb,tint.a*(.60+.40*smoothstep(0.,.5,place)));
      // Haze, sheath, then a bright inner flame in the colour of the port. Only the
      // very middle of it burns white, or the picture on High would turn it all
      // into one pale blot.
      float body=smoothstep(.02,.18,peak);
      color=skin*(.64+.48*smoothstep(.12,.55,peak));
      color=mix(color,mix(skin,port,.55)+.10,smoothstep(.50,.68,peak));
      hot=smoothstep(.68,.90,peak);
      color=mix(color,mix(port,vec3(1.),.08+.80*smoothstep(.86+.22*drive.z,1.14+.30*drive.z,peak)),hot);
      cover=max(body*(.80+.20*smoothstep(.1,.5,peak)),haze*.42)*power;
    }
    // It adds light in the dark and still covers bright snow.
    glaze(color,hot,cover,flare>.5?.2:.70);
  }`

const corners=[[-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]
const sides=[0,2,1,0,3,2, 4,5,6,4,6,7, 0,1,5,0,5,4, 3,7,6,3,6,2, 1,2,6,1,6,5, 0,4,7,0,7,3]

// The shader lets a flame grow and lean, so Three cannot tell how far it reaches. This
// is as far as one ever gets: flat out, in a hard turn, on its deepest breath, with a
// fireball torn off, at the peak of the hardest kick. That one goes past a boost of 1.
export const fiercest=1.45
function bounds(jets,index) {
  const p=plumes[index],{length,girth}=steady(index,(tau/4-index*1.7)/(p.rate*tau),1,fiercest)
  const box=new T.Box3(),at=new T.Vector3()
  for (const {x,y,z,w,r} of jets) {
    const port=Math.sqrt(w*r),ball=2.5*port,lamp=4.3*port+.16
    const wide=Math.max(lamp,Math.max(w*girth*1.55,ball)+p.wave[0]+.35*.85+.04+.85)
    const high=Math.max(lamp,Math.max(r*girth*1.55,ball)+p.wave[1]+.35*.10+.04+.10)
    box.expandByPoint(at.set(x-wide,y-high,z-lamp)).expandByPoint(at.set(x+wide,y+high,z+Math.max(length,7+1.4*ball)))
  }
  return box.getBoundingSphere(new T.Sphere())
}

// `jets` lists the ports of one ship: centre x, y, z and half sizes w and r.
export function plasma(jets,index) {
  const p=plumes[index]
  const position=[],port=[],bore=[],ids=[]
  jets.forEach(({x,y,z,w,r},j)=>{
    const phase=j*2.1+index
    let start=position.length/3
    for (const c of corners) {position.push(...c);port.push(x,y,z,w);bore.push(r,phase,0)}
    for (const i of sides) ids.push(start+i)
    start+=8
    for (const c of corners.slice(0,4)) {position.push(...c);port.push(x,y,z,w);bore.push(r,phase,1)}
    ids.push(start,start+1,start+2,start,start+2,start+3)
  })
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geo.setAttribute('port',new T.Float32BufferAttribute(port,4))
  geo.setAttribute('bore',new T.Float32BufferAttribute(bore,3))
  geo.setIndex(ids)
  geo.boundingSphere=bounds(jets,index)
  const size=Math.sqrt(jets[0].w*jets[0].r)
  const color=hex=>new T.Color(hex).convertLinearToSRGB() // display values, see the shader
  const u={
    time:{value:0},power:{value:1},glow:flareValue,steps:{value:14},comb:{value:p.comb},
    drive:{value:new T.Vector4(1,1,0,0)},bend:{value:new T.Vector2()},
    form:{value:new T.Vector4(p.taper,p.swell,p.tube,p.hoops)},
    section:{value:new T.Vector4(...p.section,p.core)},
    petals:{value:new T.Vector4(...p.petals)},beads:{value:new T.Vector4(...p.beads)},
    wave:{value:new T.Vector4(...p.wave)},rags:{value:new T.Vector4(...p.rags)},
    shock:{value:new T.Vector2(p.shocks[0]*size*2.1,p.shocks[1])},
    mouth:{value:color(p.mouth)},sheath:{value:color(p.sheath)},burn:{value:color(p.burn)},
    burst:{value:new T.Vector3()},tint:{value:new T.Vector4()}
  }
  const material=new T.ShaderMaterial({
    uniforms:u,vertexShader,fragmentShader,...paint,side:T.FrontSide
  })
  const mesh=new T.Mesh(geo,material)
  mesh.name='Plasma'
  mesh.renderOrder=2
  const place=new T.Vector3()
  // The time trial ghost and photo mode control the opacity of every material
  // on a ship. A flame far away needs fewer steps, and so does a small phone.
  mesh.onBeforeRender=(renderer,scene,camera)=>{
    const far=place.setFromMatrixPosition(mesh.matrixWorld).distanceTo(camera.position)
    u.power.value=material.opacity
    u.steps.value=Math.round((far<16?16:far<45?11:7)*(.6+.4*tune.crowd))
    material.uniformsNeedUpdate=true
  }
  // Nobody poses the ghost of a time trial, so a flame starts out at cruise.
  burnPlasma(mesh,index,index,.72,0,0)
  return mesh
}

// Pose a flame. Everything here follows from the arguments, so the same moment
// always gives the same picture. `boost` may overshoot 1 for the kick.
export function burnPlasma(mesh,index,t,speed,boost,steer,throttle=1) {
  const u=mesh.material.uniforms,s=steady(index,t,speed,boost,throttle)
  u.time.value=t
  u.drive.value.set(s.length,s.girth,clamp(boost),s.shocks)
  // The tail stays a little behind when the nose turns.
  u.bend.value.set(-steer*(.35+.5*speed),.10*speed)
  u.burst.value.z=0
  u.tint.value.w=0
  mesh.material.opacity=1
}

// Lifting off the throttle leaves unburnt gas behind: it pops twice, a third of
// a second apart. `age` counts from the lift.
export function backfire(mesh,age,speed) {
  const second=age>.34
  const u=clamp((second?age-.34:age-.03)/(second?.26:.30))
  const heat=u>0&&u<1?Math.sin(Math.PI*Math.min(1,u*2.6)/2)*Math.pow(1-u,.8):0
  mesh.material.uniforms.burst.value.set(.35+u*(1.5+1.7*speed),(second?.85:1.15)*(.55+.75*u),heat*(second?.95:1.2))
}

// The light a flame throws on the deck. It shares the uniforms of the flame, so
// both always agree. `color` belongs to the ship and glows under its hull.
export function deckLight(mesh,jets,color) {
  const {drive,bend,burst,mouth,sheath,burn,tint,time}=mesh.material.uniforms
  const ports=[0,1,2].map(i=>jets[i]?new T.Vector3(jets[i].x,jets[i].z,jets[i].w):new T.Vector3(0,0,0))
  const material=new T.ShaderMaterial({
    uniforms:{drive,bend,burst,mouth,sheath,burn,tint,time,glow:flareValue,power:{value:1},ports:{value:ports},
      hull:{value:new T.Color(color).convertLinearToSRGB()},count:{value:jets.length}},
    vertexShader:`
      varying vec2 deck;
      void main() {
        deck=position.xz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`${glaze}
      uniform vec4 drive, tint;
      uniform vec3 mouth, sheath, burn, burst, hull, ports[3];
      uniform vec2 bend;
      uniform float power, time, count;
      varying vec2 deck;
      void main() {
        // A boost is brighter than daylight: it washes out the shadow of the hull.
        float heat=clamp(drive.z,0.,1.);
        vec2 q=deck/vec2(1.75,2.5+1.3*heat);
        vec3 light=mix(hull,mix(burn,tint.rgb,min(1.,tint.a*1.2)),max(heat*.75,min(1.,tint.a*1.2)))*exp(-dot(q,q)*1.9)*(.62+.85*heat);
        for (int i=0;i<3;i++) {
          if (float(i)>=count) break;
          float z=deck.y-ports[i].y, u=z/drive.x;
          // The pool starts under the port, widens and dies out with the flame.
          float along=smoothstep(-.9,.7,z)*(1.-smoothstep(.35,1.2,u));
          float wide=ports[i].z*.8+.34+.085*max(z,0.);
          float x=(deck.x-ports[i].x-bend.x*u*u)/wide;
          float pool=exp(-x*x*1.25)*along*(1.+.12*sin(z*2.6-time*17.+float(i)*2.));
          vec3 tone=mix(mix(mouth,sheath,smoothstep(-.5,.12,u)),burn,.6*drive.z*(1.-u));
          light+=mix(tone,tint.rgb,min(1.,tint.a*1.15))*pool*(.42+.10*drive.w+.42*drive.z);
          float d=length(vec2(x,(z-burst.x)/.95));
          light+=mix(mouth,sheath,.6)*exp(-d*d*1.4)*burst.z*.55;
        }
        // Mostly added light. On snow it has to tint what lies beneath as well.
        float full=max(light.r,max(light.g,light.b));
        glaze(light/max(full,.001),0.,1.-exp(-full*power),.38+.30*heat);
      }`,
    ...paint
  })
  return material
}
