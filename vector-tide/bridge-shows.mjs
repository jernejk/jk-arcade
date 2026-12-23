import { wrap } from './tracks.mjs';

// A local rotation of tributes. These aren't live Council bookings.
// See the circuit guide for the occasions behind the colour choices.
export const shows = [
  { name:'City colours', note:'Blue and gold are Brisbane’s colours.', colors:['#168bff','#ffba2f'] },
  { name:'Purple Day', note:'Violet lights raise awareness of epilepsy.', colors:['#8e36ff','#dc7aff'] },
  { name:'State of Origin', note:'Maroon cheers on Queensland.', colors:['#b00846','#fc385b'] },
  { name:'Pride', note:'A rainbow celebrates Brisbane’s LGBTQ+ community.', colors:['#ff305b','#ff8126','#ffe444','#15ed8a','#189aff','#c256ff'] },
  { name:'Christmas', note:'Red and green mark Christmas in Brisbane.', colors:['#ff2437','#08eb7b'] }
];

export function bridgeShow(course, previous, save) {
  if(!['brisbane','dream','valley'].includes(course.id))return null;
  const length=course.length;
  const center=course.id!=='valley'?122:length*.858;
  const span=course.reverse?length-center:center;
  let index=Number.isInteger(previous)&&shows[previous]?previous:-1;
  let lastPass,seen=false;
  function next(){
    index=(index+1)%shows.length;
    save(index);
    return shows[index];
  }
  return {
    next,
    revisit(){if(seen)lastPass=undefined},
    get theme(){return shows[index]},
    update(s){
      // Change at the opposite end of the loop, never at the timing line
      // while racing along the deck. Also count explicit return visits.
      const pass=Math.floor((s-span)/length+.5);
      // A start on the far bank (Valley) can cross the halfway mark
      // before seeing the bridge. Only consume a colour on a real visit.
      if(lastPass===undefined || (seen && lastPass!==pass)){
        index=(index+1)%shows.length;
        seen=false;
      }
      lastPass=pass;
      const delta=wrap(s-span+length/2,length)-length/2;
      const passing=delta>=-210&&delta<136;
      if(passing&&!seen){save(index);seen=true}
      return passing;
    }
  };
}
