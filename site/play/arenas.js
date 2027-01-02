import {sight} from './params/lens.js';
import * as T from './vendor/three.module.min.js';
import {ANGLE as theta,FIELD as field,stadium,stadiumBlocks,toWorld} from './stadium59.js';
import {gateBlocks,gatesAndTunnels} from './gates60.js';
import {concourse66} from './yards66.js';

// The measured centre of way 96974711.
const dome = [-2287.28,-1550.69];
const both = [-1,1], tau=Math.PI*2;
const concrete='#baa98e', stone='#ded8c6', steel='#53626c';
// Pixels of the 1000 px sheet round the dome (0.18 m each): outline, roof level, wall, roof.
const annexes=[
  [[[485,855],[485,918],[568,915],[572,880],[600,905],[655,888],[642,855],[675,858],[730,830],[708,788],[600,820]],4.6,'#ddd8c8','#6d645d'],
  [[[118,518],[118,580],[150,598],[150,612],[122,618],[130,680],[160,672],[178,705],[150,716],[190,778],[245,738],[215,640],[180,518]],4.6,'#ddd8c8','#6d645d'],
  [[[782,303],[800,297],[842,368],[826,382],[850,378],[872,440],[850,447],[852,462],[880,458],[880,545],[838,550],[828,430],[790,340]],4.6,'#ddd8c8','#6d645d'],
  [[[230,180],[352,110],[462,78],[470,195],[400,205],[335,235],[290,280],[245,310],[187,238]],4.2,'#8c5a45','#3d4249'],
];
const navy='#082b4c', gold='#ffc629', glass='#3e6779';
export const arenaObstacles=()=>stadiumBlocks().concat(gateBlocks());

// One static mesh per structure, plus separate emissive surfaces for night.
function batch(root, name, luminous=false) {
  const vertices=[], colors=[], normals=[], indices=[];
  const origin = new T.Vector3(), rgb = new T.Color(), n = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3();
  function quad(p,q,r,u,color) {
    const i=vertices.length/3;
    origin.fromArray(p);
    n.crossVectors(a.fromArray(q).sub(origin),b.fromArray(r).sub(origin)).normalize();
    if(!n.lengthSq())n.set(0,1,0); // a zero normal turns into a bloom artefact
    rgb.set(color);
    for(const pt of [p,q,r,u]) {
      vertices.push(...pt);
      normals.push(n.x,n.y,n.z);
      colors.push(rgb.r,rgb.g,rgb.b);
    }
    indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  function box(x,y,z,w,h,d,color,yaw=0) {
    const cs=Math.cos(yaw),sn=Math.sin(yaw);
    const layer=dy=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>
      [x+(a*w*cs+b*d*sn)/2,y+dy,z+(b*d*cs-a*w*sn)/2]);
    const bottom=layer(-h/2),top=layer(h/2);
    quad(...top,color);
    quad(...bottom.slice().reverse(),color);
    for(let i=0;i<4;i++) {
      const j=(i+1)%4;
      quad(bottom[i],bottom[j],top[j],top[i],color);
    }
  }
  function finish() {
    const geometry=new T.BufferGeometry();
    for(const [key,values] of [['position',vertices],['normal',normals],['color',colors]])
      geometry.setAttribute(key,new T.Float32BufferAttribute(values,3));
    geometry.setIndex(indices);
    const options={vertexColors:true,side:T.DoubleSide};
    const material=luminous ? new T.MeshBasicMaterial(options) : new T.MeshLambertMaterial(options);
    const mesh=new T.Mesh(geometry,material);
    mesh.name=name;
    mesh.receiveShadow=!luminous;
    root.add(mesh);
    return mesh;
  }
  return {quad,box,finish};
}

// Text and yard markers are drawn from scratch. No external logos or textures.
export function paint(root,text,w,h,x,y,z,yaw=0,background=navy,ink=gold) {
  if (typeof document==='undefined') return;
  const turf=!text;
  const canvas=document.createElement('canvas');
  canvas.width=1024;
  canvas.height=turf?2048:Math.max(72,Math.round(1024*h/w));
  const ctx=canvas.getContext('2d');
  ctx.scale(canvas.width/w,canvas.height/h);
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.fillStyle=background;
  ctx.fillRect(0,0,w,h);
  ctx.translate(w/2,h/2);
  if(turf) {
    const yd=.9144;
    ctx.scale(yd,yd);
    ctx.fillStyle='#f5f2dc';
    ctx.fillRect(-28.7,-62,57.4,124);
    for(let j=-50;j<50;j+=5) {
      ctx.fillStyle=j%10?'#3a6740':'#36623c';
      ctx.fillRect(-26.67,j,53.34,5);
    }
    for(const sign of both) {
      ctx.fillStyle=navy;
      ctx.fillRect(-26.67,55*sign-5,53.34,10);
      ctx.strokeStyle='white';
      ctx.lineWidth=.1;
      ctx.strokeRect(sign*30-1.7,-25,3.4,50);
      ctx.save();
      ctx.rotate(sign===1?Math.PI:0);
      ctx.font='900 7px Arial';
      ctx.fillStyle=gold;
      ctx.fillText(sign===1?'MOUNTAINEERS':'WEST VIRGINIA',0,-55,49);
      ctx.restore();
    }
    ctx.fillStyle='white';
    for(let j=-50;j<=50;j++) {
      if(j%5===0)ctx.fillRect(-26.67,j-.075,53.34,.15);
      else for(const sign of both) for(const k of [6.8,26.1])ctx.fillRect(sign*k-.35,j-.05,.7,.1);
      if(j%10===0 && Math.abs(j)<50) for(const sign of both) {
        ctx.save();
        ctx.translate(sign*18,j);
        ctx.rotate(-sign*Math.PI/2);
        ctx.font='bold 2.7px Arial';
        ctx.fillText(String(50-Math.abs(j)),0,0);
        ctx.restore();
      }
    }
    // A plain gold WV at midfield, facing the west stand.
    ctx.lineJoin='miter';ctx.miterLimit=8;
    for(const [width,color] of [[2.5,navy],[2.1,gold]]) {
      ctx.strokeStyle=color;ctx.lineWidth=width;
      for(const line of [[5.6,-5.9,5.4,-4.3,.8,-1.9,4.8,.2,.9,1.9,5.4,4.3,5.5,6.4],[-.9,-.5,-4.5,1.9,-.3,3.9,-.2,6.4]]) {
        ctx.beginPath();
        for(let i=0;i<line.length;i+=2)ctx.lineTo(line[i],line[i+1]);
        ctx.stroke();
      }
    }
  } else {
    const screen=h>8;
    if(screen) {
      for(const side of both) {
        ctx.fillStyle=gold;
        ctx.fillRect(-w/2,side*h*.44,w,h*.012);
        ctx.fillStyle='#1a4c73';
        ctx.fillRect(-w/2,side*h*.4,w,h*.022);
      }
      ctx.fillStyle='#d2e2ed';
      ctx.font='bold '+(h*.105)+'px Arial';
      ctx.fillText('MOUNTAINEER  FIELD',0,-h*.23,w*.8);
    }
    ctx.fillStyle=ink;
    ctx.font='900 '+(screen?h*.36:h*.75)+'px Arial';
    ctx.fillText(text,0,screen?h*.08:0,w*.92);
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  const surface=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
  surface.position.set(x,y,z);
  if(turf)surface.rotation.x=-Math.PI/2;
  else surface.rotation.y=yaw;
  root.add(surface);
}

// OSM plan location, elevations and 40-fold pattern from radial profiles of
// the 2018 USGS EPT returns (cloud9). Glazing and porticos are stylized.
// Reference for the concrete shell: https://www.loc.gov/resource/highsm.31473/
function coliseum(root) {
  const {box,quad,finish}=batch(root,'Hope Coliseum');
  const lamps=batch(root,'Entrance lighting',true);
  const polar=(a,r,y)=>[Math.sin(a)*r,y,Math.cos(a)*r];
  const folds=40, step=tau/folds;
  for(let i=0;i<folds;i++) {
    const mid=i*step, a=mid-step/2, b=mid+step/2;
    const band=(r,lo,hi,color)=>quad(polar(a,r,lo),polar(b,r,lo),polar(b,r,hi),polar(a,r,hi),color);
    band(59,-18,1,concrete);
    band(59,1,7,glass);
    band(60,7,7.5,steel);
    band(61,7.5,9,stone);
    for(const j of [a,mid])box(...polar(j,59,3.9),.32,6.1,1.3,steel,j);
    box(...polar(a,60,-3.5),1.28,25,2.9,stone,a);
    lamps.box(...polar(mid,59.2,6.6),7.9,.23,1.5,'#ffd992',mid);
    // Fold valleys descend to the piers, with each ridge extending over the plaza.
    const roof=(angle,t,peak)=>polar(angle,11+(peak?51:46)*t,35-(peak?14.7:19.9)*t**2.13);
    for(const [left,right,high] of [[a,mid,false],[mid,b,true]]) {
      for(let k=0;k<7;k++) {
        const t=k/7, u=(k+1)/7;
        quad(roof(left,t,high),roof(right,t,!high),roof(right,u,!high),roof(left,u,high),
          high?'#dfdfdc':'#efeeea');
      }
      const l=roof(left,1,high),r=roof(right,1,!high);
      quad(l,r,polar(right,61,8.8),polar(left,61,8.8),high?'#b8b6b0':'#cdcac2');
      quad(l,r,[r[0],r[1]-.52,r[2]],[l[0],l[1]-.52,l[2]],'#f7f2df');
    }
    quad(polar(a,11,35),polar(b,11,35),polar(b,11,37.7),polar(a,11,37.7),steel);
    quad(polar(a,11,37.7),polar(b,11,37.7),polar(b,3,40.25),polar(a,3,40.25),'#e4e3df');
    quad(polar(a,3,40.25),polar(b,3,40.25),polar(b,.2,40.25),polar(a,.2,40.25),'#dcdbd6');
    if(i%10===2) {
      lamps.box(...polar(mid,61.4,5.72),14,.2,.42,'#ffe594',mid);
    }
  }
  // Entrance blocks and the dock, outlined on the 2026 orthophoto. They are not alike and not evenly spaced.
  for(const [outline,top,wall,cover] of annexes) {
    const ring=outline.map(([x,y])=>[x*.18-92.72,y*.18-89.31]);
    const area=ring.reduce((sum,[x,z],i)=>{const [u,v]=ring[(i+1)%ring.length];return sum+x*v-u*z;},0);
    if(area<0)ring.reverse();
    ring.forEach(([x,z],i)=>{
      const [u,v]=ring[(i+1)%ring.length],l=Math.hypot(u-x,v-z),yaw=-Math.atan2(v-z,u-x);
      quad([u,-9,v],[x,-9,z],[x,top,z],[u,top,v],wall);
      box((x+u)/2,top+.2,(z+v)/2,l+.3,.5,.4,stone,yaw);
    });
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(ring.map(([x,z])=>new T.Vector2(x,z)),[]))
      quad([ring[c][0],top,ring[c][1]],[ring[b][0],top,ring[b][1]],[ring[a][0],top,ring[a][1]],[ring[a][0],top,ring[a][1]],cover);
  }
  // Curved ticket canopy at the south-east doors, with the name on its face.
  for(let i=0;i<10;i++) {
    const a=.72+i*.052;
    quad(polar(a,62,4.6),polar(a+.052,62,4.6),polar(a+.052,70,5.3),polar(a,70,5.3),'#c4c1b7');
    quad(polar(a,70,4.9),polar(a+.052,70,4.9),polar(a+.052,62,4.2),polar(a,62,4.2),concrete);
    quad(polar(a,70,4.3),polar(a+.052,70,4.3),polar(a+.052,70,5.9),polar(a,70,5.9),navy);
    if(i%3===0)box(...polar(a+.026,68.5,0),.5,10,.5,stone,a);
  }
  paint(root,'HOPE COLISEUM',19,1.4,...polar(.98,70.7,5.1),.98);
  box(0,40.25,0,1,.12,1,steel);
  finish();
  return lamps.finish();
}

const info=[
  {
    id:'milan-puskar',name:'Mountaineer Field at Milan Puskar Stadium',zh:'米兰·普斯卡尔体育场',
    description:'This 60,000-seat football stadium opened in 1980. Find the press box above the west sideline and compare the two end-zone screens. The seating follows a laser survey; the interiors are left out. Two tunnels under the south corners lead from the field to the yards beside the Puskar Center.',
    descriptionZh:'这座可容纳 6 万人的美式橄榄球场于 1980 年启用。西侧看台上方是媒体席，南北端的大屏幕尺寸也不相同。看台按激光测量数据重建，包厢内部没有制作。南端两角的看台下各有一条通道，从球场通往 Puskar Center 两侧的院子。',
    url:'https://wvusports.com/facilities/milan-puskar-stadium/8',
  },{
    id:'hope-coliseum',name:'Hope Coliseum',zh:'西弗吉尼亚大学体育馆',alias:'WVU Coliseum',
    description:'Opened in 1970, the 14,000-seat WVU Coliseum is now called Hope Coliseum. Walk around the perimeter to see the folds of its concrete roof. The roof and entrances are stylized.',
    descriptionZh:'这座有 1.4 万个座位的体育馆于 1970 年开放，原名 WVU Coliseum，现名 Hope Coliseum。沿外墙绕行，可以看到混凝土屋顶的放射状折面。屋顶和入口经过简化。',
    url:'https://wvusports.com/facilities/hope-coliseum/584',
  }
];

function viewpoint(world,center,index) {
  for(const distance of (index?[106,94,121,80]:[44,34,20,5])) {
    for(let j=0;j<32;j++) {
      const a=(index?Math.PI/10:theta+.34)+j*tau/32;
      const x=center[0]+Math.sin(a)*distance,z=center[1]+Math.cos(a)*distance;
      if(world.canStand(x,z))return {...info[index],x,z,yaw:Math.atan2(center[0]-x,z-center[1]),
        kind:'outdoor',radius:5};
    }
  }
}

export function createArenas(scene,region,world) {
  const skip=new Set(), places=[], groups=[];
  for(const [index,id] of ['relation_8555343','way_96974711'].entries()) {
    if(!region.buildings.some(b=>b.id===id))continue;
    const center=index?dome:field;
    const root=new T.Group();
    root.name=info[index].id;
    root.position.set(center[0],world.heightAt(...center),center[1]);
    if(index===0)root.rotation.y=theta;
    const ground=(x,z)=>world.heightAt(...toWorld([x,z]))-root.position.y;
    const lamps=index?coliseum(root):stadium(root,{batch,paint},ground);
    if(!index){gatesAndTunnels(root,{batch,paint},ground);concourse66(root,{batch,paint},ground);}
    groups.push({root,lamps});
    scene.add(root);
    skip.add(id);
    const point=viewpoint(world,center,index);
    if(point)places.push({...point,footprintId:id});
  }
  return {
    skip,places,blockers:skip.has('relation_8555343')?arenaObstacles():[],
    update(eye,night=0) {
      for(const {root,lamps} of groups) {
        const dx=root.position.x-eye.x,dz=root.position.z-eye.z;
        root.visible=dx*dx+dz*dz<sight.landmark**2;
        if(root.visible)lamps.material.color.setScalar(.45+night*.92);
      }
    },
  };
}
