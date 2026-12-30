import * as T from './vendor/three.module.min.js';
import {concourse as P,walkwayRuns} from './params/reynolds-walk.js';

// The walkway and truss share one surveyed frame. Keep all opaque objects
// in the street batches, with a single double-sided pair of lettering planes.
export function buildConcourse(scene,world,{box,post},low){
  const [bridge,...paths]=walkwayRuns(world.groundAt);
  const {length:L,at:p,w}=bridge;
  const dark=0x393938,rim=0x696867,metal=0x555456,edge=0x9c9996,light=0xc7bcac,iron=0x24262a;
  const lift=([x,z,h],d)=>[x,z,h+d];
  function line([x,z,y],[a,b,h],t,d,col){
    const yaw=Math.atan2(z-b,a-x),len=Math.hypot(a-x,b-z);
    box((x+a)/2,(y+h)/2,(z+b)/2,Math.hypot(len,h-y)+.005,t,d,col,yaw,Math.atan2(h-y,len));
  }
  const band=(f,a,b,v,h,t,d,col)=>line(f(a,v,h),f(b,v,h),t,d,col);
  function foot([x,z,h],r,col){
    const ground=world.groundAt(x,z)-.27;
    if(h>ground)post(x,(h+ground)/2,z,r,h-ground,col);
  }
  function pier(f,u,h,reach){
    const [x,z,y]=f(u,0,h);
    foot([x,z,y-.41],.522,0x978e82);
    line(f(u,-reach,h-.25),f(u,reach,h-.25),.51,1.04,0x9d9489);
    for(const s of [-1,1]){
      line(f(u,0,h-.96),f(u,s*reach*.81,h-.31),.494,1.01,0x9d9489);
      line(f(u,s*reach*.68,h+.041),f(u,s*reach*.94,h+.041),.119,.51,dark);
    }
  }
  // Ribbed floor beams and paired lower chords.
  band(p,0,L,0,-.101,.202,2*w,light);
  const n=P.bays,run=L/n;
  for(let i=0;i<=n;i++){
    const u=i*run;
    line(p(u,-w,-.334),p(u,w,-.334),.294,.22,metal);
    if(!low&&i<n)for(let j=1;j<9;j++)
      line(p(u+j*run/9,-w,-.213),p(u+j*run/9,w,-.213),.058,.102,dark);
    if(!low)line(p(u,-w,.001),p(u,w,.001),.006,.018,rim);
  }
  for(const u of P.piers)pier(p,u,-.571,w+.152);
  for(const s of [-1,1]){
    const v=s*(w-.076),top=i=>p(i*run,v,Math.min(P.truss,1.03+.54*Math.min(i,n-i)));
    band(p,0,L,v,-.199,.531,.205,metal);
    band(p,0,L,v,-.473,.041,.268,dark);
    band(p,0,L,s*(w-.312),1.068,.052,.051,rim);
    band(p,0,L,s*(w-.312),.564,.032,.033,rim);
    for(let i=0;i<n;i++){
      const centre=(i+.5)*run;
      line(top(i),top(i+1),.164,.174,metal);
      for(const j of [i,i+1])line(p(centre,v,.031),top(j),.167,.148,metal);
      line(p(centre,s*(w-.312),0),p(centre,s*(w-.312),1.07),.044,.044,rim);
      if(!low){
        const [x,z,h]=p(centre,v,.088);
        post(x,h,z,.156,.192,dark);
        for(const y of [.235,.797])band(p,i*run,(i+1)*run,s*(w-.312),y,.014,.021,edge);
      }
    }
  }
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=72;
    const ctx=canvas.getContext('2d');ctx.font='900 54px Arial';ctx.textAlign='center';
    ctx.fillStyle='#172b4a';ctx.fillText('WEST VIRGINIA UNIVERSITY',512,56,1014);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    const mat=new T.MeshBasicMaterial({map,alphaTest:.27});
    const letters=new T.PlaneGeometry(9.48,.62);
    for(const s of [-1,1]){
      const [x,z,y]=p(L*.48,s*(w+.064),-.168);
      const mesh=new T.Mesh(letters,mat);mesh.position.set(x,y,z);
      mesh.rotation.order='YXZ';mesh.rotation.y=-Math.atan2(bridge.s,bridge.c)+(s<0?Math.PI:0);
      mesh.rotation.z=s*Math.atan2(P.junction[2]-P.west[2],L);mesh.name='Beechurst footbridge / lettering';
      scene.add(mesh);
    }
  }
  // Glazed west landing. At the far end the building collision is retained.
  for(const s of [-1,1]){
    band(p,.17,.52,s*.815,1.245,2.49,1.563,0x364752);
    for(const v of [.132,1.566])band(p,.38,.60,s*v,1.24,2.48,.067,iron);
    band(p,.56,.69,s*.245,1.07,.789,.036,edge);
  }
  band(p,.11,1.17,0,2.603,.18,3.96,metal);
  // Walk beside the station. The northern turn follows the descending
  // slope beneath the guideway and turns east toward the Brooks stairs.
  for(const [i,{at:f,w:r,length:d}] of paths.entries()){
    const a=i===0?-1.81:i===1?-1.64:0,b=i===0?d+1.68:d;
    band(f,a,b,0,-.172,.342,2*r,0xb9b2a5);
    for(const s of [-1,1]){
      const start=i===0?w+.03:i===1?(s>0?r:-r):i===3?(s<0?1.87:0):a;
      const end=i===0?d+(s<0?r:-r):i===3?d-.86:b;
      if(end<=start)continue;
      for(const h of [.46,.989])band(f,start,end,s*(r-.084),h,.045,.048,iron);
      band(f,start,end,s*(r-.094),.058,.125,.183,rim);
      const n=Math.ceil((end-start)/1.82);
      for(let t=0;t<=n;t++){
        const [x,z,y]=f(start+(end-start)*t/n,s*(r-.084));
        post(x,y+.505,z,.032,1.025,iron);
      }
    }
    if(i===0)for(const u of [6.31,15.72,24.77,33.22])foot(f(u,0,-.24),.314,0x958e85);
    if(!low)for(let j=1.73;j<d;j+=1.73)line(f(j,-r),f(j,r),.009,.022,0x7e7874);
  }
  // The outer stopping track is independent of the centreline used by
  // ride mode. A separate beam leaves an open slot above the short bridge.
  for(let i=1;i<P.guide.length;i++){
    const a=P.guide[i-1],b=P.guide[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const f=(u,v,h)=>[a[0]+((b[0]-a[0])*u-(b[1]-a[1])*v)/l,
      a[1]+((b[1]-a[1])*u+(b[0]-a[0])*v)/l,a[2]+h+(b[2]-a[2])*u/l];
    band(f,-.09,l+.09,0,-.174,.369,3.56,0x655c51);
    for(const s of [-1,1]){
      band(f,0,l,s*.98,-.526,.469,.198,0x423734);
      band(f,0,l,s*.98,-.78,.072,.421,0x4b3d39);
      band(f,0,l,s*.765,.017,.066,.535,0x908475);
      band(f,0,l,s*1.715,.125,.364,.163,0x62574c);
      if(!low)band(f,0,l,s*1.519,-.408,.117,.134,dark);
      for(const h of [.46,.761])band(f,0,l,s*1.72,h,.055,.052,iron);
      const count=Math.ceil(l/2.24);
      for(let j=0;j<count;j++){
        const [x,z,y]=f(j*l/count,1.72*s,0);
        post(x,y+.418,z,.037,.713,iron);
      }
    }
    if(i===6||i===7||i===8){
      band(f,0,l,-3.59,-.29,.397,3.71,0x534d47);
      for(let j=1;j<l;j+=3.46)band(f,j,j+.53,-3.44,-.507,.06,.413,0xfff1ce);
    }
  }
  for(const [x,z] of P.columns)pier((u,v,h)=>[x+v,z-.11*v,270.39+h],0,-.906,1.94);
}
