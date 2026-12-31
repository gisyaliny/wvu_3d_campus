// The Mountainlair parking deck, the lane behind Wise Library, Birch Street and raised kerbs.
// Positions: params/site58.js. Sizes follow the street panoramas.
import {deck58,furniture58} from './params/site58.js';
import {kerbs54} from './params/rec-site54.js';

const concrete=0xb9b4a8,brick=0x8e4c3b,shade=0x17191c,steel=0x596066,dark=0x25292e,galv=0x8d9498;

export function buildSite58(world,{box,post},low){
  const g=world.groundAt;
  // Local frame of a wall: u along it, d outwards (left of a->b in plan is the inside).
  const wall=([ax,az],[bx,bz])=>{
    const l=Math.hypot(bx-ax,bz-az),c=(bx-ax)/l,s=(bz-az)/l,yaw=-Math.atan2(s,c),at=(u,d=0)=>[ax+c*u-s*d,az+s*u+c*d];
    return {l,at,yaw,foot:u=>g(...at(u,1.9)),put:(u,y,d,w,h,t,color,tilt=0)=>{const [x,z]=at(u,d);box(x,y,z,w,h,t,color,yaw,tilt);}};
  };
  const {top,rail,sides,entry}=deck58;
  sides.forEach(([a,b],side)=>{
    const f=wall(a,b),n=Math.round(f.l/9.3),step=f.l/n,open=side?null:entry,mid=(top+290)/2-.15;
    for(let u=0;u<f.l;u+=2){
      const w=Math.min(2,f.l-u),y=f.foot(u+w/2)-.6;
      if(top-.6>y)f.put(u+w/2,(top-.6+y)/2,-.55,w,top-.6-y,.12,shade);
    }
    f.put(f.l/2,top-.29,-1.35,f.l,.66,4.1,concrete);
    for(const h of [.35,.7,rail])f.put(f.l/2,top+h,.4,f.l,.05,.05,steel);
    for(let u=0;u<=f.l;u+=low?3.1:1.55)f.put(u,top+rail/2,.4,.05,rail,.05,steel);
    // Middle storey: a slab with its own rail, left out over the drive.
    const spans=open?[[0,open[0]],[open[1],f.l]]:[[0,f.l]];
    for(const [p,q] of spans){
      const c=(p+q)/2,w=q-p;
      if(f.foot(c)>mid-1)continue;
      f.put(c,mid,0,w,.55,1.1,concrete);
      for(const h of [.6,.95,1.3])f.put(c,mid+h,.4,w,.07,.07,steel);
    }
    for(let i=0;i<=n;i++){
      const u=Math.min(f.l-.5,Math.max(.5,i*step)),y=f.foot(u)-.5,h=top+1.2-y;
      f.put(u,y+h/2,.3,1.05,h,1.05,brick);f.put(u,top+1.27,.3,1.25,.16,1.25,concrete);
      if(!side&&i%2){
        const [x,z]=f.at(u,.3);
        post(x,top+3.8,z,.07,5,dark);box(x,top+6.35,z,.9,.16,.34,0xe6e6e2,f.yaw);
      }
    }
    if(!open)return;
    // Mouth of the drive: headroom bar, ticket posts, and the blue sign on the lawn.
    const c=(open[0]+open[1])/2,y=f.foot(c);
    f.put(c,y+2.55,.7,open[1]-open[0]-1.4,.16,.12,0xd9b23a);f.put(c,y+3.4,.5,open[1]-open[0],.5,.5,concrete);
    for(const u of [open[0]+1.1,c,open[1]-1.1])f.put(u,y+.5,1.6,.14,1.05,.14,u===c?0xe0b52f:0xe7e7e2);
    {
      const [x,z]=[110.8,154.2],q=g(x,z);
      for(const e of [-.62,.62])box(x+Math.cos(.35)*e,q+1.25,z+Math.sin(.35)*e,.07,2.5,.07,dark,-.35);
      box(x,q+1.6,z,1.3,1.6,.06,0x20386b,-.35);box(x,q+2.12,z,1.1,.2,.09,0xd8b13c,-.35);
    }
    // Stair in two flights under two tilted canopies on dark steel trees.
    const S0=20.4,S1=35.4,out=3.1,ground=f.foot((S0+S1)/2),level=ground+(top-ground)*.5,half=(S1-S0-3)/2;
    f.put(S0+1.2,top-.12,1.9,3.2,.24,3.6,concrete);
    f.put(S0+3+half/2+.4,level-.12,out,2.6,.24,2.2,concrete);
    const flight=(u0,u1,y0,y1)=>{
      const k=Math.round((y0-y1)/.17),w=Math.abs(u1-u0),tilt=Math.atan2(y1-y0,u1-u0);
      for(let i=0;i<k;i++)f.put(u0+(u1-u0)*(i+.5)/k,y0+(y1-y0)*(i+.5)/k-.04,out,w/k+.05,.09,1.9,concrete);
      for(const e of [-1,1])for(const h of [-.2,.5,.95])
        f.put((u0+u1)/2,(y0+y1)/2+h,out+e,Math.hypot(w,y1-y0),h<0?.3:.05,.06,h<0?steel:dark,tilt);
    };
    flight(S0+2.6,S0+3+half/2-.8,top,level);
    flight(S0+3+half/2+1.7,S1+.6,level,f.foot(S1));
    f.put(S0+3.4,(ground+level)/2-.4,.95,5.6,level-ground,1.6,concrete);
    // Cash machine in the wall under the landing.
    f.put(S0+4.6,ground+1.05,1.9,1.1,2.1,.7,0x24303c);f.put(S0+4.6,ground+1.75,2.27,.9,.5,.05,0xc8d63b);f.put(S0+4.6,ground+1.1,2.27,.7,.5,.05,0x3e7fc2);
    for(const [u,h] of [[S0+2.1,top+3.6],[S0+11.3,top+1.7]]){
      const y0=f.foot(u);
      for(const e of [-.45,.45])f.put(u+e,(y0+h)/2,out-.2,.22,h-y0,.22,dark);
      f.put(u,h-.5,out-.2,2.6,.2,.3,dark);
      f.put(u,h,out-.2,6.1,.16,3.3,0xe8eaea,.13);f.put(u,h-.12,out-.2,6.2,.12,3.4,dark,.13);
      f.put(u,h+.1,out-.2,5.6,.05,.7,0x7fb0a8,.13);
    }
  });
  // Plaza: twin-arm lights, umbrella tables, hoops at the ends of the court.
  for(const [x,z] of furniture58.plazaLights){
    const y=g(x,z);post(x,y+2.6,z,.07,5.2,dark);box(x,y+5.2,z,2,.07,.07,dark,-.55);
    for(const s of [-1,1])box(x+Math.cos(.55)*s,y+5.12,z+Math.sin(.55)*s,.5,.14,.3,0xe6e6e2,-.55);
  }
  for(const [x,z] of furniture58.tables){
    const y=g(x,z);
    box(x,y+.72,z,1.1,.05,1.1,dark,.5);post(x,y+1.25,z,.03,2.5,galv);
    for(let k=0;k<4;k++){const a=.5+k*Math.PI/2;box(x+Math.cos(a)*.95,y+.42,z+Math.sin(a)*.95,.42,.05,.42,dark,-a);}
    for(let k=0;k<8;k++){const a=k*Math.PI/4;box(x+Math.cos(a)*.62,y+2.3,z+Math.sin(a)*.62,1.28,.03,1,0x86b4da,-a,-.3);}
  }
  {
    const [a,b,c,d]=deck58.court,m=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],e=[m(a,b),m(d,c)];
    for(const s of [0,1]){
      const [x,z]=e[s],[u,v]=e[1-s],l=Math.hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l,t=-Math.atan2(dz,dx),y=g(x,z);
      post(x,y+1.45,z,.08,2.9,dark);box(x+dx*.6,y+3.1,z+dz*.6,1.35,.12,.12,dark,t,.34);
      box(x+dx*1.25,y+3.4,z+dz*1.25,.05,1.05,1.8,0xf1f1ee,t);box(x+dx*1.62,y+3.05,z+dz*1.62,.45,.03,.45,0xd8572b,t);
    }
  }
  // Lane behind Wise Library: fire escape, generator, bins, loading door and its ramp.
  {
    const f=wall([103.32,227.9],[98.2,236.72]),y=f.foot(6);
    const F=[1.6,6.4],D=[.25,2.9];
    // `at` puts d>0 to the left of the direction of travel here, which is the inside: mirror it.
    const out=(u,h,d,...r)=>f.put(u,h,-d,...r),height=19.5;
    for(const u of F)for(const d of D)out(u,y+height/2,d,.16,height,.16,dark);
    for(let k=1;k<6;k++){
      const h=y+k*3.75;
      out(4,h,(D[0]+D[1])/2,4.9,.08,2.7,0x34383c);
      for(const r of [.5,1])out(4,h+r,D[1],4.9,.05,.05,dark);
      for(const u of F)out(u,h+1,(D[0]+D[1])/2,.05,.05,2.7,dark);
      out(4,h-1.87,k%2?.9:2.1,5.6,.1,.95,0x3d4246,(k%2?1:-1)*Math.atan2(3.75,4.2));
    }
    out(4,y+height+.05,1.6,5.4,.12,3.4,dark);
  }
  {
    const a=-Math.atan2(8.8,-5.1),x=101.4,z=237.7,y=g(x,z);
    box(x,y+.12,z,4.7,.24,2,concrete,a);box(x,y+1.25,z,4.4,2,1.6,0x2f8f7b,a);
    if(!low)for(let i=0;i<6;i++){const s=(i-2.5)*.62;box(x+Math.cos(-a)*s,y+1.3,z+Math.sin(-a)*s,.08,1.5,1.66,0x1d6656,a);}
    const p=116.7,q=236,h=g(p,q);box(p,h+.8,q,1.7,1.6,1.5,0x2f8f7b,a);
    for(const [u,v,c] of [[98.9,240.4,0x24382c],[98.1,242.1,0x243f86]]){
      const w=g(u,v);box(u,w+.72,v,1.5,1.25,1.35,c,a);box(u,w+1.4,v,1.6,.08,1.45,0x1b2022,a,.06);
    }
    // Loading doors under a blue awning; rails of the ramp beside them.
    const f=wall([87.5,253.2],[98.6,233.8]),door=14.2,b=f.foot(door);
    for(const s of [-1,1])f.put(door+s*1.35,b+1.15,.1,1.15,2.3,.14,0xe4e4df);
    f.put(door,b+1.15,.08,1.3,2.3,.1,brick);f.put(door,b+2.75,.75,4.8,.1,1.5,0x34506f);f.put(door,b+2.55,1.48,4.8,.4,.06,0x2c4560);
    // White tall sashes, seven lights high, over the paired windows of wise-library.js.
    for(const u of [3.9,7.3,10.9,14.5,18,21.6]){
      const lo=b+2.75,h=8.9;
      f.put(u,lo+h/2,.09,2,h,.1,0x9fb0ba);
      for(const e of [-1,-.33,.33,1])f.put(u+e*.95,lo+h/2,.16,.09,h,.08,0xf0f0ec);
      for(let k=0;k<=7;k++)f.put(u,lo+h*k/7,.16,2,k%3?.06:.14,.08,0xf0f0ec);
    }
    for(const d of [1.4,3])for(const h of [.5,.95]){f.put(3.4,f.foot(3.4)+h,d,4.6,.05,.05,dark);for(const e of [-2.3,-.8,.8,2.3])if(h>.9)f.put(3.4+e,f.foot(3.4)+.48,d,.05,.95,.05,dark);}
  }
  // Treads between brick cheek walls with pipe rails. The walker keeps the slope of the ground.
  for(const [a,b,w] of furniture58.steps){
    const f=wall(a,b),y0=g(...a),y1=g(...b),n=Math.max(4,Math.round(Math.abs(y1-y0)/.16)),tilt=Math.atan2(y1-y0,f.l);
    for(let i=0;i<n;i++)f.put((i+.5)*f.l/n,y0+(y1-y0)*(i+.5)/n-.05,0,f.l/n+.04,.2,w,concrete);
    for(const s of [-1,1]){
      const d=s*(w/2+.18);
      f.put(f.l/2,(y0+y1)/2+.1,d,Math.hypot(f.l,y1-y0),.75,.34,brick,tilt);f.put(f.l/2,(y0+y1)/2+.52,d,Math.hypot(f.l,y1-y0),.1,.44,concrete,tilt);
      f.put(f.l/2,(y0+y1)/2+1,s*(w/2-.1),Math.hypot(f.l,y1-y0),.05,.05,dark,tilt);
      for(let u=.2;u<f.l;u+=1.5)f.put(u,y0+(y1-y0)*u/f.l+.5,s*(w/2-.1),.05,1,.05,dark);
    }
  }
  // Rec Center crossing: yellow steel posts.
  for(const [x,z] of furniture58.bollards){const y=g(x,z);post(x,y+.55,z,.09,1.15,0xe3b32c);}
  // Birch Street guardrail, wire poles, brick yards.
  furniture58.guardrail.forEach((b,i,G)=>{
    if(!i)return;
    const a=G[i-1],n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/2),yaw=-Math.atan2(b[1]-a[1],b[0]-a[0]),l=Math.hypot(b[0]-a[0],b[1]-a[1]);
    for(let k=0;k<n;k++){
      const at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],p=at(k/n),q=at((k+1)/n),c=at((k+.5)/n),y=g(...p),v=g(...q),tilt=Math.atan2(v-y,l/n);
      box(p[0],y+.36,p[1],.12,.8,.16,galv,yaw);
      for(const h of [.5,.66])box(c[0],(y+v)/2+h,c[1],l/n+.03,.12,.09,galv,yaw,tilt);
      box(c[0],(y+v)/2+.06,c[1],l/n+.03,.12,.3,0x9b988f,yaw,tilt);
    }
  });
  for(const [i,[x,z]] of furniture58.poles.entries()){
    const y=g(x,z);post(x,y+5.4,z,.16,10.8,0x6b5644);
    for(const h of i===1?[9.6]:[10.2,9.2])box(x,y+h,z,2.6,.13,.13,0x6b5644,.9);
  }
  for(const [x,z] of furniture58.lights){const y=g(x,z);post(x,y+4,z,.09,8,dark);box(x,y+7.95,z+.5,.3,.14,1.2,dark);}
  for(const [i,yard] of furniture58.yards.entries())yard.forEach((p,k)=>{
    const f=wall(p,yard[(k+1)%yard.length]),h=i?2.5:3.3,y=Math.min(g(...p),f.foot(f.l))-.3;
    if(i&&k===3){f.put(f.l/2,y+1.4,0,f.l,2,.08,dark);return;}
    f.put(f.l/2,y+h/2,0,f.l+.3,h,.3,brick);f.put(f.l/2,y+h+.05,0,f.l+.45,.14,.45,concrete);
  });
  // Yellow kerbs of the Rec Center lots stand 15 cm above the asphalt.
  for(const line of kerbs54[0])for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[u,v]=line[i],l=Math.hypot(u-x,v-z),y=g(x,z),q=g(u,v);
    if(l>.05)box((x+u)/2,(y+q)/2+.04,(z+v)/2,l+.06,.2,.2,0xd0a83c,-Math.atan2(v-z,u-x),Math.atan2(q-y,l));
  }
}
