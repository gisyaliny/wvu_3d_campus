import * as T from './vendor/three.module.min.js';
import {south,east,southBeds,southCoping,walk23 as trim,stairLevel,flightBase,southEntry as entry} from './params/brooks-walk.js';

// Granular, non-photographic finish. Use a fixed sample sequence so the
// faces do not shimmer between loads. Reuse the map across stair batches.
let grit;
export function stoneGrain(){
  if(grit)return grit;
  const pixels=new Uint8Array(128*128*4);
  let seed=1129;
  for(let i=0;i<pixels.length;i+=4){
    const g=234+((seed=seed*16807%2147483647)%22);
    pixels.set([g,g,g,255],i);
  }
  grit=new T.DataTexture(pixels,128,128);
  grit.wrapS=grit.wrapT=T.RepeatWrapping;
  grit.magFilter=T.LinearFilter;grit.minFilter=T.LinearMipmapLinearFilter;
  grit.generateMipmaps=grit.needsUpdate=true;
  return grit;
}

export function walkDetails23(world){
  const pos=[],rgb=[],ix=[],uv=[],ink=new T.Color();
  let seed=154;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const pale=0xd1c5b3,base=0xa39583,earth=0x62523e,joint=0x95867b,iron=0x333a3b;
  function vertex(f,u,v,y){
    const [x,z]=f.point(u,v);
    return [x,y,z];
  }
  function face(a,b,c,d,col){
    const n=pos.length/3;
    pos.push(...a,...b,...c,...d);ix.push(n,n+1,n+2,n,n+2,n+3);
    const l=(a,b)=>Math.hypot(...a.map((q,i)=>q-b[i]));
    const r=l(a,b)*.75,s=l(b,c)*.75;
    uv.push(0,0,r,0,r,s,0,s);
    ink.set(col);for(let i=0;i<4;i++)rgb.push(ink.r,ink.g,ink.b);
  }
  function slab(f,a,b,v,w,y,h,col){
    const corners=[[a,v],[a,w],[b,w],[b,v]];
    const cap=z=>corners.map(([x,t])=>vertex(f,x,t,typeof z==='function'?z(x,t):z));
    const top=cap(h),low=cap(y);
    face(...top,col);face(...low.slice().reverse(),col);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;face(top[i],low[i],low[j],top[j],col);
    }
  }
  const S=(...p)=>slab(south,...p),E=(...p)=>slab(east,...p);
{
  const stations = [[13.16,276.33],[15.23,277.37],[16.79,277.37],[19.20,278.60],[20.38,278.60],[22.62,279.68]];
  for (let i = 0; i < stations.length - 1; i++) {
    const [uA, lA] = stations[i];
    const [uB, lB] = stations[i + 1];
    const span = uB - uA;
    const nMod = Math.ceil(span / 0.72);
    const modW = span / nMod;
    for (let m = 0; m < nMod; m++) {
      const u0 = uA + m * modW;
      const u1 = u0 + modW;
      const l0 = lA + (lB - lA) * (u0 - uA) / span;
      const l1 = lA + (lB - lA) * (u1 - uA) / span;
      const bodyBot = (u) => l0 + (l1 - l0) * (u - u0) / modW - 2.3;
      const bodyTop = (u) => l0 + (l1 - l0) * (u - u0) / modW - 0.075;
      S(u0, u1, 6.065, 6.37, bodyBot, bodyTop, 0xa79984);
      const capBot = (u) => l0 + (l1 - l0) * (u - u0) / modW - 0.075;
      const capTop = (u) => l0 + (l1 - l0) * (u - u0) / modW + 0.018;
      S(u0 + 0.005, u1 - 0.005, 6.048, 6.402, capBot, capTop, 0xcbbaa4);
    }
  }
}

  const grass=(x,z)=>world.heightAt(...south.point(x,z));
  function tube(a,b,r,col){
    const A=new T.Vector3(...vertex(south,...a)),B=new T.Vector3(...vertex(south,...b));
    const d=B.clone().sub(A).normalize(),e=new T.Vector3(0,0,1);
    if(Math.abs(d.z)>.97)e.set(0,1,0);
    e.cross(d).normalize().multiplyScalar(r);
    const t=d.clone().cross(e);
    const arc=(p,i)=>p.clone().addScaledVector(e,Math.cos(i*Math.PI/3)).addScaledVector(t,Math.sin(i*Math.PI/3)).toArray();
    for(let j=0;j<6;j++)face(arc(A,j),arc(A,j+1),arc(B,j+1),arc(B,j),col);
  }

  // Staggered brick faces where the high-return shelves meet the low entry.
  function wall(fixed,a,b,foot,top,along,sign=1){
    const edge=(u,y,s=0)=>along?vertex(south,u,fixed+sign*s,y):vertex(south,fixed-sign*s,u,y);
    const height=.078,span=.214;
    for(let j=0;top-j*height>foot;j++){
      const high=top-j*height-.009,low=Math.max(foot,high-height+.011);
      if(low>=high)continue;
      for(let i=0;a+i*span-(j%2)*span/2<b;i++){
        const x=a+i*span-(j%2)*span/2,l=Math.max(a,x+.006),r=Math.min(b,x+span-.006);
        if(r<=l)continue;
        const d=.012+random()*.006;
        face(edge(l,low,d),edge(r,low,d),edge(r,high,d),edge(l,high,d),
          [0x864839,0x8f5045,0x77443b,0x935548][Math.floor(random()*4)]);
      }
    }
  }
  for(const [a,b,v,h] of southCoping){
    const bottom=Math.max(270.48,stairLevel(a,5.3)-.1);
    wall(6.04,a,b,bottom,h-.119,true,-1);
    wall(v,a,b,Math.min(bottom,world.groundAt(...south.point(a,v))-.15),h-.119,true);
    wall(a,6.04,v,Math.min(bottom,stairLevel(a-.02,5.3)),h-.119,false);
  }
  wall(9.56,2.4,6.04,272.9,276.69,false);
  wall(10.76,2.4,6.04,275.0,276.69,false,-1);
  wall(2.4,9.56,10.76,274.2,276.69,true,-1);
  const [c0,c1,c2,c3]=trim.corner,H=southBeds[0][4];
  S(c0,c1,c2,c3,270.1,H-trim.cap,joint);
  S(c0-.027,c1,c2,c3+.015,H-trim.cap,H,pale);
  wall(c0,c2,c3,270.56,H-trim.cap,false);
  wall(c3,c0,c1,270.6,H-trim.cap,true);
  for(const [l,r,v,soil,h] of southBeds){
    const w=trim.face,p=h-trim.cap,foot=flightBase(world.groundAt,l,r,0,v);
    S(l,r,-.006,v,foot,soil,earth);
    S(l,l+w,0,v,foot,p,joint);S(l+w,r,v-w,v,foot,p,joint);
    wall(l,0,v,foot,p,false);wall(v,l,r,foot,p,true);
    S(l-.034,l+w+.035,-.012,v+.034,p,h,pale);
    S(l+w+.035,r,v-w-.035,v+.034,p,h,pale);
    for(let j=1;j*1.05<v;j++)S(l-.035,l+w+.036,j*1.05,j*1.05+.013,h,h+.002,joint);
    for(let j=1;j*.96<r-l-.34;j++)S(r-j*.96,r-j*.96+.011,v-w-.036,v+.035,h,h+.002,joint);
    for(let j=0;j<135;j++){
      const u=l+w+.06+random()*(r-l-w-.16),z=.09+random()*(v-w-.18);
      const pt=(x,y,t)=>vertex(south,u+x,z+y,soil+t);
      face(pt(-.041,0,.002),pt(0,.034,.01),pt(.054,.003,.007),pt(0,-.028,.002),
        [0x846c51,0x938471,0x6b5947][j%3]);
    }
  }
  const [a,b,v,h]=trim.back;
  S(a,b,0,v,southBeds[1][3]-.012,h,0x9b9481);
  S(a,b,0,v,h-.114,h+.009,0x676448);
  // Set the grip into the wall along the rising first flight, with stand-offs.
  for(const [l,r] of [[3.71,4.67],[4.67,7.43]]){
    const t=u=>stairLevel(u,4.7)+.934;
    tube([l,4.014,t(l)],[r,4.014,t(r)],.023,iron);
    for(const x of [l+.18,r-.18])tube([x,l<4?c3-.04:3.85,t(x)-.04],[x,4.014,t(x)],.017,iron);
  }
  // Extend the inner turning slab up to the central pier. The former
  // half-metre opening left the edge of the last flight hanging in space.
  const [l,r,g,w]=trim.gap,low=flightBase(world.groundAt,l,r,g,w);
  S(l,r,g,w,low,(u)=>stairLevel(u,g)+.031,base);

  // A textured threshold and a continuously supported seam to the low walk.
  const sill=entry.sill;
  S(entry.lower,entry.upper,.012,trim.sillStrip,sill+.018,sill+.029,0x857c6d);
  for(const x of [entry.lower+.13,entry.upper-.13])
    S(x,x+.012,.105,entry.end,sill+.018,sill+.021,joint);
  S(.408,.861,.0,3.16,270.25,sill+.017,0x998c79);
  S(1.19,3.72,3.16,3.38,270.25,sill+.017,0xbeb6a8);
  // Continue the walk to the west return. A darker drip strip and inset
  // joint covers stop at the vestibule, clear of the door leaves.
  const [west,,end]=trim.west;
  const xGrid=[west,-5.53,-4.29,-3.20,-2.77,entry.lower+.011];
  const zGrid=[-.023,trim.drip,1.01,2.02,3.13,4.16,end];
  for(let i=1;i<xGrid.length;i++)for(let j=1;j<zGrid.length;j++){
    const a=xGrid[i-1],b=xGrid[i],l=zGrid[j-1],r=zGrid[j];
    const y=(u,v)=>grass(u,v)+.015;
    S(a,b,l,r,270.31,y,j===1?joint:[0xb8afa0,0xbeb6a9,0xb9b0a2][(i+j)%3]);
    S(a,b,l,l+.012,y,(u,v)=>y(u,v)+.003,0x90877e);
    if(i!==5)S(a,a+.012,l,r,y,(u,v)=>y(u,v)+.002,0x8e867d);
  }
  for(let j=0;j<135;j++){
    const u=west+.035+(entry.lower-west-.078)*random(),z=.032+random()*.151;
    const y=grass(u,z)+.022;
    const p=(x,v,h)=>vertex(south,u+x,z+v,y+h);
    face(p(-.02,-.011,0),p(-.005,.02,.009),p(.032,0,.004),p(0,-.021,0),
      [0x8f7a66,0xb6a28e,0x665a49][j%3]);
  }
  for(let i=0;i<16;i++){
    const x=entry.lower+(1.2-entry.lower)*i/16,b=x+(1.2-entry.lower)/16;
    const level=(u,v)=>grass(u,v)+.018;
    S(x,b,entry.end,entry.end+.77,270.09,level,0xb6a895);
  }

  // The uphill planting strip follows the collidable bank. The approach
  // at the high end ties the step cap to the OSM walk to Woodburn.
  function surf(f,us,vs,get,tints){
    const at=(x,t)=>vertex(f,x,t,get(x,t));
    for(let i=1;i<us.length;i++)for(let j=1;j<vs.length;j++){
      const a=us[i-1],b=us[i],l=vs[j-1],r=vs[j];
      face(at(a,l),at(a,r),at(b,r),at(b,l),tints[(i+3*j)%tints.length]);
    }
  }
  const ticks=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
  surf(south,ticks(12.86,22.62,33),ticks(0,3.91,16),(u,v)=>grass(u,v)+.018,[0x818252,0x797e4c,0x848153]);
  surf(south,ticks(22.62,23.95,6),ticks(0,2.87,11),(u,v)=>grass(u,v)+.018,[0x818252,0x797e4c,0x848153]);
  surf(south,ticks(22.62,24.64,9),ticks(6.04,7.23,7),(u,v)=>grass(u,v)+.019,[0xc1b6a6]);
  // Close the front of the planting strip and the end of the stair island.
  S(12.84,12.92,0,3.94,flightBase(world.groundAt,12.84,12.92,0,3.94),
    (u,v)=>Math.max(grass(12.95,v),stairLevel(12.87,v))+.03,base);

  // Low stem assemblies under the measured canopy envelopes. No separate
  // scenery or texture loads. The smaller branch tips are two-sided sprays.
  for(const [x,z,y,rx,rz,ry] of trim.shrubs){
    const soil=x<4.67?southBeds[0][3]:x<7.43?trim.back[3]:grass(x,z);
    tube([x,z,soil-.08],[x,z,y],.046,0x625342);
    for(let i=0;i<12;i++){
      const t=i*2.4,q=i/12-.45,m=Math.sqrt(1-q*q);
      const X=x+rx*.63*m*Math.cos(t),Z=z+rz*.65*m*Math.sin(t),Y=y+ry*q;
      tube([x,z,soil+(y-soil)*.45],[X,Z,Y],.015,0x514635);
      const [min,span,number]=trim.leaf;
      for(let j=0;j<number;j++){
        const k=random()*6.28,p=random()*2-1,d=Math.sqrt(1-p*p);
        const A=X+.34*rx*Math.cos(k)*d,B=Z+.32*rz*Math.sin(k)*d,C=Y+ry*.38*p;
        const r=min+span*random(),c=Math.cos(k)*r,s=Math.sin(k)*r;
        face(vertex(south,A-c,B-s,C),vertex(south,A-.54*s,B+.54*c,C+r*.70),
          vertex(south,A+c,B+s,C+r),vertex(south,A+.51*s,B-.51*c,C+r*.42),
          [0x40542a,0x627b3e,0x778449,0x657c3f,0x95a251,0x40542a,0x627b3e,0x778449,0xe4e2d5,0xf1eee6][Math.floor(random()*(x>10?10:5))]);
      }
    }
  }

  // Wing walls anchor the bridge sides above the steep toe; maintain the
  // existing lower path, and keep the exposed girder's bottom elevation.
  const [x0,x1,d,drop]=trim.bridgeCollar;
  for(const s of [-1,1]){
    const v=s*east.width/2,q=v+s*d,l=Math.min(v,q),r=Math.max(v,q);
    let foot=Infinity;
    for(const u of [x0,x1])for(const z of [v,q])foot=Math.min(foot,world.groundAt(...east.point(u,z))-.21);
    E(x0,x1,l,r,foot,east.deck-.055,base);
    E(x0-.035,x1+.02,l-.025,r+.025,east.deck-.067,east.deck+.058,pale);
    const t=s*(east.width/2-.085);
    E(x0+.104,x1-.08,t-.065,t+.065,east.deck-drop,east.deck-.173,0x807668);
    // Slightly darker wearing edge and a thin expansion seat at the threshold.
    const z=s*(east.width/2-.17);
    for(let j=1;j<trim.deckStrips.length;j++){
      const a=z-s*trim.deckStrips[j-1],b=z-s*trim.deckStrips[j];
      E(0,east.abut,Math.min(a,b),Math.max(a,b),east.deck,east.deck+.002,
        [0x8a8276,0x93897a,0xa29685,0xaaa092,0xb5ab9a,0xbdb4a2][j-1]);
    }
  }
  for(const u of [.044,east.abut-.082]){
    E(u-.037,u+.037,-1.57,1.57,east.deck+.001,east.deck+.009,iron);
    for(const d of [-.038,.038])E(u+d-.009,u+d+.009,-1.57,1.57,east.deck+.003,east.deck+.012,0x92897a);
    for(let i=-7;i<=7;i++)E(u-.008,u+.008,i*.206-.008,i*.206+.008,east.deck+.008,east.deck+.012,0x8d8c86);
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geom.setIndex(ix);geom.computeVertexNormals();geom.computeBoundingSphere();
  const mesh=new T.Mesh(geom,new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,map:stoneGrain(),roughness:.88
  }));
  mesh.castShadow=mesh.receiveShadow=true;
  mesh.name='Brooks / entry terraces, upper bank and abutment';
  return mesh;
}
