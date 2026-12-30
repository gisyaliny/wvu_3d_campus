import {compass25 as P} from './params/brooks-compass25.js';
import {hall} from './params/brooks.js';

const sash=0x4d4b49, trim=0xa69d90, ink=0x242524;
function panel(k,f,key,x,y,w,h,d,color,uv){
  const q=(s,t)=>f.point(x+s*w/2,y+t*h/2,d);
  k.quad(key,q(-1,-1),q(1,-1),q(1,1),q(-1,1),color,1,1,uv);
}
export function compassFacade(k,f,x,y,w,head){
  const {box,post}=f,H=P.curtainTop-head;
  // Stepped roof in the oblique view. The dark bays rise above the leaves.
  const [a,b,t]=P.tower,l=x+w/2,m=l+(b-a)/2;
  const n=Math.ceil((t-y)/1.08);
  panel(k,f,'plain',m,(t+y)/2,b-a,t-y,.012,0x5c524e);
  for(let i=0;i<n;i++){
    const dy=(t-y)/n;
    for(const j of [-1,1])box(m+j*(b-a)/4,y+dy*(i+.5),.062,(b-a)/2-.014,dy-.014,.078,
      [0xa29489,0xa99c92,0xab9e93][(i+j+1)%3]);
  }
  for(const s of [-1,1])box(m+s*(b-a)/2,(t+y)/2,.068,.078,t-y,.14,trim);
  const cuts=[0,...P.transoms,H].filter(z=>z<=H);
  for(let i=1;i<cuts.length;i++){
    const h=cuts[i]-cuts[i-1],cy=head+cuts[i-1]+h/2;
    panel(k,f,'plain',x,cy,w,h,-.3,i%4===1?0x15222b:0x20384a);
    panel(k,f,'brooksEntryGlass',x,cy,w,h,-.098,0x516777);
    box(x,head+cuts[i],-.047,w,.055,.163,trim);
  }
  for(let i=0;i<=P.divisions;i++){
    const a=x+w*(i/P.divisions-.5);
    box(a,head+H/2,-.113,.075,H,.292,sash);
    box(a,head+H/2,.04,.045,H,.028,trim);
  }
  // Slatted bin beside the reveal. A clear strip remains in front of both pairs.
  const [off,d,r,h]=P.bin;
  post(x+off,y+h/2,d,r*.95,h,0x242321);
  for(let i=0;i<22;i++){
    const q=i*Math.PI/11;
    post(x+off+Math.cos(q)*r,y+h*.48,d+Math.sin(q)*r,.013,h*.91,0x393835);
  }
  for(const dy of [.06,.79,.91])post(x+off,y+dy,d,r+.023,.052,ink);
  for(const s of [-1,1])post(x+off+s*.175,y+h+.055,d,.019,.15,ink);
  post(x+off,y+h+.128,d,.194,.034,ink);
}
export function returnBay(k,f,paint){
  const {box}=f,[x,w,base,h]=P.returnWindow,y=hall.levels[0];
  for(const floor of hall.levels.slice(0,3)){
    const z=floor+base;
    panel(k,f,'plain',x,z+h/2,w,h,-.19,0x334044);
    for(let i=0;i<39;i++){
      const col=floor===y?[0xd1d5bc,0xbdc5ac,0xc5ccb7][i%3]:0x59605a;
      box(x-w/2+(i+.5)*w/39,z+h*.55,-.153,w/39-.008,h*.86,.024,col);
    }
    panel(k,f,'brooksEntryGlass',x,z+h/2,w,h,-.087,0xb1c0bc);
    for(const v of [-.5,-1/6,1/6,.5])box(x+v*w,z+h/2,-.062,.067,h,.172,sash);
    for(const dy of [0,.48,h])box(x,z+dy,-.062,w+.04,.068,.172,sash);
    box(x,z-.066,.024,w+.14,.128,.22,0xbcb19c);
    for(const Y of floor===y?[z-.39,z+h+.45]:[z+h+.45]){
      box(x,Y,.02,1.06,.323,.06,0x242526);
      for(let j=-4;j<=4;j++)box(x,Y+.031*j,.059,1.025,.014,.037,0x514944);
    }
  }
  const [px,py,W,H]=P.plaque;
  const map=paint(512,360,c=>{
    c.fillStyle='#362d24';c.fillRect(0,0,512,360);c.strokeStyle='#b8a474';c.lineWidth=6;
    c.strokeRect(9,9,494,342);c.fillStyle='#dac496';c.textAlign='center';
    c.font='bold 43px Georgia';c.fillText('Brooks Hall',256,74);
    c.fillRect(55,97,402,3);
    // Inscription is below reference resolution. Only the heading is legible.
    for(let i=0;i<9;i++)for(let j=0;j<42-(i===8?14:0);j++){
      if((j+i*3)%6)c.fillRect(49+j*10,133+i*16,7,5);
    }
  });
  k.layer('brooksPlaque',{map});
  box(px,y+py,.028,W+.025,H+.025,.058,0x584938);
  panel(k,f,'brooksPlaque',px,y+py,W,H,.061,0xffffff);
  box(px,y+P.wallLamp,.11,.32,.18,.21,ink);
  panel(k,f,'brooksEntryLight',px,y+P.wallLamp-.012,.27,.09,.219,0xffe3bc);
  box(px-.38,y+.43,.031,.14,.162,.065,0x746a5c);
  box(3.63,y+.122,.033,7.24,.244,.107,0x9f968a);
}
