import {sight} from './params/lens.js';
import * as T from './vendor/three.module.min.js';
import {bridge} from './params/crossing.js';

// The former OSM envelope way_1293330597 is replaced by a hollow walkway.
// The short station landing is a visual connection, outside the walking range.
const A=bridge.a,B=bridge.b,station=[-1565.4,-1312.19];
const length=Math.hypot(B[0]-A[0],B[1]-A[1]),level=bridge.level;
const steel=0x75818b,silver=0xb8c0c0,ink=0x233444,pearl=0xe2e1d9,navy=0x112e51,gold=0xf5be42;
const both=[-1,1];

function texture(width,height,render) {
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  canvas.width=width; canvas.height=height;
  render(canvas.getContext('2d'));
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace; map.anisotropy=8;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  return map;
}

function terrazzo(){
  return texture(768,768,c=>{
    let seed=594;
    const random=()=>(seed=seed*16807%2147483647)/2147483647;
    c.fillStyle='#938f86';c.fillRect(0,0,768,768);
    for(let j=0;j<6;j++)for(let i=0;i<6;i++) {
      c.fillStyle='hsl(35 14% '+(70+random()*6)+'%)';
      c.fillRect(i*128+1,j*128+1,126,126);
    }
    for(let i=0;i<36000;i++){
      c.fillStyle=i%2?'#534b4640':'#fffdf36b';
      c.fillRect(random()*768,random()*768,random()*2.7+.4,random()*2+.6);
    }
    for(const x of [0,1]) {
      c.fillStyle='#2d4256';c.fillRect(x?685:0,0,83,768);
      c.fillStyle='#d9b264';c.fillRect(x?674:87,0,7,768);
    }
  });
}

function destination(isStation) {
  return texture(1024,192,c=>{
    c.fillStyle='#0b2947';c.fillRect(0,0,1024,192);
    c.fillStyle='#f9bd39';c.fillRect(0,179,1024,10);
    c.fillRect(22,17,149,147);
    c.fillStyle='#0b2947';c.font='bold 95px Arial';
    c.textAlign='center';c.textBaseline='middle';
    c.fillText(isStation?'PRT':'5',96,96,132);
    c.fillStyle='#fff';c.textAlign='left';c.font='bold 73px Arial';
    c.fillText(isStation?'Engineering PRT':'Evansdale Crossing',202,66,782);
    c.fillStyle='#c9dbeb';c.font='bold 39px Arial';
    c.fillText(isStation?'Station access   /   Stairs':'Fifth floor   /   Level 5',206,136,782);
  });
}

export function buildSkybridge(scene) {
  const group=new T.Group();
  group.name='Evansdale skybridge';
  group.position.set(A[0],level,A[1]);
  group.rotation.y=-Math.atan2(B[0]-A[0],A[1]-B[1]);
  scene.add(group);
  const floorMap=terrazzo();
  const floor=new T.MeshLambertMaterial({map:floorMap,color:floorMap?0xffffff:0xbeb8aa});
  const metal=new T.MeshLambertMaterial();
  const lit=new T.MeshLambertMaterial({color:0xfffcf3,emissive:0xfff3d9,emissiveIntensity:.43});
  const glass=new T.MeshBasicMaterial({color:0x93b8cd,opacity:.114,transparent:true,
    depthWrite:false,side:T.DoubleSide,forceSinglePass:true});
  const boards=[false,true].map(flag=>{
    const map=destination(flag);
    return new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.23});
  });
  const tile=new T.BoxGeometry(), tube=new T.CylinderGeometry(1,1,1,12);
  function hall(parent,start,end,bays,main) {
    const set=new Map(), temp=new T.Object3D();
    let sy=1;
    function item(x,y,d,w,h,depth,color,material=metal,geometry=tile,slope=0) {
      const key=geometry===tube?tube:material;
      if(!set.has(key))set.set(key,{geometry,material,items:[]});
      if(main&&sy===1&&!slope&&geometry===tile){
        if(y>2.7&&Math.abs(x)<1.1){
          y=bridge.roof(d)-level-(material===lit?.174:.135);
          h=Math.min(.034,h);
        }else if(Math.abs(x)>1.1){
          const cut=Math.max(0,y+h/2-bridge.rim(d-depth/2)+level+.012);
          if(cut>=h)return;
          y-=cut/2;h-=cut;
        }
      }
      temp.position.set(x,y*sy,-d);
      temp.rotation.set(geometry===tube?Math.PI/2:0,0,0);
      temp.scale.set(w,h*sy,depth);
      temp.updateMatrix();
      if(slope)temp.matrix.elements[9]=-slope*depth;
      set.get(key).items.push([temp.matrix.clone(),new T.Color(color)]);
    }
    const mid=(start+end)/2, span=end-start, pitch=span/bays;
    const plane=new T.PlaneGeometry(3.22,span);
    const uv=plane.getAttribute('uv');
    for(let j=0;j<uv.count;j++)uv.setY(j,uv.getY(j)*span/3.22);
    const walk=new T.Mesh(plane,floor);
    walk.rotation.x=-Math.PI/2;walk.position.set(0,0,-mid);
    walk.receiveShadow=true; walk.name='Terrazzo floor';parent.add(walk);
    item(0,-.166,mid,3.496,.308,span,steel);
    if(main){
      parent.scale.x=bridge.width/3.681;
      function slab(x,w,h,a,b,f){
        item(x,f((a+b)/2)-level-h/2,(a+b)/2,w,h,b-a,steel,metal,tile,(f(b)-f(a))/(b-a));
      }
      slab(0,3.681,.108,start,5.82,bridge.roof);
      slab(0,3.681,.108,5.82,end,bridge.roof);
      for(const s of both)slab(s*1.49,.701,.74,start,end,bridge.rim);
    }else{
      item(0,3.091,mid,3.681,.178,span,steel);
      item(0,2.979,mid,3.324,.063,span,pearl);
    }
    for(const side of both) {
      item(side*1.611,1.573,mid,.018,2.719,span,0xffffff,glass);
      item(side*1.654,.111,mid,.195,.222,span,ink);
      item(side*1.693,-.16,mid,.182,.302,span,silver);
      item(side*1.674,2.856,mid,.249,.258,span,ink);
      item(side*1.611,2.32,mid,.105,.066,span,steel);
      item(side*1.647,1.081,mid,.093,.062,span,steel);
      item(side*1.407,1.023,mid,.037,span,.037,silver,metal,tube);
      item(side*.854,2.918,mid,.211,.074,span,silver);
      item(side*.336,2.944,mid,.019,.023,span,steel);
      for(let i=0;i<=bays;i++){
        const d=start+pitch*i;
        item(1.619*side,1.493,d,.139,2.97,.104,steel);
        item(1.549*side,1.483,d,.027,2.933,.079,silver);
        if(i%3===0||i===bays) {
          item(side*1.753,1.442,d,.172,3.22,.139,ink);
          item(side*1.851,1.442,d,.033,3.18,.194,steel);
        }
        item(side*1.496,.952,d,.217,.048,.052,ink);
        item(side*1.414,.997,d,.043,.079,.043,silver);
        if(i===bays)continue;
        item(side*.854,2.871,d+pitch/2,.145,.039,pitch-.115,0xffffff,lit);
        // A narrow band of glazing markers leaves the passenger sightline clear.
        if(main)for(let k=0;k<8;k++)item(side*1.598,1.175,d+pitch*(k+.5)/8,.008,.022,.052,pearl);
      }
    }
    for(let i=0;i<=bays;i++){
      const d=start+i*pitch;
      item(0,2.944,d,3.146,.017,.024,steel);
      if(i%3===0){
        item(0,2.866,d,3.181,.129,.147,silver);
        item(0,-.346,d,3.561,.114,.213,ink);
      }
    }
    function portal(d,isStation) {
      // At A the player looks along +Z, at B along -Z.
      sy=(bridge.roof(d)-level-.16)/2.99;
      const front=isStation?1:-1;
      item(0,2.638,d,3.269,.564,.21,ink);
      item(0,2.629,d+front*.11,2.735,.505,.029,navy);
      const panel=new T.Mesh(new T.PlaneGeometry(2.61,.482),boards[Number(isStation)]);
      panel.name=isStation?'Engineering PRT':'Evansdale Crossing · Fifth floor';
      panel.position.set(0,2.627*sy,-d-front*.129);
      panel.scale.y=sy;
      panel.rotation.y=isStation?Math.PI:0;
      parent.add(panel);
      for(const side of both) {
        item(side*1.284,1.18,d,.607,2.36,.221,silver);
        item(side*1.28,1.42,d+front*.118,.454,1.449,.017,navy);
        item(side*1.28,1.963,d+front*.134,.459,.073,.017,gold);
        item(side*.496,1.161,d,.938,2.254,.016,0xffffff,glass);
        item(side*.974,1.174,d,.087,2.356,.172,ink);
        item(side*.026,1.174,d,.044,2.356,.097,steel);
        for(const y of [.162,1.014,2.284])item(side*.502,y,d,.939,y===.162?.295:.094,.1,silver);
        item(side*.508,1.048,d+front*.087,.688,.049,.066,ink);
        for(const x of [.182,.836])item(side*x,1.046,d+front*.061,.047,.101,.084,steel);
      }
      item(0,.012,d,2.127,.021,.342,silver);
      sy=1;
    }
    if(main){
      portal(.45,true);
      portal(length-1,false);
      // Opaque return walls at the existing building hide the solid host facade.
      item(0,1.31,length-.646,3.312,2.64,.065,0x294150);
      for(const side of both)item(side*.46,1.83,length-.694,.652,.054,.029,0xffffff,lit);
    }else {
      item(0,1.476,start,3.38,2.985,.154,steel);
      for(const s of both) {
        item(s*.486,1.219,start+.115,.933,2.39,.131,navy);
        item(s*.486,1.636,start+.198,.717,1.21,.039,0x536c7a);
        item(s*1.642,-.484,start+2.028,.283,.554,4.034,steel);
      }
    }
    for(const {geometry,material,items} of set.values()){
      const mesh=new T.InstancedMesh(geometry,material,items.length);
      mesh.name=material===glass?'Clear glazing':material===lit?'Ceiling strips':geometry===tube?'Handrails':'Framing';
      mesh.castShadow=mesh.receiveShadow=material===metal;
      items.forEach(([m,tint],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,tint);});
      parent.add(mesh);
    }
  }
  hall(group,-.27,length+1.036,14,true);
  const extension=new T.Group();
  extension.name='Engineering station landing';
  extension.rotation.y=-Math.atan2(A[0]-station[0],station[1]-A[1])-group.rotation.y;
  extension.position.y=.012;
  group.add(extension);
  hall(extension,-14.54,0,8,false);
  return (eye,night=0)=>{
    group.visible=(eye.x+1547)**2+(eye.z+1332)**2<sight.minor**2;
    const n=T.MathUtils.clamp(night,0,1);
    lit.emissiveIntensity=.43+n*1.014;
    floor.emissive.setHex(0xffebd0);
    floor.emissiveIntensity=n*.082;
    for(const m of boards)m.emissiveIntensity=.23+n*.827;
  };
}

