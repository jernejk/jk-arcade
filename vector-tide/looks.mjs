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
// wet    how much the road mirrors, and pools how much of that lies in puddles
const day={heat:1.4,spill:.13,deck:1,high:40,sun:.26,sky:-.05,shade:.92,tint:[.58,.62,.75],road:[1.95,1.8,1.6],
 contact:.8,haze:.9,glare:.85,shafts:.55,wet:.14,pools:0};
const night={heat:2.1,spill:.24,deck:1,high:44,sun:.16,sky:-.03,shade:.7,tint:[.68,.7,.82],road:[1.3,1.3,1.38],
 contact:.7,haze:.9,glare:.5,shafts:.25,wet:.4,pools:.4};

const table={
 brisbane:{heat:1.6,spill:.18,wet:.17},
 lagoon:{},
 maribor:{},
 // Ice keeps a road polished.
 frost:{heat:1.45,spill:.2,wet:.5,pools:.25},
 tokyo:{heat:2.2,spill:.28,wet:.6,pools:.6},
 forge:{heat:1.75,spill:.28,wet:.36,pools:.2},
 circuit:{heat:2.4,spill:.32,wet:.6,pools:0},
 // Dust lies on everything.
 canyon:{wet:.05},
 haven:{wet:.18},
 cloud:{heat:1.25},
 nexus:{heat:2.1,spill:.28,wet:.5,pools:.1},
 prism:{heat:1.35,spill:.24,wet:.5,pools:0},
 celje:{},
 chermside:{heat:1.5,spill:.16,wet:.2},
 // It has just stopped raining.
 valley:{heat:2.2,spill:.28,wet:1,pools:1},
 clock:{heat:1.9,spill:.22,wet:.42,pools:.3},
 chongqing:{heat:2.2,spill:.28,wet:.65,pools:.65},
 sf:{},
 melbourne:{heat:1.8,spill:.22,wet:.45,pools:.5},
 sydney:{wet:.12},
 // The road is a rainbow under glass.
 asgard:{heat:1.4,spill:.24,deck:.1,road:[1.15,1.15,1.15],wet:.5,pools:0},
 // The water has sunbeams of its own.
 atlantis:{heat:1.7,spill:.24,shafts:0,wet:.4,pools:.1},
 wakanda:{heat:1.5,spill:.16},
 // There is hardly any air up here.
 moon:{heat:1.9,spill:.24,haze:.35,wet:.4,pools:0}
};
export const looks=table;

// Without an entry a course still gets a sensible day or night.
export function lookOf(course){return {...(course.night?night:day),...table[course.id]}}
