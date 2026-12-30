import {rubyPiers} from './params/ruby-plaza.js';

const limestone=0xe7cfac,cap=0xf4e7d3,bronze=0x8e8073,frame=0x43696f;

// Draw the south ward as two continuous elevations. Splits in the measured
// roof behind the parapet must not restart the rhythm of the window bays.
export function rubyFront(f,{face,box,grade,surface}){
  for(const [i,[l,r]] of f.wings.entries()){
    const {panel,beam,w,ribbon}=face([r,f.wall],[l,f.wall]);
    const a=i?f.endPier:.38,b=i?w-.38:w-f.endPier;
    panel(0,0,w,330,373.89,.018,0xbd7055);
    panel(2,a,b,330,f.baseTop,.04,limestone);
    const bay=(b-a)/f.lowerBays;
    for(let k=0;k<f.lowerBays;k++){
      const x=a+bay*k+.44,end=x+bay-.88;
      panel(2,x-.09,end+.09,332.14,343.46,.08,bronze);
      for(let j=0;j<3;j++){
        const y=332.22+j*3.74;
        ribbon(x,end,y,3.63,.133,'glass');
        for(const d of [1,1.6,2.2])panel(2,x,end,y+d,y+d+.053,.162,0xb9cdca);
      }
      ribbon(x,end,345.06,2.43,.13,'glass');
      for(const y of [343.41,347.52])beam((x+end)/2,y,.13,end-x+.18,.13,.24,cap);
      beam(x-.44,337.64,.14,.74,11.72,.33,limestone);
    }
    beam(b,337.64,.14,.74,11.72,.33,limestone);
    beam((a+b)/2,344,.11,b-a+.18,.86,.35,limestone);
    beam((a+b)/2,f.baseTop,.133,b-a,.135,.31,cap);
    for(let j=0;j<f.rows;j++){
      const y=f.upperSill+j*f.rowPitch;
      panel(2,a,b,y-.12,y+f.paneHeight+.09,.044,frame);
      const n=Math.round((b-a)/1.73);
      for(let k=0;k<n;k++){
        const x=a+k*(b-a)/n;
        panel(1,x+.021,x+(b-a)/n-.021,y,y+f.paneHeight,.073,0xf1ffff,'ward');
      }
      beam((a+b)/2,y-.096,.147,b-a+.03,.15,.31,0xe0d1b9);
      panel(2,a,b,y+f.paneHeight,y+f.paneHeight+.069,.127,bronze);
    }
    const pillar=i?f.endPier/2:w-f.endPier/2;
    beam(pillar,354.3,.08,f.endPier,44.46,.24,0xac6049);
    beam(pillar,376.58,.08,f.endPier+.08,.13,.36,cap);
  }

  // Recessed green curtain wall with an actual semicylindrical glass vault.
  const [l,r,v,lo,hi]=f.glazing;
  const {panel,beam,w}=face([r,v],[l,v]);
  panel(2,0,w,lo,hi,.045,frame);
  const n=8,m=16;
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const x=i*w/n,y=lo+(hi-lo)*j/m;
    panel(1,x+.022,x+w/n-.022,y+.022,y+(hi-lo)/m-.022,.081,0xb1efe8,'ward');
  }
  for(let i=0;i<=n;i++)beam(i*w/n,(hi+lo)/2,.09,.06,hi-lo,.12,frame);

  const c=f.crown;
  const vertex=(x,y,z,shade)=>{
    surface.vertices.push(x,y,z);
    surface.uv.push(0,0);
    surface.colors.push(...shade);
    return surface.vertices.length/3-1;
  };
  const seal=vertex(c.u,c.y,c.v1,[.12,.37,.38]);
  for(let j=0;j<=c.segments;j++){
    const a=Math.PI*j/c.segments,x=c.u+c.r*Math.cos(a),y=c.y+c.r*Math.sin(a);
    const glow=.19+.31*Math.sin(a);
    const tint=[glow*.5,glow*1.22,glow*1.27];
    const k=vertex(x,y,c.v0,tint);
    vertex(x,y,c.v1,tint);
    if(j)surface.index.push(k-2,k,k-1,k-1,k,k+1,seal,k-1,k+1);
    if(j%4===0)box(x,y,(c.v0+c.v1)/2,.047,.055,c.v1-c.v0,frame);
  }
  box(c.u,(hi+c.y)/2,(c.v0+c.v1)/2,c.r*2,c.y-hi,c.v1-c.v0,0x68a7a5);
  for(const [x,d] of [[c.u-c.r,-1],[c.u+c.r,1]])
    box(x+d*.035,(hi+c.y)/2,c.v1,.078,c.y-hi,.15,frame);

  // The three scanned canopy levels have clear space underneath.
  function roof([a,b,t,d,y,h],color,edge){
    const x=(a+b)/2,z=(t+d)/2;
    box(x,y-h/2,z,b-a,h,d-t,color);
    box(x,y-.04,z,b-a+.16,.089,d-t+.19,edge);
    box(x,y-h-.02,z,b-a-.22,.075,d-t-.06,bronze);
    for(let u=a+.8;u<b-.6;u+=2.35){
      box(u,y-h-.1,z,.11,.16,d-t-.06,edge);
      // The diffuser is flush with the beam. A single luminous face
      // avoids five hidden faces per fitting, especially on the long runs.
      const k=surface.vertices.length/3;
      for(const [dx,dz] of [[-.095,-.22],[.095,-.22],[.095,.22],[-.095,.22]])
        vertex(u+dx,y-h-.186,d-1.23+dz,[1,.8,.39]);
      surface.index.push(k,k+1,k+2,k,k+2,k+3);
    }
  }
  roof(f.wingsRoof,limestone,cap);
  roof(f.high,0x9d9fa1,0xddddda);
  roof(f.awning,0x83969d,0xd6ddd9);
  for(const [x,z,w,d,y] of rubyPiers){
    const base=grade(x,z)-.25;
    const col=w<.3?frame:limestone;
    box(x,(base+y)/2,z,w,y-base,d,col);
    box(x,base+.51,z,w+.056,.64,d+.06,bronze);
    box(x,y-.26,z,w+.075,.28,d+.05,cap);
  }
  const [a,b,t,d,top]=f.gate;
  box(f.centre,top-1.16,(t+d)/2,f.gateOpening,2.32,d-t,limestone);
  box(f.centre,top-.08,(t+d)/2,b-a+.24,.16,d-t+.19,cap);
  for(const sign of [-1,1])box(f.centre+sign*(f.gateOpening/2+.22),335.26,d+.046,.115,5.05,.096,bronze);
}
