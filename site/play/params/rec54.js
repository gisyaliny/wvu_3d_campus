// WVU Student Recreation Center. Plan metres [u east-north-east, v south-south-east]
// in the frame of survey17(rec); heights are absolute. Roofs, eaves and leaning
// glass are read off the 2018 laser survey, openings off photographs and street
// views. Method and estimates: docs/game/rec54.md.
import {ground54,paint54,kerbs54,cars54,walls54,lamps54,benches54,tables54,trees54,kayaks54,fences54,hoops54,nets54,grove54} from './rec-site54.js';

export const level={yard:316.85,pool:316.95,east:320.5,west:321.45,south:322.95};

// Barrel roofs: height = crown - k*(t-peak)^2, t across the ridge.
export const gym={u:[-10.7,64.5],v:[23.1,56.3],crown:334.31,k:.00676,peak:33.5};
export const court={u:[-10.7,24],v:[-47.9,18.3],crown:334.3,k:.00682,peak:0};
export const pool={
  crown:333.82,k:.007,peak:-35,skew:.12,mid:-10,
  // West glass, curved south wall, east and north sides; clockwise from the north-west corner.
  south:[[-73.3,-.4],[-65.5,4.8],[-61.3,7.4],[-56.3,10],[-51.3,12.3],[-46.8,14.6],[-42.3,15.9],[-36,17],[-28,18],[-19.5,18.5]],
  northWest:[-69.8,-23.5],northEast:[-15.8,-15.4],
  sill:319.2,strip:[320.2,322.2],glassEnd:-63.5,brick:[-49.2,-42.4,329.3]
};
// Wing by the ponds, turned 7 degrees: corner, west edge length, width across the ridge.
export const pondWing={corner:[-28.6,-62.3],along:[-.126,.992],across:[.992,.126],length:33,width:36.6,crown:325.45,k:.00696,peak:25.2};

export const blocks={
  // [outline clockwise from above, parapet]
  pondCurve:[[[-48.6,-20.4],[-47.8,-25.8],[-40.1,-28.8],[-35.3,-30.3],[-31.6,-31.6],[-24,-33.6],[-10.7,-35.2],[-10.7,18.3],[-19.5,18.5],[-15.8,-15.4]],328.35],
  yardCurve:[[[24,-31.3],[34.9,-26.9],[40.1,-24.4],[45.1,-21.6],[50,-18.4],[53.3,-15.5],[52.3,-3.2],[45.8,-3.2],[45.8,-11.5],[24,-11.5]],328.05],
  middle:[[[24,-11.5],[45.8,-11.5],[45.8,14.2],[45.8,22.4],[24,22.4]],329.35],
  low:[[[45.8,-3.2],[51.7,-4.8],[61.4,-1.8],[77.6,6.6],[75.8,17.4],[45.8,13.9]],325.75]
};
// Tan block wing between the two gyms and the west entrance.
export const tan={u:[-23.4,-10.7],v:[22.8,54.8],roofs:[[22.8,42,329],[42,54.8,327.6]],crown:330.6,k:.0052,peak:36.5,
  vents:[26.2,28.7,31.2,33.7,36.2],vent:[1.45,327.1,328.6],door:[35,37.4]};

// Leaning glass halls: base line, overhang at the top, roof line.
export const eastHall={north:[[45.8,13.9],[80.2,18.2]],south:[[65,27.3],[79.3,27.1]],lean:1.75,top:u=>329.2+.0567*(u-46),floor:level.east};
export const westHall={west:[-46.6,17.6],corner:[-46.6,22.7],east:[-23.4,22.8],lean:1.45,endLean:.9,top:329.75,floor:level.west};

export const chiller={ring:[[64.5,36.2],[73.2,36.2],[72.3,52.1],[64.5,52.1]],top:326.4,floor:321.5};
export const hoods=[[3.7,14.1],[39.7,50.2]];

// Outlines of parts outside the mapped footprint.
export const solids=[chiller.ring,...hoods.map(([a,b])=>[[a,56.3],[b,56.3],[b,60.4],[a,60.4]])];

// Grounds: paint for the street texture, blockers and the lawn mask.
const box=ring=>[Math.min(...ring.map(p=>p[0])),Math.min(...ring.map(p=>p[1])),Math.max(...ring.map(p=>p[0])),Math.max(...ring.map(p=>p[1]))];
export const inside=([x,z],ring)=>{
  let odd=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i],[c,d]=ring[j];
    if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))odd=!odd;
  }
  return odd;
};
const grounds=ground54.map(([kind,ring])=>({kind,ring,box:box(ring)}));
const extent=box(ground54.flatMap(([,ring])=>ring));
/** Paving, bed or lawn drawn last at a point; undefined outside the grounds. */
export function surface54(x,z){
  const [a,b,c,d]=extent;
  if(x<a||x>c||z<b||z>d)return;
  for(let i=grounds.length-1;i>=0;i--){
    const {kind,ring,box:[a,b,c,d]}=grounds[i];
    if(x>=a&&x<=c&&z>=b&&z<=d&&inside([x,z],ring))return kind;
  }
}
export const site54={bounds:extent,lines:[
  ...ground54.map(([kind,ring])=>['rec',kind,ring]),
  ...kerbs54.flatMap((set,i)=>set.map(line=>['rec',i?'edge':'kerb',line])),
  ...paint54.map(([kind,line])=>['rec',kind,line])]};
const dots=(line,gap,r)=>line.slice(1).flatMap(([x,z],i)=>{
  const [a,b]=line[i],n=Math.ceil(Math.hypot(x-a,z-b)/gap);
  return Array.from({length:n+1},(_,k)=>[a+(x-a)*k/n,b+(z-b)*k/n,r]);
});
/** Mapped trees off the paving, with the ones read off the aerial photo in their place. */
export const planted54=trees=>[...trees.filter(([x,z])=>(surface54(x,z)??'grass')==='grass'&&!grove54.some(([a,b])=>Math.hypot(a-x,b-z)<6)),
  ...grove54.map(([x,z,r])=>[x,z,r*3,r])];
/** Circles that stop walkers and drivers. */
export function blocks54(place){
  const outline=ring=>dots([...ring,ring[0]].map(q=>place(...q)),.7,.4);
  return [...cars54.flatMap(([x,z,a])=>[-1.4,0,1.4].map(t=>[x+Math.sin(a)*t,z-Math.cos(a)*t,.95])),
    ...walls54.flatMap(([,line])=>dots(line,.45,.25)),...solids.flatMap(outline),
    ...lamps54.map(([,x,z])=>[x,z,.3]),...tables54.map(([x,z])=>[x,z,1]),
    ...benches54.flatMap(([x,z,a])=>[-.55,.55].map(t=>[x+Math.cos(a*Math.PI/180)*t,z+Math.sin(a*Math.PI/180)*t,.33])),
    ...trees54.map(([x,z])=>[x,z,.18]),...fences54.flatMap(([line])=>dots(line,.5,.16)),...nets54.flatMap(([,a,b,c,d])=>dots([[a,b],[c,d]],.6,.2)),
    ...hoops54.map(([x,z])=>[x,z,.2]),...dots([kayaks54.slice(0,2),kayaks54.slice(2)],.8,1.1)];
}
