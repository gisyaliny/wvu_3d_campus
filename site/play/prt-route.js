import {correctApproach} from './params/prt-branches.js';
import {bee} from './params/prt-beechurst.js';
import {through51} from './params/beechurst51.js';
import {profile54} from './params/towers54.js';
import {profile63} from './params/engineering63.js';
// WVU Morgantown PRT. Distances are metres, positive from Walnut towards
// Health Sciences. See docs/game/prt-routing.md for sources and approximations.
const NORTH = [
  907143086, 620995129, 545331745, 243119882, 907143120, 243119879,
  587354184, 587354183, 106922845, 96847175, 96847170, 106922911,
  907143092, 907143095, 103248269, 103248304, 907143089, 96708002,
  96945649, 96711154, 96711155, 907143087,
];
const SOUTH = [
  620995130, 907143125, 243119880, 907143121, 587354185, 106922850,
  106922890, 106922894, 106922861, 907143091, 106922875, 907143093,
  907143094, 106922844, 243119876, 907143090, 243119881, 106922851,
  106922900, 15450298,
];
// Index fallback for the same 117 W. Virginia OSM ways exported without IDs.
const ORDER = [
  76,71,67,53,110,50,69,68,19,5,4,47,82,85,7,8,79,1,6,2,3,77,
  72,115,51,111,70,22,36,39,29,81,32,83,84,18,48,80,52,23,41,0,
];
const NAMES = ['Walnut', 'Beechurst', 'Engineering', 'Towers', 'Health Sciences'];
const ZH = ['核桃街', '比彻斯特', '工程学院', '塔楼宿舍', '健康科学中心'];
const MAX_SPEED = 33 * 0.44704;
const END_TO_END = 11.5 * 60;
const lerp = (a, b, f) => a + (b - a) * f;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const horizontal = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

function measure(line) {
  line[0].d = 0;
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i];
    b.d = a.d + Math.hypot(b.x - a.x, b.z - a.z, b.y - a.y);
  }
  return line;
}

function interval(line, value, key = 'd') {
  let lo = 0, hi = line.length - 1;
  while (hi > lo + 1) {
    const middle = (lo + hi) >>> 1;
    if (line[middle][key] <= value) lo = middle;
    else hi = middle;
  }
  return lo;
}

function segment(line, d) {
  const i = interval(line, d);
  const a = line[i], b = line[i + 1];
  const f = (d - a.d) / (b.d - a.d);
  return { x: lerp(a.x, b.x, f), z: lerp(a.z, b.z, f), a, b, f };
}

// Symmetric smoothing with linear continuation at endpoints, so the first
// and last guideway points stay fixed even with a very short terminal lead.
function smooth(values, sigma) {
  const n = values.length - 1;
  const weights = Array.from({ length: Math.min(n, Math.ceil(3 * sigma)) + 1 },
    (_, k) => Math.exp(-0.5 * (k / sigma) ** 2));
  const sum = weights.reduce((a, b) => a + 2 * b, -1);
  return values.map((v, i) => {
    for (let k = 1; k < weights.length; k++) {
      const left = i >= k ? values[i - k] : 2 * values[0] - values[k - i];
      const right = i + k <= n ? values[i + k] : 2 * values[n] - values[2 * n - i - k];
      v += (left + right) * weights[k];
    }
    return v / sum;
  });
}

function centerline({ tracks, trackIds }) {
  const paths = trackIds
    ? new Map(trackIds.map((id, i) => [Number(id), tracks[i]]))
    : new Map([...NORTH, ...SOUTH].map((id, i) => [id, tracks[ORDER[i]]]));
  function connect(ids, reverse) {
    const out = [];
    for (const id of ids) {
      let path = paths.get(id);
      if (!path) throw new Error('Missing PRT way ' + id);
      if (reverse) path = path.slice().reverse();
      // Trim yard/turnback arcs beyond the two passenger terminals.
      if (id === 620995130) path = path.slice(3);
      if (id === 15450298) path = path.slice(0, 14);
      if (id === 907143087) path = path.slice(0, 2);
      if (out.length && horizontal(out.at(-1), { x: path[0][0], z: path[0][1] }) > 0.1) {
        throw new Error('Disconnected PRT way ' + id);
      }
      for (const [x, z] of path) {
        const p = { x, z, y: 0 };
        if (!out.length || horizontal(out.at(-1), p) > 0.001) out.push(p);
      }
    }
    return measure(out);
  }
  const north = connect(NORTH, false), south = connect(SOUTH, true);
  const n = Math.ceil(north.at(-1).d / 2);
  const points = Array.from({ length: n + 1 }, (_, i) => {
    const distance = i / n * north.at(-1).d;
    const a = segment(north, distance), b = segment(south, i / n * south.at(-1).d);
    // Start on the real Walnut boarding track, clear of the return loop.
    const t = Math.min(1, distance / 45), f = 0.5 * t * t * (3 - 2 * t);
    return { x: lerp(a.x, b.x, f), z: lerp(a.z, b.z, f) };
  });
  const xs = smooth(points.map(p => p.x), 3.5);
  const zs = smooth(points.map(p => p.z), 3.5);
  return measure(xs.map((x, i) => ({ x, z: zs[i], y: 0 })));
}

// Fit straight boarding faces to the curved bypasses. Transition into the
// survey with tangents matched at both ends of each cubic Hermite curve.
function platforms(line, indices,alignBranches,pilot) {
  for (const [station, k] of indices.entries()) {
    // The boarding channels at Beechurst are separate tracks: beechurst-route.js.
    if (pilot && station === 1) continue;
    const center = line[k], length = [14, 18, 18, 16, 18][station];
    const a = segment(line, Math.max(0, center.d - length));
    const b = segment(line, Math.min(line.at(-1).d, center.d + length));
    const dx = (b.x - a.x) / horizontal(a, b), dz = (b.z - a.z) / horizontal(a, b);
    if (station === 1) {
      // Beechurst's platform is on the inside of the bypass curve.
      center.x = (a.x + b.x) / 2;
      center.z = (a.z + b.z) / 2;
    }
    for (const sign of [-1, 1]) {
      if (!line[k + sign]) continue;
      let end = k;
      while (Math.abs(line[end].d - center.d) < 54) end += sign;
      const q = line[end], next = line[end + sign], run = Math.abs(q.d - center.d) - length;
      for (let i = k + sign; i !== end; i += sign) {
        const p = line[i], d = Math.abs(p.d - center.d);
        const t = Math.max(0, (d - length) / run), f = t * t * (3 - 2 * t);
        for (const key of ['x', 'z']) {
          const v0 = sign * (key === 'x' ? dx : dz);
          const v1 = (next[key] - q[key]) / horizontal(q, next);
          const start = center[key] + v0 * Math.min(d, length);
          p[key] = lerp(start, q[key], f) + run * t * (1 - t) * (v0 * (1 - t) - v1 * t);
        }
      }
    }
  }
  if(alignBranches)for(const [i,k] of indices.entries())if(!pilot||i!==1)correctApproach(line,k,i);
  measure(line);
}

// Hand-read anchors in feet from the historical DOT system profile. Fit each
// interstation interval independently to the modern horizontal alignment.
const ANCHORS = [11000, 8600, 0, -1200, -5200];
const PROFILE = [
  [11000, 884], [10800, 884], [10200, 855], [9700, 855], [9100, 884],
  [8900, 884], [8600, 869], [8350, 885], [8100, 885], [7500, 860],
  [6700, 860], [6250, 865], [4100, 865], [3500, 876], [3000, 903],
  [2000, 983], [1000, 1050], [500, 1071], [0, 1088], [-520, 1080],
  [-950, 1056], [-2000, 1055], [-3000, 1057], [-4300, 1057],
  [-4950, 1100], [-5200, 1104],
];
const BRIDGES = [[0,1967], [2756,2907], [3268,3350], [3755,3778], [4058,4472]];
// Use the two surveyed directions to locate the covered section. Extra width
// at each end keeps the oblique road shoulders on the upper surface.
function portals(region,line,world){
  const ids=region.trackIds?.map(Number);
  function project([x,z]){
    let best=Infinity,nearest=0;
    for(let i=0;i<line.length;i++){
      const p=line[i],d=(p.x-x)**2+(p.z-z)**2;
      if(d<best){best=d;nearest=i;}
    }
    return nearest;
  }
  return [['Evansdale Drive',96847175,106922861],['Elmer Prince Drive',96711154,106922900]]
    .map(([name,...ways])=>{
      const ends=ways.flatMap(id=>{
        const path=region.tracks[ids?ids.indexOf(id):ORDER[[...NORTH,...SOUTH].indexOf(id)]];
        return [project(path[0]),project(path.at(-1))];
      });
      const first=Math.min(...ends)-2,last=Math.max(...ends)+2;
      let low=Infinity;
      for(let i=first-2;i<=last+2;i++){
        const p=line[i];
        for(let u=-4;u<=4;u+=.5){
          low=Math.min(low,world.heightAt(p.x+u*Math.cos(p.yaw),p.z+u*Math.sin(p.yaw)));
        }
      }
      // Estimated 3.65 m headroom plus a deck and allowance for smoothing.
      return {name,first,last,level:low-4.55};
    });
}

function grade(line, stops, world, region, pilot) {
  const end = line.length - 1;
  const offset=p=>pilot?p.d-stops[1].d:Infinity;
  // Surveyed level of the through tracks in the cut below Beechurst station.
  const cut=p=>{
    const [a,b]=through51.z,rows=through51.rows;
    if(Math.abs(offset(p))>95||p.z<a||p.z>b)return null;
    const i=Math.max(1,rows.findIndex(r=>r[0]>=p.z));
    return lerp(rows[i-1][1],rows[i][1],(p.z-rows[i-1][0])/(rows[i][0]-rows[i-1][0]));
  };
  // At grade past Towers station: params/towers54.js.
  const read=(rows,d)=>{
    const i=rows.findIndex(r=>r[0]>=d);
    if(i<1)return null;
    const [a,b]=[rows[i-1],rows[i]];
    return lerp(a[1],b[1],(d-a[0])/(b[0]-a[0]));
  };
  // At grade past Engineering as well, below its platforms: params/engineering63.js.
  const beside=p=>{
    const y=read(profile63,p.d-stops[2].d);
    if(y!==null)return y;
    const t=read(profile54,p.d-stops[3].d);
    return t===null?null:t+.12;
  };
  const surveyed63=p=>pilot&&p.d-stops[2].d>profile63[0][0]&&p.d-stops[2].d<profile63.at(-1)[0];
  const heights = line.map((p, i) => {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(end, i + 1)];
    p.yaw = Math.atan2(b.x - a.x, a.z - b.z);
    const interval = Math.max(0, stops.findIndex(s => s.d >= p.d) - 1);
    const t = (p.d - stops[interval].d) / (stops[interval + 1].d - stops[interval].d);
    const chainage = lerp(ANCHORS[interval], ANCHORS[interval + 1], t);
    const j = Math.max(1, PROFILE.findIndex(([c]) => c <= chainage));
    const [from, y0] = PROFILE[j - 1], [to, y1] = PROFILE[j];
    const profile = 0.3048 * lerp(y0, y1, (chainage - from) / (to - from));
    const surveyed=cut(p)??(pilot?beside(p):null);
    if(surveyed!==null)return surveyed;
    // Protect both decks from hillside cuts and clear road crossings.
    const ground = Math.max(...[-3.3, 0, 3.3].map(r =>
      world.heightAt(p.x + r * Math.cos(p.yaw), p.z + r * Math.sin(p.yaw))));
    const elevated = BRIDGES.some(([a, b]) => p.d >= a && p.d <= b);
    // The downtown return curve crosses the corner of a roof (275.8 m).
    const roof = p.d < 62 ? 278 : 0;
    const d=offset(p),floor=Math.abs(d)<140?bee.deck-.018*Math.max(0,Math.abs(d-20)-95):0;
    return Math.max(profile,roof,floor,ground+(Math.abs(d)<bee.near?bee.gap:elevated?6:3.7));
  });
  // Propagate each local clearance requirement backward and forward at a
  // bounded gradient, with extra level length for smoothing near stations.
  const delta = line.map((p, i) => i && !stops.some(s => !(pilot&&(s===stops[1]||s===stops[2]||s===stops[3])) &&
    Math.abs(p.d - s.d) < 36)
    ? 0.095 * (p.d - line[i - 1].d) : 0);
  for (let i = 1; i <= end; i++) heights[i] = Math.max(heights[i], heights[i - 1] - delta[i]);
  for (let i = end; i > 0; i--) heights[i - 1] = Math.max(heights[i - 1], heights[i] - delta[i]);
  const tunnels=portals(region,line,world);
  const ceiling=line.map(()=>Infinity);
  for(const t of tunnels){
    // Evansdale Drive crosses on a bridge; the track keeps its surveyed level.
    t.surveyed=surveyed63(line[t.first]);
    if(!t.surveyed)ceiling.fill(t.level,t.first,t.last+1);
  }
  for(let i=1;i<=end;i++)ceiling[i]=Math.min(ceiling[i],ceiling[i-1]+delta[i]);
  for(let i=end;i>0;i--)ceiling[i-1]=Math.min(ceiling[i-1],ceiling[i]+delta[i]);
  const levels=heights.map((h,i)=>Math.min(h,ceiling[i]));
  const ys=smooth(levels,5), local=smooth(levels,bee.sigma);
  for (let i = 0; i <= end; i++)
    line[i].y=lerp(ys[i],local[i],clamp((140-Math.abs(offset(line[i])))/35,0,1));
  for (let i = 0; i <= end; i++) {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(end, i + 1)];
    line[i].pitch = Math.atan2(b.y - a.y, horizontal(a, b));
  }
  measure(line);
  return tunnels.map(({name,first,last,surveyed})=>({
    name,first,last,surveyed,start:line[first].d,end:line[last].d,
  }));
}

// Solve the speed envelope in both directions. With equal acceleration and
// braking the same profile works in reverse. Integrate v(t) exactly per chord.
function timetables(line, indices) {
  const limits = line.map((p, i) => {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)];
    const turn = Math.abs(wrap(b.yaw - a.yaw)) / (b.d - a.d);
    const distance = Math.min(...indices.map(k => Math.abs(p.d - line[k].d)));
    const approach = 3 + Math.max(0, distance - 90) / 16;
    return Math.min(approach, MAX_SPEED, Math.sqrt(0.7 / turn));
  });
  const cache = new Map();
  function schedule(low, high) {
    const key = low * indices.length + high;
    if (cache.has(key)) return cache.get(key);
    const steps = [];
    for (let i = indices[low]; i <= indices[high]; i++) {
      steps.push({ d: line[i].d, v: limits[i], t: 0 });
    }
    const last = steps.length - 1;
    steps[0].v = steps[last].v = 0;
    function constrain(a, b) {
      b.v = Math.min(b.v, Math.sqrt(a.v ** 2 + 2 * 0.95 * Math.abs(b.d - a.d)));
    }
    for (let i = 0; i < last; i++) constrain(steps[i], steps[i + 1]);
    for (let i = last; i > 0; i--) constrain(steps[i], steps[i - 1]);
    for (let i = 1; i <= last; i++) {
      const a = steps[i - 1], b = steps[i];
      b.t = a.t + 2 * (b.d - a.d) / (a.v + b.v);
    }
    cache.set(key, steps);
    return steps;
  }
  // One calibration for the network, preserving consistent travel times
  // and easing in every origin/destination pair.
  const factor = Math.min(1, schedule(0, indices.length - 1).at(-1).t / END_TO_END);
  return { schedule, factor };
}

export function createPrtRoute(region, world, {alignBranches=true,pilot=true}={}) {
  const line = centerline(region);
  const indices = NAMES.map((name, i) => {
    const station = region.stations.find(p => p.name === name);
    if (!station) throw new Error('Missing PRT station ' + name);
    if (i === 0) return 0;
    return line.reduce((k, p, j) => horizontal(station, p) < horizontal(station, line[k]) ? j : k, 0);
  });
  if (indices.some((k, i) => i && k <= indices[i - 1])) throw new Error('Invalid PRT station order');
  line.length = indices.at(-1) + 1;
  platforms(line, indices,alignBranches,pilot);
  const tunnels=grade(line, indices.map(i => line[i]), world,region,pilot);
  const stations = indices.map((k, i) => ({
    ...line[k], id: 'prt-' + NAMES[i].toLowerCase().replace(' ', '-'), name: NAMES[i], zh: ZH[i],
  }));
  const { schedule, factor } = timetables(line, indices);
  function sample(distance) {
    const d = clamp(distance, 0, line.at(-1).d);
    const { x, z, a, b, f } = segment(line, d);
    return {
      x, z, d, y: lerp(a.y, b.y, f),
      yaw: wrap(a.yaw + f * wrap(b.yaw - a.yaw)), pitch: lerp(a.pitch, b.pitch, f),
    };
  }
  function ride(from, to, elapsed, rate = 1) {
    if (!Number.isInteger(from) || !Number.isInteger(to) || !stations[from] || !stations[to]
      || !(rate > 0) || !Number.isFinite(rate)) throw new RangeError('Invalid PRT trip');
    const start = stations[from].d, finish = stations[to].d;
    if (from === to) return { ...sample(start), speed: 0, arrived: true, progress: 1, duration: 0 };
    const reverse = from > to;
    const steps = reverse ? schedule(to, from) : schedule(from, to);
    const total = steps.at(-1).t;
    const duration = total / (factor * rate), arrived = elapsed >= duration;
    let d = arrived ? finish : start, speed = 0;
    if (!arrived && elapsed > 0) {
      const t = (reverse ? 1 - elapsed / duration : elapsed / duration) * total;
      const i = interval(steps, t, 't'), a = steps[i], b = steps[i + 1];
      const v = lerp(a.v, b.v, (t - a.t) / (b.t - a.t));
      d = a.d + 0.5 * (v + a.v) * (t - a.t);
      speed = v * factor;
    }
    const pose = sample(d);
    if (reverse) {
      pose.yaw = wrap(pose.yaw + Math.PI);
      pose.pitch *= -1;
    }
    return { ...pose, speed, arrived, progress: Math.abs((d - start) / (finish - start)), duration };
  }
  return { stations, line, sample, ride, tunnels, pilot };
}
