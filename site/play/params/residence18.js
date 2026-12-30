// University Place. Eaves and ridges from the Grant Ave profiles in docs/game/residence18.md.
// u follows the west front from south to north, d increases towards Grant Avenue.
export const townhomes={
  way_1295130381:{a:[-120.1,-440.2],b:[-144.5,-486.5],depth:11.49,
    bays:[0,10.34,20.8,31.43,41.93,52.336],ridge:[299.82,300.04,300.23,300.46,300.78],
    eave:[296.42,296.63,296.76,297.01,297.27],porch:[287.92,288.18,288.43,288.61,288.85],
    steps:[2,3,5,6,8],curb:[6.97,5.67],lamps:[2.12,26.2,51.1],mail:51.84,mailDepth:.88},
  way_1295130382:{a:[-150,-497.3],b:[-175.4,-548.8],depth:10.82,
    bays:[0,11.48,22.97,34.46,45.94,57.423],ridge:[301.31,301.56,301.94,302.35,302.4],
    eave:[297.93,298.15,298.54,298.98,299.03],porch:[289.01,289.21,289.79,290.14,290.3],
    steps:[9,10,11,10,9],curb:[5.52,5.81],lamps:[-.75,32.8,56.24],turf:true}
};
export const seneca={
  id:'way_1295130380',top:328.48,crown:331.38,
  cap:[[-87.61,-497.23],[-90.18,-502.73],[-94.31,-500.8],[-91.74,-495.3]],
  upper:302.42,storeys:8,brickBreak:309.21,
  // The two projecting wings have twin central pairs with four flanking singles.
  east:{20:[.094,.224,.397,.461,.56,.624,.786,.919],24:[.092,.226,.39,.462,.55,.622,.785,.91]},
  // First two lights and the south mailbox use paired photographic rays.
  lights:[[-71.61,-505.33],[-64.77,-479],[-56.55,-451.45]],
  planterRuns:[[20,-4.55,7.68],[20,4.33,7.48],[24,.2,9.8]]
};
const landing={a:[-149.1,-495.55],b:[-145.43,-488.29]};
export function axes({a:[x,z],b:[p,q]}){
  const w=Math.hypot(p-x,q-z),c=(p-x)/w,s=(q-z)/w;
  return {c,s,w,point:(u,d)=>[x+c*u+s*d,z+s*u-c*d],local:(a,b)=>[(a-x)*c+(b-z)*s,(a-x)*s-(b-z)*c]};
}
export function grantFlights(row){
  return row.steps.map((count,i)=>({
    start:1.32,run:Math.min(.302,3.08/count),count,
    u:(row.bays[i]+row.bays[i+1])/2,y:row.porch[i],half:.924,frame:axes(row)
  }));
}
// Between the two rows, the shared walk climbs toward a raised court.
export const grantCourt={start:-1.5,run:.30,count:9,u:3.95,y:289.12,half:1.2,
  frame:axes(landing),court:true};
const flights=[...Object.values(townhomes).flatMap(grantFlights),grantCourt];
export const grantRails=flights.flatMap(({u,half,start,run,count,court,frame})=>[-1,1].map(side=>[
  frame.point(u+side*half,court?-10:0),frame.point(u+side*half,start+run*count+.12)
]));
export const residenceBlocks=[...seneca.lights.map(([x,z])=>[x,z,.13])];
for(const row of Object.values(townhomes)){
  const {point,w}=axes(row);
  for(const u of row.lamps)residenceBlocks.push([...point(u,row.curb[0]+u/w*(row.curb[1]-row.curb[0])-1.45),.119]);
  for(const {u} of grantFlights(row))for(const side of [-1,1])
    residenceBlocks.push([...point(u+side*2.59,.57),.36]);
  if(row.mail)for(const offset of [-.72,0,.72])residenceBlocks.push([...point(row.mail+offset,row.mailDepth),.27]);
}
export function residenceLayers(base){
  function visit(x,z,check){
    if(x< -187||x> -115||z< -555||z> -432)return;
    for(const f of flights){
      const [u,d]=f.frame.local(x,z),delta=u-f.u,end=f.start+f.run*f.count;
      if(Math.abs(delta)>f.half+.39||d>end+.12||d<(f.court?-13:-.05))continue;
      const value=check(f,delta,d,end);
      if(value!=null)return value;
    }
  }
  return {
    heightAt(x,z,y){
      const terrain=base.heightAt(x,z,y);
      return visit(x,z,(f,du,d,end)=>{
        if(Math.abs(du)>f.half||d>end)return;
        if(f.court&&d< -10)return terrain+(f.y-terrain)*(13+d)/3;
        const toe=base.heightAt(...f.frame.point(f.u+du,end),y);
        return f.y+(toe-f.y)*Math.max(0,(d-f.start)/(end-f.start));
      })??terrain;
    },
    obstacleAt(x,z,y){
      return base.obstacleAt(x,z,y)||visit(x,z,(f,du,d)=>{
        if(f.court&&d< -10)return;
        if(Math.abs(Math.abs(du)-f.half)<.37){
          const sign=Math.sign(du);
          return [f.frame.c*sign,f.frame.s*sign];
        }
      })||null;
    }
  };
}
