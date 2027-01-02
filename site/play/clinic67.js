// Clinic wing east of the service yard (way_280940781): south front, raised middle part and glazed east wing.
// `s` runs along the south front from its west corner, `v` inwards, `out` away from the building. Strips, joints
// and fin are read from panorama 7478 (about .5 m), levels from the laser survey. The east side is out of view
// and repeats the glazing of the south-east corner (estimated).
import {shared,throughMiddle} from './params/lod22.js';

const S=[-207.1,-2220.5],E=[-187.8,-2226],L=Math.hypot(E[0]-S[0],E[1]-S[1]),D=[(E[0]-S[0])/L,(E[1]-S[1])/L];
export const clinicPoint=(s,v)=>[S[0]+D[0]*s+D[1]*v,S[1]+D[1]*s-D[0]*v];
export const clinic67={low:360.5,top:366.7,foot:341,tower:[8.9,23.95,.02,69.9],lip:[20.3,24.85,-1.22],
  strips:[[2.3,3.45,359.4],[8.95,10.1,366.5]],glass:[20.4,23],fin:[22.95,24.8,-3.3],joints:[345.9,350.1,354.3,358.5,362.6],
  // Footprint edges behind stone-based glazing with sun shelves, and the one behind the recessed glass.
  curtain:[6,10,12,14,16,18,19],recess:21};
const block=0xd8c9ae,joint=0x8d8068,white=0xdfe2e3,glass=0x6f93bd;

/** Blue glazing with white mullions between two heights of a wall. */
function glazing(k,f,l,r,lo,hi,d,band,tiers){
  const p=f.point,n=Math.max(1,Math.round((r-l)/1.12)),w=(r-l)/n,storey=(hi-lo)/tiers;
  const quad=(a,b,y,t,o,key,c)=>k.quad(key,p(a,y,o),p(b,y,o),p(b,t,o),p(a,t,o),c,1,1,key==='pane'?k.windowUV(4):null);
  band(throughMiddle);
  for(let j=0;j<tiers;j++)for(let i=0;i<n;i++)quad(l+i*w,l+(i+1)*w,lo+j*storey,lo+(j+1)*storey,d,'pane',glass);
  band(2);quad(l,r,lo,hi,d,'plain',0x4b6788);
  band(throughMiddle);
  for(let i=0;i<=n;i++)f.box(l+i*w,(lo+hi)/2,d+.04,.07,hi-lo,.1,white);
  band(0);
  for(let j=0;j<=tiers;j++)for(const t of j<tiers?[0,.38]:[0])f.box((l+r)/2,lo+(j+t)*storey,d+.04,r-l,.07,.09,white);
  band(shared);
}

export function clinicFront(k,ring,ground,band){
  const {low,top,foot}=clinic67,f=k.edge([clinicPoint(40,0),S],0),U=s=>20-s;
  const wall=(s0,s1,lo,hi,out,key='archConcrete',color=block)=>{
    const p=f.point;k.quad(key,p(U(s1),lo,out),p(U(s0),lo,out),p(U(s0),hi,out),p(U(s1),hi,out),color,(s1-s0)/1.45,(hi-lo)/1.45);
  };
  const side=(a,b,lo,hi,key='archConcrete',color=block)=>{
    const g=k.edge([a,b],0),w=g.width/2,p=g.point;k.quad(key,p(-w,lo),p(w,lo),p(w,hi),p(-w,hi),color,w*2/1.45,(hi-lo)/1.45);
  };
  // Raised middle part with a parapet round its plant.
  const [a,b,v0,v1]=clinic67.tower,[c,d,lip]=clinic67.lip,P=clinicPoint;
  band(shared);
  for(const [p,q] of [[P(a,v0),P(a,v1)],[P(a,v1),P(b,v1)],[P(b,v1),P(b,v0)]])side(p,q,low-.2,top);
  wall(a,c,low-.2,top,.02);
  for(const [p,q] of [[P(c,lip),P(c,0)],[P(d,lip),P(d,1)],[P(d,1),P(b,1)]])side(p,q,low-.2,top);
  wall(c,d,low-.2,top,-lip);
  band(shared,'roof');
  k.roof([P(a,v0),P(c,v0),P(c,lip),P(d,lip),P(d,1),P(b,1),P(b,v1),P(a,v1)],top-1.1,0xb9bbba);
  for(const [p,q] of [[P(a,v0),P(a,v1)],[P(a,v1),P(b,v1)],[P(b,v1),P(b,1)],[P(c,v0),P(a,v0)],[P(d,lip),P(c,lip)]]){const g=k.edge([p,q],0);g.box(0,top,0,g.width+.2,.16,.4,0xe3e1da);}
  band(throughMiddle,'roof');
  // Ducts and units behind the parapet: single plan positions are estimated.
  for(const [s,v,w,h,l] of [[12,10,3,1.5,7],[19,14,2,1.3,20],[13,30,4,1.5,6],[20,42,3,1.4,9],[13,52,5,1.5,8]]){
    const g=k.edge([P(s-w/2,v),P(s+w/2,v)],0);g.box(0,top-1.1+h/2,0,w,h,l,0xc4c8c9);
  }
  band(shared);
  // Split-face wall: joints at every storey and two full-height window strips.
  const near=(s0,s1,y)=>{band(throughMiddle);f.box(U((s0+s1)/2),y,.03,s1-s0,.09,.05,joint);band(shared);};
  for(const y of clinic67.joints){near(10.1,c,y);if(y<low)near(0,8.95,y);}
  // The raised wall passes in front of the roof edge that the envelope draws.
  band(throughMiddle);wall(10.1,c,low-.36,low+.12,.15);f.box(U((10.1+c)/2),low+.13,.08,c-10.1,.05,.16,joint);band(shared);
  for(const [s0,s1,hi] of clinic67.strips){
    const y=ground(...P((s0+s1)/2,-.3))+.5;
    glazing(k,f,U(s1),U(s0),y,hi,.05,band,hi>low?6:4);
    band(throughMiddle);for(const s of [s0,s1])f.box(U(s),(y+hi)/2,.06,.1,hi-y,.12,white);band(shared);
  }
  {
    const [s0,s1]=clinic67.glass,y=ground(...P(21.5,-1.5))+.7;
    glazing(k,f,U(s1),U(s0),y,top-.2,-lip+.04,band,6);
  }
  // Ribbed metal fin in front of the glass, leaning inwards towards its top.
  {
    const [s0,s1,v]=clinic67.fin,p=f.point,y0=ground(...P(23.8,v))-.4,y1=top+.1,o0=-v,o1=-v-.45,i=-lip-.1;
    for(const s of [s0,s1])k.quad('plain',p(U(s),y0,i),p(U(s),y0,o0),p(U(s),y1,o1),p(U(s),y1,i),0xb9bfc2);
    k.quad('plain',p(U(s1),y0,o0),p(U(s0),y0,o0),p(U(s0),y1,o1),p(U(s1),y1,o1),0xb9bfc2);
    k.quad('plain',p(U(s1),y1,o1),p(U(s0),y1,o1),p(U(s0),y1,i),p(U(s1),y1,i),0xaab0b3);
    band(throughMiddle);
    for(let y=y0+.3;y<y1;y+=.34){
      const o=o0+(o1-o0)*(y-y0)/(y1-y0);
      f.box(U((s0+s1)/2),y,(o+.06+i)/2,s1-s0+.14,.15,o+.06-i,0xdde1e3);
    }
    band(shared);
  }
  // Glazed wing: stone base, white mullions, three sun shelves to a storey.
  for(const j of clinic67.curtain){
    const g=k.edge(ring,j),w=g.width/2,p=g.point;
    const sill=Math.max(ground(...ring[j]),ground(...ring[(j+1)%ring.length]))+1.05;
    k.quad('stone',p(-w,foot-3,.04),p(w,foot-3,.04),p(w,sill,.04),p(-w,sill,.04),0xcdbfa6,w*2/1.45,(sill-foot+3)/1.45);
    glazing(k,g,-w,w,sill,low-.25,.05,band,5);
    const storey=(low-.25-sill)/5;
    if(w>1.5)for(let m=0;m<5;m++)for(const t of [.1,.24,.38]){
      band(throughMiddle);g.box(0,sill+(m+t)*storey,.46,w*2,.05,.62,white);
    }
    band(shared);
  }
  {
    const g=k.edge(ring,clinic67.recess),w=g.width/2,l=-w,r=w,sill=ground(...ring[clinic67.recess])+.5;
    // Only the part east of the fin is glass.
    glazing(k,g,l,Math.min(r,l+1.5),sill,low-.25,.05,band,5);
  }
}
