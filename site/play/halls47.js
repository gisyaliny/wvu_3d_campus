// Applies params/halls47.js to one wall of a generated hall.
import {shared,throughMiddle} from './params/lod22.js';

// Split a wall rectangle into cladding zones: [l,r,y,t,finish,tone].
export function cladding(d,[l,r,y,t],{a,bay,roof,floor,base,skin,tone}){
  const ys=[y,t],xs=[l,r];
  const foot=d.base?base+d.base[0]:-Infinity,head=d.top?roof-d.top[0]*floor:Infinity;
  for(const v of [foot,head])if(v>y+.002&&v<t-.002)ys.push(v);
  if(d.bays&&bay)for(let i=Math.floor((l+a)/bay)+1;i*bay-a<r-.002;i++){
    const m=(i%d.bays[0]);
    if((m===0||m===d.bays[1])&&i*bay-a>l+.002)xs.push(i*bay-a);
  }
  ys.sort((a,b)=>a-b);xs.sort((a,b)=>a-b);
  const out=[];
  for(let j=1;j<ys.length;j++)for(let i=1;i<xs.length;i++){
    const Y=(ys[j]+ys[j-1])/2,X=(xs[i]+xs[i-1])/2;
    const panel=d.bays&&bay&&Math.floor((X+a)/bay)%d.bays[0]<d.bays[1];
    const [finish,color]=Y<foot?d.base.slice(1):panel?d.bays.slice(2):Y>head?d.top.slice(1):[skin,tone];
    out.push([xs[i-1],xs[i],ys[j-1],ys[j],finish,color]);
  }
  return out;
}

// Everything that projects from the wall plane.
export function fittings(d,{f,k,flat,grade,band,w,a,n,bay,count,roof,floor,base}){
  const {box,point:p}=f;
  band(shared);
  if(d.bands)for(let i=1;i<n;i++)flat(-a,a,roof-i*floor-d.bands[1]/2,roof-i*floor+d.bands[1]/2,'plain',d.bands[0],.03);
  if(d.fascia){
    const [h,tone,out]=d.fascia;
    band(throughMiddle);box(0,roof-h/2,out/2,w+out*2,h,out,tone);
    band(2);flat(-a,a,roof-h,roof,'plain',tone,out);
    band(shared);
  }
  if(d.piers){
    const [space,wide,out,tone,start=0]=d.piers,m=Math.max(1,Math.round(w/space)),top=roof-(d.fascia?.[0]??0);
    if(w>space)for(let i=0;i<=m;i++){
      const u=Math.max(-a+wide/2,Math.min(a-wide/2,-a+i*w/m)),y=start?base+start:grade(u,out)-.4;
      band(wide>1?shared:throughMiddle);
      if(top-y>1)box(u,(y+top)/2,out/2,wide,top-y,out,tone);
      band(shared);
      if(d.blind&&i<m&&wide>1){
        const x=-a+(i+.5)*w/m;
        band(throughMiddle);box(x-wide*.7,roof-3.1,.02,1.25,1.25,.08,0x3b3d3e);band(shared);
      }
    }
  }
  if(d.shades){
    band(throughMiddle);
    for(let i=0;i<n;i++)box(0,roof-i*floor-.42,d.shades[1]/2,w,.07,d.shades[1],d.shades[0]);
  }
  if(d.shop?.[1])for(let i=0;i<count;i++){
    const u=-a+(i+.5)*bay,h=bay*.46,y=roof-(n-1)*floor-.35;
    if(y-grade(u)>2.4)k.quad('plain',p(u-h,y-.75,1.05),p(u+h,y-.75,1.05),p(u+h,y,.03),p(u-h,y,.03),d.shop[1]);
  }
  if(d.balconies){
    const [every,at,tone,out]=d.balconies,wide=bay*(every===1?1:.92);
    for(let i=0;i<count;i++)if(i%every===at){
      const u=-a+(i+.5)*bay;
      for(let m=0;m<n-1;m++){
        const y=roof-(m+1)*floor+.12;
        if(y-grade(u,out)<2.3)continue;
        band(throughMiddle);
        box(u,y,out/2,wide,.17,out,0xd8d5cd);
        box(u,y+1.05,out,wide,.07,.07,tone);
        if(every>1)for(const s of [-1,1])box(u+s*wide/2,y+1.05,out/2,.07,.07,out,tone);
        band(0);
        for(let j=0,m=Math.round(wide/.34);j<=m;j++)box(u-wide/2+j*wide/m,y+.57,out,.035,.95,.035,tone);
      }
    }
  }
  band(shared);
}

// Tall walls that rise from a lower roof, such as a tower above its podium.
// Lower steps are usually roof plant and stay blank.
export const towerStep=([x,z,u,v,low,high])=>high-low>=5.5&&Math.hypot(u-x,v-z)>3;
function inside(face,x,z){
  let hit=false;
  for(let i=0,j=face.length-1;i<face.length;j=i++){
    const [a,,b]=face[i],[c,,d]=face[j];
    if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit;
  }
  return hit;
}
export function towerWall([x,z,u,v,low,high],{k,faces,floor,pitch,glass,skin,tone,look,pane,band}){
  let f=k.edge([[x,z],[u,v]],0);
  // Face the side whose roof is lower.
  const [px,,pz]=f.point(0,0,.4),roof=faces.find(face=>inside(face,px,pz));
  if(roof&&roof.reduce((s,q)=>s+q[1],0)/roof.length>(low+high)/2)f=k.edge([[u,v],[x,z]],0);
  const p=f.point,w=f.width,a=w/2,count=Math.max(1,Math.round(w/pitch)),bay=w/count,half=Math.min(bay-.27,bay*glass)/2;
  const rect=(l,r,y,t,key,color,d,uv=null)=>{
    const [su,sv]=key.endsWith('rick')?[1.025,.952]:[1.45,1.45];
    k.quad(key,p(l,y,d),p(r,y,d),p(r,t,d),p(l,t,d),color,uv?1:(r-l)/su,uv?1:(t-y)/sv,uv);
  };
  band(shared);
  for(const [l,r,y,t,key,color] of look?cladding({...look,base:null},[-a,a,low,high],{a,bay,roof:high,floor,base:low,skin,tone}):[[-a,a,low,high,skin,tone]])
    rect(l,r,y,t,key,color,0);
  if(look?.blind)return;
  for(let m=0;high-(m+1)*floor>low-.3;m++){
    const y=high-(m+1)*floor,sill=Math.max(low+.3,y+floor*(look?.tall?.[0]??.24)),head=y+floor*(look?.tall?.[1]??.795);
    if(head-sill<.7)continue;
    band(throughMiddle);
    for(let i=0;i<count;i++){
      const c=-a+(i+.5)*bay;
      rect(c-half-.06,c+half+.06,sill-.08,head+.06,'plain',0x3a4248,.02);
      rect(c-half,c+half,sill,head,'pane',pane,.035,k.windowUV(4));
    }
    band(2);rect(-a+bay/2-half,a-bay/2+half,sill,head,'plain',0x52626c,.072);
  }
  band(shared);
}

// Columns under an entablature. `top` adds a balustrade or a small gable.
export function portico(k,f,u,ground,roof,[width,height,depth,columns,tone,top],band){
  const h=Math.min(height,roof-ground-.5),{box,post,point:p}=f;
  if(h<2.1)return;
  band(throughMiddle);
  box(u,ground-.2,depth/2,width+.3,.64,depth+.3,0xb9b2a6);
  box(u,ground+h+.2,depth/2,width+.3,.4,depth+.3,tone);
  for(let i=0;i<columns;i++)post(u-width/2+.2+i*(width-.4)/(columns-1),ground+.1+h/2,depth-.2,Math.min(.24,.06+h*.035),h,tone);
  const y=ground+h+.4;
  if(top==='rail'){
    box(u,y+.85,depth,width,.08,.08,tone);
    for(const s of [-1,1])box(u+s*width/2,y+.85,depth/2,.08,.08,depth,tone);
    band(0);
    for(let i=0,n=Math.round(width/.3);i<=n;i++)box(u-width/2+i*width/n,y+.42,depth,.05,.82,.05,tone);
  }else if(top==='gable'){
    const a=width/2+.25,D=depth+.2,rise=width*.2;
    k.tri('plain',p(u-a,y,D),p(u+a,y,D),p(u,y+rise,D),tone);
    for(const s of [-1,1])k.quad('plain',p(u+s*a,y,D),p(u,y+rise,D),p(u,y+rise,0),p(u+s*a,y,0),0x77706a);
  }
  band(shared);
}

// Gabled dormer on a slope. [x, z] is the foot of its front, (ux, uz) points uphill.
export function dormer(k,[x,z,ux,uz,width,foot,eave,ridge,depth],{skin,tone,tile,pane,band}){
  const a=width/2,back=depth*(eave-foot)/(ridge-foot),p=(u,y,d)=>[x-uz*u+ux*d,y,z+ux*u+uz*d];
  band(throughMiddle,'roof');
  k.quad(skin,p(-a,foot-.1,0),p(a,foot-.1,0),p(a,eave,0),p(-a,eave,0),tone,width/1.45,(eave-foot)/1.45);
  k.tri(skin,p(-a,eave,0),p(a,eave,0),p(0,ridge,0),tone,[0,0],[width/1.45,0],[a/1.45,(ridge-eave)/1.45]);
  const A=a+.14,drop=eave-.14*(ridge-eave)/a,reach=depth*(drop-foot)/(ridge-foot);
  for(const s of [-1,1]){
    k.tri(skin,p(s*a,foot,0),p(s*a,eave,back),p(s*a,eave,0),tone,[0,0],[back/1.45,(eave-foot)/1.45],[0,(eave-foot)/1.45]);
    k.quad('slate',p(s*A,drop,-.2),p(0,ridge,-.2),p(0,ridge,depth),p(s*A,drop,reach),tile,1,depth/2);
  }
  const w=Math.min(.95,width-.5)/2,sill=foot+.35,head=Math.min(sill+1.5,eave+(ridge-eave)*.35);
  if(head-sill>.4){
    k.quad('plain',p(-w-.1,sill-.1,-.03),p(w+.1,sill-.1,-.03),p(w+.1,head+.1,-.03),p(-w-.1,head+.1,-.03),0xe9e5dc);
    k.quad('pane',p(-w,sill,-.05),p(w,sill,-.05),p(w,head,-.05),p(-w,head,-.05),pane,1,1,k.windowUV(1));
  }
  band(shared);
}

export function chimney(k,[x,z,angle,wide,deep,foot,top],tone,band){
  const c=Math.cos(angle),s=Math.sin(angle),{box}=k.edge([[x-c,z-s],[x+c,z+s]],0);
  band(throughMiddle,'roof');
  box(0,(foot+top)/2,0,wide,top-foot,deep,tone);
  box(0,top,0,wide+.16,.16,deep+.16,0xb5aea2);
  band(shared);
}

export function rollDoor(f,u,y,width,tone,band){
  band(throughMiddle);
  f.box(u,y+1.25,.03,width+.24,2.6,.1,0xd9d6cd);
  f.box(u,y+1.2,.07,width,2.4,.1,tone);
  band(0);
  for(const h of [.6,1.2,1.8])f.box(u,y+h,.125,width,.03,.02,0x55595b);
  band(shared);
}

export function panelDoor(f,u,y,tone,band){
  const {box}=f;
  band(throughMiddle);
  box(u,y+1.12,.03,1.3,2.3,.12,0xeeeae0);
  box(u,y+1.04,.08,1,2.06,.08,tone);
  box(u,y-.1,.35,1.5,.2,.8,0xaaa59b);
  band(0);
  box(u,y+1.62,.125,.6,.5,.02,0x33434c);
  box(u+.4,y+1,.14,.06,.06,.06,0xb99a5a);
  band(shared);
}
