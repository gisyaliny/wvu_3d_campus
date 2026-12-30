import {campusPerson} from './people30.js';
import * as T from './vendor/three.module.min.js';
import {makeBenches} from './bench23.js';
import {buildGilligShuttle} from './shuttle-model.js';

const navy=0x15304d, brass=0xffbc2e, cream=0xfff5db, iron=0x2a3039;
const teal=0x0eaaac;
const palettes=[
  [0xcb936f,0x402f26,0x829eac,0x303f52,0xc57735],
  [0x905d49,0x251c19,0x924948,0x4d453e,0x467b75],
  [0xe5bd9e,0x79513b,0x2d4d68,0xaa966f,0xc69e55],
  [0xbf896f,0x2f231f,0x3b6a61,0x303339,0xb9b29e],
  [0xdfb795,0x412d28,0xc39651,0x354656,0x345071],
  [0x804f3d,0x251c1b,0xd6c9b3,0x596881,0x893b48],
  [0xe6b08c,0xaf7946,0x795572,0x424859,0x9eb1ae],
  [0xaa7459,0x433129,0x3e6388,0x33383b,0xcd9a95],
];

// Elliptic sections keep the shoulder line, jaw, cloth folds and ankle
// taper on the same draw call. Baked shading darkens the seams and hems.
function profile(sections,cloth=false) {
  const points=[], colors=[], indices=[], n=14;
  for(const [y,w,d,z,shade] of sections) {
    const k=points.length/3;
    for(let j=0;j<n;j++) {
      const angle=j*2*Math.PI/n;
      const crease=cloth ? Math.sin(5*angle+13*y)*.026 : 0;
      const factor=shade*(1+crease*2);
      points.push(Math.sin(angle)*w*(1+crease),y,z+Math.cos(angle)*d*(1+crease));
      colors.push(factor,factor,factor);
      if(!k) continue;
      const a=k+j,b=k+(j+1)%n;
      indices.push(a-n,b-n,a,b-n,b,a);
    }
  }
  const geometry=new T.BufferGeometry().setIndex(indices);
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  return geometry;
}

function clothing() {
  return [
    profile([[-.062,.01,.01,0,.48],[-.049,.195,.14,0,.63],[-.01,.19,.133,0,.77],
      [.025,.172,.125,0,.7],[.058,.189,.134,-.004,1],[.088,.176,.127,.001,.78],
      [.12,.182,.137,-.004,.98],[.2,.165,.122,0,.93],[.337,.202,.134,-.013,1],
      [.424,.214,.117,-.018,.98],[.474,.189,.098,-.013,.98],
      [.51,.116,.082,-.012,.82],[.518,.058,.064,-.01,.65]],true),
    profile([[-.136,.031,.04,-.058,.66],[-.119,.061,.064,-.039,.82],
      [-.081,.08,.083,-.027,.97],[-.033,.098,.101,-.02,.99],
      [.012,.101,.106,-.018,1],[.051,.097,.108,-.013,.9],
      [.096,.08,.086,-.004,.79],[.128,.049,.06,0,.75]]),
    profile([[-.52,.71,.78,0,.76],[-.44,.78,.79,0,.87],[-.36,.77,.85,0,1],
      [-.21,.77,.88,0,.93],[.11,.97,1,0,.97],[.4,1,1.08,0,.82],[.52,.87,.87,0,.61]],true),
    profile([[-.52,.56,.63,0,.55],[-.47,.68,.7,0,1],[-.42,.66,.66,0,.86],
      [-.365,.74,.76,0,1],[-.19,.68,.73,0,.88],[.14,.85,.95,0,.97],
      [.337,.98,1,0,.99],[.415,.94,.96,0,.82],[.52,.88,.92,0,.94]],true),
  ];
}

// Batch the whole animated crowd by primitive, including clothes, bags and
// articulated limbs. Changing the number of people never adds draw calls.
function batch(parent,n,dynamic=false) {
  const material=new T.MeshLambertMaterial({flatShading:true});
  const smooth=new T.MeshLambertMaterial();
  const fabric=new T.MeshLambertMaterial({vertexColors:true});
  const parts=[new T.BoxGeometry(),new T.IcosahedronGeometry(1,0),
    new T.CylinderGeometry(.83,1,1,8),new T.SphereGeometry(1,9,6),...(dynamic?clothing():[])].map((geo,i)=>{
      const mesh=new T.InstancedMesh(geo,i>=4?fabric:i===3?smooth:material,i>=4?n/5:n);
      mesh.castShadow=true;
      mesh.count=0;
      if(dynamic) {
        mesh.frustumCulled=false;
        mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      }
      parent.add(mesh);
      return mesh;
    });
  const base=new T.Object3D(), obj=new T.Object3D(), tint=new T.Color();
  const up=new T.Vector3(0,1,0), vector=new T.Vector3();
  function start(){for(const mesh of parts) mesh.count=0;}
  function at(x,y,z,yaw,size=1){
    base.position.set(x,y,z);base.rotation.y=-yaw;base.scale.setScalar(size);base.updateMatrix();
  }
  function add(type,color,x,y,z,w,h,d) {
    const mesh=parts[type], i=mesh.count++;
    obj.position.set(x,y,z);
    obj.scale.set(w,h,d);
    obj.updateMatrix();
    obj.matrix.premultiply(base.matrix);
    mesh.setMatrixAt(i,obj.matrix);
    mesh.setColorAt(i,tint.set(color));
  }
  function box(color,x,y,z,w,h,d,tilt=0) {
    obj.rotation.set(tilt,0,0);
    add(0,color,x,y,z,w,h,d);
  }
  function oval(color,x,y,z,w,h,d) {
    obj.rotation.set(0,0,0);
    add(1,color,x,y,z,w,h,d);
  }
  function soft(color,x,y,z,w,h,d) {
    obj.rotation.set(0,0,0);
    add(3,color,x,y,z,w,h,d);
  }
  function rod(color,x,y,z,u,v,t,r,type=2) {
    if(type>=6) vector.set(x-u,y-v,z-t);
    else vector.set(u-x,v-y,t-z);
    const len=vector.length();
    obj.quaternion.setFromUnitVectors(up,vector.normalize());
    add(type,color,(x+u)/2,(y+v)/2,(z+t)/2,r,len,r);
  }
  function shaped(type,color,x,y,z,width=1,tilt=0) {
    obj.rotation.set(tilt,0,0);
    add(type,color,x,y,z,width,1,1);
  }
  function finish(){
    for(const mesh of parts) {
      // The batch is sized for the whole campus, but only nearby students
      // are drawn. Send exactly the occupied range to the GPU each frame.
      if (!mesh.count) continue;
      for (const attr of [mesh.instanceMatrix,mesh.instanceColor]) {
        if (dynamic) {
          attr.clearUpdateRanges();
          attr.addUpdateRange(0,mesh.count*attr.itemSize);
        }
        attr.needsUpdate=true;
      }
    }
  }
  at(0,0,0,0);
  return {start,at,box,oval,soft,rod,shaped,finish};
}

export function students(scene,n) {
  const kit=batch(scene,n*40,true);
  // Pool by appearance, so walkers can leave and return without retaining
  // a skeleton per person in the regional data set.
  const pool=new Map(),active=[];
  function start(){
    kit.start();
    for(const avatar of active)avatar.mesh.visible=false;
    active.length=0;
  }
  function borrow(a){
    const key=a.index%24;
    if(!pool.has(key))pool.set(key,[]);
    const group=pool.get(key);
    let avatar=group.find(p=>!p.mesh.visible);
    if(!avatar){avatar=campusPerson(scene,key,true);group.push(avatar)}
    const {mesh}=avatar;
    mesh.visible=true;mesh.position.set(a.x,a.y,a.z);mesh.rotation.y=-a.yaw;mesh.scale.setScalar(a.scale);
    active.push(avatar);
    return avatar;
  }
  const body=new T.Quaternion(),look=new T.Quaternion(),foot=new T.Quaternion(),angle=new T.Euler();
  const origin=new T.Vector3(),joint=new T.Vector3(),knee=new T.Vector3(),ankle=new T.Vector3();
  const shoulder=new T.Vector3(),elbow=new T.Vector3(),wrist=new T.Vector3();
  const {at,box,oval,soft,rod,shaped}=kit;
  function draw(a,t,near,detail,scan=detail){
    const [skin,hair,shirt,trousers,pack]=palettes[a.index%palettes.length];
    const type=a.index%5, relaxed=type===0||type===4;
    const walking=!a.paused && !!a.path;
    const phase=a.phase, sway=walking ? Math.sin(phase) : 0;
    const speaking=a.paused ? 0 : a.gesture||0;
    const breath=Math.sin(t*1.8+a.index);
    const hip=.918+(walking?.019*Math.cos(phase*2):.003*breath);
    const head=hip+.683, width=.915+.037*(a.index%4);
    const shape=near?soft:oval;
    const shift=walking ? .022*Math.cos(phase) : .028*Math.sin(.69*t+phase);
    const neckZ=walking?-.044:-.021;
    at(a.x,a.y,a.z,a.yaw,a.scale);
    const avatar=scan?borrow(a):null;
    if(avatar){
      const gaze=a.circle&&!a.paused?.145*Math.sin(1.18*t+phase):.06*sway;
      body.setFromEuler(angle.set(walking?-.05:-.012,.074*sway,0));
      look.setFromEuler(angle.set(a.circle?.045*Math.sin(t*4+phase):.015,-gaze,0));
      avatar.body(origin.set(shift,hip,0),body,look);
    }else if(near) {
      shaped(4,shirt,shift,hip,0,width,walking?-.063:-.012);
      soft(trousers,shift,hip-.013,0,.164*width,.09,.121);
      rod(skin,shift,hip+.48,neckZ+.011,shift,head-.048,neckZ,.061);
      rod(shirt,shift,hip+.49,neckZ+.018,shift,hip+.532,neckZ,.084);
      if(relaxed && detail){
        soft(shirt,shift,hip+.468,.067,.15,.077,.096);
        for(const s of [-1,1]) rod(cream,shift+.05*s,hip+.494,neckZ-.085,
          shift+.055*s,hip+.31,neckZ-.145,.004);
      }
      if(type!==4){
        soft(pack,shift,hip+.233,.166,.177,.245,.11);
        soft(pack,shift,hip+.17,.245,.132,.103,.053);
        if(detail) rod(navy,shift-.113,hip+.21,.274,shift+.112,hip+.21,.274,.006);
        if(detail) box(cream,shift+.081,hip+.196,.28,.009,.03,.005);
        if(detail) for(const s of [-1,1]){
          rod(pack,shift+.139*s,hip+.493,-.04,shift+.153*s,hip+.236,neckZ-.105,.023);
          rod(pack,shift+.139*s,hip+.493,-.04,shift+.134*s,hip+.372,.16,.023);
        }
      }
    } else {
      rod(shirt,shift,hip-.035,0,shift,hip+.47,neckZ,.19);
      oval(shirt,shift,hip+.427,neckZ,.225,.105,.127);
    }
    for(const side of [-1,1]) {
      const x=.087*side, dz=side*sway;
      const lift=walking?Math.max(0,side*Math.cos(phase))*.114:0;
      const footZ=walking?-.303*dz:side*(.036+.042*Math.sin(a.index));
      const footX=side*(walking?.082:.116);
      // A flexed knee advances while the heel rises, then extends on landing.
      const kneeZ=footZ*.49-.064-lift*.83;
      const kneeY=(hip+.1+lift)*.5-.016;
      if(!avatar){
        rod(trousers,shift+x,hip,0,x,kneeY,kneeZ,.091,near?6:2);
        rod(trousers,x,kneeY,kneeZ,footX,.092+lift,footZ,.077,near?7:2);
        const shoe=a.index%3===2?0x343131:0xd9d4c9;
        shape(shoe,footX,.067+lift,footZ-.044,.059,.055,.143);
        if(detail) {
          soft(0xb2aa95,footX,.032+lift,footZ-.046,.061,.023,.145);
          soft(trousers,x,kneeY,kneeZ,.067,.066,.07);
          soft(shoe,footX,.097+lift,footZ-.005,.057,.056,.083);
        }
      }
      const wave=side===1 && a.wave>0;
      const ready=a.index===0 && side===-1;
      const handTalk=side===(a.index%2?1:-1) ? speaking : 0;
      const swing=.08*Math.sin(t*5+phase)*handTalk;
      const shoulderX=shift+side*.195*width;
      const elbowX=shift+side*(wave?.39:.239+.048*handTalk);
      const elbowY=hip+(wave?.477:.136+.036*handTalk);
      const elbowZ=.137*dz+.021-.073*handTalk;
      const handX=wave?.39+.09*Math.cos(t*13):side*(.243-.103*handTalk)+swing;
      const handY=hip+(wave?.757:ready?.193:-.114+.37*handTalk+.05*Math.abs(sway))+swing;
      const handZ=wave?-.22:ready?-.252:.234*dz-.086-.213*handTalk;
      if(avatar){
        const male=[0,2,4].includes(a.index%6);
        shoulder.set(side*(male?.206:.174),male?.51:.453,.028).applyQuaternion(body).add(origin);
        elbow.set(elbowX,elbowY+(male?.074:.036),elbowZ);
        wrist.set(handX,handY,handZ).lerp(elbow,.22);
        foot.setFromEuler(angle.set(-lift*2.45,-side*.046,0));
        avatar.limb(side,joint.set(shift+x,hip,0),knee.set(x,kneeY,kneeZ),
          ankle.set(footX,.103+lift,footZ),foot,shoulder,elbow,wrist);
        continue;
      }
      rod(shirt,shoulderX,hip+.424,neckZ,elbowX,elbowY,elbowZ,.077,near?6:2);
      if(near){
        soft(shirt,shoulderX,hip+.422,neckZ,.079,.079,.083);
        soft(shirt,elbowX,elbowY,elbowZ,.064,.069,.063);
      }
      rod(type%2?skin:shirt,elbowX,elbowY,elbowZ,handX,handY,handZ,
        type%2?.054:.067,near?7:2);
      shape(skin,handX,handY-.013,handZ,.034,.067,.043);
      if(detail) soft(skin,handX-.025*side,handY,handZ-.022,.015,.034,.02);
    }

    if(avatar)return;
    // Turn the head independently. Speakers glance across the group and
    // listeners nod, keeping their feet planted throughout the conversation.
    const gaze=a.circle && !a.paused ? .145*Math.sin(1.18*t+phase) : .06*sway;
    const nod=a.circle?.008*Math.sin(t*4+phase):0;
    const c=Math.cos(a.yaw),s=Math.sin(a.yaw);
    at(a.x+(shift*c-neckZ*s)*a.scale,a.y+(head+nod)*a.scale,
      a.z+(neckZ*c+shift*s)*a.scale,a.yaw+gaze,a.scale);
    if(!near) {
      oval(skin,0,0,-.023,.112,.148,.114);
      oval(hair,0,.062,.01,.123,.124,.129);
      return;
    }
    shaped(5,skin,0,0,0);
    soft(hair,0,.068,.014,.111,.101,.119);
    soft(hair,0,.014,.067,.106,.106,.062);
    if(!detail){
      if(type===0||type===4)soft(type===0?pack:shirt,0,.111,0,.123,.093,.136);
      else if(type===3)soft(hair,0,-.072,.104,.117,.204,.059);
      else if(type===1)soft(hair,0,.12,.13,.083,.092,.088);
      return;
    }
    soft(skin,0,-.031,-.12,.014,.022,.017);
    for(const side of [-1,1]){
      soft(hair,side*.041,-.003,-.116,.01,.006,.006);
      soft(skin,.098*side,-.028,-.003,.016,.028,.02);
      rod(0x763d36,0,-.071,-.116,side*.024,-.066,-.114,.0035);
      rod(hair,side*.02,.017,-.122,side*.06,.018,-.106,.0035);
      soft(hair,.097*side,.035,-.007,.019,.044,.047);
    }
    if(type===0) {
      soft(pack,0,.093,-.009,.126,.093,.143);
      soft(pack,0,.058,-.123,.103,.011,.106);
      soft(cream,0,.102,-.151,.017,.019,.005);
      soft(navy,0,.187,-.008,.009,.005,.009);
    } else if(type===1) {
      soft(hair,0,.016,.103,.113,.119,.092);
      soft(hair,0,.131,.119,.082,.095,.087);
    } else if(type===2) {
      for(let i=0;i<11;i++){
        soft(hair,.079*Math.cos(i*.57),.092+.016*Math.cos(i*4),.081*Math.sin(i*.57),.052,.062,.053);
      }
      for (const side of [-1,1]) soft(0x242328,side*.044,-.002,-.121,.042,.031,.007);
      rod(iron,-.014,.003,-.12,.014,.003,-.12,.005);
    } else if(type===3) {
      for(let i=-3;i<=3;i++) {
        soft(hair,.034*i,-.094+.022*Math.cos(i),.111-.006*i*i,.038,.196,.047);
      }
    } else {
      soft(shirt,0,.103,.007,.122,.118,.134);
      soft(cream,0,.212,.016,.038,.041,.038);
    }
  }
  return {...kit,start,draw};
}

export function fixtures(scene,world,benches,stops,low=false) {
  makeBenches(scene,benches.map(({x,z,yaw})=>[x,world.heightAt(x,z),z,Math.PI-yaw,2,.49,.54]),
    world.heightAt,low);
  if(!stops.length)return;
  // Eleven boxes per sign, plus the post in its own instance buffer.
  const {at,box,rod,finish}=batch(scene,stops.length*11);
  for(const s of stops) {
    at(s.x,world.heightAt(s.x,s.z),s.z,s.yaw);
    const accent=s.accent ?? (s.line?teal:brass);
    if(s.destination){
      const h=.27+.153*s.calls.length;
      rod(0x77838a,0,-.12,0,0,2.57,0,.031);
      rod(iron,0,0,0,0,.13,0,.069);
      box(cream,0,2.61-h/2,0,.562,h+.022,.043);
      box(iron,0,1.47,0,.253,.374,.066);
      box(cream,0,1.47,0,.228,.351,.069);
      for(let i=0;i<5;i++)box(i?iron:accent,0,1.59-i*.053,0,.19,i?.008:.04,.073);
      continue;
    }
    rod(iron,0,-.12,0,0,2.92,0,.055);
    box(navy,0,2.513,0,.787,.909,.093);
    box(accent,0,2.163,0,.787,.181,.116);
    box(cream,0,2.603,0,.51,.408,.115);
    box(navy,0,2.655,0,.43,.169,.121);
    for(const i of [-1,1]) box(cream,i*.147,2.397,0,.061,.147,.115);
    box(cream,0,1.47,0,.32,.52,.102);
    for(let i=0;i<4;i++) box(i?navy:accent,0,1.63-i*.083,0,.233,.026,.119);
  }
  finish();
  if(typeof document!=='undefined' && stops.some(s=>s.destination))platformLabels(scene,stops,world);
}

// One texture and one draw call for both faces of every regional route sign.
function platformLabels(scene,stops,world){
  const canvas=document.createElement('canvas');
  const columns=6;
  canvas.width=512*columns;
  canvas.height=672*Math.ceil(stops.length/columns);
  const ctx=canvas.getContext('2d'),positions=[],uv=[];
  stops.forEach((s,i)=>{
    const left=(i%columns)*512,top=Math.floor(i/columns)*672;
    const H=248+140*s.calls.length,height=.27+.153*s.calls.length;
    ctx.fillStyle='#0a4039';ctx.fillRect(left,top,512,H);
    ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='bold 58px sans-serif';ctx.fillText('BUS STOP',left+256,top+60);
    ctx.font='bold 44px sans-serif';ctx.fillText(s.name,left+256,top+159,465);
    s.calls.forEach((call,j)=>{
      const row=top+230+j*140;
      ctx.fillStyle='#fff';ctx.fillRect(left+7,row,498,130);
      ctx.fillStyle=call.accent;ctx.fillRect(left+14,row+7,123,116);
      ctx.fillStyle='#11273b';ctx.font='bold 79px monospace';
      ctx.fillText(call.number,left+75,row+65);
      ctx.font='bold 42px sans-serif';ctx.fillText(call.destination.toUpperCase(),left+320,row+65,348);
    });
    const c=Math.cos(s.yaw),t=Math.sin(s.yaw),h=world.heightAt(s.x,s.z)+2.61-height/2;
    for(const side of [-1,1]){
      for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
        const x=(u-.5)*.54*side,z=.025*side;
        positions.push(s.x+c*x-t*z,h+(v-.5)*height,s.z+t*x+c*z);
        uv.push((left+2+508*u)/canvas.width,1-(top+2+(H-4)*(1-v))/canvas.height);
      }
    }
  });
  const g=new T.BufferGeometry(),map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  scene.add(new T.Mesh(g,new T.MeshBasicMaterial({map})));
}

export function shuttle(scene, line = 0, spec = null) {
  return buildGilligShuttle(scene, line, spec);
}
