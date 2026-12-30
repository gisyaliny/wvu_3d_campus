// R24. Morgantown 2025 orthophoto + 2018 ground returns. In each walk
// frame u runs up the stair/along the bridge, v points to its right.
export const rose={u:-3.37,v:4.87,r:2.76,edge:[
  [-7.03,9.05],[-6.54,9.51],[-5.79,9.85],[-4.88,10.12],
  [-3.87,10.29],[-2.82,10.32],[-1.78,10.16],[-.82,9.83]
]};
export const junction=[
  // v, bank edge u, opposite paving limit u. Avoid the old bridge itself.
  [-10.2,12.52,15.24],[-8,11.15,14.02],[-6,10.12,13.05],
  [-4.4,9.07,12.64],[-3.1,9.06,12.97],[-2.25,9.05,13.94],
  [-1.48,9.32,15.58],[0,9.32,17.18],[2.25,8.85,18.16],
  [2.75,8.78,18.68],[3.4,8.55,19.05],[4.25,9.08,19.54],
  [5.18,9.67,19.95],[6.04,10.58,19.55],[6.88,11.42,18.86],
  [7.94,12.03,17.57],[8.51,12.31,16.96]
];
export const wingRails=[junction.slice(0,6),junction.slice(8,15)].map(row=>row.map(([v,u])=>[u,v]));
export function onJunction(u,v){
  if(v<junction[0][0]||u<8||u>21)return false;
  for(let j=1;j<junction.length;j++){
    const [a,l,r]=junction[j-1],[b,x,y]=junction[j];
    if(v>b)continue;
    const t=(v-a)/(b-a);
    return u>=l+(x-l)*t-.36&&u<=r+(y-r)*t+.36;
  }
  return false;
}
export function plazaEnd(u){
  const e=rose.edge;
  for(let j=1;j<e.length;j++){
    const [x,z]=e[j-1],[a,b]=e[j];
    if(u<=a)return z+(b-z)*Math.max(0,(u-x)/(a-x));
  }
  return e.at(-1)[1];
}
export function plazaLevel(u,v,ground){
  const taper=d=>Math.max(0,Math.min(1,d));
  const fill=taper((plazaEnd(u)+.62-v)/.62)*taper((u+7.36)/.33)*taper((.32-u)/1.14);
  const target=ground+fill*Math.max(0,270.69-.009*(v-5.16)-ground);
  const slab=270.69+.02*taper((u+2.77)/.65);
  return slab+(target-slab)*taper((v-5.16)/.84);
}
