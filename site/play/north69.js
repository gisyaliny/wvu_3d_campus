// North side of the stadium: stairs with handrails, shrub beds, map sign, lecterns and the WV sculpture (params/north69.js).
import {solid62} from './evansdale62.js';
import {paint} from './arenas.js';
import {inside} from './params/evansdale62.js';
import {flights69,onFlight,beds69,hedges69,sculpture69,mapSign69,lecterns69} from './params/north69.js';
import {flying} from './flying69.js';

const concrete=0xc4beb1,nosing=0xd3cdc0,riser=0x77736b,steel=0xa9aeb1,navy='#14284b';
export function buildNorth69(scene,world,{box,post,leaf},low){
  const g=world.groundAt,S=solid62(low),{quad,tube}=S;
  for(const f of flights69){
    const n=Math.round((f.top-f.foot)/.155),run=(f.b-f.a)/n,rise=(f.top-f.foot)/n,side=f.half+.05;
    const q=(s,o,y)=>{const [x,z]=onFlight(f,s,o);return [x,y,z];};
    for(let i=0;i<n;i++){
      const s=f.a+i*run,y=f.foot+(i+1)*rise-rise*.35;   // treads straddle the slope the walker follows
      quad(q(s,-side,y-rise),q(s,side,y-rise),q(s,side,y),q(s,-side,y),riser);
      quad(q(s,-side,y),q(s,side,y),q(s+.05,side,y),q(s+.05,-side,y),nosing);
      quad(q(s+.05,-side,y),q(s+.05,side,y),q(s+run,side,y),q(s+run,-side,y),concrete);
      for(const o of [-side,side])quad(q(s,o,y),q(s+run,o,y),q(s+run,o,y-1.1),q(s,o,y-1.1),concrete);
    }
    for(const o of f.rails){
      const y=s=>f.foot+(f.top-f.foot)*(s-f.a)/(f.b-f.a);
      for(const h of [.5,.92])tube(q(f.a,o,y(f.a)+h),q(f.b,o,y(f.b)+h),.024,steel);
      for(const s of [f.a,(f.a+f.b)/2,f.b])tube(q(s,o,y(s)-.15),q(s,o,y(s)+.92),.024,steel);
      for(const [s,e] of [[f.a,-.3],[f.b,.3]])tube(q(s,o,y(s)+.92),q(s+e,o,y(s)+.92),.024,steel);
    }
  }
  // Low golden juniper and a few dark evergreens, by a fixed pattern inside each bed.
  for(const [k,ring] of [...beds69,...hedges69].entries()){
    const x=ring.map(p=>p[0]),z=ring.map(p=>p[1]),hedge=k>=beds69.length,step=hedge?.9:low?1.9:1.25;let n=0;
    for(let u=Math.min(...x)+.4;u<Math.max(...x);u+=step)for(let v=Math.min(...z)+.4;v<Math.max(...z);v+=step){
      const a=u+.35*Math.sin(u*9.1+v*5.3+k),b=v+.35*Math.cos(u*4.7-v*8.9);
      if(!inside(a,b,ring))continue;
      const dark=hedge||(n++*7+k)%5===0,h=hedge?1.05:dark?.55:.75+.35*Math.abs(Math.sin(a*3.1+b)),w=hedge?1.3:dark?.8:1.45,y=g(a,b),c=dark?0x46592f:[0xb0a04a,0x9f9a45,0xc0ab50][n%3];
      for(let i=0;i<(low?1:2);i++)leaf(a+i*.3,y+h*.42,b-i*.25,w,h,w*.9,c,n*1.7+i*1.3);
    }
  }
  // Interpretive lecterns.
  for(const [x,z] of lecterns69){const y=g(x,z);box(x,y+.5,z,.1,1,.1,0x24282c);box(x,y+1.08,z,.95,.06,.62,0x24282c,.45,.5);}
  // Map sign of the gate on its concrete block, facing the street.
  {
    const [x,z]=mapSign69,y=g(x,z),yaw=Math.atan2(-.46,-.887),c=Math.cos(yaw),s=Math.sin(yaw),at=(u,d)=>[x+c*u+s*d,z-s*u+c*d];
    box(x,y+.3,z,1.75,.6,.8,0xbdb7aa,yaw);
    for(const u of [-.38,.38]){const [a,b]=at(u,0);box(a,y+1.15,b,.08,1.2,.08,0x1f4f95,yaw);}
    box(x,y+2.45,z,1.15,1.75,.14,0xe0aa2c,yaw);
    const print=(text,w,h,u,e,bg,ink)=>{const [a,b]=at(u,.08);paint(scene,text,w,h,a,y+e,b,yaw,bg,ink);};
    print('NORTHEAST GATE',1,.17,0,3.17,'#e0aa2c',navy);print('GATE MAP',.9,.8,0,2.6,'#f1efe6','#2c62a8');
    flying(quad,(u,v,d)=>{const [a,b]=at(u,.07+d);return [a,y+1.93+v,b];},.34,.02,navy);
  }
  // Polished WV on a stone base, in the lawn beside the ticket house.
  {
    const [x,z]=sculpture69,y=g(x,z),yaw=Math.atan2(-.35,-.94),c=Math.cos(yaw),s=Math.sin(yaw);
    post(x,y+.06,z,1.5,.16,0x8f8878);box(x,y+.45,z,1.3,.8,.7,0x6d675c,yaw);box(x,y+.9,z,.7,.5,.4,0x6d675c,yaw);
    flying(quad,(u,v,d)=>[x+c*u+s*(d-.12),y+2.15+v,z-s*u+c*(d-.12)],2.15,.24,0xd9dee2,0x9aa3aa,true);
  }
  S.mesh(scene,'North gate / stairs and signs');
}
