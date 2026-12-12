// North up Swanston Street, then east through the lanes. The wide bend
// climbs around the light towers before the descent to rowing height.
export const route=['melbourne','Last Tram','Melbourne · Australia','Chase the bells from the clocks to the G',
  '251458 fc876f ffd579 945b91 225273 ffb951',[
    [0,0,21],[0,-113,21],[0,-220,21],[0,-338,21],
    [36,-445,23,29],[132,-495,24],[239,-495,24],
    [332,-544,41,29],[422,-618,65],[534,-598,53,30],
    [607,-491,39,28],[714,-431,57],[791,-341,79],
    [795,-228,55],[726,-135,15,30],[619,-91,9],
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
  {at:.137,title:'Swanston Street',hint:'Watch for a pair of green and gold visitors.',
    eye:[8,45,-400],end:[13,28,-360],look:[0,23,-203],fov:45,portraitFov:57},
  {at:.19,title:'Flat white',hint:'Smell the coffee and look up for a tiny conductor.',
    eye:[135,28,-489],end:[164,28,-479],look:[180,32,-525],fov:52,portraitFov:64},
  {at:.291,title:'Paint the town',hint:'Some of the wall art has escaped into the evening sky.',
    eye:[376,87,-571],end:[433,82,-551],look:[449,85,-681],fov:49,portraitFov:58},
  {at:.437,title:'The G',hint:'Count the six light towers around the MCG.',
    eye:[841,139,-399],end:[824,112,-244],look:[623,29,-309],fov:58,portraitFov:70},
  {at:.559,title:'Final sprint',waterway:true,hint:'Race the oars along the Yarra.',
    eye:[628,16,-42],end:[523,12,-42],look:[455,4,-28],fov:43,portraitFov:54},
  {at:.675,title:'Boathouse row',waterway:true,hint:'Look for a black swan and her fluffy crew.',
    eye:[276,31,-29],end:[235,19,-35],look:[210,11,30],fov:49,portraitFov:58},
  {at:.819,title:'Music Bowl',hint:'Find the band under the great silver canopy.',
    eye:[496,89,277],end:[439,72,324],look:[337,31,204],fov:51,portraitFov:65},
  {at:.951,title:'Arts Centre',hint:'Watch the lights climb the spire above Southbank.',
    eye:[125,81,244],end:[104,68,157],look:[-73,80,91],fov:52,portraitFov:66}
]

export const pip={at:.19,name:'All aboard',clue:'Even the tram conductor stops for a flat white.',
  eye:[165,29,-504],end:[181,27,-504],look:[176,27,-524],fov:55}
