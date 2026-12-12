// Run low across the face of the falls, climb back through a water
// gallery, then cross the starting straight high above the sky railway.
export const route=['wakanda','Vibranium Rush','Wakanda · Golden City','Race the falls and soar over the copper towers',
  '352364 f48a73 fff3af c88c98 116879 db98ff',[
    [0,0,46],[0,-128,42],[0,-265,34],[-22,-392,25],
    [-136,-474,17],[-283,-480,12],[-427,-477,12],
    [-557,-490,16],[-678,-453,21,30],[-716,-335,28,30],
    [-632,-240,40],[-494,-228,65],[-345,-228,104],
    [-175,-211,144],[0,-198,172],[154,-227,189],
    [261,-337,213],[354,-455,226,29],[490,-485,216],
    [614,-397,190],[642,-255,152],[555,-121,108],
    [514,14,65],[580,145,34,29],[550,268,23,30],
    [429,307,21],[303,259,28],[190,325,39,29],
    [68,341,55,29],[0,245,58],[0,122,50]
  ]]

export const stops=[
  {at:0,title:'Golden City',hint:'The copper towers open like flowers in the morning sun.',
    eye:[-20,74,56],end:[15,65,18],look:[0,107,-155],fov:60,portraitFov:73},
  {at:.056,title:'Sunbird line',hint:'A train with a golden beak beats the rush across town.',
    eye:[-19,107,-144],end:[19,98,-193],look:[8,93,-243],fov:50,portraitFov:70},
  {at:.178,title:'Seven falls',waterway:true,hint:'Count the rivers tumbling down the steps of the mountain.',
    eye:[-165,107,-341],end:[-347,74,-356],look:[-422,96,-579],fov:62,portraitFov:78},
  {at:.256,title:'Flamingo bend',waterway:true,hint:'Look for the pink flock taking off from the shallows.',
    eye:[-737,57,-442],end:[-721,41,-402],look:[-601,34,-368],fov:43,portraitFov:65},
  {at:.344,title:'Water gallery',hint:'Slip between the silver curtains on the climb into town.',
    eye:[-630,52,-235],end:[-552,63,-224],look:[-440,85,-228],fov:65,portraitFov:73},
  {at:.481,title:'Solar loom',hint:'Find the shuttle spinning inside the great copper spindle.',
    eye:[101,245,-267],end:[212,231,-286],look:[188,235,-121],fov:55,portraitFov:72},
  {at:.582,title:'Vibranium garden',hint:'Someone is collecting a sample in the violet grove.',
    eye:[419,269,-539],end:[473,249,-508],look:[458,237,-409],fov:57,portraitFov:70},
  {at:.738,title:'Acacia plain',hint:'A small giraffe has found a very tall lunch.',
    eye:[481,32,-20],end:[442,24,-16],look:[444,31,39],fov:52,portraitFov:67},
  {at:.848,title:'Kite market',hint:'Follow the long tails of the kites to the market awnings.',
    eye:[490,58,360],end:[439,48,333],look:[370,45,178],fov:54,portraitFov:65},
  {at:.931,title:'Remembrance grove',hint:'A quiet place for T’Challa. Look for paw prints beneath the tree.',
    eye:[4,85,342],end:[34,74,304],look:[93,74,250],fov:46,portraitFov:63}
]

export const pip={at:.582,name:'Crystal scout',clue:'Find a little visitor on the ledge of the violet garden.',
  eye:[444,232,-477],end:[458,229,-474],look:[451,225,-456],fov:48}
