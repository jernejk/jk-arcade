// How each circuit is lit and graded on High, and each part of the story. The
// scenery keeps its own colours. A look only says how strongly light behaves.
//
// heat   how much brighter than their paint lamps burn (1 is plain paint)
// spill  how much of that light spreads around them
// deck   how much of the vivid paint on the road is neon
// high   how high the sun or the moon stands, in degrees
// sun    what sunshine gains on lit surfaces, and sky the light from above
// shade  how much of the sunshine a shadow takes away
// tint   what a self-lit colour keeps in the shade: red, green, blue
// road   what the road gains in the sunshine: red, green, blue
// contact  how dark it gets where things meet
// haze   how thick the air is, per kilometre, and glare how it glows to the sun
// shafts how clearly the light stands in the air behind houses and bridges
const day={heat:1.4,spill:.13,deck:1,high:40,sun:.26,sky:-.05,shade:.92,tint:[.58,.62,.75],road:[1.95,1.8,1.6],
 contact:.8,haze:.9,glare:.85,shafts:.55};
const night={heat:2.1,spill:.24,deck:1,high:44,sun:.16,sky:-.03,shade:.7,tint:[.68,.7,.82],road:[1.3,1.3,1.38],
 contact:.7,haze:.9,glare:.5,shafts:.25};

const table={
 brisbane:{heat:1.6,spill:.18},
 lagoon:{},
 maribor:{},
 frost:{heat:1.45,spill:.2},
 tokyo:{heat:2.2,spill:.28},
 forge:{heat:1.75,spill:.28},
 circuit:{heat:2.4,spill:.32},
 canyon:{},
 haven:{},
 cloud:{heat:1.25},
 nexus:{heat:2.1,spill:.28},
 prism:{heat:1.35,spill:.24},
 celje:{},
 chermside:{heat:1.5,spill:.16},
 valley:{heat:2.2,spill:.28},
 clock:{heat:1.9,spill:.22},
 chongqing:{heat:2.2,spill:.28},
 sf:{},
 melbourne:{heat:1.8,spill:.22},
 sydney:{},
 asgard:{heat:1.4,spill:.24,deck:.1,road:[1.15,1.15,1.15]},
 // The water has sunbeams of its own.
 atlantis:{heat:1.7,spill:.24,shafts:0},
 wakanda:{heat:1.5,spill:.16},
 // There is hardly any air up here.
 moon:{heat:1.9,spill:.24,haze:.35}
};
export const looks=table;

// Without an entry a course still gets a sensible day or night.
export function lookOf(course){return {...(course.night?night:day),...table[course.id]}}
