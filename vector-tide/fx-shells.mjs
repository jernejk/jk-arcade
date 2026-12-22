// The two coats a racer can wear: the fire of a Comet and the glass of a Veil.
// Each is one draw for the whole grid. They follow the road frame of a racer, not
// its model, so nose view and photo mode show them for a hidden ship as well.
import * as T from './three.mjs'
import { flareValue } from './tune.mjs'
import { batch, edges, glaze, paint } from './fx-batch.mjs'
import { display } from './fx-sparks.mjs'
import { hash } from './fx-road.mjs'

const color=hex=>({value:display(hex)})
const frameOf=`${edges}
  attribute vec4 place, across, over, along;
  vec3 stand(vec3 p) {return place.xyz+across.xyz*p.x+over.xyz*p.y-along.xyz*p.z;}
  vec3 turnBy(vec3 v) {return across.xyz*v.x+over.xyz*v.y-along.xyz*v.z;}`
function fill(all,f,a,b,c,d) {
  let k=all.next()
  if (k<0) return -1
  const {data}=all,{p,right,up,dir}=f
  data[k++]=p.x;data[k++]=p.y;data[k++]=p.z;data[k++]=a
  data[k++]=right.x;data[k++]=right.y;data[k++]=right.z;data[k++]=b
  data[k++]=up.x;data[k++]=up.y;data[k++]=up.z;data[k++]=c
  data[k++]=dir.x;data[k++]=dir.y;data[k++]=dir.z;data[k++]=d
  return k
}

// --- Comet --------------------------------------------------------------------
// A shock front in the shape of a shuttlecock: closed and round in front of the
// nose, open and torn behind the jets. The ship stays visible in its middle.
export function comets(root,capacity=8) {
  const rows=16,columns=40,position=[],index=[]
  for (let i=0;i<=rows;i++) for (let j=0;j<=columns;j++) {
    position.push(i/rows,j/columns,0)
    if (i&&j) {const k=i*(columns+1)+j;index.push(k-columns-2,k-columns-1,k-1,k-1,k-columns-1,k)}
  }
  const uniforms={time:{value:0},glow:flareValue,ember:color('#ff4d16'),gold:color('#ffbe35'),pale:color('#fff4cc')}
  const material=new T.ShaderMaterial({
    uniforms,
    vertexShader:`${frameOf}
      uniform float time;
      varying vec4 spot;    // place along the sheath, direction around it, metres behind
      varying vec4 state;   // share that burns, share that has let go, opacity, phase
      varying float rim, near;
      void main() {
        float u=position.x,a=position.y*6.28318,c=cos(a),s=sin(a);
        state=vec4(place.w,across.w,over.w,along.w);
        float back=8.8*pow(u,1.25),z=-3.35+back+state.y*5.*u;
        float blunt=exp(-back*.95),cap=sqrt(max(0.,1.-blunt)),open=1.92*cap+.055*back;
        // The hem flutters, the cap in front stands still.
        float r=open*(1.+.05*u*sin(a*3.+z*1.1-time*8.+state.w))*(1.+.30*state.y);
        float high=.10+s*r*.74;
        vec3 p=stand(vec3(c*r,high,z));
        vec3 normal=normalize(turnBy(vec3(c,s/.74,-.9*blunt/max(.12,cap)-.05)));
        vec3 eye=cameraPosition-p;
        rim=1.-abs(dot(normal,normalize(eye)));
        // Its middle flies 1.3 m above the deck. It fades out before it gets there,
        // or the road would cut a hard edge into the fire.
        near=smoothstep(1.6,4.4,length(eye))*smoothstep(.05,.85,1.3+high);
        spot=vec4(u,position.y,0.,z);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`${glaze}
      uniform float time;
      uniform vec3 ember, gold, pale;
      varying vec4 spot, state;
      varying float rim, near;
      float hash(float n) {return fract(sin(n*91.345)*47453.5453);}
      // One row of pointed tongues around the hem: how deep inside a tongue we
      // are (x, below zero is outside) and how close to its tip (y).
      vec2 tongues(float n,float seed,float shortest,float spare) {
        // The last tongue meets the first one. The half keeps mod() off its edge.
        float z=spot.w,cell=spot.y*n,id=floor(mod(floor(cell)+.5,n)),h=hash(id+seed+state.w);
        float far=shortest+spare*h+.07*sin(time*(4.+3.*h)+h*40.);
        float c=fract(cell)-.5+.20*spot.x*sin(z*1.25-time*(8.+3.*h)+h*20.);
        float tip=clamp(spot.x/far,0.,1.);
        return vec2(.53*pow(max(0.,1.-tip),.62)-abs(c),tip);
      }
      void main() {
        float u=spot.x,fire=state.x;
        vec2 lick=tongues(17.,3.,.50,.50),stub=tongues(11.,9.,.34,.30);
        // Bright along the edges and nearly empty inside: a dim orange would be
        // brown, and you want to see the ship.
        float soft=.035+fwidth(lick.x)*.7,soft2=.045+fwidth(stub.x)*.7;
        float outer=smoothstep(0.,soft,lick.x),hem=outer*fall(.03,.20,lick.x);
        float inner=smoothstep(0.,soft2,stub.x),hem2=inner*fall(.03,.24,stub.x);
        float vein=outer*smoothstep(.10,.34,lick.x)*pow(max(0.,lick.y),.7)*(1.-lick.y)*2.2;
        // It catches fire from the nose back, and the edge of the fire runs ahead.
        float lit=fall(fire-.06,fire,u),spark=exp(-square((u-fire+.03)/.040))*step(fire,1.05);
        // At the end it slips off backwards and burns up from the front.
        float gone=state.y*1.2,kept=smoothstep(gone-.12,gone+.02,u);
        // In front of the nose the fire is one smooth shell that glows where you
        // look along it. The tongues only tear off it at the shoulders of the ship.
        float torn=smoothstep(.10,.42,u),shock=pow(max(0.,rim),2.)*exp(-u*3.4);
        float gust=.5+.5*sin(spot.w*2.6-time*11.+6.*sin(spot.y*6.28318+state.w));
        float tongue=(hem*.95+vein*1.15+outer*.22)*(.50+.50*rim)+(hem2*.75+inner*.20)*(.35+.65*rim);
        float cover=(tongue*torn+shock*1.05+(.13+.13*gust)*(1.-torn))*lit+spark*(.30+.70*rim);
        float hot=clamp(max(hem2*torn,shock*1.1)+spark*.8,0.,1.);
        vec3 c=mix(mix(gold,ember,max(smoothstep(.15,.95,lick.y)*(1.-inner*.7),(1.-torn)*(1.-shock)*.75)),pale,hot*.72);
        glaze(c,max(hot,hem*.5)*.8,cover*kept*state.z*near,.34);
      }`,
    ...paint
  })
  const all=batch(root,'Comet',{position:[position,3],index},['place','across','over','along'],capacity,material)
  return {
    mesh:all.mesh,
    // `fire` runs from 0 to 1.1 while it catches, `gone` from 0 to 1 while it lets go.
    sheath(f,fire,gone,alpha,phase) {if (alpha>.004) fill(all,f,fire,gone,alpha,phase)},
    commit(time) {uniforms.time.value=time;all.commit()}
  }
}

// --- Veil ---------------------------------------------------------------------
// Forty-two panels, most of them hexagons like the symbol of the item: one around
// every corner of a divided icosahedron.
function panels() {
  const from=new T.IcosahedronGeometry(1,1).attributes.position,corners=new Map(),faces=[]
  const at=new T.Vector3()
  for (let i=0;i<from.count;i+=3) {
    const centre=new T.Vector3(),keys=[]
    for (let j=0;j<3;j++) {
      at.fromBufferAttribute(from,i+j);centre.add(at)
      const key=[at.x,at.y,at.z].map(v=>Math.round(v*1e3)||0).join()
      if (!corners.has(key)) corners.set(key,{hub:at.clone(),faces:[]})
      keys.push(key)
    }
    faces.push(centre.normalize())
    for (const key of keys) corners.get(key).faces.push(faces.length-1)
  }
  const position=[],hub=[],trait=[],index=[],x=new T.Vector3(),y=new T.Vector3()
  ;[...corners.values()].forEach((panel,n)=>{
    const {hub:h}=panel
    x.set(h.y,h.z,-h.x).cross(h).normalize();y.crossVectors(h,x)
    const ring=panel.faces.map(i=>faces[i]).sort((a,b)=>Math.atan2(a.dot(y),a.dot(x))-Math.atan2(b.dot(y),b.dot(x)))
    const start=position.length/3,order=.82*(h.y+1)*.5+.18*hash(n+40)
    position.push(h.x,h.y,h.z);hub.push(h.x,h.y,h.z);trait.push(0,order,hash(n+90))
    ring.forEach((v,i)=>{
      position.push(v.x,v.y,v.z);hub.push(h.x,h.y,h.z);trait.push(1,order,hash(n+90))
      index.push(start,start+1+i,start+1+(i+1)%ring.length)
    })
  })
  return {position:[position,3],hub:[hub,3],trait:[trait,3],index}
}

export function veils(root,capacity=8) {
  const uniforms={time:{value:0},glow:flareValue,tint:color('#5ff3ea'),pale:color('#eafffc')}
  const material=new T.ShaderMaterial({
    uniforms,
    vertexShader:`${frameOf}
      attribute vec3 hub, trait;   // middle of the panel; rim, turn in the order, a number of its own
      attribute vec4 blow;         // direction of the last hit in the frame of the ship, and its age
      attribute vec4 look;         // share of panels that show, seen from inside, spare
      uniform float time;
      varying vec4 pane;           // rim, light of a hit, sheen, opacity
      varying float rim;
      varying vec3 hue;
      void main() {
        float open=place.w,order=trait.y;
        float k=clamp((open*1.55-order)/.55,0.,1.);
        // Panels swing up out of the row below, a little too far, and settle.
        float swing=(1.-k)*(1.-k)*2.3-.32*sin(k*3.1416)*(1.-k);
        vec3 hinge=normalize(cross(vec3(0.,1.,0.),hub)+vec3(1e-4,0.,0.)),c=(position-hub)*.93;
        c=c*cos(swing)+cross(hinge,c)*sin(swing)+hinge*dot(hinge,c)*(1.-cos(swing));
        // A hit runs around the glass and lifts one panel after the other.
        float angle=acos(clamp(dot(hub,blow.xyz),-1.,1.)),age=blow.w;
        float wave=age>=0.&&age<1.?exp(-square((angle-.15-age*3.6)/.42))*(1.-age):0.;
        float first=age>=0.&&age<1.?exp(-angle*angle*3.)*pow(max(0.,1.-age),3.):0.;
        vec3 at=hub*(1.+.10*wave-.06*first-.16*(1.-k))+c*smoothstep(0.,.30,k);
        vec3 size=vec3(2.30,1.78,3.05);
        vec3 p=stand(at*size),n=normalize(turnBy(hub/size)),eye=cameraPosition-p;
        rim=1.-abs(dot(n,normalize(eye)));
        // Whole panels catch the light, one row after another.
        float glint=exp(-square((dot(hub,vec3(.45,.78,.43))-mix(-1.9,1.9,fract(time*.26+along.w)))/.20));
        pane=vec4(trait.x,min(1.4,wave*1.2+first*1.5),glint,over.w*smoothstep(0.,.25,k)*step(trait.z,look.x));
        vec4 clip=projectionMatrix*viewMatrix*vec4(p,1.);
        // From the cockpit you sit in the middle of it, and the view ahead stays free.
        pane.w*=mix(smoothstep(.35,1.3,length(eye)),smoothstep(.42,1.05,length(clip.xy/max(.1,clip.w)))*.95,look.y);
        hue=vec3(across.w,0.,0.);
        gl_Position=clip;
      }`,
    fragmentShader:`${glaze}
      uniform vec3 tint, pale;
      varying vec4 pane;
      varying float rim;
      varying vec3 hue;
      void main() {
        float edge=1.-pane.x,wide=max(.055,fwidth(pane.x)*1.4);
        // Clear glass in the middle, light that gathers along the outline.
        float line=fall(wide*.35,wide,edge),glass=.035+.34*pow(max(0.,rim),2.6)*(.55+.45*pane.x);
        float light=.30*pane.z+.60*pane.y;
        vec3 c=mix(tint,pale,clamp(line*.40+light*.9,0.,1.));
        c=mix(c,vec3(1.,.55,.80),hue.x*(1.-line*.5));
        glaze(c,(line*.5+pane.y)*.7,(line*(.62+.36*rim+.4*pane.y)+glass+light*(.35+.65*pane.x))*pane.w,.42);
      }`,
    ...paint
  })
  const all=batch(root,'Veil',panels(),['place','across','over','along','blow','look'],capacity,material),{data}=all
  return {
    mesh:all.mesh,
    // `open` runs from 0 to 1 while it unfolds. `blow` is { x, y, z, age } of a hit.
    bubble(f,open,alpha,phase,blow,{share=1,inside=0,pink=0}={}) {
      if (alpha<.004||open<=0) return
      let k=fill(all,f,open,pink,alpha,phase)
      if (k<0) return
      data[k++]=blow.x;data[k++]=blow.y;data[k++]=blow.z;data[k++]=blow.age
      data[k++]=share;data[k++]=inside;data[k++]=0;data[k++]=0
    },
    commit(time) {uniforms.time.value=time;all.commit()}
  }
}
