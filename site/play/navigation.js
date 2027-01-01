import { createPlaces } from './places.js';
import {paintBridgeRoutes,bridgeWalk} from './params/bridges.js';
import {lowerBridgePath} from './params/creek-bridges.js';

// A two-metre lattice aligns with the four-metre terrain and its SW–NE split.
// Footpaths cost least, then roads, then open ground. The mask includes an
// extra shoulder around obstacles so paths leave room to steer.
const STEP = 2;
const distance = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);
const directions = [[0,-1], [1,0], [0,1], [-1,0], [1,-1], [1,1], [-1,1], [-1,-1]];

function inside({ x, z }, ring) {
  let odd = false;
  let [u, v] = ring.at(-1);
  for (const [a, b] of ring) {
    if ((b > z) !== (v > z) && x < a + (z - b) * (u - a) / (v - b)) odd = !odd;
    u = a;
    v = b;
  }
  return odd;
}

function buildGrid(data, world, bounds) {
  const left = -bounds.x0, top = -bounds.z0;
  const cols = (bounds.x1 - bounds.x0) / STEP + 1, rows = (bounds.z1 - bounds.z0) / STEP + 1;
  const count = cols * rows;
  const point = i => ({ x: (i % cols) * STEP - left, z: Math.floor(i / cols) * STEP - top });
  const index = (x, z) => Math.round((z + top) / STEP) * cols + Math.round((x + left) / STEP);
  const weight = new Uint8Array(count).fill(data.core ? 26 : 17);
  const height = new Float32Array(count).fill(NaN);

  // Rasterise short, round-ended line segments in their own bounding boxes.
  function brush([x,z], [u,v], r, cost) {
    if (Math.min(x,u) > bounds.x1+r || Math.max(x,u) < bounds.x0-r ||
        Math.min(z,v) > bounds.z1+r || Math.max(z,v) < bounds.z0-r) return;
    const dx = u - x, dz = v - z, len = dx * dx + dz * dz || 1;
    const x0 = Math.max(0, Math.ceil((Math.min(x,u) - r + left) / STEP));
    const z0 = Math.max(0, Math.ceil((Math.min(z,v) - r + top) / STEP));
    const x1 = Math.min(cols - 1, Math.floor((Math.max(x,u) + r + left) / STEP));
    const z1 = Math.min(rows - 1, Math.floor((Math.max(z,v) + r + top) / STEP));
    for (let j = z0; j <= z1; j++) {
      for (let i = x0; i <= x1; i++) {
        const a = i * STEP - left - x, b = j * STEP - top - z;
        const t = Math.min(1, Math.max(0, (a * dx + b * dz) / len));
        if ((a - t * dx) ** 2 + (b - t * dz) ** 2 <= r * r) {
          const k = i + j * cols;
          weight[k] = Math.min(weight[k], cost);
        }
      }
    }
  }

  for (const {kind, points, width, lower} of data.roads) {
    if(lower)continue;
    const foot = ['footway', 'path', 'cycleway', 'pedestrian'].includes(kind);
    // In the extended region many streets have a separate mapped sidewalk.
    // Keep these cheaper than following the carriageway or crossing a lawn.
    const cost = data.core ? (foot ? 9 : kind==='steps' ? 11 :
      ['primary','secondary','trunk','tertiary'].includes(kind) ? 22 : 16) :
      (foot ? 10 : kind === 'steps' ? 14 : 12);
    for (let i = 1; i < points.length; i++)
      brush(points[i-1], points[i], width / 2 + 0.75, cost);
  }
  // Use the same surveyed ground floor as motion, including recessed entrances.
  for (const ring of [...data.buildings.filter(b=>!b.open&&!b.postsOnly).map(b => b.collisionRing??b.ring), ...data.water, ...(data.channels??[]), ...world.fixtures, ...(data.blockers || []).map(b => b.ring)]) {
    if (ring.every(([x]) => x < bounds.x0-1.6) || ring.every(([x]) => x > bounds.x1+1.6) ||
        ring.every(([,z]) => z < bounds.z0-1.6) || ring.every(([,z]) => z > bounds.z1+1.6)) continue;
    let prev = ring.at(-1);
    const crossings = new Map();
    for (const p of ring) {
      brush(prev, p, 1.6, 0);
      const [a,b] = prev, [c,d] = p;
      for (let j = Math.ceil((Math.min(b,d) + top) / STEP); j * STEP < Math.max(b,d) + top; j++) {
        if (j < 0 || j >= rows) continue;
        if (!crossings.has(j)) crossings.set(j, []);
        crossings.get(j).push((a + (c - a) * (j * STEP - top - b) / (d - b) + left) / STEP);
      }
      prev = p;
    }
    for (const [j, xs] of crossings) {
      xs.sort((a,b) => a - b);
      for (let k = 1; k < xs.length; k += 2) {
        const first = Math.max(0, Math.ceil(xs[k-1])), last = Math.min(cols, Math.ceil(xs[k]));
        if (last > first) weight.fill(0, j * cols + first, j * cols + last);
      }
    }
  }
  for (const list of [data.trees, world.garden, world.poles]) {
    for (const p of list) brush(p, p, 1.45, 0);
  }
  paintBridgeRoutes(data,world,{bounds,weight,cols,step:STEP});
  // A clear cell must not skip the fine collision test near street furniture.
  for(const p of data.streetObjects??[])brush(p,p,1.46+p[2],0);
  for(const [a,b] of data.stairRails??[])brush(a,b,1.67,0);
  weight.fill(0, 0, cols);
  weight.fill(0, count - cols);
  for (let i = cols; i < count; i += cols) weight[i] = weight[i-1] = 0;
  // Skip point-in-polygon checks in open cells during line simplification.
  // A point inside a 2 m cell is within sqrt(2) of a corner. Any outside
  // obstacle within 1.05 m of the cell is within hypot(1.05,1) of a corner.
  // Both distances are covered by the mask's 1.45 m / 1.6 m brushes.
  function clearCell(x, z) {
    if (x <= bounds.x0 || x >= bounds.x1 || z <= bounds.z0 || z >= bounds.z1) return false;
    const i = Math.floor((x + left) / STEP) + Math.floor((z + top) / STEP) * cols;
    return weight[i] && weight[i+1] && weight[i+cols] && weight[i+cols+1];
  }
  return { point, index, cols, count, weight, height, clearCell };
}

// Bridge aprons may cut across a terrain triangle at any angle. Validate the
// transition at walking intervals even when both lattice endpoints look flat.
function approachClear(world,x,z,dx,dz,span,y){
  const n=Math.ceil(span/.1);
  for(let i=1;i<=n;i++){
    const next=world.heightAt(x+dx*i/n,z+dz*i/n);
    if(Math.abs(next-y)>.76*span/n+1e-6)return false;
    y=next;
  }
  return true;
}

// Height is linear inside a terrain triangle. Test every grid and diagonal
// crossing so even a very short steep part of a shortcut is detected.
function visible(world, a, b, clearCell) {
  const len = distance(a,b);
  if (len < 1e-7) return true;
  const dx = b.x-a.x, dz = b.z-a.z;
  const knots = [1];
  // Both the regional survey and the downtown mesh use this same 4 m
  // lattice (origins differ by an integer number of cells on both axes).
  function split(start, end) {
    const high = Math.max(start,end);
    for (let v = Math.floor(Math.min(start,end)) + 1; v < high; v++)
      knots.push((v-start)/(end-start));
  }
  split((a.x+450)/4, (b.x+450)/4);
  split((a.z+350)/4, (b.z+350)/4);
  split((a.x+a.z+800)/4, (b.x+b.z+800)/4);
  knots.sort((u,v)=>u-v);
  let previous = world.heightAt(a.x,a.z), last = 0;
  if(world.groundAt&&
      !approachClear(world,a.x,a.z,dx,dz,len,previous))return false;
  for (const t of knots) {
    const y = world.heightAt(a.x+dx*t,a.z+dz*t);
    if (Math.abs(y-previous) > .78*len*(t-last)+1e-7) return false;
    previous = y;
    last = t;
  }
  // Two rails add clearance for grazing contact between samples. The
  // smallest collider has a 55 cm radius after accounting for the rider.
  const n = Math.ceil(len / 0.32);
  const ax = dz*.035/len, az = -dx*.035/len;
  for (let i = .5; i < n; i++) {
    const x = a.x+dx*i/n, z = a.z+dz*i/n;
    if (clearCell && clearCell(x+ax,z+az) && clearCell(x-ax,z-az)) continue;
    if (!world.canStand(x+ax,z+az) || !world.canStand(x-ax,z-az)) return false;
  }
  return true;
}

// Keep the trail close to the road chosen by the search. A line of sight
// across a lawn is useful at a bend, but should not erase the entire walk.
function simplify(world, trail, clearCell) {
  const result = [trail[0]];
  let i = 0;
  while (i < trail.length - 1) {
    const a = trail[i];
    let j = Math.min(i + 12, trail.length - 1);
    for (; j > i; j--) {
      const b = trail[j], limit = 1.5 * distance(a, b);
      let straight = true;
      for (let k = i+1; k < j; k++) {
        const p = trail[k];
        if (Math.abs((p.x-a.x)*(b.z-a.z) - (p.z-a.z)*(b.x-a.x)) > limit) {
          straight = false;
          break;
        }
      }
      if (straight && visible(world, a, b, clearCell)) break;
    }
    if (j === i) return [];
    if (distance(a, trail[j]) > 0.001) result.push(trail[j]);
    i = j;
  }
  return result;
}

function makeRouter(data, world, bounds) {
  const {point, index, cols, count, weight, height, clearCell} = buildGrid(data, world, bounds);
  // Ground with a one-metre pitch can hide a steep step between two lattice points.
  const dense=(x,z)=>!!data.fine?.some(f=>x>=f.x0-STEP&&x<=f.x0+f.cols&&z>=f.z0-STEP&&z<=f.z0+f.rows);
  const cost = new Float32Array(count), score = new Float32Array(count);
  const parent = new Int32Array(count), position = new Int32Array(count);
  const heap = new Int32Array(count);
  let length;
  function set(i, node) {
    heap[i] = node;
    position[node] = i;
  }
  function queue(node) {
    let i = position[node] || ++length;
    while (i > 1 && score[node] < score[heap[i >> 1]]) {
      set(i, heap[i >> 1]);
      i >>= 1;
    }
    set(i, node);
  }
  function pop() {
    const best = heap[1], tail = heap[length--];
    let i = 1;
    while (i * 2 <= length) {
      let k = i * 2;
      if (k < length && score[heap[k+1]] < score[heap[k]]) k++;
      if (score[tail] <= score[heap[k]]) break;
      set(i, heap[k]);
      i = k;
    }
    if (length) set(i, tail);
    position[best] = -1;
    return best;
  }
  function anchor(p) {
    let closest = -1, best = 7;
    const center = index(p.x,p.z);
    for (let r = 0; r <= 3; r++) {
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        if (Math.max(Math.abs(i),Math.abs(j)) !== r) continue;
        const k = center + i + j * cols;
        if (!weight[k]) continue;
        const q = point(k), d = distance(p,q);
        if (d < best && visible(world,p,q)) {
          best = d;
          closest = k;
        }
      }
      if (closest >= 0) break;
    }
    return closest;
  }

  // A* with an indexed binary min-heap. Bias long cross-campus walks towards
  // the goal rather than expanding every lower-cost path on the far side of town.
  return (from, to) => {
    const start = anchor(from), goal = anchor(to);
    if (start < 0 || goal < 0) return [];
    const end = point(goal);
    const lengthMetres=distance(from,to);
    const bias=data.region?.inset&&lengthMetres>1000?26:data.core&&lengthMetres>650?14:10;
    const origin = point(start);
    height[start] = world.heightAt(origin.x, origin.z);
    position.fill(0);
    length = 0;
    cost[start] = score[start] = 0;
    parent[start] = -1;
    queue(start);
    while (length) {
      const cur = pop();
      if (cur === goal) {
        const path = [to];
        for (let k = goal; k !== -1; k = parent[k]) path.push(point(k));
        path.push(from);
        return simplify(world, path.reverse(), clearCell);
      }
      const {x,z} = point(cur);
      for (const [dx,dz] of directions) {
        const next = cur + dz * cols + dx;
        if (position[next] < 0 || !weight[next]) continue;
        const diagonal = dx && dz;
        if (diagonal && (!weight[cur + dx] || !weight[cur + dz * cols])) continue;
        const span = diagonal ? STEP * Math.SQRT2 : STEP;
        if (Number.isNaN(height[next])) height[next] = world.heightAt(x + dx * STEP, z + dz * STEP);
        const rise = Math.abs(height[next] - height[cur]);
        if (rise > span * 0.74) continue;
        if(world.groundAt&&
           (dense(x,z)||Math.abs(world.groundAt(x,z)-height[cur])>.003||
            Math.abs(world.groundAt(x+dx*STEP,z+dz*STEP)-height[next])>.003)&&
           !approachClear(world,x,z,dx*STEP,dz*STEP,span,height[cur]))continue;
        // SE/NW moves may cross a triangle diagonal midway through a step.
        if (dx === dz) {
          const mid = world.heightAt(x + dx,z + dz);
          if (Math.max(Math.abs(height[cur]-mid), Math.abs(height[next]-mid)) > span * 0.37) continue;
        }
        const g = cost[cur] + (weight[next] + weight[cur]) * span / 2 + rise * 12;
        if (position[next] && cost[next] <= g) continue;
        parent[next] = cur;
        cost[next] = g;
        const ex = Math.abs(x + dx * STEP - end.x), ez = Math.abs(z + dz * STEP - end.z);
        // Octile distance is the shortest unobstructed eight-way walk.
        score[next] = g + bias * (Math.max(ex,ez) + Math.min(ex,ez) * (Math.SQRT2 - 1));
        queue(next);
      }
    }
    return [];
  };
}

export function createNavigation(data, world) {
  const {places, tours} = createPlaces(data.core || data, world);
  function pick(pt) {
    // The game registers regional destinations after creating navigation.
    // Rebuild this small map only when picking, including removed PRT shells.
    const byId = new Map(places.map(p => [p.footprintId || p.id, p]));
    byId.set('way_394509180', byId.get('way_545331750'));
    byId.set('way_1051963109', byId.get('way_1098343896'));
    for (const list of data.core ? [data.core.buildings, data.outside] : [data.buildings]) {
      const hit = list.find(b => byId.get(b.id) && inside(pt, b.ring));
      if (hit) return byId.get(hit.id);
    }
    let best = 12, result = null;
    for (const place of places) {
      const d = distance(pt,place);
      if (d < best) { result = place; best = d; }
    }
    return result;
  }
  const x0 = data.x0 ?? -data.width / 2, z0 = data.z0 ?? -data.depth / 2;
  const region = { x0, z0, x1: x0 + data.width, z1: z0 + data.depth };
  const windows = new Map();
  function midpoint(a,b,margin) {
    // Join long legs on an open lattice point. A wider retry uses another
    // part of the corridor in case the first point lies on a river island.
    const t=margin>160 ? .41 : .5;
    const x=Math.round((a.x+(b.x-a.x)*t)/STEP)*STEP;
    const z=Math.round((a.z+(b.z-a.z)*t)/STEP)*STEP;
    for(let r=0;r<=240;r+=4){
      for(let i=0;i<(r?16:1);i++){
        const angle=i*Math.PI/8;
        const u=x+Math.round(Math.cos(angle)*r/STEP)*STEP;
        const v=z+Math.round(Math.sin(angle)*r/STEP)*STEP;
        if(!world.canStand(u,v))continue;
        const h=world.heightAt(u,v);
        if(directions.every(([dx,dz])=>world.canStand(u+dx*2,v+dz*2)&&
          Math.abs(world.heightAt(u+dx*2,v+dz*2)-h)<1))return {x:u,z:v};
      }
    }
  }
  function search(a, b, margin, depth=0) {
    const snap = value => Math.floor(value / 128) * 128;
    const box = !data.core ? region : {
      x0: Math.max(region.x0, snap(Math.min(a.x,b.x) - margin)),
      z0: Math.max(region.z0, snap(Math.min(a.z,b.z) - margin)),
      x1: Math.min(region.x1, -snap(-Math.max(a.x,b.x) - margin)),
      z1: Math.min(region.z1, -snap(-Math.max(a.z,b.z) - margin)),
    };
    // 25 bytes per 2 m cell. A diagonal search across the full 8 by 12 km
    // map would otherwise allocate more than half a gigabyte on one click.
    const area=(box.x1-box.x0)*(box.z1-box.z0);
    if(data.region?.inset&&area>6400000){
      if(depth>=5)return [];
      const mid=midpoint(a,b,margin);
      if(!mid)return [];
      const left=search(a,mid,margin,depth+1);
      if(!left.length)return [];
      const right=search(mid,b,margin,depth+1);
      return right.length?left.concat(right.slice(1)):[];
    }
    const key = [box.x0,box.z0,box.x1,box.z1].join(',');
    let route = windows.get(key);
    if (!route) {
      route = makeRouter(data,world,box);
      // Retain only small local windows. Cross-campus searches release
      // the heap and cost arrays as soon as the polyline is available.
      if (area <= 800000) {
        if (windows.size >= 2) windows.delete(windows.keys().next().value);
        windows.set(key, route);
      }
    }
    return route(a,b);
  }
  let previous = [];
  function path(from, to) {
    if(from&&to&&(Number.isFinite(from.y)||Number.isFinite(to.y))){
      const low=lowerBridgePath(data,world,from,to,path);
      if(low)return low;
    }
    if (![from,to].every(p => p && Number.isFinite(p.x) && Number.isFinite(p.z) &&
        world.canStand(p.x,p.z))) return [];
    const a = {x:from.x, z:from.z}, b = {x:to.x, z:to.z};
    if (distance(a,b) < (data.core ? 12 : 44) && visible(world,a,b)) return [a,b];
    if (data.core && previous.length && distance(b,previous.at(-1)) < 1e-6 &&
        distance(a,previous[0]) <= 10) {
      // Guidance refreshes every few metres. Rejoin the existing walk at
      // a visible waypoint instead of repeating a multi-kilometre search.
      for (let i = Math.min(4,previous.length-1); i > 0; i--) {
        if (i > 1 && distance(a,previous[i-1]) > 8) continue;
        if (distance(a,previous[i]) < 42 && visible(world,a,previous[i])) {
          previous = [a, ...previous.slice(i)];
          return previous.map(p => ({...p}));
        }
      }
    }
    function walkingLeg(p,q){
      return bridgeWalk(data,world,p,q,search)??search(p,q,160);
    }
    // A full north–south search can cut across an isolated bank on both
    // midpoint attempts. Prefer the well-connected Downtown paths when
    // they already lie within five per cent of the direct city corridor.
    let trail;
    const hub=world.spawn,len=distance(a,b);
    const viaDowntown=()=>{
      const middle={x:hub.x,z:hub.z};
      const left=walkingLeg(a,middle);
      if(!left.length)return [];
      const right=walkingLeg(middle,b);
      return right.length?left.concat(right.slice(1)):[];
    };
    const allowHub=data.region?.inset&&len>1200&&Math.min(distance(a,hub),distance(b,hub))>200;
    const preferHub=allowHub&&len>2800&&distance(a,hub)+distance(b,hub)<len*1.12;
    if(preferHub)trail=viaDowntown();
    if(!trail?.length)trail=walkingLeg(a,b);
    // The 2 m grid's shoulder can isolate the Brooks plaza between
    // the new curved railing and stair wall. Join the mapped walk at
    // mid-segment only if the actual approach is clear in both layers.
    if(!trail.length&&data.brooksWalk?.plazaExit){
      const [p,q]=data.brooksWalk.plazaExit;
      const exit={x:(p[0]+q[0])/2,z:(p[1]+q[1])/2};
      if(distance(a,exit)<15&&visible(world,a,exit)){
        const next=walkingLeg(exit,b);
        if(next.length)trail=[a,...next];
      }
      if(!trail.length&&distance(b,exit)<15&&visible(world,exit,b)){
        const prev=walkingLeg(a,exit);
        if(prev.length)trail=[...prev,b];
      }
    }
    // A split at an arbitrary open cell can land on the wrong riverbank
    // (e.g. Engineering to South Park). Retry on a connected campus path.
    if(!trail.length&&allowHub&&!preferHub)trail=viaDowntown();
    if (!trail.length && data.core) trail = search(a,b,512);
    // The footpath below the Engineering PRT platforms is narrower than the grid's shoulders.
    const pass=data.underpass;
    if(trail.length&&pass&&pass.some(p=>distance(a,p)<250||distance(b,p)<250)){
      const cost=line=>line.slice(1).reduce((sum,p,i)=>sum+distance(line[i],p),0);
      for(const way of [pass,[...pass].reverse()]){
        const [p,q]=[way[0],way.at(-1)];
        if(distance(a,p)+cost(way)+distance(q,b)>cost(trail)-20)continue;
        const head=distance(a,p)<12&&visible(world,a,p)?[a,p]:search(a,p,160),tail=head.length?distance(q,b)<12&&visible(world,q,b)?[q,b]:search(q,b,160):[];
        if(!tail.length)continue;
        const line=[...head,...way.slice(1,-1),...tail];
        if(cost(line)<cost(trail)-20)trail=line;
      }
    }
    if (data.core) previous = trail.map(p => ({...p}));
    return trail;
  }
  return {places, tours, path, pick};
}
