// North up Swanston Street, then east through the lanes. The high bend
// drops between the light towers and enters the G under the grandstand.
export const route=['melbourne','Last Tram','Melbourne · Australia','Chase the bells from the clocks to the G',
  '251458 fc876f ffd579 945b91 225273 ffb951',[
    [0,0,21],[0,-113,21],[0,-220,21],[0,-338,21],
    [36,-445,23,29],[132,-495,24],[239,-495,24],
    [332,-544,41,29],[422,-618,74],[534,-598,55,30],
    [578,-505,33,28],[611,-397,18],[656,-298,13],
    [733,-224,17,29],[725,-146,15,30],[619,-91,9],
    [495,-81,10],[387,-108,12],[293,-51,18,31],
    [326,49,25,29],[443,117,41],[477,222,46,30],
    [398,304,25,29],[253,294,18],[172,217,27,28],
    [74,196,34],[0,121,23,29]
  ],true]

export const stops=[
  {at:0,title:'Princes Bridge',hint:'Follow the tram bells over the three iron arches.',
    eye:[166,41,-32],end:[128,19,-104],look:[0,22,-90],fov:51,portraitFov:64},
  {at:.08,title:'Under the clocks',hint:'Meet me on the steps at Flinders Street Station.',
    eye:[18,34,-153],end:[-5,28,-163],look:[-60,37,-231],fov:48,portraitFov:58},
  {at:.137,title:'Swanston Street',hint:'Ride beside the green local and the red express.',
    eye:[8,45,-400],end:[13,28,-360],look:[0,23,-203],fov:45,portraitFov:57},
  {at:.196,title:'Flat white',hint:'Smell the coffee and look up for a tiny conductor.',
    eye:[137,38,-478],end:[168,35,-475],look:[178,41,-525],fov:56,portraitFov:66},
  {at:.291,title:'Paint the town',hint:'Some of the wall art has escaped into the evening sky.',
    eye:[383,101,-571],end:[433,86,-551],look:[449,91,-659],fov:48,portraitFov:58},
  {at:.437,title:'The G',hint:'Count the six light towers around the MCG.',
    eye:[828,192,-399],end:[810,178,-212],look:[646,24,-309],fov:56,portraitFov:70},
  {at:.559,title:'Final sprint',waterway:true,hint:'Race the oars along the Yarra.',
    eye:[642,26,-82],end:[627,19,-48],look:[520,4,-29],fov:36,portraitFov:54},
  {at:.675,title:'Boathouse row',waterway:true,hint:'Look for a black swan and her fluffy crew.',
    eye:[262,19,-64],end:[222,12,-72],look:[214,7,-2],fov:41,portraitFov:63},
  {at:.819,title:'Music Bowl',hint:'Find the band under the great silver canopy.',
    eye:[496,89,277],end:[439,72,324],look:[337,31,204],fov:51,portraitFov:65},
  {at:.951,title:'Arts Centre',hint:'Watch the lights climb the spire above Southbank.',
    eye:[125,81,244],end:[104,68,157],look:[-73,80,91],fov:52,portraitFov:66}
]

export const pip={at:.196,name:'All aboard',clue:'Even the tram conductor stops for a flat white.',
  eye:[165,29,-504],end:[181,27,-504],look:[176,27,-524],fov:55}
