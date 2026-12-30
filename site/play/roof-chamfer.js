// Split one rectangular terrace along a directed diagonal. A chamfer is
// wholly inside the footprint and must match a single unbroken roof zone.
// Its positive side retains the high surface and the negative side steps down.
function side({a,b},[u,v]){
  return (b[0]-a[0])*(v-a[1])-(b[1]-a[1])*(u-a[0]);
}

function clip(poly,cut,sign){
  const result=[];
  let p=poly.at(-1),s=sign*side(cut,p);
  for(const q of poly){
    const t=sign*side(cut,q);
    if((s<0&&t>0)||(s>0&&t<0)){
      const k=s/(s-t);
      result.push([p[0]+k*(q[0]-p[0]),p[1]+k*(q[1]-p[1])]);
    }
    if(t>=0)result.push(q);
    p=q;s=t;
  }
  return result;
}

export function roofProfile(zones,chamfers=[]){
  const cuts=new Map();
  for(const cut of chamfers){
    const {a:[u,v],b:[x,z],high,low}=cut;
    const target=zones.find(([l,t,r,d,h])=>l===Math.min(u,x)&&t===Math.min(v,z)&&
      r===Math.max(u,x)&&d===Math.max(v,z)&&h===high);
    if(target&&low<high)cuts.set(target,cut);
  }
  return {
    height(x,z){
      const zone=zones.find(([l,t,r,b])=>x>=l&&x<=r&&z>=t&&z<=b);
      const cut=cuts.get(zone);
      return cut&&side(cut,[x,z])<0?cut.low:zone?.[4];
    },
    surfaces(poly,zone,draw){
      if(poly.length<3)return;
      const cut=cuts.get(zone);
      if(!cut)return draw(poly,zone[4]);
      const high=clip(poly,cut,1),low=clip(poly,cut,-1);
      if(high.length>=3)draw(high,cut.high);
      if(low.length>=3)draw(low,cut.low);
    },
    seams(draw){
      for(const {a,b,low,high} of cuts.values())draw(a,b,low,high,-1,0);
    },
  };
}
