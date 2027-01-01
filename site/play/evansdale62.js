// Evansdale greenhouse, Statler entrance canopy and service yard. Plans and levels: params/evansdale62.js.
import * as T from './vendor/three.module.min.js';
import {greenhouse as G,canopy as C,laboratory as L,coolers,coolerTop,coolerYaw,columns62,hedge62} from './params/evansdale62.js';

const both=[-1,1],{PI,cos,sin,hypot,min,max}=Math;
const brick=0xe9c3b2,cream=0xe2d9c4,white=0xe8ebea,steel=0xb9c4cc,iron=0x2b3037,dark=0x3a3f46,block=0xc9c5bb;
const at=([a,b,c,d],u,v)=>[0,1].map(i=>(a[i]*(1-u)+b[i]*u)*(1-v)+(d[i]*(1-u)+c[i]*u)*v);

export function greenhouse62(b,world,k,paint){
  if(b.id!==G.id)return false;
  const r=b.ring;
  if([r.length,...r[0]].some((a,i)=>Math.abs(a-G.check[i])>.03))return false;
  const low=min(...r.map(p=>world.heightAt(...p)))-1;
  const glazing=paint(256,256,(c,w,h)=>{
    c.fillStyle='#c4d6dc';c.fillRect(0,0,w,h);
    for(let i=0;i<4;i++)for(let j=0;j<2;j++){c.fillStyle=['#b9ced6','#cfdfe3','#c2d5da','#d9e5e6','#b4c9d0'][(i*3+j*2)%5];c.fillRect(i*64+3,j*128+3,58,122);}
    c.fillStyle='#f4f7f6';for(let i=0;i<=4;i++)c.fillRect(i*64-3,0,6,h);for(let j=0;j<=2;j++)c.fillRect(0,j*128-3,w,6);
  });
  glazing.wrapS=glazing.wrapT=T.RepeatWrapping;k.layer('glass62',{map:glazing});
  const P=(q,u,v,y)=>{const [x,z]=at(q,u,v);return [x,y,z];},span=(a,c)=>hypot(a[0]-c[0],a[1]-c[1]);

  for(const q of G.glass.plans){
    const {eave,ridge,spans:n}=G.glass,long=span(q[0],q[3]),wide=span(q[0],q[1])/n,slope=hypot(wide/2,ridge-eave),foot=G.ground+.9;
    for(let i=0;i<n;i++){
      const a=i/n,m=(i+.5)/n,e=(i+1)/n;
      for(const s of [a,e])k.quad('glass62',P(q,s,0,eave),P(q,s,1,eave),P(q,m,1,ridge),P(q,m,0,ridge),0xffffff,long/3.6,slope/3.6);
      for(const v of [0,1]){
        k.quad('glass62',P(q,a,v,foot),P(q,e,v,foot),P(q,e,v,eave),P(q,a,v,eave),0xf2f6f6,wide/3.6,(eave-foot)/3.6);
        k.tri('glass62',P(q,a,v,eave),P(q,e,v,eave),P(q,m,v,ridge),0xf2f6f6,[0,0],[wide/3.6,0],[wide/7.2,(ridge-eave)/3.6]);
      }
      const f=k.edge([at(q,m,0),at(q,m,1)],0);f.box(0,ridge+.05,0,f.width,.14,.3,white);
    }
    for(let i=1;i<n;i++){const f=k.edge([at(q,i/n,0),at(q,i/n,1)],0);f.box(0,eave,0,f.width,.2,.45,steel);}
    q.forEach((_,i)=>{
      const f=k.edge(q,i),w=f.width;
      k.quad('plain',f.point(-w/2,low),f.point(w/2,low),f.point(w/2,foot),f.point(-w/2,foot),block);
      if(i%2)k.quad('glass62',f.point(-w/2,foot),f.point(w/2,foot),f.point(w/2,eave),f.point(-w/2,eave),0xf2f6f6,w/3.6,(eave-foot)/3.6);
      f.box(0,eave,.03,w,.16,.2,white);f.box(0,foot,.03,w,.1,.2,white);
      // Exhaust fans along the sides, a door in the free end.
      if(i%2)for(let u=-w/2+2.6;u<w/2-1;u+=4.1)f.box(u,foot+1,.3,1.15,1.15,.55,0xd5d8d6);
      if(i===2){f.box(-w/4,foot+.65,.05,1.7,2.9,.08,0xd9dedd);f.box(-w/4,foot+.65,.1,.07,2.9,.05,steel);}
    });
  }
  // Polytunnels: half ellipses over low side walls.
  {
    const {spring,top,count:n,plan:q}=G.tunnels;
    for(let i=0;i<n;i++){
      const u=(j)=>[q,(i+.5-.485*cos(j*PI/10))/n],y=j=>spring+(top-spring)*sin(j*PI/10);
      const p=(j,t)=>{const s=(i+.5-.485*cos(j*PI/10))/n;return P(q,t,s,y(j));};
      for(let j=0;j<10;j++)for(let m=0;m<4;m++)k.quad('plain',p(j,m/4),p(j,(m+1)/4),p(j+1,(m+1)/4),p(j+1,m/4),m%2?0xeef0ee:0xe3e7e6);
      for(const t of [0,1]){
        for(let j=0;j<10;j++)k.tri('plain',P(q,t,(i+.5)/n,spring),p(j,t),p(j+1,t),0xdde2e1);
        k.quad('plain',P(q,t,(i+.015)/n,low),P(q,t,(i+.985)/n,low),P(q,t,(i+.985)/n,spring),P(q,t,(i+.015)/n,spring),0xdde2e1);
      }
      for(const s of [.015,.985])k.quad('plain',P(q,0,(i+s)/n,low),P(q,1,(i+s)/n,low),P(q,1,(i+s)/n,spring),P(q,0,(i+s)/n,spring),0xd3d7d5);
      const f=k.edge([at(q,1,i/n),at(q,1,(i+1)/n)],0);f.box(0,G.ground+1,.04,1.3,2.2,.08,steel);
    }
  }
  // Brick head house: piers and tall windows under a deep cream cornice.
  const walls=(ring,top,roof=dark)=>{
    k.roof(ring,top-.35,roof);
    return ring.map((_,i)=>{const f=k.edge(ring,i),w=f.width;k.quad('brick',f.point(-w/2,low),f.point(w/2,low),f.point(w/2,top),f.point(-w/2,top),brick,w/1.44,(top-low)/1.44);f.box(0,top-.05,-.1,w+.1,.14,.5,cream);return f;});
  };
  const ground=(f,u)=>{const [x,,z]=f.point(u,0,.6);return world.heightAt(x,z);};
  const glass=(f,u,w,y,t,n=4,m=5)=>{
    k.quad('pane',f.point(u-w/2,y,.04),f.point(u+w/2,y,.04),f.point(u+w/2,t,.04),f.point(u-w/2,t,.04),0xdfe8ee,1,1,k.windowUV(4));
    for(let i=0;i<=n;i++)f.box(u-w/2+w*i/n,(y+t)/2,.08,.07,t-y,.09,cream);
    for(let i=0;i<=m;i++)f.box(u,y+(t-y)*i/m,.08,w,.07,.09,cream);
  };
  const pier=(f,u,w,top)=>{
    const y=low,d=.55,p=f.point,q=(a,b,c,e)=>k.quad('brick',p(a,y,b),p(c,y,e),p(c,top,e),p(a,top,b),brick,hypot(c-a,e-b)/1.44,(top-y)/1.44);
    q(u-w/2,0,u-w/2,d);q(u-w/2,d,u+w/2,d);q(u+w/2,d,u+w/2,0);
  };
  const hall=walls(G.hall.plan,G.hall.top);
  for(const [i,n] of [[0,7],[3,2]]){
    const f=hall[i],w=f.width,y=ground(f,0)+1,t=G.hall.top-1.5,s=w/n;
    for(let j=0;j<n;j++)glass(f,-w/2+s*(j+.5),s-1,y,t);
    for(let j=0;j<=n;j++)pier(f,max(-w/2+.45,min(w/2-.45,-w/2+s*j)),.9,t+.25);
    f.box(0,t+.45,.5,w+1.1,.5,1.15,cream);f.box(0,t+.75,.62,w+1.5,.14,1.4,0xd3cab6);
    f.box(0,ground(f,0)+.3,1.1,w,.75,.5,0xa8977c);
  }
  for(const f of walls(G.lantern.plan,G.lantern.top,0x8f949a)){
    glass(f,0,f.width-.5,G.hall.top+.35,G.lantern.top-.5,5,2);f.box(0,G.lantern.top,.15,f.width+.9,.28,.9,cream);
  }
  const core=walls(G.core.plan,G.core.top);
  {
    const f=core[0],y=ground(f,0);
    glass(f,0,3.4,y+.05,y+2.6,4,1);glass(f,0,3.4,y+3.6,G.core.top-1,4,3);f.box(0,y+2.95,1.1,5,.35,2.2,0xd8dcdc);
    for(const s of both)f.post(s*2.1,y+1.45,1.9,.11,2.9,steel);
  }
  for(const {plan,top} of G.wings){const w=walls(plan,top);if(plan===G.wings[0].plan)for(const i of [0,1]){const f=w[i],y=ground(f,0),n=i?4:2,s=f.width/n;for(let j=0;j<n;j++)glass(f,-f.width/2+s*(j+.5),1.5,y+1,y+3.2,2,2);}}
  // Carport beside the yard.
  {
    const q=G.carport.plan,t=G.carport.top;k.roof(q,t,white);
    q.forEach((_,i)=>{const f=k.edge(q,i);f.box(0,t-.18,0,f.width,.4,.12,white);if(!(i%2))for(let u=-f.width/2+.3;u<f.width/2;u+=4.5)f.post(u,(t+low)/2,-.15,.08,t-low,steel);});
  }
  return true;
}

// Coloured prisms and pipes gathered into one mesh.
export function solid62(low){
  const pos=[],col=[];
  const quad=(a,b,c,d,color)=>{const t=new T.Color(color).toArray();for(const p of [a,b,c,a,c,d]){pos.push(...p);col.push(...t);}};
  const extrude=(ring,y0,y1,side,top)=>{
    ring.forEach((p,i)=>{const q=ring[(i+1)%ring.length];quad([p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]],side);});
    for(const t of T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[]))for(const [y,c] of [[y1,top],[y0,0xc9cdcc]]){const q=t.map(i=>[ring[i][0],y,ring[i][1]]);quad(q[0],q[1],q[2],q[2],c);}
  };
  const mesh=(scene,name)=>{
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.computeVertexNormals();
    const m=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));m.name=name;m.castShadow=m.receiveShadow=true;scene.add(m);
  };
  // Round bar between two points.
  const tube=(a,b,r,color)=>{
    const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),u=new T.Vector3(-d.z,0,d.x).normalize(),v=new T.Vector3().crossVectors(d,u),n=low?5:8;
    const at=(p,i)=>{const s=i*2*Math.PI/n;return [0,1,2].map(k=>p[k]+r*(cos(s)*u.getComponent(k)+sin(s)*v.getComponent(k)));};
    for(let i=0;i<n;i++)quad(at(a,i),at(b,i),at(b,i+1),at(a,i+1),color);
  };
  return {quad,extrude,mesh,tube};
}

export function buildEvansdale62(scene,world,{box,post,leaf},low){
  const g=world.groundAt,{extrude,mesh}=solid62();
  // Curved canopy from the Statler entrance to the Engineering Research Building.
  const side=C.line.map(([x,z],i)=>{const [a,b]=C.line[max(0,i-1)],[c,d]=C.line[min(C.line.length-1,i+1)],l=hypot(c-a,d-b);return [x,z,-(d-b)/l,(c-a)/l];});
  const ribbon=both.map(s=>side.map(([x,z,a,b])=>[x+a*s*C.width/2,z+b*s*C.width/2]));
  extrude([...ribbon[1],...ribbon[0].reverse()],C.top-C.depth,C.top,steel,0xe9ebea);
  extrude(C.porch,C.top-C.depth-.02,C.top-.02,steel,0xe9ebea);
  for(const [x,z] of columns62){const y=g(x,z),t=C.top-C.depth;post(x,(y+t)/2-.1,z,.24,t-y+.2,0xaebcc6);}
  // Laboratory and the two cooling towers.
  const floor=min(...L.plan.map(p=>g(...p)))-1;
  extrude(L.plan,floor,L.top,0xb9b4a8,0x434a53);
  L.plan.forEach((p,i)=>{
    const q=L.plan[(i+1)%4],w=hypot(q[0]-p[0],q[1]-p[1]),yaw=-Math.atan2(q[1]-p[1],q[0]-p[0]),m=[(p[0]+q[0])/2,(p[1]+q[1])/2];
    box(m[0],L.top,m[1],w+.3,.3,.45,0xdedfdb,yaw);
    if(i===1)for(const t of [.3,.7]){const x=p[0]+(q[0]-p[0])*t,z=p[1]+(q[1]-p[1])*t;box(x,g(x,z)+1.7,z,3.2,3.6,.24,0x8d9499,yaw);}
  });
  for(const [x,z,w,d] of coolers){
    const y=g(x,z)-.4,c=cos(coolerYaw),s=sin(coolerYaw);
    box(x,(y+coolerTop)/2,z,w,coolerTop-y,d,0xa9afad,coolerYaw);
    for(const t of [.3,.62])box(x,y+(coolerTop-y)*t,z,w+.12,.5,d+.12,0x6f7676,coolerYaw);
    for(const e of both){post(x+c*w/4*e,coolerTop+.3,z-s*w/4*e,1.45,.7,0xd7dad6);post(x+c*w/4*e,coolerTop+.62,z-s*w/4*e,1.25,.08,0x3a4043);}
  }
  // Clipped arborvitae between the greenhouse lot and the service drive.
  for(let i=1;i<hedge62.length;i++){
    const [x,z]=hedge62[i-1],[a,b]=hedge62[i],n=Math.round(hypot(a-x,b-z)/(low?2.2:1.3));
    for(let j=0;j<n;j++){const t=(j+.5)/n,u=x+(a-x)*t,v=z+(b-z)*t,h=3.1+.5*sin(j*2.4+i);for(const [e,w] of [[.28,1.9],[.62,1.6],[.92,.9]])leaf(u,g(u,v)+h*e,v,w*(low?1.4:1),h*.5,w,j%2?0x3f5a30:0x4a6636,j*1.7);}
  }
  mesh(scene,'Evansdale entrance canopy and laboratory');
  // Name on the fascia, facing the drop-off.
  const c=document.createElement('canvas');c.width=1024;c.height=96;const x=c.getContext('2d');
  x.fillStyle='#b9c4cc';x.fillRect(0,0,1024,96);x.fillStyle='#4b545b';x.font='600 46px Georgia';x.textAlign='center';x.textBaseline='middle';x.fillText('College of Engineering and Mineral Resources',512,50,980);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  // Right-hand edge of the ribbon as seen from the drive, over its first bays.
  const edge=side.slice(0,5).map(([a,b,n,m])=>[a+n*(C.width/2+.03),b+m*(C.width/2+.03)]),out=side.slice(0,5).map(([a,b,n,m])=>[a-n*(C.width/2+.03),b-m*(C.width/2+.03)]);
  const east=edge.reduce((s,p)=>s+p[0],0)>out.reduce((s,p)=>s+p[0],0)?edge:out,len=[0];
  for(let i=1;i<east.length;i++)len.push(len[i-1]+hypot(east[i][0]-east[i-1][0],east[i][1]-east[i-1][1]));
  const p=[],uv=[];
  for(let i=1;i<east.length;i++){
    const A=east[i-1],B=east[i],y0=C.top-C.depth+.06,y1=C.top-.06,l=len.at(-1);
    for(const [q,y,t] of [[A,y0,0],[B,y0,1],[B,y1,1],[A,y0,0],[B,y1,1],[A,y1,0]]){p.push(q[0],y,q[1]);uv.push(len[i-1+t]/l,y===y1?1:0);}
  }
  const sign=new T.BufferGeometry();sign.setAttribute('position',new T.Float32BufferAttribute(p,3));sign.setAttribute('uv',new T.Float32BufferAttribute(uv,2));sign.computeVertexNormals();
  const name=new T.Mesh(sign,new T.MeshLambertMaterial({map,side:T.DoubleSide}));name.name='Evansdale entrance lettering';scene.add(name);
}
