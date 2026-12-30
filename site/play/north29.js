import {streetXY} from './params/north29.js';

// Draw the road as a contiguous surface instead of six rounded strokes.
// Sidewalks continue across lowered driveway aprons. Existing surveyed
// parking hashes, arrows and the two-lane divider are applied afterwards.
export function northSurface(c,panels,x,z){
  if(!panels||Math.abs(x-126)>124||Math.abs(z-280)>143)return;
  c.save();
  const quad=(a,b,l,r,u,v,color)=>{
    c.beginPath();
    c.moveTo(...streetXY(a,l));c.lineTo(...streetXY(b,u));
    c.lineTo(...streetXY(b,v));c.lineTo(...streetXY(a,r));
    c.closePath();c.fillStyle=color;c.fill();
  };
  for(const {a,b,drive} of panels){
    const end=b.s+.026;
    quad(a.s,end,a.r,a.l,b.r,b.l,'#545963');
    for(const left of [true,false]){
      const p=left?a.l:a.r,q=left?b.l:b.r,w=left?a.L:-a.R,W=left?b.L:-b.R;
      const dir=left?1:-1,apron=drive&&left;
      quad(a.s,end,p,p+w,q,q+W,apron?'#baafa1':'#d2c7b6');
      quad(a.s,end,p,p-dir*.27,q,q-dir*.27,apron?'#a99f93':'#858480');
      quad(a.s,end,p-dir*.27,p-dir*.304,q-dir*.27,q-dir*.304,'#535459');
      if(a.s%1.5===0)
        quad(a.s,a.s+.034,p,p+w,p,p+w,'#9d958b');
      if(apron)quad(a.s,end,p+.26,p+.32,q+.26,q+.32,'#948c82');
    }
  }
  // Hatch the short exclusion taper on the Prospect end.
  for(let s=5.76;s<8.6;s+=.83){
    c.beginPath();c.moveTo(...streetXY(s,4.62));c.lineTo(...streetXY(s+.72,6.52));
    c.strokeStyle='#d9aa48';c.lineWidth=.123;c.stroke();
  }
  c.restore();
}
