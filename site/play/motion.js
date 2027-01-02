// Coordinates are metres east (+x), south (+z), and above the elevation datum (+y).
// Yaw turns clockwise from north. All speeds are signed metres per second.
import {displays,displayFootprint} from './circle-sites.js';
import {bridgeLayers} from './params/bridges.js';
import {brooksLayers} from './params/brooks-walk.js';
import {bankSurface} from './params/brooks-court.js';
import {serviceSurface} from './params/brooks-north22.js';
import {wallSurface} from './params/lots48.js';
import {stairGround} from './params/entry-yard.js';
import {stairs69} from './params/north69.js';
import {rampSurface} from './params/brooks-ramp22.js';
import {courtSurfaces} from './params/courts20.js';
import {arnoldFloor} from './arnold-walk20.js';
import {concourseLayers} from './params/reynolds-walk.js';
import {downtownLayers} from './params/downtown17.js';
import {downtown18Layers} from './params/downtown18.js';
import {residenceLayers} from './params/residence18.js';
import {stadiumSteps} from './stadium59.js';
import {bowlSteps,seatRows} from './params/ballpark69.js';
import {tunnelLayers} from './gates60.js';
import {dockLayer} from './params/yards66.js';

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const CELL = 16;
const BODY = 0.55;
// Game-only landscaping. Keep these separate from the measured tree catalogue.
const planting = [
  [17.2, -57.2, 11.7, '#d97b24'], [26, -77.4, 12.2, '#da9526'],
  [-2.4, -61.9, 8.6, '#95a333'], [5.5, -84.6, 9.1, '#c55d30'],
];
const lamps = [[-8,-63],[1,-90],[18,-52],[30,-83],[-9,-86],[31,-54],[43,-76],[41,-55]];

export function terrainSampler({ width, depth, x0=-width/2, z0=-depth/2, terrain: { cols, rows, heights } }) {
  return (x, z) => {
    const u = clamp((x-x0) / width * (cols - 1), 0, cols - 1);
    const v = clamp((z-z0) / depth * (rows - 1), 0, rows - 1);
    const col = Math.min(Math.floor(u), cols - 2);
    const row = Math.min(Math.floor(v), rows - 2);
    const i = row * cols + col;
    const a = u - col, b = v - row;
    // Match the mesh's SW–NE diagonal, including cells on the last row/column.
    if (a + b <= 1) {
      return heights[i] * (1 - a - b) + heights[i + 1] * a + heights[i + cols] * b;
    }
    return heights[i + 1 + cols] * (a + b - 1)
      + heights[i + 1] * (1 - b) + heights[i + cols] * (1 - a);
  };
}

// A finer grid of offsets in cm, on the same triangles as the ground mesh.
// It is zero along its border, so the two surfaces meet without a step.
export function fineSampler(fine,sample){
  if(!fine)return sample;
  const {x0,z0,cols,rows}=fine,width=cols-1,depth=rows-1;
  const raw=atob(fine.cm),view=new DataView(Uint8Array.from(raw,c=>c.charCodeAt(0)).buffer);
  const heights=Float32Array.from({length:cols*rows},(_,i)=>view.getInt16(2*i,true)/100);
  const offset=terrainSampler({width,depth,x0,z0,terrain:{cols,rows,heights}});
  return (x,z)=>x<x0||z<z0||x>x0+width||z>z0+depth?sample(x,z):sample(x,z)+offset(x,z);
}

// Return the vector from the nearest obstacle edge on contact. A single point
// acts as a circular trunk. The parity check also catches deep interior points.
function contact(ring, radius, x, z) {
  let inside = false;
  let min = Infinity, nx, nz;
  let [ax, az] = ring[ring.length - 1];
  for (const [bx, bz] of ring) {
    const dx = bx - ax, dz = bz - az;
    if ((az > z) !== (bz > z) && x < ax + (z - az) * dx / dz) inside = !inside;
    const t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1);
    const rx = x - ax - t * dx, rz = z - az - t * dz;
    const d2 = rx * rx + rz * rz;
    if (d2 < min) {
      min = d2;
      nx = rx;
      nz = rz;
    }
    ax = bx;
    az = bz;
  }
  return inside || min <= radius * radius ? [nx, nz] : null;
}

function obstacleIndex({ width, depth, x0=-width/2, z0=-depth/2, buildings, trees, water, channels=[], blockers=[] }, garden, poles, fixtures) {
  const cols = Math.ceil(width / CELL), rows = Math.ceil(depth / CELL);
  const cells = Array.from({ length: cols * rows }, () => []);
  const col = x => clamp(Math.floor((x-x0) / CELL), 0, cols - 1);
  const row = z => clamp(Math.floor((z-z0) / CELL), 0, rows - 1);

  function add(ring, radius, water=false) {
    const xs = ring.map(p => p[0]), zs = ring.map(p => p[1]);
    const minX = Math.min(...xs) - radius, maxX = Math.max(...xs) + radius;
    const minZ = Math.min(...zs) - radius, maxZ = Math.max(...zs) + radius;
    const left = col(minX), right = col(maxX), top = row(minZ), bottom = row(maxZ);
    const obstacle = { ring, radius, minX, maxX, minZ, maxZ, water };
    for (let j = top; j <= bottom; ++j) {
      // The Monongahela winds across kilometres of the map. A single
      // rectangle otherwise sends even uphill footpaths to all 317 edges.
      let lo = left, hi = right;
      if (ring.length > 100) {
        const rowMin = z0 + j * CELL - radius, rowMax = rowMin + CELL + 2 * radius;
        lo = cols; hi = -1;
        let [ax, az] = ring.at(-1);
        for (const [bx, bz] of ring) {
          if (Math.min(az, bz) <= rowMax && Math.max(az, bz) >= rowMin) {
            lo = Math.min(lo, col(Math.min(ax, bx) - radius));
            hi = Math.max(hi, col(Math.max(ax, bx) + radius));
          }
          ax = bx; az = bz;
        }
      }
      for (let i = lo; i <= hi; ++i) cells[i + j * cols].push(obstacle);
    }
  }

  for (const { ring,collisionRing,open,postsOnly } of buildings) if(!open&&!postsOnly)add(collisionRing??ring, BODY);
  for (const {ring} of blockers) add(ring,BODY);
  for (const ring of water) add(ring, BODY + 0.5, true);
  for (const ring of channels) add(ring,BODY,true);
  for (const [x, z] of trees) add([[x, z]], BODY + 0.18);
  for (const [x, z] of garden) add([[x, z]], BODY + 0.24);
  for (const pt of poles) add([pt], BODY + 0.16);
  for (const ring of fixtures) add(ring, BODY);

  return (x, z, onDeck=false) => {
    if (x<x0+BODY||x>x0+width-BODY) return [1, 0];
    if (z<z0+BODY||z>z0+depth-BODY) return [0, 1];
    for (const item of cells[col(x) + row(z) * cols]) {
      if (onDeck && item.water) continue;
      if (x < item.minX || x > item.maxX || z < item.minZ || z > item.maxZ) continue;
      const hit = contact(item.ring, item.radius, x, z);
      if (hit) return hit;
    }
    return null;
  };
}

// A descending well replaces the cut-out strip of ground. On the return
// flight of the HSC stairs a pedestrian can stay on the path underneath.
function stairLayers({well:e,raised:r},base,ground){
  function heightAt(x,z,y){
    if(x>=e.x0&&x<=e.x1&&z>=e.z0&&z<=e.z1){
      const u=(x-e.x)*e.dx+(z-e.z)*e.dz;
      if(u>=e.deck&&!(y<ground(x,z)-1.5))return ground(x,z);
      if(u>=0&&u<=e.L&&Math.abs((x-e.x)*e.dz-(z-e.z)*e.dx)<=e.w)
        return e.height(u)+Math.max(0,1-u/.8)*(ground(x,z)-e.top);
    }
    if(Math.abs(x-r.s.x)<14&&Math.abs(z-r.s.z)<10){
      const [u,v]=r.local(x,z),h=r.height(u,v);
      if(h!=null&&!(y<h-1.8&&h-ground(x,z)>2.5)){
        if(u>r.lo-r.w&&v<r.joint){
          // The lower walk meets the first nosing obliquely from the west.
          const toe=r.start+Math.max(0,r.lo-u)*.11,t=Math.max(0,v-toe);
          return r.bottom+(r.mid-r.bottom)*t/(r.joint-toe)+
            Math.max(0,1-t/.85)*(ground(x,z)-r.bottom);
        }
        return h;
      }
    }
    return base.heightAt(x,z,y);
  }
  function obstacleAt(x,z,y){
    const hit=base.obstacleAt(x,z,y);
    if(hit||!Number.isFinite(y))return hit;
    if(x>=e.x0&&x<=e.x1&&z>=e.z0&&z<=e.z1){
      const u=(x-e.x)*e.dx+(z-e.z)*e.dz,v=(x-e.x)*e.dz-(z-e.z)*e.dx;
      if(u>=e.deck&&u<e.L){
        if(y<ground(x,z)-1.5){
          if(Math.abs(v)>=e.w-.055-BODY)return [-e.dz,e.dx];
        }else if(u<e.deck+BODY&&Math.abs(v)<e.w)return [e.dx,e.dz];
      }
    }
    if(Math.abs(x-r.s.x)>14||Math.abs(z-r.s.z)>10)return hit;
    const [u,v]=r.local(x,z),h=r.height(u,v);
    // Below the flight, allow a full standing height plus the tread slab.
    if(h==null||(y<h-1.8&&h-ground(x,z)>2.5))return null;
    const c=Math.cos(r.s.yaw),s=Math.sin(r.s.yaw);
    if(y<h-.38)return [c,s];
    // Handrails belong to the raised surface alone. The approach at the
    // first riser and both exits onto the wide half-landing remain open.
    const gap=r.w-.055-BODY;
    if(v>r.bend+gap||v<r.end-gap)return [-s,c];
    if(v<r.start+.32&&Math.abs(u-r.lo)<r.w)return null;
    if(u<r.hi-gap||u>r.lo+gap)return [c,s];
    if(u>r.hi+gap&&u<r.lo-gap&&v<r.bend-gap)return v<r.joint?[c,s]:[-s,c];
    return null;
  }
  return {heightAt,obstacleAt};
}

// A lamp blocks the walker, but the pavement must continue under its base.
// Keep this small local layer separate from the ground and building survey.
function streetObstacles(points,groundAt,base) {
  const cells=new Map(),key=(x,z)=>Math.floor(x/8)+4096*Math.floor(z/8);
  for(const [x,z,r] of points){
    const radius=BODY+r;
    for(let i=Math.floor((x-radius)/8);i<=Math.floor((x+radius)/8);i++)
      for(let j=Math.floor((z-radius)/8);j<=Math.floor((z+radius)/8);j++){
        const k=i+4096*j;
        if(!cells.has(k))cells.set(k,[]);
        cells.get(k).push([x,z,radius*radius,groundAt(x,z)]);
      }
  }
  return (x,z,y)=>{
    const hit=base(x,z,y);
    if(hit)return hit;
    const near=cells.get(key(x,z));
    if(near)for(const [u,v,r2,h] of near){
      const dx=x-u,dz=z-v;
      if(dx*dx+dz*dz<=r2&&!(Math.abs(y-h)>2.3))return [dx,dz];
    }
    return null;
  };
}

export function createWorld(data) {
  const downtown = data.buildings.some(b => b.id === 'way_154524440');
  const garden = downtown ? planting : [], poles = downtown ? lamps : [];
  const fixtures = downtown ? displays.map(displayFootprint) : [];
  const groundAt=serviceSurface(data,bankSurface(data,data.fine?(data.region?.inset?f=>stairs69(stairGround(wallSurface(f))):f=>f)(data.fine.reduce((sample,fine)=>fineSampler(fine,sample),terrainSampler(data))):terrainSampler(data))), obstacles=obstacleIndex(data,garden,poles,fixtures);
  const outer=data.bridges?.length?bridgeLayers(groundAt,obstacles,data.creekBridges):
    {heightAt:groundAt,obstacleAt:(x,z)=>obstacles(x,z)};
  const surface=data.concourse?concourseLayers(outer,groundAt):outer;
  const stairSurface=data.stepSites?stairLayers(data.stepSites,surface,groundAt):surface;
  const hillside=data.brooksWalk?brooksLayers(data.brooksWalk,stairSurface,groundAt):stairSurface;
  const prior=data.downtown17?downtownLayers(hillside,groundAt):hillside;
  const {heightAt:floor,obstacleAt:base}=data.region?.inset?residenceLayers(downtown18Layers(prior)):prior;
  const courts=data.courts20?courtSurfaces(floor,groundAt):floor;
  const cityFloor=data.arnold20?arnoldFloor(data.arnold20,courts):courts;
  const upper=stadiumSteps(data.courtBank&&data.region?.inset?rampSurface(cityFloor):cityFloor);
  const lower=tunnelLayers(upper,data.streetObjects?.length?streetObstacles(data.streetObjects,groundAt,base):base);
  const {heightAt,obstacleAt}=data.region?.inset?dockLayer(bowlSteps(lower.heightAt),seatRows(lower.obstacleAt)):lower,{covered}=lower;
  const canPave = (x,z,y) => !base(x,z,y);
  const canStand = (x, z, y) => !obstacleAt(x, z, y);
  // Outdoor waypoints on pedestrian ground around Woodburn Circle.
  const stops = [
    { id: 'way_154524440', name: 'Woodburn Hall', x: -10.8, z: -77.5, radius: 4 },
    { id: 'way_154524516', name: 'Chitwood Hall', x: 22, z: -81, radius: 4 },
    { id: 'way_154927088', name: 'Martin Hall', x: 10.5, z: -56, radius: 4 },
  ];
  const x = 28, z = -64;
  const spawn = { x, z, yaw: Math.atan2(stops[0].x - x, z - stops[0].z) };
  return { heightAt, groundAt, covered, canStand, canPave, obstacleAt, spawn, stops, garden, poles, fixtures };
}

export function createPlayer(world) {
  const { x, z, yaw } = world.spawn;
  return { x, z, yaw, y: world.heightAt(x, z), speed: 0, bike: false };
}

export function reset(world, player) {
  Object.assign(player, createPlayer(world), { bike: player.bike });
}

function move(world, player, dx, dz) {
  const { x, y, z } = player;
  const hit = world.obstacleAt(x + dx, z + dz, y);
  if (hit) {
    // Remove only the component into the wall so a diagonal approach slides.
    const [nx, nz] = hit;
    const projection = (nx * dx + nz * dz) / (nx * nx + nz * nz || 1);
    dx -= projection * nx;
    dz -= projection * nz;
    if (!world.canStand(x + dx, z + dz, y)) return false;
  }
  const distance = Math.hypot(dx, dz);
  if (distance < 1e-7) return false;
  const nextY = world.heightAt(x + dx, z + dz, y);
  if (Math.abs(nextY - y) > distance * 0.8) return false;
  player.x = x + dx;
  player.z = z + dz;
  player.y = nextY;
  return true;
}

// `pace` is the speed on foot without Shift. The route tests keep the faster one.
export function step(world, player, { forward = 0, turn = 0, sprint = false, pace = 3.4 }, dt) {
  if (!(dt > 0)) return;
  // Bound catch-up after a suspended tab and keep travel below the body radius.
  const elapsed = Math.min(dt, 0.25);
  const ticks = Math.ceil(elapsed * 60);
  const h = elapsed / ticks;
  const bike = player.bike;
  const top = bike ? (sprint ? 13 : 9) : (sprint ? 6 : pace);
  let target = clamp(forward, -1, 1) * (forward < 0 ? Math.min(2.2, top) : top);
  const steering = clamp(turn, -1, 1);
  for (let i = 0; i < ticks; ++i) {
    const braking = player.speed * target < 0 || Math.abs(player.speed) > Math.abs(target);
    const rate = bike ? (braking ? 11 : 5) : (braking ? 26 : 18);
    player.speed += clamp(target - player.speed, -rate * h, rate * h);
    const turnRate = bike ? 2.6 - Math.min(1, Math.abs(player.speed) / 13) : 2.55;
    player.yaw += steering * turnRate * h;
    if (player.speed === 0) continue;
    const d = player.speed * h;
    if (!move(world, player, Math.sin(player.yaw) * d, -Math.cos(player.yaw) * d)) {
      player.speed = 0;
      target = 0; // Keep steering, but don't accelerate again in this frame.
    }
  }
}
