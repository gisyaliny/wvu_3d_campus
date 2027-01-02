// Entrance of the Canady Creative Arts Center (params/arts69.js).
import * as T from './vendor/three.module.min.js';
import {solid62} from './evansdale62.js';
import {inside} from './params/evansdale62.js';
import {walk69roof as R,wells,beams69,leaf69,lamp69,weeping69,flowers69,porch69} from './params/arts69.js';

const dark=0x26231f,white=0xf1efe8,wire=0xdfe3e5;
// Half width of the leaf at height t (0 to 1), one at the widest place.
export const leafWidth=t=>1.0*Math.sin(Math.PI*Math.pow(t,.62))**.85;
export function buildArts69(scene,world,{box,post,leaf},low){
  const g=world.groundAt,S=solid62(low),{quad,extrude,tube}=S;
  for(const ring of R.parts)extrude(ring,R.top-R.depth,R.top,white,0x343b45);
  // Thin shadow line in the white fascia, along the outer edge.
  R.outer.slice(1).forEach((q,i)=>{const p=R.outer[i],l=Math.hypot(q[0]-p[0],q[1]-p[1]);box((p[0]+q[0])/2,R.top-.1,(p[1]+q[1])/2,l,.07,.1,0x7d8487,-Math.atan2(q[1]-p[1],q[0]-p[0]));});
  for(const {out,wall,posts} of beams69){
    const l=Math.hypot(wall[0]-out[0],wall[1]-out[1]),yaw=-Math.atan2(wall[1]-out[1],wall[0]-out[0]),top=R.top-R.depth;
    box((out[0]+wall[0])/2,top-.16,(out[1]+wall[1])/2,l+.3,.32,.2,dark,yaw);
    for(const [x,z] of posts){const y=g(x,z)-.2;box(x,(y+top-.3)/2,z,.28,top-.3-y,.28,dark,yaw);}
  }
  // White porch with four grey glazed doors.
  {
    const {at:[x,z],out:[a,b],width,depth,height}=porch69,y=g(x,z),yaw=Math.atan2(a,b),on=(u,e,o,w,h,l,c)=>box(x+b*u+a*o,y+e,z-a*u+b*o,w,h,l,c,yaw),grey=0xa9aba8;
    on(0,height+.14,-depth/2+.1,width+.3,.28,depth+.4,white);
    for(const s of [-1,1]){on(s*width/2,height/2,-depth/2,.1,height,depth,grey);}
    on(0,height/2,-.06,width,height,.05,0x35423f);
    for(let i=0;i<=4;i++)on(-width/2+width*i/4,height/2,0,.16,height,.08,grey);
    for(const e of [.14,height-.08])on(0,e,0,width,e<1?.28:.16,.07,grey);
    for(let i=0;i<4;i++)on(-width/2+width*(i+(i%2?.14:.86))/4,1.05,.07,.04,.5,.05,0xd6d2c1);
  }
  // Shrubs in the two open beds and along them.
  for(const [k,ring] of wells.entries()){
    const x=ring.map(p=>p[0]),z=ring.map(p=>p[1]),step=low?2.2:1.35;
    for(let u=Math.min(...x);u<Math.max(...x);u+=step)for(let v=Math.min(...z);v<Math.max(...z);v+=step){
      const a=u+.4*Math.sin(v*5+k),b=v+.4*Math.cos(u*4);if(!inside(a,b,ring))continue;
      const h=.9+.5*Math.abs(Math.sin(a*2.7+b));leaf(a,g(a,b)+h*.5,b,1.5,h,1.4,[0x56703a,0x6f7f3f,0x7a5f48][Math.abs(Math.round(a*3+b))%3],a*1.9);
    }
  }
  // Leaf of bent wire on a white ball: two edges, crossing ribs, on a round concrete base.
  {
    const {at:[x,z],height,width,yaw}=leaf69,y=g(x,z),foot=y+1.15,c=Math.cos(yaw),s=Math.sin(yaw);
    const p=(t,o)=>{const u=o*width/2*leafWidth(t)+.12*Math.sin(t*3);return [x+c*u,foot+t*height,z-s*u];},n=low?14:26;
    post(x,y+.1,z,1.35,.3,0xc9c2b2);post(x,y+.32,z,.95,.2,0xd3ccbc);
    for(let i=0;i<5;i++)post(x,y+.52+.13*i,z,[.34,.46,.5,.46,.32][i],.14,white);   // the ball, in slices
    for(let i=0;i<n;i++)for(const o of [-1,1])tube(p(i/n,o),p((i+1)/n,o),.03,wire);
    for(let i=1;i<n;i++)for(const o of [-1,1]){
      const a=i/n,b=Math.min(1,a+.17);tube(p(a,o),p(b,-o),.016,wire);
    }
    tube([x,y+.9,z],p(0,0),.05,wire);
  }
  // Weeping tree: a short trunk, boughs arching over and hanging twigs.
  {
    const [x,z]=weeping69,y=g(x,z),bark=0x6b5a4a,twig=0x8a7358;tube([x,y-.1,z],[x+.1,y+1.9,z],.11,bark);
    const n=low?9:20;
    for(let i=0;i<n;i++){
      const a=i*2.399,r=.8+.9*Math.abs(Math.sin(i*1.3)),u=Math.cos(a),v=Math.sin(a),h=2.25+.35*Math.cos(i*2.1);
      const q=[[x+.1,y+1.85,z],[x+u*r*.5,y+h,z+v*r*.5],[x+u*r,y+h-.35,z+v*r],[x+u*r*1.18,y+.55+.3*Math.sin(i),z+v*r*1.18]];
      for(let k=1;k<4;k++)tube(q[k-1],q[k],.035-.009*k,k>1?twig:bark);
      for(const e of [-.28,.28]){const w=a+e;tube(q[2],[x+Math.cos(w)*r*1.25,y+.75,z+Math.sin(w)*r*1.25],.012,twig);}
      leaf(x+u*r,y+1.3,z+v*r,.7,1.6,.7,[0x9a8f5e,0x85804c][i%2],a);
    }
  }
  // Beds of yellow flowers, and the globe lamp beside the first.
  for(const ring of flowers69){
    const x=ring.map(p=>p[0]),z=ring.map(p=>p[1]),step=low?.9:.5;let k=0;
    for(let u=Math.min(...x);u<Math.max(...x);u+=step)for(let v=Math.min(...z);v<Math.max(...z);v+=step)if(inside(u,v,ring))leaf(u,g(u,v)+.16,v,.62,.34,.6,[0xe9c81c,0xf2d52a,0xd9b516][k++%3],u*3+v);
  }
  {
    const [x,z]=lamp69,y=g(x,z);post(x,y+.25,z,.13,.5,dark);post(x,y+2,z,.06,4,dark);post(x,y+4.05,z,.16,.12,dark);
    const globe=new T.Mesh(new T.SphereGeometry(.27,low?10:20,low?8:14),new T.MeshLambertMaterial({color:0xd8d6cc,emissive:0x55524a}));globe.position.set(x,y+4.35,z);globe.name='Arts center / globe lamp';scene.add(globe);
  }
  S.mesh(scene,'Arts center / entrance');
}
