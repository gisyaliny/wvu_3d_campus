// Atlas ring order. u follows axis, v points clockwise, heights absolute.
// Door markers: [OSM edge, offset from midpoint, node; zero = visible only].
// Centre, tangent of front, height at door, fall per metre outwards,
// fitted half-width, depth and blend distance. See docs/game/evansdale18.md.
export const approaches18=[
  [-1403.91,-1074.05,-.99135,.13124,343.09,.023,14,4,9],
  [-1412.43,-1116.27,.98987,-.14198,347.51,.004,15,6,18],
  [-1437.04,-1181.20,-.00595,-.99998,347.11,.025,3.7,5,16],
  [-1399.12,-1176.52,-.99577,.09192,347.06,.018,7,9,16],
  [-1490.11,-1182.52,.81236,.58315,344.70,.049,10,7,10],
  [-1533.39,-1124.55,-.78369,-.62115,339.33,.009,6,5,9]
];
export const library={
  id:'way_106922849',frame:[2,.99,-.139],check:[4,-1382.2,-1077.1,-1388,-1119.6],
  top:356.75,parapet:357.06,bays:[7,6,7,6],
  slots:[[343.36,347.74],[348.57,356.13]],gap:.44,pane:1.27,
  doors:[[0,-2.84,12482902329],[2,.35,3428065180]],
  // South-facing service grille and east planting edge, photos 2358 and 618.
  grille:-23.22,planter:[3,2.9,14.1]
};
export const advanced={
  id:'way_586709169',frame:[6,.989,-.145],check:[19,-1436.9,-1185.5,-1436.8,-1168.7],
  west:360.54,east:360.6,service:346.84,link:352.56,
  // Rectangles [minU,maxU,minV,maxV,roof] in the lab frame.
  penthouse:[2.5,21.53,3.5,49,366.76],fan:[12.2,19.7,22.5,31.6,368.7],
  bridge:[-29.4,1.48,27.6,33.65,363.75],
  wingCount:10,wingUpper:[351.54,358.86],wingLower:[347.2,350.27],
  lab:[343.84,359.19],doors:[[18,4.1,5605369931],[15,0,0]],
  // 1072, Aug 2017. Four equal leaves with a shared transom, two sidelights.
  south27:{width:3.98,head:2.14,transom:2.88,side:.74,canopy:5.92,depth:1.83,
    top:3.34,binOffset:2.86,binDepth:1.37,upper:2.2},
  railing:[1.39,.48,.93],bench:[16,-.4,1.94],screen:[-11.39,.34,21.98]
};
export const research={
  id:'way_276916235',frame:[7,.807,.591],check:[10,-1519.3,-1129.5,-1512.1,-1124.3],
  lower:349.59,mid:354.04,upper:358.53,
  setbacks:[14.32,22.67,26.62],service:[4,21.12,49.32,59.21,363],
  annex:345.08,inlet:3.84,slats:18,belts:[340.21,341.19,342.16,343.08,343.98],
  doors:[[7,-1.43,5605369962],[1,.05,0]],
  // 3058, Aug 2019. Projecting circular piers bracket the vestibule.
  annex27:{column:1.52,radius:.21,projection:.44,head:2.75,blade:.093,
    transom:2.19,leafWidth:1.62,hedgeDepth:1.02},
  curtain:[345.52,358.06],glassWidth:18.62,sign:3.68
};
export function frame18(b,spec){
  const [i,x,z]=spec.frame,[X,Z]=b.ring[i],l=Math.hypot(x,z);
  return (u,v)=>[X+(x*u-z*v)/l,Z+(z*u+x*v)/l];
}
