// Ground outlines in the same local grid as the surveyed roof model.
// Class-1 roof breaks, inset from the visible eaves. Clockwise on the map.
// Keep the starting wall and order used by the original edge metadata.
const outlines={
  way_117996258:[[-49.04,166.69],[-52.14,175.61],[-60.74,172.62],[-57.64,163.70]],
  way_610883813:[[-678.02,-1612.97],[-690.26,-1606.50],[-697.69,-1620.56],[-691.19,-1623.99],
    [-692.83,-1627.09],[-640.22,-1654.88],[-632.54,-1640.34],[-679.4,-1615.58]],
  way_106856448:[[338.33,416.04],[319.83,403.60],[330.66,387.50],[319.46,379.96],
    [336.04,355.32],[344.96,361.32],[331.76,380.95],[352.54,394.93]]
};
// Align only the two projecting end bays on University Place and the outer
// walls of the medical cross-wing. Leave all shared corners intact.
const corners={
  // 289 upper-wall returns place the Arnold entrance 2.09 m beyond OSM.
  way_154518805:[10,{3:[368.08,357.23],4:[351.70,346.54]}],
  way_1295130379:[59,{1:[-151.94,-554.62],2:[-158.94,-562.38],
    35:[-86.91,-526.49],36:[-93.92,-523.02],39:[-95.76,-523.41],40:[-107.34,-517.70],
    44:[-122.11,-510.30],45:[-122.90,-511.85],46:[-123.45,-510.65],47:[-123.83,-510.41],
    48:[-126.58,-509.04],49:[-127.38,-510.67],50:[-130.13,-509.32],51:[-134.54,-517.48]}],
  way_280940783:[30,{0:[-29.41,-2257.05],14:[-.77,-2248.67],15:[18.25,-2265.74],
    16:[18.43,-2265.27],17:[20.79,-2267.23],25:[22.03,-2200.88],26:[1.06,-2224.52],
    27:[-16.70,-2209.69],28:[-28.88,-2222.86],29:[-12.27,-2237.74]}]
};
export function registerRoof20(b){
  const ring=outlines[b.id],edits=corners[b.id];
  if(!ring&&!edits)return b;
  const sourceRing=b.sourceRing??b.ring;
  if(sourceRing.length!==(ring?.length??edits[0]))throw new Error('Stale roof calibration '+b.id);
  return {...b,sourceRing,ring:sourceRing.map((p,i)=>(ring?.[i]??edits[1][i]??p).slice())};
}
