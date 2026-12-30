import * as T from './vendor/three.module.min.js';
import {ramp as R,northPoint as point,runLevel,rampLevel} from './params/brooks-ramp22.js';

// Static geometry in the survey frame. The north wall, door, lighting and
// vehicle pad are independent. Do not emit a second roadway below this apron.
export function buildBrooksRamp(scene,world,shapes={}){
  const pos=[],rgb=[],ix=[],ink=new T.Color();
  const ground=(u,v)=>world.groundAt(...point(u,v));
  const floor=(u,v)=>world.heightAt(...point(u,v));
  const iron=0x352f2b,steel=0x494541,stone=0xb3a998,light=0xd3cbbb,
    joint=0x86786b,brick=0x8a5041,mortar=0xa56d58;
  const xyz=([u,v,h])=>{const [x,z]=point(u,v);return [x,h,z]};
  function face(a,b,c,d,tint){
    const n=pos.length/3;
    pos.push(...a,...b,...c,...d);ix.push(n,n+1,n+2,n,n+2,n+3);
    ink.set(tint);
    for(let i=0;i<4;i++)rgb.push(ink.r,ink.g,ink.b);
  }
  function plate(p,tint,foot){
    const top=p.map(xyz);
    face(...top,tint);
    if(foot===undefined)return;
    const base=top.map(([x,y,z])=>[x,typeof foot==='function'?foot(y):foot,z]);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      face(top[j],top[i],base[i],base[j],tint);
    }
    face(...base.reverse(),tint);
  }
  function block(a,b,l,r,y,h,col){
    plate([[a,l,h],[a,r,h],[b,r,h],[b,l,h]],col,y);
  }
  function rod(a,b,r,col=iron,sides=7){
    const A=new T.Vector3(...xyz(a)),B=new T.Vector3(...xyz(b));
    const d=B.clone().sub(A).normalize();
    const e=(Math.abs(d.y)<.99?new T.Vector3(0,1,0):new T.Vector3(1,0,0)).cross(d).normalize().multiplyScalar(r);
    const f=d.clone().cross(e);
    const rim=(a,k)=>{
      const t=k*Math.PI*2/sides;
      return a.clone().addScaledVector(e,Math.cos(t)).addScaledVector(f,Math.sin(t)).toArray();
    };
    for(let j=0;j<sides;j++)face(rim(A,j),rim(A,j+1),rim(B,j+1),rim(B,j),col);
  }
  const {face:wall,head,sill,wall:[lo,hi,end,cap],divide,side,stepEnd,foot,outer,walkEnd}=R;
  const start=R.profile.at(-1)[0];
  // Capped brick retaining wall across a sharp break in the terrain.
  const panels=14;
  for(let j=0;j<panels;j++){
    const a=wall+(end-wall)*j/panels,b=wall+(end-wall)*(j+1)/panels;
    const base=Math.min(...[a,b,(a+b)/2].flatMap(u=>[ground(u,lo),ground(u,hi)]))-.35;
    block(a,b,lo,hi,base,cap-.106,brick);
    block(a,b,lo-.045,hi+.045,cap-.109,cap,light);
    block(a,a+.012,lo-.046,hi+.046,cap-.102,cap+.001,joint);
    for(let z=cap-.126;z>base;z-=.087){
      block(a,b,lo-.003,lo+.001,z-.007,z,mortar);
      if(z>269.56)block(a,b,hi-.001,hi+.005,z-.008,z,mortar);
    }
  }
  // Loading dock with two rubber buffers. The platform lands behind the
  // short end wall and against the existing north brick screen.
  block(wall,head,hi,outer,268.05,sill-.113,0x918675);
  block(wall,head+.025,hi,outer,sill-.113,sill+.009,stone);
  for(let v=7;v<outer;v+=1.18){
    block(head,head+.006,v,v+.017,269.56,sill-.115,joint);
    block(wall,head+.026,v,v+.013,sill+.009,sill+.012,joint);
  }
  for(const v of [R.door-.93,R.door+.93]){
    block(head+.007,head+.105,v-.161,v+.161,sill-.77,sill-.056,0x332f2a);
    for(let i=0;i<5;i++)block(head+.104,head+.111,v-.13,v+.13,sill-.7+i*.13,sill-.69+i*.13,0x171816);
  }
  // Five separate stone treads aligned with the sloping support surface.
  const width=(stepEnd-head)/R.steps,dy=(sill-foot)/R.steps;
  for(let i=0;i<R.steps;i++){
    const u=head+i*width,y=sill-(i+.5)*dy+.016;
    block(u,u+width,divide,side,268.91,y,stone);
    block(u+width-.054,u+width+.004,divide,side,y-.037,y+.002,light);
    block(u+width-.08,u+width-.068,divide,side,y,y+.003,joint);
  }
  const paving=(u,v)=>[u,v,rampLevel(Math.max(head+.001,u),v,ground(u,v))+.035];
  for(let i=1;i<R.profile.length;i++){
    const [a,y]=R.profile[i-1],[b,h]=R.profile[i];
    const n=Math.ceil((b-a)/1.45);
    const Y=x=>y+(h-y)*(x-a)/(b-a)+.013;
    for(let j=0;j<n;j++){
      const l=a+j*(b-a)/n,r=a+(j+1)*(b-a)/n;
      const slab=(v,w,t,base,color)=>plate([[l,v,Y(l)+t],[l,w,Y(l)+t],
        [r,w,Y(r)+t],[r,v,Y(r)+t]],color,base);
      slab(hi,divide,-.12,267.27,brick);
      slab(hi,divide,0,y=>y-.126,stone);
      slab(divide-.071,divide+.058,.072,y=>y-.204,light);
      block(l,l+.011,hi,divide-.065,Y(l),Y(l)+.004,joint);
    }
  }
  // Tie the concrete return path into the asphalt, including the sloping
  // outer edge. Keep the pedestrian surface independent of the open dock.
  function path(a,b,l,r,n,m){
    const at=(i,j)=>paving(a+(b-a)*i/n,l+(r-l)*j/m);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const p=[at(i,j),at(i,j+1),at(i+1,j+1),at(i+1,j)];
      plate(p,i%8<4?0xb8ac99:0xb7a993);
      for(const [j0,j1,show] of [[0,1,!i],[1,2,j===m-1],[2,3,i===n-1],[3,0,!j]]){
        if(!show)continue;
        const a=xyz(p[j0]),b=xyz(p[j1]);
        face(a,b,[b[0],267.48,b[2]],[a[0],267.48,a[2]],joint);
      }
    }
  }
  path(start,walkEnd,hi,divide,18,5);
  path(stepEnd,walkEnd,divide,side,42,6);
  path(stepEnd,walkEnd,side,side+.8,42,4);
  path(head,stepEnd,side,side+.8,6,4);
  function guard(nodes,level,mode){
    const heights=mode==='end'?[1,.5]:R.rail;
    for(let i=0;i<nodes.length;i++){
      const [x,z]=nodes[i],h=level(x,z);
      rod([x,z,h],[x,z,h+heights[0]+.017],.026);
      block(x-.057,x+.057,z-.055,z+.055,h,h+.093,steel);
      if(i===0)continue;
      const [u,v]=nodes[i-1],t=level(u,v);
      for(const k of heights)rod([u,v,t+k],[x,z,h+k],k>.78?.021:.017);
    }
  }
  for(const v of [hi+.075,divide]){
    const path=[[head-.045,v]];
    for(let j=1;j<R.profile.length;j++){
      const a=R.profile[j-1][0],b=R.profile[j][0],n=Math.ceil((b-a)/1.63);
      for(let i=1;i<=n;i++)path.push([a+(b-a)*i/n,v]);
    }
    guard(path,runLevel);
  }
  guard([[head,side],[stepEnd,side]],u=>u===head?sill:foot);
  guard([[walkEnd,hi],[walkEnd,(hi+R.railEnd)/2],[walkEnd,R.railEnd]],floor,'end');
  // Blue wheeled service bin visible at the stair's outside stringer.
  const [u,v,l,w]=R.bin,h=floor(u,v)+.038;
  for(const q of [-.198,.198])
    rod([u-.24,v+q-.042,h+.091],[u-.24,v+q+.042,h+.091],.096,iron,9);
  block(u-.25,u+.25,v-.274,v+.274,h+.084,h+.32,0x123c70);
  block(u-l/2,u+l/2,v-w/2,v+w/2,h+.23,h+.936,0x174986);
  block(u-.335,u+.335,v-.356,v+.356,h+.926,h+.989,0x1c589c);
  for(const q of [-.232,.232])block(u+.302,u+.327,v+q-.012,v+q+.012,h+.3,h+.899,0x225b98);
  rod([u-.36,v-.29,h+.985],[u-.36,v+.29,h+.985],.032,iron);
  // Mulch island and young tree, including green trunk wrap and stakes.
  const [U,V,Y,H]=R.tree;
  const center=[U,V,Y];
  let seed=2455;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let j=0;j<R.bed.length;j++){
    const a=R.bed[j],b=R.bed[(j+1)%R.bed.length];
    const inward=([u,v])=>[u+(U-u)*.067,v+(V-v)*.067,Y+.047];
    const outer=([u,v])=>[u,v,Y+.047];
    plate([outer(a),inward(a),inward(b),outer(b)],stone,268.93);
    const [x,z]=inward(a),[r,s]=inward(b);
    plate([center,[x,z,Y],[r,s,Y],center],j%2?0x685042:0x6a5044);
    const area=.5*Math.abs((x-U)*(s-V)-(z-V)*(r-U));
    for(let i=0;i<area*48;i++){
      const t=Math.sqrt(rand())*.96,k=rand(),p=U+t*(x-U+(r-x)*k),q=V+t*(z-V+(s-z)*k);
      const d=.023+rand()*.039,o=rand()*.049;
      plate([[p-d,q+o,Y+.002],[p-d*.6,q-d,Y+.013],[p+d,q-o,Y+.003],[p+.012,q+d,Y+.008]],
        [0xa18971,0x907c75,0x504335,0xc2ab94,0x392c26][i%5]);
    }
    if(j===1||j===2)for(const t of [.18,.52,.86]){
      const p=x+(r-x)*t,q=z+(s-z)*t;
      rod([p,q,Y+.05],[p+.14,q+.053,Y+.05],.017,0x978f84);
    }
  }
  const [rad,n,size]=R.crown,[offset,stake]=R.stakes;
  for(const d of [-offset,offset]){
    rod([U+d*.26,V+d,Y],[U+d*.26,V+d,Y+stake],.025,0x746252);
    rod([U+d*.26,V+d,Y+stake-.14],[U,V,Y+stake-.16],.017,0x595045);
  }
  rod([U,V,Y],[U,V,Y+H-.32],.054,0x735744);
  for(let j=0;j<8;j++){
    const a=j*Math.PI/4,x=rad*Math.cos(a),z=rad*Math.sin(a);
    rod([U+x*.19,V+z*.19,Y+.03],[U+x*.059,V+z*.059,Y+.66],.082,0x164336);
    const high=Y+H-.045-.16*(j%4);
    rod([U,V,Y+1.78+.13*j],[U+x*.83,V+z*.83,high],.017,0x6d5540);
    if(shapes.leaf)for(let k=0;k<n;k++){
      const t=2.4*k+a,r=Math.sqrt(k/21)*.61;
      const [X,Z]=point(U+x*.76+r*Math.cos(t),V+z*.76+r*Math.sin(t));
      shapes.leaf(X,high+.26*Math.sin(k*5.18),Z,size,size*1.3,size,
        [0x597333,0x405929,0x74823a][k%3],t,.27*Math.cos(a));
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
  const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.85}));
  m.castShadow=m.receiveShadow=true;m.name='Brooks / loading dock, ramp and return';
  scene.add(m);
  return m;
}
