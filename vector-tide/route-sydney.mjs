// The figure eight puts Milsons Point inside the north loop. Come back
// beneath the opening straight on a different heading, 36 metres lower.
export const route=['sydney','Harbour Rush','Sydney · Australia','Cross the harbour, then dive under the bridge',
  '0561cb 78daff fff6c5 95d7f5 038ca8 ffce39',[
    [0,0,46],[0,-141,46],[0,-298,46],[0,-398,46],[0,-462,46],
    [-36,-554,52,29],[-154,-590,55],[-265,-532,39,29],
    [-272,-418,23],[-198,-343,15],[-126,-275,11],
    [0,-243,10],[127,-230,12],[236,-204,19],
    [340,-228,29,28],[423,-318,22],[543,-360,19],
    [647,-320,45,28],[736,-300,73,29],[763,-175,54],[866,-48,20],
    [892,83,12,28],[804,183,10],[669,220,24],
    [556,176,62,29],[521,59,80],[444,-24,50,29],
    [348,0,26],[241,40,15],[170,85,15],
    [157,155,22,29],[136,211,28,29],[80,235,34,29],
    [23,211,40,29],[0,155,44,29],[0,78,46]
  ],false]

export const stops=[
  {at:0,title:'Sydney Harbour Bridge',hint:'Count the flags on top of the steel arch.',
    eye:[300,100,-404],end:[276,73,-333],look:[0,59,-260],fov:54,portraitFov:70},
  {at:.236,title:'Milsons Point',hint:'The laughing sun is up early for the first ride.',
    eye:[-263,54,-342],end:[-234,39,-351],look:[-155,43,-444],fov:55,portraitFov:67},
  {at:.325,title:'Under the arch',hint:'Look up to see the other half of the eight.',
    eye:[-112,17,-202],end:[-86,18,-218],look:[0,35,-243],fov:59,portraitFov:66},
  {at:.374,title:'Sydney Opera House',hint:'Two great halls share a fan of white sails on Bennelong Point.',
    eye:[68,45,-102],end:[100,36,-43],look:[241,34,-85],fov:44,portraitFov:65},
  {at:.464,title:'Harbour regatta',waterway:true,hint:'See if you can pick the leader by the colour of its kite.',
    eye:[579,35,-141],end:[564,26,-117],look:[456,18,-166],fov:52,portraitFov:67},
  {at:.538,title:'Hornby Lighthouse',hint:'Watch for a splash off the red and white stripes of South Head.',
    eye:[868,122,-429],end:[892,105,-391],look:[755,45,-231],fov:50,portraitFov:65},
  {at:.669,title:'Bondi Beach',hint:'Spot the little lifeguard between the flags.',
    eye:[874,28,163],end:[858,20,160],look:[779,9,123],fov:52,portraitFov:60},
  {at:.779,title:'Royal Botanic Garden',hint:'A sulphur crest gives away the visitors in the treetops.',
    eye:[498,81,135],end:[495,71,89],look:[410,52,76],fov:49,portraitFov:62},
  {at:.865,title:'Circular Quay',waterway:true,hint:'A green and cream double-ender can sail straight out again.',
    eye:[72,33,-36],end:[90,26,-24],look:[161,10,29],fov:52,portraitFov:64},
  {at:.947,title:'The Rocks',hint:'Peek down a sandstone lane on the way back to the bridge.',
    eye:[64,71,193],end:[44,55,176],look:[-25,33,36],fov:54,portraitFov:62}
]

export const pip={at:.669,name:'Surf patrol',clue:'Find the smallest member of the patrol between the flags.',
  eye:[812,11,152],end:[813,8,134],look:[795,6,144],fov:55}
