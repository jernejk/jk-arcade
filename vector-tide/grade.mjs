// How the light of a scene meets the screen: darker toward the corners, then a
// soft shoulder for everything brighter than white, then the grade of the
// circuit. The same sums exist twice, once for the graphics card and once in
// plain numbers, so that tests can hold one against the other.

// Below the knee nothing changes. Above it a colour approaches full brightness
// without arriving. All three channels by one factor would keep its hue exactly,
// but glows that lie on each other would turn dark and garish. Each channel by
// itself would fade every lamp to white. A share of both looks like light, and
// only a very strong lamp whitens at its core, as a tube does.
export const knee=.8,share=.45,core=.5,strong=[2.5,8];
// Where the contrast turns: what is darker gets darker, what is lighter lighter.
export const hinge=.42;
// Between these two a colour stops being something lit and starts being a lamp.
export const lamps=[1.2,3.2];

export const grading=`
vec3 roll(vec3 c){
 float v=top(c);
 if(v<=${knee})return c;
 vec3 over=max(c-${knee},0.)/${(1-knee).toFixed(4)},each=min(c,${knee})+${(1-knee).toFixed(4)}*over*inversesqrt(over*over+1.);
 float to=top(each);
 return mix(mix(c*to/v,each,${share}),vec3(to),${core}*smoothstep(${strong[0].toFixed(1)},${strong[1].toFixed(1)},v));
}
// The tone holds the exposure, the contrast, how rich the colours are and how
// dark the corners get. The two tints belong to the dark and to the bright parts.
vec3 develop(vec3 c,vec4 tone,vec3 low,vec3 light,float corner){
 // The corners darken first: a lamp there is still a lamp.
 c*=tone.x*(1.-tone.w*corner*corner);
 float lamp=smoothstep(${lamps[0].toFixed(1)},${lamps[1].toFixed(1)},top(c));
 c=min(encode(roll(c)),1.);
 c=mix(${hinge}*pow(c/${hinge},vec3(tone.y)),1.-${(1-hinge).toFixed(4)}*pow((1.-c)/${(1-hinge).toFixed(4)},vec3(tone.y)),step(${hinge},c));
 float l=dot(c,vec3(.2126,.7152,.0722)),most=max(top(c),.0001);
 vec3 tint=mix(low,light,smoothstep(0.,1.,l)),own=c/most;own*=own;own*=own;
 // A tint colours what is lit. A vivid colour keeps its strongest part, or a warm
 // picture would turn a blue flame green, and what burns keeps its colour whole.
 tint=mix(tint,max(tint,vec3(1.)),own*(1.-min(c.r,min(c.g,c.b))/most));
 return max(mix(vec3(l),c,tone.z),0.)*mix(tint,vec3(1.),lamp);
}
`;

// A sky has far more shades than a screen. A fixed pattern, too fine and too
// faint to see, decides which of the two nearest ones a pixel gets, and hides
// the steps between them. It lies between -0.5 and 0.5.
export const grain=`
float grain(){return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;}
`;

const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
export const encode=x=>x<=.0031308?x*12.92:1.055*x**(1/2.4)-.055;
export function roll(c){
 const v=Math.max(...c);
 if(v<=knee)return [...c];
 const each=c.map(x=>{const over=Math.max(0,x-knee)/(1-knee);return Math.min(x,knee)+(1-knee)*over/Math.sqrt(over*over+1)});
 const to=Math.max(...each),white=core*smooth(...strong,v);
 return c.map((x,i)=>(x*to/v*(1-share)+each[i]*share)*(1-white)+to*white);
}
export function develop(c,{exposure,contrast,colour,edge,low,light},corner=0){
 const lit=c.map(x=>x*exposure*(1-edge*corner*corner)),lamp=smooth(...lamps,Math.max(...lit));
 const flat=roll(lit).map(x=>Math.min(1,encode(x)));
 const bent=flat.map(x=>x<hinge?hinge*(x/hinge)**contrast:1-(1-hinge)*((1-x)/(1-hinge))**contrast);
 const l=bent[0]*.2126+bent[1]*.7152+bent[2]*.0722,t=smooth(0,1,l),most=Math.max(...bent,1e-4),vivid=1-Math.min(...bent)/most;
 return bent.map((x,i)=>{
  let tint=low[i]+(light[i]-low[i])*t;
  tint+=(Math.max(tint,1)-tint)*(x/most)**4*vivid;
  return Math.max(0,l+(x-l)*colour)*(tint+(1-tint)*lamp);
 });
}
