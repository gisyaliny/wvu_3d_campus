import {sight} from './params/lens.js';
import * as T from './vendor/three.module.min.js';

// OSM way 242314749, the field inside relation 8555343, and the measured
// centre of way 96974711. X runs across the field and Z towards the south end.
const field = [-25.256,-1664.867], dome = [-2287.28,-1550.69];
const theta = Math.atan2(53.953,99.179), c = Math.cos(theta), s = Math.sin(theta);
const fieldPoint = ([x,z]) => [field[0]+x*c+z*s,field[1]-x*s+z*c];
const both = [-1,1], tau=Math.PI*2;
const concrete='#baa98e', stone='#ded8c6', steel='#53626c', blue='#10395e';
// Pixels of the 1000 px sheet round the dome (0.18 m each): outline, roof level, wall, roof.
const annexes=[
  [[[485,855],[485,918],[568,915],[572,880],[600,905],[655,888],[642,855],[675,858],[730,830],[708,788],[600,820]],4.6,'#ddd8c8','#6d645d'],
  [[[118,518],[118,580],[150,598],[150,612],[122,618],[130,680],[160,672],[178,705],[150,716],[190,778],[245,738],[215,640],[180,518]],4.6,'#ddd8c8','#6d645d'],
  [[[782,303],[800,297],[842,368],[826,382],[850,378],[872,440],[850,447],[852,462],[880,458],[880,545],[838,550],[828,430],[790,340]],4.6,'#ddd8c8','#6d645d'],
  [[[230,180],[352,110],[462,78],[470,195],[400,205],[335,235],[290,280],[245,310],[187,238]],4.2,'#8c5a45','#3d4249'],
];
const navy='#082b4c', gold='#ffc629', glass='#3e6779', brick='#905139';
const standX = z => 42 - .0028*z*z;

// The real stand footprint has an inner ring. Leave the field, plus the
// corner approaches, open instead of treating that outline as one solid lot.
export function arenaObstacles() {
  const rings = [];
  for(const side of both) {
    const pts = [-65,-32,0,32,65].map(z=>[side*standX(z),z]);
    pts.push([side*84,80],[side*98,46],[side*105,0],[side*98,-46],[side*84,-80]);
    rings.push(pts);
  }
  rings.push([[-25,-68],[25,-68],[26,-112],[-25,-112]]);
  rings.push([[-27,86],[27,86],[34,151],[-32,151]]);
  return rings.map((ring,i)=>({id:'stand-'+i,ring:ring.map(fieldPoint)}));
}

// One static mesh per structure, plus separate emissive surfaces for night.
function batch(root, name, luminous=false) {
  const vertices=[], colors=[], normals=[], indices=[];
  const origin = new T.Vector3(), rgb = new T.Color(), n = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3();
  function quad(p,q,r,u,color) {
    const i=vertices.length/3;
    origin.fromArray(p);
    n.crossVectors(a.fromArray(q).sub(origin),b.fromArray(r).sub(origin)).normalize();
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
function paint(root,text,w,h,x,y,z,yaw=0,background=navy,ink=gold) {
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
    ctx.fillRect(-27.4,-60.7,54.8,121.4);
    for(let j=-50;j<50;j+=5) {
      ctx.fillStyle=j%10?'#39804b':'#367748';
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
    ctx.fillStyle=navy;
    ctx.beginPath();ctx.arc(0,0,6,0,tau);ctx.fill();
    ctx.strokeStyle=gold;ctx.lineWidth=.2;ctx.stroke();
    ctx.rotate(-Math.PI/2);
    ctx.fillStyle=gold;ctx.font='900 4px Arial';
    ctx.fillText('WVU',0,0,10);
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

function stadium(root) {
  const {box,quad,finish}=batch(root,'Milan Puskar Stadium');
  const light=batch(root,'Field lights',true);
  box(0,-.18,0,61,.4,120,'#3c814b');
  paint(root,null,60,119,0,.08,0,0,'#39804b');
  // Curved east and west sideline stands, with radial aisles and two tiers.
  for(const side of both) {
    for(const tier of [0,1]) {
      const start=tier?29:0, y=tier?16:1.2, rows=tier?31:33;
      const rise=tier?.45:.37, run=tier?.94:.83;
      const seat=(j,i,height) => {
        const z=(j-7)*(9.24+(start+i*run)*.039);
        return [side*(standX(z)+start+i*run),height,z];
      };
      for(let j=0;j<14;j++) {
        const fascia=(lo,hi,color)=>quad(seat(j,0,lo),seat(j+1,0,lo),
          seat(j+1,0,hi),seat(j,0,hi),color);
        fascia(tier?12:-2,y-.55,blue);
        fascia(y-.55,y-rise,gold);
        for(let i=0;i<rows;i++) {
          const h=y+i*rise;
          const color=i%4===0?'#a3b3bb':'#708aa0';
          quad(seat(j,i,h),seat(j+1,i,h),seat(j+1,i+1,h),seat(j,i+1,h),color);
          quad(seat(j,i,h-rise),seat(j+1,i,h-rise),seat(j+1,i,h),seat(j,i,h),i%8===0?navy:steel);
        }
        const top=y+rows*rise;
        const panel=(lo,hi,color)=>quad(seat(j,rows,lo),seat(j+1,rows,lo),
          seat(j+1,rows,hi),seat(j,rows,hi),color);
        panel(-16,top-2,tier?brick:concrete);
        panel(top-2,top,blue);
        panel(top,top+.35,gold);
        quad(seat(j,0,y+.12),seat(j+.13,0,y+.12),seat(j+.13,rows,top+.12),seat(j,rows,top+.12),stone);
        const [x,,z]=seat(j,rows,0);
        box(x,top/2-7,z,1.6,top+14,1.7,stone);
      }
      for (const j of [0,14])quad(seat(j,0,-12),seat(j,rows,-12),
        seat(j,rows,y+rows*rise),seat(j,0,y),concrete);
    }
    // Regulation goalposts. The upright spacing is 18 ft 6 in.
    const z=side*54.864;
    box(0,1.47,z+side*1.3,.23,3,.23,gold);
    box(0,3.08,z+side*.65,.19,.19,1.54,gold);
    box(0,3.08,z,5.82,.17,.17,gold);
    box(0,.94,z+side*1.3,.47,1.87,.47,navy);
    for(const d of both) {
      box(d*2.82,7.64,z,.14,9.2,.14,gold);
      box(d*2.82,12.3,z,.13,.4,.13,'#ef5b21');
      const x=side*78, rear=d*66;
      box(x,13,rear,1.2,57,1.2,steel);
      box(x,42,rear,1.6,4,14,steel);
      for(let k=-5;k<=5;k++)for(let j=0;j<3;j++)
        light.box(x-side*.86,40.9+j*1.13,rear+k*1.18,.28,.89,.93,'#fff8ce');
    }
    // End-zone suites and video boards. North and south have different spans.
    const north=side<0, edge=north?-69:87, face=north?0:Math.PI;
    const w=north?29.6:40.84, h=north?11.34:13.41;
    box(0,-1,edge+side*18.6,51,24,36,brick);
    for(let j=0;j<2;j++) {
      box(0,4+j*4,edge,51,3,1.8,glass);
      box(0,5.8+j*4,edge,51,.66,2.1,stone);
    }
    for(let i=-24;i<=24;i+=3)box(i,5.4,edge,.27,10,2.14,stone);
    box(0,11.3,edge+side*17.8,53,.72,39,stone);
    box(0,16+h/2,edge,w+1,h+1,1.4,navy);
    for(const d of both)box(d*w*.38,13.8,edge,.9,5,1,steel);
    paint(root,north?'WEST VIRGINIA':'MOUNTAINEERS',w,h,0,16+h/2,edge-side*.74,face);
  }
  // Press galleries on the west side and the south athletic facility.
  box(-100,31,-4,12,11,61,stone);
  for(let i=0;i<3;i++)box(-94,28.5+i*3.2,-4,1.4,2.4,60,glass);
  box(-100,37,-4,16,1,65,blue);
  box(1,0,133,65,25,37,brick);
  box(1,12.7,133,67,1.3,38,stone);
  box(1,7,151,61,3.7,1.7,glass);
  paint(root,'MILAN PUSKAR STADIUM',44,3.4,1,7,152);
  finish();
  return light.finish();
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
    description:'This 60,000-seat football stadium opened in 1980. Find the press box above the west sideline and compare the two end-zone screens. The stands and suites are simplified.',
    descriptionZh:'这座可容纳 6 万人的美式橄榄球场于 1980 年启用。西侧看台上方是媒体席，南北端的大屏幕尺寸也不相同。游戏简化了看台与包厢的结构。',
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
    const lamps=index?coliseum(root):stadium(root);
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
