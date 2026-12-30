// CVS corner (ring[3]), metres south along High and inward.
// USGS roof + parapets, estimated glass bays from views 2026 / 5261.
export const pharmacy={
  id:'way_106856486',roof:289.16,low:281.63,lips:[283.49,284.11],
  step:[[23.43,31.1],[23.43,8.25],[25.51,8.25],[25.51,0]],
  plant:[13.8,21.31,291.73],display:[19.62,32.73,277.68,280.81],
  upper:[4.48,8.54,12.6],shrubs:[20.46,22.56,24.81,27.32,29.72,32.03],
  stone:[19.36,33.99],tree:[14.1,2.85],lamp:[23.42,2.84],
};
// Aerial and view 4404, in street s,t.
export const apron={head:[50.73,43.59],kerb:[36.32,39.41,9.33]};

// 2026 is the CSV line number. From ring[0] to ring[3], positive v faces
// the street. Sixteen metres onward are partly obscured by the tree.
export const high485={
  id:'way_154926965',face:3,roof:290.2,arch:8.13,
  upper:[1.18,2.87,4.41,6.1,10.75,12.35,13.95,15.55,17.15,18.75,20.35],
  panes:[[.66,2.54,3],[4.29,6.65,3],[9.94,13.25,4],[13.52,16.43,4],[16.72,20.85,5]],
  storeTop:280.49,split:281.36,levels:[[281.95,284.24],[285.42,287.28]],
  // #2026 at 318°, from the lamp head, meter and tree root in the registered view.
  lamps:[[6.11,2.51,.13],[6.37,2.82,.09]],tree:[11.1,2.37,.16],
  crown:[10.8,2.44], lantern:4.03, planter:2.36,
  displaySill:.88,displayHead:280.28,
};

export function shopBlocks(b,p){
  const [x,z]=b.ring[0],dx=b.ring[3][0]-x,dz=b.ring[3][1]-z,len=Math.hypot(dx,dz);
  return [...p.lamps,p.tree].map(([u,v,r])=>[x+(u*dx-v*dz)/len,z+(u*dz+v*dx)/len,r]);
}
