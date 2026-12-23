// The departure board of the Office of Otherwise. Every letter sits on a stack of
// flaps, and the flaps really fall: the upper leaf of the old letter drops over
// the hinge and shows the lower half of the next one. One quad, one draw.
import {DataTexture,LinearFilter,LinearMipmapLinearFilter,Mesh,NearestFilter,PlaneGeometry,ShaderMaterial} from './three.mjs';
import {clamp,glyph} from './realm-kit.mjs';
import {flareValue} from './tune.mjs';

const letters=' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·-.!?&’';
export const columns=30,remarkAt=20;
// What each line said before, what it says when you get there, and where on the
// road it turns. The last one is ours.
export const lines=[
 ['NEVER MIND','CANCELLED','ELSEWHERE','ON TIME',1.9285,1.9375],
 ['THE OTHER LEFT','FULL','LAST TUESDAY','DELAYED',1.9345,1.9435],
 ['SOMEDAY','BOARDING','HAPPILY EVER AFTER','SEE STAFF',1.9405,1.9495],
 ['PLAN B','STAND BY','THIS ROAD','FINAL CALL',1.9535,1.9635]
];
const tones={'ON TIME':1,DELAYED:2,'SEE STAFF':3,'FINAL CALL':4,CANCELLED:2,FULL:2,BOARDING:1,'STAND BY':3};
const line=(name,remark)=>(name.padEnd(remarkAt)+remark).padEnd(columns).slice(0,columns);

// Distances to the pen strokes, so a letter stays sharp up close and calm far off.
const wide=32,high=54,across=8,down=6;
let sheet;
function alphabet(){
 if(sheet)return sheet;
 const W=wide*across,H=high*down,data=new Uint8Array(W*H*4),unit=wide/4.9,spread=wide*.16;
 [...letters].forEach((c,n)=>{
  const {lines:strokes,wide:span}=glyph(c),left=(wide-span*unit)/2,foot=(high-6*unit)/2,x0=n%across*wide,y0=Math.floor(n/across)*high;
  const pairs=strokes.flatMap(l=>l.slice(1).map((b,i)=>[l[i],b].flat().map((v,j)=>(j%2?foot:left)+v*unit)));
  for(let y=0;y<high;y++)for(let x=0;x<wide;x++){
   let best=1e6;
   for(const [ax,ay,bx,by] of pairs){
    const dx=bx-ax,dy=by-ay,px=x+.5-ax,py=y+.5-ay,t=clamp((px*dx+py*dy)/(dx*dx+dy*dy||1));
    best=Math.min(best,(px-dx*t)**2+(py-dy*t)**2);
   }
   const d=Math.sqrt(best)-unit*.5,i=((y0+y)*W+x0+x)*4;
   data[i]=data[i+1]=data[i+2]=Math.round(255*clamp(.5-d/(2*spread)));data[i+3]=255;
  }
 });
 sheet=new DataTexture(data,W,H);
 sheet.magFilter=LinearFilter;sheet.minFilter=LinearMipmapLinearFilter;sheet.generateMipmaps=true;sheet.anisotropy=4;sheet.needsUpdate=true;
 return sheet;
}

export function flapBoard(parent,{width=34.8,height=8.4,x=0,y=0,z=0}={}){
 const rows=lines.length,text=new Uint8Array(columns*rows*4);
 lines.forEach(([a,aNote,b,bNote],r)=>{
  const from=line(a,aNote),to=line(b,bNote);
  for(let i=0;i<columns;i++){
   const at=((rows-1-r)*columns+i)*4;
   text[at]=Math.max(0,letters.indexOf(from[i]));text[at+1]=Math.max(0,letters.indexOf(to[i]));
   text[at+2]=i<remarkAt-1?0:tones[aNote]??0;text[at+3]=i<remarkAt-1?0:tones[bNote]??0;
  }
 });
 const words=new DataTexture(text,columns,rows);words.magFilter=words.minFilter=NearestFilter;words.needsUpdate=true;
 const turned={value:new Float32Array(rows)},call={value:0};
 const material=new ShaderMaterial({uniforms:{words:{value:words},alphabet:{value:alphabet()},turned,call,flare:flareValue},
  vertexShader:'varying vec2 spot;void main(){spot=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`
   varying vec2 spot;
   uniform sampler2D alphabet;uniform highp sampler2D words;
   uniform float turned[${rows}],call,flare;
   float dice(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*9173.7);}
   vec3 tone(float n){return n<.5?vec3(1.,.88,.66):n<1.5?vec3(.55,1.,.78):n<2.5?vec3(1.,.62,.2):n<3.5?vec3(.62,.78,1.):vec3(1.,.95,.86);}
   void main(){
    vec2 grid=spot*vec2(${columns}.,${rows}.),cell=floor(grid),q=grid-cell;
    vec4 word=floor(texelFetch(words,ivec2(cell),0)*255.+.5);
    int row=${rows-1}-int(cell.y);
    float go=row==0?turned[0]:row==1?turned[1]:row==2?turned[2]:turned[3];
    // Each stack starts a little after its neighbour and passes a few letters.
    float stops=3.+floor(dice(cell)*4.),f=clamp(go*1.5-cell.x/${columns}.*.5,0.,1.)*stops,step1=min(floor(f),stops),w=smoothstep(0.,1.,f-step1);
    bool same=word.x==word.y&&word.x<.5;
    float now=step1<.5?word.x:step1>=stops?word.y:1.+floor(dice(cell+step1*7.)*26.);
    float then=step1+1.>=stops?word.y:1.+floor(dice(cell+(step1+1.)*7.)*26.);
    if(same){now=0.;then=0.;}
    // The gap between two flaps, then the hinge in the middle.
    vec2 edge=vec2(.055,.045),in1=(q-edge)/(1.-2.*edge);
    vec2 soft=max(fwidth(grid)*.7,vec2(.012));
    float leaf=smoothstep(0.,soft.x,q.x-edge.x)*smoothstep(0.,soft.x,1.-edge.x-q.x)*smoothstep(0.,soft.y,q.y-edge.y)*smoothstep(0.,soft.y,1.-edge.y-q.y);
    float y=clamp(in1.y,0.,1.)*2.-1.,c=cos(w*3.14159),code=y>0.?then:now,v=in1.y,light=y>0.?1.12:.86;
    if(y>0.&&y<c){code=now;v=.5+.5*y/max(c,.02);light=mix(.45,1.12,c);}
    if(y<=0.&&c<0.&&y>c){code=then;v=.5+.5*y/max(-c,.02);light=mix(1.5,.86,-c);}
    float hinge=1.-.55*(1.-smoothstep(0.,max(soft.y*1.5,.02),abs(y)));
    vec2 size=vec2(${across}.,${down}.),at=(vec2(mod(code,${across}.),floor(code/${across}.))+clamp(vec2(in1.x,v),.02,.98))/size;
    float d=textureGrad(alphabet,at,dFdx(grid)/size,dFdy(grid)/size).r,a=clamp(fwidth(grid.y)*1.7,.05,.42);
    float ink=smoothstep(.5-a,.5+a,d);
    float note=step1>=stops?word.w:word.z,last=step(3.5,note);
    // Ours is printed the other way round and breathes, slowly.
    vec3 paper=mix(vec3(.016,.022,.05),vec3(.62,.075,.03)*(.8+.35*call),last)*light;
    vec3 colour=mix(paper,tone(note)*(.72+.28*light),ink)*hinge;
    colour=mix(vec3(.004,.006,.014),colour,leaf);
    gl_FragColor=vec4(colour*flare,1.);
    #include <colorspace_fragment>
   }`});
 const mesh=new Mesh(new PlaneGeometry(width,height),material);
 mesh.name='Departures';mesh.position.set(x,y,z);parent.add(mesh);
 material.addEventListener('dispose',()=>words.dispose());
 return (p,t)=>{
  // Without motion a line has either turned or it has not.
  lines.forEach(([,,,,from,to],r)=>{const u=clamp((p-from)/(to-from));turned.value[r]=t===0?Math.round(u):u});
  call.value=t===0?.5:.5+.5*Math.sin(t*3.2);
 };
}
