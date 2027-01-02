// North side of Milan Puskar Stadium: stairs of the Northeast Gate plaza and of the ticket house, planting beds and paving.
// Plans from the 2026 county orthophoto, levels from the 2018 laser survey (profiles along each flight), looks from
// street panoramas 3303, 4862, 770, 3658 and 6066. Metres, x east, z south. See docs/game/campus69.md.
import {inside,sheet} from './evansdale62.js';

// A line up the hill: start, direction, offset of the game's ground from the laser levels, half width, flights as
// [from, to, foot, top] with distances along the line and laser levels, and the offsets of the handrails.
const run=(from,to,drop,half,flights,rails)=>{
  const l=Math.hypot(to[0]-from[0],to[1]-from[1]),d=[(to[0]-from[0])/l,(to[1]-from[1])/l];
  return flights.map(([a,b,foot,top])=>({at:from,d,a,b,foot:foot-drop,top:top-drop,half,rails}));
};
export const flights69=[
  ...run([-16,-1863],[-4,-1840],.9,5,[[4.6,7.6,330.15,331.6],[16.2,19,331.9,333.38]],[-4.9,-2.45,0,2.45,4.9]),
  ...run([11,-1810],[-3.5,-1796],.9,5.2,[[4.4,7.6,335.2,336.88],[8.9,12,336.97,338.64],[13.3,16.6,338.75,340.42]],[-5.1,-2.55,0,2.55,5.1]),
  ...run([-99.5,-1823],[-96.5,-1809],1.17,1.5,[[2.6,5.4,330.6,332.15],[9.1,12.2,332.32,333.8]],[-1.45,1.45]),
  // Evansdale Drive up to the Statler entrance.
  ...run([-1566.4,-1091.7],[-1559.9,-1101],.1,.95,[[.7,5.3,336.24,338.56],[6.6,10.5,338.64,340.44]],[-.9,.9]),
  ...run([-130,-1812],[-114,-1799.5],1.17,1.4,[[8.4,11.8,330.62,332.14],[15.4,18.7,332.28,333.74]],[-1.35,1.35]),
];
// Mapped steps that these flights replace.
export const drawn69=new Set([1294890123,1294890124,1294890127,1294890128,618681686]);
export const onFlight=({at,d},s,o)=>[at[0]+d[0]*s-d[1]*o,at[1]+d[1]*s+d[0]*o];
// The one-metre ground is too coarse for a flight; walkers follow its slope and ease onto the ground within EASE of its ends.
const EASE=.6;
export const stairs69=sample=>(x,z)=>{
  if(!(x>-134&&x<16&&z>-1864&&z<-1792||x>-1569&&x<-1557&&z>-1103&&z<-1090))return sample(x,z);
  for(const f of flights69){
    const u=x-f.at[0],v=z-f.at[1],s=u*f.d[0]+v*f.d[1];
    if(s<=f.a-EASE||s>=f.b+EASE||Math.abs(v*f.d[0]-u*f.d[1])>f.half)continue;
    const y=f.foot+(f.top-f.foot)*Math.min(1,Math.max(0,(s-f.a)/(f.b-f.a))),w=Math.max(f.a-s,s-f.b,0)/EASE;
    return w?y+(sample(x,z)-y)*w:y;
  }
  return sample(x,z);
};

// Beds of bark mulch with low golden shrubs.
export const beds69=[
  [[-18.4,-1856.6],[-16.4,-1852.6],[-34.2,-1848.5],[-20.6,-1858.4]],[[-12.9,-1846.6],[-11.2,-1843],[-28.6,-1838.2],[-14.6,-1848.3]],
  [[-8.6,-1837.4],[-5.9,-1833.4],[-20.3,-1829.8],[-10.5,-1838.3]],[[-10.8,-1866],[-4.3,-1870],[.6,-1861.6],[-6.4,-1858]],
  [[-29,-1867.4],[-25,-1868],[-20.9,-1860.6],[-23,-1859.8]],[[-6,-1857.2],[1.6,-1860.8],[2.2,-1859.4],[-5.2,-1855.8]],
  [[-2.4,-1849.6],[-1.2,-1850.4],[4.8,-1839.8],[3.6,-1838.8]],[[3.9,-1838.6],[10.6,-1842.9],[11.2,-1841.9],[4.5,-1837.9]],
  [[8.9,-1836.2],[13.4,-1838],[17.7,-1831],[12.9,-1828.4]],[[-7.8,-1827.4],[-3.8,-1828.6],[.6,-1824.6],[-2.8,-1824.4]],
  [[-97,-1822.3],[-95.6,-1822.7],[-93.9,-1812.3],[-95.4,-1811.9]],[[3.6,-1812],[2.4,-1813],[-9.9,-1799.2],[-8.4,-1798.4]],
];
// Golden shrubs along the flight to the ticket house and at its head (photograph, orthophoto); clipped dark hedge behind the lawn.
beds69.push([[-128,-1808.1],[-116.9,-1799.5],[-117.8,-1798.3],[-128.9,-1806.9]],[[-119.6,-1798.2],[-118.6,-1797.2],[-124.4,-1791.8],[-125.4,-1793]]);
export const hedges69=[[[-113.7,-1802],[-112.6,-1801],[-109,-1805.1],[-105.1,-1807.9],[-98.5,-1810.5],[-99,-1811.9],[-105.9,-1809.3],[-110,-1806.5]]];
const lawn=[[-5,-1855.6],[2.2,-1859.3],[11.1,-1842],[4.4,-1838.1]];
const plaza=[[-50,-1865],[-38.5,-1871.2],[-20,-1881.5],[-13,-1888],[-5,-1899],[-3,-1905],[.5,-1905],[.8,-1890],[3,-1877.2],[-4,-1872.4],[-10.9,-1866],[-8.1,-1858.8],[-1.9,-1849],
  [4,-1838.3],[11.7,-1842.7],[16,-1834],[9,-1836.4],[13,-1828.5],[18,-1831],[29,-1812.5],[14.8,-1803],[12.2,-1804.2],[3.1,-1795.2],[-8,-1784],[-16.5,-1790.8],[-4.4,-1802.3],[4.8,-1811],[3.5,-1813],[1.5,-1822],
  [-4,-1829],[-50,-1818],[-50,-1822.5],[-24.7,-1828],[-6,-1833],[-12,-1844],[-17,-1854],[-20.7,-1860.5],[-25,-1868],[-29,-1867.7],[-42,-1863.5],[-50,-1860.7]];
const S='69',strip=(x,z,u,v,w)=>{const l=Math.hypot(u-x,v-z),a=-(v-z)/l*w/2,b=(u-x)/l*w/2;return [[x+a,z+b],[u+a,v+b],[u-a,v-b],[x-a,z-b]];};
const forecourt=[[-122,-1788],[-116,-1783],[-113.2,-1777.5],[-115.5,-1773.5],[-114.5,-1771],[-106.5,-1774],[-105,-1772],[-111,-1766.5],[-124,-1756],[-132,-1744],[-138,-1730],[-140.5,-1720],[-136.5,-1720],[-133,-1732],[-129,-1742],
  [-120,-1755],[-108,-1765.5],[-97.5,-1769],[-95.5,-1764.5],[-101,-1759],[-106,-1752],[-112,-1740],[-108.5,-1736.5],[-94,-1746],[-88,-1754],[-64,-1768],[-57,-1766],[-41.5,-1774],[-42.5,-1777.8],[-60,-1776.5],[-76,-1775.2],[-78,-1780],[-78.5,-1786],[-80,-1801],[-97,-1809],[-118,-1800]];
// Red brick bands in the forecourt below the video board.
const brick=[[-92.3,-1769.4,-82.2,-1774.9,1.4],[-81,-1775.6,-79,-1776.6,1.5],[-78.5,-1773.6,-74.3,-1765.9,1.7],[-95.4,-1768.7,-93.8,-1767.5,1.6],[-93.2,-1765.6,-90.4,-1759.6,1.9]];
export const patches69=[
  sheet([[S,'pave',plaza],[S,'grass',lawn],...beds69.map(p=>[S,'bed',p]),...hedges69.map(p=>[S,'bed',p])]),
  sheet([[S,'pave',forecourt],...brick.map(p=>[S,'brick',strip(...p)])]),
];
export const trees69=list=>list.filter(([x,z])=>!inside(x,z,plaza)&&!flights69.some(f=>{const u=x-f.at[0],v=z-f.at[1],s=u*f.d[0]+v*f.d[1];return s>f.a-1&&s<f.b+1&&Math.abs(v*f.d[0]-u*f.d[1])<f.half+1;}));

export const sculpture69=[-109,-1811.2], mapSign69=[-11.6,-1868.4];
export const lecterns69=[[-25.2,-1854.5],[-31.6,-1849.8],[-20.6,-1843.4],[-14.4,-1834.3],[5.4,-1832.6]];
export function blocks69(){
  const out=[[...sculpture69,1.15],[mapSign69[0]-.5,mapSign69[1],.45],[mapSign69[0]+.5,mapSign69[1],.45],...lecterns69.map(p=>[...p,.2])];
  for(const f of flights69)for(const o of f.rails)for(let s=f.a;s<=f.b+.01;s+=(f.b-f.a)/5)out.push([...onFlight(f,s,o),.05]);
  return out;
}
