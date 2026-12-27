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
//  · the road takes on the colours of the signs it passes.
// Where the renderer draws light brighter than white, light.mjs makes lamps burn,
// and this file says which part of one does. Each material comes in two versions:
// the full one, and a brief one for Low, Saver and devices without a graphics
// card. There a tube keeps its hot core and a street its colours, for little more
// than plain paint costs.
import * as T from './three.mjs'
import './light.mjs'
import { rand } from './tracks.mjs'
import { lamps, neonLight, peak } from './neon-light.mjs'
import { strips, walls, edges } from './shine-faces.mjs'
import { nightShow } from './nights.mjs'
import { spotUniforms, spotText, pickSpots, clearSpots } from './spots.mjs'

// ── A speckle ─────────────────────────────────────────────────────────────
// Soft random light and dark that repeats without a seam. Reading it costs a
// small part of what working it out for every pixel would, and far away it calms
// down by itself. Red: patches of 8 and 2 metres if one tile covers 123. Green:
// the grain of asphalt if it covers 12. Blue: another grain, for a direction.
function speckle(size = 128) {
  const random = rand(4711), data = new Uint8Array(size * size * 4)
  const layer = cells => {
    const grid = Float32Array.from({ length:cells * cells }, random), k = cells / size
    return (x, y) => {
      const u = x * k, v = y * k, i = Math.floor(u), j = Math.floor(v), a = i % cells, b = j % cells, c = (a + 1) % cells, d = (b + 1) % cells
      const fx = (u - i) ** 2 * (3 - 2 * (u - i)), fy = (v - j) ** 2 * (3 - 2 * (v - j))
      const top = grid[b * cells + a] + (grid[b * cells + c] - grid[b * cells + a]) * fx, low = grid[d * cells + a] + (grid[d * cells + c] - grid[d * cells + a]) * fx
      return top + (low - top) * fy
    }
  }
  const [big, mid, coarse, fine, turn] = [16, 64, 32, 64, 28].map(layer)
  for (let y = 0, o = 0; y < size; y++) for (let x = 0; x < size; x++, o += 4) {
    data[o] = 255 * (big(x, y) * .6 + mid(x, y) * .4)
    data[o + 1] = 255 * (coarse(x, y) * .5 + fine(x, y) * .5)
    data[o + 2] = 255 * turn(x, y); data[o + 3] = 255
  }
  const texture = new T.DataTexture(data, size, size)
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.magFilter = T.LinearFilter; texture.minFilter = T.LinearMipmapLinearFilter
  texture.generateMipmaps = true; texture.needsUpdate = true
  return texture
}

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
 if(neonGain<=0.)return vec3(0.);
 vec3 l=textureLod(neonMap,(p-neonFrom)*neonScale,0.).rgb;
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
uniform float shineTime,shineSheen,shineGlass,shineRooms,shineGem;
uniform vec3 shineBelow,shineSun,shineSunTint;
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
// Ice and crystal. Behind every face lie one or two others, seen through the
// stone: they slide as the eye moves. Frost clouds the foot, the edges burn, and
// a few flaws twinkle.
vec3 gem(vec3 c,vec3 n,vec3 at,vec3 v){
 float cool=shineGem*smoothstep(-.02,.15,c.b-c.r);
 if(cool<=0.)return c;
 float f=pow(max(0.,1.-abs(dot(n,v))),3.);
 vec3 d=refract(-v,n,.76),r=reflect(-v,n);
 // They lean the same way everywhere. Bent by a different face they still end up
 // in other places, so no two crystals match.
 const vec3 lean=vec3(.61,.42,.672),tilt=vec3(-.56,.76,.33);
 float a=dot(at+d*13.,lean)*.052,b=dot(at+d*22.,tilt)*.034+.4;
 float far=fract(a),low=fract(b);
 float inside=(1.-far)*.55+(1.-low)*.45;
 float cloud=shineNoise(vec2(dot(at+d*6.,tilt),at.y+d.y*6.)*.16);
 vec3 deep=c*(.62+.62*inside+.18*(cloud-.5))+c*c*inside*.22;
 // Where two hidden faces meet, a thin line of light. A pixel covers this much:
 float foot=length(cameraPosition-at)*.0012/max(abs(dot(n,v)),.2),w=foot*.08+.012;
 deep+=(c*.55+.06)*(1.-smoothstep(0.,w,far))*(1.-smoothstep(.1,.5,w));
 vec2 cell=vec2(dot(at+d*4.,tilt),dot(at+d*4.,cross(tilt,lean)))*.9,id=floor(cell);
 float flaw=step(.94,shineHash(id))*(1.-smoothstep(.05,.16,length(fract(cell)-.5)))*(1.-smoothstep(.2,.6,foot*.9));
 deep+=flaw*(.35+.35*sin(dot(r,vec3(31.,17.,23.))+shineTime*.8))*(c+.25);
 return mix(c,deep+skyAt(r)*f*.45+c*f*.6+shineSunTint*pow(max(dot(r,shineSun),0.),70.)*.7,cool);
}
// The light a surface catches. n points out of it and v towards the eye.
vec3 caught(vec3 paint,vec3 n,vec3 at,vec3 v){
 float flatness=1.-abs(n.y);
 // No two panes hang quite the same, so each mirrors its own bit of the street.
 vec3 m=n,side=vec3(n.z,0.,-n.x);
 if(paneGlass>0.)m=normalize(n+side*(shineHash(paneCell+paneSeed+4.)-.5)*.09+vec3(0.,(shineHash(paneCell.yx+paneSeed)-.5)*.07,0.));
 float f=pow(1.-clamp(dot(m,v),0.,1.),4.);
 vec3 r=reflect(-v,m);
 vec3 body=mix(paint,vec3(dot(paint,vec3(.3,.5,.2))),.3)+.008;
 vec3 add=body*(neonAt(at+n*3.4)*1.7+spotsAt(at,n)*2.6);
 // A glowing sea lights everything from below, and less the higher it is.
 add+=body*shineBelow*exp(-max(at.y,0.)*.024)*clamp(.5-.5*n.y,0.,1.);
 // The sun in the windows. Each pane hangs a little differently, so they flare
 // up one after the other as you go past.
 if(paneGlass>.02)add+=shineSunTint*pow(max(dot(r,shineSun),0.),160.)*paneGlass*1.4*sunSeen;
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
uniform float shineFlow,shineBand,shineHeat,shineLantern;
${surface}
// Two notes for later: how much of a lamp's heat belongs to this pixel, and the
// light that a painted wall catches from others. That must never burn itself. The
// define tells light.mjs that there is such a note: a lamp with a shader of its own
// that wants less than all the heat can leave one in the same way.
#define LAMP_SHARE
float lampShare=1.;
vec3 lampCaught=vec3(0.);
// Hot metal and lava: slow bright cells that sink along the surface.
vec3 molten(vec3 c,vec3 at,float live){
 float hot=shineHeat*live*smoothstep(.12,.45,c.r-c.b);
 if(hot<=0.)return c;
 float x=dot(at.xz,vec2(.63,-.51)),swim=shineNoise(vec2(x*.55,at.y*.3+shineTime*.9))*.6+shineNoise(vec2(x*1.7+9.,at.y*.85+shineTime*2.1))*.4;
 return mix(c,c*(.5+.92*swim)+vec3(.62,.3,.05)*pow(swim,4.)*1.5,hot);
}
vec3 lampLight(vec3 c){
 vec3 paint=c,v=normalize(cameraPosition-vPlace),n=normalize(cross(dFdx(vPlace),dFdy(vPlace)));
 measure(vPlace,n);
 float fine=fwidth(vStrip.x);
 float top=max(c.r,max(c.g,c.b)),low=min(c.r,min(c.g,c.b));
 float vivid=(top-low)/max(top,.001);
 float live=smoothstep(.07,.42,top);
 float wide=vStrip.z*8.,tube=step(.5,vStrip.w)*step(.01,wide),seed=fract(vStrip.w*2.);
 float power=1.;
 // A lamp that burns turns white by itself where it is hottest. The hotter it is,
 // the less white it needs from here.
 float white=inversesqrt(surfaceLight.x);
 // Slow light moves through the whole city, as if it all hangs on one wire.
 float way=dot(vPlace,vec3(.0113,.006,.0149));
 power+=.07*sin(way*5.3-shineTime*1.1+seed);
 if(shineFlow>0.){
  float run=fract(way*1.6-shineTime*.24);
  power+=shineFlow*vivid*(smoothstep(0.,.05,run)*(1.-smoothstep(.05,.3,run)))*.75;
 }
 // Big pale things, like a statue or a mascot, glow the way a paper lantern does:
 // bright where they face the eye, darker where they turn away, and with a tint
 // of whatever burns next to them. With all their heat they would be white holes.
 float pale=(1.-smoothstep(.34,.66,vivid))*live,lantern=mix(1.,.58+.34*abs(dot(n,v)),pale*shineLantern),calm=1.-.78*pale,taken=pale;
 if(dot(vRound,vRound)>.1){
  // A round tube is hottest where it faces the eye.
  float core=pow(abs(dot(normalize(vRound),v)),5.);
  c=mix(c*(1.-.26*vivid),mix(c,vec3(1.),.62*white),core*vivid*live)*mix(1.,power,live)*mix(1.,.45+.4*core,pale);
  lampShare=(.6+.6*core)*calm;
 }else if(tube>.5&&wide>1.5){
  // A ribbon: two bright rims, and light that drifts along the body.
  float d=(.5-abs(vStrip.x-.5))*wide;
  float rim=exp(-d*d*22.)*(1.-smoothstep(.1,.5,fine)),drift=.5+.5*sin(way*41.-shineTime*1.7+vStrip.x*2.);
  vec3 body=c*mix(1.,.5+.2*exp(-d*1.5)+.16*drift,shineBand*vivid);
  c=mix(body,mix(c,vec3(1.),.55*white)*(1.+.25*vivid),rim*shineBand*vivid*live)*mix(1.,power,live)*lantern;
  lampShare=(.45+.7*rim*shineBand)*calm;
 }else if(tube>.5){
  float edge=abs(vStrip.x-.5)*2.;
  // Seen from far away a tube is thinner than a pixel. Keep its colour then.
  float thin=1.-smoothstep(.12,.5,fine);
  // A thick stroke, like an arrow on a corner sign, keeps more of its colour.
  float core=exp(-edge*edge*mix(8.,15.,smoothstep(.25,.8,wide)))*thin;
  c=mix(c*(1.-.2*thin*vivid),mix(c,vec3(1.),mix(.7,.5,smoothstep(.25,.8,wide))*white),core*vivid*live);
  taken=0.;
  // One tube in forty has seen better days. It dims at most twice a second.
  if(seed>.975&&vivid>.35){
   float tick=shineTime*1.7+seed*40.;
   power*=1.-.62*step(.74,shineHash(vec2(floor(tick),seed*91.)));
  }
  c*=mix(1.,power,live);
  lampShare=.7+.5*core+.2*vivid;
 }else if(wide>.01){
  vec2 q=abs(vStrip.xy-.5)*2.;
  float rim=1.-(1.-smoothstep(.45,1.08,q.x))*(1.-.6*smoothstep(.62,1.05,q.y));
  float window=(1.-smoothstep(.3,.62,vivid))*smoothstep(.45,.9,wide)*(1.-smoothstep(4.2,6.,wide));
  float lit=mix(1.1-.36*rim*rim,(.66+.56*seed)*(1.12-.42*rim),window);
  c*=mix(1.,lit*mix(power,1.,window),live);
  // A pale sign is bright enough. More heat would only flatten it to white.
  c*=mix(lantern,1.,window);taken*=1.-window;
  lampShare=mix(.62*calm,.42*(.5+.5*vivid),window);
 }else{
  // A body, not a sign. With more heat than this an orange fox would turn yellow.
  c*=mix(1.,power,live*.5)*lantern;lampShare=mix(.38,1.6,pale)*calm;
 }
 if(tube<.5||wide>1.5){
  if(shineHeat>0.)c=molten(c,vPlace,live);
  if(shineGem>0.)c=gem(c,n,vPlace,v);
 }
 // A dark colour is paint, not light. It catches what the lamps give off.
 if(live<.98){
  vec3 skin=facade(paint);
  c+=(1.-live)*(skin-paint);
  lampCaught=(1.-live)*caught(skin,n,vPlace,v);
 }
 if(taken>.02)lampCaught+=taken*paint*(neonAt(vPlace+n*3.4)*.34+spotsAt(vPlace,n)*.5);
 return c;
}`

// ── Coats ─────────────────────────────────────────────────────────────────
// What a lit face of the story's figures is made of rides in its colour (see coats()
// in city-geometry.mjs). The vertex shader reads it once. Everything else here only
// runs where there is one, and only on a circuit whose finish asks for coats: there
// the define SHINE_COAT is set. Elsewhere none of this is even compiled.
// A plain mesh of one colour says it in `material.userData.coat` (an id) instead.
const coatVertex = [`
#ifdef SHINE_COAT
 flat varying float vCoat;varying vec3 vCoatAt;uniform float shineCoatOwn;
 attribute vec4 coatEdge;varying vec4 vRim;flat varying vec4 vFold;
#endif`, `
#ifdef SHINE_COAT
 vCoat=shineCoatOwn;vCoatAt=position;
 // A shape that knows nothing about its edges has none.
 {vec4 shineK=floor(coatEdge*65535.+.5),shineD=floor(shineK/256.);
  bool shineNone=shineK.x+shineK.y+shineK.z<.5;
  vRim=shineNone?vec4(40.):40.*shineD*shineD/65025.;vFold=shineNone?vec4(0.):(shineK-shineD*256.-128.)/64.;}
 #if defined(USE_COLOR_ALPHA)||defined(USE_COLOR)
  {uvec3 shineK=floatBitsToUint(color.rgb)&255u;
   if(shineK.r==165u&&shineK.b==90u&&(shineK.g>>4u)==9u)vCoat=float(shineK.g&15u);}
 #endif
#endif`]
// The part that the brief version has as well, and the full one at no extra cost:
// metal gives up some of its colour and mirrors the sky with a crisp horizon instead,
// lacquer has a clear coat over full colour, and each has one highlight of the sun.
// With the extras gone the full version is this and nothing more, so a change from
// one version to the other shows no jump.
const coatText = `
#ifdef SHINE_COAT
flat varying float vCoat;
varying vec3 vCoatAt;
varying vec4 vRim;
flat varying vec4 vFold;
uniform float shineCoat;
// 1 steel, 2 iron, 3 gold, 4 bronze, 5 lacquer, 6 cloth, 7 leather, 8 skin, 9 stone,
// 10 crystal, 11 brass
// coatRich: how much of the full version's detail there is. The brief version has none.
float coatKind=0.,coatMetal=0.,coatClear=0.,coatTight=1.,coatSpec=0.,coatFine=1.,coatRich=0.,coatWave=0.,coatPace=1.,coatFace=1.,coatWindow=0.;
vec3 coatTint=vec3(0.),coatHue=vec3(1.),coatBody=vec3(0.),coatGlint=vec3(1.),coatSheen=vec3(0.);
// Where a face ends. What is soft goes round to its neighbour, as if there were no edge.
// What is hard is a plate, a little fuller in the middle, with a narrow bevel that both
// sides share. An edge that stands out is worn, and dust gathers in a crease.
// at: this spot, seen from the eye. soft: 0 a bevel only, 1 round all over.
vec3 coatTilt=vec3(0.);
float coatWear=0.,coatDust=0.,coatSmall=1.;
void coatEdges(vec3 at){
 vec3 px=dFdx(at),py=dFdy(at),ox=dFdx(vCoatAt),oy=dFdy(vCoatAt),n=cross(px,py);
 vec4 gx=dFdx(vRim),gy=dFdy(vRim);
 float kind=floor(vCoat+.5),area=max(length(n),1e-12),grow=sqrt(area/max(length(cross(ox,oy)),1e-12));
 n/=area;
 float soft=kind==6.?.85:kind==8.?1.:kind==7.?.6:kind==5.?.3:kind==9.||kind==10.?.06:kind==2.?.1:.16;
 float full=kind==1.||kind==3.||kind==11.?.15:kind==5.||kind==4.?.12:kind==2.?.08:0.;
 // The middle of the face is this far from its edges.
 float middle=max(vRim.w>39.?dot(vRim.xyz,vec3(.3333)):.5*min(vRim.x+vRim.z,vRim.y+vRim.w),1e-4);
 // A wave on a plate of armour is a dent. On a wall it would be camouflage.
 coatSmall=1.-smoothstep(.6,2.,middle*grow);
 float narrow=min(.45*middle,max(kind==9.?.16:.09,1.1*coatFine));
 vec4 rim=max(1.-vRim/narrow,0.),wide=max(1.-vRim/middle,0.),turns=step(.08,abs(vFold));
 vec4 bend=vFold*mix(rim,wide,soft)+full*wide*turns;
 float there=coatRich*smoothstep(.7,2.6,middle/coatFine);
 coatTilt=-(cross(py,n)*dot(bend,gx)+cross(n,px)*dot(bend,gy))/area*grow*there;
 vec4 worn=smoothstep(vec4(0.),vec4(.7),rim)*smoothstep(vec4(.16),vec4(.45),vFold),dust=max(1.-vRim/(narrow*1.7),0.)*(1.-smoothstep(vec4(-.4),vec4(-.08),vFold));
 coatWear=max(max(worn.x,worn.y),max(worn.z,worn.w))*there;coatDust=max(max(dust.x,dust.y),max(dust.z,dust.w))*there;
}
// The sky in a mirror: dark ground, a crisp horizon with a bright band on it, and
// the sky above. The sky gives it its colours and its shape. How bright it is comes
// from the light that the sky sheds on everything, which the story dims and raises
// as it goes: metal gets back what it gives up of its paint, and never glows in the
// dark.
vec3 coatSky(vec3 d){
 vec3 up=mix(skyHaze*2.4,mix(skyMid*1.1,skyTop+skyMid*.12,smoothstep(.22,.8,d.y)),smoothstep(.03,.3,d.y));
 up=mix(skyHaze*.1,up,smoothstep(-.06,.04,d.y));
 float gain=1.,mean=dot(skyMid*.6+skyHaze*.4,vec3(.3,.5,.2))+.015;
 #if NUM_HEMI_LIGHTS > 0
  gain=dot(hemisphereLights[0].skyColor,vec3(.3,.5,.2));
 #endif
 up=mix(up,vec3(dot(up,vec3(.36,.46,.18)))*1.12,.4)*gain*.4/mean;
 // Two long windows of light over the horizon, as a photographer hangs them for a car: their crisp edges, sliding over a
 // facet, are what says metal and lacquer.
 coatWindow=coatRich*coatSmall*(smoothstep(.3,.32,d.y)*(1.-smoothstep(.37+.06*coatMetal,.4+.06*coatMetal,d.y))+.7*smoothstep(.64,.66,d.y)*(1.-smoothstep(.7,.73,d.y)));
 up*=mix(1.,smoothstep(-.9,.5,d.y)*1.1,coatRich);
 // The side of the sky where the sun is: a wide glow that a facet turns into and out of.
 #if NUM_DIR_LIGHTS > 0
  vec3 sun=inverseTransformDirection(directionalLights[0].direction,viewMatrix);
  up+=directionalLights[0].color*pow(max(dot(d,sun),0.),5.)*.34*smoothstep(-.1,.1,d.y);
 #endif
 return up;
}
// A facet is flat, and a flat mirror shows one colour, like card. Worked metal and a coat of lacquer are not flat: slow waves in
// them bend what they mirror, so it runs over the facet in bands and slides as the eye moves. They lie where the thing is, not
// where it stands in the world, so they go along with it.
vec3 coatBend(vec3 n){
 if(coatWave*coatSmall<=0.)return n;
 vec3 p=vCoatAt*coatPace,w=sin(p.yzx+1.4*sin(p.zxy*.63+1.7))+.45*sin(p.zxy*2.3+1.1*sin(p.xyz*1.7));
 w*=coatWave*coatSmall*coatRich*(1.-smoothstep(.4,1.4,coatFine*coatPace));
 return normalize(n+w-n*dot(w,n));
}
vec3 coatPaint(vec3 paint){
 coatKind=floor(vCoat+.5);
 if(coatKind<.5)return paint;
 float top=max(paint.r,max(paint.g,paint.b)),lum=dot(paint,vec3(.3,.5,.2));
 coatHue=paint/max(top,.04);
 vec3 grey=vec3(lum);
 if(coatKind==1.){
  // Steel: cool and darker, and most of what it shows is the sky, greyed.
  coatMetal=.76;coatTint=mix(vec3(.74,.84,1.),coatHue,.45)*(.2+1.15*top);coatTight=110.;coatSpec=2.4;coatGlint=vec3(.92,.97,1.);coatWave=.05;coatPace=1.8;
  paint=mix(paint,grey*vec3(.9,.96,1.08),.5);
 }else if(coatKind==2.){
  // Iron: rougher, darker, and less of a mirror.
  coatMetal=.55;coatTint=vec3(.34,.36,.41)*(.6+.5*top);coatTight=14.;coatSpec=.32;coatGlint=vec3(.85,.88,.95);coatWave=.1;coatPace=5.;
  paint=mix(paint,grey,.5)*.82;
 }else if(coatKind==3.||coatKind==11.||coatKind==4.){
  // Gold the brightest and the clearest mirror, brass a little less, bronze dull.
  float g=coatKind==3.?1.:coatKind==11.?.7:.5;
  coatMetal=.45+.33*g;coatTint=coatHue*(.42+.66*g)*(.55+.45*top);coatTight=mix(18.,80.,g);coatSpec=mix(.3,2.1,g*g);coatGlint=mix(coatHue,vec3(1.),.25);coatWave=coatKind==4.?.1:.06;coatPace=coatKind==4.?4.:2.;
  if(coatKind==4.)paint*=.92;
  // Without the full version's detail gold would lose some light; give it back as
  // that detail fades, so the brief version is no darker than plain paint was.
  float lift=1.+.3*g*(1.-coatRich);
  paint*=lift;coatTint*=lift;
 }else if(coatKind==5.){
  // Lacquer: the colour stays whole under a clear coat.
  coatClear=1.;coatTight=240.;coatSpec=2.6;coatWave=.05;coatPace=.8;
  paint=max(mix(grey,paint,1.18),0.)*.9;
  // Candy: deep where it turns away, bright where it faces you.
  paint*=mix(1.,mix(.5,1.16,smoothstep(.15,.95,coatFace)),coatRich);
 }else if(coatKind==7.){
  paint*=.88+.07*(1.-coatRich);
 }else if(coatKind==10.){
  // Crystal: what it shows comes from inside, where the full version has it.
  paint*=1.-.45*coatRich;
 }
 // The bright line a painter draws along the edges of a miniature.
 float line=coatWear*(coatKind==1.||coatKind==2.?.75:coatKind==3.||coatKind==11.||coatKind==4.?.45:coatKind==5.?.4:coatKind==9.?.4:coatKind==10.?.8:coatKind==7.?.22:0.);
 paint=paint*(1.+line)+line*.02;coatTint*=1.+line;
 float dust=1.-coatDust*(coatKind==8.?.22:.45);
 paint*=dust;coatTint*=dust;
 coatBody=paint*(1.-coatMetal);coatSheen=paint*coatMetal;
 return coatBody;
}
// n and v in the world, normal and toEye in view space.
vec3 coatShine(vec3 normal,vec3 toEye,vec3 n,vec3 v){
 if(coatMetal+coatClear<=0.)return vec3(0.);
 n=coatBend(n);
 vec3 r=reflect(-v,n),sky=coatSky(r);
 float f=pow(1.-clamp(dot(n,v),0.,1.),5.);
 // Steel and iron show the sky in grey, gold in its own colour.
 if(coatKind<2.5)sky=mix(sky,vec3(dot(sky,vec3(.3,.5,.2))),.55);
 // At a flat angle steel goes white; gold, brass and bronze keep their own colour there,
 // so a thin finger or a rim stays rich instead of going pale.
 vec3 edge=coatKind<2.5||coatKind==5.?vec3(1.2):mix(vec3(1.2),coatHue*1.1,.65);
 vec3 lamp=vec3(0.);
 #if NUM_HEMI_LIGHTS > 0
  lamp=hemisphereLights[0].skyColor;lamp=mix(vec3(dot(lamp,vec3(.3,.5,.2))),lamp,.4)*1.25*coatWindow;
 #endif
 vec3 sum=coatMetal*mix(coatTint,edge,f)*(sky*(1.-.6*coatWindow)+lamp)+coatClear*((mix(.07,.13,coatRich)+.75*f)*sky+.36*lamp);
 // Worked metal is never a perfect mirror: it keeps most of the broad light of the sun
 // in its own colour, so that it is no darker in daylight than its paint was.
 #if NUM_DIR_LIGHTS > 0
  vec3 sunW=inverseTransformDirection(directionalLights[0].direction,viewMatrix);
  sum+=coatSheen*directionalLights[0].color*sunSeen*max(dot(n,sunW),0.)*RECIPROCAL_PI*mix(.75,.42,coatRich);
 #endif
 // However strong the light, a mirror stays under white, or a plate in the sun is a hole in the picture.
 sum/=1.+1.1*max(dot(sum,vec3(.3,.5,.2))-.5,0.);
 // The highlight a painter puts on a miniature: light from straight above, on the
 // facets that turn up towards it. It slides from one to the next as the eye moves,
 // whichever way the sun stands, and it is as bright as the sky's light.
 #if NUM_HEMI_LIGHTS > 0
  float z=max(dot(n,normalize(vec3(0.,1.,0.)+v)),0.);
  // Gold takes only the sky's brightness, not its blue, so its tops stay gold.
  vec3 above=hemisphereLights[0].skyColor;
  if(coatKind==3.||coatKind==4.||coatKind==11.)above=vec3(dot(above,vec3(.3,.5,.2)));
  sum+=above*pow(z,coatTight*.6)*coatSpec*coatGlint*mix(.12,.5,coatSmall);
 #endif
 return sum;
}
#endif`

const litText = `
${surface}
${coatText}
uniform float shineGlint,shineMetal;
vec3 coat=vec3(0.);
float gilt=0.;
#ifdef SHINE_COAT
// Up close: the grain of stone and iron and the weave of cloth. They are drawn where
// the thing is, not where it stands in the world, so they go along when it moves,
// and they fade before they are finer than a pixel.
vec3 coatGrain(vec3 paint){
 if(coatKind!=9.&&coatKind!=2.&&coatKind!=6.&&coatKind!=4.&&coatKind!=7.)return paint;
 vec3 p=vCoatAt;
 if(coatKind==6.){
  // Folds hang down, so they are long from top to bottom. The weave is there when one stands close.
  float k=15.,near=1.-smoothstep(.7,2.2,coatFine*k);
  float w=sin(k*dot(p,vec3(.71,0.,.71)))*sin(k*dot(p,vec3(-.5,.71,.5)));
  float side=dot(p,vec3(.8,.06,.6)),fold=sin(side*2.3+1.6*sin(p.y*.31+side*.7))*.6+sin(side*5.1+p.y*.45)*.4;
  fold*=1.-smoothstep(.5,1.6,coatFine*5.);
  return paint*(1.+shineCoat*(near*(.12*w-.03)+.24*fold));
 }
 vec2 q=vec2(dot(p,vec3(.83,.37,-.41)),dot(p,vec3(-.29,.88,.37)));
 float big=shineNoise(q*.8)*.6+shineNoise(q*2.1+7.)*.4;
 float fine=shineNoise(q*8.+3.)*.55+shineNoise(q*19.-5.)*.45;
 float near=1.-smoothstep(.03,.12,coatFine);
 float amount=coatKind==9.?1.5:coatKind==2.?1.:coatKind==7.?.7:.4;
 return paint*max(1.+shineCoat*amount*((big-.5)*.5+near*(fine-.5)*.4),0.);
}
// What the full version adds to the coat, with all its extras on.
vec3 coatDetail(vec3 normal,vec3 toEye,vec3 n,vec3 at,vec3 v){
 if(coatWave>0.){n=coatBend(n);normal=normalize((viewMatrix*vec4(n,0.)).xyz);}
 vec3 r=reflect(-v,n),sum=vec3(0.),sunC=vec3(0.);
 float nv=clamp(dot(n,v),0.,1.),f=pow(1.-nv,5.),nl=0.,h=0.;
 #if NUM_DIR_LIGHTS > 0
  vec3 sun=directionalLights[0].direction;
  nl=dot(normal,sun);h=max(dot(normal,normalize(sun+normalize(toEye))),0.);
  sunC=directionalLights[0].color*sunSeen;
 #endif
 float lit=smoothstep(0.,.3,nl);
 // The sun's own highlight on whatever shines.
 if(coatMetal+coatClear>0.)sum+=sunC*smoothstep(0.,.25,nl)*pow(h,coatTight)*coatSpec*coatGlint*mix(.12,1.,coatSmall);
 if(coatMetal>0.){
  // Engines and blasts in the mirror, and a wider glow round the hard highlight.
  sum+=spotsIn(at,r)*mix(coatTint,vec3(1.),f)*coatMetal*1.3;
  sum+=sunC*lit*pow(h,coatTight*.15)*coatSpec*mix(.03,.07,coatSmall)*coatGlint;
 }else if(coatClear>0.){
  // A bright rim at a flat angle, and the lights around in the clear coat.
  sum+=spotsIn(at,r)*(.08+.9*f)+coatSky(r)*f*.35;
 }else if(coatKind==6.){
  // Cloth: no highlight, a soft light edge where it turns away.
  float edge=pow(1.-nv,2.2);
  sum+=coatBody*(skyMid*.35+sunC*smoothstep(-.4,.5,nl)*.3)*edge;
 }else if(coatKind==7.){
  // Leather and rubber: one broad, dull shine.
  sum+=sunC*lit*pow(h,9.)*(coatBody*.7+.035)*.55+coatSky(r)*f*.1;
 }else if(coatKind==8.){
  // Skin: warm where the light turns to shade.
  float turn=smoothstep(-.25,0.,nl)*(1.-smoothstep(0.,.4,nl));
  sum+=sunC*coatBody*vec3(.5,.2,.09)*turn*.25+sunC*lit*pow(h,12.)*.02;
 }else if(coatKind==10.){
  // Crystal: depth that moves as the eye does, an inner light and a twinkle.
  vec3 d=refract(-v,n,.72),p=vCoatAt+d*2.4;
  float cloud=shineNoise(vec2(dot(p,vec3(.8,.3,-.5)),dot(p,vec3(-.3,.9,.4)))*1.6);
  sum+=coatBody*(.12+.5*cloud)+coatSky(r)*f*.4+sunC*lit*pow(h,160.)*1.6;
  vec3 c=vCoatAt*3.1+r*2.3,id=floor(c);
  float spark=step(.93,shineHash(id.xy+id.z*17.3))*(1.-smoothstep(.08,.24,length(fract(c)-.5)));
  sum+=spark*(coatBody+.5)*1.8*(1.-smoothstep(.12,.45,coatFine*3.1));
 }
 return sum;
}
#endif
// Gold, brass and bronze are metal. Skin is redder, sand is paler, and neither
// passes. Metal has less colour of its own and mirrors the world instead.
vec3 coated(vec3 paint){
 coat=paint;
 #ifdef SHINE_COAT
  if(vCoat>.5){coatBody=coatGrain(coatPaint(paint));return coatBody;}
 #endif
 #ifdef LAMBERT
  float top=max(paint.r,max(paint.g,paint.b)),span=max(top-min(paint.r,min(paint.g,paint.b)),.0001);
  float hue=step(paint.g,paint.r)*step(paint.b,paint.g)*(paint.g-paint.b)/span;
  gilt=shineMetal*smoothstep(.29,.36,hue)*(1.-smoothstep(.74,.86,hue))*smoothstep(.71,.79,span/max(top,.0001));
 #endif
 return paint*(1.-.55*gilt);
}
// A crisp horizon, a bright band of sky on it and dark ground below.
vec3 mirrored(vec3 d){
 vec3 up=mix(skyHaze*1.9,mix(skyMid,skyTop,smoothstep(.25,.85,d.y))*1.25,smoothstep(.04,.5,d.y));
 up=mix(skyHaze*.16,up,smoothstep(-.07,.05,d.y));
 // Under a red sky gold would turn to copper. Take half of that back.
 return mix(up,vec3(dot(up,vec3(.36,.46,.18)))*1.12,.5);
}
// Armour, stone and cloth all catch the sun a little, in the colour of their own
// paint: a wide soft lobe, and a tight one that slides across a facet as you pass.
// Engines and blasts show up in them too. Open ground stays dull.
vec3 glint(vec3 normal,vec3 toEye,vec3 n,vec3 at,vec3 v){
 vec3 r=reflect(-v,n),sum=spotsIn(at,r)*(.5+gilt);
 #if NUM_DIR_LIGHTS > 0
  vec3 sun=directionalLights[0].direction;
  float lobe=max(dot(normal,normalize(sun+normalize(toEye))),0.);
  sum+=directionalLights[0].color*sunSeen*smoothstep(0.,.3,dot(normal,sun))*(.035*pow(lobe,8.)+(.14+.5*gilt)*pow(lobe,44.));
 #endif
 float top=max(coat.r,max(coat.g,coat.b));
 vec3 tint=coat/max(top,.04);
 sum*=mix(vec3(.3),tint,.62)*(.3+.7*top);
 sum+=mirrored(r)*mix(tint*(.35+.65*top),vec3(1.),.7*pow(1.-clamp(dot(n,v),0.,1.),5.))*gilt;
 return sum*(1.-.88*smoothstep(.8,.97,n.y));
}
vec3 litLight(vec3 normal,vec3 toEye){
 vec3 eye=(vec4(toEye,0.)*viewMatrix).xyz,at=cameraPosition-eye,v=normalize(eye),n=inverseTransformDirection(normal,viewMatrix);
 vec3 sum=caught(coat,n,at,v);
 #ifdef SHINE_COAT
  if(coatKind>.5)return sum+coatShine(normal,toEye,n,v)+coatDetail(normal,toEye,n,at,v)*shineCoat;
 #endif
 #ifdef LAMBERT
  if(shineGlint>0.)sum+=glint(normal,toEye,n,at,v)*shineGlint;
 #endif
 return sum;
}`

// A wave along the road has to come round whole: so many in a lap, and none cut in half
// at the start line. This is the nearest pace to the wanted one that does.
const laps = `
#ifndef LANE_LAP
 #define LANE_LAP 100.
#endif
#define LAPS(pace) (floor((pace)*LANE_LAP+.5)/LANE_LAP)`
const deckText = `
varying vec3 vPlace,vUp;
uniform sampler2D shineSpeckle;
uniform vec3 shineAccent;
uniform float shineTime,shineWet,shineFlow,shineInlay,shineRain;
${laps}
${noise}
${around}
// Rings where drops land: two layers of cells, one drop at a time in each.
float rings(vec2 p){
 float sum=0.;
 for(float i=0.;i<2.;i++){
  vec2 cell=floor(p),q=fract(p)-.5;
  float clock=shineTime*(1.15+i*.3)+shineHash(cell+i*17.)*9.,t=fract(clock);
  q-=(vec2(shineHash(cell+floor(clock)*3.1),shineHash(cell.yx+floor(clock)*5.7))-.5)*.44;
  sum+=(1.-smoothstep(0.,.07,abs(length(q)-t*.28)))*(1.-t)*(1.-t);
  p=p*1.43+7.3;
 }
 return sum;
}
vec3 deckLight(vec3 c,vec2 lane,vec3 tint){
 vec3 n=normalize(vUp),v=normalize(cameraPosition-vPlace),paint=min(c,vec3(1.));
 float lum=dot(paint,vec3(.3,.5,.2)),wet=soaked;
 // Pools of colour under the signs and along both rails, and of whatever burns
 // close by.
 vec3 add=neonAt(vPlace+n*2.6)*(paint*1.1+.011+lum*.4)+spotsAt(vPlace,n)*(paint*1.4+.014+lum*.4);
 // The finishing passes mirror the whole picture in a wet road. Without them it
 // gets a sheen of sky, broken up by puddles, and the glint of an engine.
 if(surfaceWet.x<=0.){
  vec3 fine=texture2D(shineSpeckle,vPlace.xz*.0843).rgb;
  float puddle=smoothstep(.36,.66,texture2D(shineSpeckle,vPlace.xz*.00813).r),grain=fine.g;
  float f=.03+.97*pow(1.-clamp(dot(n,v),0.,1.),4.6);
  vec3 r=normalize(reflect(-v,n)+vec3(grain-.5,0.,fine.b-.5)*.09*(1.-.6*puddle));
  wet=shineWet*(.62+.38*puddle)*(1.-.35*(1.-puddle)*grain);
  add+=skyAt(r)*f*wet*.2+spotsIn(vPlace,r)*(.05+f)*(.2+wet);
  // Phones start without the mirror, and there most of the picture is road. Look up
  // the light of the signs instead, along the way that the eye is thrown back. Under
  // a white bridge it levels off, or the road would turn to milk.
  if(neonGloss>0.){
   vec3 far=neonAt(vPlace+r*9.)*.5+neonAt(vPlace+r*22.)*.9+neonAt(vPlace+r*44.);
   add+=far/(1.+.4*max(far.r,max(far.g,far.b)))*(.09+1.2*f)*(.35+.65*puddle)*shineWet*neonGloss;
  }
 }
 if(shineRain>0.){
  float near=shineRain*(1.-smoothstep(14.,34.,length(cameraPosition-vPlace)));
  if(near>0.)add+=(neonAt(vPlace+n*2.)*.4+skyMid*.12+.02)*rings(vPlace.xz*1.25)*near*(.35+.65*wet);
 }
 // Two lines of light in the road, with pulses that run ahead of the pack.
 float u=abs(lane.x-.5),fine=fwidth(u),line=1.-smoothstep(.0012,.0012+max(fine*1.4,.0004),abs(u-.1705));
 if(shineFlow>0.){
  float run=fract(lane.y*LAPS(.21)-shineTime*1.6);
  add+=shineAccent*tint*line*shineFlow*surfaceLight.x*(.16+1.5*run*run*run*(1.-smoothstep(.97,1.,run)));
 }
 // Seven inlays of glass with a light of their own. Long waves run through each at its
 // own pace, dust drifts along with them, and the channels between never go out.
 if(shineInlay>0.){
  float at=(lane.x-.048)*7.7434,own=floor(at),rim=.5-abs(fract(at)-.5),soft=fine*7.7434;
  float glass=smoothstep(0.,.02,lane.x-.048)*smoothstep(0.,.02,.952-lane.x);
  float run=fract(lane.y*LAPS(.075)+own*.37-shineTime*(.1+.035*fract(own*.618)));
  float swell=smoothstep(0.,.6,run)*(1.-smoothstep(.8,1.,run)),seam=1.-smoothstep(.018,.03+soft,rim);
  float dust=texture2D(shineSpeckle,vec2(lane.x*2.6+own*.21,lane.y*LAPS(.34)-shineTime*.05)).b;
  dust=smoothstep(.9,1.,dust)*(1.-smoothstep(.002,.012,fine));
  // On the long straight the paint burns by itself already. More would bleach it.
  glass*=shineInlay/(1.+3.*max(0.,max(c.r,max(c.g,c.b))-.75));
  add+=(paint*(.2+.9*swell*swell)+(paint*.7+.12)*seam*(.35+.65*swell)+(paint*1.6+.25)*dust*(.3+.7*swell))*glass;
 }
 return c+add;
}`

// ── The same in brief ─────────────────────────────────────────────────────
// What a weak device can carry: the hot core of a tube, the light of the neon on
// everything around it, and a sheen on the road. No panes, no rooms, no metal.
const lampBrief = `
varying vec4 vStrip;
varying vec3 vPlace,vRound;
uniform float shineBand;
${around}
#define LAMP_SHARE
float lampShare=1.;
vec3 lampCaught=vec3(0.);
vec3 lampLight(vec3 c){
 vec3 v=normalize(cameraPosition-vPlace);
 float fine=fwidth(vStrip.x),top=max(c.r,max(c.g,c.b)),vivid=(top-min(c.r,min(c.g,c.b)))/max(top,.001),live=smoothstep(.07,.42,top);
 float wide=vStrip.z*8.,hot=vivid*live;
 // The side one sees faces the eye, more or less. That will do for its direction.
 if(live<.98&&(neonGain>0.||shineSpots>0))lampCaught=(1.-live)*(c+.008)*(neonAt(vPlace+v*3.)*1.6+spotsAt(vPlace,v)*2.4);
 if(dot(vRound,vRound)>.1)c=mix(c*(1.-.26*vivid),mix(c,vec3(1.),.62),pow(abs(dot(normalize(vRound),v)),5.)*hot);
 else if(vStrip.w>.5&&wide>1.5){
  float d=(.5-abs(vStrip.x-.5))*wide;
  c=mix(c*mix(1.,.6+.2*exp(-d*1.5),shineBand*vivid),mix(c,vec3(1.),.55)*(1.+.25*vivid),exp(-d*d*22.)*(1.-smoothstep(.1,.5,fine))*shineBand*hot);
 }else if(vStrip.w>.5&&wide>.01){
  float edge=abs(vStrip.x-.5)*2.,thin=1.-smoothstep(.12,.5,fine),thick=smoothstep(.25,.8,wide);
  c=mix(c*(1.-.2*thin*vivid),mix(c,vec3(1.),mix(.7,.5,thick)),exp(-edge*edge*mix(8.,15.,thick))*thin*hot);
 }
 return c;
}`
const litBrief = `
${around}
${coatText}
vec3 litLight(vec3 paint,vec3 normal,vec3 toEye){
 vec3 coatAdd=vec3(0.);
 #ifdef SHINE_COAT
  if(coatKind>.5)coatAdd=coatShine(normal,toEye,inverseTransformDirection(normal,viewMatrix),normalize((vec4(toEye,0.)*viewMatrix).xyz));
 #endif
 if(neonGain<=0.&&shineSpots<1)return coatAdd;
 vec3 at=cameraPosition-(vec4(toEye,0.)*viewMatrix).xyz,n=inverseTransformDirection(normal,viewMatrix);
 return (mix(paint,vec3(dot(paint,vec3(.3,.5,.2))),.3)+.008)*(neonAt(at+n*3.4)*1.7+spotsAt(at,n)*2.6)+coatAdd;
}`
const deckBrief = `
varying vec3 vPlace,vUp;
uniform sampler2D shineSpeckle;
uniform vec3 shineAccent;
uniform float shineTime,shineWet,shineFlow,shineInlay;
${laps}
${around}
vec3 deckLight(vec3 c,vec2 lane,vec3 tint){
 vec3 n=normalize(vUp),v=normalize(cameraPosition-vPlace),paint=min(c,vec3(1.));
 vec3 add=(neonAt(vPlace+n*2.6)*1.1+spotsAt(vPlace,n)*1.4)*(paint+.4*dot(paint,vec3(.3,.5,.2))+.01);
 // A road that has lost its mirror on the way stays dry, as in the full version.
 if(surfaceWet.x<=0.){
  float f=.03+.97*pow(1.-clamp(dot(n,v),0.,1.),4.6),puddle=smoothstep(.36,.66,texture2D(shineSpeckle,vPlace.xz*.00813).r);
  add+=skyAt(reflect(-v,n))*f*shineWet*(.55+.45*puddle)*.2;
 }
 if(shineFlow>0.){
  float u=abs(lane.x-.5),run=fract(lane.y*LAPS(.21)-shineTime*1.6);
  add+=shineAccent*tint*(1.-smoothstep(.0012,.003,abs(u-.1705)))*shineFlow*(.16+1.5*run*run*run*(1.-smoothstep(.97,1.,run)));
 }
 if(shineInlay>0.){
  float at=(lane.x-.048)*7.7434,own=floor(at),run=fract(lane.y*LAPS(.075)+own*.37-shineTime*(.1+.035*fract(own*.618)));
  float swell=smoothstep(0.,.6,run)*(1.-smoothstep(.8,1.,run)),glass=smoothstep(0.,.02,lane.x-.048)*smoothstep(0.,.02,.952-lane.x);
  glass*=shineInlay/(1.+3.*max(0.,max(c.r,max(c.g,c.b))-.75));
  add+=paint*(.12+.55*swell*swell+.4*(1.-smoothstep(.018,.05,.5-abs(fract(at)-.5))))*glass;
 }
 return c+add;
}`

// One set of values for everything on screen, whichever circuit is loaded. The
// ships keep their materials between races, so these objects must stay the same.
const number = () => ({ value:0 }), color = () => ({ value:new T.Color() })
const shared = {
  shineTime:number(), shineFlow:number(), shineInlay:number(), shineWet:number(), shineSheen:number(), shineGlint:number(), shineMetal:number(),
  shineGlass:number(), shineRooms:number(), shineBand:number(), shineAccent:color(), shineGem:number(), shineHeat:number(), shineRain:number(),
  shineLantern:number(), shineCoat:number(), shineSpeckle:{ value:speckle() }, shineBelow:color(), shineSun:{ value:new T.Vector3(0, 1, 0) }, shineSunTint:color(),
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
const lamp = (text, vertex) => ({ text, vertex,
  // A material may bring the shared glow as its colour. That is heat, not paint.
  fragment:[
    ['#include <common>', '', text],
    ['#include <color_fragment>', '', `
 float shineOwn=max(1.,max(diffuse.r,max(diffuse.g,diffuse.b)));
 diffuseColor.rgb=lampLight(diffuseColor.rgb/shineOwn)*shineOwn;`],
    ['#include <opaque_fragment>', 'outgoingLight+=lampCaught;\n']] })
const deck = text => ({ text,
  vertex:vertex('varying vec3 vPlace,vUp;', 'vUp=mat3(modelMatrix)*normal;' + place),
  fragment:[
    ['void main() {', text + '\n'],
    ['#include <opaque_fragment>', 'outgoingLight=deckLight(outgoingLight,deckUv,vColor);\n']] })
const full = {
  lamp:lamp(lampText, vertex('attribute vec4 strip,pane;varying vec4 vStrip,vPane;varying vec3 vPlace,vRound;', unfold + place + panes)),
  deck:deck(deckText),
  // Its helpers need the declarations of Three's own lights, so they go last.
  lit:{ text:litText,
    // A dressed crowd has no room for one more attribute, and no circuit has both, glass walls and coats.
    vertex:vertex(`varying vec4 vPane;
#ifndef SHINE_COAT
 attribute vec4 pane;
#endif` + coatVertex[0], `
#ifdef SHINE_COAT
 vPane=vec4(0.);
#else${panes}
#endif` + coatVertex[1]),
    fragment:[
      ['void main() {', litText + '\n'],
      ['#include <color_fragment>', '', `
 vec3 shineToEye=(vec4(vViewPosition,0.)*viewMatrix).xyz;
 vec3 shineFacet=normalize(cross(dFdx(-shineToEye),dFdy(-shineToEye)));
 measure(cameraPosition-shineToEye,shineFacet);
 #ifdef SHINE_COAT
  // A face seen edge on, or a corner that does not move, has no width: never divide by it.
  coatFine=max(length(fwidth(vCoatAt)),1e-4);coatRich=shineCoat;
  coatEdges(-vViewPosition);
  coatFace=abs(dot(normalize(shineFacet+(vec4(coatTilt,0.)*viewMatrix).xyz),normalize(shineToEye)));
 #endif
 diffuseColor.rgb=coated(facade(diffuseColor.rgb));`],
      ['#include <normal_fragment_maps>', '', `
 #ifdef SHINE_COAT
  if(coatKind>.5)normal=normalize(normal+coatTilt);
 #endif`],
      ['#include <opaque_fragment>', 'outgoingLight+=litLight(normal,vViewPosition);\n']] }
}
const brief = {
  lamp:lamp(lampBrief, vertex('attribute vec4 strip;varying vec4 vStrip;varying vec3 vPlace,vRound;', unfold + place)),
  deck:deck(deckBrief),
  lit:{ text:litBrief, vertex:vertex(coatVertex[0], coatVertex[1]), fragment:[
    ['void main() {', litBrief + '\n'],
    ['#include <color_fragment>', '', `
 #ifdef SHINE_COAT
  diffuseColor.rgb=coatPaint(diffuseColor.rgb);
 #endif`],
    ['#include <opaque_fragment>', 'outgoingLight+=litLight(diffuseColor.rgb,normal,vViewPosition);\n']] }
}

// Three keeps every program that a material has had, but only the values of the last
// one it built. On the way back to an earlier version it builds nothing. So each
// version hands over what the other one needs as well, or that would stand still.
const needs = Object.fromEntries(Object.keys(full).map(key => [key,
  Object.keys(shared).filter(name => new RegExp('uniform[^;]*\\b' + name + '\\b').test(full[key].text + brief[key].text))]))

// Chain behind whatever the material already does to its shader. All of them are
// in the same version, full or brief. One that is still in the other changes over.
// A circuit whose finish has coats compiles its lit materials with them.
let versions = full, coating = false
const state = () => (versions === full ? 'full' : 'brief') + (coating ? ' coat' : '')
const patched = new WeakMap()
function renew(material) {
  if (!patched.has(material) || patched.get(material) === state()) return
  patched.set(material, state()); material.needsUpdate = true
}
function patch(material, key) {
  if (patched.has(material)) { renew(material); return false }
  const before = material.onBeforeCompile
  const plain = before === T.Material.prototype.onBeforeCompile
  const base = plain ? '' : material.customProgramCacheKey()
  material.onBeforeCompile = function (shader, renderer) {
    if (!plain) before.call(this, shader, renderer)
    const kind = versions[key]
    const vertexText = splice(shader.vertexShader, ...kind.vertex), fragmentText = splice(shader.fragmentShader, ...kind.fragment)
    if (!vertexText || !fragmentText) return
    const own = coating && key === 'lit' ? '#define SHINE_COAT\n' : ''
    shader.vertexShader = own + vertexText; shader.fragmentShader = own + fragmentText
    for (const name of needs[key]) shader.uniforms[name] = shared[name]
    if (own) shader.uniforms.shineCoatOwn = {value:this.userData.coat ?? 0}
  }
  material.customProgramCacheKey = () => base + (versions === full ? '|' : '|brief ') + key + (coating && key === 'lit' ? ' coat' : '')
  patched.set(material, null); renew(material)
  return true
}

// ── The circuits ──────────────────────────────────────────────────────────
// neon    strength of the light that signs throw
// gloss   how clearly walls and road mirror it
// wet     water on the road
// flow    pulses of light through every tube, and two lines of it in the road
// inlay   how much the seven inlays of the rainbow road glow from inside
// sheen  sky at a flat angle
// glint   how much armour, stone and cloth catch the sun
// metal   how much gold, brass and bronze mirror the sky and the horizon
// glass   panes on big flat walls. skin: on painted (self-lit) walls too
// rooms   the share of those panes with a light on
// panels  rims and lamp-lit windows on wide self-lit faces
// band    how much a wide ribbon turns into two rims with a darker body
// gem     depth and glints in everything cold and blue: ice, crystal
// heat    moving cells in everything red hot: lava, steel
// below   [colour, strength] of light from a glowing sea
// lantern how much big pale things are shaded like a paper lantern. Clouds are not
const day = { neon:.35, gloss:.25, wet:.12, flow:0, inlay:0, sheen:.3, glint:.8, metal:0, glass:0, skin:false, rooms:0, panels:false, band:0, gem:0, heat:0, below:null, lantern:1, coat:0 }
const dusk = { ...day, neon:.85, gloss:.55, wet:.3, sheen:.34, metal:.5, glass:.6, panels:true }
const night = { ...day, neon:1.25, gloss:1, wet:.6, metal:.6, glass:1, rooms:.1, panels:true, band:1 }
export const finish = {
  brisbane:dusk, dream:dusk, chermside:dusk, maribor:dusk, celje:dusk, melbourne:dusk, sydney:dusk, sf:dusk,
  lagoon:day, canyon:day, haven:day, cloud:{ ...day, lantern:0 }, wakanda:{ ...dusk, gem:.7, metal:1 }, asgard:{ ...dusk, inlay:.7, wet:.15, gem:.5, metal:1 }, atlantis:{ ...dusk, wet:0, glass:0 },
  frost:{ ...night, wet:.75, neon:1, glass:0, panels:false, gem:1 },
  forge:{ ...night, neon:.6, gloss:.7, wet:.2, sheen:.14, glass:0, panels:false, heat:1, below:['#ff5216', .8] },
  moon:{ ...night, neon:1, wet:.35, glass:0, panels:false, gem:.8 }, clock:{ ...night, neon:1.1, wet:.45, metal:1 },
  valley:{ ...night, wet:1, neon:1.4, rooms:.05 },
  tokyo:{ ...night, wet:1, neon:1.5 }, chongqing:{ ...night, wet:.9, neon:1.4, skin:true },
  circuit:{ ...night, wet:.8, neon:1.5, flow:1, skin:true, rooms:0 }, nexus:{ ...night, wet:.7, neon:1.35, flow:.8 },
  prism:{ ...night, wet:.75, neon:1.2, flow:.6, panels:false, band:.35 },
  doom:{ ...night, neon:0, wet:.35, glass:0, glint:1.1, metal:1, coat:1 }
}
export const finishOf = course => finish[course.base?.id ?? course.id] ?? (course.night ? night : dusk)

// Dress a finished scene. Returns what the renderer needs afterwards:
//  dress(root)  for objects that arrive later, such as the ships of a race
//  update(time, rich, camera)  rich is 1 with everything on, and 0 without the
//                              panes, metal, gloss and weather
//  brief(on, calm)  changes to the other version of all materials. While somebody
//               races it is not calm: then the map of light stays the one there is
//  prepare(compile)  gets the brief version of a few more materials ready ahead of
//               such a change, and says whether there are any left
//  dispose()
export function shine(scene, course, sky, short = false) {
  const look = finishOf(course), sizes = new Map(), size = new T.Vector3()
  versions = short ? brief : full; coating = look.coat > 0
  const found = look.neon > 0 ? lamps(scene) : []
  let light = null, coarse, waiting = null
  // A phone on Saver should not spend its loading time on a fine map of light.
  function bake(rough) {
    light?.texture.dispose()
    coarse = rough
    light = found.length ? neonLight(found, course.base ?? course, rough ? { limit:150000 } : {}) : null
    shared.neonMap.value = light?.texture ?? null
    shared.neonGain.value = light ? peak * look.neon : 0
    if (light) { shared.neonFrom.value.copy(light.from); shared.neonScale.value.copy(light.scale) }
  }
  bake(short)
  const count = { tubes:0, bands:0, panels:0, round:0, split:0, walls:0, edges:0, materials:0 }
  shared.shineFlow.value = look.flow; shared.shineInlay.value = look.inlay; shared.shineWet.value = look.wet; shared.shineSheen.value = look.sheen
  shared.shineRooms.value = look.rooms; shared.shineBand.value = look.band
  shared.shineGem.value = look.gem; shared.shineHeat.value = look.heat; shared.shineRain.value = 0; shared.shineLantern.value = look.lantern
  shared.shineBelow.value.set(look.below?.[0] ?? '#000000').multiplyScalar(look.below?.[1] ?? 0)
  shared.shineAccent.value.set(course.id === 'prism' ? '#ffffff' : course.accent)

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
    waiting = null
    root.updateMatrixWorld(true)
    root.traverse(o => {
      const m = o.material
      // Clouds and the like look where the sun is by themselves.
      if (m?.userData.sky) for (const key of m.userData.sky) m.uniforms[key] = sky[key]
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
        if (coating) count.edges += edges(o.geometry, m.userData.coat > 0)
        count.materials += patch(m, 'lit')
      }
    })
  }
  // Rain, holograms and lava come after the light map: they move.
  const { neonMap, neonFrom, neonScale, neonGain, skyMid } = shared
  const show = nightShow({ scene, course:course.base ?? course, sky, light:{ neonMap, neonFrom, neonScale, neonGain, skyMid } })
  dress(scene)
  // One mesh for every program that the brief version will need: Three builds another
  // one of the same material for a crowd.
  function line() {
    const seen = new Set(), list = []
    scene.traverse(o => {
      if (!o.material || !patched.has(o.material)) return
      const key = [o.material.id, !!o.isInstancedMesh, !!o.instanceColor].join()
      if (!seen.has(key)) { seen.add(key); list.push(o) }
    })
    return list
  }
  return {
    look, count, dress,
    get light() { return light },
    update(time, rich, camera) {
      shared.shineTime.value = time
      shared.shineRain.value = show?.(time, camera, rich) ?? 0
      pickSpots(camera.position)
      shared.neonGloss.value = light ? rich * look.gloss : 0
      shared.shineGlass.value = rich * look.glass
      shared.shineGlint.value = rich * look.glint; shared.shineMetal.value = rich * look.metal; shared.shineCoat.value = rich * look.coat
      // A story turns its sky as it goes. Reflections follow.
      shared.skyTop.value.copy(sky.topColor.value)
      shared.skyMid.value.copy(sky.midColor.value)
      shared.skyHaze.value.copy(sky.haze.value)
      shared.shineSun.value.copy(sky.sun.value)
      shared.shineSunTint.value.copy(sky.sunColor.value)
    },
    brief(on, calm = true) {
      const next = on ? brief : full
      if (calm && coarse !== on) bake(on)
      if (versions === next) return
      versions = next
      scene.traverse(o => { if (o.material) renew(o.material) })
    },
    prepare(compile) {
      if (versions === brief) return false
      waiting ??= line()
      for (const o of waiting.splice(-3)) {
        // Its children wait for their own turn, or they would keep the wrong version.
        const { children } = o
        o.children = []
        versions = brief; renew(o.material); compile(o)
        versions = full; renew(o.material)
        o.children = children
      }
      return waiting.length > 0
    },
    // Call this before the next scene is built: its scenery brings its own lights.
    dispose() { light?.texture.dispose(); shared.neonMap.value = null; shared.neonGain.value = 0; clearSpots() }
  }
}
