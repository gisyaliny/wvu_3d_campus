import {mlta} from './params/mlta33.js';

export const routes33=[
  ['01','Campus PM','校园夜班','143','#f2b729'],
  ['38','Blue & Gold','蓝金线','102','#38d6c4'],
  ['39','Beechurst Express','比彻斯特快线','108','#5aa9ff'],
  ['44','Valley View','山谷景观线','156','#ff8a3d']
].map(([lineNumber,routeLabel,zh,fleet,accent])=>({lineNumber,routeLabel,zh,fleet,accent}));
export function lineName(line,zh=false){
  const s=routes33[line];
  return s.lineNumber+' · '+(zh?s.zh:s.routeLabel);
}

// Local curb offsets in metres along each service, blended over 12 m.
const stewart=[[2743,2757,-.8],[3393,3398,-.45],[3435,3437,1.25],[3449,3451,-.8],[3492,3495,1.75],
  [3827,3830,-1.5],[3847,3872,-3.75],[4034,4036,-.5],[4049,4052,-2.25],[4070,4083,-1.9]];
// The planters in the middle of University Avenue (plaza61.js) part the two directions.
const bends=[[...stewart,[4519,4522,-.6],[5297,5301,-.6],[5428,5447,.9],[5494,5500,.5],[7292,7331,4.5],[7344,7364,2.7]],
  [[1561,1567,-.4],[1885,1892,.6],[4763,4781,-3],[4801,4807,-.5]],[[1340,1347,.55]],
  [...stewart.map(([a,b,m])=>[a-2460,b-2460,m]),[2139,2149,-.9],[3541,3545,1.25]]];

// GTFS shapes are measured along the direction of travel. Keep both legs distinct
// when a corridor is shared, and place the sign at an accessible curb nearby.
export function cityLines(world){
  const occupied=[];
  return mlta.map(({number,points,stops},line)=>{
    const path=points.map(([x,z])=>({x,z}));
    path.push(path[0]);
    const d=[0];
    for(let i=1;i<path.length;i++)d.push(d[i-1]+Math.hypot(path[i].x-path[i-1].x,path[i].z-path[i-1].z));
    const length=d.at(-1);
    function pos(s){
      s=((s%length)+length)%length;
      let a=0,b=d.length-1;
      while(b-a>1){const m=(a+b)>>1;if(d[m]<=s)a=m;else b=m;}
      const k=(s-d[a])/(d[b]-d[a]);
      return {x:path[a].x+(path[b].x-path[a].x)*k,z:path[a].z+(path[b].z-path[a].z)*k};
    }
    function raw(s){
      const a=pos(s-2),b=pos(s+2);
      const yaw=Math.atan2(b.x-a.x,a.z-b.z);
      const p=pos(s);
      return {x:p.x+1.3*Math.cos(yaw),z:p.z+1.3*Math.sin(yaw),yaw};
    }
    function aligned(s){
      const q=raw(s),u=(s+length)%length;
      // GTFS at Towers cuts through the reconstructed hillside. Follow the outside
      // of the bus turnaround, then rejoin the survey on University Avenue.
      const t=u>length/2 ? u-length : u;
      if(line<3 && t>-40 && t<25){
        const knots=[[-40,raw(-40)],[-26,{x:-1005.5,z:-1517}],[-13,{x:-1003,z:-1527.5}],
          [-6,{x:-997,z:-1532}],[2,{x:-990,z:-1535}],[10,{x:-987,z:-1539}],[25,raw(25)]];
        const j=knots.findIndex(([time])=>time>=t);
        const [a,p]=knots[j-1],[b,r]=knots[j],f=(t-a)/(b-a);
        return {x:p.x+(r.x-p.x)*f,z:p.z+(r.z-p.z)*f};
      }
      let shift=0;
      for(const [a,b,m] of bends[line]){
        const gap=Math.max(a-u,u-b,0);
        if(gap<12)shift+=m*(.5+.5*Math.cos(Math.PI*gap/12));
      }
      return {x:q.x+shift*Math.cos(q.yaw),z:q.z+shift*Math.sin(q.yaw)};
    }
    function sample(s){
      const a=aligned(s-2),b=aligned(s+2);
      return {...aligned(s),yaw:Math.atan2(b.x-a.x,a.z-b.z)};
    }
    const platforms=stops.map(([name,x,z,destination,start,end],i)=>{
      let best=Infinity,at=d[start];
      for(let j=start;j<end;j++){
        const a=path[j],u=path[j+1].x-a.x,v=path[j+1].z-a.z;
        const k=Math.max(0,Math.min(1,((x-a.x)*u+(z-a.z)*v)/(u*u+v*v)));
        const gap=Math.hypot(x-a.x-k*u,z-a.z-k*v);
        if(gap<best){at=d[j]+k*(d[j+1]-d[j]);best=gap;}
      }
      for(const shift of [0,3,-3,6,-6,9,-9,12,-12,16,-16,20,-20]){
        const s=(at+shift+length)%length,p=sample(s);
        for(const r of [3,3.8,4.6,5.5,6.5,7.5,9]){
          const px=p.x+r*Math.cos(p.yaw),pz=p.z+r*Math.sin(p.yaw);
          if(!world.canStand(px,pz)||occupied.some(q=>Math.hypot(px-q.x,pz-q.z)<2))continue;
          const stop={id:'mlta-'+number+'-'+i,name,zh:name,x:px,z:pz,d:s,yaw:p.yaw,side:1,line,number,destination,accent:routes33[line].accent};
          occupied.push(stop);
          return stop;
        }
      }
      throw Error('No accessible MLTA platform '+number+' '+name);
    }).sort((a,b)=>a.d-b.d);
    return {length,sample,stops:platforms};
  });
}

// A stop call belongs to a route. A pole belongs to one physical curb.
// Keep opposite directions separate, even when GTFS uses the same stop name.
export function groupPlatforms(calls){
  const groups=[];
  const key=s=>s.name.replace(/Chestnut Ridge & Stewart(Stown| St\.)/i,'Chestnut Ridge & Stewart');
  for(const stop of calls){
    let group=groups.find(rows=>rows.every(s=>key(s)===key(stop)&&s.line!==stop.line&&
      Math.cos(s.yaw-stop.yaw)>.5&&Math.hypot(s.x-stop.x,s.z-stop.z)<9));
    if(!group){group=[];groups.push(group)}
    group.push(stop);
  }
  return groups.map(rows=>{
    const cost=s=>rows.reduce((sum,t)=>sum+Math.hypot(t.x-s.x,t.z-s.z),0);
    const anchor=rows.reduce((a,b)=>cost(a)<=cost(b)?a:b);
    return {...anchor,calls:rows};
  });
}
