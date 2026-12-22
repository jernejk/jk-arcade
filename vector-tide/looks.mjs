// How each circuit is lit and graded on High, and each part of the story. The
// scenery keeps its own colours. A look only says how strongly light behaves.
//
// heat   how much brighter than their paint lamps burn (1 is plain paint)
// spill  how much of that light spreads around them
// deck   how much of the vivid paint on the road is neon
const day={heat:1.4,spill:.13,deck:1};
const night={heat:2.1,spill:.24,deck:1};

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
 asgard:{heat:1.4,spill:.24,deck:.1},
 atlantis:{heat:1.7,spill:.24},
 wakanda:{heat:1.5,spill:.16},
 moon:{heat:1.9,spill:.24}
};
export const looks=table;

// Without an entry a course still gets a sensible day or night.
export function lookOf(course){return {...(course.night?night:day),...table[course.id]}}
