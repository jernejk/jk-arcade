// The feeling of speed. Marks on the deck, lines of air at the edges and motes
// all hang still in the world, so they pass at exactly the pace of the ship.
// Speed only makes them longer and brighter. None of them crosses the racing line.
import { follow, frame, hash, smooth } from './fx-road.mjs'
import { kinds } from './fx-darts.mjs'
import { display } from './fx-sparks.mjs'
import { tune } from './tune.mjs'

const air=display('#dcf3ff'), deckLight=display('#b9dcff')

export function speedLines(road,layer) {
  const place=follow(road),f=frame(),g=frame(),hue=deckLight.clone()
  // `eye` is where the camera hangs along the lap, `pace` how much of it all to show.
  function marks(me,eye,pace,heat,burn) {
    const cell=4.4,half=road.widths[road.index(me.s)]*.5-.9
    hue.copy(deckLight).lerp(burn,.85*heat)
    const reach=.5+me.speed*(.017+.020*heat)
    for (let c=Math.floor((eye+1)/cell);c<(eye+40)/cell;c++) for (let j=0;j<3;j++) {
      const n=c*3+j,x=(hash(n)*2-1)*half,off=Math.abs(x-me.x)
      if (off<1.9) continue
      const s=(c+hash(n+9001))*cell,ahead=s-eye
      const alpha=pace*smooth(40,24,ahead)*smooth(1.9,3.6,off)*(.22+.48*hash(n+77)+.45*heat)
      place(f,s,x,.06);place(g,s-reach*(.6+.8*hash(n+31)),x,.06)
      layer.dart(f.p,g.p,.026+.028*hash(n+5)+.02*heat,.010,hue,alpha,0,kinds.streak,.3,.2)
    }
  }
  function wind(me,eye,pace,heat,burn) {
    const cell=6.2,sway=me.vx/Math.max(24,me.speed)*1.7,count=tune.crowd<.7?2:4
    hue.copy(air).lerp(burn,.55*heat)
    const reach=me.speed*(.036+.030*heat)
    for (let c=Math.floor(eye/cell);c<(eye+31)/cell;c++) for (let j=0;j<count;j++) {
      const n=c*4+j+5000,side=j%2?1:-1
      const s=(c+hash(n))*cell,ahead=s-eye
      const x=me.x*.86+side*(4.1+6.4*hash(n+13)),h=.7+5.3*hash(n+29)
      const alpha=pace*smooth(29,15,ahead)*(.26+.42*hash(n+3)+.42*heat)
      place(f,s,x,h);place(g,s+reach*(.7+.6*hash(n+17)),x+sway*reach,h)
      layer.dart(f.p,g.p,.014+.014*hash(n+7)+.010*heat,.005,hue,alpha,0,kinds.streak,.3,.3)
    }
  }
  function motes(me,eye,pace) {
    const cell=3.1,count=tune.crowd<.7?1:2,reach=.03+me.speed*.0105,sway=me.vx/Math.max(24,me.speed)
    for (let c=Math.floor((eye+1)/cell);c<(eye+34)/cell;c++) for (let j=0;j<count;j++) {
      const n=c*2+j+90000
      let x=(hash(n)*2-1)*9.5,h=.25+4.2*hash(n+11)*hash(n+12)
      // Leave the view down the racing line free.
      if (Math.abs(x-me.x)<2.5) x=me.x+(x<me.x?-1:1)*(2.5+Math.abs(x-me.x)*.8)
      const s=(c+hash(n+23))*cell,ahead=s-eye
      const alpha=(.16+.44*pace)*smooth(33,20,ahead)*smooth(3,14,me.speed)*(.5+.5*hash(n+41))
      place(f,s,x,h);place(g,s+reach,x+sway*reach,h)
      const w=.013+.013*hash(n+51)
      layer.dart(f.p,g.p,w,w*.6,air,alpha,alpha*.35,kinds.streak,.35,.5)
    }
  }
  // The kick of a boost throws lines past the lens, around the ship.
  function kick(me,age,force,burn) {
    if (age<0||age>.72) return
    hue.copy(air).lerp(burn,.62)
    for (let i=0;i<26;i++) {
      const u=age*1.75+hash(i+700)*.62-.12
      if (u<=0||u>=1) continue
      const a=i*2.39996,r=2.5+2.6*hash(i+40),h=1.7+Math.sin(a)*r*.92
      if (h<.12) continue
      const s=me.s+17-33*u*u-6*u,x=me.x+Math.cos(a)*r*1.35
      const reach=3.2+8*u,alpha=force*Math.sin(Math.PI*u)**.7*(1-age/.72)**.7
      place(f,s,x,h);place(g,s+reach,me.x+(x-me.x)*.94,h)
      layer.dart(f.p,g.p,.045,.008,hue,alpha,0,kinds.streak,.3,.8)
    }
  }
  // In a rival's wake the air closes to a tunnel. It opens around your ship.
  function tunnel(me,rival,gap,power,color,now) {
    const count=tune.crowd<.7?18:30
    for (let i=0;i<count;i++) {
      const u=(now*(.95+.25*hash(i+3))+hash(i+60))%1
      const from=gap-1.5,ds=from-(from+6.5)*u,open=smooth(from*.55,-1,ds)
      const a=i*2.39996+u*1.9,r=1.05+1.35*open,h=1.25+Math.sin(a)*r*.86
      if (h<.10) continue
      const q=Math.max(0,Math.min(1,ds/gap)),x=me.x+(rival.x-me.x)*q
      const reach=2.2+3.4*open,alpha=power*Math.sin(Math.PI*u)**.6*(.50+.45*hash(i+8))
      hue.copy(air).lerp(color,.85-.55*open)
      place(f,me.s+ds,x+Math.cos(a)*r*1.2,h);place(g,me.s+ds+reach,x+Math.cos(a-.22)*r*1.12,1.25+Math.sin(a-.22)*r*.80)
      layer.dart(f.p,g.p,.030+.014*open,.010,hue,alpha,0,kinds.streak,.3,.5)
    }
  }
  return {marks,wind,motes,kick,tunnel}
}
