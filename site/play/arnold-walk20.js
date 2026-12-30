import {arnoldStep as S,arnold as A} from './params/arnold20.js';

// Local frame shared by the portico, stair height field and collision strips.
export function prepareArnold(data){
  const b=data.buildings.find(b=>b.id===S.id);
  if(!b)return;
  const [x,z]=b.ring[S.edge],[X,Z]=b.ring[S.edge+1];
  const w=Math.hypot(X-x,Z-z),dx=(X-x)/w,dz=(Z-z)/w;
  const cx=(x+X)/2+S.u*dx,cz=(z+Z)/2+S.u*dz;
  const point=(u,d)=>[cx+dx*u+dz*d,cz+dz*u-dx*d];
  for(const s of [-1,1]){
    const a=s*S.width/2,b=a+s*S.side;
    data.blockers.push({ring:[point(a,0),point(a,S.end),point(b,S.end),point(b,0)]});
  }
  data.arnold20={cx,cz,dx,dz};
}
export function arnoldFloor({cx,cz,dx,dz},base){
  return (x,z,h)=>{
    const X=x-cx,Z=z-cz;
    if(Math.abs(X)>9||Math.abs(Z)>9)return base(x,z,h);
    const d=X*dz-Z*dx;
    if(d<0||d>=S.end||Math.abs(X*dx+Z*dz)>S.width/2)return base(x,z,h);
    if(d<S.lip)return S.level;
    const step=Math.floor((d-S.lip)*A.terrace.length/(S.end-S.lip));
    return A.terrace[Math.min(step,A.terrace.length-1)];
  };
}
