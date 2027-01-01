// Engineering PRT station: raised single tracks, two island platforms across the
// through line, and the workshop loop below. Levels and plans: 2018 laser survey and
// aerial photograph. Girders and piers: street photographs. Platform fittings are estimates.
import * as T from './vendor/three.module.min.js';
import {standing} from './beechurst-station.js';
import {workshop,stands,overbridge,onDeck,lateral} from './engineering-route.js';
import {stationPoint} from './params/prt-stations.js';
import {tracks63} from './params/engineering63.js';

const both=[-1,1];
const concrete=0xaaa498,shade=0x8b867b,rust=0x5f3c2c,dark=0x44291f,white=0xe4e6e5,steel=0xa6afae,yellow=0xe2b52f;
const deck=.635;                       // platform above the running surface of the upper tracks
export const upper=335.04;

/** Raised and ground-level side tracks, one group per mapped way. */
export function buildEngineeringTracks({route,world,low,add,geometry,mats}){
  const {yard}=route.engineering,lanes=[...yard];
  for(const s of both)lanes.push(route.line.filter(p=>Math.abs(p.d-route.stations[2].d)<175)
    .map(p=>({x:p.x+s*1.65*Math.cos(p.yaw),z:p.z+s*1.65*Math.sin(p.yaw),y:p.y})));
  // A wall is left out wherever another track crosses or joins at the same level.
  const crossed=(x,y,z,own)=>lanes.some(l=>l!==own&&l.some(q=>Math.abs(q.y-y)<1.2&&(q.x-x)**2+(q.z-z)**2<1.55**2));
  const channel=new Set([106922862,106922839,106922904,106922901]);
  const ground=(q,u=0)=>world.groundAt(q.x+Math.cos(q.yaw)*u,q.z+Math.sin(q.yaw)*u);
  yard.forEach((line,k)=>{
    const mid=line[line.length>>1],group=add('PRT side track '+line.id,mid,(low?310:530)+line.length/2);
    const {quad,box,finish}=geometry(group,mats,'PRT guideway');
    const section=p=>(u,v)=>[p.x+Math.cos(p.yaw)*u,p.y+v,p.z+Math.sin(p.yaw)*u];
    const step=low?4:2,last=line.length-1,lift=.002*(k%7);
    for(let i=0;i<last;i+=step){
      const a=line[i],b=line[Math.min(last,i+step)],m=line[Math.min(last,i+step/2)];
      const prev=section(a),now=section(b),strip=(u,y,v,h,c)=>quad(prev(u,y),now(u,y),now(v,h),prev(v,h),c);
      const ga=ground(a)-a.y,gb=ground(b)-b.y,raised=Math.min(-ga,-gb)>2.2;
      strip(-1.54,lift,1.54,lift,0x8f887d);
      for(const s of both)strip(s*.61,lift+.009,s*.95,lift+.009,0x6f6a62);
      if(raised){
        strip(-1.5,-.24,1.5,-.24,shade);
        for(const s of both)for(const t of both)strip(s*.95+t*.12,-.24,s*.95+t*.12,-.98,t*s>0?rust:dark);
        for(const s of both)strip(s*.95-.12,-.98,s*.95+.12,-.98,rust);
        quad(prev(-.95,-.35),prev(.95,-.35),prev(.95,-.8),prev(-.95,-.8),dark);
      }
      for(const s of both){
        const g=(q)=>ground(q,s*1.6)-q.y-.25;
        if(!raised)quad(prev(s*1.57,Math.min(-.3,g(a))),now(s*1.57,Math.min(-.3,g(b))),now(s*1.57,lift),prev(s*1.57,lift),0xb8b3a7);
        const [x,,z]=section(m)(s*1.46,0);
        if(crossed(x,m.y,z,line))continue;
        const wall=raised?rust:0xb8b3a7;
        strip(s*1.57,raised?-.42:0,s*1.57,.42,wall);
        strip(s*1.57,.42,s*1.4,.42,raised?0x6e4835:0xd3cfc1);
        strip(s*1.4,.42,s*1.4,.002,0x5a4a42);
        strip(s*1.35,.2,s*1.35,.29,steel);
        if(channel.has(line.id))continue;
        // White hand rail, and the heating pipe hung below it on raised spans.
        for(const h of [.75,1.1])strip(s*1.66,h,s*1.66,h+.05,white);
        if(!low)quad(prev(s*1.64,.3),prev(s*1.7,.3),prev(s*1.7,1.15),prev(s*1.64,1.15),white);
        const pipe=raised?[1.82,-.55]:[1.95,.12];
        for(let n=0;n<4;n++){
          const at=(q,j)=>q(s*(pipe[0]+.13*Math.cos(j*Math.PI/2)),pipe[1]+.13*Math.sin(j*Math.PI/2));
          quad(at(prev,n),at(now,n),at(now,n+1),at(prev,n+1),0xdfe2e2);
        }
      }
    }
    finish();
  });
  // Hooked piers: a shaft below the deck and an arm that clasps one girder.
  const list=route.engineering.piers(world.groundAt);
  const group=add('PRT side track piers',route.stations[2],low?360:600),kit=geometry(group,mats,'PRT guideway');
  for(const p of list){
    const at=(u,v,w)=>[p.x+Math.cos(p.yaw)*u-Math.sin(p.yaw)*w,p.y+v,p.z+Math.sin(p.yaw)*u+Math.cos(p.yaw)*w];
    const block=ring=>{                       // outline in the cross-section, .95 m thick
      ring.forEach(([u,v],i)=>{const [a,b]=ring[(i+1)%ring.length];kit.quad(at(u,v,-.48),at(a,b,-.48),at(a,b,.48),at(u,v,.48),i%2?0xb7b1a5:concrete);});
      for(const w of [-.48,.48])for(let i=1;i+1<ring.length;i+=2){const q=[ring[0],ring[i],ring[i+1],ring[Math.min(i+2,ring.length-1)]];kit.quad(...q.map(([u,v])=>at(u,v,w)),concrete);}
    };
    const s=p.side,foot=world.groundAt(p.x,p.z)-p.y-.5;
    block([[-.55,foot],[.55,foot],[.55,-1.6],[-.55,-1.6]]);
    block([[-1.35,-1],[1.35,-1],[.55,-1.9],[-.55,-1.9]]);
    block([[s*.45,-1.9],[s*2.2,-1.05],[s*2.2,-.1],[s*1.35,-1]]);
    block([[s*1.68,-1.1],[s*2.2,-1.05],[s*2.2,.35],[s*1.68,.5]]);
  }
  kit.finish();
  buildWorkshop({world,low,add,geometry,mats});
  buildOverbridge({route,world,add,geometry,mats});
}

// Low building beside Evansdale Crossing with the two workshop tracks inside.
/** Evansdale Drive over the through line: slab, parapets with fence and abutments.
 * Outline: aerial photograph and laser survey. Parapet and fence: street photographs. */
function buildOverbridge({route,world,add,geometry,mats}){
  const t=route.tunnels.find(t=>t.surveyed);
  const group=add('PRT bridge · '+t.name,route.sample((t.start+t.end)/2),640);
  const {quad,tube,finish}=geometry(group,mats,group.name),soffit=3.68;
  overbridge.forEach((edge,north)=>{
    const rows=edge.map(q=>{
      const at=(o,y)=>[q.x+q.nx*o,y,q.z+q.nz*o],{p,u}=lateral(route,q.x,q.z);
      const top=world.groundAt(q.x+q.nx*3.1,q.z+q.nz*3.1);
      const foot=world.groundAt(q.x-q.nx*1.2,q.z-q.nz*1.2);
      return {at,top,u,low:Math.abs(u)<3.38?p.y+soffit:Math.min(foot,top)-.5};
    });
    // One even kerb line.
    for(let k=0;k<12;k++)rows.map((r,i)=>((rows[i-1]??r).top+2*r.top+(rows[i+1]??r).top)/4).forEach((y,i)=>{rows[i].top=y;});
    for(let i=1;i<rows.length;i++){
      const a=rows[i-1],b=rows[i],over=Math.abs(a.u)<8;
      const band=(o,h,v,k,c)=>quad(a.at(o,a.top+h),b.at(o,b.top+h),b.at(v,b.top+k),a.at(v,a.top+k),c);
      quad(a.at(0,a.low),b.at(0,b.low),b.at(0,b.top+.78),a.at(0,a.top+.78),0xaba596);
      band(0,.78,.26,.78,0xbdb7a8);band(.26,.78,.34,.3,0xb3ad9e);band(.34,.3,.5,.05,0xb3ad9e);
      if(north){band(.5,.13,2.35,.13,0xb6b1a5);band(2.35,.13,2.5,.13,0xc9c4b6);band(2.5,.13,2.5,-.1,0xa8a295);}
      else{band(.5,.04,.95,.03,0xaaa598);band(.95,.03,2.2,.02,0x62656b);}
      const h=y=>[a.at(.13,a.top+y),b.at(.13,b.top+y)];
      for(const y of [.95,1.45,1.95,2.45])tube(...h(y),y>2?.03:.012,0x6b4a3a,4);
      if(i%5===0)tube(b.at(.13,b.top+.7),b.at(.13,b.top+2.5),.04,0x6b4a3a,5);
      if(over)quad(a.at(.15,a.top+.8),b.at(.15,b.top+.8),b.at(.15,b.top+1.6),a.at(.15,a.top+1.6),0x1d1f22);
    }
  });
  // Underside and side walls, in half-metre steps along the track.
  const s=route.stations[2].d,n=10;
  for(let d=t.start-2;d<t.end+2;d+=.5){
    const a=route.sample(d),b=route.sample(d+.5);
    const at=(p,u,h)=>[p.x+u*Math.cos(p.yaw),p.y+h,p.z+u*Math.sin(p.yaw)];
    const inside=u=>{const [x,,z]=at(a,u,0),[v,,w]=at(b,u,0);return onDeck((x+v)/2,(z+w)/2)>0;};
    for(let k=0;k<n;k++){
      const u=-3.45+6.9*k/n,v=u+6.9/n;
      if(inside((u+v)/2))quad(at(a,u,soffit),at(b,u,soffit),at(b,v,soffit),at(a,v,soffit),0x8d8a80);
    }
    for(const side of both)if(inside(side*3.4))
      quad(at(a,side*3.4,-.3),at(b,side*3.4,-.3),at(b,side*3.4,soffit),at(a,side*3.4,soffit),0x9c978a);
  }
  finish();
}
function buildWorkshop({world,low,add,geometry,mats}){
  const [cx,cz]=[-1555,-1357],group=add('PRT workshop',{x:cx,z:cz},low?330:560);
  const {quad,box,finish}=geometry(group,mats,group.name),floor=325.3,roof=330.35,cap=330.85;
  for(const tri of T.ShapeUtils.triangulateShape(workshop.map(p=>new T.Vector2(...p)),[])){
    const [a,b,c]=tri.map(i=>workshop[i]);quad([a[0],roof,a[1]],[b[0],roof,b[1]],[c[0],roof,c[1]],[c[0],roof,c[1]],0x2b2f35);
  }
  workshop.forEach(([x,z],i)=>{
    const [u,v]=workshop[(i+1)%workshop.length],l=Math.hypot(u-x,v-z),nx=(v-z)/l,nz=(x-u)/l;
    const low=Math.min(floor,world.groundAt(x,z),world.groundAt(u,v))-.5;
    // The outline runs clockwise from above, so the outside is on the left.
    const p=(t,y,o=0)=>[x+(u-x)*t-nx*o,y,z+(v-z)*t-nz*o];
    quad(p(0,low),p(1,low),p(1,cap),p(0,cap),0x8a5140);
    for(const o of [-.08,.3])quad(p(0,cap-.35,o),p(1,cap-.35,o),p(1,cap+.05,o),p(0,cap+.05,o),0xe9ebea);
    quad(p(0,cap+.05,-.08),p(1,cap+.05,-.08),p(1,cap+.05,.3),p(0,cap+.05,.3),0xe9ebea);
    // Vehicle doors where the tracks enter, roller doors elsewhere on the yard front.
    const door=(t,w,h,c)=>{for(const o of both)quad(p(t-w/2/l,floor,o*.06),p(t+w/2/l,floor,o*.06),p(t+w/2/l,floor+h,o*.06),p(t-w/2/l,floor+h,o*.06),c);};
    if(i===0||i===2)for(const t of [.3,.72])door(t,3.2,3.3,0x23282e);
    if(i===5)for(const t of [.2,.5,.8])door(t,3,3.2,0xb9bec0);
  });
  // Roof plant and the metal canopy over the parked vehicles.
  for(const [x,z,w,h,d,c] of [[-1549.8,-1354.6,10.5,2.6,3,0xdfe2e1],[-1556.8,-1359.2,4,2.4,3.2,0xd2d6d6],[-1566,-1362.6,8,1.1,1.3,0x7f8b96]])
    oriented(quad,x,z,roof,w,h,d,c);
  const canopy=[[-1568.7,-1350.7],[-1564.4,-1354.9],[-1558.2,-1350],[-1561.9,-1345.5]];
  quad(...canopy.map(([x,z])=>[x,329.6,z]),0xa9b1b6);quad(...canopy.map(([x,z])=>[x,329.42,z]),0x7e868b);
  canopy.forEach(([x,z],i)=>{const [u,v]=canopy[(i+1)%4];quad([x,329.4,z],[u,329.4,v],[u,329.65,v],[x,329.65,z],0x8d969b);box(x,(329.4+floor)/2,z,.2,329.4-floor,.2,0x8d969b);});
  finish();
}
// Box along the line of the workshop front.
function oriented(quad,x,z,y,w,h,d,c){
  const dx=.79,dz=.61,ring=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([a,b])=>[x+a*dx-b*dz,z+a*dz+b*dx]);
  ring.forEach(([a,b],i)=>{const [u,v]=ring[(i+1)%4];quad([a,y,b],[u,y,v],[u,y+h,v],[a,y+h,b],c);});
  quad(...ring.map(([a,b])=>[a,y+h,b]),c);
}

/** Across-track position of a channel, as a function of the distance along it. */
function lane(s,id){
  const c=Math.cos(s.yaw),n=Math.sin(s.yaw);
  const p=tracks63[id].map(([x,z])=>[c*(x-s.x)+n*(z-s.z),c*(z-s.z)-n*(x-s.x)]).sort((a,b)=>a[0]-b[0]);
  return u=>{
    const i=Math.min(p.length-1,Math.max(1,p.findIndex(q=>q[0]>=u))),[a,b]=[p[i-1],p[i]];
    return a[1]+(b[1]-a[1])*Math.max(0,Math.min(1,(u-a[0])/(b[0]-a[0])));
  };
}

/** Platforms in the station frame, y from the upper running surface. */
export function engineeringPlatforms({s,world,box,quad,tube,board,low}){
  const islands=[{a:lane(s,106922901),b:lane(s,106922904),u:[-16,16],hole:[-9.7,-7.2,-6.1,2.35],top:342.56-.6,stair:[7.36,0]},
    {a:lane(s,106922839),b:lane(s,106922862),u:[-13,13],top:339.2-.25,stair:[5.56,23.1]}];
  for(const {a,b,u:[from,to],hole,top,stair} of islands){
    const edge=1.24;
    for(let u=from;u<to;u++){
      const w=u+1,l=[a(u)+edge,a(w)+edge],r=[b(u)-edge,b(w)-edge];
      const strip=(p,q)=>{
        quad([u,deck,p[0]],[w,deck,p[1]],[w,deck,q[1]],[u,deck,q[0]],0xd0cbc0);
        quad([u,deck-.45,p[0]],[w,deck-.45,p[1]],[w,deck-.45,q[1]],[u,deck-.45,q[0]],shade);
      };
      // Open over the stair from the street gate.
      if(hole&&w>hole[0]&&u<hole[1]){strip(l,[hole[2],hole[2]]);strip([hole[3],hole[3]],r);}
      else strip(l,r);
      for(const [p,t] of [[l,1],[r,-1]]){
        quad([u,deck-.75,p[0]],[w,deck-.75,p[1]],[w,deck,p[1]],[u,deck,p[0]],shade);
        quad([u,deck+.008,p[0]+t*.05],[w,deck+.008,p[1]+t*.05],[w,deck+.008,p[1]+t*.3],[u,deck+.008,p[0]+t*.3],yellow);
        // Glass screen with gates at the berths.
        const gate=[-5.5,0,5.5].some(g=>Math.abs(g-u-.5)<.8),y0=p[0]+t*.42,y1=p[1]+t*.42;
        for(const h of gate?[2.55]:[.1,1.05,2.55])tube([u,deck+h,y0],[w,deck+h,y1],.045,steel,4);
        box(u,deck+1.28,y0,.09,2.56,.09,steel);
        if(!gate)quad([u,deck+.14,y0],[w,deck+.14,y1],[w,deck+2.5,y1],[u,deck+2.5,y0],0x9fc0cc,'pane');
      }
    }
    for(const u of [from,to]){
      const l=a(u)+edge,r=b(u)-edge;
      quad([u,deck-.75,l],[u,deck-.75,r],[u,deck,r],[u,deck,l],shade);
      quad([u,deck+.14,l+.42],[u,deck+.14,r-.42],[u,deck+2.5,r-.42],[u,deck+2.5,l+.42],0x9fc0cc,'pane');
      for(const h of [.1,1.05,2.55])box(u,deck+h,(l+r)/2,.09,.09,r-l-.84,steel);
    }
    if(hole)for(const [x,z,w,d] of [[(hole[0]+hole[1])/2,hole[3],hole[1]-hole[0],.1],[hole[0],(hole[2]+hole[3])/2,.1,hole[3]-hole[2]],[hole[1],(hole[2]+hole[3])/2,.1,hole[3]-hole[2]]])
      box(x,deck+.55,z,w,1.1,d,0x8f9698);
    // Columns from the platform to the roof, and the stair down from the concourse.
    for(const u of [-12.5,-5.2,5.2,12.5])for(const [f,t] of [[a,1],[b,-1]]){
      const z=f(u)+t*(edge+1.5);box(u,(deck+top-s.y)/2,z,.24,top-s.y-deck,.24,0xd4d7d5);
    }
    const [x0,z0]=stair,rise=339.48-s.y-deck,n=low?11:22,run=6.1;
    for(let i=0;i<n;i++)box(x0-run*(i+.5)/n,deck+rise*(1-(i+.5)/n)-.05,z0,run/n+.03,rise/n+.1,2.1,i%2?0xa19b90:concrete);
    for(const t of both){
      quad([x0,deck+rise-.35,z0+t*1.07],[x0-run,deck-.1,z0+t*1.07],[x0-run,deck+.2,z0+t*1.07],[x0,deck+rise+.05,z0+t*1.07],0x6a747a);
      for(const h of [.55,1])tube([x0,deck+rise+h,z0+t*1.07],[x0-run,deck+h,z0+t*1.07],.035,steel,5);
    }
    for(const u of [-4.2,3.2]){const z=(a(u)+b(u))/2+(low?0:2.3);board(1,u,deck+2.75,z,3.4,2,true);tube([u-.07,deck+2.95,z],[u-.07,top-s.y,z],.03,steel,4);}
  }
  // Flat roof of the lower platform beside the concourse.
  const l=27.05,r=u=>islands[1].b(u)-.35;
  for(let u=-12.5;u<12.5;u+=5){
    const w=u+5,y=339.2-s.y,ring=h=>[[u,h,l],[w,h,l],[w,h,r(w)],[u,h,r(u)]];
    quad(...ring(y),0x35393d);quad(...ring(y-.25),0xcfd2cf);
    quad([u,y-.28,r(u)],[w,y-.28,r(w)],[w,y+.06,r(w)],[u,y+.06,r(u)],0xe6e8e6);
  }
  for(const u of [-12.5,12.5])quad([u,338.92-s.y,l],[u,338.92-s.y,r(u)],[u,339.26-s.y,r(u)],[u,339.26-s.y,l],0xe6e8e6);
  for(const [u,v] of stands){
    const [x,z]=stationPoint(s,u,v),foot=world.groundAt(x,z)-s.y-.4;
    box(u,(foot+deck-.45)/2,v,.62,deck-.45-foot,.62,concrete);
  }
}

/** Vehicles at the berths and on the workshop loop. Places from the aerial photograph. */
export function engineeringVehicles({route,car,add,low}){
  const s=route.stations[2],pose=(id,m)=>{
    const p=route.engineering.yard.find(l=>l.id===id),i=Math.max(1,Math.min(p.length-2,Math.round((p.length-1)/2+m)));
    return {p:new T.Vector3(p[i].x,p[i].y,p[i].z),yaw:p[i].yaw};
  };
  const berths=[-7.5,-2.5,2.5,7.5].flatMap(m=>[pose(106922901,m),pose(106922862,m)]);
  standing(car,[-17,1,7,12,17].map(m=>pose(335699231,m)),add,s,'PRT / Engineering workshop vehicles',low);
  return standing(car,berths,add,s,'PRT / Engineering vehicles',low);
}
