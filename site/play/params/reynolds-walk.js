// X east, Z south, absolute elevation last. OSM 1204559521/23/24.
// 2018 returns constrain the approaches only. The street truss was replaced
// after the survey. Heights there use two 2024 views and the west terrace.
export const concourse={
  west:[-146.06,25.93,267.58], junction:[-116.91,23.37,266.43],
  north:[-121.63,-12.73,265.47], elbow:[-106.17,-16.05,266.62],
  end:[-101.5,-16.96], station:[-111.05,22.86],
  width:4.14, approach:3.55, bays:12, truss:2.16,
  piers:[3.43,25.1],
  // West stopping lane viewed from Beechurst, OSM stopping relation 6504062.
  // Extra crossovers and control equipment are not inferred here.
  guide:[[-134.33,-20.28,269.99],[-128.21,-12.21,270.13],[-126.4,-9.54,270.24],
    [-125.36,-4.56,270.34],[-124.42,4.13,270.4],[-123.64,14.5,270.4],
    [-122.71,25.27,270.4],[-121.33,39.98,270.4],[-119.58,53.22,270.41],
    [-119.51,57.97,270.46],[-119.65,60.83,270.48],[-120.71,63.14,270.49],
    [-123.66,67.02,270.49],[-133.98,81,270.21]],
  columns:[[-125.25,-4.51],[-123.71,13.79],[-122.12,31.96],[-120.16,49.22],[-120.68,62.94]]
};

export function walkwayRuns(ground){
  const {west,junction,north,elbow,end,station,width,approach}=concourse;
  const tie=a=>[...a,ground(...a)];
  function span(a,b,w){
    const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),c=dx/length,s=dz/length;
    const at=(u,v=0,h=0)=>[a[0]+u*c-v*s,a[1]+u*s+v*c,a[2]+u*(b[2]-a[2])/length+h];
    return {a,b,c,s,length,at,w:w/2};
  }
  return [span(west,junction,width),span(junction,north,approach),
    span(north,elbow,approach),span(elbow,tie(end),approach),span(junction,tie(station),width)];
}

// Terrain probes (no previous height), traffic and underpass walks remain
// at street level. Use the previous foot elevation for the separate deck.
export function concourseLayers(base,ground){
  const runs=walkwayRuns(ground);
  function raised(x,z,y){
    if(!Number.isFinite(y)||x< -147||x> -100||z< -20||z>29)return;
    let best=Infinity,hit;
    for(const [i,r] of runs.entries()){
      const {a,c,s,w,length}=r,dx=x-a[0],dz=z-a[1],u=c*dx+s*dz,v=c*dz-s*dx;
      if(u< -w||u>length+w||Math.abs(v)>w)continue;
      if((i===4||i===3)&&u>=length||!i&&u<0)continue;
      const t=Math.max(0,Math.min(u,length)),d=v*v+(u-t)**2;
      if(d>=best)continue;
      const h=r.at(t)[2];
      if(Math.abs(y-h)>.46)continue;
      best=d;
      hit={h,edge:d>(w-.62)**2,normal:[-s,c]};
    }
    return hit;
  }
  return {
    heightAt(x,z,y){return raised(x,z,y)?.h??base.heightAt(x,z,y)},
    obstacleAt(x,z,y){
      const hit=raised(x,z,y);
      if(hit?.edge)return hit.normal;
      return base.obstacleAt(x,z,y);
    }
  };
}
