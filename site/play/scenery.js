import {buildSite58} from './site58.js';
import {buildPlaza61} from './plaza61.js';
import {buildEvansdale62} from './evansdale62.js';
import {buildEvansdale64} from './evansdale64.js';
import {buildEvansdale65} from './evansdale65.js';
import {buildYards66} from './yards66.js';
import {buildCorner68} from './corner68.js';
import {buildNorth69} from './north69.js';
import {buildStatler69} from './statler69.js';
import {buildArts69} from './arts69.js';
import {buildBallpark69} from './ballpark69.js';
import {buildBallpark71,detailed71} from './ballpark71.js';
import {patches58} from './params/site58.js';
import * as T from './vendor/three.module.min.js';
import {paint, buildHalls} from './architecture.js';

import {canopy,landscape,leafAtlas,groundTexture} from './landscape.js';
import {grove} from './grove.js';
import {foliageLight} from './scenery-assets.js';
import {atmosphere} from './atmosphere.js';
import {campusExposure} from './light21.js';
import {lawnFlags} from './banner23.js';
import {bank23} from './params/bank23.js';
import {compass25} from './params/brooks-compass25.js';
import {courtReflection} from './skin21.js';
import {streetPlan,streetPlaces,creekPlaces} from './params/streets.js';
import {corridorPlaces} from './params/corridors.js';
import {buildStreets} from './streets.js';
import {buildBeamStreet} from './beam-street.js';
import {buildConcourse} from './reynolds-walk.js';
import {buildBrooksWalk} from './brooks-walk.js';
import {buildBrooksCourt} from './brooks-court.js';
import {parkingSurface} from './brooks-north22.js';
import {buildBrooksRamp} from './brooks-ramp22.js';
import {buildRoofPatches} from './roof-patches.js';
import {halls17} from './params/campus17.js';
import {envelope19} from './params/campus19.js';
import {health19Sites} from './params/health19.js';
import {buildEdges19} from './edges19.js';
import {buildEntryYard} from './entry-yard.js';
import {buildRecSite} from './rec-site54.js';
import {buildStreetObjects} from './street-objects.js';
import {cityPlaces} from './city-places.js';
import {lots48,bank48} from './params/lots48.js';
import {paintSurvey} from './ground-paint40.js';
import {vista} from './params/vistas.js';
import {districts} from './city.js';
import {createArenas} from './arenas.js';
import {buildCrossing} from './crossing.js';
import {buildTowersHalls} from './towers-halls.js';
import {buildDisplays} from './circle-displays.js';
import {buildMountainlair} from './mountainlair.js';
import {buildWiseLibrary} from './wise-library.js';
import {buildHealthSciences} from './health-sciences.js';
import {buildSkybridge} from './skybridge-model.js';
import {buildBridges} from './bridges.js';
import {crossingPlaces} from './creek-bridges.js';
import {buildEntrances} from './entrances.js';
import {entrancePlaces} from './params/entrances.js';
import {regionalPlaces} from './region.js';

const path = road => ['footway','cycleway','pedestrian','steps','path'].includes(road.kind);

function surface({width,depth,roads,buildings,trees},image,low) {
  const scale=low?2:4;
  const map=paint(width*scale,depth*scale,(c,w,h)=>{
    c.drawImage(image,0,0,w,h);
    c.scale(scale,scale); c.translate(width/2,depth/2);
    // Restore a continuous lawn where the aerial classification is noisy.
    c.fillStyle='#96b955';
    c.beginPath(); c.ellipse(9,-72,35,22,.36,0,Math.PI*2); c.fill();
    c.beginPath();
    for(const point of bank23.turf)c.lineTo(...point);
    c.closePath();c.fill();
    c.beginPath();
    for(const point of compass25.lawn)c.lineTo(...point);
    c.closePath();c.fill();
    c.beginPath();
    for(const point of bank48)c.lineTo(...point);
    c.closePath();c.fill();
    for(const [x,z,r] of bank23.mulch){
      const root=c.createRadialGradient(x,z,r*.48,x,z,r);
      root.addColorStop(0,'#634538');root.addColorStop(.78,'#745544');
      root.addColorStop(1,'#60473700');
      c.fillStyle=root;c.fillRect(x-r,z-r,r*2,r*2);
    }
    c.lineCap=c.lineJoin='round';
    function lines(filter,tint,extra,override) {
      c.strokeStyle=tint;
      for(const road of roads.filter(filter)){
        c.lineWidth=override || road.width+extra;
        c.beginPath();
        for (const point of road.points) c.lineTo(...point);
        c.stroke();
      }
    }
    lines(path,'#a19d94',.9); lines(path,'#c6c2b9',.32);
    lines(r=>!path(r),'#bdb9b0',.85); lines(r=>!path(r),'#74737b',0);
    c.setLineDash([2.7,3.8]);
    lines(r=>!path(r)&&r.width>=6,'#f5d281',0,.23);
    c.setLineDash([]);
    for(const {lines} of [...lots48,...patches58])paintSurvey(c,lines);
    for(const {ring} of buildings) {
      c.beginPath();
      for(const point of ring) c.lineTo(...point);
      c.closePath();
      for(const s of [6,3.2,1.2]) {
        c.strokeStyle='#21303f23'; c.lineWidth=s; c.stroke();
      }
    }
    for(const [x,z,,r] of trees) {
      c.fillStyle='#31352a22'; c.beginPath(); c.arc(x,z,r*.84,0,7); c.fill();
    }
  });
  map.anisotropy=8;
  return map;
}

export function forest(scene,data,world,library) {
  let seed=73;
  let parcel=null;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const batches=new Map(), temp=new T.Object3D();
  // Static geometry is instanced by shape. Only the avatar needs independent joints.
  function instance(geo) {
    const group=[];
    batches.set(geo,group);
    return (x,y,z,w,h,d,color,yaw=0,tilt=0)=>{
      temp.position.set(x,y,z);
      temp.scale.set(w,h,d);
      temp.rotation.set(0,yaw,tilt,'YXZ');
      temp.updateMatrix();
      const item=[temp.matrix.clone(),new T.Color(color)];
      if(parcel){
        item.push(parcel);(group.dynamic??=[]).push(item);parcel=null;
      }else group.push(item);
    };
  }
  const box=instance(new T.BoxGeometry());
  const column=instance(new T.CylinderGeometry(.8,1,1,7));
  const post=(x,y,z,r,h,color)=>column(x,y,z,r,h,r,color);
  const shrub=new T.MeshLambertMaterial({map:library?library.texture('leaf-sprays.png',true):leafAtlas(),side:T.DoubleSide,alphaTest:.34});
  if(library){
    shrub.color.setRGB(2.9,2.05,3.2);
    foliageLight(shrub);
  }
  const sprays=Array.from({length:library?4:1},(_,tile)=>{
    const geo=new T.PlaneGeometry(1,1,library?2:1,1);
    geo.name='Foliage';
    if(library){
      const {position,normal,uv}=geo.attributes;
      for(let i=0;i<uv.count;i++){
        const u=uv.getX(i),v=uv.getY(i);
        uv.setXY(i,.5*((tile%2)+u),.5*((tile>>1)+1-v));
        position.setZ(i,.12-.48*(u-.5)**2);
        normal.setXYZ(i,(u-.5)*.55,.91,.36);
      }
    }
    return instance(geo);
  });
  let spray=0;
  const leaf=(...args)=>sprays[spray++%sprays.length](...args);
  const litter=new T.PlaneGeometry(1,1);
  batches.set(litter,[]);
  const blade=paint(128,128,c=>{
    c.translate(64,63);
    c.fillStyle='#ffedd6';
    c.beginPath();
    for(let j=0;j<18;j++){
      const angle=j*Math.PI/9,r=j%2===0?56:26;
      c.lineTo(Math.cos(angle)*r,Math.sin(angle)*r);
    }
    c.fill();c.strokeStyle='#863d1a8d';c.lineWidth=2;
    for(let j=-3;j<=3;j++){
      c.beginPath();c.moveTo(0,18);
      c.lineTo(46*Math.sin(j*.698),-46*Math.cos(j*.698));c.stroke();
    }
  });
  const litterMat=new T.MeshLambertMaterial({map:blade,side:T.DoubleSide,alphaTest:.5});
  const iron='#223348';
  for(const [x,z,h,tint] of world.garden) {
    for(let j=0;j<405;j++) {
      const angle=rand()*6.28, r=rand()*14;
      const u=x+Math.cos(angle)*r, v=z+Math.sin(angle)*r;
      temp.position.set(u,world.heightAt(u,v)+.024+rand()*.026,v);
      temp.scale.set(.052+rand()*.106,.078+rand()*.09,1);
      temp.rotation.set(-Math.PI/2+rand()*.22,angle,0,'YXZ');
      temp.updateMatrix();
      batches.get(litter).push([temp.matrix.clone(),new T.Color(rand()>.52?tint:'#f6c566')]);
    }
  }
  for(const b of data.buildings.filter(b=>world.stops.some(p=>p.id===b.id))){
    b.ring.forEach(([x,z],i)=>{
      const [bx,bz]=b.ring[(i+1)%b.ring.length];
      const len=Math.hypot(bx-x,bz-z);
      for(let j=.6; j<len-.3; j+=1.25){
        const u=x+((bx-x)*j+(bz-z)*.62)/len, v=z+((bz-z)*j-(bx-x)*.62)/len;
        if(i===(b.id==='way_154524440'?7:0)&&Math.abs(j-len/2)<3.35 || !world.canStand(u,v))continue;
        const y=world.heightAt(u,v), h=.68+rand()*.38;
        for(let l=0;l<17;l++){
          const a=l*2.4, r=rand()*.66;
          leaf(u+Math.cos(a)*r,y+.22+h*(.54-r*.59)*rand(),v+Math.sin(a)*r,1.05,.92,1,
            rand()>.5?'#5e8d32':'#7b9a3c',a,rand()*1.8-.9);
        }
      }
    });
  }
  // Decorative lighting on the perimeter of the lawn.
  for(const [x,z] of world.poles){
    const y=world.heightAt(x,z);
    post(x,y+2.44,z,.071,5.2,iron);
    post(x,y+.46,z,.16,1.03,iron);
    post(x,y+4.88,z,.29,.15,iron);
    // Frosted lantern with separate cage, stepped cap and base casting.
    post(x,y+5.24,z,.249,.61,'#e5e0cc');
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      box(x+.226*Math.cos(a),y+5.24,z+.226*Math.sin(a),.026,.63,.026,iron,a);
    }
    for(const [h,r,d] of [[.08,.235,.21],[.2,.195,.054],[1,.165,.066],[1.07,.125,.09],
      [4.78,.17,.13],[4.96,.26,.028],[5.48,.272,.04],[5.69,.246,.08],[5.74,.17,.05]]){
      post(x,y+h,z,r,d,iron);
    }
    post(x,y+5.61,z,.33,.15,iron);
    post(x,y+5.77,z,.09,.26,iron);
    const side = z < -72 ? -1 : 1;
    box(x,y+4.54,z+side*.5,.09,.065,1.13,iron);
    box(x,y+2.72,z+side*.5,.04,.04,1.09,iron);
    for(const h of [2.72,4.54])post(x,y+h,z,.102,.09,iron);
  }
  lawnFlags(scene,world);
  let leaves;
  return {box,post,leaf,trackInstance(tag){parcel=tag},season(value,snow){
    leaves.visible=value===2 && !snow;
  },finish(){
    const mat=new T.MeshLambertMaterial();
    for(const [geometry,group] of batches) {
      const dynamic=group.dynamic;
      const mesh=new T.InstancedMesh(geometry,geometry.name==='Foliage'?shrub:geometry===litter?litterMat:mat,group.length+(dynamic?.length??0));
      if(geometry===litter)leaves=mesh;
      group.forEach(([transform,tint],i)=>{
        mesh.setMatrixAt(i,transform); mesh.setColorAt(i,tint);
      });
      if(dynamic?.length)dynamic[0][2].attachInstances(mesh,group.length,dynamic);
      mesh.castShadow=true; mesh.receiveShadow=true; scene.add(mesh);
    }
  }};
}


export async function createScene(renderer,data,world,image,low,textures,step=()=>{}) {
  const scene=new T.Scene();
  scene.userData.rainFilm={value:0};
  scene.fog=new T.FogExp2('#e3ebdc',.0053);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  const lighting=atmosphere(scene,world,low);
  const present=campusExposure(renderer,low);
  const core=data.central;
  data.streets=streetPlan(data,world);
  const streets=buildStreets(scene,data,world);
  const meadow=landscape(scene,data,world,surface(core,image,low),textures,low);
  const library=textures.library;
  const trees=library?grove(scene,data,world,low,library):canopy(scene,core,world,low);
  await step(.3);
  const arenas=createArenas(scene,data.region,world);
  const places=regionalPlaces(data,world);
  const detailed=new Set(places.map(b=>b.id));
  if(data.region.inset)for(const id of ['way_275276049','way_396804814','way_278023382'])detailed.add(id);
  if(data.region.inset)for(const id of Object.keys(halls17))detailed.add(id);
  if(data.region.inset)for(const id of Object.keys(envelope19))detailed.add(id);
  for(const s of health19Sites)detailed.add(s.id);
  if(data.region.inset)for(const id of detailed71)detailed.add(id);
  const landmarks=[buildTowersHalls,buildMountainlair,buildWiseLibrary,buildHealthSciences]
    .map(build=>build(scene,data,world));
  // A custom footprint replaces both the regional low-detail mesh and the
  // Downtown procedural facade. Keep its original survey collision polygon.
  const custom=new Set(landmarks.flatMap(model=>[...model.skip]));
  custom.add('way_468562625');
  const cvs=data.region.inset&&data.outside.find(b=>b.id==='way_106856486');
  if(cvs)custom.add(cvs.id);
  const city=districts(scene,data,world,new Set([...arenas.skip,...custom,...detailed]),low,!library,library);
  await step(.5);
  const updateDisplays=buildDisplays(scene,world);
  const shapes=forest(scene,core,world,library);
  if(data.region.inset)buildEdges19(data,world,shapes,low);
  if(data.region.inset)buildBeamStreet(scene,world,shapes,low,textures);
  if(data.concourse)buildConcourse(scene,world,shapes,low);
  if(data.brooksWalk)buildBrooksWalk(scene,data,world);
  const brooks=core.buildings.find(b=>b.id==='way_117906318');
  if(data.region.inset&&brooks){
    buildBrooksCourt(scene,brooks,world,shapes,low,groundTexture(textures.ground_bank||textures.ground_green));
    parkingSurface(scene,brooks,world,shapes,groundTexture(textures.ground_roadway));
    buildBrooksRamp(scene,world,shapes);
  }
  const entryYard=data.region.inset?buildEntryYard(scene,world,shapes,low,library):null;
  if(data.region.inset){buildRecSite(scene,world,shapes,low,library);buildSite58(world,shapes,low);buildPlaza61(scene,world,shapes,low,library);buildEvansdale62(scene,world,shapes,low);buildEvansdale64(scene,world,shapes,low);buildEvansdale65(scene,world,shapes,low);buildYards66(world,shapes,low);buildCorner68(scene,world,shapes,low);buildNorth69(scene,world,shapes,low);buildStatler69(scene,world,shapes,low);buildArts69(scene,world,shapes,low);buildBallpark69(scene,world,shapes,low);buildBallpark71(scene,world,shapes,low);}
  const fixtures=data.region.inset?buildStreetObjects(scene,world,shapes,low):null;
  const crossing=data.outside.find(b=>b.id==='way_468562625');
  detailed.delete(crossing.id);
  const lightCrossing=buildCrossing(scene,crossing,world,library);
  const skybridge=buildSkybridge(scene);
  const bridges=buildBridges(scene,data,world);
  const entries=data.region.inset?buildEntrances(scene,data,world,low):null;
  const access=places.find(p=>p.id==='way_468562625');
  const urban=[...bridges.places,...creekPlaces(data),...streetPlaces(data.streets),...cityPlaces(data,world)];
  if(access)urban.push({...vista(access,3),id:'crossing-access',footprintId:undefined,
    name:'Crossing elevator & stairs',zh:'跨线中心电梯与楼梯',alias:'lift vertical access 垂直交通',
    description:'From these doors, ride the elevator or climb to Floor 5. The skybridge leads to Engineering PRT.',
    descriptionZh:'在正门选择乘电梯或步行上五楼，再沿天桥前往工程学院 PRT 站。'});
  if(entries)urban.push(...entrancePlaces(data,world),...crossingPlaces(data,world),...corridorPlaces(data.streets,world));
  const cities=urban.map(p=>({...p,city:true,kind:'outdoor'}));
  await step(.7);
  const buildings=[...core.buildings,...data.outside.filter(b=>detailed.has(b.id))]
    .filter(b=>!custom.has(b.id));
  const windows=buildHalls(scene,{buildings,cvs,low},world,shapes,textures);
  const reflect=courtReflection(scene,renderer,low);
  if(data.region.inset)buildRoofPatches(data,shapes,low,new Set([...Object.keys(halls17),...Object.keys(envelope19),
    'way_154927002','way_277481567','way_586724413','way_278023377']));
  shapes.finish();
  scene.userData.still=new Set(scene.children);
  const start={hour:9.75,season:2,weather:1,quality:'auto'};
  return {scene,present,places:places.concat(arenas.places,cities), light(camera,p,dt=0,setting=start) {
    const night=lighting(camera,dt,setting);
    if(library)trees(camera.position,setting.season,setting.quality);
    else trees(setting.season);
    updateDisplays(camera.position);
    city(camera.position,setting.season,night);
    arenas.update(camera.position,night);
    for(const model of landmarks)model.update(camera.position,night);
    lightCrossing(night);
    skybridge(camera.position,night);
    bridges.update(camera.position,night);
    entries?.(camera.position,night);
    entryYard?.(camera.position,night);
    fixtures?.(night);
    streets(camera.position,dt,night);
    shapes.season(setting.season,setting.weather===6);
    meadow(camera.position,setting.season,setting.weather===6?.96:setting.season===3?.28:0,
      setting.weather===3||setting.weather===4?1:0,setting.quality);
    windows(night,setting.hour,setting.season,camera.position,setting.weather);
    scene.userData.rainFilm.value=setting.weather===3||setting.weather===4?1:0;
    reflect(camera.position,setting);
    return night;
  }};
}
