// Light that every surface of the game shares. The scenery comes from some
// forty modules that all use Three's plain materials, so what they have in
// common is added once, to the shaders of those materials. With the values
// below at rest each surface looks exactly as it did before: Low and Saver
// never change them.
import {DepthTexture,LessEqualCompare,LinearFilter,ShaderChunk,ShaderLib} from './three.mjs';

// Shaders keep these very arrays, so one assignment reaches all materials.
// lamps  how much brighter than its paint a self-lit surface burns
// sun    what sunshine gains on a lit surface, and sky the light from above
// shade  how much of the sunshine a shadow takes away, 0 to 1
export const light=new Float32Array([1,0,0,0]);
export const LAMPS=0,SUN=1,SKY=2,SHADE=3;
// The way to the sun in view space.
export const sunWay=new Float32Array([0,1,0,0]);
// What a self-lit colour keeps in the shade.
export const shadeTint=new Float32Array([1,1,1,1]);
// The road is one baked picture. It has a colour for sunshine of its own.
export const deckSun=new Float32Array([1,1,1,1]);
// How wet or polished the road is, and how much of that stands in puddles.
export const deckWet=new Float32Array([0,0,0,0]);

// Two shadow maps: a fine one around the ships and a wide one for the city.
// Three copies the inputs of its shaders for each material, textures as well.
// These have to stay the same for all of them. Without shadows each is a single
// texel, because a sampler that compares must never be left without a depth.
function shadeMap(){
 const map=new DepthTexture(1,1);
 map.compareFunction=LessEqualCompare;
 map.minFilter=map.magFilter=LinearFilter;
 map.clone=()=>map;
 map.needsUpdate=true;
 return map;
}
export const shadeMaps=[shadeMap(),shadeMap()];
// From view space into each map, and the metres that one of its texels covers.
export const toShade=[new Float32Array(16),new Float32Array(16)];
export const texels=new Float32Array([.1,.1,0,0]);

// A self-lit colour is a lamp when it is pale or vivid. Dark paint is a wall at
// night or an unlit pane. Burning it as well would lay a grey film on the city.
export const lampLow=.13,lampHigh=.56;
export function burning(value){
 const t=Math.max(0,Math.min(1,(value-lampLow)/(lampHigh-lampLow)));
 return t*t*(3-2*t);
}

const shared=`
	uniform vec4 surfaceLight,surfaceSun,surfaceTexel;
	uniform mat4 surfaceToNear,surfaceToFar;
	uniform highp sampler2DShadow surfaceNear,surfaceFar;
	// A tent three texels wide from four filtered samples: a soft edge that moves
	// smoothly, without grain.
	float shadeTent(highp sampler2DShadow map,vec3 q){
	 float size=float(textureSize(map,0).x);
	 vec2 at=q.xy*size,base=floor(at+.5),f=at+.5-base;
	 vec2 a=3.-2.*f,b=1.+2.*f,lo=(base-.5+(2.-f)/a-1.)/size,hi=(base-.5+f/b+1.)/size;
	 return (a.x*a.y*textureLod(map,vec3(lo,q.z),0.)
	  +b.x*a.y*textureLod(map,vec3(hi.x,lo.y,q.z),0.)
	  +a.x*b.y*textureLod(map,vec3(lo.x,hi.y,q.z),0.)
	  +b.x*b.y*textureLod(map,vec3(hi,q.z),0.))/16.;
	}
	// How much of the sun reaches this point, from 0 to 1. Look from a little off
	// the surface, further where the light only grazes it: the filter is wider
	// than a texel, and the surface must not shade itself.
	float sunshine(vec3 p,vec3 n){
	 float facing=dot(n,surfaceSun.xyz);
	 if(facing<=0.)return 0.;
	 n*=.5*facing+1.7*sqrt(max(0.,1.-facing*facing));
	 vec3 q=(surfaceToNear*vec4(p+n*surfaceTexel.x,1.)).xyz;
	 vec2 rim=abs(q.xy-.5);
	 float fine=1.-smoothstep(.42,.49,max(rim.x,rim.y)),sun=1.;
	 if(fine<1.){
	  vec3 far=(surfaceToFar*vec4(p+n*surfaceTexel.y,1.)).xyz;
	  rim=abs(far.xy-.5);
	  float reach=1.-smoothstep(.4,.49,max(rim.x,rim.y));
	  if(reach>0.&&far.z<1.)sun=mix(1.,shadeTent(surfaceFar,far),reach);
	 }
	 if(fine>0.&&q.z<1.)sun=mix(sun,shadeTent(surfaceNear,q),fine);
	 return sun;
	}
	// What the sun gives this pixel, for the highlights that shine.mjs adds later.
	float sunSeen=1.;
`;
const inputs=lib=>Object.assign(lib.uniforms,{
 surfaceLight:{value:light},surfaceSun:{value:sunWay},surfaceTexel:{value:texels},
 surfaceToNear:{value:toShade[0]},surfaceToFar:{value:toShade[1]},
 surfaceNear:{value:shadeMaps[0]},surfaceFar:{value:shadeMaps[1]}
});
function replace(text,old,now){
 if(!text.includes(old))throw Error('Three\'s shader has changed: '+old);
 return text.replace(old,now);
}

// Self-lit surfaces. A material may already carry the shared glow colour of
// tune.mjs. Take it out first, so that a lamp burns the same whichever way it
// was lit. What is no lamp is paint: it darkens in the shade.
const lift=`
	#if defined(RACE_DECK)||defined(OPAQUE)
	{
	 #ifdef RACE_DECK
	  // Only the neon set into the deck burns. The grain and the painted lines are
	  // grey: they lie on the road and must stay as quiet as it is. The define says
	  // how much vivid paint counts as neon: a road that is a rainbow is a road.
	  vec3 paint=outgoingLight;
	  float vivid=top3(paint);
	  vivid=vivid>0.?1.-min(paint.r,min(paint.g,paint.b))/vivid:0.;
	  float lamp=RACE_DECK*burning(paint)*smoothstep(.45,.75,vivid),heat=surfaceLight.x;
	 #else
	  float heat=top3(diffuse);
	  vec3 paint=outgoingLight/max(1.,heat);
	  float lamp=burning(paint);
	  heat=max(heat,surfaceLight.x);
	  #ifdef LAMP_SHARE
	   // shine.mjs knows what this is: the core of a tube burns hotter than its rim,
	   // and a window less than either.
	   heat=1.+(heat-1.)*lampShare;
	  #endif
	  #ifdef USE_MAP
	   // A sign with a dark ground is a light box. A pale one is paper: it is read
	   // by the light that falls on it, and would only turn white.
	   heat=mix(heat,1.,smoothstep(.1,.32,dot(textureLod(map,vec2(.5),16.).rgb,vec3(.3,.5,.2))));
	  #endif
	 #endif
	 outgoingLight=paint*mix(1.,heat,lamp);
	 #ifdef RACE_DECK
	  if(surfaceWet.x>0.){
	   // The picture of the road repeats every 26 metres, and is as wide.
	   vec2 p=deckUv*26.;
	   float lie=.65*rise(p*vec2(.21,.085))+.35*rise(p*vec2(.55,.23)+7.),far=-vAtSurface.z;
	   // Far away a puddle is thinner than a pixel. Fade to what they add up to.
	   float pool=mix(smoothstep(.47,.55,lie),.5,smoothstep(50.,170.,far));
	   // Between the puddles lies a thin film of water, here a little thicker, there
	   // a little thinner. A strong grain would look like dirt in a bright mirror.
	   float film=.34*mix(.8+.4*rise(p*vec2(1.7,.6)+3.),1.,smoothstep(20.,70.,far));
	   soaked=surfaceWet.x*mix(1.,mix(film,1.,pool),surfaceWet.y);
	   // Water fills the pores of the asphalt and darkens it.
	   outgoingLight*=1.-.38*soaked*(1.-lamp);
	  }
	 #endif
	 if(surfaceLight.w>0.){
	  #ifdef RACE_DECK
	   vec3 n=normalize(cross(vLaneHalf,vLaneWay));
	  #else
	   // These surfaces bring no normals. A line has none at all: it is lit.
	   vec3 a=dFdx(vAtSurface),b=dFdy(vAtSurface),n=cross(a,b);
	   float area=dot(n,n);
	   n=area>1e-5*dot(a,a)*dot(b,b)?n*inversesqrt(area):surfaceSun.xyz;
	  #endif
	  float sun=sunshine(vAtSurface,n)*smoothstep(0.,.2,dot(n,surfaceSun.xyz));
	  #ifdef RACE_DECK
	   vec3 day=mix(surfaceTint.rgb,surfaceDeck.rgb,sun);
	  #else
	   vec3 day=mix(surfaceTint.rgb,vec3(1.),sun);
	  #endif
	  outgoingLight*=mix(day,vec3(1.),lamp);
	 }
	}
	#endif
`;
const basic=ShaderLib.basic,own='vec3 outgoingLight = reflectedLight.indirectDiffuse;',end='#include <dithering_fragment>';
inputs(basic);
basic.uniforms.surfaceTint={value:shadeTint};
basic.uniforms.surfaceDeck={value:deckSun};
basic.uniforms.surfaceWet={value:deckWet};
basic.vertexShader=`varying vec3 vAtSurface;
	#ifdef RACE_DECK
	 attribute vec3 laneMid,laneHalf,laneWay;
	 varying vec3 vLaneMid,vLaneHalf,vLaneWay;
	#endif
`+replace(basic.vertexShader,'#include <fog_vertex>',`#include <fog_vertex>
	vAtSurface=mvPosition.xyz;
	#ifdef RACE_DECK
	 vLaneMid=(modelViewMatrix*vec4(laneMid,1.)).xyz;
	 vLaneHalf=(modelViewMatrix*vec4(laneHalf,0.)).xyz;
	 vLaneWay=(modelViewMatrix*vec4(laneWay,0.)).xyz;
	#endif`);
basic.fragmentShader=`${shared}
	uniform vec4 surfaceTint,surfaceDeck;
	varying vec3 vAtSurface;
	float top3(vec3 c){return max(c.r,max(c.g,c.b));}
	float burning(vec3 paint){return smoothstep(${lampLow},${lampHigh},top3(paint));}
	#ifdef RACE_DECK
	 varying vec3 vLaneMid,vLaneHalf,vLaneWay;
	 // Where on the picture of the road this pixel looks. The flat triangles lie a little
	 // below or above the twisted road that they stand for. Follow the line of sight from
	 // one to the other, and a lane keeps its line where the banking changes. The first
	 // step comes close. The others know how far the road has turned on the way, and from
	 // the third nobody could tell a lane from a drawn line, not even from a metre up.
	 vec2 deckUv;
	 vec2 onRoad(vec2 uv){
	  // From one pixel to the next: where the middle of this piece of road runs to, and
	  // how its half width turns.
	  vec2 along=vec2(dFdx(uv.y),dFdy(uv.y));along*=LANE_PIECE/max(dot(along,along),1e-20);
	  vec3 run=dFdx(vLaneMid)*along.x+dFdy(vLaneMid)*along.y,turn=dFdx(vLaneHalf)*along.x+dFdy(vLaneHalf)*along.y;
	  vec2 go=vec2(0.);
	  float clear=0.;
	  for(int i=0;i<3;i++){
	   float x=(uv.x+go.x)*2.-1.;
	   vec3 across=vLaneHalf+turn*go.y,off=vAtSurface-vLaneMid-run*go.y-across*x,side=cross(run+turn*x,vAtSurface);
	   // The eye's height above the road at this place, times 40. Seen from its own level
	   // a road has no surface: there the correction would be as long as the road, so it
	   // fades out over the last metre.
	   float height=dot(across,side);
	   if(i==0)clear=smoothstep(4.,40.,abs(height));
	   height=height<0.?min(height,-4.):max(height,4.);
	   go=clamp(go+vec2(dot(off,side)*.5,dot(off,cross(vAtSurface,across)))/height,vec2(-.08,-1.),vec2(.08,1.));
	  }
	  // The number of the picture is too coarse to measure a short way with. Metres are not.
	  return uv+go*vec2(1.,length(run)*LANE_METRE)*clear;
	 }
	 uniform vec4 surfaceWet;
	 float soaked=0.;
	 float spot(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
	 float rise(vec2 p){
	  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
	  return mix(mix(spot(i),spot(i+vec2(1,0)),f.x),mix(spot(i+vec2(0,1)),spot(i+1.),f.x),f.y);
	 }
	#endif
`+replace(replace(replace(basic.fragmentShader,'#include <map_fragment>',`
	#ifdef RACE_DECK
	 deckUv=onRoad(vMapUv);
	 diffuseColor*=texture2D(map,deckUv);
	#else
	 #include <map_fragment>
	#endif`),own,own+lift),end,end+`
	// No picture needs the alpha of something solid. The road tells the finishing
	// passes how wet it is there.
	#ifdef RACE_DECK
	 gl_FragColor.a=1.-soaked;
	#endif`);

// At the rim of a sliver a colour is guessed from outside the triangle. It may
// come out negative, or, from a root of something negative, as no number at
// all. A canvas cuts that off by itself. A buffer that remembers more than white
// would remember this too, as a dark speck. Three's shaders end with the fog. Our
// own end with the colour space, and many of them do their fog themselves.
const cut='\n\tgl_FragColor=clamp(gl_FragColor,vec4(0.),vec4(4.,4.,4.,1.));';
ShaderChunk.fog_fragment+=cut;
ShaderChunk.colorspace_fragment+=cut;

// Lit surfaces. Each scene has one sun, and it is the first directional light.
for(const kind of ['lambert','phong','standard','physical','toon'])inputs(ShaderLib[kind]);
ShaderChunk.lights_pars_begin=shared+ShaderChunk.lights_pars_begin;
ShaderChunk.lights_fragment_begin=replace(replace(ShaderChunk.lights_fragment_begin,
 'getDirectionalLightInfo( directionalLight, directLight );',
 `getDirectionalLightInfo( directionalLight, directLight );
		#if UNROLLED_LOOP_INDEX == 0
		directLight.color*=1.+surfaceLight.y;
		if(surfaceLight.w>0.){sunSeen=mix(1.,sunshine(geometryPosition,geometryNormal),surfaceLight.w);directLight.color*=sunSeen;}
		#endif`),
 'getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal )',
 'getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal )*(1.+surfaceLight.z)');
