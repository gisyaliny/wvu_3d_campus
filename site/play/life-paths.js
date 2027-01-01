import {realign48} from './params/lots48.js';
// Metre-based polylines. The bus route definitions identify the start of each
// OSM segment by coordinates rather than by its array position in the export.
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const facing = (a, b) => Math.atan2(b.x - a.x, a.z - b.z);
const mix = (a,b,t) => ({x:a.x+(b.x-a.x)*t, z:a.z+(b.z-a.z)*t});

function path(points) {
  const ends = [0];
  for (let i = 1; i < points.length; i++) {
    ends.push(ends[i-1] + distance(points[i-1],points[i]));
  }
  const length = ends.at(-1);
  function sample(d) {
    let lo = 0, i = ends.length-1;
    while (i - lo > 1) {
      const mid = (lo+i) >>> 1;
      if (d > ends[mid]) lo = mid;
      else i = mid;
    }
    return mix(points[i-1],points[i],(d-ends[i-1])/(ends[i]-ends[i-1]));
  }
  return { length, sample };
}

// Sample at short intervals and split every blocked section. In particular,
// several original centre lines graze trees, new lamp posts or wall corners.
export function walkingPaths(data,world) {
  const routes = [];
  for (const road of data.roads) {
    if (!['footway','cycleway','path','pedestrian'].includes(road.kind)) continue;
    const line = path(road.points.map(([x,z])=>({x,z})));
    if (line.length < 15) continue;
    let start = null, last = null;
    function finish() {
      if (start !== null && last-start >= 14) {
        const a = start + .3;
        routes.push({length:last-start-.6, sample:d=>line.sample(a+d)});
      }
      start = null;
    }
    for (let d = 0; d < line.length; d += .32) {
      const {x,z} = line.sample(d);
      if (!world.canStand(x,z)) { finish(); continue; }
      if (start === null) start = d;
      last = d;
    }
    finish();
  }
  return routes;
}

const university = [57.66, -31.63], junction = [13.93, 105.49];
// Fictional game shuttles. Each leg uses consecutive surveyed road vertices.
const lines = [
  {
    via: [university,[122.87,-221.82],[86.79,-258.31],[69.47,-254.87],
      [14.18,-271.34],[-63.45,-234.16],[-155,-218.8],[-221.34,-233.28],
      [-172.16,-151.37],[-132.05,129.21],[-12.92,171.51],[53.82,-9.35],[56.87,-27.01]],
    stops: [
      [63,-66,'Woodburn Circle','伍德伯恩广场',-1],
      [99,-180,'University North','大学大道北'],
      [-30,-250,'Life Sciences','生命科学楼'],
      [-178,-226.5,'Campus Drive','校园路'],
      [-152,-75,'Brooks Hall','布鲁克斯楼'],
      [-130,47,'Reynolds Hall','雷诺兹楼'],
      [-82,148,'Hough Street','霍夫街'],
    ],
  },
  {
    via: [university,[56.87,-27.01],[53.82,-9.35],junction,[172.27,204.58],
      [223.3,121.4],[115.37,-74.54],[73.03,-28.93]],
    stops: [
      [54,-14,'University South','大学大道南'],
      [37,47,'Mountainlair','学生活动中心'],
      [62,135,'Clark Hall','克拉克楼'],
      [151,191,'Boreman','博尔曼宿舍'],
      [207,83,'Maiden Lane','梅登巷'],
      [102,-51,'College Avenue','学院大道'],
    ],
  },
];

function streetLoop(data, via) {
  const nodes = [], roads = data.roads.map(realign48);
  for (let i = 0; i < via.length; i++) {
    const key = ([x,z]) => x+','+z;
    const start = key(via[i]), end = key(via[(i+1)%via.length]);
    const road = roads.find(r => r.width >= 6 &&
      r.points.some(pt=>key(pt)===start) && r.points.some(pt=>key(pt)===end));
    if (!road) throw Error('Shuttle road missing at '+start);
    const a = road.points.findIndex(pt=>key(pt)===start);
    const b = road.points.findIndex(pt=>key(pt)===end);
    for (let k = a; k !== b; k += Math.sign(b-a)) {
      const [x,z] = road.points[k];
      nodes.push({x,z});
    }
  }
  // Round tight turns inside intersections. Offset the two opposing lanes
  // on the shared stretch of University Avenue.
  const curved = [];
  for (let i=0; i<nodes.length; i++) {
    const p = nodes[i], a = nodes.at(i-1), b = nodes[(i+1)%nodes.length];
    const enter = mix(p,a,Math.min(.42,5/distance(a,p)));
    const exit = mix(p,b,Math.min(.42,5/distance(p,b)));
    const lane = p.z >= -28 && p.z < 118 && p.x >= 8 && p.x <= 57 ? 1.35+2.1*Math.max(0,Math.min(1,(p.z+26)/8,(56-p.z)/8)) : 0;
    for (let j=0; j<=5; j++) {
      const t = j/5, u = mix(enter,p,t), v = mix(p,exit,t);
      const pt = mix(u,v,t), yaw = facing(u,v);
      curved.push({x:pt.x+lane*Math.cos(yaw), z:pt.z+lane*Math.sin(yaw)});
    }
  }
  const loop = path([...curved,curved[0]]);
  function sample(d) {
    const pos = t => {
      const p = loop.sample((t+loop.length)%loop.length);
      // Trees intrude on the centre of Maiden Lane. Ease sideways within
      // the carriageway over the approach and departure.
      const east = Math.max(0, 1 - Math.hypot(p.x-150,p.z+41)/18);
      return {x:p.x-.92*east, z:p.z+.47*east};
    };
    const p = pos(d), yaw = facing(pos(d-2),pos(d+2));
    return {...p,yaw};
  }
  return {length:loop.length,sample};
}

export function shuttleLines(data,world) {
  return lines.map(({via,stops},line)=>{
    const route = streetLoop(data,via);
    const platforms = stops.map(([x,z,name,zh,side=1],i)=>{
      let best = Infinity, d = 0;
      for (let u=0; u<route.length; u+=.5) {
        const delta = distance(route.sample(u),{x,z});
        if (delta<best) {best=delta;d=u;}
      }
      const centre=route.sample(d);
      for (const radius of [4,4.5,3.5,5,3]) {
        const px=centre.x+side*radius*Math.cos(centre.yaw);
        const pz=centre.z+side*radius*Math.sin(centre.yaw);
        if (world.canStand(px,pz)) {
          return {id:'shuttle-'+line+'-'+i,name,zh,line,x:px,z:pz,d,side,yaw:centre.yaw};
        }
      }
      throw Error('No safe platform for '+name);
    });
    return {...route,stops:platforms};
  });
}
