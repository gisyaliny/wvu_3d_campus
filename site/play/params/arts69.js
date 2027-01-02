// Entrance of the Canady Creative Arts Center: covered walk on dark posts, glazed doors, lattice sculpture, planting.
// Outlines from the 2026 county orthophoto, roof level from the 2018 laser survey, looks from panorama 9638 and a visitor's
// photograph. Metres, x east, z south, y above sea level. See docs/game/campus69.md.
import {sheet} from './evansdale62.js';
const outer=[[-1840.9,-1391.4],[-1835.6,-1383.9],[-1830,-1377.9],[-1821.9,-1372.6],[-1814.4,-1369.2],[-1805.6,-1367.3],[-1795,-1366.2],[-1785.9,-1367.3]];
const inner=[[-1834.4,-1390.1],[-1831.9,-1387],[-1826.9,-1382],[-1819.4,-1377],[-1811.1,-1373.6],[-1805,-1372],[-1797.5,-1371.1],[-1791.4,-1371.4]];
// The roof is open to the sky over two beds between the walk and the building.
export const walk69roof={top:328.12,depth:.5,parts:[[...outer,...[...inner].reverse()],
  [[-1834.4,-1390.1],[-1840.9,-1391.4],[-1828.1,-1399.5],[-1826,-1397.3],[-1832.2,-1392.3]],[[-1819.4,-1377],[-1811.1,-1373.6],[-1810.3,-1376.4],[-1813.9,-1379],[-1817.8,-1381]],
  [[-1791.4,-1371.4],[-1785.9,-1367.3],[-1788.4,-1382.3],[-1791.7,-1382.5]]],outer};
export const wells=[[[-1834,-1390],[-1832.4,-1392],[-1820.2,-1381.3],[-1819.4,-1377.4],[-1826.8,-1382.4],[-1831.7,-1387.3]],[[-1810.7,-1373.9],[-1805,-1372.3],[-1797.5,-1371.4],[-1791.6,-1371.7],[-1791.5,-1375.2],[-1803.1,-1374.7],[-1810.1,-1376.8]]];
// Cross beams: from the post under the outer edge to the wall; a second post stands at the edge of the bed.
export const beams69=[0,1,2,3,4,5,6,7].map(i=>{
  const [x,z]=outer[i],[a,b]=inner[i],l=Math.hypot(a-x,b-z),d=[(a-x)/l,(b-z)/l],p=s=>[x+d[0]*s,z+d[1]*s];
  return {out:p(.9),in:p(i?l:l*.8),wall:p(i===0||i===7?l:l+2.6),posts:i===3||i===4?[p(.9)]:[p(.9),p(l)]};
});
export const leaf69={at:[-1830.9,-1368],height:6,width:2.1,yaw:-.62};
export const lamp69=[-1825.2,-1364.9],weeping69=[-1827,-1373];
export const flowers69=[[[-1825.6,-1369.2],[-1824.2,-1368.4],[-1826.6,-1364.6],[-1828.2,-1365.3]],[[-1813.6,-1367.6],[-1806,-1366],[-1806.3,-1364.6],[-1813.2,-1366]]];
export const blocksArts=()=>[...beams69.flatMap(b=>b.posts.map(p=>[...p,.2])),[...leaf69.at,1.2],[...lamp69,.15],[...weeping69,.3]];
// Concrete forecourt between the doors, the lawn and the path along the slope.
export const patchArts=sheet([['69','pave',[[-1822.5,-1372.8],[-1814.6,-1369.5],[-1810.5,-1362.3],[-1790,-1367.2],[-1789.5,-1365],[-1806,-1360],[-1821,-1355],[-1838,-1350.5],[-1846,-1342],[-1850,-1343.5],[-1841,-1354],[-1836.5,-1361],[-1827.5,-1363.5]]]]);
// The small tree at the door is the weeping one drawn here.
export const treesArts=list=>list.filter(([x,z])=>Math.hypot(x-weeping69[0],z-weeping69[1])>1.5);
