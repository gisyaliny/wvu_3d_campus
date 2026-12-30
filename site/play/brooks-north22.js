import * as T from './vendor/three.module.min.js';
import {service as s} from './params/brooks-north22.js';
import {brooksFrame} from './params/brooks.js';
import {brooks} from './params/beam-street.js';

const brick=0xf8dfcf,sand=0xc6bca7,metal=0x383637;

// Local coordinates are (v, elevation, distance north of the wall).
// Each row is cut into masonry between apertures; nothing behind the panes.
export function loadingFace(k,r,low){
  const edge=k.edge(r,22),f=edge.sub(-edge.width/2-s.west,0);
  const p=f.point,b=f.box,left=s.west,right=s.west+edge.width;
  const plane=(a,z,y,t,name='brick',col=brick,d=0,uv=null)=>{
    if(z-a<=.001||t-y<=.001)return;
    k.quad(name,p(a,y,d),p(z,y,d),p(z,t,d),p(a,t,d),col,z-a,t-y,uv);
  };
  const band=(y,h,d,col)=>b((left+right)/2,y,d*.5-.015,right-left+.08,h,d,col);
  plane(left,right,low,266.7,'brooksStone',sand);
  band(266.67,.16,.18,sand);
  const [door,step,head,width]=s.opening,dl=door-width/2,dr=door+width/2;
  let base=266.7;
  // Keep the standard wing's masonry courses on either side of the opening.
  // The first visible row is level with the loading platform.
  for(const [j,y] of brooks.ys.entries()){
    const H=j===3?2.08:2.47,top=y+H/2,bottom=y-H/2;
    const section=(a,z,y,t)=>{
      if(t<=step||y>=head){plane(a,z,y,t);return}
      plane(a,z,y,Math.min(step,t));
      plane(a,Math.min(z,dl),Math.max(step,y),Math.min(head,t));
      plane(Math.max(a,dr),z,Math.max(step,y),Math.min(head,t));
      plane(a,z,Math.max(head,y),t);
    };
    section(left,right,base,bottom);
    let start=left;
    if(j>0)for(const [i,v] of s.bays.entries()){
      if(j===1&&i===2)continue;
      const w=s.widths[i],l=v-w/2,h=v+w/2;
      section(start,l,bottom,top);
      const inset=s.inset,shade=(i+2*j)%4;
      plane(l,h,bottom,top,'pane',[0x819396,0x889794,0xb5bdb2,0xa9b3ad][shade],-inset,k.windowUV(4));
      for(const a of [l,h])b(a,y,-inset/2,s.jamb,H,inset+.04,metal);
      b(v,top,-.05,w+.065,.076,.17,metal);
      b(v,bottom+.061,-.029,w+.16,.126,.34,sand);
      b(v,bottom+s.lowerBar+.14,-inset+.048,w,.057,.079,metal);
      if(j===1&&i===1)for(let n=1;n<10;n++)b(l+n*w/10,y,-.064,.016,H,.026,0x2b3032);
      start=h;
    }
    section(start,right,bottom,top);
    base=top;
  }
  plane(left,right,base,brooks.rim);
  band(279.06,.26,.42,0x443d37);band(279.25,.09,.52,0x655e52);
  band(282.13,.07,.09,0xb18c78);band(brooks.rim,.135,.21,0xaaa48f);
  const [baseW,lintel,frameW,cap]=s.stone;
  plane(dl,dr,step,head,'plain',0x26262a,-s.insetDoor);
  for(const sign of [-1,1]){
    b(door+sign*(width+baseW)/4,(head+step)/2,-.012,(baseW-width)*.5,head-step,.54,sand);
    b(door+sign*(frameW+s.widths[2])/4,(lintel+cap)/2,.072,(frameW-s.widths[2])*.5,cap-lintel,.205,sand);
    b(door+sign*.084,step+1.08,-.195,.043,.26,.085,0x777671);
  }
  b(door,(head+lintel)/2,.117,baseW,lintel-head,.312,sand);
  b(door,cap,.071,frameW,.27,.22,sand);
  b(door,274.89,.084,1.21,.52,.19,sand);
  for(let i=0;i<4;i++)b(door,274.74+i*.093,.191,.68,.029,.046,0x958e80);
  b(door,head-.104,-.073,width,.206,.302,0x72695e);
  b(door,(step+head)/2,-.238,.022,head-step,.032,0x161718);
  b(door,step+.031,-.011,width,.068,.52,0x8d8c86);
  for(const v of s.lights.slice(0,2)){
    b(v,s.lights[2],.122,.39,.21,.31,0x49484c);
    b(v,s.lights[2]-.108,.156,.29,.036,.249,0xcecab8);
  }
  for(const v of [8.14,13.25])b(v,274.93,.058,.061,8.11,.121,0x633c30);
  b(9.03,271.8,.079,.206,.298,.14,0x777160);
  b(9.03,271.85,.158,.132,.121,.025,0xd9e1bf);
  b(18.25,271.03,.043,.82,.27,.098,0x918f83);
  for(let i=0;i<4;i++)b(18.01+i*.16,271.03,.106,.087,.13,.039,metal);
}

// Both sides of the brick screen are visible. Unwrap the continuous perimeter
// in metres, including its narrow caps. Keep the ID placards generic.
export function loadingScreen(k,p){
  const [a,b,l,r,y,t]=s.enclosure,d=t*.5;
  const loop=[[a,r-d],[b-d,r-d],[b-d,l],[b+d,l],[b+d,r+d],[a,r+d]].map(q=>p(...q));
  let run=0;
  const repeat=loop.reduce((sum,q,i)=>sum+k.edge(loop,i).width,0)/s.screenTiles;
  const bottom=269.14;
  for(let i=0;i<loop.length;i++){
    const f=k.edge(loop,i),w=f.width,m=f.point,h=w/2;
    k.quad('brick',m(-h,bottom),m(h,bottom),m(h,y-.13),m(-h,y-.13),brick,1,1,
      (u,v)=>[(run+u*w)/repeat,((v?y-.13:bottom)-270.65)/.952]);
    run+=w;
  }
  k.edge([p(a,r),p(b,r)],0).box(0,y-.086,0,b-a+.057,.17,t+.094,sand);
  k.edge([p(b,l),p(b,r)],0).box(0,y-.087,0,r-l+.33,.172,t+.095,sand);
  const face=k.edge([p(b+d,l),p(b+d,r+d)],0);
  for(const [i,v] of [.79,.094].entries()){
    face.box(v,271.27,.022,.367,.682,.035,i?0xded8cc:0x31597a);
    for(let j=0;j<5;j++)face.box(v,271.46-j*.091,.044,j===0?.265:.216,.031,.012,i?0x9d7872:0x94a8be);
  }
  face.box(-.21,270.12,.013,.62,.18,.036,0x4c443b);
}

export function parkingSurface(scene,row,world,shapes,road){
  const p=brooksFrame(row.ring),verts=[],uv=[],idx=[],colors=[];
  const [x,z]=p(0,0),[a,b]=p(1,0),angle=Math.atan2(z-b,a-x);
  const [U,V]=[60.56,s.rampEdge];
  const ground=(u,v)=>world.groundAt(...p(u,v));
  const [nx,nz]=[84,38];
  for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
    const u=U+(99-U)*i/nx,v=V+(s.walkEdge-V)*j/nz;
    const [x,z]=p(u,v),n=verts.length/3;
    const end=Math.min(1,Math.min(j,nz-j,nx-i)*.65);
    const h=ground(u,v)+.025-.052*(1-end);
    const shade=.79+.155*Math.min(1,(u-U)/3)-.14*Math.exp(-Math.abs(v-16.15)*2)*Math.max(0,Math.min(1,69-u));
    const grain=shade+.024*Math.sin(u+v*1.34)+.043*Math.sin(u*.78-v*1.92);
    verts.push(x,h,z);uv.push(u/3.72,v/3.72);
    colors.push(grain,grain*.986,grain*.996);
    if(i&&j)idx.push(n,n-1,n-nz-1,n-nz-1,n-1,n-nz-2);
  }
  const geo=new T.BufferGeometry();
  const add=(key,items,n)=>geo.setAttribute(key,new T.Float32BufferAttribute(items,n));
  add('position',verts,3);add('color',colors,3);add('uv',uv,2);
  geo.setIndex(idx);geo.computeVertexNormals();
  const mat=new T.MeshLambertMaterial({side:T.DoubleSide,map:road,vertexColors:true,color:0xa4a3a5});
  const pavement=new T.Mesh(geo,mat);
  pavement.name='Brooks / north loading court';pavement.receiveShadow=true;scene.add(pavement);
  function bar(u,v,w,d,h,col){
    const [x,z]=p(u,v);
    shapes.box(x,ground(u,v)+h,z,w,.016,d,col,angle);
  }
  for(const [u,v,w,d] of s.drains){
    bar(u,v,w+.24,d+.25,.033,0x96928c);
    bar(u,v,w,d,.047,0x403b37);
    for(let i=0;i<8;i++)bar(u,v+d*((i+.5)/8-.5),w,.019,.057,0x726d64);
  }
  for(let i=1;i<s.stripe.length;i++){
    const [u,v]=s.stripe[i-1],[end,edge]=s.stripe[i],du=end-u,dv=edge-v;
    const n=Math.ceil(Math.hypot(du,dv)*2);
    for(let j=0;j<n;j++){
      const a=u+du*(j+.5)/n,b=v+dv*(j+.5)/n,[x,z]=p(a,b);
      shapes.box(x,ground(a,b)+.034,z,Math.hypot(du,dv)/n,.014,.091,0xc5a35a,angle-Math.atan2(dv,du));
    }
  }
}
