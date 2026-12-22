// Pixel boards that move: LED walls, flip-dot boards, news tickers and dance
// floors. Every board of the circuit shares one draw and one small sheet of
// palette numbers, drawn here by hand, so nothing is loaded and a test can read it.
//
//   const boards=screens(ctx.group)
//   boards.add({at:[x,y,z],yaw,w:12,h:6,art:book(48,24,8,(g,f)=>g.text('HI',4,8,'#ff4e9c')),seconds:.4})
//   boards.add({at,yaw,w:20,h:2,mode:'ticker',art:strip('NEXT RACE: NOW','#ffcf4a'),speed:14})
//   boards.finish(); boards.tick(time)
//
// Modes: `led` turns the pages of a book, `flip` does it dot by dot like the old
// departure boards, `ticker` runs one long line past, `floor` lights random tiles.
import * as T from './three.mjs'
import { glow } from './tune.mjs'

// Five by seven dots, one row in two digits.
const cuts={
  A:'0e11111f111111',B:'1e11111e11111e',C:'0e11101010110e',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0e11101711110f',
  H:'1111111f111111',I:'0e04040404040e',J:'0702020202120c',K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191513111111',
  O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',
  V:'11111111110a04',W:'11111115151b11',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',
  0:'0e11131519110e',1:'040c040404040e',2:'0e11010204081f',3:'1f02040201110e',4:'02060a121f0202',5:'1f101e0101110e',6:'0608101e11110e',
  7:'1f010204080808',8:'0e11110e11110e',9:'0e11110f01020c','.':'00000000000c0c',',':'000000000c0408','!':'04040404040004','?':'0e110102040004',
  "'":'0c040800000000','-':'0000000e000000','+':'0004041f040400',':':'000c0c000c0c00','/':'01010204081010','&':'0c12140815120d','%':'18190204081303',
  '(':'02040808080402',')':'08040202020408','=':'00001f001f0000','#':'0a0a1f0a1f0a0a','*':'0004150e150400','>':'08040201020408','<':'02040810080402',
  '~':'000a1f1f0e0400'   // a heart
}
const glyphs=new Map()
export function glyph(sign) {
  if(!glyphs.has(sign)) {
    const rows=(cuts[sign]??'').match(/../g)?.map(row=>parseInt(row,16))??[0,0,0,0,0,0,0], used=rows.reduce((all,row)=>all|row,0)
    // Thin letters take less room, as in any good typeface.
    let left=0, right=4
    while(left<4&&!(used&16>>left))left++
    while(right>left&&!(used&16>>right))right--
    glyphs.set(sign,used?{rows,left,wide:right-left+1}:{rows,left:0,wide:2})
  }
  return glyphs.get(sign)
}
export const measure=text=>[...text].reduce((sum,sign)=>sum+glyph(sign).wide+1,-1)

// The same letters as bricks of light, for a sign with some depth. One dot is
// w by h metres, the rows are shaded from the top down, and `back` colours the
// sides. `both` gives the word a second face that reads from behind.
const sunset=['#fff8cf','#fff09a','#ffe063','#ffc94a','#ffa64a','#ff7f58','#ff5f86']
export function pixelWord(s,text,x,y,z,w,h,d,colors=sunset,back='#a3246a',both=false) {
  const start=x-measure(text)*w/2, end=x*2-start
  x=start
  for(const sign of text) {
    const {rows,left,wide}=glyph(sign)
    rows.forEach((row,j)=>{
      const color=typeof colors==='string'?colors:colors[j]
      for(let i=0;i<wide;i++) {
        if(!(row&16>>left+i))continue
        let n=1
        while(i+n<wide&&row&16>>left+i+n)n++
        const l=x+i*w, r=l+n*w, t=y+(3.5-j)*h, b=t-h
        s.quad(color,l,b,z+d,r,b,z+d,r,t,z+d,l,t,z+d)
        if(both)s.quad(color,start+end-l,b,z-.01,start+end-r,b,z-.01,start+end-r,t,z-.01,start+end-l,t,z-.01)
        else {
          s.quad(back,l,b,z,r,b,z,r,b,z+d,l,b,z+d)
          s.quad(back,l,t,z+d,r,t,z+d,r,t,z,l,t,z)
          s.quad(back,r,b,z+d,r,b,z,r,t,z,r,t,z+d)
          s.quad(back,l,b,z,l,b,z+d,l,t,z+d,l,t,z)
        }
        i+=n-1
      }
    })
    x+=(wide+1)*w
  }
}

const wide=512, inks=[[0,0,0]], known=new Map([['#000000',0]])
function ink(color) {
  if(!known.has(color)) { known.set(color,inks.length); inks.push(new T.Color(color).toArray()) }
  return known.get(color)
}

class Page {
  constructor(w,h) { this.w=w; this.h=h; this.dots=new Uint8Array(w*h) }
  dot(x,y,color) { if(x>=0&&y>=0&&x<this.w&&y<this.h)this.dots[Math.floor(y)*this.w+Math.floor(x)]=ink(color) }
  fill(x,y,w,h,color) {
    const c=ink(color)
    for(let j=Math.max(0,y|0);j<Math.min(this.h,(y|0)+h);j++)for(let i=Math.max(0,x|0);i<Math.min(this.w,(x|0)+w);i++)this.dots[j*this.w+i]=c
  }
  text(words,x,y,color,size=1) {
    if(x==='middle')x=Math.floor((this.w-measure(words)*size)/2)
    for(const sign of words) {
      const {rows,left,wide}=glyph(sign)
      rows.forEach((row,j)=>{ for(let i=0;i<wide;i++)if(row&16>>left+i)this.fill(x+i*size,y+j*size,size,size,color) })
      x+=(wide+1)*size
    }
    return x
  }
  // A little picture: one letter a dot, `inks` gives the letters their colour.
  sprite(rows,x,y,inks,flip=false) {
    rows.forEach((row,j)=>{ for(let i=0;i<row.length;i++) { const c=inks[row[flip?row.length-1-i:i]]; if(c)this.dot((x|0)+i,(y|0)+j,c) } })
  }
}
// A flip-book of `frames` pages.
export function book(w,h,frames,draw) {
  return {w,h,frames,pages:Array.from({length:frames},(_,f)=>{ const page=new Page(w,h); draw(page,f); return page })}
}
// A floor of w by h tiles that light up at random in one of the colours. Name a
// colour twice and it comes up twice as often.
export function floor(colors,w,h) {
  const page=new Page(colors.length,1)
  colors.forEach((color,i)=>page.dot(i,0,color))
  return {w,h,frames:colors.length,pages:[page]}
}
// One long line for a ticker, as [words, colour] pairs or plain words.
export function strip(parts,color='#ffcf4a',h=9) {
  const list=typeof parts==='string'?[[parts,color]]:parts
  const page=new Page(list.reduce((sum,[words])=>sum+measure(words)+7,0),h)
  let x=2
  for(const [words,tint=color] of list)x=page.text(words,x,(h-7)/2|0,tint)+5
  return {w:page.w,h,frames:1,pages:[page]}
}

const modes={led:0,ticker:1,flip:2,floor:3}
export function screens(parent,{name='Screens'}={}) {
  const list=[], tick={value:0}
  let height=0
  return {
    add({at,yaw=0,pitch=0,w,h,frame,art,mode='led',seconds=.25,phase=0,speed=12,view}) {
      // Pages lie side by side on the sheet and start a new row when it is full.
      const kind=modes[mode], row=kind===1?1:Math.max(1,Math.floor(wide/art.w)), rows=kind===1?Math.ceil(art.w/wide):Math.ceil(art.frames/row)
      list.push({at,yaw,pitch,w,h,matrix:frame?.isObject3D?frame.matrix:frame,art,row,y:height,
        cell:[height,kind===1?(view??Math.round(w/h*art.h)):art.w,art.h,kind===1?art.w:row],run:[kind,art.frames,kind===1?speed:seconds,phase]})
      height+=rows*art.h
    },
    finish() {
      const data=new Uint8Array(wide*Math.max(1,height))
      // A long ticker line wraps onto the next rows of the sheet. Pages lie side by side.
      for(const {art,row,y,run} of list)art.pages.forEach((page,f)=>{
        for(let j=0;j<page.h;j++) {
          const from=j*page.w
          if(run[0]!==1)data.set(page.dots.subarray(from,from+page.w),(y+Math.floor(f/row)*art.h+j)*wide+f%row*art.w)
          else for(let i=0;i<page.w;i+=wide)data.set(page.dots.subarray(from+i,from+Math.min(page.w,i+wide)),(y+i/wide*art.h+j)*wide)
        }
      })
      const sheet=new T.DataTexture(data,wide,Math.max(1,height),T.RedFormat,T.UnsignedByteType)
      sheet.unpackAlignment=1
      sheet.needsUpdate=true
      const tones=new Float32Array(256*4)
      inks.forEach((rgb,i)=>tones.set(rgb,i*4))
      const colors=new T.DataTexture(tones,256,1,T.RGBAFormat,T.FloatType)
      colors.needsUpdate=true

      const xyz=[],cell=[],run=[],uv=[],ids=[],p=new T.Vector3()
      for(const board of list) {
        const {at:[x,y,z],yaw,pitch,w,h,matrix}=board, c=Math.cos(yaw), s=Math.sin(yaw), up=Math.cos(pitch), lean=Math.sin(pitch), first=xyz.length/3
        for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
          p.set(x+i*w*.5*c+j*h*.5*lean*s,y+j*h*.5*up,z-i*w*.5*s+j*h*.5*lean*c)
          if(matrix)p.applyMatrix4(matrix)
          xyz.push(p.x,p.y,p.z)
          uv.push(.5+i*.5,.5-j*.5)
          cell.push(...board.cell)
          run.push(...board.run)
        }
        ids.push(first,first+1,first+2,first,first+2,first+3)
      }
      const geometry=new T.BufferGeometry().setIndex(ids)
      geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
      geometry.setAttribute('spot',new T.Float32BufferAttribute(uv,2))
      geometry.setAttribute('cell',new T.Float32BufferAttribute(cell,4))
      geometry.setAttribute('run',new T.Float32BufferAttribute(run,4))
      const material=new T.MeshBasicMaterial()
      material.color=glow
      material.sheet=sheet
      material.tones=colors
      material.onBeforeCompile=shader=>{
        Object.assign(shader.uniforms,{sheet:{value:sheet},tones:{value:colors},tick})
        shader.vertexShader=shader.vertexShader
          .replace('void main() {','attribute vec2 spot;attribute vec4 cell,run;\nvarying vec2 vSpot;flat varying vec4 vCell,vRun;\nvoid main() {\n vSpot=spot;vCell=cell;vRun=run;')
        shader.fragmentShader=shader.fragmentShader
          .replace('void main() {',`
uniform highp sampler2D sheet,tones;uniform float tick;
varying vec2 vSpot;flat varying vec4 vCell,vRun;
#ifdef LAMP_SHARE
 // shine.mjs asks every lamp how much of its heat it wants. A dot is small and
 // stands in a word: at full heat the letters would run together.
 float lampShare=.5;
#endif
int inkAt(int x,int y){return int(texelFetch(sheet,ivec2(x,y),0).r*255.+.5);}
int pageAt(ivec2 at,int page){int row=int(vCell.w+.5);return inkAt(page%row*int(vCell.y+.5)+at.x,int(vCell.x+.5)+page/row*int(vCell.z+.5)+at.y);}
vec3 toneOf(int i){return texelFetch(tones,ivec2(i,0),0).rgb;}
float chance(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
void main() {`)
          .replace('#include <color_fragment>',`
 vec2 size=vCell.yz,at=clamp(vSpot,.0001,.9999)*size;
 ivec2 dotAt=ivec2(at);vec2 inside=fract(at)-.5;
 // Far away the single dots melt together instead of shimmering.
 float blur=clamp(max(fwidth(vSpot.x)*size.x,fwidth(vSpot.y)*size.y)*2.2-.3,0.,1.);
 float square=1.-smoothstep(.34,.5,max(abs(inside.x),abs(inside.y)));
 vec3 lamp;
 if(vRun.x<.5){
  lamp=toneOf(pageAt(dotAt,int(mod(floor(tick/vRun.z+vRun.w),vRun.y))));
  lamp*=mix(.14+.86*square,.8,blur);
 }else if(vRun.x<1.5){
  int x=int(mod(floor(at.x)+floor(tick*vRun.z),vCell.w));
  lamp=toneOf(inkAt(x%${wide},int(vCell.x+.5)+x/${wide}*int(vCell.z+.5)+dotAt.y));
  lamp*=mix(.14+.86*square,.8,blur);
 }else if(vRun.x<2.5){
  float turn=tick/vRun.z+vRun.w,age=fract(turn)*vRun.z;
  int page=int(mod(floor(turn),vRun.y)),old=int(mod(floor(turn)-1.,vRun.y));
  float flip=clamp((age-at.x/size.x*1.1-chance(floor(at))*.22)*4.,0.,1.);
  int was=pageAt(dotAt,old),now=pageAt(dotAt,page);
  float open=was==now?1.:max(.1,abs(cos(flip*3.14159)));
  float disc=1.-smoothstep(.4,.48,length(inside/vec2(1.,open)));
  int side=flip<.5?was:now;
  vec3 face=side==0?vec3(.03,.028,.035):toneOf(side);
  lamp=mix(vec3(.006),face,mix(disc,.72,blur));
 }else{
  float turn=tick*.8+vRun.w,fade=smoothstep(.55,1.,fract(turn));
  vec2 tile=floor(at);
  int count=int(vRun.y);
  int a=int(chance(tile+floor(turn)*7.31)*vRun.y),b=int(chance(tile+(floor(turn)+1.)*7.31)*vRun.y);
  lamp=mix(toneOf(inkAt(min(a,count-1),int(vCell.x+.5))),toneOf(inkAt(min(b,count-1),int(vCell.x+.5))),fade);
  lamp*=mix(.25+.75*square,.85,blur);
 }
 diffuseColor.rgb*=lamp;`)
      }
      material.customProgramCacheKey=()=>'valley-screens'
      const mesh=new T.Mesh(geometry,material)
      mesh.name=name
      mesh.userData.dynamic=true
      parent.add(mesh)
      return mesh
    },
    tick(time) { tick.value=time }
  }
}
