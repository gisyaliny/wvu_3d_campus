import {tiles58,stalls58} from './params/survey58.js';
// Repaint only the moving street atlas. Canvas x is along the way and y
// points to the right of the driver unless this is the reverse direction.
// Classes, bleaching and stall paint read from the county orthophoto: tools/truth58.py.
const PAVED=['#6d6f74','#b1aea7','#96483e','#83a653'];
let outlines;
const near=(x,z,reach)=>(outlines??=tiles58.flatMap(([,,...kinds])=>kinds.flatMap((parts,k)=>parts.map(rings=>{
    const path=new Path2D();
    let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
    for(const r of rings){
      for(let i=0;i<r.length;i+=2){
        const a=r[i]/10,b=r[i+1]/10;
        path[i?'lineTo':'moveTo'](a,b);
        x0=Math.min(x0,a);x1=Math.max(x1,a);z0=Math.min(z0,b);z1=Math.max(z1,b);
      }
      path.closePath();
    }
    return {path,k,x0,x1,z0,z1};
  })))).filter(o=>o.x0<x+reach&&o.x1>x-reach&&o.z0<z+reach&&o.z1>z-reach);
export function paved58(c,x,z,reach){
  for(const {path,k} of near(x,z,reach))if(k<3){c.fillStyle=PAVED[k];c.fill(path,'evenodd');}
}
// Planted islands in the lots, with their kerb.
export function lawns58(c,x,z,reach){
  c.strokeStyle='#b7b3a9';c.lineWidth=.34;c.fillStyle=PAVED[3];
  for(const {path,k} of near(x,z,reach))if(k===3){c.stroke(path);c.fill(path,'evenodd');}
}

// Fresh tar to bleached asphalt. Stay below the red level where landscape.js turns to concrete.
export const lotColor=(tone=.5)=>{const v=Math.round(90+20*tone);return `rgb(${v},${v+1},${v+4})`;};

export function parkingLots(c,p,x,z,reach=83){
  if(!p)return;
  c.save();
  function polygon(ring){
    c.beginPath();
    for(const [a,b] of ring)c.lineTo(a,b);
    c.closePath();
  }
  for(const lot of p.polygons){
    if(lot.x0>x+reach||lot.x1<x-reach||lot.z0>z+reach||lot.z1<z-reach)continue;
    polygon(lot.ring);
    c.strokeStyle='#b6ae9f';c.lineWidth=.43;c.stroke();
    c.fillStyle=lotColor(lot.tone);c.fill();
  }
  lawns58(c,x,z,reach);
  c.lineWidth=.12;
  for(const gold of [0,1]){
    c.beginPath();
    for(const [u,v,yaw,length,kind] of stalls58)if(kind===gold&&Math.abs(u-x)<reach+13&&Math.abs(v-z)<reach+13){
      c.moveTo(u,v);c.lineTo(u+Math.cos(yaw)*length,v+Math.sin(yaw)*length);
    }
    c.strokeStyle=gold?'#e0b75c':'#efeade';c.stroke();
  }
  c.strokeStyle='#f5f0d9';c.lineWidth=.125;
  for(const [u,v,yaw,side,n] of p.rows){
    if(Math.abs(u-x)>89+n*p.pitch||Math.abs(v-z)>89+n*p.pitch)continue;
    c.save();c.translate(u,v);c.rotate(yaw);c.scale(1,side);
    c.beginPath();c.moveTo(0,p.depth);c.lineTo(p.pitch*n,p.depth);
    for(let k=0;k<=n;k++){
      c.moveTo(k*p.pitch,0);c.lineTo(k*p.pitch,p.depth);
    }
    c.stroke();c.restore();
  }
  for(const [ring,accessible] of p.zones){
    if(Math.abs(ring[0][0]-x)>165||Math.abs(ring[0][1]-z)>165)continue;
    polygon(ring);
    if(accessible){c.fillStyle='#45658a';c.fill();}
    c.lineWidth=.17;c.stroke();
  }
  c.restore();
}

function local(ctx,items,x,z,draw){
  for(const p of items){
    if(Math.abs(p.x-x)>89||Math.abs(p.z-z)>89)continue;
    ctx.save();
    ctx.translate(p.x,p.z);
    ctx.rotate(Math.atan2(p.dz,p.dx));
    draw(ctx,p);
    ctx.restore();
  }
}

export function shoulders(ctx,plan,x,z){
  local(ctx,plan.sidewalks,x,z,(c,p)=>{
    c.fillStyle='#ddcfb8';c.fillRect(-p.l/2,-p.w/2,p.l,p.w);
    c.fillStyle='#ad9f8e';c.fillRect(-p.l/2,-p.w/2,.078,p.w);
  });
  local(ctx,plan.parking,x,z,(c,p)=>{
    c.fillStyle='#79787b';c.fillRect(-.15,-p.width/2,(p.length||6.5)+.3,p.width);
  });
}

function northArrow(c,kind){
  c.fillStyle=c.strokeStyle='#f4f2e9';
  const split=kind==='left;through';
  const sign=split?-1:1;
  c.fillRect(-1.95,-.15,1.76,.3);
  if(split){
    c.fillRect(-.22,-.15,1.55,.3);
    c.beginPath();c.moveTo(2.14,0);c.lineTo(1.02,-.46);c.lineTo(1.29,0);
    c.lineTo(1.02,.46);c.closePath();c.fill();
  }
  c.scale(1,sign);
  c.beginPath();c.moveTo(-.28,0);c.quadraticCurveTo(.64,0,.64,.76);
  c.lineWidth=.3;c.stroke();
  c.beginPath();c.moveTo(.64,1.32);c.lineTo(.05,.56);c.lineTo(.64,.71);
  c.lineTo(1.21,.56);c.closePath();c.fill();
}

function arrow(c,p){
  if(p.way===106844507)return northArrow(c,p.kind);
  if(p.side<0)c.rotate(Math.PI);
  c.fillStyle=c.strokeStyle='#fff8dc';
  c.fillRect(-2.1,-.165,2.65,.33);
  const head=()=>{
    c.beginPath();c.moveTo(0,-.52);c.lineTo(1.13,0);c.lineTo(0,.52);c.lineTo(.14,0);
    c.closePath();c.fill();
  };
  for(const type of p.kind.split(';')){
    c.save();
    if(type==='through'){
      c.fillRect(.3,-.165,.82,.33);c.translate(.93,0);head();
    }else if(type==='reverse'){
      c.lineWidth=.31;c.beginPath();c.arc(-.18,-.55,.55,Math.PI/2,-Math.PI/2,true);c.stroke();
      c.translate(-.18,-1.1);c.rotate(Math.PI);c.scale(.69,.64);head();
    }else if(type==='merge_to_right'||type==='slight_right'){
      c.rotate(.55);c.fillRect(0,-.16,.93,.32);c.translate(.87,0);head();
    }else if(type==='left'||type==='right'){
      const dir=type==='left'?-1:1;
      c.scale(1,dir);
      c.beginPath();c.moveTo(-.58,0);c.quadraticCurveTo(.16,0,.46,.56);
      c.lineWidth=.33;c.stroke();
      c.translate(.36,.32);c.rotate(1.23);c.scale(.78,.74);head();
    }
    c.restore();
  }
}

export function roadPaint(ctx,plan,x,z){
  local(ctx,plan.parking,x,z,(c,p)=>{
    const surveyed=p.way===106844507;
    c.fillStyle=surveyed?(p.at===46.2?'#5a9bca':'#e8bd54'):'#f0ebda';

    for(const u of [0,p.length||6.5]){
      c.fillRect(u-.055,-p.width/2,.11,p.width);
      if(!surveyed)c.fillRect(u-.42,-p.side*(p.width/2-.05)-.06,.84,.12);
    }
  });
  local(ctx,plan.hatching,x,z,(c,p)=>{
    c.beginPath();c.moveTo(-.85,-p.w/2+.28);c.lineTo(.85,p.w/2-.28);
    c.strokeStyle='#f9c552';c.lineWidth=.21;c.stroke();
  });
  local(ctx,plan.ramps,x,z,(c,p)=>{
    c.fillStyle='#c0ae92';c.fillRect(-1.18,-.96,2.36,1.92);
    c.fillStyle='#e3a745';c.fillRect(-.89,-.6*p.side-.27,1.78,.54);
    c.fillStyle='#a37532';
    for(let i=-5;i<=5;i++)for(let j=-1;j<=1;j++)
      c.fillRect(i*.155,-.6*p.side+j*.14,.055,.055);
  });
  local(ctx,plan.arrows,x,z,arrow);
}
