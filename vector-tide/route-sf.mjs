// The bay is compressed into a loop. Distances along the spline run forward;
// the camera rails and Pip's search radius stay put on a reverse lap.
export const route=['sf','Fogline','San Francisco · USA','Crest the fog and chase a cable car',
  '3570c3 ffbe91 fff3b8 f6c6ac 237e91 ff8451',[
    [0,0,34],[0,-135,34],[0,-288,34],[0,-411,34],[17,-503,46,29],
    [108,-566,59],[228,-566,70],[337,-566,78],[435,-502,74,29],
    [413,-423,58,29],[330,-363,46,28],[344,-278,32,29],
    [446,-243,18],[550,-327,20],[651,-384,15,29],[762,-316,11],
    [787,-194,10],[787,-82,11],[755,9,18,30],[664,46,29],
    [563,46,61],[475,46,83],[383,46,55],[289,46,27],
    [203,101,17,30],[141,190,23,30],[49,175,32,29],[0,93,34]
  ],false]

export const stops=[
  {at:0,title:'Golden Gate',hint:'Find the amber lights above the bank of fog.',
    eye:[-210,89,80],end:[-168,69,42],look:[0,71,-138],fov:51,portraitFov:64},
  {at:.075,title:'The floating circus',hint:'The morning flight balances its very own sunrise.',
    eye:[-28,105,-152],end:[-64,99,-115],look:[-96,85,-217],fov:52,portraitFov:62},
  {at:.239,title:'Painted Ladies',hint:'Count the candy colours on the climb to the park.',
    eye:[279,91,-501],end:[243,83,-524],look:[225,81,-609],fov:48,portraitFov:57},
  {at:.353,title:'Lombard Street',hint:'Watch the switchbacks unwind between the flower beds.',
    eye:[274,154,-277],end:[241,117,-333],look:[386,51,-391],fov:54,portraitFov:68},
  {at:.455,title:'Coit Tower',hint:'Spot the green parrots circling Telegraph Hill.',
    eye:[512,65,-335],end:[546,90,-331],look:[530,73,-212],fov:51,portraitFov:56},
  {at:.588,title:'Breakfast club',hint:'A whole chorus of sea lions is asking for breakfast.',
    eye:[800,15,-285],end:[803,13,-280],look:[829,5,-252],fov:44,portraitFov:56},
  {at:.641,title:'Ferry Building',hint:'The clock keeps watch over the Embarcadero.',
    eye:[892,62,-47],end:[914,49,-99],look:[734,43,-107],fov:42,portraitFov:50},
  {at:.711,title:'Market Street',hint:'Follow the morning glow up the pointed pyramid.',
    eye:[692,130,196],end:[578,123,188],look:[590,114,-48],fov:53,portraitFov:66},
  {at:.779,title:'Last bell',hint:'Catch a red cable car on the big hill.',
    eye:[398,82,108],end:[426,96,138],look:[463,88,69],fov:46,portraitFov:63},
  {at:.925,title:'Palace of Fine Arts',hint:'Look back through the rotunda towards the hills.',
    eye:[24,55,224],end:[43,52,203],look:[102,54,120],fov:48,portraitFov:60}
]

export const pip={at:.588,name:'Dock hand',clue:'Look for the little dock hand among the sunbathers.',
  eye:[806,10,-255],end:[811,8,-246],look:[829,5.5,-248],fov:55}
