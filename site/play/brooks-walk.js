import {compassPaving} from './brooks-mosaic25.js';
import * as T from './vendor/three.module.min.js';
import {east,south,guards,stairLevel,support,seatBase,southEntry,landings,southCoping,accessTrim,flightBase} from './params/brooks-walk.js';
import {accessDetails} from './brooks-access22.js';
import {walkDetails23,stoneGrain} from './brooks-walk23.js';

// Real bridge deck, approach slabs and walls. Street flights still draw
// their own nosings, using the same landings and elevations as the walker.
export function buildBrooksWalk(scene,data,world){
  if(!data.brooksWalk)return;
  const matrix=new T.Object3D(),batch=[],tint=new T.Color();
  const metal=0x384648,iron=0x222e32,stone=0xb3a694,cap=0xddd2bf,mortar=0x92887a;
  function box(frame,u,v,y,w,d,h,color,a=0,rise=0){
    const [x,z]=frame.point(u,v),[x1,z1]=frame.point(u+Math.cos(a),v+Math.sin(a));
    matrix.position.set(x,y,z);
    matrix.scale.set(w,h,d);
    matrix.rotation.set(0,-Math.atan2(z1-z,x1-x),rise,'YXZ');
    matrix.updateMatrix();
    batch.push([matrix.matrix.clone(),color]);
  }
  function bar(frame,u,v,y,a,b,t,w,d,color){
    const length=Math.hypot(a-u,b-v);
    box(frame,(u+a)/2,(v+b)/2,(y+t)/2,Math.hypot(length,t-y)+.008,w,d,color,
      Math.atan2(b-v,a-u),Math.atan2(t-y,length));
  }
  const E=(...p)=>box(east,...p),S=(...p)=>box(south,...p);
  const {deck:h,width,abut:L,lip}=east;
  E((L-.07)/2,0,h-.182,L+.07,width,.364,0xc3bba9);
  // Dark expansion joints at the masonry bearing pads and saw cuts.
  for(let i=0;i<=5;i++)E(i*L/5,0,h+.004,i===5?.063:.018,width-.04,.009,mortar);
  for(const sign of [-1,1]){
    const edge=sign*(width/2-.085);
    E(L/2,edge,h+.065,L,.168,.13,stone);
    E(L/2,edge,h-.302,L,.198,.098,mortar);
    E(L/2,sign*1.16,h-.512,L,.205,.30,metal);
    for(const dy of [-.66,-.38])E(L/2,sign*1.16,h+dy,L,.34,.04,iron);
    for(const y of [.20,.96,1.115])E(L/2,edge,h+y,L,.064,.056,y===1.115?metal:iron);
    const bays=accessTrim.deckDivisions;
    for(let i=0;i<=bays;i++){
      const u=i*L/bays;
      E(u,edge,h+.63,accessTrim.post,accessTrim.post,1.07,metal);
      E(u,edge,h+.16,.145,.145,.073,iron);
      E(u,edge,h+1.164,.111,.111,.052,metal);
      if(i)for(let j=1;j<12;j++)E(u-j*L/(12*bays),edge,h+.58,.024,.024,.76,iron);
    }
  }
  for(const u of [0,4.64,L])E(u,0,h-.521,.13,2.72,.241,metal);
  // Carry the whole bearing wall into the uphill bank, including both
  // corners on the lower, south side. The beam seat stays level.
  const foot=seatBase(world.groundAt),seat=h-support.seat;
  const {u:pier,depth,overhang}=support;
  E(pier,0,(seat+foot)/2,depth,width,seat-foot,stone);
  E(pier,0,(seat+h-.365)/2,depth+2*overhang,width+.14,h-.365-seat,mortar);
  for(const s of [-1,1]){
    E(pier,s*1.16,seat+.09,depth+.18,.44,.089,metal);
    for(const dy of [.06,.32])
      E(pier,s*(width/2+.071),seat+dy,depth+.13,.011,.022,0x786e62);
    E(pier,s*(width/2+.072),seat+.19,.165,.012,.22,0xa59886);
  }
  // Contraction grooves across the visible face, inset above the steepest toe.
  for(let j=1;seat-.495*j>foot;j++)
    E(pier-depth/2-.002,0,seat-.495*j,.012,width,.015,0x948977);
  // Low entrance. Its threshold is independent of the overhead link.
  const [l,r,c,d]=support.landing;
  const sill=support.lower,base=Math.min(...[l,r].flatMap(u=>[c,d].map(v=>world.groundAt(...east.point(u,v)))))-.14;
  E((l+r)/2,(c+d)/2,(sill+base)/2,r-l,d-c,sill-base,0xbfb3a2);
  for(let j=1;j<3;j++)E((l+r)/2,c+(d-c)*j/3,sill+.002,r-l,.014,.006,mortar);
  for(let i=0;i<8;i++){
    const v=c+(i+.5)*(d-c)/8,w=(d-c)/8;
    const y=world.groundAt(...east.point(support.end,v));
    bar(east,r,v,sill-.105,support.end,v,y-.105,w+.002,.226,0xbeb4a2);
  }
  // The bridgehead apron is triangulated with the same crossfall as the walker.
  // Tie the south threshold to the measured turn. Vary the cuts along
  // the apron's edges rather than leaving a raised step at the path.
  const entry=southEntry;
  function pave(a,b,v,t,seat=0){
    const y=entry.sill-seat;
    S((a+b)/2,(v+t)/2,y-.29,b-a,t-v,.616,0xbfb6a8);
    for(let i=1;i<Math.round((t-v)/1.26);i++)
      S((a+b)/2,v+(t-v)*i/Math.round((t-v)/1.26),y+.019,b-a,.016,.006,mortar);
  }
  pave(entry.lower,entry.upper,0,entry.end);
  // Seat the side leg under the primary slab. Matching the bounds exactly
  // leaves a sub-millimetre slit after separate instance matrix rounding.
  const [join,right,front,back]=entry.elbow;
  pave(join-.013,right,front,back,.002);
  S(entry.door,2.57,entry.sill+.019,.014,5.13,.006,mortar);
  // Underbuild each sloping flight. Thick risers close the drop exposed by
  // the coarse terrain at the bend. Flat landings fill the entire turn.
  const f=south.profile;
  for(let i=1;i<f.length;i++){
    const [u,v,y]=f[i-1],[a,b,t]=f[i];
    if(y===t)continue;
    const count=Math.max(1,Math.round(Math.abs(t-y)/southEntry.tread));
    const run=Math.hypot(a-u,b-v)/count;
    const dX=u===a?south.width/2:0,dV=v===b?south.width/2:0;
    const base=flightBase(world.groundAt,Math.min(u,a)-dX,Math.max(u,a)+dX,
      Math.min(v,b)-dV,Math.max(v,b)+dV);
    for(let j=0;j<count;j++){
      const k=(j+.5)/count,top=y+(t-y)*(j/count)+.044;
      const x=u+k*(a-u),z=v+k*(b-v);
      S(x,z,(top+base)/2,run+.002,south.width,top-base,j%2?stone:0xb9af9f,Math.atan2(b-v,a-u));
    }
  }
  for(const [u,a,v,b,y] of landings){
    const base=flightBase(world.groundAt,u,a,v,b);
    S((u+a)/2,(v+b)/2,(y+base)/2,a-u,b-v,y-base,stone);
    S((u+a)/2,(v+b)/2,y+.03,a-u,b-v,.089,0xd0c3ae);
    S((u+a)/2,(v+b)/2,y+.075,.012,b-v,.004,mortar);
  }
  // Return structure and continuous raised coping, with grilles along the
  // exposed drop. Keep rail extensions clear of both OSM junctions.
  S(10.16,4.22,274.07,1.20,3.64,5.29,0xa1937f);
  S(10.16,4.22,276.74,1.29,3.76,.106,cap);
  for(const [l,r,v,y] of southCoping){
    let base=Infinity;
    for(let j=0;j<=12;j++)for(const z of [6.04,v])
      base=Math.min(base,world.groundAt(...south.point(l+(r-l)*j/12,z)));
    base-=accessTrim.seat;
    S((l+r)/2,(6.04+v)/2,(base+y-.119)/2,r-l,v-6.04,y-.119-base,0xada08b);
    S((l+r)/2,(6.04+v)/2,y-.061,r-l+.003,v-6.04+.074,.122,cap);
    for(let j=0;y-.148-j*.486>base;j++)
      S((l+r)/2,v+.001,y-.148-j*.486,r-l,.012,.016,mortar);
    const n=Math.ceil((r-l)/1.09);
    for(let j=1;j<n;j++)S(l+(r-l)*j/n,(6.04+v)/2,y+.001,.014,v-6.04+.077,.004,mortar);
  }
  guards.forEach(([u,v,a,b],i)=>{
    if(i>=6||i===0)return;
    const length=Math.hypot(a-u,b-v),n=Math.ceil(length/1.18);
    const pos=t=>{
      const x=u+(a-u)*t,z=v+(b-v)*t;
      // South-facing guard spans the full stair, including its high return wall.
      const y=i===5&&x>9.56&&x<10.76?276.70:
        stairLevel(i===1?7.46:i===3?12.86:x,Math.max(.3,z));
      return [x,z,y];
    };
    const split=[0,1];
    for(let k=1;k<n;k++)split.push(k/n);
    for(const [x,z] of f){
      const t=a===u?(z-v)/(b-v):(x-u)/(a-u);
      if(t>.001&&t<.999)split.push(t);
    }
    if(i===5)for(const x of [9.56,10.76,southCoping.at(-1)[1]])split.push((x-u)/(a-u));
    split.sort((a,b)=>a-b);
    for(let j=1;j<split.length;j++){
      const l=split[j-1],r=split[j];
      if(r-l<.0001)continue;
      const [x,z,y]=pos(l+.00001),[q,p,t]=pos(r-.00001);
      if(i===5&&(x+q)/2<southCoping.at(-1)[1])continue;
      for(const [dy,w,d,col] of [[.14,.148,.19,stone],[.245,.165,.044,cap],
        [.365,.04,.04,iron],[1.06,.048,.055,metal]])
        bar(south,x,z,y+dy,q,p,t+dy,w,d,col);
      const div=Math.max(1,Math.round(Math.hypot(x-q,z-p)/.15));
      for(let m=0;m<div;m++){
        const s=m/div;
        const thick=m===0?.047:.023;
        S(x+(q-x)*s,z+(p-z)*s,y+(t-y)*s+.649,thick,thick,.809,metal);
      }
    }
  });
  const extra=walkDetails23(world);
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.83,map:stoneGrain()}),batch.length);
  mesh.name='Brooks Hall / east footbridge and south switchback';
  batch.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,tint.set(color))});
  mesh.receiveShadow=true;
  mesh.castShadow=true;
  mesh.add(accessDetails(world),extra,compassPaving());
  scene.add(mesh);
  return mesh;
}
