import {Group} from './three.mjs'
import {band} from './festival-mb-band.mjs'
import {vineyard,parade} from './festival-mb-parade.mjs'
import {sky} from './festival-mb-sky.mjs'

export const shots=[
  {title:'A duet on Lent',hint:'The bellows breathe under the Old Vine.',
   eye:[-54,13,-174],end:[-30,19,-175],look:[-44,14,-205],fov:42,portraitFov:61},
  {title:'One for the starling',hint:'The klopotec lost this round. Check the beak.',
   eye:[-141,71,331],end:[-144,73,359],look:[-202,70,343],fov:46,portraitFov:61},
  {title:'Golden Fox parade',hint:'A lantern from Pohorje leads the procession.',
   eye:[-74,19,-105],end:[-73,28,-132],look:[-26,33,-122],fov:42,portraitFov:63},
  {title:'The Drava in stitches',hint:'The last bunch ripens above Stari most.',
   eye:[-153,36,-148],end:[-163,53,-107],look:[0,70,-120],fov:58,portraitFov:75}
]

export function festival(scene,course) {
  const root=new Group()
  root.name='Vineyard Waltz'
  scene.add(root)
  const duet=band(root),wind=vineyard(root,scene),dance=parade(root),light=sky(root,course.seed)
  return (time,{motion,saver,charge,show})=>{
    const phase=time%24,chapter=Math.floor(phase/6)
    const t=motion?phase:show?[.15,9.3,15.25,23.2][chapter]:23.2
    duet(t,show&&chapter===0,saver)
    wind(t,!show||chapter===1,saver)
    dance(t,!show||chapter>=2,saver,show)
    light(t,show,saver,charge)
  }
}
