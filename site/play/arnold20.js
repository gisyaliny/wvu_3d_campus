import {arnoldStep as S,arnold as A} from './params/arnold20.js';
import * as T from './vendor/three.module.min.js';

const silver=0xc5c1b4,stone=0xd7c9af,dark=0x363b40,granite=0x8c847c;
export function arnoldFront({f,uv,bottom,roof,grade,k,entry}){
  const a=f.width/2,p=f.point,box=f.box,m=entry[1],L=S.level;
  const [cap,W,H]=A.cap,[half,first,last]=A.band,[outer,inner,transom]=A.jamb;
  const [width,height,vent]=A.light,[west,east,w,y,t]=A.ground;
  function panel(l,r,b,h,key='brick',tint=0xf8ddca,d=0,tex=null){
    if(r<=l||h<=b)return;
    k.quad(key,p(l,b,d),p(r,b,d),p(r,h,d),p(l,h,d),tint,1,1,
      key==='brick'?uv.rect(l,r,b,h):tex);
  }
  const post=(u,b,h,d,thick,color=silver)=>box(u,(b+h)/2,d,thick,h-b,.093,color);
  const bar=(u,h,d,w,t=.06,color=silver)=>box(u,h,d,w,t,.092,color);
  const pane=(l,r,b,h,color,d=-.116)=>panel(l,r,b,h,'pane',color,d,k.windowUV(4));
  const openings=[];
  function light(u,w,b,h,lobby){
    const l=u-w/2,r=u+w/2;
    openings.push([l,r,b,h]);
    pane(l,r,b,h,lobby?0xe6dfcb:0xc0c5c5);
    const T=lobby?.126:.067;
    for(const x of [l,r])box(x,(b+h)/2,-.042,T,h-b,.19,lobby?stone:silver);
    bar(u,h,-.066,w,T);
    box(u,b-.026,-.007,w+.128,.104,.294,stone);
    if(lobby){
      for(const sign of [-1,1]){
        const x=u+sign*w*.273;
        post(x,b,h,-.067,.069);
        bar(u+sign*w*.385,(b+h)/2,-.053,w*.211);
      }
      panel(l+.045,r-.045,b+.07,h-.048,'plain',0xc1b9a3,-.106);
      for(let n=1;n<15;n++)bar(l+n*w/15,(h+b)/2,-.099,.014,h-b,n%2?0xb2aa92:0xd3cbb7);
    }else{
      post(u,b+vent,h,-.073,.056);
      bar(u,b+vent,-.047,w,.068);
      panel(l,r,b+.012,b+vent,'plain',dark,-.084);
      for(let n=1;n<6;n++)bar(u,b+n*vent/6,-.054,w-.09,.014,0x64615c);
    }
  }
  light(west,w,y,t,true);light(east,w,y,t,true);
  for(const sign of [-1,1])light(m+sign*3.22,.82,302.41,303.74,false);
  const cycle=(last-first)/A.rows;
  openings.push([-half,half,first,last],[m-outer,m+outer,L,cap-H]);
  for(let n=0;n<A.rows;n++){
    const b=first+n*cycle,h=b+height;
    for(const u of A.wall)light(u,width,b,h,false);
    // The four bays have their own double lights above a dark lower vent.
    const cell=half/2;
    for(let j=0;j<4;j++){
      const l=-half+cell*j,r=l+cell,mid=(l+r)/2;
      pane(l,r,b+.42,h,0xc8c8be);
      post(mid,b+.41,h,-.064,.047);
      panel(l,r,b,b+.426,'plain',0x4a5155,-.098);
      bar(mid,b+.431,-.042,cell,.068);
      panel(l,r,h,b+cycle,'plain',[0x4a818e,0x578d9b,0x558998,0x598997][(j+2*n)%4],-.06);
      bar(mid,h,-.032,cell);
    }
    bar(0,b,-.03,half*2,.06);
    if(A.units.includes(n)){
      box(half-.419,b+.402,.167,.69,.426,.418,0xb7b0a3);
      for(let i=0;i<6;i++)box(half-.419,b+.28+i*.048,.382,.54,.018,.027,dark);
    }
  }
  for(let j=-2;j<=2;j++)box(half*j,(first+last)/2,-.012,.094,last-first,.217,silver);
  bar(0,last,-.015,half*2,.087);

  // Keep the wall continuous around every through-opening. At entry level
  // the top of the clear opening is concealed by the canopy soffit.
  const rows=[...new Set([bottom,roof,...openings.flatMap(o=>o.slice(2))])].sort((a,b)=>a-b);
  openings.sort((a,b)=>a[0]-b[0]);
  for(let j=1;j<rows.length;j++){
    let x=-a;
    const low=rows[j-1],high=rows[j];
    for(const [l,r,b,h] of openings)if(b<=low&&h>=high){
      panel(x,l,low,high);x=r;
    }
    panel(x,a,low,high);
  }
  box(0,A.datum,.016,2*a,.363,.051,stone);
  box(-6.33,A.datum,.053,.44,.345,.047,0x675e53);
  box(0,roof-.06,.021,2*a,.12,.25,0x76726d);
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=80;
    const c=canvas.getContext('2d');c.fillStyle='#f2e9da';c.font='600 63px Arial';
    c.textAlign='center';c.fillText('Arnold Hall & Apartments',512,63);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    k.layer('arnoldName',{map,alphaTest:.26});
    const [u,Y,w,H]=A.plate;
    panel(u-w/2,u+w/2,Y-H/2,Y+H/2,'arnoldName',0xffffff,.037,(u,v)=>[1-u,v]);
  }
  const soffit=cap-H;
  pane(m-outer,m+outer,L,soffit,0x869498,-.211);
  bar(m,L+.044,-.097,outer*2,.081);
  bar(m,transom,-.113,outer*2,.115);
  for(const sign of [-1,1]){
    const x=m+sign*outer;
    box(x,(L+soffit)/2,-.023,.183,soffit-L,.426,granite);
    post(x-sign*.46,L,soffit,-.144,.058);
    post(m+sign*inner,L,soffit,-.144,.127);
    const leaf=m+sign*inner/2;
    post(m+sign*.055,L,transom,-.132,.107);
    bar(leaf,L+.098,-.126,inner,.196);
    bar(leaf,L+1.123,-.139,inner,.074);
    bar(leaf,transom-.117,-.13,inner,.099);
    box(m+sign*.152,L+1.142,-.022,.039,.418,.068,silver);
    for(const dy of [1.13,1.99])bar(m+sign*(outer+inner)/2,L+dy,-.157,outer-inner,.044);
  }
  box(m,cap-H/2,S.end/2,W,H,S.end,0xd2cbbf);
  box(m,cap-.047,S.end/2,W+.022,.08,S.end+.014,0xa6a298);
  box(m,soffit+.012,S.end/2,W-.057,.047,S.end-.042,0x706d65);
  const details=A.soffit28;
  for(const d of details.ribs)box(m,soffit-.015,d,W-.1,.01,.018,0x454541);
  for(const dx of details.vents){
    const d=details.ventDepth;
    box(m+dx,soffit-.022,d,.31,.023,.31,0x343431);
    for(let j=-3;j<=3;j++)box(m+dx,soffit-.039,d+j*.039,.294,.012,.017,0x5d5a54);
  }
  box(m,cap-.114,S.end+.009,W-.014,.02,.019,0x8b8985);
  for(const sign of [-1,1])box(m+sign*(W/2-.041),cap-.19,S.end+.01,.013,H-.044,.02,0x93918b);
  for(const sign of [-1,1]){
    for(const d of [1.24,3.43]){
      box(m+sign*1.37,soffit-.036,d,.234,.093,1.03,dark);
      box(m+sign*1.37,soffit-.09,d,.135,.048,.941,0xffe9bf);
    }
    const u=m+sign*(S.width+S.side)/2;
    for(const d of A.posts)f.post(u,(A.curbs+soffit)/2,d,.039,soffit-A.curbs,0x777870);
  }
  function slab(u,w,d0,d1,Y,color){
    const low=Math.min(Y-.086,...[u-w/2,u,u+w/2].flatMap(x=>[grade(x,d0),grade(x,d1)]))-.096;
    box(u,(low+Y)/2,(d0+d1)/2,w,Y-low,d1-d0,color);
  }
  slab(m,S.width,0,S.lip,L,granite);
  for(const sign of [-1,1])slab(m+sign*(S.width+S.side)/2,S.side,0,S.end,A.curbs,0x6f6a64);
  const run=(S.end-S.lip)/A.terrace.length;
  A.terrace.forEach((Y,i)=>{
    const start=S.lip+run*i;
    slab(m,S.width,start,start+run,Y,granite);
    box(m,Y-.028,start+run,S.width,.053,.021,0x625f5c);
    for(const sign of [-1,1])box(m+sign*.83,Y+.001,start+run/2,.011,.004,run,0x635f5b);
  });
}
