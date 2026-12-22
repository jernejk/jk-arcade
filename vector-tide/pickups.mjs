// What lies on the road to be caught: the item box in its gyroscope, the energy
// crystal with its satellites, and the boost pad. All boxes are one draw, all
// crystals another, and so are the pads and the lights on the deck.
import * as T from './three.mjs'
import { flareValue } from './tune.mjs'
import { wrap } from './tracks.mjs'
import { batch, edges, glaze, paint } from './fx-batch.mjs'
import { display } from './fx-sparks.mjs'
import { follow, frame, smooth } from './fx-road.mjs'

const tau=Math.PI*2,V=T.Vector3
const seen=420

// --- Shapes -------------------------------------------------------------------
// Flat faces with a colour, a share of light of their own and a part that turns
// by itself. A `glyph` of 1 carries the question mark, 2 is a facet with four
// corners and 3 one with three.
function sculpture() {
  const position=[],normal=[],tone=[],part=[],face=[],index=[]
  const a=new V(),b=new V()
  const colors=new Map(),color=hex=>colors.get(hex)??(colors.set(hex,display(hex)),colors.get(hex))
  function add(points,hex,lit,id,glyph=0) {
    const start=position.length/3,c=color(hex)
    a.subVectors(points[1],points[0]);b.subVectors(points[2],points[0]).cross(a).negate().normalize()
    points.forEach((p,i)=>{
      position.push(p.x,p.y,p.z);normal.push(b.x,b.y,b.z);tone.push(c.r,c.g,c.b,lit)
      part.push(id);face.push(i===1||i===2?1:-1,i>1?1:-1,glyph)
      if (i>1) index.push(start,start+i-1,start+i)
    })
  }
  return {add,shape:()=>({position:[position,3],normal:[normal,3],tone:[tone,4],part:[part,1],face:[face,3],index})}
}

function box() {
  const s=sculpture(),h=.82,c=.13,axes=[new V(1,0,0),new V(0,1,0),new V(0,0,1)]
  const at=(i,u,v,x,y,z)=>new V().addScaledVector(axes[i],x).addScaledVector(axes[u],y).addScaledVector(axes[v],z)
  for (let i=0;i<3;i++) for (const d of [-1,1]) {
    const u=(i+1)%3,v=(i+2)%3,k=h-c
    // Six sides with the mark, and a golden bevel along all twelve edges. The
    // four upright sides keep the question mark upright.
    const [r,w]=i===0?[2,1]:i===2?[0,1]:[0,2]
    const turn=i===2?d:-d
    const corner=(x,y)=>new V().addScaledVector(axes[i],d*h).addScaledVector(axes[r],x*k*turn).addScaledVector(axes[w],y*k)
    s.add([corner(-1,-1),corner(1,-1),corner(1,1),corner(-1,1)],'#3a2780',.30,0,1)
    for (const e of [-1,1]) {
      s.add(d*e>0
        ?[at(i,u,v,d*h,e*k,-k),at(i,u,v,d*k,e*h,-k),at(i,u,v,d*k,e*h,k),at(i,u,v,d*h,e*k,k)]
        :[at(i,u,v,d*h,e*k,k),at(i,u,v,d*k,e*h,k),at(i,u,v,d*k,e*h,-k),at(i,u,v,d*h,e*k,-k)],'#ffcf4d',.62,0)
      for (const g of [-1,1]) if (i===0) {
        const p=[at(0,1,2,d*h,e*k,g*k),at(0,1,2,d*k,e*h,g*k),at(0,1,2,d*k,e*k,g*h)]
        s.add(d*e*g>0?p:p.reverse(),'#ffe9a0',.7,0)
      }
    }
  }
  // Two gimbal rings with bearings, each turning about its own axis.
  const ring=(radius,wide,deep,n,id,hex,edge)=>{
    const point=(j,r,z)=>new V(Math.cos(j/n*tau)*r,Math.sin(j/n*tau)*r,z)
    for (let j=0;j<n;j++) {
      const o=radius+wide,q=radius-wide
      s.add([point(j,o,-deep),point(j+1,o,-deep),point(j+1,o,deep),point(j,o,deep)],edge,.8,id)
      s.add([point(j,q,deep),point(j+1,q,deep),point(j+1,q,-deep),point(j,q,-deep)],edge,.8,id)
      s.add([point(j,q,deep),point(j,o,deep),point(j+1,o,deep),point(j+1,q,deep)],hex,.45,id)
      s.add([point(j+1,q,-deep),point(j+1,o,-deep),point(j,o,-deep),point(j,q,-deep)],hex,.45,id)
    }
    for (const d of [-1,1]) {
      const x=d*radius,e=wide*2.3,z=deep*2.1,p=(u,v)=>new V(x+u*e,v*e,0)
      for (const g of [-1,1]) {
        const tip=new V(x,0,g*z*1.6),around=[p(1,0),p(0,1),p(-1,0),p(0,-1)]
        for (let j=0;j<4;j++) {const t=[tip,around[j],around[(j+1)%4]];s.add(g>0?t:t.reverse(),'#fff3c0',.85,id)}
      }
    }
  }
  ring(1.36,.055,.075,28,1,'#ffb92e','#fff0b0')
  ring(1.62,.048,.065,32,2,'#a67bff','#e3d3ff')
  return s.shape()
}

function crystal() {
  const s=sculpture(),n=6
  const gem=(cx,r,top,low,waist,id,hexes,lit,cut)=>{
    const at=(j,k=1,y=0)=>new V(cx+Math.cos((j+k*.0)/n*tau)*r*k,y,Math.sin(j/n*tau)*r*k)
    for (let j=0;j<n;j++) {
      const a=at(j,1,waist),b=at(j+1,1,waist),c=at(j,.52,top*.62),d=at(j+1,.52,top*.62)
      s.add([b,a,c,d],hexes[j%2],lit,id,cut?2:0)
      s.add([d,c,new V(cx,top,0)],hexes[(j+1)%2],lit+.1,id,cut?3:0)
      s.add([a,b,new V(cx,-low,0)],hexes[2+j%2],lit*.8,id,cut?3:0)
    }
  }
  gem(0,.80,1.30,1.35,.12,0,['#7dfff0','#38dfd6','#1fb9c4','#4ff0e2'],.42,true)
  // Three splinters circle it, each with its own part number.
  for (let i=0;i<3;i++) gem(1.34,.15,.34,.34,0,3+i,['#ffffff','#aafff4','#6df5ea','#c9fffa'],.8,false)
  return s.shape()
}

// --- Paint --------------------------------------------------------------------
// Every piece turns on its own hinge, for the eye and for the sun alike.
const hinges=`
  attribute float part;     // which piece turns with which hinge
  attribute vec4 place, across, over, along; // + size, turn, flash, phase
  vec3 spin(vec3 v,vec3 k,float a) {return v*cos(a)+cross(k,v)*sin(a)+k*dot(k,v)*(1.-cos(a));}
  // A corner of the shape in the world, and the way its face looks.
  void stand(inout vec3 p,inout vec3 m) {
    vec3 k=vec3(0.,1.,0.);
    float turn=across.w,phase=along.w;
    if (part<.5) {
      p=spin(p,vec3(0.,0.,1.),.16);m=spin(m,vec3(0.,0.,1.),.16);
    } else if (part<1.5) {
      p=spin(p,vec3(1.,0.,0.),phase*1.25);m=spin(m,vec3(1.,0.,0.),phase*1.25);
    } else if (part<2.5) {
      p=spin(p,k,-phase*.9+.8);m=spin(m,k,-phase*.9+.8);
      p=spin(p,vec3(1.,0.,0.),1.2+.25*sin(phase*.7));m=spin(m,vec3(1.,0.,0.),1.2+.25*sin(phase*.7));
    } else {
      float a=phase*1.9+part*2.0944;
      p.y+=.42*sin(a*1.0+part);
      p=spin(p,k,a);m=spin(m,k,a);
    }
    if (part<1.5||part>2.5) {p=spin(p,k,turn);m=spin(m,k,turn);}
    p*=place.w;
    p=place.xyz+across.xyz*p.x+over.xyz*p.y-along.xyz*p.z;
    m=across.xyz*m.x+over.xyz*m.y-along.xyz*m.z;
  }`
// What the sun sees of it, for the shadow on the deck.
const shadow=new T.ShaderMaterial({
  colorWrite:false,
  vertexShader:`${hinges}
    void main() {
      vec3 p=position,m=normal;
      stand(p,m);
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,
  fragmentShader:'void main() {gl_FragColor=vec4(1.);}'
})
// Every race uses this one, so none of them may throw it away.
shadow.dispose=()=>{}
function enamel() {
  return new T.ShaderMaterial({
    fog:true,
    uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),glow:flareValue},
    vertexShader:`${hinges}
      attribute vec3 face;
      attribute vec4 tone;      // colour in display values, and its own light
      varying vec4 color;
      varying vec3 mark, n, eye, mid;
      varying float flash;
      #include <fog_pars_vertex>
      void main() {
        vec3 at=position,m=normal;
        stand(at,m);
        n=normalize(m);
        color=tone;mark=face;flash=over.w;
        eye=cameraPosition-at;
        mid=(place.xyz-at)/max(.01,place.w);
        vec4 mvPosition=viewMatrix*vec4(at,1.);
        gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader:`${edges}
      uniform float glow;
      varying vec4 color;
      varying vec3 mark, n, eye, mid; // mid leads to the middle of the thing
      varying float flash;
      #include <fog_pars_fragment>
      // A question mark out of an arc, a stem and a dot, leaning forward a little.
      float question(vec2 p) {
        p.x-=.16*p.y;
        vec2 q=p-vec2(0.,.27);
        float arc=abs(length(q)-.27);
        if (q.x<0.&&q.y<0.) arc=min(length(q+vec2(.27,0.)),length(q+vec2(0.,.27)));
        float stem=length(vec2(p.x,max(0.,abs(p.y+.09)-.09)));
        return min(min(arc,stem)-.105,length(p+vec2(0.,.47))-.135);
      }
      void main() {
        vec3 v=normalize(eye),m=normalize(n);
        float sun=max(0.,dot(m,normalize(vec3(.35,.85,.40)))),rim=pow(max(0.,1.-abs(dot(m,v))),3.);
        vec3 c=color.rgb;
        float own=color.a,burns=0.;
        float spark=pow(max(0.,dot(reflect(-v,m),normalize(vec3(.25,.75,.60)))),18.);
        // How far it is to the edge of a facet and to the rim of a side. A slope needs
        // its neighbours, and inside a branch they may have gone another way.
        vec2 q=mark.xy;
        float b=mark.z<2.5?min(1.-abs(q.x),1.-abs(q.y)):min(min(1.+q.y,1.-q.x),q.x-q.y);
        float side=max(abs(q.x),abs(q.y)),seam=min(fwidth(b)*1.3,.16),soft=fwidth(side)*1.2+.004;
        if (mark.z>1.5) {
          // A cut stone with a light in its heart. Each facet bends the view a little
          // differently, so that the light breaks up and sparkles as the stone turns.
          vec3 bent=refract(-v,m,.70),miss=mid-bent*dot(mid,bent);
          float heart=exp(-dot(miss,miss)*6.),line=fall(.0,.06+seam,b);
          c*=.42+.55*sun+.55*heart;
          c=mix(c,vec3(.84,1.,.97),clamp(heart*heart*.95+line*.60+rim*.55+spark*.5,0.,1.));
          burns=max(heart*heart,line*.5);
        } else {
          if (mark.z>.5) {
            float d=question(q*1.12);
            c=mix(c*1.55,c*.72,side);
            float frame=smoothstep(.80-soft,.80,side)+.55*(smoothstep(.70-soft,.70,side)-smoothstep(.735,.735+soft,side));
            float glyph=fall(-soft,soft,d),halo=exp(-max(0.,d)*9.)*.35;
            c=mix(c,vec3(1.,.81,.30),clamp(frame+halo,0.,1.));
            c=mix(c,vec3(1.,.98,.80),glyph);
            own=mix(own,.95,max(glyph,frame*.8));
          }
          c*=mix(.50+.70*sun,1.,own);
          c+=(vec3(.55)*spark+c*rim*.55)*(1.-.4*own);
          burns=smoothstep(.55,1.,own)*.35;
        }
        c=mix(c,vec3(1.),flash);
        gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(2.2))*mix(1.,glow,max(flash,burns)),1.);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`
  })
}
const fields=['place','across','over','along']
function write(all,f,size,turn,flash,phase) {
  let k=all.next()
  if (k<0) return
  const {data}=all,{p,right,up,dir}=f
  data[k++]=p.x;data[k++]=p.y;data[k++]=p.z;data[k++]=size
  data[k++]=right.x;data[k++]=right.y;data[k++]=right.z;data[k++]=turn
  data[k++]=up.x;data[k++]=up.y;data[k++]=up.z;data[k++]=flash
  data[k++]=dir.x;data[k++]=dir.y;data[k++]=dir.z;data[k++]=phase
}

// The two things that float, as many as needed, in two draws. The ones that were
// put before `ground` throw a shadow.
export function treasures(root,name,capacity) {
  const material=enamel()
  const kinds=[box,crystal].map((shape,i)=>{
    const all=batch(root,name+(i?' crystals':' boxes'),shape(),fields,capacity,material,0)
    all.low=0
    return all
  })
  for (const all of kinds) {
    const {mesh}=all,{geometry}=mesh
    let drawn=1
    mesh.customDepthMaterial=shadow
    mesh.onBeforeShadow=()=>{drawn=geometry.instanceCount;geometry.instanceCount=all.low}
    mesh.onAfterShadow=()=>{geometry.instanceCount=drawn}
  }
  return {
    meshes:kinds.map(all=>all.mesh),
    put(f,prize,size,turn,flash,phase) {write(kinds[prize?0:1],f,size,turn,flash,phase)},
    ground() {for (const all of kinds) {all.low=all.count;all.mesh.castShadow=all.low>0}},
    commit() {for (const all of kinds) all.commit()}
  }
}

// Light on the deck under everything that floats: a square under a box and a
// diamond under a crystal, so they differ from afar without their colour.
function lamps(root,capacity) {
  const uniforms={time:{value:0},glow:flareValue,gold:{value:display('#ffd25c')},teal:{value:display('#39f5e4')}}
  const material=new T.ShaderMaterial({
    uniforms,
    vertexShader:`
      attribute vec4 place, across, over, along; // + size, kind, opacity, phase
      varying vec2 at;
      varying vec3 trait;
      void main() {
        at=position.xy;trait=vec3(across.w,over.w,along.w);
        vec4 view=viewMatrix*vec4(place.xyz+(across.xyz*position.x+along.xyz*position.y)*place.w,1.);
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`${glaze}
      uniform float time;
      uniform vec3 gold, teal;
      varying vec2 at;
      varying vec3 trait;
      void main() {
        bool prize=trait.x>.5;
        float r=length(at),a=prize?time*.5+trait.z:0.,c=cos(a),s=sin(a);
        vec2 q=mat2(c,s,-s,c)*at;
        float shape=prize?max(abs(q.x),abs(q.y)):(abs(at.x)+abs(at.y)*.72)*.92;
        // A ring in the shape of the thing, and one that opens from it now and then.
        float wide=.028+fwidth(shape),wave=fract(time*.55+trait.z*.35);
        float line=fall(.0,wide,abs(shape-.52))+.6*fall(.0,wide*1.3,abs(shape-.52-.40*wave))*(1.-wave)*step(.001,time);
        float pool=pow(max(0.,1.-r),2.)*.55;
        glaze(mix(prize?gold:teal,vec3(1.),line*.35),line*.4,(line*.75+pool)*trait.y*fall(.9,1.,r),.5);
      }`,
    ...paint
  })
  const all=batch(root,'Pickup lights',{position:[[-1,-1,0, 1,-1,0, -1,1,0, 1,1,0],3],index:[0,1,2,2,1,3]},fields,capacity,material,1)
  return {
    light(f,size,prize,alpha,phase) {write(all,f,size,prize?1:0,alpha,phase)},
    commit(time) {uniforms.time.value=time;all.commit()}
  }
}

// Every pad of the circuit in one mesh that lies on the real road: a lit runway
// with arrows that run forward, and a low curtain of light along both sides.
function pads(root,race,list) {
  const place=follow(race.course),f=frame(),position=[],run=[],index=[]
  const rows=12,long=5.75,wide=2.55
  const strip=(id,g,ends)=>{
    for (let i=0;i<=rows;i++) {
      const v=i/rows
      for (const [x,h,u,w] of ends) {
        place(f,g.s-long+2*long*v,g.x+x*wide,h)
        position.push(f.p.x,f.p.y,f.p.z);run.push(u,v,id,w)
      }
      const k=position.length/3
      if (i) index.push(k-4,k-3,k-2,k-2,k-3,k-1)
    }
  }
  list.forEach((g,id)=>{
    strip(id,g,[[-1,.22,-1,0],[1,.22,1,0]])
    for (const s of [-1,1]) strip(id,g,[[s,.22,s,1],[s*1.05,.95,s,2]])
  })
  const uniforms={time:{value:0},glow:flareValue,eye:{value:new V()},hit:{value:new T.Vector2(-1,9)},
    base:{value:display('#1fe0cf')},pale:{value:display('#f2fffd')}}
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geo.setAttribute('run',new T.Float32BufferAttribute(run,4))
  geo.setIndex(index)
  const material=new T.ShaderMaterial({
    uniforms,
    vertexShader:`
      attribute vec4 run;   // across, along, number of the pad, 0 on the deck and 1–2 up the curtain
      uniform float time;
      uniform vec2 hit;
      varying vec4 lane;
      varying float far, burst;
      void main() {
        lane=run;
        burst=abs(run.z-hit.x)<.5?hit.y:9.;
        vec4 view=viewMatrix*vec4(position,1.);
        far=length(view.xyz);
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`${glaze}
      uniform float time;
      uniform vec3 base, pale;
      varying vec4 lane;
      varying float far, burst;
      void main() {
        float x=lane.x,y=lane.y,hot=pow(max(0.,1.-burst/.6),1.6),k,white;
        float fade=fall(330.,420.,far),blur=smoothstep(60.,150.,far);
        // The arrows and both edges, with their slopes: see the note in enamel().
        float v=y*4.+abs(x)*.92-time*.95-min(burst,.6)*2.,ax=1.-abs(x),ay=min(y,1.-y)*4.5;
        float soft=fwidth(v)*2.+.03,finex=fwidth(x),finey=fwidth(ay);
        if (lane.w<.5) {
          // Four arrows run ahead, brighter towards the front.
          float c=abs(fract(v)-.5)*2.,arrow=fall(.46-soft,.46+soft,c)*fall(.84,.90,abs(x));
          arrow=mix(arrow,.42,blur);
          float edge=fall(.03,.055+finex,ax)+fall(.05,.09+finey,ay);
          // The corners are brackets, not a box.
          edge*=.45+.55*step(.62,max(abs(x)*step(ay,.09),abs(y*2.-1.)*step(ax,.055)));
          float wave=.72+.28*cos((y-time*.95*.25)*6.28318*2.);
          white=clamp(arrow*(.55+.45*y)*wave+edge*.8,0.,1.);
          k=.40+.10*y+white*.60;
        } else {
          float h=lane.w-1.;
          float dash=.45+.55*smoothstep(.2,.5,fract(y*5.-time*1.2));
          k=(1.-h)*(1.-h)*.55*dash*smoothstep(0.,.12,y)*fall(.88,1.,y)*(1.-blur*.7);
          white=.25*(1.-h);
        }
        // A hit lights the arrows and the frame, not the whole sheet.
        k=clamp(k*(1.+hot*(.25+.9*white))+hot*.10,0.,1.)*fade;
        vec3 c=mix(base,pale,clamp(white*(1.+hot)+hot*.10,0.,1.));
        glaze(c,white*(.45+.55*hot)*.7,k,lane.w<.5?.72:.25);
      }`,
    ...paint
  })
  const mesh=new T.Mesh(geo,material)
  mesh.name='Boost pads'
  mesh.frustumCulled=false
  mesh.renderOrder=1
  root.add(mesh)
  return (time,id,age)=>{uniforms.time.value=time;uniforms.hit.value.set(id,age)}
}

// How far a thing has left its place for a ship that carries a Flux: 0 to 1.
// `ahead` is its distance along the road.
export function lure(g,ahead,me) {
  if (me.magnet<=0||g.type==='pad'||ahead>30) return 0
  return smooth(28,1.2,ahead)**1.5*smooth(g.radius+5.1,g.radius+3.6,Math.abs(g.x-me.x))*Math.min(1,me.magnet*3)
}

export function dressing(root,race) {
  const marked=new T.Group(),floating=new T.Group(),{course,me}=race,L=course.length
  marked.name='Pickups'
  root.add(marked);marked.add(floating)
  const all=race.format==='tour'?[]:race.layout.map((g,i)=>({g,i}))
  const runways=all.filter(({g})=>g.type==='pad'),list=all.filter(({g})=>g.type!=='pad')
  const place=follow(course),f=frame(),deck=frame()
  const runway=runways.length?pads(marked,race,runways.map(({g})=>g)):null
  const catches=list.length?treasures(floating,'Floating',40):null
  const light=list.length?lamps(marked,40):null
  // Photo mode clears away whatever floats close to its lens. It knows these
  // things by the kind of their geometry and hides the group they are in.
  for (const mesh of catches?.meshes??[]) mesh.geometry.type='OctahedronGeometry'
  let last,pad=-1
  return (t,s)=>{
    if (race.done) {marked.visible=false;return}
    floating.visible=true
    if (last!==me.lastPickup) {last=me.lastPickup;pad=last.key==='pad'?runways.findIndex(({g})=>g===last.g):-1}
    runway?.(t,pad,pad>=0&&t>0?race.time-last.time:9)
    // The near ones come first: those throw a shadow.
    for (let k=0;k<2*list.length;k++) {
      if (k===list.length) catches.ground()
      const {g,i}=list[k%list.length],ahead=wrap(g.s-s+35,L)-35
      if (ahead>=seen||ahead<62!==k<list.length||me.collected.get(i)===Math.round((s-g.s)/L)) continue
      const prize=g.type==='box',phase=t+i*1.3
      // With a power-up in hand you can't take the next box: it ducks into the
      // deck before you touch it.
      const shut=prize&&me.item,reach=g.radius+(me.magnet>0?5:0)
      const duck=shut?smooth(11,2.5,ahead)*smooth(reach+1.3,reach+.2,Math.abs(g.x-me.x)):0
      const pull=t>0&&!shut?lure(g,ahead,me):0
      // A row of crystals nods in turn, like a wave that runs down the road.
      const nod=t>0?Math.sin(t*2.1-i*.95):0
      if (duck>=1) continue
      place(f,g.s,g.x+(me.x-g.x)*pull,1.92+.18*nod-.55*pull-1.7*duck)
      const grow=smooth(seen,seen-70,ahead)*(1-.52*pull)*(1-duck*duck)
      catches.put(f,prize,grow,(prize?.75:1.35)*t+i*2.1+pull*5,.25*pull,prize?phase:phase+pull*4)
      if (ahead>-14&&ahead<230) {
        place(deck,g.s,g.x,.13)
        light.light(deck,prize?2.5:2.0,prize,smooth(230,150,ahead)*(1-pull)*.9,i*.7)
      }
    }
    catches?.commit();light?.commit(t)
  }
}
