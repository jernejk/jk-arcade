import {Section,TAU} from './city-geometry.mjs'

const {sin,cos}=Math
export const gold='#ffbf56',ivory='#fff4b3',copper='#d66c38',ink='#271b39'
export const jade='#0e4761',mint='#76ffde',violet='#ce84ff'
const bark=['#522a35','#884435','#ac6743']
const shade=['#134341','#16634b','#419b54','#99c853']
const rock=['#3e2945','#643948','#914937','#ba6648','#db9362']

// Rings rise from the bedrock, taper inwards at a fault and end in a
// flat crown. Shared corners keep the silhouette closed at valley level.
export function mesa(b,x,y,z,r,depth,random,n=11,grass='#6f9d43'){
  const rings=[]
  for(let i=0;i<n;i++){
    const a=i*TAU/n,u=r*(.87+.15*random())*cos(a),v=r*(.87+.15*random())*sin(a)
    const scar=.41+.3*random()
    rings.push([[x+u*1.33,y-depth,z+v*1.33],[x+u*.99,y-depth*scar,z+v],
      [x+u*1.07,y-depth*(scar-.08),z+v*1.07],[x+u,y-depth*.055,z+v],[x+u*.97,y,z+v*.97]])
  }
  for(let i=0;i<n;i++){
    const a=rings[i],d=rings[(i+1)%n]
    for(let j=0;j<4;j++){
      const k=(i*3+j)%3
      b.face(j===3?'#3a703f':rock[k+(j===1?2:0)],a[j],a[j+1],d[j+1])
      b.face(j===3?'#55853e':rock[k+1],a[j],d[j+1],d[j])
    }
    b.face(grass,[x,y,z],d[4],a[4])
  }
}

// Umbrella-shaped thorn trees, with separate sunlit and shaded leaf fans.
function canopy(b,x,y,z,r,h,palette){
  const p=(i,v,t)=>[x+r*t*cos(i*TAU/6),y+h*v,z+.84*r*t*sin(i*TAU/6)]
  for(let i=0;i<6;i++){
    const a=p(i,0,1),c=p(i+1,0,1),u=p(i,.7,.68),v=p(i+1,.7,.68)
    b.face(palette[0],[x,y-h*.53,z],a,c)
    b.face(palette[1+i%2],a,u,v,c)
    b.face(palette[2+((i+1)%3===0?1:0)],[x,y+h,z],v,u)
  }
}

export function acacia(b,x,y,z,h,yaw=0,palette=shade){
  const p=(a,r,v)=>[x+h*r*cos(a+yaw),y+h*v,z+h*r*sin(a+yaw)]
  const fork=p(0,.068,.48)
  b.beam(bark[0],[x,y-h*.055,z],fork,h*.082)
  for(let j=0;j<3;j++){
    const a=j*2.27,r=.31+.097*j,lift=.91-.085*j
    const elbow=p(a,r*.62,.59),tip=p(a,r,lift)
    b.beam(bark[j%2],fork,elbow,h*.052)
    b.beam(bark[1],elbow,tip,h*.035)
    canopy(b,...tip,h*(.41+j*.043),.15*h,palette)
  }
}

export function landscape(city){
  const random=city.random
  // Interrupted ridges frame the high pass and put the shallows in a
  // valley. Keep the southern side open to the light over the delta.
  for(let k=0;k<8;k++){
    const b=new Section()
    for(let j=0;j<7;j++){
      const a=(k+j/7)*TAU/8
      const x=(1070+126*random())*cos(a),z=-122+(808+113*random())*sin(a)
      const h=(155+random()*358)*(1-.57*Math.max(0,sin(a)))
      const r=134+random()*116
      mesa(b,x,h,z,r,h+12,random,9,'#538045')
      if(j%2)mesa(b,x+16,h+r*.28,z,r*.51,r*.36,random,8)
    }
    city.place(b,0,0,0).name='Rift valley'
  }
  // Broad islands below the city and savanna. The western side remains
  // a continuous lagoon from the falls to the gallery.
  for(const [x,y,z,r,n] of [
    [-185,13,43,182,12],[79,14,33,139,6],[126,11,-366,121,8],[-155,6,-326,89,6],
    [254,12,-73,175,8],[462,11,-128,160,8],[560,10,34,161,12],
    [733,21,-72,116,9],[764,65,-279,101,8],[575,56,-496,146,6],[323,107,-510,152,9],
    [354,13,101,179,7],[195,9,366,148,8],[416,10,319,130,5],
    [56,16,494,131,9],[-224,15,290,138,8],[-833,19,-312,91,8],
    [-742,30,-126,86,12],[-475,23,-59,134,10],[-297,9,-139,127,6]
  ]){
    const b=new Section()
    mesa(b,x,y,z,r,y+10,random,17,n>8?'#999640':'#67883e')
    for(let j=0;j<n;j+=2){
      const a=j*TAU/n,u=x+.75*r*cos(a),v=z+.75*r*sin(a)
      const h=10+random()*23
      // Keep the sightline to the browsing family clear from both the
      // observation deck and the high road past the plain.
      if(u>382&&u<522&&v>-62&&v<76)continue
      if(city.free(u,v,h*.76))acacia(b,u,y,v,h,a)
    }
    city.place(b,0,0,0).name='Savanna banks'
  }
}
