// What the data say about the building in front of the visitor (key E).
const USES={university:['University','大学校舍'],college:['College','学院'],church:['Church','教堂'],house:['House','住宅'],detached:['House','住宅'],
  semidetached_house:['House','住宅'],terrace:['Row house','联排住宅'],residential:['Residential','居住'],apartments:['Apartments','公寓'],dormitory:['Residence hall','学生宿舍'],
  static_caravan:['Mobile home','活动房'],commercial:['Commercial','商业'],retail:['Shop','零售'],office:['Offices','办公'],hotel:['Hotel','酒店'],hospital:['Hospital','医院'],
  school:['School','中小学'],kindergarten:['Kindergarten','幼儿园'],industrial:['Industrial','工业'],warehouse:['Warehouse','仓库'],parking:['Parking','停车楼'],garage:['Garage','车库'],
  greenhouse:['Greenhouse','温室'],stadium:['Stadium','体育场'],grandstand:['Grandstand','看台'],service:['Service building','附属用房'],shed:['Shed','棚屋'],pavilion:['Pavilion','亭子']};
const REACH=10;

// Ray-free test: the nearest wall within ten metres, if it lies ahead (about 56 degrees to either side).
export function facing(list,{x,z,yaw}){
  let best=null,d=REACH;
  for(const {b,x0,x1,z0,z1} of list){
    if(x<x0-d||x>x1+d||z<z0-d||z>z1+d)continue;
    const r=b.ring;
    for(let i=0,j=r.length-1;i<r.length;j=i++){
      const [a,c]=r[j],u=r[i][0]-a,v=r[i][1]-c,t=Math.max(0,Math.min(1,((x-a)*u+(z-c)*v)/(u*u+v*v||1)));
      const dx=a+u*t-x,dz=c+v*t-z,l=Math.hypot(dx,dz);
      if(l<d&&(dx*Math.sin(yaw)-dz*Math.cos(yaw))>.55*l){d=l;best=b;}
    }
  }
  return best;
}
export const area=r=>Math.abs(r.reduce((s,[x,z],i)=>{const [u,v]=r[(i+1)%r.length];return s+x*v-u*z;},0))/2;

export function createFacts(buildings,campus){
  const list=buildings.filter(b=>b.ring?.length>2&&b.kind!=='roof').map(b=>{
    const x=b.ring.map(p=>p[0]),z=b.ring.map(p=>p[1]);
    return {b,x0:Math.min(...x),x1:Math.max(...x),z0:Math.min(...z),z1:Math.max(...z)};
  });
  const known=new Map(campus.map(p=>[p.footprintId,p])),made=new Map();
  function describe(b,player){
    const place=known.get(b.id),use=USES[b.kind],n=Math.round(area(b.ring)),[type,number]=b.id.split('_');
    const lines=zh=>[
      use&&(zh?'用途 · ':'Use · ')+use[+zh],
      // The main roof, not a tower on it. Outside the Downtown survey a height without `lidar` is a guess.
      (zh?'主屋面高 · 约 ':'Main roof · about ')+Math.round(b.height)+' m'+(b.lidar||Math.abs(b.ring[0][0])<450&&Math.abs(b.ring[0][1])<350?'':zh?'（估计）':' (estimate)'),
      (zh?'占地 · ':'Footprint · ')+n+' m²',
      place?.code&&(zh?'校舍代码 · ':'Campus code · ')+place.code,
      (zh?'地图编号 · ':'Map record · ')+type+' '+number+' · OpenStreetMap'].filter(Boolean).join('\n');
    const name=place?.name??(b.name||(use?.[0]??'Building')),zh=place?.zh??(b.name||(use?.[1]??'建筑'));
    return {...(place??{x:player.x,z:player.z,yaw:player.yaw}),id:place?.id??'about-'+b.id,name,zh,
      description:lines(false),descriptionZh:lines(true),url:'https://www.openstreetmap.org/'+type+'/'+number};
  }
  return player=>{
    const b=facing(list,player);
    if(!b)return null;
    if(!made.has(b.id))made.set(b.id,describe(b,player));
    return made.get(b.id);
  };
}
