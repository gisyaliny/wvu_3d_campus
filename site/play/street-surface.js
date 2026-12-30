import {northGrid} from './params/north-high.js';
import {lids,drains} from './params/high-street.js';

const high=northGrid({axis:[0,0,0]});
const layouts=[
  // Tar-sealed longitudinal joints by the parallel bays, looking uphill.
  [3,37,.6,.05],[9,37,2.38,.037],[18,46,3.5,.052],[49,69,1.2,.028],
  [77,94,2.88,.043],[94,106,1.05,.025],
];
export function finishPaving(c,data,x,z){
  c.save();
  const near=(u,v)=>Math.abs(u-x)<83&&Math.abs(v-z)<83;
  // Restore contact shadows after the nearby street layer has covered
  // the aerial base. Use world-space coordinates to avoid camera crawling.
  for(const b of data.central.buildings){
    if(!b.ring.some(([u,v])=>near(u,v)))continue;
    c.beginPath();
    for(const p of b.ring)c.lineTo(...p);
    c.closePath();
    for(const r of [2.9,1.8,1.1,.58,.34]){
      c.lineWidth=r;c.strokeStyle='rgba(31,26,23,.095)';c.stroke();
    }
  }
  for(const [u,v,r] of data.streetObjects??[]){
    if(!near(u,v))continue;
    const fade=c.createRadialGradient(u,v,0,u,v,r+.46);
    fade.addColorStop(0,'rgba(28,22,18,.64)');fade.addColorStop(1,'rgba(28,22,18,0)');
    c.fillStyle=fade;c.fillRect(u-r-.5,v-r-.5,r*2+1,r*2+1);
  }
  if(x> -35&&x<258&&z>121&&z<441){
    let seed=411;
    function rand(){return (seed=seed*16807%2147483647)/2147483647}
    for(const [a,b,v,w] of layouts){
      c.beginPath();
      for(let u=a;u<=b;u+=.18+rand()*.45){
        const offset=v+.22*Math.sin(u*.7)+.13*Math.sin(2*u)+rand()*.23;
        c.lineTo(...high(u,offset));
        if(rand()>.94){
          for(let j=0;j<4;j++)c.lineTo(...high(u+.15*j+rand()*.3,offset-.31*j));
          c.moveTo(...high(u,offset));
        }
      }
      c.strokeStyle='rgba(42,36,32,.29)';c.lineWidth=w*1.05;c.stroke();
    }
    for(const [a,b,w,l] of [[12,3.33,1.28,1.48],[23,.83,2.52,3.23],[72,3.22,1.8,4.4],[91,.6,1.5,2.8]]){
      c.save();c.translate(...high(a,b));c.rotate(.561);
      c.fillStyle='rgba(51,43,38,.17)';c.fillRect(-w/2,-l/2,w,l);
      c.lineWidth=.048;c.strokeStyle='#3e3c3c99';c.strokeRect(-w/2,-l/2,w,l);
      c.restore();
    }
    // Concrete gutter, grime and grit vary with distance along the curb.
    for(const [lo,hi,left,right] of [[4,33.5,6.8,-1.6],[33.5,52,6.29,-1.65],[52,86,5.85,-1.75],[86,105,5.35,-1.95]]){
      for(const e of [left,right]){
        const shift=e>0?-.24:.24;
        c.beginPath();c.moveTo(...high(lo,e+shift));c.lineTo(...high(hi,e+shift));
        c.lineWidth=.35;c.strokeStyle='#32251d42';c.stroke();
        for(let j=lo;j<hi;j+=.14+rand()*.21){
          const [a,b]=high(j,e+shift*(.38+rand()*1.9));
          c.fillStyle=rand()>.5?'#533629a0':'#c2af887c';c.fillRect(a,b,.12+rand()*.08,.089);
        }
      }
    }
    // Yellow curb ramp pads at the corners, and the brick band across High.
    for(const [a,b,angle] of [[157.74,239.07,.565],[159.75,226.36,-1.006],[163.52,231.22,.565],[97.14,321.63,.577]]){
      c.save();c.translate(a,b);c.rotate(angle);
      c.fillStyle='#e8ab36';c.fillRect(-.72,-.36,1.44,.72);
      c.fillStyle='#ad6b26';
      for(let i=-4;i<=4;i++)for(let j=-1;j<=1;j++)c.fillRect(.151*i,.162*j,.059,.063);
      c.restore();
    }
    c.save();c.translate(98.86,339.44);c.rotate(.58);
    c.fillStyle='#ac7364';c.fillRect(-5.43,-1.415,10.86,2.83);
    for(let j=0;j<14;j++)for(let i=0;i<24;i++){
      c.fillStyle=rand()>.4?'#a68372':'#b38070';
      c.fillRect(-5.38+i*.437+(j%2)*.21,-1.39+.198*j,.403,.17);
    }
    c.restore();
  }
  c.restore();
}

// Small pavement features need a finer pitch than the street atlas.
// Orient a shared thin sheet to the local terrain normal at each centre.
export function streetMetal(world,{box,post}){
  const g=world.groundAt;
  for(const [x,z,r] of lids){
    const y=g(x,z);
    const slab=(v,w,tint,offset)=>{
      const v0=z+v,lo=x-w,hi=x+w,l=g(lo,v0),h=g(hi,v0);
      box(x,(l+h)/2+offset,v0,2*w,.018,.039,tint,0,Math.atan2(h-l,w*2));
    };
    post(x,y-.065,z,r*1.17,.083,'#473f37');
    for(let v=-r+.014;v<r;v+=.036){
      const w=Math.sqrt(r*r-v*v);
      slab(v,w,'#423e39',.014);
      if(w>.09)slab(v,w-.043,Math.abs(v)<.028?'#40393a':'#605951',.025);
    }
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
      const u=x+i*r*.31,v=z+j*r*.31;
      if(i*i+j*j<6)box(u,g(u,v)+.043,v,r*.148,.017,r*.065,'#332f2d',.53);
    }
  }
  for(const [x,z,a] of drains){
    const dx=Math.cos(a),dz=Math.sin(a);
    for(let i=-7;i<=7;i++){
      const u=x+i*.057*dx,v=z+i*.057*dz;
      const l=g(u-dz*.25,v+dx*.25),r=g(u+dz*.25,v-dx*.25);
      box(u,(l+r)/2+.023,v,.525,.021,.059,'#231f20',Math.PI/2-a,Math.atan2(r-l,.5));
      box(u,(l+r)/2+.038,v,.528,.018,.027,'#756d60',Math.PI/2-a,Math.atan2(r-l,.5));
    }
  }
}
