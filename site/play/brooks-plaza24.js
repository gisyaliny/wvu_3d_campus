import {east,south} from './params/brooks-walk.js';
import {rose,plazaEnd,junction,wingRails} from './params/brooks-plaza24.js';

// Emit into the existing joint/rail mesh. Do not distribute aerial pixels.
export function plazas(world,face,tube){
  const ground=(f,u,v)=>world.heightAt(...f.point(u,v));
  function pt(f,u,v,dy=0){
    const [x,z]=f.point(u,v);
    return [x,world.heightAt(x,z)+dy,z];
  }
  const S=(u,v,d=.018)=>pt(south,u,v,d);
  // The outer fan crosses a diagonal in the four metre grass bank.
  // Taper the wearing course into the existing bridge apron at v=3.8.
  const E=(u,v)=>pt(east,u,v,.016+.032*Math.min(1,Math.max(0,v-3.8)));
  const paving=[0xbfb6a7,0xc4bbad,0xc6bdaf,0xc0b9ac],joint=0x90877e;
  const mix=(a,b,t)=>a+(b-a)*t;
  const edge=rose.edge;
  // Extend pavement from the R23 rectangle to the curved retaining edge.
  for(let i=1;i<=edge.length;i++){
    const a=edge[i-1][0],b=i<edge.length?edge[i][0]:.02;
    for(let j=0;j<8;j++){
      const cell=(u,k)=>S(u,mix(5.15,plazaEnd(u),k/8));
      face(cell(a,j),cell(a,j+1),cell(b,j+1),cell(b,j),paving[(i+(j>>1))%4]);
    }
  }
  // Wrap the existing bridge landing around both sides of the embankment.
  for(let i=1;i<junction.length;i++){
    const [z,a,b]=junction[i-1],[t,c,d]=junction[i];
    const n=Math.ceil((t-z)/(t>4?.14:.34));
    for(let j=0;j<n;j++){
      const row=(k,m,shift=0)=>E(mix(mix(a,c,k/n),mix(b,d,k/n),m/36),mix(z,t,k/n)+shift);
      for(let m=0;m<36;m++){
        face(row(j,m),row(j+1,m),row(j+1,m+1),row(j,m+1),paving[(i+(m>>2))%4]);
        if(j===0&&i%2===0){
          const seam=(m,d)=>{const p=row(0,m,d);p[1]+=.004;return p};
          face(seam(m,0),seam(m,.017),seam(m+1,.017),seam(m+1,0),joint);
        }
      }
    }
  }
  // The curved edge south of the medallion is lower than the bridge guards.
  for(const [frame,row,high] of [[south,edge,false],...wingRails.map(row=>[east,row,true])]){
    const iron=0x283334;
    for(let i=0;i<row.length;i++){
      const [u,v]=row[i],base=ground(frame,u,v),h=high?base+1.12:271.31;
      tube(frame,[u,v,Math.min(base,world.groundAt(...frame.point(u,v)))-.17],[u,v,h],.038,iron);
      tube(frame,[u,v,base],[u,v,base+.104],.078,0x454947);
      if(!i)continue;
      const [x,z]=row[i-1],y=ground(frame,x,z),H=high?y+1.12:271.31;
      for(const off of [0,high?.53:.31])tube(frame,[x,z,H-off],[u,v,h-off],off?.018:.033,iron);
      const k=.103/Math.hypot(x-u,z-v),dx=(z-v)*k,dz=(u-x)*k;
      const A=(q,t)=>pt(frame,x+dx*q,z+dz*q,t),B=(q,t)=>pt(frame,u+dx*q,v+dz*q,t);
      face(A(-1,.1),B(-1,.1),B(1,.1),A(1,.1),0xb2a99a);
      for(const side of [-1,1])face(A(side,.1),B(side,.1),B(side,-1.1),A(side,-1.1),0x998e7d);
    }
  }
}
