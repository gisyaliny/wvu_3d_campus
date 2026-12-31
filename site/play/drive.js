// Drivable cars and ambient road traffic on the surveyed street network.
// Cars are game props: volumes, colours and routes are not observed traffic.
import * as T from './vendor/three.module.min.js';
import {aspect,laneLayout} from './params/streets.js';
import {cars48} from './params/lots48.js';

const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
const wheelbase=2.7,half=[.92,2.25],CELL=96;
// Cruising speed in m/s and how strongly through traffic prefers each class.
const kinds={motorway_link:[13,2],trunk:[15,6],trunk_link:[11,2],primary:[13,6],primary_link:[10,2],
  secondary:[13,5],secondary_link:[10,2],tertiary:[11,4],tertiary_link:[9,2],unclassified:[10,1.5],residential:[8.5,1]};
const paints=['#e9ebea','#22262b','#8d959b','#b8bfc4','#14365f','#7c1f22','#d9a62c','#3d5a4a','#5d6670'];

// Every shared OSM vertex is a junction. Each direction of travel is a lane.
export function streetGraph(roads){
  const nodes=new Map(),lanes=[],cells=new Map();
  const node=([x,z])=>{
    const key=x.toFixed(1)+','+z.toFixed(1);
    if(!nodes.has(key))nodes.set(key,{x,z,out:[]});
    return nodes.get(key);
  };
  function lane(a,b,road,offset,spec){
    const length=Math.hypot(b.x-a.x,b.z-a.z),dx=(b.x-a.x)/length,dz=(b.z-a.z)/length;
    const l={a,b,dx,dz,length,offset,speed:spec[0],weight:spec[1],yaw:Math.atan2(dx,-dz),reverse:null};
    a.out.push(l);lanes.push(l);
    for(let s=Math.min(6,length/2);s<length;s+=24){
      const key=Math.floor((a.x+dx*s)/CELL)+','+Math.floor((a.z+dz*s)/CELL);
      if(!cells.has(key))cells.set(key,[]);
      cells.get(key).push({l,s});
    }
    return l;
  }
  for(const road of roads){
    const spec=kinds[road.kind];
    if(!spec||road.width<4)continue;
    const flow=Math.sign(road.oneway||0);
    const {pitch,count}=laneLayout(road)??{pitch:road.width/2,count:2};
    // Kerb lane on the right. One-way streets hold the middle of a lane too.
    const offset=flow?(count>1?pitch*(count/2-.5):0):Math.max(1.5,Math.min(road.width/2-1.5,pitch*(count/2-.5)));
    for(let i=1;i<road.points.length;i++){
      const a=node(road.points[i-1]),b=node(road.points[i]);
      if(a===b)continue;
      const f=flow>=0?lane(a,b,road,offset,spec):null,r=flow<=0?lane(b,a,road,offset,spec):null;
      if(f&&r){f.reverse=r;r.reverse=f;}
    }
  }
  return {nodes,lanes,cells};
}
const point=(l,s)=>({x:l.a.x+l.dx*s-l.dz*l.offset,z:l.a.z+l.dz*s+l.dx*l.offset});

function nextLane(l,random){
  let total=0;
  const ways=l.b.out.filter(o=>o!==l.reverse&&l.dx*o.dx+l.dz*o.dz>-.8)
    .map(o=>[o,total+=o.weight*(.15+Math.max(0,l.dx*o.dx+l.dz*o.dz)**2)]);
  const pick=random()*total;
  return ways.find(([,w])=>pick<=w)?.[0]??l.reverse;
}

function geometry(){
  const parts=[];
  const add=(geo,tint)=>{
    const g=geo.index?geo.toNonIndexed():geo,c=new T.Color(tint),n=g.attributes.position.count;
    const colour=new Float32Array(n*3);
    for(let i=0;i<n;i++)c.toArray(colour,i*3);
    g.setAttribute('color',new T.BufferAttribute(colour,3));
    parts.push(g);
  };
  const box=(tint,w,h,d,x,y,z)=>add(new T.BoxGeometry(w,h,d).translate(x,y,z),tint);
  // Side profiles run nose (-z) to tail. Extrusion is across the car.
  const side=(points,width,tint)=>{
    const g=new T.ExtrudeGeometry(new T.Shape(points.map(([z,y])=>new T.Vector2(-z,y))),
      {depth:width-.12,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:2});
    add(g.translate(0,0,-(width-.12)/2).rotateY(Math.PI/2),tint);
  };
  const merge=()=>{
    const out=new T.BufferGeometry();
    for(const [name,size] of [['position',3],['normal',3],['color',3]]){
      const all=new Float32Array(parts.reduce((n,g)=>n+g.attributes.position.count*size,0));
      let at=0;
      for(const g of parts){all.set(g.attributes[name].array,at);at+=g.attributes[name].array.length;}
      out.setAttribute(name,new T.BufferAttribute(all,size));
    }
    parts.length=0;
    return out;
  };
  side([[-2.2,.38],[-2.22,.72],[-1.95,.86],[-.95,.98],[1.6,1.02],[2.15,.98],[2.22,.6],[2.15,.38]],1.8,'white');
  side([[-.42,1.36],[-.25,1.45],[.95,1.45],[1.2,1.37]],1.38,'white');
  const paint=merge();
  side([[-1.05,.95],[-.38,1.39],[1.12,1.39],[1.8,.97]],1.46,'#17222b');
  box('#1b1d20',1.74,.2,4.3,0,.36,0);
  for(const x of [-.8,.8])for(const z of [-1.38,1.32]){
    add(new T.CylinderGeometry(.335,.335,.23,16).rotateZ(Math.PI/2).translate(x,.335,z),'#141518');
    add(new T.CylinderGeometry(.2,.2,.25,10).rotateZ(Math.PI/2).translate(x,.335,z),'#a9afb3');
  }
  for(const x of [-.62,.62]){
    box('#f6f2dd',.4,.13,.08,x,.69,-2.27);
    box('#a51d1c',.42,.14,.08,x,.77,2.26);
  }
  box('#e8e6da',.32,.15,.05,0,.56,2.28);
  return [paint,merge()];
}

// Cars standing in marked bays. They share the traffic model and never move.
function standCars(scene,shapes,material,world,low){
  const pose=new T.Object3D();pose.rotation.order='YXZ';
  for(const [k,geo] of shapes.entries()){
    const mesh=new T.InstancedMesh(geo,material,cars48.length);
    mesh.name='Parked cars';mesh.castShadow=!low;mesh.receiveShadow=true;
    cars48.forEach(([x,z,yaw],i)=>{
      const s=Math.sin(yaw)*1.35,c=Math.cos(yaw)*1.35,a=world.groundAt(x+s,z-c),b=world.groundAt(x-s,z+c);
      pose.position.set(x,(a+b)/2+.02,z);pose.rotation.set(Math.atan2(a-b,2.7),-yaw,0);
      pose.scale.set(1,1+(i*5%4)*.055,1);pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);
      if(!k)mesh.setColorAt(i,new T.Color(paints[[0,2,1,3,8,0,5,1,3,4,2,0,1][(i*5+(i>>3))%13]]));
    });
    scene.add(mesh);
  }
}

export function createDrive(scene,data,world,low=false,{seed=41}={}){
  const random=()=>(seed=seed*16807%2147483647)/2147483647;
  const graph=streetGraph(data.roads),signals=data.streets?.signals??[];
  const count=low?10:30,far=low?170:250;
  const material=()=>new T.MeshStandardMaterial({vertexColors:true,roughness:.38,metalness:.15});
  const shapes=geometry();
  if(data.region?.inset)standCars(scene,shapes,material(),world,low);
  const meshes=shapes.map(geo=>{
    const mesh=new T.InstancedMesh(geo,material(),count);
    mesh.frustumCulled=false; // instances surround the player
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage); // rewritten every frame
    mesh.castShadow=!low;mesh.receiveShadow=true;
    scene.add(mesh);
    return mesh;
  });
  const cars=Array.from({length:count},(_,i)=>{
    meshes[0].setColorAt(i,new T.Color(paints[Math.floor(random()*paints.length)]));
    return {i,mode:'off',x:0,y:0,z:0,yaw:0,speed:0,steer:0,stuck:0,ghost:0};
  });
  let own=null,clock=0;
  const pose=new T.Object3D();pose.rotation.order='YXZ';

  function spawn(car,eye,inner){
    const cx=Math.floor(eye.x/CELL),cz=Math.floor(eye.z/CELL),r=Math.ceil(far/CELL);
    for(let tries=0;tries<12;tries++){
      const cell=graph.cells.get((cx+Math.floor(random()*(2*r+1))-r)+','+(cz+Math.floor(random()*(2*r+1))-r));
      if(!cell)continue;
      const {l,s}=cell[Math.floor(random()*cell.length)];
      if(random()*4>l.weight+1)continue;
      const p=point(l,s),d=Math.hypot(p.x-eye.x,p.z-eye.z);
      if(d<inner||d>far-20||!world.canStand(p.x,p.z)||cars.some(o=>o.mode!=='off'&&Math.hypot(o.x-p.x,o.z-p.z)<14))continue;
      Object.assign(car,p,{mode:'traffic',y:world.heightAt(p.x,p.z),yaw:l.yaw,l,s,speed:l.speed*.6,stuck:0,ghost:0,steer:0});
      return;
    }
  }
  // Leave one car at the kerb by the starting point.
  function park(car,at){
    const spots=[];
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
      spots.push(...graph.cells.get((Math.floor(at.x/CELL)+i)+','+(Math.floor(at.z/CELL)+j))??[]);
    const options=spots.map(({l,s})=>{
      const p=point({...l,offset:l.offset+2.6},s),y=world.heightAt(p.x,p.z);
      return {...p,y,yaw:l.yaw,d:Math.hypot(p.x-at.x,p.z-at.z)};
    }).filter(p=>!blocked(p)&&Math.abs(world.heightAt(p.x+Math.sin(p.yaw)*2,p.z-Math.cos(p.yaw)*2,p.y)-p.y)<.4)
      .sort((a,b)=>a.d-b.d);
    if(options[0])Object.assign(car,options[0],{mode:'parked',speed:0});
  }
  function blocked({x,y,z,yaw},all=false){
    const s=Math.sin(yaw),c=Math.cos(yaw);
    let hits=0;
    for(const f of [-half[1],0,half[1]])for(const r of [-half[0],half[0]])
      if(!world.canStand(x+s*f+c*r,z-c*f+s*r,y)&&(++hits,!all))return 1;
    return hits;
  }

  function limitFor(car,obstacles){
    const s=Math.sin(car.yaw),c=Math.cos(car.yaw);
    let limit=car.l.speed,blocker=false;
    // Ease off for the bend at the steering target.
    limit*=1-.62*Math.min(1,Math.abs(turn(Math.atan2(car.tx-car.x,car.z-car.tz)-car.yaw))*1.4);
    if(car.ghost<=0)for(const o of obstacles){
      if(o===car)continue;
      const dx=o.x-car.x,dz=o.z-car.z,ahead=dx*s-dz*c,across=Math.abs(dx*c+dz*s);
      if(ahead<.5||ahead>34||across>(o.wide??1.7))continue;
      const gap=ahead-(o.long??4.6)-1.8;
      const v=gap<=0?0:Math.sqrt(7*gap);
      if(v<limit){limit=v;blocker=true;}
    }
    for(const j of signals){
      const dx=j.x-car.x,dz=j.z-car.z;
      if(dx*dx+dz*dz>1600)continue;
      const arm=j.arms.find(a=>a.dx*s-a.dz*c>.88&&Math.abs(-a.dz*dx+a.dx*dz)<a.width/2+3);
      if(!arm)continue;
      const gap=arm.dx*dx+arm.dz*dz-arm.stop-half[1]-.6;
      const light=aspect(data.streets.clock??clock,arm.axis,arm.phases??2);
      // Clear the box on amber when already too close to stop comfortably.
      if(gap>-1.5&&(light==='red'||light==='amber'&&gap>car.speed**2/8))
        {const v=gap<.4?0:Math.sqrt(6*gap);if(v<limit){limit=v;blocker=false;}}
    }
    return {limit,blocker};
  }
  // Pure pursuit: the car steers at a point that runs along the lane ahead of it.
  function traffic(car,dt,obstacles){
    const reach=3.6+car.speed*.42;
    for(let n=0;n<8;n++){
      const p=point(car.l,car.s);car.tx=p.x;car.tz=p.z;
      const gap=reach-Math.hypot(p.x-car.x,p.z-car.z);
      if(gap<=.02)break;
      if(car.s+gap>=car.l.length){
        const left=car.s+gap-car.l.length,next=nextLane(car.l,random);
        if(!next){car.mode='off';return;}
        car.l=next;car.s=Math.min(left,next.length);
      }else car.s+=gap;
    }
    const {limit,blocker}=limitFor(car,obstacles);
    car.speed+=clamp(limit-car.speed,-8*dt,2.8*dt);
    car.speed=Math.max(0,car.speed);
    car.ghost-=dt;
    // ponytail: gridlock is broken by driving through after 9 s; add junction priority if it shows.
    car.stuck=blocker&&car.speed<.3?car.stuck+dt:0;
    if(car.stuck>9){car.ghost=3;car.stuck=0;}
    const error=turn(Math.atan2(car.tx-car.x,car.z-car.tz)-car.yaw);
    car.yaw+=clamp(2*Math.sin(clamp(error,-1.57,1.57))/reach,-.24,.24)*car.speed*dt;
    car.x+=Math.sin(car.yaw)*car.speed*dt;
    car.z-=Math.cos(car.yaw)*car.speed*dt;
    car.y=world.heightAt(car.x,car.z,car.y);
  }

  // Arcade handling for the player's car.
  function handle(car,{forward=0,turn:wheel=0,sprint=false,brake=false},dt,obstacles){
    const ticks=Math.ceil(dt*60),h=dt/ticks;
    let bump=0;
    for(let i=0;i<ticks;i++){
      const v=car.speed,against=forward*v<0;
      const top=forward<0?7:sprint?36:22;
      if(brake)car.speed-=clamp(v,-13*h,13*h);
      else if(forward&&(against||Math.abs(v)<top))car.speed+=clamp(forward,-1,1)*(against?15:sprint?9.5:6.5)*h;
      else car.speed-=clamp(v,-3.2*h,3.2*h);
      car.steer+=clamp(clamp(wheel,-1,1)*.6/(1+Math.abs(v)*(brake?.05:.11))-car.steer,-3*h,3*h);
      if(car.speed===0)continue;
      const yaw=car.yaw+car.speed/wheelbase*Math.tan(car.steer)*h,d=car.speed*h;
      const x=car.x+Math.sin(yaw)*d,z=car.z-Math.cos(yaw)*d,y=world.heightAt(x,z,car.y);
      const next={x,y,z,yaw};
      const now=blocked(car,true);
      const wall=blocked(next,true)>now||Math.abs(y-car.y)>Math.abs(d)*.9+.03;
      const touch=obstacles.find(o=>{
        if(o===car)return false;
        const dx=o.x-x,dz=o.z-z,s=Math.sin(yaw),c=Math.cos(yaw);
        const [across,along]=o.hit??[1.85,4.4];
        return Math.abs(dx*c+dz*s)<across&&Math.abs(dx*s-dz*c)<along&&
          Math.hypot(dx,dz)<Math.hypot(o.x-car.x,o.z-car.z);
      });
      if(!wall&&!touch){Object.assign(car,next);continue;}
      bump=Math.max(bump,Math.abs(car.speed));
      // People stop the car outright. Walls and other cars bounce it back.
      car.speed=touch?.person?0:Math.abs(car.speed)<1?0:-car.speed*.22;
    }
    return bump;
  }

  function near(p){
    if(own)return null;
    let best=null,range=4.2;
    for(const car of cars){
      const d=Math.hypot(car.x-p.x,car.z-p.z);
      if(car.mode!=='off'&&car.speed<2&&d<range&&Math.abs(car.y-p.y)<2){best=car;range=d;}
    }
    return best;
  }
  function enter(p){
    const car=near(p);
    if(!car)return false;
    own=car;own.mode='own';own.speed=0;own.steer=0;
    Object.assign(p,{bike:false,speed:0,x:car.x,y:car.y,z:car.z,yaw:car.yaw});
    return true;
  }
  function exit(p){
    if(!own)return false;
    const s=Math.sin(own.yaw),c=Math.cos(own.yaw);
    // Driver's door first, then the passenger side, then around the bumpers.
    for(const [r,f] of [[-1.8,.2],[1.8,.2],[0,3.2],[0,-3.2]]){
      const x=own.x+c*r+s*f,z=own.z+s*r-c*f;
      if(world.canStand(x,z,own.y)&&Math.abs(world.heightAt(x,z,own.y)-own.y)<1.2){
        p.x=x;p.z=z;p.y=world.heightAt(x,z,own.y);break;
      }
    }
    own.mode='parked';own.speed=0;p.speed=0;own=null;
    return true;
  }

  function update(p,dt,input,{eye=p,people=[],buses=[],paused=false,hide=false}={}){
    let bump=0;
    if(!paused&&dt>0){
      clock+=dt;
      const obstacles=cars.filter(c=>c.mode!=='off');
      for(const b of buses)obstacles.push({x:b.x,z:b.z,long:8,wide:2.2,hit:[2.2,7.5]});
      const close=people.filter(a=>Math.hypot(a.x-eye.x,a.z-eye.z)<far)
        .map(a=>({x:a.x,z:a.z,long:2.6,wide:1.3,hit:[1.25,2.7],person:true}));
      obstacles.push(...close);
      if(own){
        bump=handle(own,input,dt,obstacles);
        Object.assign(p,{x:own.x,y:own.y,z:own.z,yaw:own.yaw,speed:own.speed});
      }else obstacles.push({x:p.x,z:p.z,long:2.8,wide:1.4});
      for(const car of cars){
        if(car===own)continue;
        if(car.mode!=='off'&&Math.hypot(car.x-eye.x,car.z-eye.z)>far+30)car.mode='off';
        if(car.mode==='off')spawn(car,eye,70);
        else if(car.mode==='traffic')traffic(car,Math.min(dt,.1),obstacles);
      }
    }
    for(const car of cars){
      const s=Math.sin(car.yaw)*1.35,c=Math.cos(car.yaw)*1.35;
      const off=car.mode==='off'||car===own&&hide;
      const front=off?0:world.heightAt(car.x+s,car.z-c,car.y),rear=off?0:world.heightAt(car.x-s,car.z+c,car.y);
      pose.position.set(car.x,off?-900:(front+rear)/2+.02,car.z);
      pose.rotation.set(Math.atan2(front-rear,2.7),-car.yaw,0);
      pose.scale.setScalar(off?0:1);
      pose.updateMatrix();
      for(const mesh of meshes)mesh.setMatrixAt(car.i,pose.matrix);
    }
    for(const mesh of meshes)mesh.instanceMatrix.needsUpdate=true;
    return bump;
  }
  park(cars[0],world.spawn);
  for(const car of cars)if(car.mode==='off')spawn(car,world.spawn,25);
  return {update,near,enter,exit,cars,graph,meshes,get on(){return !!own;},get car(){return own;}};
}
