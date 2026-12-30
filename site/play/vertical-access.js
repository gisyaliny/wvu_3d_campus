import * as T from './vendor/three.module.min.js';
import {toWorld} from './params/crossing.js';
import {floors,frame,interiorLayer,stair,flights,lift} from './params/vertical-access.js';

// Indoors only. The exterior meshes contain solid roof slabs and interpolated
// terrain. A camera layer isolates the rooms without hiding the city globally.
const navy=0x143554,ink=0x192735,gold=0xeabd50,cream=0xebe8df,steel=0xaab6bc;
const both=[-1,1], light=0xfff5d4;
function paint(w,h,fn){
  if(!globalThis.document?.createElement)return null;
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;fn(canvas.getContext('2d'),w,h);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return map;
}

function face(parent,name,x,y,z,w,h,map,angle=0,color=0xffffff){
  const panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,color,fog:false}));
  panel.name=name;panel.position.set(x,y,z);panel.rotation.y=angle;
  parent.add(panel);
  return panel;
}

// A batch carries baked corner lighting and is independent of weather outside.
function batch(parent,name){
  const parts=[],post=new T.Object3D(),up=new T.Vector3(0,1,0);
  function box(x,y,z,w,h,d,tint,angle=0){
    post.position.set(x,y,z);post.scale.set(w,h,d);post.rotation.set(angle,0,0);
    post.updateMatrix();parts.push([post.matrix.clone(),new T.Color(tint),false]);
  }
  function pipe(a,b,r,color){
    const p=new T.Vector3(...a),q=new T.Vector3(...b);
    post.position.lerpVectors(p,q,.5);post.scale.set(r,p.distanceTo(q),r);
    post.quaternion.setFromUnitVectors(up,q.sub(p).normalize());
    post.updateMatrix();parts.push([post.matrix.clone(),new T.Color(color),true]);
  }
  function finish(){
    for(const round of [false,true]){
      const rows=parts.filter(p=>p[2]===round);
      if(!rows.length)continue;
      const geo=round?new T.CylinderGeometry(1,1,1,10):new T.BoxGeometry();
      const {normal,position}=geo.attributes,colors=[];
      for(let i=0;i<normal.count;i++){
        const ny=normal.getY(i),nx=normal.getX(i);
        const a=round ? .58+.31*Math.abs(nx)+.16*normal.getZ(i):
          ny>.9?1:ny<-.9 ? .45 :.72-.09*nx+.25*position.getY(i);
        colors.push(a,a,a);
      }
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      const mat=new T.MeshBasicMaterial({vertexColors:true,fog:false});
      const m=new T.InstancedMesh(geo,mat,rows.length);
      m.name=name+(round?' / rails':' / surfaces');
      rows.forEach(([matrix,tint],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,tint);});
      parent.add(m);
    }
  }
  return {box,pipe,finish};
}

function placard(floor,wide=false){
  return paint(768,384,(ctx,w,h)=>{
    ctx.fillStyle='#102d49';ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#f8bf39';ctx.fillRect(0,h-18,w,18);
    ctx.fillRect(260,67,4,233);
    ctx.fillStyle='#fff5d8';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='800 243px Arial';ctx.fillText(floor,125,196);
    ctx.textAlign='left';ctx.font='700 39px Arial';ctx.fillStyle='#f5c453';
    ctx.fillText('E V A N S D A L E',308,106);
    ctx.fillStyle='#ffffff';ctx.font='700 67px Arial';
    ctx.fillText(floor===1?'Street level':floor===5?'Skybridge':'Level '+floor,305,195,418);
    ctx.fillStyle='#a8c3d4';ctx.font='39px Arial';
    ctx.fillText(wide?'C R O S S I N G':floor===5?'Engineering PRT':'Crossing',308,271,420);
  });
}

function stairMural(floor){
  return paint(1024,512,(ctx,w,h)=>{
    const gradient=ctx.createLinearGradient(0,0,0,h);
    gradient.addColorStop(0,'#d7e7e5');gradient.addColorStop(1,'#edcb90');
    ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#ffce5d';ctx.beginPath();ctx.arc(700+floor*35,175,94,0,7);ctx.fill();
    for(let i=0;i<5;i++){
      ctx.beginPath();ctx.moveTo(0,h);
      for(let x=0;x<=w;x+=8){
        let y=192+i*55;
        for(let j=0;j<6;j++)y+=Math.sin(x*.006*1.93**j+i*4.9+j+floor*1.3)*(59/1.75**j);
        ctx.lineTo(x,y);
      }
      ctx.lineTo(w,h);ctx.closePath();ctx.fillStyle=['#91b4ad','#698888','#486d76','#2e5064','#132e46'][i];ctx.fill();
    }
    ctx.fillStyle='#ffce5d';ctx.fillRect(40,h-108,9,64);
    ctx.fillStyle='#fff';ctx.font='bold 44px Arial';
    ctx.fillText('LEVEL  '+floor+'     /     '+(floor+1),74,h-59);
    ctx.font='bold 27px Arial';ctx.textAlign='right';ctx.fillText('E V A N S D A L E',w-56,h-63);
  });
}

function stairwell(root){
  const {box,pipe,finish}=batch(root,'Crossing steps');
  const half=stair.run/2,end=half+stair.apron,wall=1.475;
  const base=floors[0],top=floors[4]+3.21;
  // The treads meet the landings at exact half-floor elevations. A sloping
  // concrete soffit closes the underside. Contrasting nosings separate steps.
  for(const f of flights){
    const x=-f.sign*stair.radius;
    const z=d=>f.sign*(half-d);
    const length=Math.hypot(f.dy,stair.run);
    const slope=Math.atan2(f.sign*f.dy,stair.run);
    box(x,f.base+f.dy/2-.235,0,stair.width,.243,length,0x908e85,slope);
    // Half treads at the two ends put each nosing halfway through its
    // projected rise on the smooth camera path.
    box(x,f.base-.11,z(f.depth*.25),stair.width,.22,.5*f.depth+.001,0xbeb9ae);
    for(let i=0;i<f.n;i++){
      const y=f.base+(i+1)*f.height;
      const front=(i+.5)*f.depth,depth=i===f.n-1?f.depth*.5:f.depth;
      box(x,y-.116,z(front+depth/2),stair.width,.232,depth+.001,i%2?0xc3beb2:0xbeb9ae);
      box(x,y-.019,z(front),stair.width+.012,.046,.047,0x4b5051);
      box(x,y+.004,z(front+.05),stair.width-.025,.009,.023,i===0||i===f.n-1?gold:0xe4d9bc);
      for(const side of both){
        const u=x+side*(stair.width/2-.044);
        if(i%2===0||i===f.n-1){
          pipe([u,y-.029,z((i+.52)*f.depth)],[u,y+.91,z((i+.52)*f.depth)],.017,ink);
          box(u,y+.019,z((i+.52)*f.depth),.085,.039,.09,navy);
        }
      }
    }
    for(const side of both){
      const u=x+side*(stair.width/2-.044);
      for(const h of [.52,.97])pipe([u,f.base+h,z(0)],[u,f.base+h+f.dy,z(stair.run)],h>.6 ? .036 : .019,h>.6?0xd7b17d:ink);
      box(x+side*(stair.width/2-.008),f.base+f.dy/2+.06,0,.044,.184,length,navy,slope);
    }
  }
  box(0,base-.14,0,wall*2,.2,stair.run,0x98968e);
  box(0,top,0,wall*2+.25,.21,end*2+.25,cream);
  for(const side of both){
    box(side*(wall+.065),(top+base)/2,0,.13,top-base+.4,end*2,cream);
    box(0,(top+base)/2,side*(end+.061),wall*2+.2,top-base+.4,.122,0xd8d4cb);
    for(let j=0;j<5;j++){
      const y=floors[j],high=floors[j+1]??top;
      // Slim, staggered joints in the cast wall panels.
      for(let k=0;k<6;k++)box(side*(wall-.004),y+k*(high-y)/6,0,.009,.012,end*2,0xbcb9b1);
      for(let i=0;i<3;i++)box(side*(wall-.008),(y+high)/2,(i-1)*2.4,.018,high-y,.013,0xbfbab1);
      box(side*(wall-.048),y+.43,end-.69,.085,.86,1.37,navy);
      box(side*(wall-.053),y+.884,end-.69,.092,.048,1.37,gold);
      box(side*(wall-.045),y+1.86,end-.41,.097,.58,.192,0xa29f96);
      box(side*(wall-.1),y+1.86,end-.41,.03,.51,.135,light);
    }
  }
  function landing(y,side){
    const z=side*(half+stair.apron/2);
    box(0,y-.122,z,wall*2,.244,stair.apron,0xb6b3aa);
    box(0,y-.284,z,1.56,.105,.402,ink);
    box(0,y-.34,z,1.49,.032,.343,light);
    for(const sign of both){
      box(0,y+.002,z+sign*.48,2.846,.006,.023,0x8a8881);
      box(sign*.668,y+.002,z,.019,.006,1.52,0x85847f);
    }
    box(0,y+.056,side*(end-.033),wall*2,.112,.066,ink);
  }
  floors.forEach((y,i)=>{
    landing(y,1);
    const panel=placard(i+1);
    box(0,y+1.14,end-.031,1.314,2.28,.058,ink);
    box(0,y+1.107,end-.079,1.193,2.214,.05,navy);
    box(.442,y+1.003,end-.125,.152,.262,.06,steel);
    pipe([.245,y+1.033,end-.184],[.466,y+1.033,end-.184],.026,cream);
    face(root,'Stair level '+(i+1),0,y+1.665,end-.115,1.01,.505,panel,Math.PI);
    for(const s of both)face(root,'Level '+(i+1),s*1.04,y+1.604,end-.009,.683,.342,panel,Math.PI);
    if(i===4)return;
    const m=(y+floors[i+1])/2;
    landing(m,-1);
    box(0,m+1.621,-end+.033,2.401,1.267,.066,navy);
    face(root,'Blue Ridge / '+i,0,m+1.621,-end+.072,2.334,1.167,stairMural(i+1));
    pipe([-1.31,m+.944,-end+.126],[1.31,m+.944,-end+.126],.032,0xc7ae88);
    for(const s of both)box(s*1.25,m+.932,-end+.079,.067,.087,.158,ink);
  });
  finish();
  return ()=>{};
}

function timber(){
  return paint(512,1024,(ctx,w,h)=>{
    const g=ctx.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#dbb78e');g.addColorStop(1,'#9c7050');
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    for(let i=0;i<310;i++){
      ctx.beginPath();ctx.moveTo(i*1.7,0);
      for(let y=0;y<=h;y+=16)ctx.lineTo(i*1.7+2*Math.sin(i*.018+y*.026),y);
      ctx.strokeStyle=i%3?'#6c4d361c':'#e2ccad44';ctx.lineWidth=1+i%4;ctx.stroke();
    }
    for(let i=0;i<w;i+=128){
      ctx.fillStyle='#493829';ctx.fillRect(i,0,4,h);
      ctx.fillStyle='#ffe3c860';ctx.fillRect(i+4,0,2,h);
    }
  });
}

function metalSheet(){
  return paint(256,1024,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,h*.22);
    g.addColorStop(0,'#9ea3a3');g.addColorStop(.3,'#c1c6c6');
    g.addColorStop(.66,'#879294');g.addColorStop(1,'#b2b8b6');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let j=0;j<h;j++){
      c.fillStyle=j%7<4?'#182d3b08':'#f9fff80e';
      c.fillRect(0,j,w,1);
    }
  });
}

function elevator(root){
  const {width,depth,height,head,opening}=lift,w=width/2,d=depth/2;
  const shaft=batch(root,'Shaft / floor markers');
  const bottom=floors[0]-.5,top=floors[4]+height+1;
  shaft.box(0,(bottom+top)/2,-3.84,8,top-bottom,.12,0xa69d8a);
  for(const side of both){
    shaft.box(side*3.2,(bottom+top)/2,-2.54,.18,top-bottom,3.86,navy);
    shaft.box(side*.92,(bottom+top)/2,-d-.58,.153,top-bottom,.143,steel);
  }
  floors.forEach((y,i)=>{
    shaft.box(0,y-.146,-2.65,6.5,.292,2.85,0xbcbaad);
    shaft.box(0,y+2.69,-2.66,6.5,.115,2.8,cream);
    shaft.box(0,y+2.628,-2.58,2.13,.039,.33,light);
    shaft.box(0,y+1.32,-3.71,6.46,2.64,.093,0xd9d8ca);
    shaft.box(0,y+1.42,-3.644,6.29,.976,.051,navy);
    shaft.box(0,y+.907,-3.624,6.29,.048,.057,gold);
    face(root,'Lift landing '+(i+1),0,y+1.439,-3.612,1.786,.893,placard(i+1,true));
    for(const side of both){
      shaft.box(side*1.062,y+1.28,-1.61,.127,2.56,.184,navy);
      shaft.box(side*1.977,y+1.102,-3.517,1.261,2.204,.173,0x9da7a7);
      shaft.box(side*1.977,y+1.102,-3.424,1.143,2.117,.048,0x3d5261);
    }
    shaft.box(0,y-.072,-d-.092,1.762,.144,.194,0xbec6c8);
    const gap=(floors[i+1]??top)-y;
    shaft.box(0,y+2.65+(gap-2.65)/2,-1.57,4,gap-2.65,.154,0x344654);
    shaft.box(0,y+2.641,-1.452,4,.064,.063,gold);
    shaft.box(0,y-.184,-1.456,4,.062,.113,0x758d9c);
    for(let j=0;j<4;j++)shaft.box(0,y+2.88+j*.26,-1.48,4,.052,.061,0x687883);
  });
  shaft.finish();
  const car=new T.Group();
  car.name='Crossing elevator car';root.add(car);
  const {box,pipe,finish}=batch(car,'Cabin');
  box(0,-.061,0,width,.122,depth,0xb3aaa1);
  box(0,.003,0,width-.153,.007,depth-.144,navy);
  box(0,.007,0,width-.28,.007,depth-.281,0xd2bb86);
  box(0,.012,0,width-.312,.007,depth-.315,0xbcb5a7);
  box(0,height+.044,0,width,.088,depth,0x686d72);
  box(0,height-.012,0,width-.18,.028,depth-.174,cream);
  box(0,height-.036,0,width-.416,.038,depth-.41,light);
  box(0,height-.064,0,.046,.026,depth-.175,steel);
  box(0,height-.064,0,width-.18,.026,.042,steel);
  const wood=timber(),brushed=metalSheet();
  for(const side of both){
    box(w*side,height/2,0,.095,height,depth,steel);
    const mid=(w+opening/2)/2,trim=w-opening/2;
    box(mid*side,height/2,-d,trim,height,.128,0xa9b2b4);
    face(car,'Brushed fascia',mid*side,height/2,-d+.068,trim-.026,height-.033,brushed);
    box((opening/2+.018)*side,head/2,-d+.077,.047,head,.051,ink);
    box((opening/2+.038)*side,head/2,-d+.108,.016,head,.014,0xe3e4da);
    face(car,'Cabin oak side',side*(w-.053),1.292,0,depth-.27,2.23,wood,-side*Math.PI/2);
    pipe([side*(w-.133),.934,-.86],[side*(w-.133),.934,.89],.039,0xc9d5d6);
    for(const u of both){
      box(side*(w-.098),.928,u*.774,.14,.058,.077,ink);
      box(side*(w-.051),height/2,u*(d-.152),.029,height,.037,0x5e7178);
    }
    box(side*(w-.052),.107,0,.039,.214,depth-.162,ink);
    box(side*(w-.056),height-.158,0,.031,.033,depth-.301,light);
  }
  box(0,height/2,d,width,height,.134,steel);
  face(car,'Cabin oak back',0,1.29,d-.07,width-.354,2.221,wood,Math.PI);
  pipe([-.963,.934,d-.141],[.963,.934,d-.141],.04,steel);
  box(0,2.381,-d,opening,.411,.131,steel);
  box(0,2.346,-d+.084,.782,.268,.083,ink);
  box(0,.011,-d+.085,opening,.024,.191,0x929fa5);
  for(let j=0;j<3;j++)box(0,.025,-d+.048+j*.035,opening,.009,.013,ink);
  const panels=[];
  // A pair of glazed sliding doors, with metal framing and thin safety bands.
  for(const side of both){
    const door=new T.Group();door.name=side<0?'Lift door left':'Lift door right';
    door.position.z=-d-.039;car.add(door);
    const part=batch(door,'Door rails');
    const width=opening/2;
    for(const sign of both){
      part.box(sign*(width/2-.03),head/2,0,.059,head,.087,0x969fa4);
      part.box(sign*(width/2-.006),head/2,.052,.015,head,.015,ink);
    }
    part.box(0,.259,0,width-.096,.519,.079,0x99a19e);
    part.box(0,head-.092,0,width-.096,.185,.08,0x9ba19e);
    face(door,'Brushed kick plate',0,.263,.044,width-.115,.471,brushed);
    const glazing=face(door,'Door glass',0,1.257,0,width-.112,1.493,null,0,0x8ecae0);
    Object.assign(glazing.material,{transparent:true,opacity:.126,depthWrite:false});
    part.box(0,.95,.014,width-.086,.079,.042,navy);
    part.box(0,1.007,.014,width-.089,.02,.042,gold);
    for(let j=0;j<6;j++)part.box((j-2.5)*.078,1.37,.008,.029,.029,.014,cream);
    part.finish();
    panels.push([door,side]);
  }

  const dialMap=paint(256,720,(ctx,w,h)=>{
    ctx.fillStyle='#243748';ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#ffce5a';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='bold 40px Arial';ctx.fillText('LIFT',128,58);
    for(let i=0;i<5;i++){
      ctx.strokeStyle='#abaeaa';ctx.lineWidth=7;
      ctx.beginPath();ctx.arc(128,150+i*116,47,0,Math.PI*2);ctx.stroke();
      ctx.fillStyle='#e8e9e5';ctx.font='bold 57px Arial';ctx.fillText(5-i,128,153+i*116);
    }
  });
  face(car,'Numbered control panel',.876,1.342,-d+.076,.224,.63,dialMap);
  const led=new T.Mesh(new T.BoxGeometry(.026,.026,.013),new T.MeshBasicMaterial({color:gold}));
  led.name='Lit call button';car.add(led);
  const display=face(car,'Cabin level indicator',0,2.346,-d+.134,.724,.219,null);
  const maps=new Map();
  function indicate(n,dir){
    const key=n+dir*10;
    if(!maps.has(key))maps.set(key,paint(512,160,(ctx,w,h)=>{
      ctx.fillStyle='#111e28';ctx.fillRect(0,0,w,h);
      ctx.textBaseline='middle';ctx.fillStyle='#d3e9f5';
      ctx.font='bold 37px Arial';ctx.fillText('LEVEL',34,82);
      ctx.fillStyle='#ffce56';ctx.font='bold 144px monospace';ctx.fillText(n,212,92);
      ctx.strokeStyle='#ffce56';ctx.lineWidth=16;ctx.lineJoin='round';
      ctx.beginPath();ctx.moveTo(356,80+dir*22);ctx.lineTo(403,79-dir*24);ctx.lineTo(450,80+dir*22);ctx.stroke();
    }));
    const map=maps.get(key);
    if(map!==display.material.map){
      display.material.map=map;display.material.needsUpdate=true;
    }
    led.position.set(.949,1.657-(150+(5-n)*116)*.63/720,-d+.095);
  }
  finish();
  return p=>{
    car.position.y=p.y;
    for(const [panel,sign] of panels)panel.position.x=sign*opening*(.25+.5*p.open);
    indicate(p.floor,p.mode==='arrived'?0:p.up?1:-1);
    car.userData.level=p.floor;
  };
}

// Instantiate only the selected route. Unvisited interiors cost no GPU work.
export function createVerticalModel(scene,kind){
  if(!['lift','stairs'].includes(kind))throw new RangeError('Unknown Crossing interior');
  const root=new T.Group(),centre=kind==='lift'?lift.centre:stair.centre;
  const [x,z]=toWorld(...centre);
  root.position.set(x,0,z);root.rotation.y=-frame;
  root.name='Evansdale Crossing / '+kind;
  const update=(kind==='lift'?elevator:stairwell)(root);
  root.traverse(o=>o.layers.set(interiorLayer));
  root.visible=false;
  scene.add(root);
  return {root,update};
}
