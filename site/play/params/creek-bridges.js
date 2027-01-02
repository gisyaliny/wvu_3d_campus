import {lowerRoads} from './bridge-interstate.js';
// City-only OSM bridge ways. Values are metres at equal fractions along the
// span. Four larger road bridges use the 2018 USGS class-17 median profile.
// For outer reaches, grade connects the dry approaches on the 8 m city DEM.
export const creekProfiles=[
  // way, left and right deck extents, height samples, separately mapped walk
  [15613984,-6,5.6,[264.08,264.8,265.62,266.32,267.01,267.79,268.59,269.3,270.04]],
  [97095471,-10.5,9.3,[258.14,258.33,258.42,258.44,258.38,258.17,257.83,257.53,257.2],1289233007],
  [106844502,-5.9,5.4,[270.76,270.97,271.12,271.33,271.53,271.74,271.92,272.1,272.3],1293349087],
  [106844513,-5.7,5.7,[274.57,274.64,274.71,274.89,275.01,275.11,275.2,275.3,275.42]],
  // Sparse class-17 deck samples along the Caperton Trail, not the trail DEM.
  [96993907,-1.95,1.95,[251,250.98,250.95]],
  // Class-17 EPT returns outside the previous campus crop.
  [15611956,-5.35,5.35,[263.04,263.08,263.10,262.96,262.83]],
  [107387147,-5.25,5.25,[258.16,258.19,258.12]],
  [854387322,-5,5,[254.22,254.22,254.24]],
  [107501728,-4.35,4.35,[265.45,265.36,265.03,264.58,264.4]],
  [107501736,-1.9,1.9,[261.38,261.5,261.53]],
  [96855210,-5.1,5.1,[282.85,283.02,283.17,283.35,283.54]],
  [96906868,-5.4,5.4,[272.21,272.11,272.03,271.94,271.86]],
  [96905143,-5,5,[385.51,385.25,384.93,384.58,384.26]],
  [96905154,-5,5,[384.33,384.68,385.01,385.32,385.58]],
  [96905148,-5.25,5.25,[366.45,366.03,365.61,365.19,364.7]],
  [97113451,-5,5,[248.5,248.61,248.81,248.99,249.15]],
  [96993925,-1.9,1.9,[251.22,251.18,251.1]],
  [107101663,-8.7,8.7,[254.43,254.74,255.03,255.29,255.53]],
  [107762116,-3.9,3.9,[299.27,299.33,299.25]],
  [130100842,-5,5,[299.65,299.53,299.37]],
  [854067156,-3.9,3.9,[264.34,264.18,264.08]],
  [854067158,-3.9,3.9,[263.18,263.12,263.21]],
  [854067160,-5.25,5.25,[262.03,262.01,262.01]],
  [1294884226,-4,4,[276.66,276.79,276.92]],
  [1294884234,-4,4,[279.35,279.44,279.52]],
  [1294884240,-5,5,[284.77,284.81,284.73]],
  [1294884244,-4,4,[288.54,287.96,287.35]],
  [1294884246,-5,5,[292.64,292.07,291.41]],
  [1294884252,-4,4,[296.06,296.01,295.99]],
  // Kern's is below South Walnut. Its class-17 returns belong to the high
  // road. Fit the low deck to class 1 with class 2 at the two landings.
  [854385560,-1.96,1.96,[250.55,251.05,251.23,251.44,251.36]],
  [1020981781,-1.86,1.86,[256.52,256.61,256.52]],
  // Estimated profiles on mapped water crossings without a reliable deck
  // class. Heights use the dry approach DEM, adjusted for the bank break.
  [1277783000,-2.85,2.85,[286.11,285.84,285.62]],
  [107384759,-3.8,3.8,[285.42,285.87]],
  [107494890,-3.8,3.8,[263.44,263.17]],
  [107636799,-3.8,3.8,[263.75,264.07]],
  [194688766,-1.8,1.8,[276.5,275.94]],
  [194688768,-1.8,1.8,[277.28,276.16]],
  [194688770,-1.8,1.8,[276.09,275.86]],
  [459534371,-1.8,1.8,[298.73,298.61]],
  [852435576,-2,2,[251.64,252.23]],
  [853029455,-3.8,3.8,[318.32,317.6]],
  [854298037,-1.8,1.8,[311.73,310.17]],
  [1321706238,-3.85,3.85,[271.6,271.77]],
  [1321706241,-1.85,1.85,[319.98,321.52]],
  [1321706259,-3.8,3.8,[302.52,303]],
  [1321706261,-1.84,1.84,[280.46,279.6]],
  [1321706263,-1.82,1.82,[310.57,310.36]],
  // Smaller creek culverts and short road / trail spans. Keep the first
  // break in slope close to the bank. OSM tags do not establish public access.
  [15609599,-2.6,2.6,[281.27,281.2]],
  [106960765,-2.65,2.65,[305.15,305.28]],
  [107757458,-3.75,3.75,[283.3,283.04]],
  [107757459,-3.75,3.75,[282.14,282.08]],
  [853029449,-4.55,4.55,[255.97,256.14]],
  [853029453,-4.55,4.55,[268.33,268.21]],
  [853036412,-3.6,3.6,[291.18,290.94]],
  [853036420,-3.6,3.6,[294.26,293.54]],
  [854058055,-1.7,1.7,[262.3,262.48]],
  [854067147,-1.85,1.85,[258.34,258.19]],
  [854067154,-3.6,3.6,[273.88,273.65]],
  [854975901,-2.65,2.65,[327.49,328.54]],
  [854975905,-2.65,2.65,[300.42,301.27]],
  [854975909,-2.65,2.65,[273.22,273.88]],
  [1010807012,-1.7,1.7,[302.98,302.03]],
  [1294884237,-2.65,2.65,[280.71,280.62]],
  [1294884254,-2.65,2.65,[293.46,293.82]],
  [1294884259,-2.4,2.4,[298.33,298.4]],
  [1294884266,-3.7,3.7,[300.32,300.56]],
  [1294884275,-3.7,3.7,[289.17,288.77]],
  [1321706245,-3.6,3.6,[332.18,332.06]],
  // West of x -3050 (tools/widen69.py). US 19 at Star City is one 24 m deck, split here along its median.
  [331461253,-4.5,7.5,[263.16,263.76,264.39,264.71,264.69,264.26,263.51,262.86,262.11]],
  [918170593,-8.6,3.6,[262.23,262.8,263.43,264.17,264.57,264.55,264.3,263.68,263.11]],
  [97191018,-4.4,4,[246.15,246.29,246.45,246.6,246.77]],
  [56055654,-5.7,7.7,[386.02,386.1,386.2,386.24,386.29,386.35,386.4]],
];

// Use station along the end-to-end chord, with mapped centreline deviations
// retained at every OSM bend. The same transform drives mesh and collision.
function offset(b,u){
  const {axis}=b;
  let i=1;
  while(i<axis.length-1&&u>axis[i][0])i++;
  const [a,x]=axis[i-1],[d,y]=axis[i];
  return x+(u-a)*(y-x)/(d-a);
}

export function creekPoint(b,u,v=0){
  const t=offset(b,u)+v;
  return {x:b.x+b.c*u-b.s*t,z:b.z+b.s*u+b.c*t};
}

export function creekCoords(b,x,z){
  const u=(x-b.x)*b.c+(z-b.z)*b.s;
  return {u,v:(z-b.z)*b.c-(x-b.x)*b.s-offset(b,u)};
}

export function creekGrade(b,u){
  const samples=b.heights,t=Math.max(0,Math.min(1,u/b.length))*(samples.length-1);
  const i=Math.min(Math.floor(t),samples.length-2);
  return samples[i]+(samples[i+1]-samples[i])*(t-i);
}

export function creekElevation(b,u,floor,v=0){
  const f=Math.max(0,Math.min(1,1+Math.min(u,b.length-u)/b.ramp));
  // Taper the flanks as well as the length of each ramp. A path stepping
  // onto the approach diagonally must not encounter a metre-high kerb.
  const side=Math.min(v-b.left,b.right-v);
  const skirt=b.way===97095471&&u>b.length&&v<0?1:b.skirt;
  const bevel=Math.max(0,Math.min(1,1+side/skirt));
  return floor+f*bevel*bevel*(3-2*bevel)*Math.max(.06,creekGrade(b,u)-floor);
}

// Index only bridge neighbourhoods. A walk on another part of town should
// not scan every span. At shared plan coordinates select by previous foot Y.
const cell=(x,z)=>Math.floor(x/128)+Math.floor(z/128)*256;
export function creekLayer(list,x,z,y){
  const nearby=list?.index?.get(cell(x,z));
  if(!nearby)return;
  let candidate;
  for(const b of nearby){
    if(x<b.x0||x>b.x1||z<b.z0||z>b.z1)continue;
    const {u,v}=creekCoords(b,x,z);
    const margin=u<0||u>b.length?b.skirt:.8;
    if(u< -b.ramp||u>b.length+b.ramp||v<b.left-margin||v>b.right+margin)continue;
    if(b.low&&candidate&&!(y<260))continue;
    if(!candidate||b.low||v>=b.left&&v<=b.right)candidate={b,u,v};
  }
  return candidate;
}

// Along way 106844511 and the parallel trail, the 4 m DEM rises into the
// abutment. Ground returns on both exposed sides give 250.82 to 250.14 m.
// Retain the eastern bank above the tunnel and taper at the exposed ends.
function seatUnderpass({terrain:{heights,cols,rows},x0,z0}){
  const clamp=t=>Math.max(0,Math.min(1,t));
  for(let j=Math.floor((766-z0)/4);j<=(846-z0)/4;j++){
    for(let i=Math.floor((-443-x0)/4);i<=(-389-x0)/4;i++){
      if(i<0||j<0||i>=cols||j>=rows)continue;
      const x=x0+i*4+421.66,z=z0+j*4-783.54;
      const u=x*.3414+z*.9399,v=z*.3414-x*.9399;
      const blend=clamp(Math.min((u+15)/12,(60-u)/12,(v+6)/3.5,(12-v)/4));
      const k=j*cols+i;
      heights[k]+=blend*(250.82-u*.0161-heights[k]);
    }
  }
}

// Trees surveyed below the bridge must not be re-planted onto its deck.
export function prepareCreeks(data){
  const ways=new Map(data.roads.filter(r=>r.span).map(r=>[r.way,r]));
  if(!ways.size)return;
  const spans=[];
  for(const [way,left,right,heights,walk] of creekProfiles){
    const road=ways.get(way);
    if(!road)continue;
    const [x,z]=road.points[0],[X,Z]=road.points.at(-1);
    const length=Math.hypot(X-x,Z-z),c=(X-x)/length,s=(Z-z)/length;
    const axis=road.points.map(([a,d])=>[(a-x)*c+(d-z)*s,(d-z)*c-(a-x)*s]);
    if(axis.some(([u],i)=>i&&u<=axis[i-1][0]))continue;
    road.bridge=true;
    if(walk&&ways.has(walk))ways.get(walk).bridge=true;
    const trail=['cycleway','footway','path'].includes(road.kind);
    // Keep pier pairs clear of Deckers Creek Trail, Hartman Run Road and
    // the lower trail crossing. These are illustrative support stations.
    const piers={15613984:[43,69,129],97095471:[24,48,62],106844502:[40,80,126],
      96855210:[26,100],96905143:[22,54,84],96905154:[16,46,78],96905148:[40,77,119]};
    const supports=piers[way]??(length>80?Array.from({length:3},(_,i)=>length*(i+1)/4):[]);
    const low=way===854385560;
    spans.push({way,x,z,c,s,length,left,right,heights,axis,trail,supports,low,
      ramp:way===459534371||way===1321706241?7:low||way===106844513?8:length<16?6:trail?13:11,oneway:road.oneway,
      skirt:road.oneway?1.12:trail?2.45:4.3,
      lanes:road.lanes??0,profile:road.profile,
      traffic:Math.min(road.profile?road.profile.slots*road.profile.pitch+.64:road.width,
        2*(Math.min(-left,right)-.31)),
      x0:Math.min(x,X)-30,x1:Math.max(x,X)+30,
      z0:Math.min(z,Z)-30,z1:Math.max(z,Z)+30});
  }
  if(!spans.length)return;
  if(ways.has(96905143))lowerRoads(data);
  if(ways.has(97095471))seatUnderpass(data);
  const index=spans.index=new Map();
  for(const b of spans){
    for(let x=b.x0;x<=b.x1+128;x+=128)for(let z=b.z0;z<=b.z1+128;z+=128){
      const k=cell(x,z);
      if(!index.has(k))index.set(k,[]);
      index.get(k).push(b);
    }
  }
  data.creekBridges=spans;
  const keep=([x,z])=>!creekLayer(spans,x,z);
  data.trees=data.trees.filter(keep);
  if(data.forest)data.forest=data.forest.filter(keep);
}

export function paintCreeks(data,world,{bounds,weight,cols,step}){
  const {x0,x1,z0,z1}=bounds;
  const first=(a,b)=>a+Math.max(0,Math.ceil((b-a)/step))*step;
  for(const b of data.creekBridges||[]){
    if(b.low)continue;
    for(let z=first(z0,b.z0);z<=Math.min(z1,b.z1);z+=step){
      for(let x=first(x0,b.x0);x<=Math.min(x1,b.x1);x+=step){
        const {u,v}=creekCoords(b,x,z);
        if(u<0||u>b.length||v<b.left-1||v>b.right+1)continue;
        const inset=Math.min(v-b.left,b.right-v);
        weight[(z-z0)/step*cols+(x-x0)/step]=inset>(b.trail?.79:1.12)&&world.canStand(x,z)?
          (b.trail||inset<2.8?9:13):0;
      }
    }
  }
}

// Only a little over two metres separates the two trail collision margins.
// Snap local trail directions to the span, since an oblique 2 m grid can
// leave no connected string of cells and send walkers down a bank instead.
export function trailWalk(data,world,from,to,search){
  for(const b of data.creekBridges||[]){
    if(!b.trail)continue;
    const a=creekCoords(b,from.x,from.z),d=creekCoords(b,to.x,to.z);
    const near=p=>p.u>=-60&&p.u<=b.length+60&&Math.abs(p.v)<20;
    if(!near(a)||!near(d)||Math.abs(d.u-a.u)<2)continue;
    if(b.low&&[from,to].some(p=>(p.y??world.heightAt(p.x,p.z))>=260))continue;
    const on=p=>p.u>=-b.ramp&&p.u<=b.length+b.ramp&&Math.abs(p.v)<1;
    const gate=p=>creekPoint(b,p.u<0?-b.ramp:b.length+b.ramp);
    if(!on(a)&&!on(d)&&(a.u*d.u>=0||Math.max(a.u,d.u)<b.length))continue;
    if([a,d].some(p=>!on(p)&&p.u>=0&&p.u<=b.length))continue;
    const first=on(a)?[from]:search(from,gate(a),64);
    const last=on(d)?[to]:search(gate(d),to,64);
    if(!first.length||!last.length)continue;
    const lo=on(a)?a.u:a.u<0?-b.ramp:b.length+b.ramp;
    const hi=on(d)?d.u:d.u<0?-b.ramp:b.length+b.ramp;
    const n=Math.ceil(Math.abs(hi-lo)/4);
    for(let i=1;i<n;i++)first.push(creekPoint(b,lo+(hi-lo)*i/n));
    const route=first.concat(last);
    if(b.low)for(const p of route){
      const {u,v}=creekCoords(b,p.x,p.z);
      if(u>=-b.ramp&&u<=b.length+b.ramp&&Math.abs(v)<1)p.y=world.heightAt(p.x,p.z,251);
    }
    return route;
  }
}

// A player under a span cannot rejoin a top-down A* grid at the same XZ.
// First follow the mapped lower axis out to a point clear of the upper
// deck, then let the normal search resume. Preserve the layer in HUD points.
export function lowerBridgePath(data,world,from,to,path){
  if(!data.creekBridges)return;
  function layerAt(p){
    if(!Number.isFinite(p?.y))return;
    const {x,z,y}=p;
    const b=creekLayer(data.creekBridges,x,z,y)?.b;
    if(!b)return;
    const h=world.heightAt(x,z,y);
    if(Math.abs(y-h)>1||!world.canStand(x,z,y))return;
    if(Math.abs(world.heightAt(x,z)-h)<1.8&&world.canStand(x,z))return;
    return b;
  }
  const a=layerAt(from),d=layerAt(to);
  if(!a&&!d)return;
  const start=a?from:to,end=a?to:from,span=a??d;
  const ways=span.low?[span.way]:[15613568,106844511,943854012];
  let best=2.4,axis;
  for(const r of data.roads){
    if(!ways.includes(r.way))continue;
    for(let i=1;i<r.points.length;i++){
      const [x,z]=r.points[i-1],[u,v]=r.points[i];
      const len=Math.hypot(u-x,v-z),c=(u-x)/len,s=(v-z)/len;
      const l=(start.x-x)*c+(start.z-z)*s;
      const dist=Math.abs((start.z-z)*c-(start.x-x)*s);
      if(l< -1||l>len+1||dist>=best)continue;
      axis={x,z,c,s,l,len};
      best=dist;
    }
  }
  if(!axis)return;
  const {x,z,c,s,l,len}=axis;
  const at=t=>({x:x+c*t,z:z+s*t});
  const k=(end.x-x)*c+(end.z-z)*s;
  const direct=k>=-1&&k<=len+1&&Math.abs((end.z-z)*c-(end.x-x)*s)<1.1&&
    (a&&d||!layerAt(end)&&Math.abs((end.y??world.heightAt(end.x,end.z))-start.y)<7);
  const exits=direct?[k]:k<l?[0,len]:[len,0];
  for(const t of exits){
    const gate=direct?{x:end.x,z:end.z}:at(t);
    const points=[];
    let h=start.y,ok=true;
    const n=Math.max(1,Math.ceil(Math.hypot(gate.x-start.x,gate.z-start.z)/.2));
    for(let j=0;j<=n;j++){
      const u=start.x+(gate.x-start.x)*j/n,v=start.z+(gate.z-start.z)*j/n;
      const next=world.heightAt(u,v,h);
      if(!world.canStand(u,v,h)||j&&Math.abs(next-h)>.16){ok=false;break;}
      h=next;
      if(j%12===0||j===n)points.push({x:u,z:v,y:h});
    }
    if(!ok||!direct&&Math.abs(world.heightAt(gate.x,gate.z)-h)>.15)continue;
    if(!direct){
      const tail=path(gate,end);
      if(!tail.length)continue;
      points.push(...tail.slice(1));
    }
    return a?points:points.reverse();
  }
}
