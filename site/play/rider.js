import {campusPerson} from './people30.js';
import * as T from './vendor/three.module.min.js';

const V = T.Vector3;
const up = new V(0, 1, 0);
const tau = 2 * Math.PI;
const tire = 0.34, crankRadius = 0.17, axleY = 0.29, axleZ = 0.025;
const ink = 0x17253b, navy = 0x213d61;
const gold = 0xedae30, cream = 0xfff1ce;
const steel = 0x9caebd, rubber = 0x19212d, teal = 0x09afbd;

// Bake each rigid part into one mesh, including its different fabric/paint colours.
function part(parent, material, draw) {
  const positions = [], colors = [], indices = [];
  const folds = [];
  function add(geometry, color, x, y, z) {
    const points = geometry.attributes.position, rgb = new T.Color(color);
    const base = positions.length / 3;
    for (let i = 0; i < points.count; i++) {
      positions.push(points.getX(i) + x, points.getY(i) + y, points.getZ(i) + z);
      colors.push(rgb.r, rgb.g, rgb.b);
      if(geometry.userData.tone)folds.push([base+i,geometry.userData.tone[i]]);
    }
    if (geometry.index) {
      for (const i of geometry.index.array) indices.push(base + i);
    } else {
      for (let i = 0; i < points.count; i++) indices.push(base + i);
    }
    geometry.dispose();
  }
  const box = (color, x, y, z, w, h, d) => add(new T.BoxGeometry(w, h, d), color, x, y, z);
  const oval = (color, x, y, z, w, h, d) =>
    add(new T.SphereGeometry(1, 12, 8).scale(w, h, d), color, x, y, z);
  function bar(color, start, end, r, rEnd = r) {
    const a = new V(...start), b = new V(...end);
    const tube = new T.CylinderGeometry(rEnd, r, a.distanceTo(b), 8);
    tube.applyQuaternion(new T.Quaternion().setFromUnitVectors(up, b.clone().sub(a).normalize()));
    const mid = a.lerp(b, 0.5);
    add(tube, color, mid.x, mid.y, mid.z);
  }
  function ring(color, x, y, z, r, thickness) {
    add(new T.TorusGeometry(r, thickness, 6, 36).rotateY(Math.PI / 2), color, x, y, z);
  }
  // Horizontal elliptical cross-sections, listed from bottom to top.
  function shape(color, sections, cloth=false) {
    const points = [], faces = [], tone = [], n = cloth ? 20 : 16;
    for (const [y, rx, rz, z = 0, brightness = 1] of sections) {
      const start = points.length / 3;
      for (let i = 0; i < n; i++) {
        const angle = tau * i / n;
        const pleat=cloth ? .017*Math.sin(7*angle+14*y)+.01*Math.sin(4*angle-9*y) : 0;
        tone.push(brightness*(1+3.2*pleat));
        points.push(rx*(1+pleat)*Math.sin(angle), y, z+rz*(1+pleat)*Math.cos(angle));
        if (!start) continue;
        const a = start + i, b = start + (i + 1) % n;
        faces.push(a - n, b - n, a, b - n, b, a);
      }
    }
    const last = points.length / 3 - n;
    for (let i = 1; i < n - 1; i++) {
      faces.push(0, i + 1, i, last, last + i, last + i + 1);
    }
    const g = new T.BufferGeometry().setIndex(faces);
    g.setAttribute('position', new T.Float32BufferAttribute(points, 3));
    g.userData.tone=tone;
    add(g, color, 0, 0, 0);
  }
  draw({ box, oval, bar, ring, shape });
  const geo = new T.BufferGeometry().setIndex(indices);
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const mesh = new T.Mesh(geo, material);
  mesh.userData.folds=folds;
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

export function bicycle(parent, material) {
  const bike = new T.Group();
  parent.add(bike);
  const hub = [0, axleY, axleZ], seat = [0, 0.79, 0.155], stem = [0, 0.845, -0.399];
  part(bike, material, ({ bar, oval, box, ring }) => {
    bar(teal, hub, seat, 0.026);
    bar(teal, seat, stem, 0.025, 0.032);
    bar(teal, hub, [0, 0.71, -0.437], 0.039, 0.031);
    bar(teal, [0, 0.685, -0.447], stem, 0.033);
    bar(cream, [0, 0.752, -0.427], [0, 0.806, -0.411], 0.034);
    bar(ink, seat, [0, 0.928, 0.187], 0.016);
    oval(rubber, 0, 0.944, 0.195, 0.097, 0.035, 0.107);
    oval(rubber, 0, 0.941, 0.107, 0.046, 0.026, 0.108);
    box(ink, 0, 0.887, 0.203, 0.065, 0.043, 0.054);
    box(0xff4937, 0, 0.887, 0.232, 0.053, 0.027, 0.009);
    bar(ink, stem, [0, 0.967, -0.37], 0.019);
    bar(ink, [0, 0.967, -0.37], [0, 0.99, -0.492], 0.019);
    for (const s of [-1, 1]) {
      const rear = [0.057 * s, tire, 0.54], front = [0.048 * s, tire, -0.54];
      bar(teal, rear, [s * 0.039, axleY, axleZ], 0.012, 0.017);
      bar(teal, rear, seat, 0.011);
      bar(ink, front, [0.047 * s, 0.685, -0.447], 0.014, 0.021);
      bar(teal, [0.047 * s, 0.685, -0.447], [0, 0.708, -0.442], 0.022);
      bar(ink, [0, 0.99, -0.492], [0.213 * s, 1.035, -0.48], 0.014);
      bar(rubber, [0.204 * s, 1.035, -0.48], [0.329 * s, 1.035, -0.48], 0.021);
      bar(steel, [0.205 * s, 1.035, -0.48], [0.285 * s, 1.01, -0.53], 0.008);
      bar(ink, [0.072, axleY + 0.092 * s, axleZ], [0.072, tire + 0.044 * s, 0.54], 0.005);
    }
    ring(steel, 0.072, axleY, axleZ, 0.09, 0.008);
    ring(steel, 0.072, tire, 0.54, 0.043, 0.008);
    bar(rubber, [-0.094, axleY, axleZ], [0.094, axleY, axleZ], 0.022);
  });
  const back = part(bike, material, ({ ring, bar }) => {
    ring(rubber, 0, 0, 0, tire - 0.029, 0.029);
    ring(steel, 0, 0, 0, 0.283, 0.009);
    bar(ink, [-0.067, 0, 0], [0.067, 0, 0], 0.021);
    for (let i = 0; i < 18; i++) {
      const a = i * tau / 18;
      bar(steel, [i % 2 ? 0.031 : -0.031, 0, 0], [0, 0.284 * Math.cos(a), 0.284 * Math.sin(a)], 0.0022);
    }
    bar(gold, [0, 0.213, 0], [0, 0.255, 0], 0.008);
  });
  const front = back.clone();
  bike.add(front);
  back.position.set(0, tire, 0.54);
  front.position.set(0, tire, -0.54);
  const crank = part(bike, material, ({ bar }) => {
    for (const s of [-1, 1]) {
      bar(ink, [0.092 * s, 0, 0], [0.092 * s, crankRadius * s, 0], 0.014);
      bar(steel, [0.092 * s, crankRadius * s, 0], [0.17 * s, crankRadius * s, 0], 0.009);
    }
  });
  crank.position.set(0, axleY, axleZ);
  return { bike, back, front, crank };
}

function backpack({shape,bar,box},style) {
  const navy=[0x172d4a,0x5c3726,0x272e36,0x6c4932,0x294842,0x412d43][style];
  const trim=[0x365676,0x825033,0x454953,0x956741,0x43665b,0x654167][style];
  const rise=[.567,.582,.498,.493,.555,.501][style];
  const front=[-.145,-.179,-.11,-.1,-.14,-.12][style];
  for(const s of [-1,1]){
    const path=[[.12,.43,.17],[.123,rise-.021,.112],[.122,rise,.028],
      [.119,rise-.026,front*.64],[.114,.406,front],[.126,.264,front+.013],
      [.142,.165,front+.057],[.15,.115,.063],[.124,.095,.165]];
    const pts=path.map(([x,y,z])=>[s*x,y,z]);
    for(let i=1;i<pts.length;i++)bar(navy,pts[i-1],pts[i],.018);
    box(trim,s*.126,.265,front+.009,.042,.037,.032);
  }
  // Different pocket and reflective tab layouts for the six campus looks.
  for(let j=0;j<style;j++)box(j%2?cream:gold,-.066+j*.026,.137,.331,.016,.023,.005);
  // Canvas backpack, contrasting welt, zipped pocket and stitched ridgeline.
  shape(navy, [
    [.052,.121,.076,.19,.66],[.097,.17,.114,.19,.86],
    [.175,.172,.119,.188,.98],[.325,.165,.111,.18,.98],
    [.382,.164,.108,.177,.86],[.393,.164,.109,.174,.93],
    [.456,.138,.094,.16,.99],[.478,.118,.079,.153,.99],[.497,.072,.038,.141,.77],
  ],true);
  bar(ink,[-.052,.468,.2],[-.041,.514,.195],.009);
  bar(ink,[-.041,.514,.195],[.041,.514,.195],.009);
  bar(ink,[.041,.514,.195],[.052,.468,.2],.009);
  shape(ink, [[0.046, 0.117, 0.081, 0.193], [0.095, 0.174, 0.118, 0.193]]);
  shape(trim, [
    [0.105, 0.101, 0.054, 0.271], [0.125, 0.136, 0.067, 0.269],
    [0.218, 0.13, 0.064, 0.265], [0.239, 0.111, 0.055, 0.258],
  ]);
  bar(ink, [-0.103, 0.208, 0.298], [0, 0.205, 0.332], 0.006);
  bar(ink, [0, 0.205, 0.332], [0.103, 0.208, 0.298], 0.006);
  box(gold, 0.056, 0.192, 0.322, 0.011, 0.034, 0.008);
  for (const s of [-1, 1]) {
    bar(trim, [s * 0.145, 0.113, 0.246], [s * 0.143, 0.37, 0.231], 0.007);
    bar(trim, [s * 0.143, 0.37, 0.231], [s * 0.113, 0.46, 0.218], 0.007);
  }
  const ridge = [[-0.076, 0.303, 0.289], [-0.022, 0.373, 0.294], [0.026, 0.306, 0.305]];
  bar(cream, ridge[0], ridge[1], 0.008);
  bar(cream, ridge[1], ridge[2], 0.008);
  bar(gold, [0.005, 0.334, 0.301], [0.029, 0.36, 0.296], 0.007);
  bar(gold, [0.029, 0.36, 0.296], [0.077, 0.302, 0.287], 0.007);
}

function helmet({ shape, oval, bar, box }) {
  for (const s of [-1, 1]) {
    bar(ink, [s * 0.11, 0.021, -0.035], [s * 0.068, -0.118, -0.036], 0.008);
    bar(ink, [s * 0.105, 0.03, 0.067], [s * 0.079, -0.08, -0.035], 0.007);
  }
  shape(ink, [[0.006, 0.127, 0.161], [0.033, 0.131, 0.163]]);
  shape(cream, [[0.028, 0.135, 0.169], [0.073, 0.133, 0.167], [0.125, 0.102, 0.128], [0.157, 0.052, 0.074]]);
  oval(navy, 0, 0.065, 0, 0.032, 0.098, 0.172);
  oval(navy, 0, 0.028, -0.127, 0.099, 0.012, 0.078);
  for (const s of [-1, 1]) {
    oval(ink, 0.067 * s, 0.112, 0.018, 0.017, 0.036, 0.085);
    oval(ink, 0.067 * s, 0.065, 0.13, 0.031, 0.012, 0.016);
  }
  box(gold, 0, 0.028, 0.168, 0.064, 0.014, 0.009);
}

function limbs(parent, material, side) {
  const shoe=new T.Object3D();
  const pedal = part(parent, material, ({ box }) => {
    box(rubber, 0, 0, 0, 0.107, 0.022, 0.083);
    box(gold, 0, 0, 0.042, 0.064, 0.011, 0.003);
  });
  return {side,shoe,pedal};
}

// Solve the elbow and knee in the bend plane of the original WVU controls.
const axis=new V(),bend=new V();
function reach(joint,a,b,hint,upper,lower){
  axis.subVectors(b,a);
  const d=Math.max(.001,axis.length());
  axis.normalize();
  const offset=(upper*upper-lower*lower+d*d)/(2*d);
  bend.copy(hint).addScaledVector(axis,-hint.dot(axis)).normalize();
  joint.copy(a).addScaledVector(axis,offset).addScaledVector(bend,Math.sqrt(Math.max(0,upper*upper-offset*offset)));
}

export function createRider(style=0) {
  const root = new T.Group(), rig = new T.Group();
  root.add(rig);
  const mat = new T.MeshLambertMaterial({ vertexColors: true });
  const { bike, front, back, crank } = bicycle(rig, mat);
  const avatar=campusPerson(rig,style);
  const body=new T.Group(),look=new T.Object3D();
  rig.add(body);
  const bag=part(body,mat,parts=>backpack(parts,style));
  bag.position.z=style===1?.033:0;
  bag.scale.set(style===1?1.08:.96,1,1);
  const head=part(rig,mat,helmet);
  const sides=[-1,1].map(s=>limbs(rig,mat,s));
  const elbow=new V(),knee=new V(),wrist=new V(),helmetOffset=new V();
  const hip = new V(), shoulder = new V(), hand = new V(), hint = new V();
  let phase = 0, pedals = 1.1, elapsed = 0, steer = 0;

  function update(player, dt, turn = 0) {
    const riding = player.bike, speed = player.speed;
    const amount = Math.min(1, Math.abs(speed) / 1.55);
    const run = riding ? 0 : Math.min(1, Math.max(0, (Math.abs(speed) - 2.5) / 3.5));
    elapsed += dt;
    steer += (turn - steer) * (1 - Math.exp(-dt * 9));
    bike.visible = riding; head.visible=riding;
    if (riding) {
      front.rotation.x -= speed * dt / tire;
      back.rotation.x = front.rotation.x;
      pedals += speed * dt * 1.06;
      crank.rotation.x = -pedals;
    } else {
      phase += speed * dt * tau / (1.69 + run * 1.47);
    }
    const sway = Math.sin(riding ? pedals : phase) * amount;
    const swing = Math.cos(phase) * amount;
    const lean = riding ? 0.55 + 0.053 * amount : 0.032 + run * 0.19;
    rig.rotation.z = -steer * (riding ? 0.155 : 0.055) * amount;
    const bounce = (0.019 + run * 0.031) * Math.cos(phase * 2) * amount;
    body.position.set(riding?.012*sway:.024*swing, riding ? 1.047+.009*Math.cos(2*pedals)*amount : 0.941 - 0.038 * amount + bounce, riding ? 0.17 : 0);
    body.rotation.set(-lean + 0.007 * Math.sin(elapsed * 2.9), (riding?.025:.087)*sway, 0.029*sway);
    look.rotation.set(lean * 0.84, -steer * 0.28, -0.02 * sway);

    if(player.seated)body.position.y=.56;
    if(player.lawn)body.position.y=.155;
    avatar.body(body.position,body.quaternion,look.quaternion);
    head.position.copy(avatar.head).add(helmetOffset.set(0,style===1?.166:.131,-.028).applyQuaternion(avatar.headQ));
    head.quaternion.copy(avatar.headQ);
    for (const {side:s,shoe,pedal} of sides) {
      hip.set(0.092 * s+body.position.x, body.position.y, body.position.z);
      pedal.visible = riding;
      if (riding) {
        pedal.position.set(0.147 * s, axleY + s * crankRadius * Math.cos(pedals), axleZ - s * crankRadius * Math.sin(pedals));
        shoe.position.copy(pedal.position);
        shoe.position.y += 0.115;
        shoe.position.z += 0.063;
        shoe.rotation.x = 0;
        hand.set(0.273 * s, 1.05, -0.476);
      } else {
        const lift = Math.max(0, s * swing);
        shoe.position.set(0.104 * s, 0.103 + lift * (0.123 + 0.134 * run), -s * sway * (0.295 + run * 0.134));
        shoe.rotation.x = -lift * (0.316 + 0.42 * run);
        hand.set(0.25 * s, body.position.y - 0.08 + run * 0.19 + 0.046 * Math.abs(sway), -0.065 - run * 0.144 + s * sway * 0.231);
      }
      if(player.seated||player.lawn){
        shoe.position.set(s*.155,.103,player.lawn?-.77:-.43);
        hand.set(s*.17,body.position.y+.055,-.345);
      }
      if(player.jump>0&&!riding)shoe.position.y+=.13;
      if(player.wave>0 && s===1)hand.set(.39+.13*Math.sin(elapsed*14),body.position.y+.9,-.14);
      if(player.pose==='cheer')hand.set(s*.42,body.position.y+.98,-.12);
      if(player.pose==='point'&&s===1)hand.set(.27,body.position.y+.49,-.59);
      if(player.pose==='clap')hand.set(s*(.045+.09*Math.abs(Math.sin(8*elapsed))),body.position.y+.44,-.44);
      reach(knee, hip, shoe.position, hint.set(0.071 * s, 0, -1), 0.43, 0.433);
      shoulder.set((style===0||style===1||style===4?.206:.174)*s,style===0||style===1||style===4?.515:.454,.024).applyQuaternion(body.quaternion).add(body.position);
      reach(elbow,shoulder,hand,hint.set(.35*s,-.38,1),.305,.335);
      wrist.copy(hand).lerp(elbow,riding?.24:.21);
      avatar.limb(s,hip,knee,shoe.position,shoe.quaternion,shoulder,elbow,wrist);
    }
  }
  update({ bike: true, speed: 0 }, 0);
  return { root, update };
}
