// West Tower of Milan Puskar Stadium and the terrace building at the north-west corner, after the design rendering
// published by WVU Athletics (an unbuilt design, due 2028). The camera of the rendering was solved from the surveyed
// stand, so levels and lengths below are read back from the picture, good to about a metre; the sides it does not show
// are estimates. Coordinates as in stadium59.js: x across the field, z towards the south end, elevations above sea level.
import {flying} from './flying69.js';
const bronze='#bfb098',lit='#cfc3ae',shade='#9b8d77',joint='#6f6351',cool='#a9a8a6',coolJoint='#85858a',navy='#1b2a44',
  glow='#dcb67a',glowDeep='#b98f55',pane='#5d6a72',pale='#c9c5bb',rail='#9aa3a8',concrete='#a9a8a2',white='#dfe0e0',umber='#a08e78',umberJoint='#695b4c';
// West wall from north to south; the facade bulges by about 5 m.
export const westWall=[[-117,-33.4],[-119.6,-28],[-121.6,-19],[-122.7,-9],[-123.1,0],[-122.6,10],[-121.3,19],[-119.4,26]];
// Ground-level masses outside the west fence. They close only where the fence and its gates are closed already.
export const towerPiers=[[-121.2,-25,-118.8,-19.4],[-121.2,-5.6,-118.8,7.6],[-121.2,19.4,-118.8,26]];
const EAST=-94.6,CREST=361.6,BASE=355,WAIST=364.8,SHOULDER=370.6,TOP=375.4;

// A wall line seen from outside: at(k,e,d) is the point at position k (z, or x for end walls), elevation e, d metres out.
function wall(list,axis=1,side=-1){
  const normal=list.map((_,i)=>{const a=list[Math.max(0,i-1)],b=list[Math.min(list.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [(b[1]-a[1])/l*side,-(b[0]-a[0])/l*side];});
  return (k,e,d=0)=>{
    let i=0;while(i<list.length-2&&k>list[i+1][axis])i++;
    const p=list[i],q=list[i+1],f=(k-p[axis])/(q[axis]-p[axis]),g=Math.min(1,Math.max(0,f)),n=[0,1].map(j=>normal[i][j]+(normal[i+1][j]-normal[i][j])*g);
    return [p[0]+(q[0]-p[0])*f+n[0]*d,e,p[1]+(q[1]-p[1])*f+n[1]*d];
  };
}

export function westTower(root,{quad:rawQuad,box:rawBox},light,paint,ground,LEVEL){
  const low=p=>[p[0],p[1]-LEVEL,p[2]],quad=(a,b,c,d,color)=>rawQuad(low(a),low(b),low(c),low(d),color);
  const shine=(a,b,c,d,color=glow)=>light.quad(low(a),low(b),low(c),low(d),color);
  // Axis-aligned block between two corners.
  const block=(x0,x1,z0,z1,lo,hi,color,out=rawBox)=>out((x0+x1)/2,(lo+hi)/2-LEVEL,(z0+z1)/2,Math.abs(x1-x0),hi-lo,Math.abs(z1-z0),color);
  // Panelled skin. ks = position of the lower left, lower right, upper right and upper left corner.
  const skin=(at,ks,lo,hi,d,color,{draw=quad,rows=0,cols=0,line=joint,w=.07}={})=>{
    const [a,b,c,e]=ks,n=Math.max(1,Math.ceil((Math.max(b,c)-Math.min(a,e))/3)),spot=(s,v,o=0)=>{const l=a+(e-a)*v,r=b+(c-b)*v;return at(l+(r-l)*s,lo+(hi-lo)*v,d+o);};
    for(let i=0;i<n;i++)draw(spot(i/n,0),spot((i+1)/n,0),spot((i+1)/n,1),spot(i/n,1),color);
    const h=w/(hi-lo),len=(b-a+c-e)/2;
    for(let r=1;r<rows;r++)for(let i=0;i<n;i++)quad(spot(i/n,r/rows,.04),spot((i+1)/n,r/rows,.04),spot((i+1)/n,r/rows+h,.04),spot(i/n,r/rows+h,.04),line);
    for(let k=1;k<cols;k++)quad(spot(k/cols,0,.05),spot(k/cols+w/len,0,.05),spot(k/cols+w/len,1,.05),spot(k/cols,1,.05),line);
  };
  const flat=(at,a,b,lo,hi,d,color,o)=>skin(at,[a,b,b,a],lo,hi,d,color,o);
  // Lid over a wall line back to a straight line at x.
  const lid=(at,a,b,e,d,x,color)=>{const n=12;for(let i=0;i<n;i++){const p=at(a+(b-a)*i/n,e,d),q=at(a+(b-a)*(i+1)/n,e,d);quad(p,q,[x,e,q[2]],[x,e,p[2]],color);}};
  const W=wall(westWall),north=(z,x0=-125,x1=-90)=>wall([[x0,z],[x1,z]],0,1),south=(z)=>wall([[-125,z],[-90,z]],0,-1);
  const side=x=>wall([[x,-110],[x,40]]);
  const warm={draw:shine};

  // ---- Lifted body ----
  // Behind the skins: lower storeys stop short of the top rows of the stand, upper ones reach over them.
  lid(W,-33.4,26,BASE,0,-101.6,umberJoint);
  lid(W,-33.4,26,WAIST,.5,-108,shade);
  quad([-101.6,CREST,-27],[-101.6,CREST,26],[EAST,CREST,26],[EAST,CREST,-27],umberJoint);
  quad([-101.6,BASE,-27],[-101.6,BASE,26],[-101.6,CREST,26],[-101.6,CREST,-27],shade);
  // Wrap with the WV: north return, then the west wall up to a slanted edge; plainer panels carry on behind it.
  skin(W,[-25.3,-10,-10,-22.9],BASE+.2,363,0,bronze,{rows:6,cols:4});
  flat(W,-33.4,-10,363,WAIST,.5,lit,{rows:2,cols:5});
  skin(W,[-33.4,-25.6,-23.2,-33.4],BASE,363,.5,lit,{rows:6,cols:1});
  quad(W(-25.6,BASE,.5),W(-25.6,BASE,-.3),W(-23.2,363,-.3),W(-23.2,363,.5),umberJoint);
  flat(north(-33.6),-117.3,-111.9,BASE,WAIST,0,cool,{rows:7,cols:1,line:coolJoint});
  quad([-117.3,WAIST,-33.6],[-111.9,WAIST,-33.6],[-111.9,WAIST,-27],[-117.3,WAIST,-27],cool);
  quad([-117.3,BASE,-33.6],[-111.9,BASE,-33.6],[-111.9,BASE,-27],[-117.3,BASE,-27],umberJoint);
  quad([-111.9,BASE,-33.6],[-111.9,BASE,-27],[-111.9,WAIST,-27],[-111.9,WAIST,-33.6],cool);
  {
    const p=W(-31.3,0,.55),q=W(-26.2,0,.55),l=Math.hypot(q[0]-p[0],q[2]-p[2]),t=[(q[0]-p[0])/l,(q[2]-p[2])/l],m=[(p[0]+q[0])/2,(p[2]+q[2])/2];
    // The reader stands to the west, so the letters run from north to south.
    const put=(size,dep,color,base)=>flying(quad,(u,v,d)=>[m[0]+t[0]*u+t[1]*-(base+d),359.8+v,m[1]+t[1]*u+t[0]*(base+d)],size,dep,color);
    put(7,.1,'#ffd27a',.05);put(6.4,.18,'#1d2f63',.1);
  }
  // Upper panels with their slanted north edge and the facet that turns the corner.
  skin(W,[-29,-10,-10,-26.5],WAIST,SHOULDER+1,.1,bronze,{rows:7,cols:7});
  {
    const a=W(-29,WAIST,.1),b=W(-26.5,SHOULDER+1,.1),c=[-112.4,WAIST,-29.6],d=[-113.6,SHOULDER+1,-27];
    const spot=(s,v,o=0)=>{const f=i=>(a[i]+(c[i]-a[i])*s)*(1-v)+(b[i]+(d[i]-b[i])*s)*v;return [f(0),f(1),f(2)-o];};
    quad(spot(0,0),spot(1,0),spot(1,1),spot(0,1),shade);
    for(let r=1;r<8;r++)quad(spot(0,r/8,.04),spot(1,r/8,.04),spot(1,r/8+.01,.04),spot(0,r/8+.01,.04),joint);
  }
  // Glazed middle behind louvres, lit from inside, then panels to the south corner.
  for(const [lo,hi] of [[355.8,360.2],[361.3,369.6]]){
    flat(W,-10,5,lo,hi,-.1,glow,warm);flat(W,5,7,lo,hi,-.1,pane);
    for(let e=lo+.1;e<hi;e+=.62)flat(W,-10,7,e,e+.2,.1,lit);
    for(let k=-10;k<=5.1;k+=1.25)flat(W,k-.07,k+.07,lo,hi,.16,shade);
  }
  flat(W,-10,7,BASE,355.8,.12,bronze);flat(W,-10,7,360.2,361.3,.12,bronze);flat(W,-10,7,369.6,SHOULDER+1,.12,bronze);
  flat(W,7,26,BASE+.2,362.4,.1,bronze,{rows:6,cols:6});flat(W,7,26,362.4,362.7,0,umberJoint);flat(W,7,26,362.7,SHOULDER+1,.1,bronze,{rows:7,cols:6});
  flat(south(26),-119.5,-101.6,BASE,SHOULDER+1,0,bronze,{rows:13,cols:6});flat(south(26),-101.6,EAST,CREST,SHOULDER+1,0,bronze,{rows:8,cols:3});
  lid(W,-29,26,SHOULDER+1,.1,EAST,shade);
  // Set-back top storey with its louvred clerestory and the thin eave, which comes down a little to the south.
  const upper=k=>TOP+.6-(k+26)*.035;
  skin(W,[-26,26,25,-24.2],SHOULDER+1,TOP-1.4,-1.1,lit,{rows:3,cols:12});
  flat(W,-16,2,372.2,373.8,-.95,glow,warm);
  for(let e=372.3;e<373.9;e+=.38)flat(W,-16,2,e,e+.13,-.8,lit);
  for(let k=-16;k<=2.1;k+=.75)flat(W,k-.05,k+.05,372.2,373.9,-.78,lit);
  {
    const n=16,z=i=>-25+51*i/n,rim=(i,e,d)=>{const p=W(z(i),e,d);return p;};
    for(let i=0;i<n;i++){
      const [a,b]=[upper(z(i)),upper(z(i+1))];
      quad(rim(i,a-.5,.5),rim(i+1,b-.5,.5),rim(i+1,b,.3),rim(i,a,.3),shade);
      quad(rim(i,a,.3),rim(i+1,b,.3),[EAST,b,z(i+1)],[EAST,a,z(i)],white);
      quad(rim(i,a-.5,.5),rim(i+1,b-.5,.5),rim(i+1,TOP-1.4,-1.1),rim(i,TOP-1.4,-1.1),joint);
      quad(rim(i,TOP-1.4,-1.1),rim(i+1,TOP-1.4,-1.1),rim(i+1,b-.5,-1.1),rim(i,a-.5,-1.1),shade);
    }
    quad(W(-26.2,SHOULDER+1,-.4),[-113.8,SHOULDER+1,-27],[-114.4,upper(-25),-25],W(-25,upper(-25),.3),shade);
    flat(south(26),-119.9,EAST,SHOULDER+1,upper(26),0,lit,{rows:3,cols:8});
  }

  // ---- North end: grey box above, navy frame with open terraces below ----
  const G=-29;
  block(-109.1,-95.4,G+.2,-13,SHOULDER+.2,375.2,cool);block(-103,-97.2,G,-20,SHOULDER+.2,375.6,cool);block(-109.1,-103,G+.3,-13,375.2,376.7,cool);
  flat(north(G),-103,-97.2,SHOULDER+.2,375.6,0,cool,{rows:8,line:coolJoint});
  block(-103.9,-102.9,G-.5,G+2,SHOULDER+.2,377,cool);
  flat(north(G),-108.9,-104,SHOULDER+.3,375.3,.12,glow,warm);flat(north(G),-108.9,-104,375.3,376.7,.15,cool);
  flat(side(-109.1),G,G+1.5,SHOULDER+.3,375.3,.1,glow,warm);flat(side(-109.1),G+1.5,G+2.7,SHOULDER+.2,377,.12,cool);
  flat(side(-109.1),G+2.7,-13,SHOULDER+.2,376.7,.1,cool,{rows:10,cols:2,line:coolJoint});
  for(const x of [-109,-107.3,-105.6,-104])block(x-.07,x+.07,G-.22,G-.08,SHOULDER+.3,375.3,pale);
  for(const e of [372.2,373.8])block(-109.1,-104,G-.2,G-.08,e,e+.12,pale);
  flat(north(G+.2),-97.2,-95.4,SHOULDER+.3,374.6,.1,pane);for(const e of [372,373.4])block(-97.2,-95.4,G,G+.1,e,e+.1,pale);
  // Frame: wall on the west, roof slab on top, beam below. The lowest storey gives way to the top rows of the stand.
  const F=-31.4,B=-27;
  block(-108.5,-107.9,F,-18,BASE-.3,SHOULDER,navy);block(-108.5,-93.6,F,B,369.7,SHOULDER+.2,navy);
  block(-108.5,-101.6,F,B,BASE-.3,356.9,navy);block(-101.8,-101.5,F,B,356.9,CREST,navy);block(-101.6,-94,F,B,CREST-.5,CREST,navy);
  for(let x=-106;x<-95;x+=1.9)block(x,x+1,F-.03,F+.05,369.8,369.95,'#f4e4b8',light.box);
  // Lit rooms behind: one tall gridded window, then terraces on three floors.
  flat(north(-29.4),-107.9,-103.8,356.9,369.7,0,glow,warm);
  for(const e of [360.9,361.4,365,369.2])block(-107.9,-103.8,-29.62,-29.42,e-.25,e+.15,pale);
  for(const x of [-106.6,-105.2])block(x-.05,x+.05,-29.6,-29.42,356.9,369.7,shade);
  for(let e=357.8;e<369.6;e+=.9)block(-107.9,-103.8,-29.56,-29.42,e,e+.07,shade);
  block(-103.8,-103,-30,B,356.9,369.7,pale);
  flat(north(-28.2),-103,-94.2,CREST,369.7,0,cool,{rows:10,line:coolJoint});flat(north(-28.2),-103,-101.6,356.9,CREST,0,cool,{rows:5});
  for(const [x0,x1,lo,hi] of [[-102.4,-97.6,CREST+.2,364.3],[-96.6,-94.3,CREST+.2,364.3],[-96.6,-94.3,365.8,369.2]]){
    flat(north(-28.2),x0,x1,lo,hi,.1,glow,warm);
    for(let x=x0;x<=x1+.01;x+=(x1-x0)/Math.round((x1-x0)/1.2))block(x-.05,x+.05,-28.5,-28.3,lo,hi,pale);
  }
  for(const [e,x] of [[CREST,-103.8],[365.4,-97.2]]){
    block(x,-93.6,F,-28.2,e-.7,e,white);block(x,-93.7,F,F+.06,e+1.02,e+1.1,rail);block(x,-93.7,F+.02,F+.05,e+.1,e+1,'#b9c5cb');
    block(-93.72,-93.66,F,-28.2,e+.1,e+1.05,'#b9c5cb');
  }
  quad([-94,CREST,B],[-94,CREST,-28.2],[-94,369.7,-28.2],[-94,369.7,B],cool);

  // ---- Field side: glass between white floor edges ----
  for(const [lo,hi] of [[CREST+.4,365.6],[366.4,369.8],[370.8,374.2]]){
    block(EAST-.2,EAST,-27,26,lo,hi,pane);block(EAST-.3,EAST+.7,-27,26,hi,hi+.8,pale);
    for(let z=-26;z<=26;z+=3.25)block(EAST,EAST+.12,z-.08,z+.08,lo,hi,pale);
  }
  block(EAST-.3,EAST+.7,-27,26,CREST-.3,CREST+.4,pale);

  // ---- Base: tall lobby, piers and the undercroft over the north yard ----
  const P=wall([[-119.6,-25],[-121,-16],[-121.2,0],[-121,16],[-119.4,26]]),HEAD=346;
  block(-114.5,-102.9,-17.6,27,334,BASE,bronze);
  flat(side(-114.5),-17.6,27,338,HEAD,.06,glowDeep,warm);
  for(let z=-17;z<27;z+=1.8)block(-114.75,-114.5,z-.06,z+.06,338,HEAD,shade);
  quad([-121,HEAD,-25],[-121,HEAD,26],[-114.5,HEAD,26],[-114.5,HEAD,-25],shade);
  const panels=(a,b,lo=HEAD)=>flat(P,a,b,lo,BASE,0,bronze,{rows:Math.round((BASE-lo)/1.15),cols:Math.max(1,Math.round((b-a)/4))});
  panels(-25,-22.4);panels(-17.2,-11.6);panels(-7,5.5);panels(8.5,13.5);panels(16,26);
  for(const [a,b] of [[-22.4,-17.2],[-11.6,-7],[5.5,8.5],[13.5,16]]){
    flat(P,a,b,HEAD,BASE-.3,-.5,glow,warm);
    for(const k of [a,b])quad(P(k,HEAD),P(k,HEAD,-.6),P(k,BASE,-.6),P(k,BASE),shade);
    for(let k=a+.9;k<b-.3;k+=.9)flat(P,k-.05,k+.05,HEAD,BASE-.3,-.4,pale);
    for(let e=HEAD+1.6;e<BASE-.5;e+=1.9)flat(P,a,b,e,e+.1,-.42,shade);
  }
  // Ground storey stands only where the fence is closed (towerPiers); the two gates pass between.
  for(const [x0,z0,x1,z1] of towerPiers){
    const mid=z0>-10&&z0<10,o=mid?{draw:shine}:{rows:7,cols:2};
    block(x0+.1,x1,z0,z1,334,HEAD,bronze);
    flat(side(x0),z0,z1,mid?338:336,HEAD,0,mid?glow:bronze,o);
    if(mid)for(let z=z0;z<=z1+.01;z+=1.1)block(x0-.12,x0,z-.06,z+.06,338,HEAD,shade);
  }
  block(-125.2,-118.6,-7.4,9,345.3,345.9,navy);block(-125,-118.8,-7.2,8.8,345.9,346,'#8b8c8c');
  flat(north(-25),-119.6,-114.6,HEAD,BASE,0,bronze,{rows:8,cols:1});
  quad([-114.6,HEAD,-25],[-114.6,HEAD,-17.6],[-114.6,BASE,-17.6],[-114.6,BASE,-25],shade);
  flat(north(-17.7),-114.5,-103,338,BASE,.05,glowDeep,warm);
  for(const x of [-113.2,-111,-108.9,-106.7,-104.6])block(x-.35,x+.35,-18,-17.6,338,BASE,lit);
  block(-114.8,-102.6,-26.8,-17.6,349.4,350.3,concrete);block(-114.5,-102.9,-26.4,-17.6,344.2,344.9,concrete);
  for(const x of [-114,-108.7,-103.4])block(x-.65,x+.65,-26.8,-25.5,334,BASE,concrete);
}

// North-west corner: bronze terrace building with an open lit room, joined at the upper level to the long low building.
// The yard between them stays open for walkers.
export function terrace70(root,{quad:rawQuad,box:rawBox},light,paint,ground,LEVEL){
  const block=(x0,x1,z0,z1,lo,hi,color,out=rawBox)=>out((x0+x1)/2,(lo+hi)/2-LEVEL,(z0+z1)/2,Math.abs(x1-x0),hi-lo,Math.abs(z1-z0),color);
  const X0=-121,X1=-101,Z0=-102,Z1=-94,DECK=342.2,SILL=343.3,HEAD=347,ROOF=348,LINK=-83,inner=-111;
  // Panel joints on a wall facing north (z fixed) or west (x fixed).
  const jointsN=(a,b,lo,hi,z)=>{for(let e=Math.ceil(lo/1.25)*1.25;e<hi-.1;e+=1.25)block(a,b,z-.03,z,e,e+.05,umberJoint);for(let x=a+3.9;x<b-.5;x+=3.9)block(x,x+.05,z-.035,z,lo,hi,umberJoint);};
  const jointsW=(a,b,lo,hi,x)=>{for(let e=Math.ceil(lo/1.25)*1.25;e<hi-.1;e+=1.25)block(x-.03,x,a,b,e,e+.05,umberJoint);for(let z=a+4;z<b-.5;z+=5)block(x-.035,x,z,z+.05,lo,hi,umberJoint);};
  block(X0,X1,Z0,Z1,328,DECK,umber);block(-110,X1,Z0,Z0+.4,DECK,SILL,umber);
  block(-106,X1,Z0,Z1,DECK,HEAD,umber);block(X0,X0+1,Z0,Z0+1.1,DECK,HEAD,umber);
  block(X0,X1,Z0,Z1,HEAD,ROOF,umber);block(X0,inner,Z1,LINK,HEAD,ROOF,umber);block(X0+.5,X1-.5,Z0+.5,Z1-.2,ROOF,ROOF+.04,'#8c8379');block(X0+.5,inner-.3,Z1-.2,LINK,ROOF,ROOF+.04,'#8c8379');
  block(X0,inner,Z1,LINK,DECK-.3,DECK,concrete);block(X0,X0+.4,-87,LINK,DECK-.4,HEAD,umber);
  jointsN(X0,X1,334,DECK,Z0);jointsN(X0,X1,HEAD,ROOF,Z0);jointsN(-106,X1,DECK,HEAD,Z0);
  jointsW(Z0,Z1,334,DECK,X0);jointsW(Z0,LINK,HEAD,ROOF,X0);jointsW(-87,LINK,DECK,HEAD,X0);
  // Floor, ceiling and back walls of the room are lit; posts and rails stand in front.
  block(X0+.4,-106.1,Z0+.5,Z1,DECK,DECK+.05,'#a78a68');block(X0+.4,inner-.3,Z1,LINK,DECK,DECK+.05,'#a78a68');
  block(X0+1,-106.1,Z0+.4,Z1-.3,HEAD-.06,HEAD-.01,glowDeep,light.box);block(X0+.5,inner-.3,Z1,LINK,HEAD-.06,HEAD-.01,glowDeep,light.box);
  block(-106.15,-106.02,Z0+.5,Z1-.3,DECK+.05,HEAD-.06,glow,light.box);block(inner,-106,Z1-.25,Z1-.1,DECK+.05,HEAD-.06,glow,light.box);
  block(inner-.15,inner,Z1,LINK,DECK+.05,HEAD-.06,glowDeep,light.box);block(X0+.4,inner,LINK-.15,LINK,DECK+.05,HEAD-.06,glow,light.box);
  for(let x=-109.3;x<-106.1;x+=1.1)block(x,x+.08,Z1-.35,Z1-.25,DECK,HEAD,umberJoint);
  for(let x=X0+2.2;x<inner;x+=1.8)block(x,x+.08,LINK-.25,LINK-.15,DECK,HEAD,umberJoint);
  for(const x of [-110,-108])block(x-.05,x+.05,Z0+.1,Z0+.2,SILL,HEAD,umberJoint);
  const bar='#3d3a37';
  for(const e of [.35,.7,1.05]){block(X0+1,-110,Z0+.1,Z0+.15,DECK+e,DECK+e+.05,bar);block(X0+.1,X0+.15,Z0+1.1,-87,DECK+e,DECK+e+.05,bar);}
  for(let x=X0+1;x<=-110;x+=1.67)block(x-.03,x+.03,Z0+.1,Z0+.16,DECK,DECK+1.1,bar);
  for(let z=Z0+1.1;z<=-87;z+=1.74)block(X0+.1,X0+.16,z-.03,z+.03,DECK,DECK+1.1,bar);
  // Banner below the room: plain lettering, no photograph.
  const z=Z0-.06,ban='#123a66';
  paint(root,' ',11.2,3.2,-115.4,340.5-LEVEL,z-.04,Math.PI,ban);
  for(const [x,w,c] of [[-112.2,.5,'#f0b323'],[-113,.25,'#f0b323']])block(x,x+w,z-.08,z-.06,338.9,342.1,c);
  const put=(s,w,h,x,e,ink)=>paint(root,s,w,h,x,e-LEVEL,z-.1,Math.PI,ban,ink);
  put('HAIL',2.4,.7,-114.6,341.65,'#f0b323');put('WEST',4,1.15,-115.4,340.75,'#e8edf0');put('VIRGINIA',6,1.2,-116.5,339.6,'#e8edf0');

  // Long low building: bronze band over concrete, roller doors, a parapet and vents on the pale roof.
  const wx=-121.06,lowTop=347.2;
  block(wx,wx+.5,-83,-33,341.8,lowTop,umber);jointsW(-83,-33,341.8,lowTop,wx);
  const edge=(p,q,lo,hi,c)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]);rawBox((p[0]+q[0])/2,(lo+hi)/2-LEVEL,(p[1]+q[1])/2,l+.3,hi-lo,.45,c,-Math.atan2(q[1]-p[1],q[0]-p[0]));};
  for(const [p,q] of [[[-121,-83],[-90,-75]],[[-90,-75],[-99,-28]],[[-99,-28],[-121,-33]]])edge(p,q,341.8,lowTop,umber);
  {
    // Clerestory on the north wall, seen from the corner across the open yard.
    const p=[-110.5,-80.3],q=[-93,-75.77],o=-.3,l=Math.hypot(q[0]-p[0],q[1]-p[1]);
    light.box((p[0]+q[0])/2,345-LEVEL,(p[1]+q[1])/2+o,l,1.9,.1,glow,-Math.atan2(q[1]-p[1],q[0]-p[0]));
    for(let i=0;i<=10;i++)rawBox(p[0]+(q[0]-p[0])*i/10,345-LEVEL,p[1]+(q[1]-p[1])*i/10+o-.06,.1,1.9,.12,umberJoint);
  }
  for(const [a,b] of [[-81.5,-75.5],[-73.5,-68],[-58,-52.5]]){
    const g=Math.min(ground(X0-.3,a),ground(X0-.3,b));
    block(X0-.05,X0,a,b,g-.3,340.6,'#8f9091');for(let e=g+.3;e<340.5;e+=.3)block(X0-.07,X0-.05,a,b,e,e+.05,'#6e7072');
    block(X0-.3,X0,a-.9,a,g-.5,341.2,concrete);block(X0-.3,X0,b,b+.9,g-.5,341.2,concrete);
  }
  const vent=(x,zz)=>{for(const [w,lo,hi,c] of [[.6,346.2,347.3,'#8b8a8b'],[.85,347.3,347.7,'#6f6f72']])for(const a of [0,Math.PI/4])rawBox(x,(lo+hi)/2-LEVEL,zz,w,hi-lo,w,c,a);};
  for(const [x,zz] of [[-116,-74],[-112,-74],[-101,-73],[-98,-73],[-117,-62],[-113,-57],[-117,-50],[-113,-45],[-117,-40],[-108,-52],[-104,-45],[-110,-37],[-106,-36]])vent(x,zz);
  block(-111,-106,-72,-67.5,346.2,348.9,concrete);block(-109,-104,-65,-60.5,346.2,348.9,concrete);
}
