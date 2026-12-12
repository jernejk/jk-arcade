// Distances use the forward spline. The camera paths stay in world space
// so each landmark keeps its composition when the pilot travels in reverse.
export const worldStops = {
  maribor: [
    {at:0, title:'Stari most', hint:'Trace the red arches across the Drava to the old town.',
      eye:[-146,26,-38], end:[-117,15,-62], look:[0,21,-136], fov:49},
    {at:0.103, title:'Lent', hint:'Find the twin spires behind the red roofs of the promenade.',
      eye:[-95,28,-125], end:[-71,24,-139], look:[-65,37,-260], fov:53},
    {at:0.204, title:'FERI', hint:'Look for the flag above the silver ribs of the campus tower.',
      eye:[-54,43,-441], end:[-30,38,-446], look:[-85,48,-514], fov:53},
    {at:0.353, title:'Pohorje', hint:'Watch the orange gondolas pass above the vineyard cutting.',
      eye:[-431,120,-256], end:[-395,100,-261], look:[-391,86,-350], fov:54},
    {at:0.51, title:'Drava bend', hint:'Follow the river as it loops back towards the city.',
      eye:[-323,128,12], end:[-266,108,17], look:[-138,20,-129], fov:54},
    {at:0.644, title:'Ljudski vrt', hint:'Through the purple gates, the track takes over the pitch.',
      eye:[-159,64,37], end:[-143,54,55], look:[-282,24,154], fov:52},
    {at:0.79, title:'Vineyard turn', hint:'A wooden klopotec spins beside the rows of vines.',
      eye:[-108,78,361], end:[-120,73,379], look:[-210,64,343], fov:51},
    {at:0.912, title:'South bank', hint:'Spot the bronze amphora on the rooftop above the bend.',
      eye:[-30,56,199], end:[-12,41,214], look:[51,38,128], fov:48}
  ],
  celje: [
    {at:0.057, title:'Planet Luč', hint:'The spinning reel marks the start of the climb.',
      eye:[28,37,-74], end:[1,33,-68], look:[-43,28,-151], fov:51},
    {at:0.205, title:'Nova vas', hint:'Two crests roll past the school before the long drop.',
      eye:[-167,139,-421], end:[-222,133,-416], look:[-394,87,-418], fov:52},
    {at:0.348, title:'Below the ridge', hint:'A striped balloon drifts above the rooftops at the low bend.',
      eye:[-537,122,-249], end:[-546,111,-196], look:[-742,82,-262], fov:53},
    {at:0.435, title:'Narodni dom', hint:'Look for three stars beneath each copper dome.',
      eye:[-828,41,-121], end:[-801,32,-104], look:[-735,33,-9], fov:44},
    {at:0.55, title:'Stari grad', hint:'Find the three stars flying high over the castle walls.',
      eye:[-288,149,124], end:[-329,119,110], look:[-462,97,281], fov:48},
    {at:0.719, title:'Celjski sejem', hint:'Look for the fair’s red sawtooth roof on the river bend.',
      eye:[-529,52,456], end:[-507,41,446], look:[-391,39,466], fov:44},
    {at:0.812, title:'Golovec', hint:'Pick a lane in the open-air pool beside the river.',
      eye:[-353,56,315], end:[-338,52,313], look:[-225,38,322], fov:48},
    {at:0.946, title:'The arena', hint:'Blue and gold ribs light up the arena on the home turn.',
      eye:[17,68,217], end:[-1,74,229], look:[-127,26,56], fov:51}
  ],
  tokyo: [
    {at:0, title:'Rainbow Bridge', hint:'Follow the coloured cables out across the dark water.',
      eye:[78,39,34], end:[127,26,-4], look:[0,31,-101], fov:44},
    {at:0.139, title:'Electric district', hint:'Neon signs crowd the first bend above the bay.',
      eye:[1,32,-230], end:[-4,41,-257], look:[-3,37,-357], fov:58},
    {at:0.295, title:'Tokyo Tower', hint:'Two bands of light break up the orange lattice.',
      eye:[3,100,-157], end:[40,82,-113], look:[158,83,-302], fov:55},
    {at:0.412, title:'Midnight arcade', hint:'Look for a fox mask between the glowing signs.',
      eye:[384,44,-295], end:[398,32,-294], look:[475,36,-318], fov:55},
    {at:0.568, title:'Skytree', hint:'Follow the blue rings up to the pink beacon.',
      eye:[391,140,-85], end:[411,113,-69], look:[195,120,29], fov:62},
    {at:0.654, title:'The express', hint:'The elevated railway crosses the track above the wharves.',
      eye:[286,104,210], end:[309,96,197], look:[389,53,123], fov:60},
    {at:0.809, title:'Blossom bend', hint:'Spot the warm lanterns tucked into the pink blossom.',
      eye:[262,22,406], end:[240,26,403], look:[150,22,366], fov:53},
    {at:0.907, title:'Lantern garden', hint:'Count the five roofs with their upturned corners.',
      eye:[-12,51,272], end:[-32,44,243], look:[72,47,192], fov:52}
  ]
}
