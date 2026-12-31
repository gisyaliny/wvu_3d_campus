import {registerStreets} from './params/corridors.js';
import {redrawn} from './params/lots48.js';
import {dropped58,tones58} from './params/survey58.js';

// A crown may overhang the creek. Keep trunks and their collision circles
// outside the painted banks, including beneath elevated roadways.
export function bankFilter(creeks){
  if(!creeks?.length)return ()=>true;
  const cells=new Map(),key=(x,z)=>Math.floor(x/64)+256*Math.floor(z/64);
  for(const {points,width} of creeks)for(let j=1;j<points.length;j++){
    const [x,z]=points[j-1],[a,b]=points[j],dx=a-x,dz=b-z,w=width/2+1;
    const e={x,z,dx,dz,l:dx*dx+dz*dz||1,r:w*w};
    for(let i=Math.floor((Math.min(x,a)-w)/64);i<=Math.floor((Math.max(x,a)+w)/64);i++)
      for(let k=Math.floor((Math.min(z,b)-w)/64);k<=Math.floor((Math.max(z,b)+w)/64);k++){
        const id=i+k*256;
        if(!cells.has(id))cells.set(id,[]);
        cells.get(id).push(e);
      }
  }
  return ([x,z])=>!cells.get(key(x,z))?.some(e=>{
    const a=x-e.x,b=z-e.z,t=Math.min(1,Math.max(0,(a*e.dx+b*e.dz)/e.l));
    return (a-t*e.dx)**2+(b-t*e.dz)**2<e.r;
  });
}
// The original survey and its 4 m collision lattice are retained verbatim.
// The city apron is 8 m USGS data; sample its SW–NE triangles onto the same
// lattice so that the game and the simplified exterior render patches agree.
export function expandCity(region,inner){
  const {city}=region;
  if(!city)return inner;
  const {x0,z0,width,depth,step}=city;
  const cols=width/4+1,rows=depth/4+1,coarse=width/step+1;
  if(step!==8||city.dh.length!==coarse*(depth/step+1))throw Error('Invalid city raster');
  const heights=new Float32Array(cols*rows);
  for(let i=0,h=0;i<city.dh.length;i++){
    h=(i%coarse?h:0)+city.dh[i];
    heights[2*Math.floor(i/coarse)*cols+2*(i%coarse)]=h*.1;
  }
  delete city.dh;
  for(let j=0;j<rows;j+=2)for(let i=1,k=j*cols+1;i<cols;i+=2,k+=2)
    heights[k]=(heights[k-1]+heights[k+1])*.5;
  for(let j=1;j<rows;j+=2)for(let i=0,k=j*cols;i<cols;i++,k++){
    const offset=cols-(i&1);
    heights[k]=(heights[k-offset]+heights[k+offset])*.5;
  }
  const left=(region.x0-x0)/4,top=(region.z0-z0)/4;
  const right=left+region.cols-1,bottom=top+region.rows-1;
  for(let j=top-8;j<=bottom+8;j++){
    const b=Math.max(top,Math.min(bottom,j));
    for(let i=left-8;i<=right+8;i++){
      const a=Math.max(left,Math.min(right,i));
      const f=Math.max(0,1-Math.hypot(a-i,b-j)/8);
      const y=inner[(b-top)*region.cols+(a-left)];
      const k=cols*j+i;
      heights[k]=f===1?y:heights[k]+(y-heights[k])*f;
    }
  }
  region.inset={x0:region.x0,z0:region.z0,width:region.width,depth:region.depth,left,top,right,bottom};
  registerStreets(city);
  const parking=city.corridors?.parking?{...city.corridors.parking}:null;
  if(parking){
    let i=0;
    const replaced=new Set(dropped58);
    parking.rows=parking.rows.filter((_,k)=>!replaced.has(k));
    city.land=city.land.filter(p=>p.kind!=='parking'||!parking.remove.includes(i++));
    parking.polygons=city.land.filter(p=>p.kind==='parking'&&!redrawn(p.ring)).map(({ring})=>{
      const x=ring.map(p=>p[0]),z=ring.map(p=>p[1]);
      return {ring,tone:tones58[ring[0].join()],x0:Math.min(...x),x1:Math.max(...x),z0:Math.min(...z),z1:Math.max(...z)};
    });
  }
  Object.assign(region,{x0,z0,width,depth,cols,rows,roads:city.roads,incoming:city.corridors?.incoming,parking,
    water:city.water,land:city.land,limits:city.limits,areas:city.areas,nodes:city.nodes,creeks:city.creeks??[],
    buildings:region.buildings.concat(city.buildings),trees:region.trees.concat(city.trees)});
  delete region.city;
  return heights;
}
