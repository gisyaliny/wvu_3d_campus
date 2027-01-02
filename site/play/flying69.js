// The flying WV as flat polygons, one unit wide and centred; proportions read off photographs of the stadium's board.
import * as T from './vendor/three.module.min.js';
const shape=pts=>pts.map(([x,y])=>[(x-474)/342,(377-y)/495]);
export const parts=[
  shape([[303,150],[370,149],[415,254],[458,158],[510,253],[548,154],[632,150],[633,233],[583,233],[522,398],[468,311],[433,391],[350,225],[308,222]]),
  shape([[470,354],[527,440],[555,363],[645,362],[645,444],[597,443],[537,604],[443,421]]),
].map(ring=>({ring,tri:T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[])}));
// at(u,v,d): point u to the reader's right, v up and d out of the wall. Draws the face, the back when asked, and the sides.
export function flying(quad,at,size,depth,color,side=color,back=false){
  for(const {ring,tri} of parts){
    const p=(i,d)=>at(ring[i][0]*size,ring[i][1]*size,d);
    for(const [a,b,c] of tri){quad(p(a,depth),p(b,depth),p(c,depth),p(c,depth),color);if(back)quad(p(c,0),p(b,0),p(a,0),p(a,0),color);}
    ring.forEach((_,i)=>{const j=(i+1)%ring.length;quad(p(i,0),p(j,0),p(j,depth),p(i,depth),side);});
  }
}
