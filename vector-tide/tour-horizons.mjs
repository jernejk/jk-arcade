// The forward track fraction cues each move. Both camera endpoints and
// the fixed point of interest are in world space for either direction.
export const horizonStops = {
  nexus: [
    {at:0.047, title:'Welcome Plaza', hint:'Give the blue steward a wave on your way into town.',
      eye:[6,54,-56], end:[-4,42,-63], look:[-57,48,-130], fov:48},
    {at:0.081, title:'Lemon Drop', hint:'Watch the gatekeeper and its little flying friends as you pass.',
      eye:[-14,37,-146], end:[-18,32,-165], look:[4,45,-225], fov:51},
    {at:0.236, title:'Thought Exchange', hint:'A pulse of light carries a thought to the next tower.',
      eye:[249,113,-207], end:[246,103,-219], look:[299,96,-228], fov:50},
    {at:0.369, title:'Assembly Hall', hint:'Every little face in the wall is on its first shift.',
      eye:[608,46,-177], end:[621,43,-164], look:[604,43,-151], fov:62},
    {at:0.674, title:'The Gatekeeper', hint:'A smile this wide can span the whole road.',
      eye:[297,75,171], end:[307,80,163], look:[366,84,188], fov:57},
    {at:0.846, title:'Skyrail Junction', hint:'Three-car trains slip between the towers above the track.',
      eye:[94,99,309], end:[88,90,331], look:[193,53,355], fov:49}
  ],
  lagoon: [
    {at:0.053, title:'Motu Air', hint:'The yellow floatplane skims the palms on its island run.',
      eye:[4,30,-197], end:[-4,26,-197], look:[-17,30,-133], fov:71},
    {at:0.236, title:'Festival Crossing', hint:'Follow the flags across the footbridge beside the falls.',
      eye:[373,82,-307], end:[357,67,-316], look:[281,67,-348], fov:59},
    {at:0.455, title:'The Stilt Village', hint:'A wooden walkway is this village’s main street.',
      eye:[216,31,147], end:[217,25,134], look:[271,6,94], fov:46},
    {at:0.69, title:'Palm Falls', hint:'Water tumbles from the palm grove to the lagoon.',
      eye:[449,42,445], end:[446,48,434], look:[414,56,496], fov:65}
  ],
  frost: [
    {at:0.078, title:'Ice Cathedral', hint:'The road bends through a forest of blue spires.',
      eye:[22,40,-319], end:[38,43,-305], look:[-1,64,-192], fov:57},
    {at:0.285, title:'The Rose Window', hint:'Look for a wheel of violet light above the arch.',
      eye:[452,112,-358], end:[447,90,-377], look:[381,98,-352], fov:42},
    {at:0.46, title:'Crystal Grotto', hint:'The teeth of this ice tunnel glow from within.',
      eye:[471,20,-134], end:[480,22,-141], look:[512,25,-151], fov:68},
    {at:0.689, title:'Aurora Ridge', hint:'A ribbon of light hangs over the mountain pass.',
      eye:[368,171,151], end:[385,164,124], look:[407,168,17], fov:62}
  ],
  forge: [
    {at:0.076, title:'The Furnace Lock', hint:'Watch the teeth turn around the glowing rim.',
      eye:[1,57,-95], end:[12,54,-87], look:[-5,50,-183], fov:68},
    {at:0.328, title:'Casting Hall', hint:'The bends flash orange between rows of steel ribs.',
      eye:[-348,24,-173], end:[-345,27,-185], look:[-344,29,-219], fov:65},
    {at:0.557, title:'The Ladle', hint:'The gantry holds a pot of molten metal above the bend.',
      eye:[-379,90,78], end:[-387,100,53], look:[-461,77,35], fov:57},
    {at:0.885, title:'The Smelters', hint:'Look down between the stacks at a sea of molten rock.',
      eye:[-74,178,221], end:[-74,191,194], look:[-159,105,216], fov:65}
  ],
  circuit: [
    {at:0.118, title:'Double Sunset', hint:'A blue moon slips into the glow of a striped sun.',
      eye:[-13,73,-113], end:[-33,61,-124], look:[-57,68,-307], fov:61},
    {at:0.35, title:'Relay Tower', hint:'Broken rings of light frame the blue transmitter core.',
      eye:[293,42,-145], end:[302,30,-132], look:[285,30,-55], fov:58},
    {at:0.49, title:'The Light Engine', hint:'Twin bands of orange and blue wrap around the bend.',
      eye:[616,36,-116], end:[601,33,-118], look:[576,33,-139], fov:68},
    {at:0.716, title:'Switchback Grid', hint:'The wireframe city looks like a circuit from above.',
      eye:[356,120,195], end:[347,111,174], look:[442,23,181], fov:58}
  ],
  canyon: [
    {at:0.073, title:'Sandstone Gate', hint:'Bands of red rock arch over the road.',
      eye:[-1,21,-281], end:[-14,16,-264], look:[3,34,-200], fov:64},
    {at:0.367, title:'Sun Catcher', hint:'A single bright beam connects the collector to the sky.',
      eye:[-520,56,-93], end:[-511,51,-100], look:[-444,70,-152], fov:53},
    {at:0.542, title:'Wind Farm', hint:'The rotors hang above the basin on thin cables.',
      eye:[-461,76,122], end:[-474,63,134], look:[-573,57,62], fov:51},
    {at:0.844, title:'Cactus Crossing', hint:'Tiny cacti have the best seats on top of the arch.',
      eye:[-122,171,319], end:[-98,154,338], look:[-171,54,398], fov:58}
  ],
  haven: [
    {at:0.11, title:'Sun Garden', hint:'A stone flower holds a little sun above the water.',
      eye:[-11,95,-168], end:[1,81,-157], look:[-53,86,-298], fov:58},
    {at:0.314, title:'The Conservatory', hint:'Daylight slips through the ribs of the garden roof.',
      eye:[252,65,-132], end:[262,64,-138], look:[277,68,-170], fov:64},
    {at:0.582, title:'The Aqueduct', hint:'A waterfall spills from the treetops beside the bridge.',
      eye:[551,50,97], end:[562,52,105], look:[525,29,188], fov:56},
    {at:0.804, title:'Garden Islands', hint:'The gardens rise in tiers from the green lagoon.',
      eye:[123,180,468], end:[103,165,459], look:[164,64,383], fov:60}
  ],
  cloud: [
    {at:0.048, title:'Morning Mail', hint:'The red airship takes the slow route through the clouds.',
      eye:[41,118,-242], end:[24,116,-236], look:[-55,99,-134], fov:53},
    {at:0.31, title:'Passenger Hangar', hint:'Brass hoops frame the exit from the passenger hangar.',
      eye:[-374,23,-71], end:[-359,24,-61], look:[-408,21,-75], fov:70},
    {at:0.601, title:'The Floating Beacon', hint:'A lighthouse guides the fleet through pink clouds.',
      eye:[-328,76,119], end:[-336,70,132], look:[-332,66,207], fov:55},
    {at:0.886, title:'Summit Fleet', hint:'Airships share the upper decks with a fleet of balloons.',
      eye:[32,176,230], end:[58,172,247], look:[20,96,347], fov:56}
  ],
  prism: [
    {at:0.085, title:'The Nursery', hint:'A young sky ray rides the bend above the golden hoops.',
      eye:[-71,28,-298], end:[-61,31,-290], look:[-53,55,-228], fov:59},
    {at:0.375, title:'Spectrum Tunnel', hint:'Count the colours as they twist around the road.',
      eye:[-366,64,148], end:[-351,66,149], look:[-320,64,167], fov:64},
    {at:0.579, title:'The Stargazer', hint:'Look closely at the sky ray’s shining eyes.',
      eye:[-717,64,-95], end:[-716,56,-102], look:[-685,48,-27], fov:55},
    {at:0.738, title:'Planetfall', hint:'The road makes a rainbow under the rings of a blue giant.',
      eye:[-580,120,425], end:[-608,115,411], look:[-332,213,325], fov:62}
  ]
};
