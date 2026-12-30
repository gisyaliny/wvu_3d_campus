// A single, static coloured mesh. Both the deck landing and its shoulders
// sample the walker's surface. No textures or panorama imagery are loaded.
import * as T from './vendor/three.module.min.js';
import {plazas} from './brooks-plaza24.js';
import {onJunction} from './params/brooks-plaza24.js';
import {east,south,apron,deckLevel,pavingWidth,southCoping,accessTrim as trim,support,stairLevel} from './params/brooks-walk.js';

export function accessDetails(world){
  const p=[],colors=[],indices=[],color=new T.Color();
  function face(a,b,c,d,tint){
    const n=p.length/3;
    p.push(...a,...b,...c,...d);
    indices.push(n,n+1,n+2,n,n+2,n+3);
    color.set(tint);
    for(let j=0;j<4;j++)colors.push(color.r,color.g,color.b);
  }
  function point(f,u,v,y){
    const [x,z]=f.point(u,v);
    return [x,y,z];
  }
  function tube(f,a,b,r,tint,n=7){
    const A=point(f,...a),B=point(f,...b);
    const dir=new T.Vector3().subVectors(new T.Vector3(...B),new T.Vector3(...A)).normalize();
    const e=new T.Vector3(0,1,0);
    if(Math.abs(dir.y)>.99)e.set(1,0,0);
    e.cross(dir).normalize().multiplyScalar(r);
    const t=new T.Vector3().crossVectors(dir,e);
    const arc=(origin,i)=>{
      const theta=i*Math.PI*2/n;
      return origin.map((x,j)=>x+e.getComponent(j)*Math.cos(theta)+t.getComponent(j)*Math.sin(theta));
    };
    for(let i=0;i<n;i++)face(arc(A,i),arc(A,i+1),arc(B,i+1),arc(B,i),tint);
  }
  const {deck,width,abut,lip}=east;
  const metal=0x445050,edge=0x273432,steel=0x78827b;
  const at=(u,v,dy=0)=>point(east,u,v,deckLevel(u,world.groundAt(...east.point(u,v)),v)+dy);
  // Widen the path into the surveyed junction. Adjacent triangles share
  // vertices across the slab edges and the bank is always closed underneath.
  const parts=[apron.back,abut,apron.turn,lip,lip+apron.blend];
  const course=(a,b,j)=>a+(b-a)*j/4;
  for(let i=1;i<parts.length;i++)for(let j=0;j<4;j++){
    const u=course(parts[i-1],parts[i],j),x=course(parts[i-1],parts[i],j+1);
    const start=pavingWidth(u),end=pavingWidth(x);
    const hard=i===2||i===3;
    if(i>1)for(let m=0;m<12;m++){
      const pt=(x,w,k)=>at(x,w*(k/6-1),hard?.014:.009);
      const wash=hard?(i===2?0xbeb5a4:0xcbc2b2):0xbeb4a1;
      face(pt(u,start,m),pt(u,start,m+1),pt(x,end,m+1),pt(x,end,m),wash);
    }
    for(const sign of [-1,1])for(let col=0;col<6;col++){
      if(onJunction((u+x)/2,sign*((start+end)/2+apron.side*(col+.5)/6)))continue;
      const q=(l,w,k)=>at(l,sign*(w+apron.side*k/6),.008);
      face(q(u,start,col),q(x,end,col),q(x,end,col+1),q(u,start,col+1),[0x747c4e,0x797e51,0x76804d][(j+col)%3]);
    }
  }
  for(const u of [apron.turn,lip]){
    const w=pavingWidth(u);
    for(let j=0;j<12;j++){
      const a=w*(j/6-1),b=a+w/6;
      face(at(u,a,.019),at(u,b,.019),at(u+trim.gap,b,.019),at(u+trim.gap,a,.019),0x877e72);
    }
  }
  for(const s of [-1,1]){
    // Inboard handrail, bracket returns, anchors and bridge bearing cheeks.
    const v=s*(width/2-.085),g=v-s*trim.sideOffset,t=deck+trim.gripHeight;
    tube(east,[0,g,t],[abut,g,t],trim.grip/2,metal,10);
    for(let i=0;i<=trim.deckDivisions;i++){
      const u=abut*i/trim.deckDivisions;
      tube(east,[u,v,t-.078],[u,g,t-.078],.016,edge,6);
      tube(east,[u,g,t-.078],[u,g,t],.016,edge,6);
      for(const q of [-.052,.052])tube(east,[u+q,v-.05*s,deck+.192],[u+q,v-.05*s,deck+.207],.012,steel,6);
      if(!i||i===trim.deckDivisions)tube(east,[u,g,t],[u,v,t],trim.grip/2,metal);
    }
    // The existing building model carries the two rails to the wall.
    // Close the vertical infill from the door landing to the first deck bay.
    for(let i=0;i<12;i++){
      const x=-.095-i*.137;
      tube(east,[x,v,deck+.09],[x,v,deck+1.03],.012,metal,4);
    }
    const X=support.u-support.depth/2;
    for(const d of [-.074,.074])for(const h of [.43,.58]){
      const z=s*1.16+d;
      tube(east,[X-.166,z,deck-h],[X+.021,z,deck-h],.026,steel,6);
    }
  }

  // Handrails return to the sides of the turn. The wide wall top is not
  // a stair tread. Avoid running the low flight rail through the upper one.
  const grip=trim.gripHeight;
  const runs=[
    [[3.69,6.04],[3.72,6.04],[7.48,6.04],[9.56,6.04],[9.56,3.94],[9.56,2.4]],
    [[10.76,2.4],[10.76,3.94],[10.76,6.04],[12.8,6.04],[15.23,6.04],
     [16.79,6.04],[19.2,6.04],[20.38,6.04],[22.61,6.04]]
  ];
  const inside=(x,v)=>{
    if(x===9.56&&v<=3.94)return 273.01+1.17*(3.94-v)/2;
    if(x===10.76&&v<=3.94)return 276.15-1.12*(3.94-v)/2;
    return stairLevel(x,v);
  };
  function gripRun(path,shiftU,shiftV,level){
    for(let i=1;i<path.length;i++){
      const [x,v]=path[i-1],[u,z]=path[i],A=level(x,v)+grip,B=level(u,z)+grip;
      tube(south,[x+shiftU,v+shiftV,A],[u+shiftU,z+shiftV,B],trim.grip/2,steel);
      const n=Math.ceil(Math.hypot(x-u,v-z)/1.18);
      for(let j=i===1?0:1;j<=n;j++){
        const t=j/n,r=x+(u-x)*t,h=A+(B-A)*t,b=v+(z-v)*t;
        tube(south,[r,b,h-.108],[r+shiftU,b+shiftV,h],.016,metal,6);
      }
    }
  }
  const [lo,hi]=runs;
  gripRun(lo.slice(0,4),0,-.096,stairLevel);
  gripRun(lo.slice(3),-.096,0,inside);
  gripRun(hi.slice(0,3),.096,0,inside);
  gripRun(hi.slice(2),0,-.096,stairLevel);
  for(const [u,delta] of [[9.56,-.096],[10.76,.096]]){
    const y=inside(u,2.4)+grip;
    tube(south,[u+delta,2.4,y],[u,2.4,y],trim.grip/2,steel);
  }
  // Course joints on the two visible faces of the retaining wall.
  for(const [l,r,v,y] of southCoping){
    for(let j=1;j<=8;j++){
      const top=y-.143-(j-1)*.486,base=top-.486;
      const cells=Math.ceil((r-l)/.97);
      for(let m=1;m<cells;m++){
        const x=l+(r-l)*(m+(j%2?.23:0))/cells;
        if(base<world.groundAt(...south.point(x,v)))continue;
        const p=(u,t)=>point(south,u,v+.008,t);
        face(p(x,base),p(x,top),p(x+.012,top),p(x+.012,base),0x90836e);
      }
    }
  }
  plazas(world,face,tube);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.78,side:T.DoubleSide}));
  mesh.name='Brooks / bridgehead and rail fittings';
  mesh.castShadow=mesh.receiveShadow=true;
  return mesh;
}
