// Side tracks at Engineering station. Through trips stay on the common line and pass
// below the platforms; trips that begin or end here use the upper channels.
// Axes: OpenStreetMap; levels: 2018 laser survey. See docs/game/engineering63.md.
import {tracks63,legs63,deck63} from './params/engineering63.js';
import {curve,stoppingLeg} from './beechurst-route.js';
import {stationPoint} from './params/prt-stations.js';

const lane=1.65,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// Outline of the PRT workshop beside Evansdale Crossing, from the aerial photograph.
export const workshop=[[-1572.7,-1362],[-1565.2,-1370.3],[-1537.8,-1351.9],[-1544.6,-1345],[-1549,-1349.3],[-1552,-1344.7]];

// Columns below the platforms, in the station frame. Estimated.
export const stands=[[-15.5,-3.6],[-11,-3.6],[-6,-3.6],[6.2,3.2],[12.4,3.4],[14,-3.6],[-9,26],[-5.5,29.5],[6,28.5],[12.5,26]];

/** Edges of the Evansdale Drive bridge every half metre: outer face and unit vector towards the road. */
export const overbridge=Object.values(deck63).map(edge=>{
  const p=curve(edge.map(([x,z])=>[x,z,0]),.5,6);
  return p.map(([x,z],i)=>{
    const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);
    return {x,z,nx:(b[1]-a[1])/l,nz:(a[0]-b[0])/l};
  });
});
/** Metres inside the nearer edge of that bridge. */
export const onDeck=(x,z)=>Math.min(...overbridge.map(edge=>{
  const q=edge.reduce((a,b)=>(b.x-x)**2+(b.z-z)**2<(a.x-x)**2+(a.z-z)**2?b:a);
  return (x-q.x)*q.nx+(z-q.z)*q.nz;
}));

/** Axis with even spacing, rounded corners and headings. */
function axis(points){
  const line=curve(points,1,6).map(([x,z,y])=>({x,z,y}));
  line.forEach((q,i)=>{const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)];q.yaw=Math.atan2(b.x-a.x,a.z-b.z);});
  return line;
}

export function createEngineeringRoute(route){
  const station=route.stations[2];
  const yard=Object.entries(tracks63).map(([id,p])=>Object.assign(axis(p),{id:+id}));
  const leg=(id,...a)=>{
    const points=curve(legs63[id],.8,24);
    return stoppingLeg(route,station,id.startsWith('in')?points.reverse():points,...a,[90,170]);
  };
  // The line passes below Evansdale Drive at an angle: from the first to the last touch of its deck.
  const tunnel=route.tunnels.find(t=>t.surveyed),under=i=>[-3.6,0,3.6].some(u=>{
    const p=route.line[i];return onDeck(p.x+u*Math.cos(p.yaw),p.z+u*Math.sin(p.yaw))>0;
  });
  while(!under(tunnel.first))tunnel.first++;
  while(!under(tunnel.last))tunnel.last--;
  tunnel.start=route.line[tunnel.first].d;tunnel.end=route.line[tunnel.last].d;
  const legs={in1:leg('in1',1,false),'out-1':leg('out-1',-1,false),'in-1':leg('in-1',-1,true),out1:leg('out1',1,true)};
  function stopping(p,from,to){
    if(from!==2&&to!==2)return p;
    const arriving=to===2,l=legs[(arriving?'in':'out')+(to>from?1:-1)],d=Math.abs(p.d-station.d);
    if(d>=l.span)return p;
    const q=l.sample(d),yaw=wrap(q.yaw+(arriving?Math.PI:0));
    // rail.position() adds the 1.65 m lane offset.
    return {...p,x:q.x-lane*Math.cos(yaw),z:q.z-lane*Math.sin(yaw),y:q.y,yaw,pitch:arriving?-q.pitch:q.pitch,branch:true};
  }
  // Switches: metres of the common line where a side track crosses its wall.
  const gaps={'1':new Set(),'-1':new Set()};
  for(let d=-170;d<=170;d++){
    const p=route.sample(station.d+d);
    for(const s of [-1,1]){
      const x=p.x+s*3.1*Math.cos(p.yaw),z=p.z+s*3.1*Math.sin(p.yaw);
      if(yard.some(line=>line.some(q=>Math.abs(q.y-p.y)<1.2&&(q.x-x)**2+(q.z-z)**2<1.5**2)))gaps[s].add(d);
    }
  }
  const open=(d,side)=>gaps[side].has(Math.round(d-station.d));
  function clear(x,z,r=0){
    if(Math.abs(x-station.x)>160+r||Math.abs(z-station.z)>90+r)return true;
    const rr=(r+2.05)**2;
    return yard.every(line=>!line.some(p=>(p.x-x)**2+(p.z-z)**2<rr));
  }
  // Room for a support of radius r: clear of the tracks below, the footpath and the gate.
  const c=Math.cos(station.yaw),n=Math.sin(station.yaw);
  function free(x,z,r,y){
    const u=c*(x-station.x)+n*(z-station.z),v=c*(z-station.z)-n*(x-station.x);
    if(u<0&&v>.5&&v<11||footpath(x,z)<1.6+r)return false;
    if(route.line.some(p=>Math.abs(p.d-station.d)<170&&(p.x-x)**2+(p.z-z)**2<(3.4+r)**2))return false;
    return yard.every(line=>line.every(p=>p.y>y-1.5||(p.x-x)**2+(p.z-z)**2>(1.75+r)**2));
  }
  /** Concrete piers of the raised tracks, about 14 m apart as in the photographs. */
  function piers(groundAt){
    const out=[];
    for(const line of yard){
      let next=5;
      line.forEach((p,i)=>{
        if(i<next||i>line.length-3||p.y-groundAt(p.x,p.z)<2.4||!free(p.x,p.z,.6,p.y))return;
        if(out.some(q=>(q.x-p.x)**2+(q.z-p.z)**2<49))return;
        // The arm rises on the side without a neighbouring track.
        const room=t=>Math.min(...yard.flatMap(l=>l===line?[]:l.map(q=>(q.x-p.x-t*2.4*Math.cos(p.yaw))**2+(q.z-p.z-t*2.4*Math.sin(p.yaw))**2)));
        out.push({...p,side:room(1)>=room(-1)?1:-1});next=i+14;
      });
    }
    return out;
  }
  // The camera of a passing train drops below the platforms here.
  return {yard,legs,stopping,open,clear,free,piers,low:{from:station.d-44,to:station.d+24,height:2.9}};
}

/** Openings in the terrain where the bridge edges pass over the line, and its parapets. */
export function overbridgeCuts(prt){
  const holes=[],barriers=[];
  for(const [north,edge] of overbridge.entries())for(let i=2;i<edge.length;i+=2){
    const ring=(o,v)=>[[edge[i-2],o],[edge[i],o],[edge[i],v],[edge[i-2],v]].map(([q,d])=>[q.x+q.nx*d,q.z+q.nz*d]);
    barriers.push({ring:ring(0,north?1.1:.7)});
    if(![edge[i-2],edge[i]].some(q=>Math.abs(lateral(prt,q.x,q.z).u)<3.8))continue;
    // Keep to the track bed: the ground beside it stays whole.
    let r=ring(2.05,-1.75);
    for(const s of [-1,1]){
      const off=q=>s*lateral(prt,...q).u-3.61;
      r=r.flatMap((q,j)=>{
        const p=r.at(j-1),a=off(p),b=off(q),f=a/(a-b),cut=a<0!==b<0?[p.map((v,k)=>v+f*(q[k]-v))]:[];
        return b<0?[...cut,q]:cut;
      });
    }
    if(r.length<3)continue;
    const x=r.map(p=>p[0]),z=r.map(p=>p[1]);
    holes.push({ring:r,x0:Math.min(...x),x1:Math.max(...x),z0:Math.min(...z),z1:Math.max(...z)});
  }
  return {holes,barriers};
}
/** Nearest point of the line below the bridge, and the offset from it. */
export function lateral(prt,x,z){
  const p=prt.line.filter(p=>Math.abs(p.d-prt.stations[2].d+197)<30).reduce((a,b)=>(b.x-x)**2+(b.z-z)**2<(a.x-x)**2+(a.z-z)**2?b:a);
  return {p,u:(x-p.x)*Math.cos(p.yaw)+(z-p.z)*Math.sin(p.yaw)};
}

/** Circles that stop walkers and drivers at every track on the ground. */
export function engineeringBlocks(prt,groundAt){
  const {yard}=prt.engineering,s=prt.stations[2],out=[];
  for(const line of yard)line.forEach((q,i)=>{
    if(i%2===0&&q.y-groundAt(q.x,q.z)<2.9&&!crossing(q))out.push([q.x,q.z,1.6]);
  });
  for(let d=-332;d<152;d+=1.5){
    const q=prt.sample(s.d+d);
    if(d>-214&&d<-180){
      // Evansdale Drive crosses at an angle: close only what its deck leaves open.
      for(const r of [-3,-1.5,0,1.5,3]){
        const x=q.x+r*Math.cos(q.yaw),z=q.z+r*Math.sin(q.yaw);
        if(groundAt(x,z)-q.y<4)out.push([x,z,.9]);
      }
      continue;
    }
    const low=Math.max(...[-3.2,0,3.2].map(r=>groundAt(q.x+r*Math.cos(q.yaw),q.z+r*Math.sin(q.yaw))));
    if(q.y-low<2.9)out.push([q.x,q.z,3.35]);
  }
  for(const p of prt.engineering.piers(groundAt))out.push([p.x,p.z,.65]);
  for(const [u,v] of stands){const [x,z]=stationPoint(s,u,v);out.push([x,z,.4]);}
  return out;
}
// The footpath below the platforms crosses the workshop track on the level.
const path=[[-1553,-1328],[-1565,-1312],[-1575,-1313.3],[-1596,-1311.6],[-1606,-1306]];
/** Ways from the gate across the workshop yard, and below the platforms to the campus side. Estimated. */
const way=points=>({id:undefined,name:'',kind:'footway',width:2,points});
export const walks63=[way([[-1553,-1328],[-1562,-1340],[-1582,-1363],[-1587.5,-1378],[-1589,-1397]]),
  way([[-1553,-1328],[-1563,-1326.5],[-1565.5,-1321],[-1564,-1317.5],[-1563.3,-1314],[-1564.3,-1311.5],[-1567,-1309.9],[-1571,-1311.6],[-1575,-1313.3],[-1596,-1311.6],[-1606,-1306]])];
const footpath=(x,z)=>Math.min(...[path,walks63[0].points].flatMap(line=>line.slice(1).map((q,i)=>[line[i],q])).map(([[u,v],[a,b]])=>{
  const dx=a-u,dz=b-v,t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)));
  return Math.hypot(x-u-t*dx,z-v-t*dz);
}));
const crossing=({x,z,y})=>(y<330||y>334)&&footpath(x,z)<2.9;
