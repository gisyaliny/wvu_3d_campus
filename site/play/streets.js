import * as T from './vendor/three.module.min.js';
import {paint} from './architecture.js';
import {aspect} from './params/streets.js';
import {stairDetails} from './stair-details.js';

const steel='#455562', trim='#a9bbc0', pole='#6d7e83', iron='#132232', gold='#f4ae26';
const colours={red:'#ff2b19',amber:'#ffb10e',green:'#27ffb1'};

function signMaterial(label){
  const stop=label==='STOP';
  const map=paint(stop?128:384,stop?128:72,(c,w,h)=>{
    c.fillStyle=stop?'#bc1f1b':'#006450';
    if(stop){
      c.beginPath();
      for(let i=0;i<8;i++){
        const a=(i+.5)*Math.PI/4;
        c.lineTo(64+67*Math.sin(a),64+67*Math.cos(a));
      }
      c.closePath();c.fill();
    }else{
      c.fillRect(0,0,w,h);c.beginPath();c.rect(4,4,w-8,h-8);
    }
    c.strokeStyle='#fffef0';c.lineWidth=4;c.stroke();
    c.fillStyle='#fffef0';c.textAlign='center';c.textBaseline='middle';
    c.font=stop?'900 42px Arial':'bold 47px Arial';
    c.fillText(label,w/2,h/2+2,w-(stop?21:26));
  });
  return new T.MeshLambertMaterial({map,alphaTest:.5});
}

export function buildStreets(scene,data,world){
  const {signals,stops,lamps,stairs}=data.streets;
  const mat=new T.MeshLambertMaterial(),glass=new T.MeshBasicMaterial(),lights=[];
  const cube=new T.BoxGeometry(),lens=new T.CylinderGeometry(.5,.5,1,14).rotateX(Math.PI/2);
  const post=new T.CylinderGeometry(.5,.5,1,8),plane=new T.PlaneGeometry();
  const temp=new T.Object3D(),colour=new T.Color(),up=new T.Vector3(0,1,0);
  const groups=new Map(),labels=new Map();
  const box={geometry:cube,mat},rod={geometry:post,mat},lamp={geometry:lens,mat:glass};
  const lensBody={geometry:lens,mat};
  const blank={geometry:new T.CircleGeometry(.44,8,Math.PI/8),mat};
  const aspects=new Map();
  function head(phases,axis){
    const id=phases*10+axis;
    if(!aspects.has(id))aspects.set(id,Object.keys(colours).map(key=>{
      const mat=new T.MeshBasicMaterial();
      lights.push({axis,key,mat,phases});
      return {geometry:lens,mat};
    }));
    return aspects.get(id);
  }
  function put(type,tint,x,y,z,w,h,d,yaw=0){
    const a=Math.floor(x/192),b=Math.floor(z/192),k=a*1000+b;
    if(!groups.has(k))groups.set(k,{x:a*192+96,z:b*192+96,batches:new Map(),obj:new T.Group()});
    const {batches}=groups.get(k);
    if(!batches.has(type))batches.set(type,[]);
    temp.position.set(x,y,z);temp.scale.set(w,h,d);
    if(typeof yaw==='number')temp.rotation.set(0,yaw,0);
    else if(yaw.isQuaternion)temp.quaternion.copy(yaw);
    else temp.quaternion.setFromUnitVectors(up,yaw);
    temp.updateMatrix();
    batches.get(type).push([temp.matrix.clone(),tint]);
  }
  function bar(a,b,d,tint){
    const dir=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    put(rod,tint,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,d,dir.length(),d,dir.normalize());
  }
  function sign(text,x,y,z,yaw){
    if(!labels.has(text))labels.set(text,{geometry:plane,mat:signMaterial(text)});
    const stop=text==='STOP';
    put(labels.get(text),'white',x,y,z,stop?.84:2.84,stop?.84:.54,1,yaw);
    if(stop)put(blank,trim,x,y,z,1,1,1,yaw+Math.PI);
    else put(labels.get(text),'white',x,y,z,2.84,.54,1,yaw+Math.PI);
  }
  const roofs=[];
  for(const {ring,y,posts} of data.shelters??[]){
    const shape=new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z)));
    const roof=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.36,bevelEnabled:false}),
      new T.MeshLambertMaterial({color:'#667279'}));
    roof.rotation.x=-Math.PI/2;roof.position.y=y-.36;
    roof.castShadow=roof.receiveShadow=true;
    scene.add(roof);
    roofs.push({roof,x:posts[0].x,z:posts[0].z});
    for(const {x,z,base} of posts){
      put(rod,steel,x,(base+y)/2,z,.28,y-base,.28);
      put(rod,trim,x,base+.31,z,.46,.85,.46);
    }
    for(let i=0;i<ring.length;i++){
      const [x,z]=ring[i],[a,c]=ring[(i+1)%ring.length];
      bar([x,y,z],[a,y,c],.16,trim);
    }
  }
  const awnings=['#234b50','#70332d','#253b55','#80593b','#394935'];
  for(const f of data.streets.fronts){
    const {x,z,nx,nz,dx,dz,base,width:w,roof,style,door}=f;
    const panel=(u,y,v,width,h,d,c)=>put(box,c,x+u*dx+v*nx,y,z+u*dz+v*nz,
      width,h,d,-Math.atan2(dz,dx));
    panel(0,roof-.18,.075,w,.28,.28,'#b9a280');
    panel(0,base+1.29,.06,w-.04,4.4,.12,awnings[style]);
    panel(0,base+1.44,.14,w-.41,2.48,.05,'#314855');
    panel(0,base+2.31,.175,w-.44,.67,.04,'#68858e');
    for(const side of [-1,1]){
      panel(side*(w/2-.115),base+1.36,.18,.19,3.95,.19,'#b69d7d');
      if(door)panel(side*.72,base+1.16,.21,.078,2.65,.08,trim);
    }
    panel(0,base+1.46,.19,.074,2.55,.08,pole);
    panel(0,base+2.8,.2,w,.11,.36,'#d7c6a3');
    if(door)panel(0,base+1,.222,.48,.064,.07,trim);
    if(style%2){
      panel(0,base+3.15,.5,w-.03,.18,.98,awnings[style]);
      panel(0,base+3.035,.94,w-.03,.085,.095,'#eddbb1');
    }
  }
  const edgeRotation=new T.Quaternion(),heading=new T.Euler();
  for(const {x,y,z,dx,dz,l,slope,paint,way,station} of data.streets.corridors.kerbs){
    edgeRotation.setFromEuler(heading.set(0,-Math.atan2(dz,dx),slope,'YXZ'));
    const north=way===106844507;
    const ochre=north?(Math.floor(station/1.5)%3?'#c8a357':'#b49861'):'#e4ad36';
    put(box,paint?ochre:'#cfc6b5',x,y-.016,z,l+.014,north?.19:.24,north?.145:.205,edgeRotation);
  }
  for(const j of [...signals,...stops]){
    const stop=stops.includes(j);
    for(const {dx,dz,width,axis,lanes,pitch,cross,setback,phases=2,parking=0,shift=0,way,side} of j.arms){
      // The short Willey link has two control nodes. Render only incoming
      // heads from outside this junction, never a second mast in the box.
      if(way===943934505&&(j.id===155647294||j.id===1228589224&&side<0))continue;
      const yaw=Math.atan2(-dx,-dz);
      const at=(v,y,u=0)=>[j.x+dx*u-dz*(v+shift),y,j.z+dz*u+dx*(v+shift)];
      const corner=j.id===1228589224||j.id===155647294;
      const edge=width/2+parking+.71,u=stop?-1.1:corner?(way===106844507?4.95:1.8):setback;
      const [x,,z]=at(edge,0,u);
      const base=world.groundAt(x,z);
      if(stop){
        put(rod,pole,x,base+1.21,z,.068,2.56,.068);
        sign('STOP',...at(edge,base+2.18,u-.05),yaw);
        continue;
      }
      const h=Math.max(base,world.groundAt(j.x,j.z))+6.38;
      const end=width/2-.32-(lanes-.5)*pitch;
      put(rod,steel,x,(base+h)/2,z,.19,h-base+.32,.19);
      put(rod,trim,x,base+.28,z,.38,.68,.38);
      bar(at(edge,h,u),at(end-.35,h,u),.156,steel);
      bar(at(edge,h-.84,u),at(edge-2,h,u),.084,steel);
      if(cross){
        const label=cross.replace(/ STREET$/,' ST').replace(/ AVENUE$/,' AVE').replace(/ ROAD$/,' RD');
        sign(label,...at(edge-1.58,h+.46,u-.1),yaw);
        for(const v of [edge-.71,edge-2.45])bar(at(v,h,u),at(v,h+.63,u),.054,pole);
      }
      for(let lane=0;lane<lanes;lane++){
        const v=width/2-.32-(lane+.5)*pitch;
        put(box,corner?iron:gold,...at(v,h-.58,u),.59,1.42,.28,yaw);
        put(box,iron,...at(v,h-.58,u-.15),.515,1.34,.08,yaw);
        for(let k=0;k<3;k++){
          const y=h-.155-.426*k;
          put(lensBody,iron,...at(v,y,u-.228),.389,.389,.14,yaw);
          put(head(phases,axis)[k],'white',...at(v,y,u-.303),.314,.314,.02,yaw);
          put(box,iron,...at(v,y+.182,u-.361),.348,.035,.22,yaw);
        }
      }
    }
  }
  for(const {x,z} of lamps){
    const y=world.groundAt(x,z);
    put(rod,steel,x,y+2.28,z,.126,4.7,.126);
    put(rod,pole,x,y+.23,z,.27,.52,.27);
    put(rod,iron,x,y+4.67,z,.79,.13,.79);
    put(lamp,'white',x,y+4.49,z,.46,.29,.39);
  }
  if(data.stepSites)stairDetails(data.stepSites,world.groundAt,put,box,bar);
  for(const f of stairs){
    if(f.landing)continue; // continuous slabs in stairDetails
    const {steps,width,dx,dz,run}=f,angle=-Math.atan2(dz,dx);
    let prev;
    for(const [i,p] of steps.entries()){
      if(p.blocked){prev=null;continue;}
      const {x,z,top,depth}=p;
      put(box,i%2?'#cabba6':'#c4b6a3',x,top-depth/2,z,run+.009,depth,width,angle);
      const side=(steps[i+1]?.top??top)<(steps[i-1]?.top??top)?1:-1;
      put(box,'#e7d7b5',x+dx*run*.4*side,top+.004,z+dz*run*.4*side,.063,.012,width,angle);
      if(f.rail&&i>=f.railStart&&i<=f.railEnd&&(!prev||i%4===0||i===f.railEnd)){
        const ends=[];
        for(const sign of [-1,1]){
          const t=(width/2-.08)*sign,a=x-dz*t,b=z+dx*t;
          put(rod,steel,a,top+.39,b,.056,1.1,.056);
          const end=[a,top+.93,b];
          if(prev)bar(prev[ends.length],end,.065,steel);
          ends.push(end);
        }
        prev=ends;
      }
    }
  }
  for(const tile of groups.values()){
    for(const [{geometry,mat:surface},batch] of tile.batches){
      const mesh=new T.InstancedMesh(geometry,surface,batch.length);
      batch.forEach(([matrix,tint],i)=>{
        mesh.setMatrixAt(i,matrix);
        if(surface===mat)mesh.setColorAt(i,colour.set(tint));
      });
      mesh.castShadow=mesh.receiveShadow=surface===mat;
      tile.obj.add(mesh);
    }
    delete tile.batches;
    scene.add(tile.obj);
  }
  let clock=0;
  return (eye,dt,night)=>{
    data.streets.clock=clock+=dt; // road traffic reads the same signal phase
    for(const {axis,key,mat,phases} of lights)mat.color.set(aspect(clock,axis,phases)===key?colours[key]:'#353537');
    glass.color.set('#ebefe9').lerp(colour.set('#fff2a2'),night);
    for(const {x,z,obj} of groups.values())obj.visible=(eye.x-x)**2+(eye.z-z)**2<365**2;
    for(const {x,z,roof} of roofs)roof.visible=(eye.x-x)**2+(eye.z-z)**2<720**2;
  };
}
