import { TAU, sides } from './city-geometry.mjs'

// Stagger two rings around an asymmetric crown. The sun catches the angled
// facets over the dark underside, leaving the branches legible from the road.
export function crown(b,x,y,z,w,h,d,leaf,phase=0) {
  const pt=(a,r,v)=>[x+w*r*Math.cos(a),y+h*v,z+d*r*Math.sin(a)]
  const top=pt(phase,.24,1),root=[x,y-h*.8,z]
  for(let i=0;i<7;i++) {
    const a=phase+i*TAU/7, half=TAU/14
    const l=pt(a,1,-.24), m=pt(a+half,.78,.56), r=pt(a+half*2,1,-.24)
    b.face(leaf,root,l,r)
    b.face(leaf,l,m,r)
    b.face(leaf,m,pt(a+half*3,.78,.56),r)
    b.face(leaf,top,pt(a+half*3,.78,.56),m)
  }
}

export function palm(b,x,y,z,h,a,scale=1) {
  const dx=Math.sin(a)*h*.16,dz=Math.cos(a)*h*.16
  const top=[x+dx,y+h,z+dz]
  const mid=[x+dx*.74,y+h*.43,z+dz*.74]
  b.beam(0x875b55,[x,y-.4,z],mid,h*.061)
  b.beam(0x996559,mid,top,h*.047)
  for(let i=0;i<11;i++) {
    const high=i%2===0
    const ang=a+i*TAU/11, c=Math.cos(ang),s=Math.sin(ang)
    const r=scale*h*(high?.32:.46)
    const point=(u,v,w=0)=>[top[0]+r*(c*u-s*w),top[1]+r*v,top[2]+r*(s*u+c*w)]
    const m=point(.55,high?.37:.17), l=point(.4,high?.28:.09,-.18)
    const f=point(1,high?.05:-.39), rgt=point(.52,high?.27:.06,.15)
    const color=[0x20846e,0x2a9669,0x5cb34e,0x306f58][i%4]
    b.face(color,top,m,l)
    b.face(color,top,rgt,m)
    b.face(color,m,f,l)
    b.face(color,m,rgt,f)
  }
  for(const t of sides) b.drum(0x986136,top[0]+.46*t,top[1]-1.2,top[2],.52,.4,.86,5)
}

// Hand-cut letters for wayfinding and small rooftop easter eggs. A continuous
// row of lit pixels costs just two triangles, with no font or texture load.
const cuts={
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',
 E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',H:'1111111f111111',
 I:'0e04040404040e',J:'0702020202120c',K:'11121418141211',L:'1010101010101f',
 M:'111b1515111111',N:'11191513111111',O:'0e11111111110e',P:'1e11111e101010',
 Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',
 U:'1111111111110e',V:'11111111110a04',W:'11111115151b11',X:'11110a040a1111',
 Y:'11110a04040404',Z:'1f01020408101f'
}
export function type(b,text,x,y,z,scale,color,depth=0,side=0x684575) {
  const start=x-(text.length*6-1)*scale*.5
  for(let i=0;i<text.length;i++) {
    const glyph=cuts[text[i]]
    if (!glyph) continue
    const ink=Array.isArray(color)?color[i%color.length]:color
    for(let j=0;j<7;j++) {
      const row=parseInt(glyph.slice(j*2,j*2+2),16)
      const v=y+(3.5-j)*scale
      for(let k=0;k<5;k++) {
        if(!(row & (16>>k))) continue
        const l=start+(i*6+k)*scale
        while (k<4 && row & (8>>k)) k++
        const r=start+(i*6+k+1)*scale
        if (depth) b.block(Array.isArray(side)?side[i%side.length]:side,(l+r)/2,v-scale/2,z-depth/2,r-l,scale,depth)
        const front=depth?z+.18:z+.045
        b.face(ink,[l,v,front],[l,v-scale,front],[r,v-scale,front],[r,v,front])
      }
    }
  }
}
