// Perimeter fence, covered gates and the two field tunnels of Milan Puskar Stadium.
// Lines and canopies follow the 2026 orthophoto, canopy heights and yard levels the 2018 laser returns,
// the look of the fence and the gate names 2017 street panoramas. Coordinates as in stadium59.js.
import * as T from './vendor/three.module.min.js';
import {FIELD,toField,toWorld} from './stadium59.js';
const both=[-1,1], LEVEL=327.35, black='#17191b', post='#1d2022', pale='#b4b4ae', tan='#b9ab8f';
const HEIGHT=2.4, WAY=5.6, REACH=.55;

// Each gate: ends of its canopy, name, outward normal. One wide bay stands open so that walkers can pass.
export const gates=[
  [[-14.5,-148.6],[8,-148.6],'DIVERSIFIED ENERGY',[0,-1]],
  [[-114.5,-126.6],[-101,-126.6],'NORTHWEST GATE',[0,-1]],[[101.3,-126.6],[114.6,-126.6],'NORTHEAST GATE',[0,-1]],
  [[119,-28],[119,-5.6],'EAST GATE',[1,0]],[[119,3.5],[119,26],'EAST GATE',[1,0]],
  [[-118.5,-19],[-118.5,-6],'WEST GATE',[-1,0]],[[-118.5,8],[-118.5,19],'WEST GATE',[-1,0]],
  [[-112,100.8],[-112,111.8],'SOUTHWEST GATE',[-1,0]],[[113,100.8],[113,111.8],'SOUTHEAST GATE',[1,0]],
];
export const fences=[
  [[-101,-126.6],[-100.5,-130],[-20.5,-149.6],[-20.5,-148.6],[-14.5,-148.6]],
  [[8,-148.6],[20.5,-148.6],[20.5,-149.6],[100.5,-130.3],[101.3,-126.6]],
  [[-114.5,-126.6],[-120.6,-126.6],[-120.6,-102.4]],[[114.6,-126.6],[120.6,-126.6],[120.6,-103.3]],
  [[-120.8,-93.6],[-120.8,-83.4]],[[120.4,-94.6],[120.8,-83.4]],
  [[-120.8,-32.8],[-118.5,-31],[-118.5,-19]],[[-118.5,-6],[-118.5,8]],[[-118.5,19],[-118.5,31],[-120.8,32.8]],
  [[120.8,-32.8],[119,-31],[119,-28]],[[119,-5.6],[119,3.5]],[[119,26],[119,31],[120.8,32.8]],
  [[-120.8,83.2],[-120.4,92.2]],[[-112,111.8],[-57.5,112.2]],
  [[120.8,83.2],[113,91.5],[113,100.8]],[[113,111.8],[57.5,112.2]],
];
const lerp=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t);
// Bays of a gate: [start,end,open] along the canopy.
export function bays([a,b]) {
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]),side=(l-WAY)/2,n=Math.max(1,Math.round(side/4));
  const cuts=[...Array.from({length:n+1},(_,i)=>side*i/n),...Array.from({length:n+1},(_,i)=>side+WAY+side*i/n)];
  return cuts.slice(1).map((v,i)=>[cuts[i]/l,v/l,i===n]);
}
// Panels that stop a walker: fences, closed bays and the leaves folded back at the open one.
export function panels() {
  const list=fences.flatMap(line=>line.slice(1).map((q,i)=>[line[i],q]));
  for(const gate of gates) {
    const [a,b,,out]=gate;
    for(const [t,u,open] of bays(gate)) {
      const p=lerp(a,b,t),q=lerp(a,b,u);
      if(!open)list.push([p,q]);
      else for(const e of [p,q])list.push([e,[e[0]-out[0]*WAY/2,e[1]-out[1]*WAY/2]]);
    }
  }
  return list;
}

// Field tunnels, given for the east side. They leave the south corners under the seats, pass below
// the concourse and end in the service yards beside the Puskar Center, 1.4 m above the turf.
const PORTAL=112.3, YARD=328.75, END=122, OUTER=57.3, CEILING=333.2;
const inner=[[24.6,87.3],[33,99],[33,PORTAL]], outer=[[32.3,73.5],[45,88],[45.4,99],[45.4,PORTAL]];
const hall=[[23.8,74.4],[32,74.2],...outer.slice(1,-1),[45.4,PORTAL+.8],[33,PORTAL+.8],...inner.toReversed().slice(1),[23.8,87.3]];
const pier=[[24.3,75],[25.6,75],[25.6,76.3],[24.3,76.3]];
export const stairTower=[[45.4,PORTAL],[49.4,PORTAL],[49.6,117.5],[47.5,118.7],[45.4,117.5]];
// Front and inner side of the terraces beside the corner stairs.
export const terraces=[[[-119,99.5],[-74.3,99.5]],[[-74.3,99.5],[-74.3,86]],[[112,99.5],[74.3,99.5]],[[74.3,99.5],[74.3,86]]];
const yardFrom={[-1]:27.6,1:22.7};
const flip=(side,ring)=>ring.map(([x,z])=>[side*x,z]);
const inside=(ring,x,z)=>{
  let odd=false,[u,v]=ring.at(-1);
  for(const [a,b] of ring){if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))odd=!odd;u=a;v=b;}
  return odd;
};
const hallFloor=z=>LEVEL+.07+(YARD-LEVEL-.07)*Math.min(1,Math.max(0,(z-77)/(PORTAL-77)));
const thin=([a,b],w=.06)=>{
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l*w,(b[0]-a[0])/l*w];
  return [[a[0]+n[0],a[1]+n[1]],[b[0]+n[0],b[1]+n[1]],[b[0]-n[0],b[1]-n[1]],[a[0]-n[0],a[1]-n[1]]];
};
const yardWalls=side=>[[[yardFrom[side],PORTAL],[33,PORTAL]],[[45.4,PORTAL],[OUTER,PORTAL]],[[OUTER,PORTAL],[OUTER,END]]];
export function gateBlocks() {
  const rings=panels().map(p=>thin(p));
  for(const side of both)rings.push(...yardWalls(side).map(p=>flip(side,thin(p,.15))),flip(side,stairTower));
  rings.push(...terraces.map(p=>thin(p,.2)),[[-28,112.5],[27.4,112.5],[27.4,115.4],[22.4,115.4],[22.4,113.9],[-28,113.9]]);
  return rings.map((ring,i)=>({id:'gate-'+i,ring:ring.map(toWorld)}));
}
// The yards lie as much as 8 m below the concourse; the 4 m survey terrain smears that drop.
export function yardHoles() {
  return both.map(side=>{
    let ring=flip(side,[[yardFrom[side],PORTAL],[OUTER,PORTAL],[OUTER,END],[yardFrom[side],END]]).map(toWorld);
    if(ring.reduce((sum,[x,z],i)=>{const [u,v]=ring[(i+1)%4];return sum+x*v-u*z;},0)<0)ring=ring.toReversed();
    const x=ring.map(p=>p[0]),z=ring.map(p=>p[1]);
    return {ring,x0:Math.min(...x),x1:Math.max(...x),z0:Math.min(...z),z1:Math.max(...z)};
  });
}
// The tunnel lies under seats and concourse, so it needs the walker's present height.
// Probes without one keep the upper surface. The yards are open to the sky and need none.
export function tunnelLayers(heightAt,obstacleAt) {
  const far=(x,z)=>Math.abs(x-FIELD[0])>140||Math.abs(z-FIELD[1])>140;
  const local=(x,z)=>{const [u,v]=toField(x,z);return [Math.abs(u),v,u<0?-1:1];};
  const covered=(x,z,y)=>{
    if(!(y<331.5)||far(x,z))return false;
    const [u,v]=local(x,z);
    return v>74&&v<PORTAL+.8&&inside(hall,u,v);
  };
  return {
    covered,
    heightAt(x,z,y) {
      if(far(x,z))return heightAt(x,z,y);
      const [u,v,side]=local(x,z);
      if(v>=PORTAL&&v<END&&u>yardFrom[side]&&u<OUTER) {
        const edge=heightAt(...toWorld([side*u,END+.05]));
        return YARD+(edge-YARD)*(v-PORTAL)/(END-PORTAL);
      }
      if(!covered(x,z,y))return heightAt(x,z,y);
      // The survey under the turf is uneven, so ease onto the tunnel floor over the first 3 m.
      const du=u-23.8,dv=v-74.3,t=Math.min(1,Math.max(0,Math.min(du,dv)/3));
      if(t===1)return hallFloor(v);
      const turf=heightAt(...toWorld(du<dv?[side*23.8,v]:[side*u,74.3]));
      return turf+(hallFloor(v)-turf)*t;
    },
    obstacleAt(x,z,y) {
      const [u,v,side]=far(x,z)?[0,0,1]:local(x,z);
      // Parapet above the portal, seen from the concourse.
      if(u>33&&u<45.4&&Math.abs(v-PORTAL)<REACH+.15&&!(y<331.5)) {
        const [a,b]=toWorld([0,0]),[c,d]=toWorld([0,v<PORTAL?-1:1]);
        return [c-a,d-b];
      }
      if(!covered(x,z,y))return obstacleAt(x,z,y);
      for(const line of [inner,outer,[...pier,pier[0]]])for(let i=1;i<line.length;i++) {
        const [a,b]=line[i-1],dx=line[i][0]-a,dz=line[i][1]-b;
        const t=Math.min(1,Math.max(0,((u-a)*dx+(v-b)*dz)/(dx*dx+dz*dz))),p=u-a-t*dx,q=v-b-t*dz;
        if(p*p+q*q>REACH*REACH)continue;
        const [e,f]=toWorld([0,0]),[g,h]=toWorld([side*p,q]);
        return [g-e,h-f];
      }
      return null;
    }
  };
}

// Pickets as a repeated strip: 8 per metre with two rails. Mipmaps fade it with distance.
function picketMap() {
  const w=64,h=128,data=new Uint8Array(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++) {
    const e=y/h*HEIGHT,solid=(x%8<2&&e>.06)||(e>.16&&e<.21)||(e>2.13&&e<2.18);
    data.set([23,25,27,solid?255:0],(y*w+x)*4);
  }
  const map=new T.DataTexture(data,w,h);
  map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.anisotropy=8;map.needsUpdate=true;
  return map;
}

export function gatesAndTunnels(root,{batch,paint},ground) {
  const {quad,box,finish}=batch(root,'Stadium gates and tunnels');
  const Y=e=>e-LEVEL,at=[],uv=[],index=[];
  for(const [a,b] of panels()) {
    const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/2.4)),yaw=-Math.atan2(b[1]-a[1],b[0]-a[0]);
    for(let i=0;i<=n;i++) {
      const p=lerp(a,b,i/n),y=ground(...p);
      box(p[0],y+HEIGHT/2,p[1],.08,HEIGHT+.1,.08,post,yaw);
      if(i===n)break;
      const q=lerp(a,b,(i+1)/n),h=ground(...q),k=at.length/3,s=l*i/n,t=l*(i+1)/n;
      at.push(p[0],y,p[1],q[0],h,q[1],q[0],h+HEIGHT,q[1],p[0],y+HEIGHT,p[1]);
      uv.push(s,0,t,0,t,1,s,1);index.push(k,k+1,k+2,k,k+2,k+3);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(at,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.setIndex(index);
  const pickets=new T.Mesh(geometry,new T.MeshBasicMaterial({map:picketMap(),transparent:true,depthWrite:false,side:T.DoubleSide}));
  pickets.name='Stadium fence';
  root.add(pickets);

  for(const gate of gates) {
    const [a,b,name,out]=gate,l=Math.hypot(b[0]-a[0],b[1]-a[1]),yaw=-Math.atan2(b[1]-a[1],b[0]-a[0]);
    const mid=lerp(a,b,.5),level=ground(...mid),roof=level+3.25;
    const spot=(p,o)=>[p[0]+out[0]*o,p[1]+out[1]*o];
    // Paired posts either side of the leaves; the wide bay has none.
    const list=bays(gate),marks=[0,...list.map(v=>v[1])];
    marks.forEach((t,i)=>{
      const p=lerp(a,b,t),y=ground(...p);
      box(p[0],(y+roof)/2,p[1],.2,roof-y,.2,black,yaw);
      const [x,z]=spot(p,.14);
      if(i%2===0){box(x,y+2.55,z,.44,.5,.05,'#e0a526',yaw);const [u,v]=spot(p,.17);box(u,y+2.55,v,.38,.44,.05,'#343a40',yaw);}
    });
    const [x,z]=spot(mid,.35);
    box(x,roof+.09,z,l+.9,.14,2.7,'#788d9c',yaw);box(x,roof-.03,z,l+.8,.1,2.6,black,yaw);
    for(const o of [-.75,1.5]){const [u,v]=spot(mid,o);box(u,roof-.13,v,l+.7,.18,.12,black,yaw);}
    const [u,v]=spot(mid,1.72);
    box(u,roof-.22,v,5,.62,.06,'#e0a526',yaw);
    const [s,w]=spot(mid,1.76);
    paint(root,name,4.88,.5,s,roof-.22,w,Math.atan2(out[0],out[1]),'#40464c','#eceae2');
  }

  for(const side of both) {
    const wall=(p,q,lo,hi,color)=>quad([side*p[0],lo[0],p[1]],[side*q[0],lo[1],q[1]],[side*q[0],hi[1],q[1]],[side*p[0],hi[0],p[1]],color);
    const 
      // The group stands on the surveyed turf, a little off LEVEL. The first corners meet the turf itself.
      shift=ground(side*39,PORTAL+.001)-Y(YARD),floorAt=([x,z])=>x<33&&z<88?.09:Y(z<PORTAL?hallFloor(z):YARD)+shift+.02,
      roofAt=([x,z])=>Y(Math.min(CEILING,z<76?331.2:331.2+(z-76)*.45));
    const upper=p=>ground(side*p[0],PORTAL-.6)+1.1;
    for(const [line,color] of [[inner,'#77746d'],[outer,'#77746d']])for(let i=1;i<line.length;i++) {
      const [p,q]=[line[i-1],line[i]];
      wall(p,q,[floorAt(p)-.3,floorAt(q)-.3],[roofAt(p),roofAt(q)],color);
    }
    // Asphalt below, slab above, with a row of fixtures down the middle.
    const outline=[[24.6,75.2],...outer,...inner.toReversed()];
    for(const f of T.ShapeUtils.triangulateShape(outline.map(p=>new T.Vector2(...p)),[])) {
      const [a,b,c]=f.map(i=>outline[i]);
      for(const [level,color] of [[floorAt,'#4c4f51'],[roofAt,'#55554f']])
        quad(...[a,b,c,c].map(p=>[side*p[0],level(p),p[1]]),color);
    }
    for(const [x,z] of [[33,84],[37,92],[39.2,99],[39.2,106]])box(side*x,Y(332.95)-(z<85?.35:0),z,1.6,.1,.3,'#f4f0dc');
    box(side*24.95,Y(329.4),75.65,1.2,4.4,1.2,tan);
    // Yard: retaining walls with a parapet, the lintel, and a floor meeting the drive.
    for(const [p,q] of yardWalls(side).slice(0,2))wall(p,q,[Y(327),Y(327)],[upper(p),upper(q)],pale);
    wall([33,PORTAL],[45.4,PORTAL],[Y(CEILING),Y(CEILING)],[upper([33]),upper([45.4])],pale);
    for(let z=PORTAL;z<END-.1;z+=(END-PORTAL)/4) {
      const p=[OUTER,z],q=[OUTER,z+(END-PORTAL)/4],top=r=>ground(side*(OUTER+.5),r[1])+.9;
      wall(p,q,[Y(327),Y(327)],[top(p),top(q)],pale);
    }
    const x0=yardFrom[side];
    wall([x0,PORTAL],[x0,114.4],[Y(327),Y(327)],[ground(side*(x0-1),PORTAL)+.2,ground(side*(x0-1),114.4)+.2],pale);
    // The last row runs on below the drive, which hides the seam.
    const hold=(v,lo,hi)=>Math.min(Math.max(v,lo+.01),hi-.01);
    const n=15,m=6,spot=(i,j)=>{
      const x=side*(x0+(OUTER-x0)*i/n),z=j===m?END+.8:PORTAL+(END-PORTAL)*j/(m-1);
      return [x,j===m?ground(x,z)-.12:ground(side*hold(Math.abs(x),x0,OUTER),hold(z,PORTAL,END))+.02,z];
    };
    for(let i=0;i<n;i++)for(let j=0;j<m;j++)quad(spot(i,j),spot(i+1,j),spot(i+1,j+1),spot(i,j+1),'#54575a');
    stairTower.forEach((p,i)=>wall(p,stairTower[(i+1)%5],[Y(327),Y(327)],[Y(337.2),Y(337.2)],tan));
  }
  finish();
}
