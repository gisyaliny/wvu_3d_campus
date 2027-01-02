// Ballpark in Granville (params/ballpark69.js): painted field, seating bowl under its roof, padded walls, scoreboard, masts.
import * as T from './vendor/three.module.min.js';
import {solid62} from './evansdale62.js';
import {masonry} from './corner68.js';
import {paint} from './arenas.js';
import {parts,flying} from './flying69.js';
import {field,F69,track,turf,silhouette,logo69,seatFront,seatBack,bowl,canopy69 as C,fence,fenceHigh,dugouts,scoreboard,batterEye,marks,masts,home,aisles,net69} from './params/ballpark69.js';

const navy=0x1b2f5c,concrete=0xb9b5aa,steel=0x8b9399,yellow=0xe3b62b,brick=0x9a6350,mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t);

/** The field from above: red track, turf, clay, chalk and logos on one canvas. */
function fieldMap(low){
  const x0=-3586,z0=-990,w=121,h=130,k=low?8:17,canvas=document.createElement('canvas');canvas.width=w*k;canvas.height=h*k;
  const c=canvas.getContext('2d');c.scale(k,k);c.translate(-x0,-z0);
  const shape=(pts,color)=>{c.beginPath();pts.forEach(p=>c.lineTo(...p));c.closePath();c.fillStyle=color;c.fill();},disc=([x,z],r,color)=>{c.beginPath();c.arc(x,z,r,0,7);c.fillStyle=color;c.fill();};
  c.fillStyle='#8d4038';c.fillRect(x0,z0,w,h);shape(turf,'#3f7a4a');
  c.save();c.beginPath();turf.forEach(p=>c.lineTo(...p));c.clip();
  const mound=F69(12.95,12.95);
  // Worn rings of the infield, lighter than the outfield.
  c.beginPath();c.arc(...mound,28.96,0,7);c.fillStyle='#477f4d';c.fill();
  for(let r=4;r<29;r+=3){c.beginPath();c.arc(...mound,r,0,7);c.strokeStyle=r%2?'#4c8652':'#437a49';c.lineWidth=1.5;c.stroke();}
  c.restore();
  c.lineWidth=.14;c.strokeStyle='#eeeee6';
  // Arc behind the infield, from line to line.
  {c.save();c.beginPath();[F69(0,0),F69(120,0),F69(120,120),F69(0,120)].forEach(p=>c.lineTo(...p));c.clip();c.beginPath();c.arc(...mound,28.96,0,7);c.stroke();c.restore();}
  const clay='#553530',cut=f=>[[22.1,-1.4],[28.5,-1.4],[28.5,4.9],[26.6,4.9]].map(([a,b])=>F69(...(f?[b,a]:[a,b])));
  shape(cut(0),clay);shape(cut(1),clay);shape([[28.6,28.6],[21.8,28.6],[24.4,24.4],[28.6,21.8]].map(p=>F69(...p)),clay);
  disc(home,3.96,clay);disc(mound,2.74,clay);
  const line=(...p)=>{c.beginPath();p.forEach(q=>c.lineTo(...F69(...q)));c.stroke();};
  line([1.3,0],[99.3,0]);line([0,1.3],[0,96]);line([27.43,5],[27.43,21.8]);line([5,27.43],[21.8,27.43]);
  c.beginPath();c.arc(...home,3.96,0,7);c.stroke();
  for(const s of [-1,1]){const box=[[-.95,.3],[.95,.3],[.95,1.5],[-.95,1.5]].map(([d,o])=>F69((d+s*o)*.7071,(d-s*o)*.7071));c.beginPath();box.forEach(p=>c.lineTo(...p));c.closePath();c.stroke();}
  for(const [a,b] of [[27.3,.1],[27.3,27.3],[.1,27.3]])shape([[a-.3,b-.3],[a+.3,b-.3],[a+.3,b+.3],[a-.3,b+.3]].map(p=>F69(...p)),'#f6f6f0');
  shape([[0,0],[.3,0],[.3,.3],[0,.3]].map(([a,b])=>F69(a,b)),'#f6f6f0');shape([[-.3,-.08],[.3,-.08],[.3,.08],[-.3,.08]].map(([a,b])=>[mound[0]+a,mound[1]+b]),'#f6f6f0');
  for(const f of [0,1])for(const q of [[[12,-5],[12,-6.6],[18,-6.6],[18,-5]]])line(...q.map(([a,b])=>f?[b,a]:[a,b]));
  shape(silhouette,'#1d2b55');
  // Upright for a viewer at home plate.
  {const [x,z]=logo69,l=Math.hypot(x-home[0],z-home[1]),u=[(x-home[0])/l,(z-home[1])/l],r=[-u[1],u[0]];for(const {ring} of parts)shape(ring.map(([a,b])=>[x+(r[0]*a+u[0]*b)*9,z+(r[1]*a+u[1]*b)*9]),'#dba63a');}
  const words=(t,[x,z],yaw,size)=>{c.save();c.translate(x,z);c.rotate(yaw);c.font=`bold ${size}px "Arial Narrow",Arial,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#d2a441';c.fillText(t,0,0);c.restore();};
  words('MOUNTAINEERS',[-3572.3,-977.2],-.78,1.5);words('WAGENER FIELD',[-3574.8,-957.5],Math.PI/2,1.5);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;map.flipY=false;
  return {map,uv:([x,z])=>[(x-x0)/w,(z-z0)/h]};
}

export function buildBallpark69(scene,world,{box,post,leaf},low){
  const g=world.groundAt,S=solid62(low),{quad,tube,extrude}=S,wall=masonry(scene,'Ballpark / brick');
  if(typeof document!=='undefined'){
    const {map,uv}=fieldMap(low),geo=new T.BufferGeometry(),pos=[],tex=[];
    for(const t of T.ShapeUtils.triangulateShape(track.map(p=>new T.Vector2(...p)),[])){
      const q=t.map(i=>track[i]),up=(q[1][1]-q[0][1])*(q[2][0]-q[0][0])-(q[1][0]-q[0][0])*(q[2][1]-q[0][1])>0;
      for(const p of up?q:q.reverse()){pos.push(p[0],field+.04,p[1]);tex.push(...uv(p));}
    }
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2));geo.computeVertexNormals();
    const m=new T.Mesh(geo,new T.MeshLambertMaterial({map,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));m.name='Ballpark / field';m.receiveShadow=true;scene.add(m);
  }
  // Treads and seats. Aisles run at every bend and through the middle of the long sides.
  {
    const {low:a,high:b,rows}=bowl,rise=(b-a)/(rows-1),seats=[],wide=low?1.15:.56;
    for(let i=1;i<seatFront.length;i++){
      const P=t=>mix(seatFront[i-1],seatBack[i-1],t),Q=t=>mix(seatFront[i],seatBack[i],t),cut=aisles(i);
      for(let r=0;r<rows;r++){
        const y=a+rise*r,[p,q,s,t]=[P(r/rows),Q(r/rows),Q((r+1)/rows),P((r+1)/rows)],v=([x,z],h)=>[x,h,z];
        quad(v(p,y),v(q,y),v(s,y),v(t,y),concrete);quad(v(p,y-rise-.1),v(q,y-rise-.1),v(q,y),v(p,y),0x9c988d);
        const c=mix(p,t,.62),d=mix(q,s,.62),l=Math.hypot(d[0]-c[0],d[1]-c[1]),n=Math.floor((l-1.3)/wide),yaw=-Math.atan2(d[1]-c[1],d[0]-c[0]);
        for(let k=0;k<n;k++){const u=(.65+(k+.5)*(l-1.3)/n)/l;if(!cut.some(w=>Math.abs(u-w)*l<.65))seats.push([...mix(c,d,u),y,yaw]);}
      }
    }
    for(const [i,j] of [[0,0],[6,6]]){const p=seatFront[i],q=seatBack[j];quad([p[0],354,p[1]],[q[0],354,q[1]],[q[0],b+.9,q[1]],[p[0],a+.9,p[1]],0xa39f94);}
    const back=new T.BoxGeometry(wide*.86,.46,.07);back.translate(0,.66,-.2);
    const seat=new T.BoxGeometry(wide*.86,.07,.42);seat.translate(0,.42,.02);
    const merged=new T.BufferGeometry();for(const key of ['position','normal']){const u=back.attributes[key].array,v=seat.attributes[key].array,o=new Float32Array(u.length+v.length);o.set(u);o.set(v,u.length);merged.setAttribute(key,new T.BufferAttribute(o,3));}
    merged.setIndex([...back.index.array,...[...seat.index.array].map(i=>i+back.attributes.position.count)]);
    const mesh=new T.InstancedMesh(merged,new T.MeshLambertMaterial({color:0x2c3f66}),seats.length),o=new T.Object3D();
    // The seat's front (+z) faces the field: right-hand side when walking from the south end round to the east end.
    seats.forEach(([x,z,y,yaw],i)=>{o.position.set(x,y,z);o.rotation.y=yaw;o.updateMatrix();mesh.setMatrixAt(i,o.matrix);});
    mesh.name='Ballpark / seats';mesh.receiveShadow=true;mesh.computeBoundingSphere();scene.add(mesh);
    // Rail along the concourse and padded wall in front of the first row.
    for(let i=1;i<seatBack.length;i++){const p=seatBack[i-1],q=seatBack[i],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.round(l/2);
      const open=[0,...aisles(i).map(w=>w*l),l];
      for(let k=0;k<n;k++){const c=mix(p,q,k/n),d=mix(p,q,(k+1)/n);if(open.some(w=>w>l*k/n-.8&&w<l*(k+1)/n+.8))continue;tube([c[0],362,c[1]],[c[0],363.35,c[1]],.025,0x23282d);for(const h of [362.85,363.35])tube([c[0],h,c[1]],[d[0],h,d[1]],.022,0x23282d);}}
  }
  // Padded walls with a yellow line; chalk-white distances.
  const pad=(p,q,h,cap=yellow)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),yaw=-Math.atan2(q[1]-p[1],q[0]-p[0]);box((p[0]+q[0])/2,field-.4+(h+.4)/2,(p[1]+q[1])/2,l+.12,h+.4,.22,navy,yaw);box((p[0]+q[0])/2,field+h+.03,(p[1]+q[1])/2,l+.12,.09,.24,cap,yaw);};
  fenceHigh.forEach((h,i)=>h&&pad(fence[i],fence[i+1],h));
  for(let i=1;i<seatFront.length;i++)pad(seatFront[i-1],seatFront[i],.95,0x26324a);
  pad(seatFront.at(-1),fence[0],1.3);pad(fence.at(-1),seatFront[0],1.3);
  for(const [t,[x,z]] of marks){const yaw=Math.atan2(home[0]-x,home[1]-z);
    // Lie flat on the nearest side of the fence.
    let best=[9,yaw];fence.slice(1).forEach((q,i)=>{const p=fence[i],l=Math.hypot(q[0]-p[0],q[1]-p[1]),d=Math.abs((x-p[0])*(q[1]-p[1])-(z-p[1])*(q[0]-p[0]))/l,a=-Math.atan2(q[1]-p[1],q[0]-p[0]),s=((x-p[0])*(q[0]-p[0])+(z-p[1])*(q[1]-p[1]))/l;if(s>-.5&&s<l+.5&&d<best[0])best=[d,Math.cos(a-yaw)>0?a:a+Math.PI];});
    paint(scene,t,2.1,1.05,x+Math.sin(best[1])*.3,field+1.25,z+Math.cos(best[1])*.3,best[1],'#1b2f5c','#f2f2ec');}
  for(const p of [F69(99.3,0),F69(0,96)])post(p[0],field+5,p[1],.07,10,yellow);
  // Net behind home plate: thin mesh between steel posts.
  {
    const pos=[],uv=[],y0=field+.95,y1=net69.top;let s=0;
    net69.line.forEach((p,i)=>{
      post(p[0],(y0+y1)/2,p[1],.07,y1-y0,steel);const q=net69.line[i+1];if(!q)return;
      const e=s+Math.hypot(q[0]-p[0],q[1]-p[1]);for(const y of [y1,y0+.05])tube([p[0],y,p[1]],[q[0],y,q[1]],.02,0x23282d);
      for(const [r,u,y] of [[p,s,y0],[q,e,y0],[q,e,y1],[p,s,y0],[q,e,y1],[p,s,y1]]){pos.push(r[0],y,r[1]);uv.push(u*4,(y-y0)*4);}
      s=e;
    });
    if(typeof document!=='undefined'){
      const canvas=document.createElement('canvas');canvas.width=canvas.height=64;const c=canvas.getContext('2d');c.strokeStyle='#14181c';c.lineWidth=5;c.strokeRect(0,0,64,64);
      const map=new T.CanvasTexture(canvas);map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8;
      const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      const m=new T.Mesh(geo,new T.MeshBasicMaterial({map,transparent:true,opacity:.55,depthWrite:false,side:T.DoubleSide}));m.name='Ballpark / net';scene.add(m);
    }
  }
  // Roof on steel columns, brick wall and glazed boxes behind the concourse.
  {
    const n=C.front.length,at=(i,t,y)=>{const [x,z]=mix(C.front[i],C.back[i],t);return [x,y,z];},Y=t=>C.high+(C.low-C.high)*t;
    for(let i=1;i<n;i++){
      for(const [d,c] of [[0,0x343c48],[-.55,0xb8b9b4]])quad(at(i-1,0,Y(0)+d),at(i,0,Y(0)+d),at(i,1,Y(1)+d),at(i-1,1,Y(1)+d),c);
      for(const t of [0,1])quad(at(i-1,t,Y(t)-.55),at(i,t,Y(t)-.55),at(i,t,Y(t)),at(i-1,t,Y(t)),0xcfd2d0);
      const p=k=>at(k,.5,0),q=k=>at(k,.93,0),flat=([x,,z])=>[x,z];
      // Boxes: brick below, pale slab, glass between white posts.
      wall.panel(flat(p(i-1)),flat(p(i)),361.5,365.2,brick);
      quad(at(i-1,.49,365.2),at(i,.49,365.2),at(i,.49,365.6),at(i-1,.49,365.6),0xdedbd0);quad(at(i-1,.5,365.6),at(i,.5,365.6),at(i,.5,368.7),at(i-1,.5,368.7),0x2b3a48);quad(at(i-1,.5,368.7),at(i,.5,368.7),at(i,.5,Y(.5)-.5),at(i-1,.5,Y(.5)-.5),0x8d6a5a);
      wall.panel(flat(q(i-1)),flat(q(i)),360.5,Y(.93)-.5,brick);
      const l=Math.hypot(p(i)[0]-p(i-1)[0],p(i)[2]-p(i-1)[2]),m=Math.round(l/2.4);
      for(let k=0;k<=m;k++){const [x,z]=mix(flat(p(i-1)),flat(p(i)),k/m),[u,v]=mix(C.front[i-1],C.front[i],k/m),e=Math.hypot(u-x,v-z);post(x+(u-x)/e*.08,367.15,z+(v-z)/e*.08,.05,3.1,0xe7e7e1);}
      const outer=Math.round(Math.hypot(q(i)[0]-q(i-1)[0],q(i)[2]-q(i-1)[2])/5);
      for(let k=0;k<outer;k++){const f=(k+.5)/outer,[x,z]=mix(flat(q(i-1)),flat(q(i)),f),yaw=-Math.atan2(q(i)[2]-q(i-1)[2],q(i)[0]-q(i-1)[0]);box(x,367.2,z,2,1.5,.14,0x3a4a58,yaw);}
      for(const f of [.04,.5]){const [x,z]=mix(mix(C.front[i-1],C.back[i-1],.3),mix(C.front[i],C.back[i],.3),f);post(x,(361.9+Y(.3)-.5)/2,z,.17,Y(.3)-362.4,steel);}
    }
    for(const i of [0,n-1]){const p=mix(C.front[i],C.back[i],.5),q=mix(C.front[i],C.back[i],.93);wall.panel(p,q,361.5,371,brick);}
  }
  for(const {ring,roof} of dugouts){
    extrude(ring,357.45,357.65,0xd5d3ca,roof);const e=(a,b)=>quad([a[0],field,a[1]],[b[0],field,b[1]],[b[0],357.45,b[1]],[a[0],357.45,a[1]],0x1c2127);e(ring[0],ring[3]);e(ring[0],ring[1]);e(ring[2],ring[3]);
    const [a,b]=ring[0][0]===-3584.6?[ring[1],ring[2]]:[ring[3],ring[2]];for(let k=0;k<=6;k++){const [x,z]=mix(a,b,k/6);post(x,356.7,z,.05,1.6,steel);}
  }
  // Scoreboard: screen between two columns of panels, line score below, flat truss with a clock on top (photograph of 2015).
  {
    const {from:p,to:q,low:y0,high:y1}=scoreboard,l=Math.hypot(q[0]-p[0],q[1]-p[1]),d=[(q[0]-p[0])/l,(q[1]-p[1])/l],n=[d[1],-d[0]],out=n[0]*(home[0]-p[0])+n[1]*(home[1]-p[1])>0?1:-1,nx=n[0]*out,nz=n[1]*out,yaw=Math.atan2(nx,nz),m=mix(p,q,.5),h=y1-y0,blue=0x1f3566;
    const at=(u,y,o)=>[m[0]+nx*o+Math.cos(yaw)*u,y,m[1]+nz*o-Math.sin(yaw)*u];
    box(m[0],(y0+y1)/2,m[1],l,h,.7,0x1a2340,yaw);
    for(const s of [-1,1]){const [x,,z]=at(s*(l/2-.75),0,-.1),e=g(x,z);post(x,(e+y0)/2,z,.24,y0-e+.3,blue);box(...at(s*(l/2+.02),(y0+y1)/2,0),.14,h+.1,.86,blue,yaw);}
    const put=(t,w,e,u,y,bg,ink)=>paint(scene,t,w,e,...at(u,y,.42),yaw,bg,ink);
    const side=1.55,inner=l-2*side-.1;
    [['#e9ecee','#1b2f5c'],['#e9ecee','#7a2430'],['#2468b2','#f2f2ec']].forEach(([bg,ink],i)=>{for(const s of [-1,1])put(s<0?['HOME OF','MON COUNTY','GRANVILLE'][i]:['WELCOME','BASEBALL','GRANVILLE'][i],side,h/3-.08,s*(l/2-side/2),y1-h/6-i*h/3,s>0&&i===1?'#a92f38':bg,s>0&&i===1?'#f2f2ec':ink);});
    put(' ',inner,h*.68,0,y1-h*.34,'#101a38','#e0aa2c');put('WEST VIRGINIA',inner*.9,.7,0,y1-.6,'#101a38','#e0aa2c');
    put('0 BALL   0 STRIKE   0 OUT',inner*.86,.42,0,y0+h*.32-.35,'#0c111b','#e9e9e2');put('1  2  3  4  5  6  7  8  9  10   R  H  E',inner,.32,0,y0+h*.32-.8,'#0c111b','#c9ccd0');
    ['GUEST','HOME'].forEach((t,i)=>{put(t,1.5,.36,-inner/2+.8,y0+.72-i*.46,'#0c111b','#e9e9e2');put('0   0   0',1.9,.36,inner/2-1,y0+.72-i*.46,'#0c111b','#f1ead0');});
    flying(quad,(u,v,o)=>at(u,y1-h*.4+v,.43+o),2.3,.05,0xe0aa2c);
    const top=y1+.95,N=8;for(const y of [y1+.08,top])tube(at(-l/2,y,0),at(l/2,y,0),.07,blue);
    for(let k=0;k<=N;k++){const u=-l/2+l*k/N;tube(at(u,y1,0),at(u,top,0),.05,blue);if(k<N)tube(at(u,k%2?top:y1+.08,0),at(u+l/N,k%2?y1+.08:top,0),.04,blue);}
    const disc=(r,o,c)=>{for(let k=0;k<24;k++){const a=k*Math.PI/12,b=a+Math.PI/12,y=top+.05;quad(at(0,y,o),at(r*Math.cos(a),y+r*Math.sin(a),o),at(r*Math.cos(b),y+r*Math.sin(b),o),at(0,y,o),c);}};
    disc(.78,.1,0x12161d);disc(.78,-.1,0x12161d);for(let k=0;k<12;k++){const a=k*Math.PI/6;tube(at(.6*Math.cos(a),top+.05+.6*Math.sin(a),.12),at(.7*Math.cos(a),top+.05+.7*Math.sin(a),.12),.02,0xe9e9e2);}
    tube(at(0,top+.05,.13),at(-.3,top+.3,.13),.025,0xe9e9e2);tube(at(0,top+.05,.13),at(.1,top+.6,.13),.02,0xe9e9e2);
  }
  // Batter's eye: tall blue screen on a steel frame.
  {
    const {from:p,to:q,high:y}=batterEye,l=Math.hypot(q[0]-p[0],q[1]-p[1]),m=mix(p,q,.5),e=Math.min(g(...p),g(...q));box(m[0],(y+e+.6)/2,m[1],l,y-e-.6,.25,0x23418c,-Math.atan2(q[1]-p[1],q[0]-p[0]));
    for(let k=0;k<=8;k++){const [x,z]=mix(p,q,k/8);post(x,(y+e)/2,z,.12,y-e,0x3a4148);}
  }
  for(const [x,z,y] of masts){
    const e=g(x,z),yaw=Math.atan2(-3530-x,-925-z),c=Math.cos(yaw),s=Math.sin(yaw);post(x,(e+y)/2,z,.27,y-e,steel);
    for(let r=0;r<3;r++){const h=y-.9*r;box(x,h,z,4.6,.1,.14,0x5d656b,yaw);for(let k=0;k<7;k++){const u=-2.1+.7*k;box(x+c*u+s*.25,h-.05,z-s*u+c*.25,.48,.46,.4,0xc9cfd2,yaw);}}
  }
  S.mesh(scene,'Ballpark / structure');wall.finish();
}
