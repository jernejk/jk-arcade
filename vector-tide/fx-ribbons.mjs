// Ribbons of light that stay where a ship has been: the trails of all racers,
// the vapour off the wing tips and the charge a drift leaves on the deck.
//
// Every lane is a ring of samples on the GPU. A frame only moves the newest one,
// and one instanced draw joins each sample to the next. The width, the pattern
// and the fade all happen in the shader, so a ribbon also faces the camera of
// photo mode, and a paused race shows exactly the same picture.
import * as T from './three.mjs'
import { flareValue } from './tune.mjs'
import { glaze, paint } from './fx-batch.mjs'
import { plumes } from './plasma.mjs'

const samples=48, floats=16, spacing=.86, jump=15
// Room for the lanes and the colours of a full field. A shader with shorter lists is
// another program: a time trial or a duel would have to build one on the grid.
const full={ lanes:32, hues:24 }

// The pattern of a lane. The first eight belong to the ships.
export const looks={ vapour:8, skid:9 }
// Half width in metres, and how fast the pattern runs back along the ribbon. As in
// the flames, no point behind the ship may flash more than three times a second.
export const trails=[
  { width:.30, flow:3.6 }, // Slipstream: ruled hairlines
  { width:.62, flow:2.8 }, // Overbite: a torn strip with teeth
  { width:.60, flow:1.8 }, // Sunspot: soft light with embers in it
  { width:.40, flow:2.8 }, // Night Kite: a string with bows
  { width:.40, flow:2 },   // Sugar Rush: a row of beads
  { width:.50, flow:2.4 }, // Undertow: two strands that cross
  { width:.56, flow:1.2 }, // Twin Halo: a chain of hoops
  { width:.86, flow:6 }    // Crosswind: a wide comb
]

export function ribbons(root,racers,extra=[]) {
  // `extra` lists more lanes as { racer, look, width }.
  const lanes=[]
  racers.forEach(({pilot,jets},racer)=>{
    for (let j=0;j<jets;j++) lanes.push({racer,look:pilot,width:trails[pilot].width,flow:trails[pilot].flow})
  })
  for (const lane of extra) lanes.push({flow:6,...lane})
  const row=samples+1
  const data=new Float32Array(lanes.length*row*floats)
  const buffer=new T.InstancedInterleavedBuffer(data,floats,1).setUsage(T.DynamicDrawUsage)
  const geo=new T.InstancedBufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute([-1,0,0, 1,0,0, -1,1,0, 1,1,0],3))
  geo.setIndex([0,1,2,2,1,3])
  for (const [name,start] of [['a',0],['b',floats]]) for (let k=0;k<4;k++)
    geo.setAttribute(name+k,new T.InterleavedBufferAttribute(buffer,4,start+4*k))
  geo.instanceCount=lanes.length*row-1
  const display=hex=>new T.Color(hex).convertLinearToSRGB()
  const live=lanes.map(()=>new T.Vector4()), style=lanes.map(l=>new T.Vector4(l.racer,l.look,l.width,l.flow))
  const hues=racers.flatMap(({pilot})=>['mouth','sheath','burn'].map(key=>display(plumes[pilot][key])))
  while (live.length<full.lanes) {live.push(new T.Vector4());style.push(new T.Vector4())}
  while (hues.length<full.hues) hues.push(new T.Color())
  const uniforms={
    now:{value:0},still:{value:0},glow:flareValue,live:{value:live},style:{value:style},hues:{value:hues},
    home:{value:-1},line:{value:1e9},prize:{value:0}
  }
  const material=new T.ShaderMaterial({
    uniforms,defines:{LANES:live.length,HUES:hues.length},
    vertexShader:`
      // Position and distance driven; side and strength; direction and heat;
      // time of birth and number of the lane. One set for each end.
      attribute vec4 a0, a1, a2, a3, b0, b1, b2, b3;
      uniform vec4 live[LANES];   // distance now, length of the flame, opacity, spare
      uniform vec4 style[LANES];  // racer, look, half width, flow
      uniform vec3 hues[HUES];
      uniform float now, still, home, line; // the winner's number, and when it crossed the line
      varying vec4 place;         // across, metres behind, share of silk, half width
      varying vec4 state;         // opacity, heat, look, pattern metres
      varying vec2 cloth;         // how the silk faces the sun and the eye
      varying vec3 mouth, sheath, burn;
      void main() {
        bool newer=position.y>.5;
        vec4 p=newer?b0:a0,q=newer?b1:a1,d=newer?b2:a2;
        vec2 born=newer?b3.xy:a3.xy;
        int lane=int(born.y+.5);
        vec4 l=live[lane],s=style[lane];
        int racer=int(s.x+.5);
        float behind=l.x-p.w,age=max(0.,now-born.x),heat=d.w,look=s.y;
        bool ship=look<7.5;
        float life=ship?.40+.34*heat:look<8.5?.42:.95;
        // Nothing joins two lanes, both sides of a jump, or a place that is still empty.
        // A piece goes when its younger end has faded out. Both ends decide this
        // together, or the one that is gone would pull its corners across the view.
        bool cut=abs(a3.y-b3.y)>.5||abs(a0.w-b0.w)>12.||b1.w<0.||a1.w<0.;
        bool silk=ship&&abs(home-s.x)<.5&&b3.x>line-.04;
        cut=cut||!silk&&now-b3.x>(ship?.40+.34*max(a2.w,b2.w):life);
        if (cut) {
          // An empty place has no direction to work with.
          place=state=vec4(0.);cloth=vec2(0.);mouth=sheath=burn=vec3(0.);
          gl_Position=vec4(0.,0.,2.,1.);
          return;
        }
        mouth=hues[racer*3];sheath=hues[racer*3+1];burn=hues[racer*3+2];
        // What the ship lays after the finish line is silk, not light.
        float win=ship&&abs(home-s.x)<.5?smoothstep(-.04,.12,born.x-line):0.;
        float fade=mix(1.-smoothstep(life*.15,life,age),1.,win);
        // Each trail grows out of the end of its own flame.
        float start=ship?smoothstep(l.y*.42,l.y*.95+.7,behind):smoothstep(.0,1.6,behind);
        // Heat widens it, but the bows of three kite strings must not overlap.
        float girth=s.z*(ship?(.50+.50*smoothstep(0.,5.,behind))*(1.+(abs(look-3.)<.5?.35:.95)*heat+.35*age):1.+(look<8.5?1.4*age:.35*heat));
        girth=mix(girth,.26+.62*smoothstep(1.,9.,behind),win);
        vec3 up=normalize(cross(q.xyz,d.xyz));
        vec3 at=p.xyz;
        float ride=still>.5?0.:now;
        // Tails that move: a kite string swings, beads bounce, silk rolls.
        if (look==3.) at+=q.xyz*sin(behind*.62-ride*3.6)*.30*smoothstep(1.,9.,behind);
        if (look==4.) at+=up*abs(sin(behind*.70-ride*3.2))*.28*smoothstep(1.,8.,behind);
        float strand=born.y*2.3,twist=behind*.36-ride*1.9+strand;
        if (win>0.) at+=(up*(.55+.62*sin(behind*.33-ride*3.0+strand))+q.xyz*.80*sin(behind*.20-ride*1.9+strand))*win*smoothstep(1.,13.,behind);
        vec3 eye=cameraPosition-at;
        // A flattened tube: wide from above, thin but never gone from the side.
        vec3 axis=normalize(cross(d.xyz,eye)+1e-5);
        float lean=dot(axis,q.xyz),wide=girth*sqrt(lean*lean+.05);
        // Silk has a real width that turns as it flies, so you see both sides.
        vec3 weft=q.xyz*cos(twist)+up*sin(twist),face=normalize(cross(weft,d.xyz));
        cloth=vec2(dot(face,vec3(.349,.848,.399)),dot(face,normalize(eye)));
        vec3 spread=mix(axis*wide,weft*girth+axis*.05*sign(dot(axis,weft)),win);
        vec4 view=viewMatrix*vec4(at+spread*position.x,1.);
        // Never lay a bright sheet right in front of the lens, least of all a hot one:
        // on an upright phone it would fill the lower third of the picture.
        float near=smoothstep(1.8,4.6+(ship?2.4*heat:0.),-(viewMatrix*vec4(at,1.)).z);
        state=vec4(l.z*mix(q.w,1.,win)*fade*start*near,heat,look,behind-ride*s.w);
        place=vec4(position.x,behind,win,girth);
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`${glaze}
      uniform float prize;
      varying vec4 place, state;
      varying vec2 cloth;
      varying vec3 mouth, sheath, burn;
      float hash(float n) {return fract(sin(n*91.345)*47453.5453);}
      float soft(float d,float w) {return exp(-d*d/(w*w));}
      void main() {
        float x=place.x,ax=abs(x),q=state.w,girth=place.w,heat=state.y,win=place.z;
        int look=int(state.z+.5);
        float line=0.,body=0.;            // bright lines, and the light between them
        // Far away a pattern turns into its own average instead of shimmering.
        float blur=clamp(fwidth(x)*2.2,0.,1.);
        if (look==0) {
          float tick=fall(.02,.10,abs(fract(q/1.6)-.5)*1.6)*step(ax,.62);
          line=soft(x,.13)+.55*soft(ax-.62,.07)+.35*tick;body=.16;
        } else if (look==1) {
          float teeth=.92-.62*abs(fract(q*.5+(x>0.?.0:.5))*2.-1.);
          float cloth=fall(teeth-.14,teeth,ax);
          line=soft(x,.20)*.9+.7*cloth*smoothstep(teeth-.30,teeth-.02,ax);body=.42*cloth;
        } else if (look==2) {
          vec2 cell=vec2(x*2.6,q*1.5),id=floor(cell);
          vec2 f=fract(cell)-.5-.3*(vec2(hash(id.x+id.y*7.),hash(id.x*3.+id.y))-.5);
          float ember=step(.62,hash(id.x*13.+id.y*5.))*fall(.05,.30,length(f));
          line=soft(x,.22)*.55+ember*.85*(1.-ax);body=.52*(1.-ax*ax);
        } else if (look==3) {
          // Cloth with a bright hem. Filled to the brim with light it would be a slab.
          float z=(fract(q/2.6)-.5)*2.6,rim=abs(z)-.80*ax*girth;
          float bow=fall(.0,.07,rim)*fall(.80,.95,ax)*step(.05,ax);
          float hem=bow*max(smoothstep(-.14,-.05,rim),smoothstep(.62,.78,ax));
          line=soft(x,.10)+bow*(.70-.45*heat)+hem*(.45+.75*heat);body=.08;
        } else if (look==4) {
          float k=q/1.15,id=mod(floor(k),2.),r=id<.5?.33:.19;
          float d=length(vec2(x*girth,(fract(k)-.5)*1.15));
          line=fall(r-.09,r,d)*(.55+.75*fall(.0,r*.7,d));body=.10*(1.-ax);
        } else if (look==5) {
          float a=.66*sin(q*1.9);
          line=soft(x-a,.17)*(.72+.38*cos(q*1.9))+soft(x+a,.17)*(.72-.38*cos(q*1.9));body=.20*(1.-ax);
        } else if (look==6) {
          float z=(fract(q/1.45)-.5)*1.45;
          float d=length(vec2(x*girth,z));
          line=soft(d-min(.62*girth,.60),.075)*1.15+.55*soft(x,.07);body=.05;
        } else if (look==7) {
          float gust=.62+.38*sin(q*1.3+floor((x+1.)*2.5)*1.9);
          line=pow(max(0.,.5+.5*cos(x*3.1416*5.)),5.)*gust*step(ax,.96)*.95;body=.13*(1.-ax);
        } else if (look==8) {
          // Vapour: a crisp white thread that frays into a soft veil.
          line=soft(x,.20)*(.75+.25*sin(q*1.3));body=.22*(1.-ax*ax)*(1.-ax*ax);
        } else {
          // The charge of a drift: one, two, three jagged arcs on the deck.
          float n=floor(heat*3.+.5);
          for (float i=0.;i<3.;i++) {
            if (i>=n) break;
            float off=(i-(n-1.)*.5)*.56;
            float zig=off+.16*(abs(fract(q*.55+i*.37)*2.-1.)-.5)+.07*(abs(fract(q*1.7+i*.6)*2.-1.)-.5);
            line+=soft(x-zig,.075);
          }
          body=.24*(1.-ax*ax)*(1.-ax*ax);
        }
        float mean=look==9?.35:.40;
        float light=mix(line,mean*(1.-ax*ax),blur)+body;
        vec3 color=mix(mix(sheath,burn,heat*.55),mouth,clamp(line*(.20+.45*heat),0.,.8)*(1.-blur*.5));
        if (look==8) color=vec3(.90,.96,1.);
        if (look==9) {
          float n=heat*3.;
          color=n<1.5?vec3(.35,.86,1.):n<2.5?vec3(1.,.80,.28):vec3(1.,.36,.80);
          color=mix(color,vec3(1.),clamp(line,0.,1.)*.55);
        }
        // Under boost a veil opens around the ribbon, with a bright hem.
        if (look<8) {
          float veil=heat*(.30*(1.-ax)+.55*soft(ax-.86,.10));
          light+=veil;color=mix(color,burn,.5*veil);
        }
        if (win>0.) {
          // Two sides, soft folds, a sheen where it meets the sun, and a hem:
          // gold for the winner. It ends in a swallowtail.
          float sun=abs(cloth.x),fold=sin(place.y*1.7+x*1.1);
          vec3 silk=(cloth.y>0.?sheath:mix(burn,mouth,.30))*(.50+.56*sun+.09*fold);
          silk+=(.10+.60*pow(sun,7.))*(1.-.5*ax);
          float hem=smoothstep(.76,.82,ax),end=36.5-3.4*(1.-ax);
          silk=mix(silk,prize>.5?vec3(1.,.80,.27)*(.72+.42*sun):vec3(.86+.2*sun),hem);
          color=mix(color,silk,win);line*=1.-win;
          light=mix(light,fall(.95,1.,ax)*fall(end-.4,end,place.y),win);
        }
        glaze(color*(1.+.30*line),line*heat*.8,light*state.x,mix(.45,.96,win));
      }`,
    ...paint
  })
  const mesh=new T.Mesh(geo,material)
  mesh.name='Wakes'
  mesh.frustumCulled=false
  mesh.renderOrder=3
  root.add(mesh)

  const track=lanes.map(()=>({head:0,far:0,begun:false,x:0,y:0,z:0,dir:new T.Vector3()}))
  function put(lane,i,p,far,side,strength,dir,heat,time) {
    let n=(lane*row+i)*floats
    for (let copy=0;copy<(i===0?2:1);copy++,n+=samples*floats) {
      data[n]=p.x;data[n+1]=p.y;data[n+2]=p.z;data[n+3]=far
      data[n+4]=side.x;data[n+5]=side.y;data[n+6]=side.z;data[n+7]=strength
      data[n+8]=dir.x;data[n+9]=dir.y;data[n+10]=dir.z;data[n+11]=heat
      data[n+12]=time;data[n+13]=lane
    }
  }
  let changed=false
  // Forget a lane, for instance after a jump or when its ship leaves the view.
  function cut(lane) {
    const h=track[lane]
    if (!h.begun) return
    h.begun=false
    for (let i=0;i<row;i++) data[(lane*row+i)*floats+7]=-1
    changed=true
  }
  // Move the head of a lane to where its ship is now.
  function lay(lane,p,side,forward,strength,heat,time,reach,opacity=1) {
    const h=track[lane],{dir}=h
    let dx=p.x-h.x,dy=p.y-h.y,dz=p.z-h.z,d=Math.sqrt(dx*dx+dy*dy+dz*dz)
    if (h.begun&&d>jump) cut(lane)
    if (!h.begun) {
      h.begun=true;h.head=0;h.far=0;h.x=p.x;h.y=p.y;h.z=p.z
      dir.copy(forward)
      put(lane,0,p,0,side,strength,dir,heat,time)
      h.head=1;d=0
    }
    // A ship that stands still keeps the direction it came from, so that a paused
    // race can be drawn again without the smallest change.
    if (d>.02) dir.set(dx/d,dy/d,dz/d)
    put(lane,h.head,p,h.far+d,side,strength,dir,heat,time)
    live[lane].set(h.far+d,reach,opacity,0)
    if (d>=spacing) {
      h.far+=d;h.x=p.x;h.y=p.y;h.z=p.z
      h.head=(h.head+1)%samples
      put(lane,h.head,p,h.far,side,strength,dir,heat,time)
    }
    changed=true
  }
  // `home` crossed the line at the time `line`; `first` gives it gold hems.
  function commit(now,motion,home=-1,line=1e9,first=false) {
    uniforms.now.value=now
    uniforms.still.value=motion?0:1
    uniforms.home.value=home
    uniforms.line.value=Math.min(line,1e9)
    uniforms.prize.value=first?1:0
    if (changed) buffer.needsUpdate=true
    changed=false
  }
  for (let i=0;i<lanes.length*row;i++) data[i*floats+7]=-1
  return {mesh,lanes,lay,cut,commit}
}
