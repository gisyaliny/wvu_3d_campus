// OSM place nodes name an area. For the game, move to a nearby public-facing
// street view instead of dropping the player onto the node (often in a house).
const names={
  'South Park':'南公园街区',Greenmont:'格林蒙特','First Ward':'第一区',
  Westover:'韦斯托弗',Sabraton:'萨布拉顿','Star City':'星城',
  Sunnyside:'森尼赛德',Suncrest:'桑克雷斯特',Woodburn:'伍德伯恩街区',
  'Wiles Hill':'怀尔斯山',Seneca:'塞内卡',
  'Chestnut Ridge':'栗树岭','The Flatts':'弗拉茨街区','South Hills':'南丘',
  'Jerome Park':'杰罗姆公园街区','The Mileground':'迈尔格朗德',
  'Chancery Hill':'钱瑟里山','West Sabraton':'西萨布拉顿',
  'North Hills':'北丘','Park Hills':'公园山',Brookhaven:'布鲁克黑文',
  'Baker Ridge':'贝克岭','Rock Forge':'罗克福奇',Fieldcrest:'菲尔德克雷斯特',
  'Morgan Heights':'摩根高地','Suncrest Lake':'桑克雷斯特湖',Easton:'伊斯顿',
  Uffington:'阿芬顿','Virginia Manor':'弗吉尼亚庄园',
  Riverside:'里弗赛德',Granville:'格兰维尔',
};
const roads=new Set(['residential','unclassified','tertiary','living_street']);
const walks=new Set(['pedestrian','footway','path','cycleway']);
export function withinCity(rings,x,z){
  let inside=false;
  for(const ring of rings||[]){
    let [a,b]=ring.at(-1);
    for(const [c,d] of ring){
      if((b>z)!==(d>z) && x<a+(z-b)*(c-a)/(d-b))inside=!inside;
      a=c;b=d;
    }
  }
  return inside;
}
function safe(world,x,z){
  if(!world.canStand(x,z))return false;
  const y=world.heightAt(x,z);
  for(const [a,b] of [[1.25,0],[-1.25,0],[0,1.25],[0,-1.25],[1,1],[-1,-1],[1,-1],[-1,1]]){
    if(!world.canStand(x+a,z+b)||Math.abs(world.heightAt(x+a,z+b)-y)>.48)return false;
  }
  return true;
}
function lookout(world,segments,x0,z0){
  let best=190,spot;
  for(const {x,z,dx,dz,len,offset,name,penalty} of segments){
    if(Math.abs(x-x0)>best+len+6||Math.abs(z-z0)>best+len+6)continue;
    const along=Math.max(.6,Math.min(len-.6,(x0-x)*dx+(z0-z)*dz));
    const a=x+dx*along,b=z+dz*along;
    if(Math.hypot(x0-a,z0-b)>best+6)continue;
    for(const side of offset?[-1,1]:[0]){
      const u=a+dz*offset*side,v=b-dx*offset*side;
      const cost=Math.hypot(u-x0,v-z0)+penalty;
      if(cost>=best||!safe(world,u,v))continue;
      const h=world.heightAt(u,v);
      for(const dir of [1,-1]){
        const yaw=Math.atan2(dx*dir,-dz*dir)+side*dir*.19;
        const ok=d=>{
          const q=u+Math.sin(yaw)*d,r=v-Math.cos(yaw)*d;
          return world.canStand(q,r)&&Math.abs(world.heightAt(q,r)-h)<.3*Math.abs(d)+.36;
        };
        if(![-4,-2,2,4,7,10].every(ok))continue;
        const score=cost+Math.max(0,8-(dir>0?len-along:along));
        if(score>=best)continue;
        best=score;
        const slope=(world.heightAt(u+Math.sin(yaw)*9,v-Math.cos(yaw)*9)-h)/9;
        spot={x:u,z:v,yaw,pitch:Math.max(-.15,Math.min(.16,.025+slope*.76)),street:name};
      }
    }
  }
  return spot;
}

export function cityPlaces(data,world){
  if(!data.region?.areas?.length)return [];
  const segments=[];
  for(const {points,name,kind,width,bridge} of data.roads){
    const walk=walks.has(kind);
    if(bridge||(!walk&&!roads.has(kind)))continue;
    for(let j=1;j<points.length;j++){
      const [x,z]=points[j-1],[a,b]=points[j],len=Math.hypot(a-x,b-z);
      if(len<2)continue;
      segments.push({x,z,len,dx:(a-x)/len,dz:(b-z)/len,offset:walk?0:width/2+.96,
        name:name?.trim()||'',penalty:walk?0:name?8:24});
    }
  }
  const result=[];
  const order=Object.keys(names);
  for(const [node,x,z,name] of data.region.areas){
    if(!names[name])continue;
    const spot=lookout(world,segments,x,z);
    if(!spot)continue;
    const within=withinCity(data.region.limits,spot.x,spot.z);
    const street=spot.street||'';
    const area=within?'Morgantown':'Greater Morgantown';
    result.push({...spot,id:'area_'+node,name,zh:names[name],kind:'outdoor',city:true,cityArea:true,
      alias:[street,name==='Star City'?'斯塔城':'',name==='First Ward'?'第一选区':''].join(' '),
      radius:5,url:'https://www.openstreetmap.org/node/'+node,
      description:area+' · '+(street?'Street view near '+street+'.':'Neighborhood viewpoint by a walking path.'),
      descriptionZh:(within?'摩根敦市内':'摩根敦周边')+' · '+(street?street+' 附近的街景观察点。':'街区步道旁的观察点。')});
  }
  return result.sort((a,b)=>order.indexOf(a.name)-order.indexOf(b.name));
}
