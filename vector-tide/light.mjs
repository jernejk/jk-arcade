// Light that every surface of the game shares. The scenery comes from some
// forty modules that all use Three's plain materials, so what they have in
// common is added once, to the shaders of those materials. With the values
// below at rest each surface looks exactly as it did before: Low and Saver
// never change them.
import {ShaderChunk,ShaderLib} from './three.mjs';

// Shaders keep these very arrays, so one assignment reaches all materials.
// lamps: how much brighter than its paint a self-lit surface burns.
export const light=new Float32Array([1,1,1,0]);
export const LAMPS=0;

// A self-lit colour is a lamp when it is pale or vivid. Dark paint is a wall at
// night or an unlit pane. Burning it as well would lay a grey film on the city.
export const lampLow=.13,lampHigh=.56;
export function burning(value){
 const t=Math.max(0,Math.min(1,(value-lampLow)/(lampHigh-lampLow)));
 return t*t*(3-2*t);
}

const burn=`
uniform vec4 surfaceLight;
float top3(vec3 c){return max(c.r,max(c.g,c.b));}
float burning(vec3 paint){return smoothstep(${lampLow},${lampHigh},top3(paint));}
`;
// A material may already carry the shared glow colour of tune.mjs. Take it out
// first, so that a lamp burns the same whichever way it was lit.
const lift=`
 #ifdef RACE_DECK
 {
  // Only the neon set into the deck burns. The grain and the painted lines are
  // grey: they lie on the road and must stay as quiet as it is. The define says
  // how much vivid paint counts as neon: a road that is a rainbow is a road.
  float vivid=top3(outgoingLight);
  vivid=vivid>0.?1.-min(outgoingLight.r,min(outgoingLight.g,outgoingLight.b))/vivid:0.;
  outgoingLight*=mix(1.,surfaceLight.x,RACE_DECK*burning(outgoingLight)*smoothstep(.45,.75,vivid));
 }
 #elif defined(OPAQUE)
 {
  float heat=top3(diffuse);
  vec3 paint=outgoingLight/max(1.,heat);
  heat=max(heat,surfaceLight.x);
  #ifdef USE_MAP
   // A sign with a dark ground is a light box. A pale one is paper: it is read
   // by the light that falls on it, and would only turn white.
   heat=mix(heat,1.,smoothstep(.1,.32,dot(textureLod(map,vec2(.5),16.).rgb,vec3(.3,.5,.2))));
  #endif
  outgoingLight=paint*mix(1.,heat,burning(paint));
 }
 #endif
`;

const own='vec3 outgoingLight = reflectedLight.indirectDiffuse;';
const basic=ShaderLib.basic;
if(!basic.fragmentShader.includes(own))throw Error('The self-lit shader has changed');
basic.uniforms.surfaceLight={value:light};
basic.fragmentShader=burn+basic.fragmentShader.replace(own,own+lift);
void ShaderChunk;
