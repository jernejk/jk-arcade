// What surfaces are made of: neon, backlit panels, glass, metal and wet asphalt.
//
// Cities are built from plain faces. A number is a lit colour, a hex string is a
// self-lit one. `shine()` goes over the finished scene once and gives those faces
// a material, so no city has to know about it:
//  · a narrow self-lit strip becomes a tube with a hot core, a hoop or a pole a
//    round one, a wide ribbon two bright rims with moving light between them,
//  · a wide self-lit face becomes a backlit panel or a lamp-lit window,
//  · dark paint, lit walls, ships and people catch the light of the neon around
//    them, and big upright walls turn into glass with rooms behind it,
//  · the road mirrors the signs it passes.
// It works in every quality mode. Where the renderer can draw bloom, it raises
// `glowValue` in tune.mjs and the same tubes start to burn.
import * as T from './three.mjs'
import { glowValue } from './tune.mjs'
import { neonLight, peak } from './neon-light.mjs'
import { strips, walls } from './shine-faces.mjs'
import { spotUniforms, spotText, pickSpots, clearSpots } from './spots.mjs'

// ── Shaders ───────────────────────────────────────────────────────────────
const noise = `
float shineHash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float shineNoise(vec2 p){vec2 j=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(shineHash(j),shineHash(j+vec2(1,0)),f.x),mix(shineHash(j+vec2(0,1)),shineHash(j+vec2(1)),f.x),f.y);}`

const around = `
uniform highp sampler3D neonMap;
uniform vec3 neonFrom,neonScale,skyTop,skyMid,skyHaze;
uniform float neonGain,neonGloss;
// The byte map holds square roots. Right beside a sign the light levels off, or
// it would bleach whatever stands there.
vec3 neonAt(vec3 p){
 vec3 l=texture(neonMap,(p-neonFrom)*neonScale).rgb;
 l*=l*neonGain;
 return l/(1.+.55*max(l.r,max(l.g,l.b)));
}
vec3 skyAt(vec3 d){
 vec3 c=mix(skyHaze,mix(skyMid,skyTop,smoothstep(.08,.72,d.y)),smoothstep(-.02,.17,d.y));
 return mix(skyHaze*.32,c,smoothstep(-.22,.01,d.y));
}
${spotText}`

const surface = `
${noise}
${around}
varying vec4 vPane;
uniform float shineTime,shineSheen,shineGlass,shineRooms;
vec2 paneCell=vec2(0.),paneSpot=vec2(0.),paneFine=vec2(1.);
float paneGlass=0.,paneSeed=0.,paneWide=2.8,paneWay=1.;
// Call this first, outside any branch: it is all that needs neighbouring pixels.
void measure(vec3 at,vec3 n){
 paneFine=fwidth(vPane.xy);
 float h=dot(at,vec3(n.z,0.,-n.x));
 paneWay=dFdx(vPane.x)*dFdx(h)+dFdy(vPane.x)*dFdy(h)<0.?-1.:1.;
}
// Big upright walls are glass between frames, in one of four styles: a plain
// grid, ribbons of window between solid bands, tall fins, or double panes. Pale
// walls are stone or plaster: they only show their joints.
vec3 facade(vec3 paint){
 if(vPane.w<.5||shineGlass<=0.)return paint;
 paneSeed=floor(vPane.z+.5)*.371;
 float style=floor(shineHash(vec2(paneSeed,7.))*4.);
 vec2 w=paneFine,g=vPane.xy,line=style<.5?vec2(.026,.045):style<1.5?vec2(.012,.17):style<2.5?vec2(.075,.014):vec2(.022,.05);
 if(style>2.5){g.x*=.5;w.x*=.5;paneWide=5.6;}
 paneCell=floor(g);paneSpot=g-paneCell;
 float near=1.-smoothstep(.2,.7,max(w.x,w.y));
 vec2 e=min(paneSpot,1.-paneSpot);
 vec2 bar=1.-smoothstep(line,line+max(w,vec2(.004)),e);
 float frame=max(bar.x,bar.y);
 float dark=1.-smoothstep(.07,.3,dot(paint,vec3(.3,.5,.2)));
 float hang=shineHash(paneCell+paneSeed)-.5;
 paneGlass=near*shineGlass*dark*(1.-frame);
 // Bands and fins are solid and catch a little more light than the glass.
 float solid=style>.5&&style<2.5?.16:-.38;
 return paint*(1.+near*shineGlass*mix(-.18*frame,solid*frame+(.3*hang-.1)*(1.-frame),dark));
}
// Look through a pane into a small room. d points into the building.
vec3 room(vec2 q,vec3 d,float s){
 vec3 size=vec3(paneWide,3.4,4.4),p=vec3(q*size.xy,0.);
 vec3 k=(step(0.,d)*size-p)/(d+vec3(1e-4));
 float t=min(k.x,min(k.y,k.z));
 vec3 hit=p+d*t;
 vec3 lamp=fract(s*7.3)>.36?vec3(1.,.63,.31):fract(s*13.1)>.45?vec3(.42,.78,1.):vec3(1.,.4,.72);
 float shade=t==k.y?(d.y>0.?.9+1.5*step(abs(hit.x-size.x*.5),.5)*step(abs(hit.z-2.),1.):.16):t==k.z?.5:.34;
 // A shelf along the back wall, and in some rooms somebody who stays late.
 if(t==k.z&&fract(s*5.7)>.4)shade*=1.-.55*step(hit.y,1.25)*step(.18,fract(hit.x*2.1+s*9.));
 if(fract(s*3.9)>.56){
  vec3 b=p+d*(1.7/max(d.z,.05));
  float x=abs(b.x-size.x*(.5+.2*sin(shineTime*.23+s*40.)));
  if(d.z>.05&&(length(vec2(x,b.y-1.62))<.17||x<.27&&b.y<1.42))shade=.04;
 }
 return lamp*shade*exp(-t*.13);
}
// The light a surface catches. n points out of it and v towards the eye.
vec3 caught(vec3 paint,vec3 n,vec3 at,vec3 v){
 float flatness=1.-abs(n.y);
 // No two panes hang quite the same, so each mirrors its own bit of the street.
 vec3 m=n,side=vec3(n.z,0.,-n.x);
 if(paneGlass>0.)m=normalize(n+side*(shineHash(paneCell+paneSeed+4.)-.5)*.09+vec3(0.,(shineHash(paneCell.yx+paneSeed)-.5)*.07,0.));
 float f=pow(1.-max(dot(m,v),0.),4.);
 vec3 r=reflect(-v,m);
 vec3 body=mix(paint,vec3(dot(paint,vec3(.3,.5,.2))),.3)+.008;
 vec3 add=body*(neonAt(at+n*3.4)*1.7+spotsAt(at,n)*2.6);
 // A sheen of sky at a flat angle, and the blurred colours of whatever burns
 // across the street. Lawns and squares get next to none, or they turn grey.
 add+=skyAt(r)*f*shineSheen*(.04+.96*flatness)*(1.+.8*paneGlass);
 if(neonGloss>0.){
  vec3 far=neonAt(at+n*2.+r*13.)*.7+neonAt(at+n*2.+r*29.);
  add+=far*(.03+.05*paneGlass+.42*f)*neonGloss*(.25+.75*flatness);
 }
 if(paneGlass>.02&&shineRooms>0.){
  // On some floors everybody works late. Elsewhere it is one room here and there.
  float busy=shineHash(vec2(paneCell.y,paneSeed+3.)),s=shineHash(paneCell*vec2(1.,1.7)+paneSeed+5.);
  if(s<shineRooms*(busy>.86?5.:.8))
   add+=room(paneSpot,vec3(dot(-v,side)*paneWay,-v.y,max(dot(v,n),.03)),fract(s*77.7+busy))*paneGlass*(1.-.8*f)*.62;
 }
 return add;
}`

const lampText = `
varying vec4 vStrip;
varying vec3 vPlace,vRound;
uniform float shineBurn,shineFlow,shineBand;
${surface}
vec3 lampLight(vec3 c){
 vec3 paint=c,v=normalize(cameraPosition-vPlace),n=normalize(cross(dFdx(vPlace),dFdy(vPlace)));
 measure(vPlace,n);
 float fine=fwidth(vStrip.x);
 float top=max(c.r,max(c.g,c.b)),low=min(c.r,min(c.g,c.b));
 float vivid=(top-low)/max(top,.001);
 float live=smoothstep(.07,.42,top);
 float wide=vStrip.z*8.,tube=step(.5,vStrip.w)*step(.01,wide),seed=fract(vStrip.w*2.);
 float power=1.;
 // Slow light moves through the whole city, as if it all hangs on one wire.
 float way=dot(vPlace,vec3(.0113,.006,.0149));
 power+=.07*sin(way*5.3-shineTime*1.1+seed);
 if(shineFlow>0.){
  float run=fract(way*1.6-shineTime*.24);
  power+=shineFlow*vivid*(smoothstep(0.,.05,run)*(1.-smoothstep(.05,.3,run)))*.75;
 }
 if(dot(vRound,vRound)>.1){
  // A round tube is hottest where it faces the eye.
  float core=pow(abs(dot(normalize(vRound),v)),5.);
  c=mix(c*(1.-.26*vivid),mix(c,vec3(1.),.62),core*vivid*live);
  c*=mix(1.,power,live)*(1.+(shineBurn-1.)*live*(.7+1.1*core));
 }else if(tube>.5&&wide>1.5){
  // A ribbon: two bright rims, and light that drifts along the body.
  float d=(.5-abs(vStrip.x-.5))*wide;
  float rim=exp(-d*d*22.)*(1.-smoothstep(.1,.5,fine)),drift=.5+.5*sin(way*41.-shineTime*1.7+vStrip.x*2.);
  vec3 body=c*mix(1.,.5+.2*exp(-d*1.5)+.16*drift,shineBand*vivid);
  c=mix(body,mix(c,vec3(1.),.55)*(1.+.25*vivid),rim*shineBand*vivid*live)*mix(1.,power,live);
  c*=1.+(shineBurn-1.)*live*(.45+1.1*rim*shineBand);
 }else if(tube>.5){
  float edge=abs(vStrip.x-.5)*2.;
  // Seen from far away a tube is thinner than a pixel. Keep its colour then.
  float thin=1.-smoothstep(.12,.5,fine);
  // A thick stroke, like an arrow on a corner sign, keeps more of its colour.
  float core=exp(-edge*edge*mix(8.,15.,smoothstep(.25,.8,wide)))*thin;
  c=mix(c*(1.-.2*thin*vivid),mix(c,vec3(1.),mix(.7,.5,smoothstep(.25,.8,wide))),core*vivid*live);
  // One tube in forty has seen better days. It dims at most twice a second.
  if(seed>.975&&vivid>.35){
   float tick=shineTime*1.7+seed*40.;
   power*=1.-.62*step(.74,shineHash(vec2(floor(tick),seed*91.)));
  }
  power=mix(1.,power,live);
  c*=power*(1.+(shineBurn-1.)*live*(.85+.9*core+.5*vivid));
 }else if(wide>.01){
  vec2 q=abs(vStrip.xy-.5)*2.;
  float rim=1.-(1.-smoothstep(.45,1.08,q.x))*(1.-.6*smoothstep(.62,1.05,q.y));
  float window=(1.-smoothstep(.3,.62,vivid))*smoothstep(.45,.9,wide)*(1.-smoothstep(4.2,6.,wide));
  float lit=mix(1.1-.36*rim*rim,(.66+.56*seed)*(1.12-.42*rim),window);
  c*=mix(1.,lit*mix(power,1.,window),live);
  c*=1.+(shineBurn-1.)*live*mix(.62,.42,window);
 }else c*=mix(1.,power,live*.5)*(1.+(shineBurn-1.)*live*.55);
 // A dark colour is paint, not light. It catches what the lamps give off.
 if(live<.98){
  vec3 skin=facade(paint);
  c+=(1.-live)*(skin-paint+caught(skin,n,vPlace,v));
 }
 return c;
}`

const litText = `
${surface}
vec3 litLight(vec3 paint,vec3 normal,vec3 toEye){
 vec3 eye=(vec4(toEye,0.)*viewMatrix).xyz;
 return caught(paint,inverseTransformDirection(normal,viewMatrix),cameraPosition-eye,normalize(eye));
}`

const deckText = `
varying vec3 vPlace,vUp;
uniform vec3 shineAccent;
uniform float shineTime,shineWet,shineFlow;
${noise}
${around}
vec3 deckLight(vec3 c,vec2 lane,vec3 tint){
 vec3 n=normalize(vUp),v=normalize(cameraPosition-vPlace);
 float lum=dot(c,vec3(.3,.5,.2));
 // Pools of colour under the signs and along both rails.
 vec3 add=neonAt(vPlace+n*2.6)*(c*1.1+.011+lum*.4);
 // Puddles: standing water between patches of dry, rough asphalt.
 float puddle=smoothstep(.36,.66,shineNoise(vPlace.xz*.13)*.6+shineNoise(vPlace.xz*.53)*.4);
 float grain=shineNoise(vPlace.xz*2.7)*.5+shineNoise(vPlace.xz*7.1)*.5;
 float wet=shineWet*(.62+.38*puddle)*(1.-.35*(1.-puddle)*grain);
 float f=.03+.97*pow(1.-max(dot(n,v),0.),4.6);
 vec3 r=reflect(-v,n);
 r=normalize(r+vec3(grain-.5,0.,shineNoise(vPlace.zx*2.3+7.)-.5)*.09*(1.-.6*puddle));
 if(neonGloss>0.){
  vec3 seen=neonAt(vPlace+r*8.)*.3+neonAt(vPlace+r*18.)*.6+neonAt(vPlace+r*33.)*.8+neonAt(vPlace+r*54.)*.8;
  add+=seen*f*wet*neonGloss*.8;
 }
 add+=skyAt(r)*f*wet*.2+spotsAt(vPlace,n)*(c*1.4+.014+lum*.4)+spotsIn(vPlace,r)*(.05+f)*(.2+wet);
 // Two lines of light in the road, with pulses that run ahead of the pack.
 float u=abs(lane.x-.5),line=1.-smoothstep(.0012,.0012+max(fwidth(u)*1.4,.0004),abs(u-.1705));
 if(shineFlow>0.){
  float run=fract(lane.y*.21-shineTime*1.6);
  add+=shineAccent*tint*line*shineFlow*(.16+1.5*run*run*run*(1.-smoothstep(.97,1.,run)));
 }
 return c+add;
}`

// One set of values for everything on screen, whichever circuit is loaded. The
// ships keep their materials between races, so these objects must stay the same.
const number = () => ({ value:0 }), color = () => ({ value:new T.Color() })
const shared = {
  shineTime:number(), shineBurn:glowValue, shineFlow:number(), shineWet:number(), shineSheen:number(),
  shineGlass:number(), shineRooms:number(), shineBand:number(), shineAccent:color(),
  neonMap:{ value:null }, neonFrom:{ value:new T.Vector3() }, neonScale:{ value:new T.Vector3(1, 1, 1) },
  neonGain:number(), neonGloss:number(), skyTop:color(), skyMid:color(), skyHaze:color(), ...spotUniforms
}

// All hooks, or none: a material whose own shader has used one keeps its look.
export function splice(text, ...parts) {
  for (const [hook, before, after = ''] of parts) {
    if (!text.includes(hook)) return null
    text = text.replace(hook, () => before + hook + after)
  }
  return text
}
const vertex = (declare, set) => [['#include <common>', '', '\n' + declare], ['#include <project_vertex>', '', '\n' + set]]
const place = `
 vec4 shineAt=vec4(transformed,1.);
 #ifdef USE_INSTANCING
  shineAt=instanceMatrix*shineAt;
 #endif
 vPlace=(modelMatrix*shineAt).xyz;`
const panes = `
 vec4 shineP=floor(pane*255.+.5);
 vec2 shineEnd=step(127.5,shineP.xy);
 shineP.xy-=128.*shineEnd;
 vPane=vec4(shineEnd*shineP.zw,shineP.x+128.*shineP.y,step(.5,shineP.z));`
const unfold = `
 vStrip=strip;vRound=vec3(0.);
 if(strip.z>.998){
  vec2 shineO=strip.xy*2.-1.;
  vec3 shineN=vec3(shineO,1.-abs(shineO.x)-abs(shineO.y));
  if(shineN.z<0.)shineN.xy=(1.-abs(shineN.yx))*vec2(shineN.x<0.?-1.:1.,shineN.y<0.?-1.:1.);
  #ifdef USE_INSTANCING
   shineN=mat3(instanceMatrix)*shineN;
  #endif
  vRound=normalize(mat3(modelMatrix)*shineN);
 }`
const kinds = {
  lamp:{ text:lampText,
    vertex:vertex('attribute vec4 strip,pane;varying vec4 vStrip,vPane;varying vec3 vPlace,vRound;', unfold + place + panes),
    fragment:[
      ['#include <common>', '', lampText],
      ['#include <color_fragment>', '', '\n diffuseColor.rgb=lampLight(diffuseColor.rgb);']] },
  deck:{ text:deckText,
    vertex:vertex('varying vec3 vPlace,vUp;', 'vUp=mat3(modelMatrix)*normal;' + place),
    fragment:[
      ['void main() {', deckText + '\n'],
      ['#include <opaque_fragment>', 'outgoingLight=deckLight(outgoingLight,vMapUv,vColor);\n']] },
  // Its helpers need the declarations of Three's own lights, so they go last.
  lit:{ text:litText,
    vertex:vertex('attribute vec4 pane;varying vec4 vPane;', panes),
    fragment:[
      ['void main() {', litText + '\n'],
      ['#include <color_fragment>', '', `
 vec3 shineToEye=(vec4(vViewPosition,0.)*viewMatrix).xyz;
 measure(cameraPosition-shineToEye,normalize(cross(dFdx(-shineToEye),dFdy(-shineToEye))));
 diffuseColor.rgb=facade(diffuseColor.rgb);`],
      ['#include <emissivemap_fragment>', '', '\n totalEmissiveRadiance+=litLight(diffuseColor.rgb,normal,vViewPosition);']] }
}

// Chain behind whatever the material already does to its shader.
const patched = new WeakSet()
function patch(material, key) {
  if (patched.has(material)) return false
  patched.add(material)
  const kind = kinds[key], before = material.onBeforeCompile
  const plain = before === T.Material.prototype.onBeforeCompile
  const base = plain ? '' : material.customProgramCacheKey()
  material.onBeforeCompile = function (shader, renderer) {
    if (!plain) before.call(this, shader, renderer)
    const vertexText = splice(shader.vertexShader, ...kind.vertex), fragmentText = splice(shader.fragmentShader, ...kind.fragment)
    if (!vertexText || !fragmentText) return
    shader.vertexShader = vertexText; shader.fragmentShader = fragmentText
    for (const name in shared) if (new RegExp('uniform[^;]*\\b' + name + '\\b').test(kind.text)) shader.uniforms[name] = shared[name]
  }
  material.customProgramCacheKey = () => base + '|' + key
  material.needsUpdate = true
  return true
}

// ── The circuits ──────────────────────────────────────────────────────────
// neon    strength of the light that signs throw
// gloss   how clearly walls and road mirror it
// wet     water on the road
// flow    pulses of light through every tube, and two lines of it in the road
// sheen   sky at a flat angle
// glass   panes on big flat walls. skin: on painted (self-lit) walls too
// rooms   the share of those panes with a light on
// panels  rims and lamp-lit windows on wide self-lit faces
// band    how much a wide ribbon turns into two rims with a darker body
const day = { neon:.35, gloss:.25, wet:.12, flow:0, sheen:.3, glass:0, skin:false, rooms:0, panels:false, band:0 }
const dusk = { ...day, neon:.85, gloss:.55, wet:.3, sheen:.34, glass:.6, panels:true }
const night = { ...day, neon:1.25, gloss:1, wet:.6, glass:1, rooms:.1, panels:true, band:1 }
export const finish = {
  brisbane:dusk, chermside:dusk, maribor:dusk, celje:dusk, melbourne:dusk, sydney:dusk, sf:dusk,
  lagoon:day, canyon:day, haven:day, cloud:day, wakanda:dusk, asgard:dusk, atlantis:{ ...dusk, wet:0, glass:0 },
  frost:{ ...night, wet:.75, neon:1, glass:0, panels:false }, forge:{ ...night, neon:1.5, wet:.2, glass:0, panels:false },
  moon:{ ...night, neon:1, wet:.35, glass:0, panels:false }, clock:{ ...night, neon:1.1, wet:.45 },
  valley:{ ...night, wet:1, neon:1.4, rooms:.05 },
  tokyo:{ ...night, wet:1, neon:1.5 }, chongqing:{ ...night, wet:.9, neon:1.4, skin:true },
  circuit:{ ...night, wet:.8, neon:1.5, flow:1, skin:true, rooms:0 }, nexus:{ ...night, wet:.7, neon:1.35, flow:.8 },
  prism:{ ...night, wet:.75, neon:1.2, flow:.6, panels:false, band:.35 },
  doom:{ ...night, neon:0, wet:.35, glass:0 }
}
export const finishOf = course => finish[course.base?.id ?? course.id] ?? (course.night ? night : dusk)

// Dress a finished scene. Returns what the renderer needs afterwards:
//  dress(root)  for objects that arrive later, such as the ships of a race
//  update(time, quality, eye)
//  dispose()
export function shine(scene, course, sky) {
  const look = finishOf(course), sizes = new Map(), size = new T.Vector3()
  const light = look.neon > 0 ? neonLight(scene, course.base ?? course) : null
  const count = { tubes:0, bands:0, panels:0, round:0, split:0, walls:0, materials:0 }
  shared.shineFlow.value = look.flow; shared.shineWet.value = look.wet; shared.shineSheen.value = look.sheen
  shared.shineRooms.value = look.rooms; shared.shineBand.value = look.band
  shared.shineAccent.value.set(course.id === 'prism' ? '#ffffff' : course.accent)
  shared.neonMap.value = light?.texture ?? null
  shared.neonGain.value = light ? peak * look.neon : 0
  if (light) { shared.neonFrom.value.copy(light.from); shared.neonScale.value.copy(light.scale) }

  function selfLit(o, still) {
    let scale
    if (!still && !o.isInstancedMesh) {
      // Moving parts share a few unit shapes. One that is stretched in several
      // ways needs a copy for each, because a strip is measured in metres.
      scale = o.getWorldScale(size).toArray()
      const key = scale.map(v => v.toFixed(2)).join()
      const known = sizes.get(o.geometry)
      if (!known) sizes.set(o.geometry, new Map([[key, o.geometry]]))
      else if (!known.has(key)) {
        const copy = o.geometry.clone().deleteAttribute('strip')
        known.set(key, copy); o.geometry = copy
      } else o.geometry = known.get(key)
    }
    const tally = strips(o.geometry, { panels:still && look.panels, scale })
    for (const key in tally) count[key] += tally[key]
    if (still && look.glass && look.skin) count.walls += walls(o.geometry)
  }
  function dress(root) {
    root.updateMatrixWorld(true)
    root.traverse(o => {
      const m = o.material
      if (!m || Array.isArray(m) || !o.isMesh || m.transparent || m.wireframe || m.fog === false) return
      let still = !o.isInstancedMesh
      for (let p = o; p; p = p.parent) if (p.userData.dynamic) still = false
      if (m.isMeshBasicMaterial) {
        if (o.name === 'Race deck' && m.map) {
          if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals()
          count.materials += patch(m, 'deck')
        } else if (!m.map) {
          selfLit(o, still)
          count.materials += patch(m, 'lamp')
        }
      } else if (m.isMeshLambertMaterial || m.isMeshPhongMaterial) {
        if (still && look.glass) count.walls += walls(o.geometry)
        count.materials += patch(m, 'lit')
      }
    })
  }
  dress(scene)
  return {
    look, light, count, dress,
    update(time, quality, eye) {
      shared.shineTime.value = time
      pickSpots(eye)
      const rich = quality !== 'saver' && quality !== 'low'
      shared.neonGloss.value = light && rich ? look.gloss : 0
      shared.shineGlass.value = rich ? look.glass : 0
      // A story turns its sky as it goes. Reflections follow.
      shared.skyTop.value.copy(sky.topColor.value)
      shared.skyMid.value.copy(sky.midColor.value)
      shared.skyHaze.value.copy(sky.haze.value)
    },
    // Call this before the next scene is built: its scenery brings its own lights.
    dispose() { light?.texture.dispose(); shared.neonMap.value = null; shared.neonGain.value = 0; clearSpots() }
  }
}
