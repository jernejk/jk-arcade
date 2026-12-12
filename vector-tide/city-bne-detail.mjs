import { Color } from './three.mjs'
import { crown,palm } from './city-bne-gardens.mjs'

// A cheap, baked curtain-wall reflection. Each corner has its own colour:
// preserve the cooler shadowed foot of a tower, with a diagonal wash of
// late light across the upper panes. No maps, reflection pass or random draws.
const blue=new Color('#262d55'), dusk=new Color('#b77e9b')
const sky=new Color('#698db0'), apricot=new Color('#ffa181')
const tint=new Color()
function glass(b,point,width,height,seed,warm,depth,near) {
  const surface=b.lights
  const pane=(corners,a,c,d,e)=>{
    const offset=surface.colors.length
    b.face('#ffffff',...corners)
    a.toArray(surface.colors,offset)
    c.toArray(surface.colors,offset+3)
    d.toArray(surface.colors,offset+6)
    e.toArray(surface.colors,offset+9)
  }
  const f=(x,y)=>point(x*width,y*height,depth)
  const haze=.5+.5*Math.sin(seed*3.82)
  const l=new Color().lerpColors(blue,sky,.14+.15*haze)
  const r=new Color().lerpColors(blue,dusk,.10+.09*haze)
  const high=new Color().lerpColors(sky,dusk,.13+.36*haze)
  const sun=new Color().lerpColors(sky,apricot,warm*(.35+.61*haze))
  const m=.41+.14*Math.cos(seed*6)
  if (!near){
    pane([f(0,0),f(0,1),f(1,1),f(1,0)],l,high,sun,r)
    return
  }
  // Stagger the reflected horizon across neighbouring faces.
  const g=f(0,m),h=f(1,m+.28)
  const shadow=new Color().lerpColors(l,sun,.44)
  pane([f(0,0),g,h,f(1,0)],l,shadow,l,r)
  pane([g,f(0,1),f(1,1),h],sun,high,tint.lerpColors(blue,dusk,.48),shadow)
  if(width<12)return
  const bays=Math.max(3,Math.round(width/5.65))
  for(let k=1;k<bays;k++){
    const u=k*width/bays
    const edge=(k%3===0)?.42:.23
    const c=k%3===0?0x9ba2b8:0x35465e
    b.face(c,point(u-edge,0,.53),point(u-edge,height,.53),point(u,height,.53),point(u,0,.53))
  }
}

export function sunlight(b,point,width,height,face,near) {
  glass(b,point,width,height,width*.47+height*.051+face*.97,face%4<2?1:.23,0,near)
}

function balcony(b,p,x,y,w,plants,deep) {
  const depth=deep?3.02:1.74,k=x+w
  // Pierced bronze fascia with a pale cap, a dark underside and returns.
  const a=p(x,y,.27),d=p(k,y,.27)
  const l=p(x,y,depth),r=p(k,y,depth)
  const ul=p(x,y+.78,depth),ur=p(k,y+.78,depth)
  b.face(0x413653,a,l,r,d)
  b.face(0xc98469,l,ul,ur,r)
  b.face(0xeba875,a,p(x,y+.78,.27),ul,l)
  b.face(0xb16d5e,r,ur,p(k,y+.78,.27),d)
  b.face(0xffd7a0,p(x,y+.78,.27),p(k,y+.78,.27),ur,ul)
  b.face('#ffd89c',ul,ur,p(k,y+.96,depth),p(x,y+.96,depth))
  if(!plants)return
  // Faceted hedges with trailing vines. The leaves spill below the sill.
  const count=Math.floor(w/2.8)
  for(let i=0;i<count;i++){
    const u=x+i*w/count,v=x+(i+1)*w/count
    const top=p((u+v)/2,y+2.18+.62*Math.sin(i*3.67+x),depth-.44)
    const left=p(u,y+.62,depth+.11),right=p(v,y+.62,depth+.16)
    const edge=p(v,y+1.66,depth-.18)
    b.face(i%3===0?0x568e52:0x3f8567,left,top,edge,right)
    b.face(i%3===0?0x547741:0x32635c,right,left,p(u+.62,y-.61-Math.cos(i*3.8),depth+.28))
    if(i%3===0)b.face(0x9bc864,top,right,p(v,y+2.43,depth+.41))
  }
}

// Planted terraces below the double-height floor. Alternate which corner
// faces the sun from tower to tower, without affecting the skyline seed.
export function officeGlass(b,width,d,y,h,sign,section,palette) {
  for(let face=0;face<4;face++){
    const w=face%2?d:width
    const side=face<2?1:-1
    const point=(s,v,r)=>face%2
      ?[side*(width*.5+r),y+v,side*(w*.5-s)]
      :[side*(s-w*.5),y+v,side*(d*.5+r)]
    const seed=face+width*.27+palette*.0001
    glass(b,point,w,h,seed,face===0||face===3?.93:.14,0,true)
    if(section!==0)continue
    if(face%2===1){
      balcony(b,point,w*.08,sign-10,w*.84,face===1,false)
    }else{
      const left=(face===0)===(Math.sin(palette)>0)
      const start=w*(left?.06:.40)
      for(let j=0;j<3;j++){
        balcony(b,point,start,sign-9.8-j*8.6,w*.53,j===0||j===2,face===0)
      }
      // The slender outer fins turn the corner, picking up a warm edge.
      for(let k=0;k<3;k++){
        const u=w*(left?.69:.08)+2.72*k
        const foot=Math.max(2,sign-29)
        const top=sign-4.01
        b.face(0x8c6b77,point(u,foot,.31),point(u,top,.31),point(u,top,1.78),point(u,foot,1.78))
        b.face(0xf1b080,point(u,foot,1.78),point(u,top,1.78),point(u+.44,top,1.78),point(u+.44,foot,1.78))
      }
    }
  }
}

// Resort podiums where the four corner towers meet the pool. The aprons
// continue the limestone rim, with steps down to the shallows.
export function poolTerrace(b,w,d,side) {
  const edge=d*.5+3.8
  b.block(0xae7061,0,26.45,0,w+7.5,1.54,d+7.5)
  b.block(0xffeaba,0,27.2,0,w+7.9,.42,d+7.9)
  for(const s of [-1,1]){
    const x=s*(w*.5+1.8)
    b.block(0xbf7358,x,27.85,side*(edge-2.6),3.8,.86,4.3)
    crown(b,x,28.5,side*(edge-2.6),2.5,1.63,2.48,0x348568,x)
    if(s===side)palm(b,x,28,side*(edge-2.6),11+Math.sin(w)*1.53,side*1.1)
    b.block(0xe0a97e,s*(w*.25+2.1),27.9,side*edge,w*.5-4,.96,.65)
    b.block(0xfdeabd,s*(w*.25+2.1),28.49,side*edge,w*.5-3.64,.15,1.01)
  }
  for(let j=0;j<3;j++)b.block(0xffd49b,0,26.77-j*.31,side*(edge+.42+j*.89),8,.67,1)
  // Striped awning with a scalloped edge.
  for(let j=0;j<9;j++){
    const pt=(k,t,drop=0)=>[w*(k/9-.5),33.6-t*1.46-drop,side*(d*.5+t*3.42)]
    const c=j%2?0x148e91:0xffe5be
    b.face(c,pt(j,0),pt(j,1),pt(j+1,1),pt(j+1,0))
    b.face(c,pt(j,1),pt(j+.5,1,.83),pt(j+1,1))
  }
}

// Both ferries shuttle back and forth. Split crests curl along the twin
// hulls in either direction. Their light mesh already moves with the boat.
export function ferryWake(b) {
  for(const side of [-1,1])for(const end of [-1,1]) {
    const edge=(j,w=0)=>[end*(18-j*3),.06+Math.sin(j*.6)*.12,side*(3.4+Math.sqrt(j)*2.24+w)]
    const crest=(color,...p)=>b.face(color,...(end===side?p:p.reverse()))
    for(let j=0;j<6;j++){
      crest('#76cfd3',edge(j),edge(j+1),edge(j+1,.64),edge(j,.81))
      crest('#fff4cd',edge(j,.85),edge(j+.68,.82),edge(j+.68,1.12),edge(j,1.2))
      crest('#60aec5',edge(j,1.86),edge(j+.52,1.97),edge(j+.52,2.35),edge(j,2.51))
    }
  }
}
