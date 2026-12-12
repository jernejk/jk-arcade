// Fly through the centre of the concentric canals, then climb the eastern
// rim. The two return cuts through the western wall are deliberately low.
export const route=['atlantis','Below the Blue','Atlantis · Lost city','Dive through a city of coral and gold',
  '033052 17a9c2 abffde 096697 083658 7dffe6',[
    [0,0,26],[0,-116,26],[0,-238,26],[64,-308,32,29],
    [163,-292,45,29],[211,-205,64],[184,-108,73],
    [230,-28,87,29],[342,-12,76],[428,-106,44],
    [413,-229,20],[340,-332,16],[313,-452,19],
    [247,-548,25,29],[142,-532,44,29],[102,-433,55],
    [34,-384,44,29],[-66,-420,31],[-167,-504,24],
    [-281,-514,35],[-389,-443,61,28],[-397,-326,77],
    [-303,-252,64],[-205,-192,40],[-199,-89,21,29],
    [-284,-44,16],[-406,-82,22],[-477,-5,42,29],
    [-429,104,63],[-292,151,69],[-162,127,41],
    [-68,156,29,29],[0,104,26,29]
  ],true]

export const stops=[
  {at:0,title:'The Pearl Engine',hint:'Three golden rings turn around the last light of the old city.',
    eye:[-38,58,44],end:[-14,46,31],look:[0,65,-114],fov:52,portraitFov:71},
  {at:.116,title:'The three canals',hint:'Trace the rings of land and sea around the old sanctuary.',
    eye:[189,219,-294],end:[208,205,-240],look:[0,21,-116],fov:70,portraitFov:81},
  {at:.195,title:'Ray crossing',waterway:true,hint:'Watch the wings of the great spotted ray ripple like silk.',
    eye:[239,99,-68],end:[282,104,-52],look:[285,119,48],fov:48,portraitFov:65},
  {at:.3,title:'Coral cathedral',hint:'A tiny visitor has taken shelter in an open shell.',
    eye:[443,46,-271],end:[447,37,-236],look:[369,27,-231],fov:49,portraitFov:62},
  {at:.388,title:'Lantern fleet',waterway:true,hint:'Count the glowing bells drifting through the cold current.',
    eye:[364,70,-574],end:[345,51,-595],look:[228,60,-475],fov:52,portraitFov:68},
  {at:.468,title:'The amphitheatre',hint:'Watch the roll beneath the organ keys. Who’s playing tonight?',
    eye:[105,83,-333],end:[64,77,-337],look:[3,38,-495],fov:53,portraitFov:68},
  {at:.566,title:'Turtle nursery',hint:'The hatchlings follow a trail of golden stars.',
    eye:[-218,72,-584],end:[-272,87,-599],look:[-265,72,-449],fov:50,portraitFov:62},
  {at:.68,title:'The sea gate',hint:'Two guardians keep the western entrance open.',
    eye:[-422,104,-289],end:[-396,93,-305],look:[-291,80,-243],fov:51,portraitFov:68},
  {at:.778,title:'Sunken archive',hint:'Can you spot the same constellation on two tablets?',
    eye:[-259,59,52],end:[-291,56,36],look:[-277,26,-113],fov:45,portraitFov:63},
  {at:.889,title:'Midnight garden',hint:'Little striped fish hide among the anemones.',
    eye:[-299,95,18],end:[-301,79,35],look:[-368,58,71],fov:52,portraitFov:66}
]

export const pip={at:.3,name:'Pearl diver',clue:'Find a little brass helmet in a giant shell.',
  eye:[391,27,-238],end:[386,24,-221],look:[369,23,-231],fov:55}
