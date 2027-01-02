import {creekLayer,creekCoords,creekPoint,creekElevation,prepareCreeks,paintCreeks,trailWalk} from './creek-bridges.js';
// US 19, Pleasant Street to Westover. Metres in the existing game frame.
// u follows the OSM chord to the west bank, v increases toward the sidewalk.
// Projected rail centrelines drift slightly against the chord. The corrected
// origin lies midway between the two vehicle barriers.
const east=[-341.3584138,570.05003825],west=[-521.41102767,422.24940598];
const length=Math.hypot(west[0]-east[0],west[1]-east[1]);
const c=(west[0]-east[0])/length,s=(west[1]-east[1])/length;
const offset=u=>-.18-.0048*u;
export const westover={
  id:'way_164015080',name:'Westover Bridge',zh:'韦斯托弗大桥',length,east,west,
  approach:[-14,245],edges:[-7.94,9.5],rails:[-7.6,7.6,9.35],walk:8.53,
  // Local u, class-17 centre crown in absolute metres, 1.5% crossfall.
  crown:[[0,259.76],[20,260.57],[40,261.40],[60,262.24],[70,262.65],
    [80,263.07],[90,263.42],[100,263.67],[110,263.83],[120,263.91],
    [125,263.91],[130,263.89],[140,263.79],[150,263.59],[160,263.30],
    [170,262.93],[180,262.52],[200,261.70],[220,260.84],[230,260.39],[length,260.24]],
  // Supports outside the main water span are approximate. The sign frame
  // and alternating lamp heads are evident in the upper returns.
  supports:[46,106.5,204],sign:106.6,
  lamps:[[36.3,-1],[86.4,1],[136.7,-1],[187.2,1],[237.2,-1]],
};

export function bridgePoint(u,v=0){
  const t=v+offset(u);
  return {x:east[0]+c*u-s*t,z:east[1]+s*u+c*t};
}

export function bridgeCoordinates(x,z){
  const dx=x-east[0],dz=z-east[1],u=c*dx+s*dz;
  return {u,v:c*dz-s*dx-offset(u)};
}

const clamp=t=>Math.max(0,Math.min(1,t));
export function deckElevation(u,v=0){
  const p=westover.crown;
  let i=1;
  while(i<p.length-1&&u>p[i][0])i++;
  const [a,h]=p[i-1],[b,k]=p[i];
  // The normally crowned roadway rolls toward its sidewalk at the west bend.
  const bank=clamp((u-180)/20);
  const slope=.015+.025*clamp((u-204)/29);
  return h+(k-h)*(u-a)/(b-a)-(1-bank)*.015*Math.min(Math.abs(v),7.6)-bank*slope*v;
}

// Blend the two short aprons into the runtime terrain. Keep the bridge
// above the DEM even at the approach where one edge of a road is higher.
export function bridgeElevation(u,v,ground){
  const [a,b]=westover.approach;
  const edge=Math.min(v-westover.edges[0],westover.edges[1]-v);
  const past=clamp(Math.max(-u,u-length)/2);
  const f=clamp(edge/1.85);
  const t=clamp(Math.min((u-a)/-a,(b-u)/(b-length)))*(1-past*(1-f*f*(3-2*f)));
  const h=deckElevation(u,v);
  if(t===1&&u>5&&u<length-5)return h;
  return ground+t*Math.max(h-ground,.04);
}

// The four-metre ground DEM averages the steep bank into the outside of
// the abutments. Fit only the two dry approach pads, tapering to the old
// grade before the trail and railway underneath the span.
function seatApproaches({terrain:{heights,cols,rows},width,depth,x0,z0}){
  const dx=width/(cols-1),dz=depth/(rows-1);
  for(const [x,z] of [east,west]){
    const i0=Math.max(0,Math.floor((x-x0-34)/dx)),i1=Math.min(cols-1,Math.ceil((x-x0+34)/dx));
    const j0=Math.max(0,Math.floor((z-z0-34)/dz)),j1=Math.min(rows-1,Math.ceil((z-z0+34)/dz));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
      const {u,v}=bridgeCoordinates(x0+i*dx,z0+j*dz);
      const s=Math.min(u,length-u);
      const blend=clamp(Math.min((s+24)/11,(7-s)/6,(16.5-Math.abs(v))/5.5));
      if(!blend)continue;
      const k=i+j*cols;
      heights[k]+=(deckElevation(u,v)-.08-heights[k])*blend;
    }
  }
}

export function prepareBridges(data){
  const matches=([x,z],p)=>Math.hypot(x-p[0],z-p[1])<.25;
  const road=data.roads.find(r=>r.kind==='primary'&&matches(r.points[0],east)&&matches(r.points.at(-1),west));
  if(!road)return;
  road.bridge=true;
  data.bridges=[westover];
  seatApproaches(data);
  prepareCreeks(data);
  // In the current survey, the river enters through the west frame and
  // exits through the south frame. Follow the actual west bank around its
  // long bend instead of classifying campuses by their distance along US 19.
  const bottom=data.z0+data.depth;
  for(const ring of data.water){
    const ends=ring.filter(([x])=>x<=data.x0+3);
    const mouths=ring.filter(([,z])=>z>=bottom-3);
    if(ends.length<2||mouths.length<2)continue;
    const start=mouths.reduce((a,b)=>a[0]<b[0]?a:b);
    const stop=ends.reduce((a,b)=>a[1]>b[1]?a:b);
    let i=ring.indexOf(start);
    const dir=mouths.includes(ring[(i+1)%ring.length])?-1:1;
    const shore=[[data.x0-1,bottom+1],start];
    while(ring[i]!==stop&&shore.length<=ring.length){
      i=(i+ring.length+dir)%ring.length;
      shore.push(ring[i]);
    }
    if(ring[i]===stop)data.bridgeShore=shore;
  }
  // In the wider city the river bends back to the western edge. Two water
  // features meet across a shared cut. Trace the inside of the bend on both
  // features up to their common, westernmost seam vertex.
  if(!data.bridgeShore){
    const cut=-3050,edge=([x])=>Math.abs(x-cut)<3; // The western edge before tools/widen69.py.
    const halves=data.water.filter(r=>r.filter(edge).length>=2&&r.some(([,z])=>z>east[1])&&r.some(([x])=>x>cut+3))
      .sort((a,b)=>a.find(edge)[1]-b.find(edge)[1]);
    if(halves.length===2){
      const [north,south]=halves;
      const equal=([x,z],[r,t])=>x===r&&z===t;
      const seam=north.filter(p=>south.some(q=>equal(p,q))).sort((a,b)=>a[0]-b[0])[0];
      function bank(ring,dir){
        const start=ring.filter(edge).sort((a,b)=>dir*(b[1]-a[1]))[0];
        let j=ring.indexOf(start);
        const inc=edge(ring[(j+1)%ring.length])?-1:1;
        const line=[];
        while(!equal(ring[j],seam)&&line.length<ring.length){
          line.push(ring[j]);j=(j+inc+ring.length)%ring.length;
        }
        return line;
      }
      // West of the cut the river makes one more loop, by Star City. These mapped vertices lie on its west bank.
      function trace([from,...stops]){
        const line=[];
        for(const to of stops){
          const ring=data.water.find(r=>r.some(p=>equal(p,from))&&r.some(p=>equal(p,to)));
          if(!ring)return [];
          const n=ring.length,i=ring.findIndex(p=>equal(p,from)),rim=p=>edge(p)||p[0]<=data.x0+3||p[1]<=data.z0+3;
          const d=rim(ring[(i+1)%n])?n-1:1;
          for(let j=(i+d)%n;j!==i;j=(j+d)%n){line.push(ring[j]);if(equal(ring[j],to))break;}
          from=to;
        }
        return line;
      }
      if(seam)data.bridgeShore=[...trace([[cut,-1484.8],[cut,-3059.5],[-2034.5,-4694]]).reverse(),...bank(north,1),seam,
        ...bank(south,-1).reverse(),...trace([[cut,4974.5],[-3722,5109.3]]),[data.x0-1,5109.3],[data.x0-1,data.z0-1]];
    }
  }
  // The regional canopy includes vegetation measured underneath the deck.
  // Do not move those trees onto the driving surface or through its rails.
  function keep([x,z,h,r]){
    if(x< -555||x> -308||z<391||z>602)return true;
    const {u,v}=bridgeCoordinates(x,z);
    return u< -3||u>length+3||v<westover.edges[0]-r||v>westover.edges[1]+r;
  }
  data.trees=data.trees.filter(keep);
  if(data.forest)data.forest=data.forest.filter(keep);
}

// Distinguish the dry riverbank below the deck using the caller's previous
// foot elevation. Unqualified height queries select the top of the deck.
export function bridgeLayers(groundAt,obstacles,creeks){
  function layer(x,z,y){
    const p=creekLayer(creeks,x,z,y);
    if(p){
      const {b,u,v}=p,floor=groundAt(x,z),top=creekElevation(b,u,floor,v);
      const apron=u<0||u>b.length;
      return {b,u,v,floor,top,under:!apron&&Number.isFinite(y)&&y<top-2,
        inside:apron||v>=b.left&&v<=b.right};
    }
    if(x< -550||x> -310||z<397||z>595)return null;
    const {u,v}=bridgeCoordinates(x,z);
    const [a,b]=westover.approach,[left,right]=westover.edges;
    if(u<a||u>b||v<left-.65||v>right+.65)return null;
    const floor=groundAt(x,z),top=bridgeElevation(u,v,floor);
    return {u,v,floor,top,under:Number.isFinite(y)&&y<top-2,inside:v>=left&&v<=right};
  }
  function heightAt(x,z,y){
    const p=layer(x,z,y);
    return p?.inside&&!p.under?p.top:groundAt(x,z);
  }
  function obstacleAt(x,z,y){
    const p=layer(x,z,y);
    if(!p)return obstacles(x,z);
    const {u,v,under,inside,top,floor}=p;
    if(p.b){
      const b=p.b;
      if(under){
        if(inside&&(top-floor<3.4||Math.min(u,b.length-u)<.68||
           b.supports.some(d=>Math.abs(u-d)<1.1&&
             Math.min(Math.abs(v-b.left-1.3),Math.abs(v-b.right+1.3))<1.23)))return [b.c,b.s];
        return obstacles(x,z);
      }
      if(u>=0&&u<=b.length&&(Math.abs(v-b.left)<.75||Math.abs(v-b.right)<.75))
        return [-b.s,b.c];
      return obstacles(x,z,inside&&v>=b.left&&v<=b.right);
    }
    if(under){
      if(inside&&top-floor<5.1)return [c,s];
      if(inside&&Math.abs(v)<7.6&&westover.supports.some(d=>Math.abs(u-d)<1.82))return [c,s];
      return obstacles(x,z);
    }
    if(u>=0&&u<=length){
      if(Math.abs(v+7.6)<.82||Math.abs(v-7.6)<.77||Math.abs(v-9.35)<.65)
        return [-s+.0048*c,c+.0048*s];
    }
    return obstacles(x,z,inside);
  }
  return {heightAt,obstacleAt};
}

export function paintBridgeRoutes(data,world,{bounds,weight,cols,step}){
  if(!data.bridges?.length)return;
  paintCreeks(data,world,{bounds,weight,cols,step});
  const {x0,z0,x1,z1}=bounds;
  const first=(a,b)=>a+Math.max(0,Math.ceil((b-a)/step))*step;
  for(let z=first(z0,396);z<=Math.min(z1,596);z+=step){
    for(let x=first(x0,-550);x<=Math.min(x1,-310);x+=step){
      const {u,v}=bridgeCoordinates(x,z);
      if(u< -2||u>length+2||v< -9.2||v>10.8)continue;
      const i=((z-z0)/step)*cols+(x-x0)/step;
      // Keep lattice shortcuts away from vertical banks. A separate
      // centreline handles the protected sidewalk (narrower than a cell).
      weight[i]=Math.abs(v)<5.95&&world.canStand(x,z)?(v>3.4?9:15):0;
    }
  }
}

// US 19 at Star City, 3.3 km downstream: two one-way decks side by side. Walkers take it when it is the shorter way across.
function starWalk(data,from,to,left,right,search){
  const reach=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
  let best;
  for(const b of data.creekBridges??[]){
    if(b.way!==331461253&&b.way!==918170593)continue;
    const over=b.c>0?1:-1; // Direction from the west bank to the east bank.
    const on=p=>{const {u,v}=creekCoords(b,p.x,p.z);return u>0&&u<b.length&&v>b.left&&v<b.right?u:undefined;};
    const s=on(from),e=on(to);
    if(s===undefined&&e===undefined&&left*right>=0)continue;
    const gate=side=>side*over>0?-b.ramp:b.length+b.ramp;
    const nearer=p=>reach(p,creekPoint(b,-b.ramp))<reach(p,creekPoint(b,b.length+b.ramp))?-b.ramp:b.length+b.ramp;
    const p=s??(left?gate(left):nearer(from)),q=e??(right?gate(right):nearer(to));
    const first=creekPoint(b,p),last=creekPoint(b,q),cost=reach(from,first)+Math.abs(p-q)+reach(last,to);
    if(!best||cost<best.cost)best={b,p,q,first,last,cost};
  }
  if(!best)return;
  const {b,p,q,first,last,cost}=best;
  const middle=bridgePoint(length/2,westover.walk);
  if(cost>reach(from,middle)+reach(middle,to))return;
  const go=(u,v)=>{if(reach(u,v)<.3)return [u];const near=search(u,v,160);return near.length?near:search(u,v,512);};
  const head=go(from,first),tail=go(last,to);
  if(!head.length||!tail.length)return;
  const result=head.slice(),n=Math.max(1,Math.ceil(Math.abs(q-p)/5));
  for(let i=1;i<n;i++)result.push(creekPoint(b,p+(q-p)*i/n));
  return result.concat(tail);
}

export function bridgeWalk(data,world,from,to,search){
  if(!data.bridges?.length)return;
  const trail=trailWalk(data,world,from,to,search);
  if(trail)return trail;
  const a=bridgeCoordinates(from.x,from.z),b=bridgeCoordinates(to.x,to.z);
  const on=p=>p.u>=0&&p.u<=length&&Math.abs(p.v-westover.walk)<.24;
  function shore(p,{x,z}){
    if(p.u>=0&&p.u<=length&&Math.abs(p.v)<10)return 0;
    const ring=data.bridgeShore;
    if(!ring)return p.u<0?-1:p.u>length?1:0;
    let west=false,[l,t]=ring.at(-1);
    for(const [r,d] of ring){
      if((d>z)!==(t>z)&&x<l+(r-l)*(z-t)/(d-t))west=!west;
      l=r;t=d;
    }
    return west?1:-1;
  }
  const left=shore(a,from),right=shore(b,to);
  const star=starWalk(data,from,to,left,right,search);
  if(star)return star;
  if(!on(a)&&!on(b)&&left*right>=0)return;
  if((!on(a)&&!left)||(!on(b)&&!right))return;
  const start=on(a)?a.u:left<0?-7:240,finish=on(b)?b.u:right<0?-7:240;
  const at=u=>bridgePoint(u,westover.walk);
  function approach(p,q){
    const near=search(p,q,160);
    return near.length?near:search(p,q,512);
  }
  const first=on(a)?[from]:approach(from,at(start));
  if(!first.length)return;
  const last=on(b)?[to]:approach(at(finish),to);
  if(!last.length)return;
  const result=first.slice(),n=Math.max(1,Math.ceil(Math.abs(finish-start)/5));
  for(let i=1;i<n;i++)result.push(at(start+(finish-start)*i/n));
  return result.concat(last);
}
