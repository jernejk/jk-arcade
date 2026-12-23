// Sparks, embers and chips that have weight. They live in road coordinates:
// metres along the lap, across the deck and above it. That way they follow a
// bend, slide off a bank and bounce where the deck really is.
import { Color, Vector3 } from './three.mjs'
import { wrap } from './tracks.mjs'
import { follow, frame, hash } from './fx-road.mjs'
import { kinds } from './fx-darts.mjs'

const gravity=19
export const display=hex=>new Color(hex).convertLinearToSRGB()
// What a particle is made of. It cools from `hot` to `cool` during its life.
//   weight, bounce and drag   how it falls, jumps and slows down
//   blur                      seconds of flight that one streak shows
export function matter(hot,cool,{weight=1,bounce=.46,drag=1.3,blur=.020,kind=kinds.streak,solid=.25,heat=.8}={}) {
  return {hot:display(hot),cool:display(cool),weight,bounce,drag,blur,kind,solid,heat}
}

export function sparks(road,layer,capacity=280) {
  const place=follow(road),f=frame(),tail=new Vector3(),tone=new Color()
  const pool=Array.from({length:capacity},()=>({
    s:0,x:0,h:0,vs:0,vx:0,vh:0,ttl:0,life:1,width:0,turn:0,of:null
  }))
  let next=0,seed=1
  // A repeatable stream of numbers for whoever throws sparks.
  const roll=(lo=0,hi=1)=>lo+(hi-lo)*hash(seed=seed+1|0)
  function emit(of,s,x,h,vs,vx,vh,life,width) {
    const q=pool[next];next=(next+1)%capacity
    q.of=of;q.s=wrap(s,road.length);q.x=x;q.h=h;q.vs=vs;q.vx=vx;q.vh=vh
    q.ttl=q.life=life;q.width=width;q.turn=hash(seed^next)*6.3
  }
  // `passed` is simulation time. Zero leaves every spark hanging in the air.
  // A magnet ({ s, x, h, power }) bends whatever flies near it.
  function update(passed,magnet) {
    if (passed<=0) return
    for (const q of pool) {
      if (q.ttl<=0) continue
      q.ttl-=passed
      if (q.ttl<=0) continue
      const {weight,bounce,drag}=q.of,air=Math.exp(-drag*passed)
      if (magnet.power>0) {
        let ds=magnet.s-q.s
        ds-=Math.round(ds/road.length)*road.length
        const pull=magnet.power*passed*(1-Math.abs(ds)/12)
        if (pull>0) {
          q.vx+=(magnet.x-q.x)*22*pull
          q.vh+=(magnet.h-q.h)*22*pull
          q.vs+=ds*12*pull
        }
      }
      q.vs*=air;q.vx*=air
      q.vh-=gravity*weight*passed
      q.s+=q.vs*passed;q.x+=q.vx*passed;q.h+=q.vh*passed
      if (q.h<.03&&q.vh<0) {
        q.h=.03-(q.h-.03)*bounce
        q.vh*=-bounce;q.vs*=.86;q.vx*=.74
        q.turn+=1.9
      }
    }
  }
  // Streaks lie along the flight as the chase camera sees it: `pace` is how
  // fast that camera moves.
  function draw(pace) {
    for (const q of pool) {
      if (q.ttl<=0) continue
      const {of}=q,left=q.ttl/q.life
      place(f,q.s,q.x,q.h)
      tone.copy(of.cool).lerp(of.hot,left*left)
      const alpha=Math.min(1,left*2.2)
      if (of.kind===kinds.shard||of.kind===kinds.glint) {
        // Chips tumble: the turn shows as a changing length and lean. They get
        // smaller at the end, because a chip you can see through looks like dust.
        const a=q.turn+(q.life-q.ttl)*13,w=q.width*Math.min(1,left*2.4),flip=w*(.3+.7*Math.abs(Math.sin(a*.83+q.turn)))
        tail.copy(f.p).addScaledVector(f.right,Math.cos(a)*w*1.5).addScaledVector(f.up,Math.sin(a)*w*1.5)
        layer.dart(f.p,tail,flip,flip,tone,1,1,of.kind,of.solid,of.heat*left)
        continue
      }
      const reach=of.blur*(.35+.65*left)
      tail.copy(f.p).addScaledVector(f.dir,-(q.vs-pace*.8)*reach)
        .addScaledVector(f.right,-q.vx*reach).addScaledVector(f.up,-q.vh*reach)
      layer.dart(f.p,tail,q.width,q.width*.25,tone,alpha,alpha*.12,of.kind,of.solid,of.heat*left)
    }
  }
  function clear() {for (const q of pool) q.ttl=0}
  return {emit,update,draw,roll,clear,pool}
}
