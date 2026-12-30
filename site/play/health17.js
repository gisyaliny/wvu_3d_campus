import {health17Site,poc,rni,depot} from './params/health17.js';

const stone=0xd0c6ae,iron=0x454c50,bronze=0x746c62,roofColor=0x65696b,
      pale=0xb4c6c4,glass=0xaac3c8,brick=0xd7a38a,buff=0xefcaab;
const rect=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
const lerp=(a,b,t)=>a+(b-a)*t;

export function health17(b,world,k,paint){
  const h=health17Site(b);
  if(!h)return false;
  const ring=r=>r.map(h.point),f=k.edge(ring([[-1,0],[1,0]]),0);
  const block=(u,v,y,w,d,H,col)=>f.box(u,y,-v,w,H,d,col);
  const low=b.base-2.03;
  function xyz(u,v,y){
    const [x,z]=h.point([u,v]);
    return [x,y,z];
  }
  function edge(r,i){
    const axis=k.edge(r,i);
    return {...axis.sub(-axis.width/2,0),w:axis.width};
  }
  function panel(e,a,z,y,t,col=brick,mat='brick',depth=0){
    if(z-a<.001||t-y<.001)return;
    const p=e.point;
    k.quad(mat,p(a,y,depth),p(z,y,depth),p(z,t,depth),p(a,t,depth),
      col,(z-a)/1.34,(t-y)/1.42,mat==='pane'?k.windowUV(4):null);
  }
  function sign(e,x,y,d,w,H,name){
    if(!paint)return;
    const key='h17'+name;
    k.layer(key,{map:paint(1024,112,(g,W)=>{
      g.fillStyle='#23384c';g.fillRect(0,0,W,112);g.fillStyle='#f6cb54';g.fillRect(0,0,18,112);
      g.textAlign='center';g.font='bold 58px Arial';g.fillStyle='#f6f4e9';g.fillText(name,523,77,965);
    })});
    const p=(a,b)=>e.point(x+w*a/2,y+H*b/2,d);
    k.quad(key,p(1,-1),p(-1,-1),p(-1,1),p(1,1),0xffffff);
  }
  // Cut the actual openings and return the head, sill and jambs to the
  // recessed panes. The atlas is shared with the campus night lighting.
  function wall(e,y0,y1,tone=brick){
    const {w,box}=e,holes=[];
    function window(a,b,y,t,n=1,rows=1,col=glass,door=false){
      a=Math.max(.09,a);b=Math.min(w-.09,b);
      if(b-a<.35||y<y0||t>y1)return;
      holes.push({a,b,y,t});
      const mw=(b-a)/n,rh=(t-y)/rows,x=(a+b)/2,m=(y+t)/2;
      const d=door?-.18:-.114;
      for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
        const left=a+i*mw,base=y+j*rh;
        panel(e,left,left+mw,base,base+rh,col,'pane',d);
      }
      for(let i=0;i<=n;i++){
        const p=a+i*mw;
        if(i&&i<n)panel(e,p-.027,p+.027,y,t,bronze,'plain',d+.035);
        else box(p,m,d/2,.092,t-y,-d+.081,bronze);
      }
      for(let j=0;j<=rows;j++){
        const s=y+j*rh;
        if(j&&j<rows)panel(e,a,b,s-.035,s+.035,bronze,'plain',d+.04);
        else box(x,s,d/2,b-a+.09,.085,-d+.131,j?bronze:stone);
      }
      if(door){
        for(const du of [-1.01,0,1.01])box(x+du,y+1.12,d+.035,.071,2.24,.088,iron);
        for(const du of [-.14,.14])box(x+du,y+1.05,d+.14,.044,.53,.062,stone);
        box(x,y+2.25,d+.045,b-a,.09,.108,bronze);
        box(x,y+.10,d+.05,b-a,.20,.075,bronze);
      }
    }
    function door(x,s,width,title,canopy=0){
      window(x-width/2,x+width/2,s,s+2.91,4,1,pale,true);
      if(canopy){
        box(x,s+3.29,canopy/2,width+1.5,.285,canopy,iron);
        box(x,s+3.47,canopy/2,width+1.63,.091,canopy+.15,stone);
        for(const i of [-1,1])box(x+i*(width/2+.26),s+2.98,.44,.087,.51,.91,bronze);
      }
      if(title)sign(e,x,s+3.28,canopy+.045,width+1.33,.494,title);
    }
    function band(y,t,a=.42,b=w-.42,pitch=1.52,col=glass){
      if(b-a>1.2)window(a,b,y,t,Math.max(1,Math.round((b-a)/pitch)),1,col);
    }
    function finish(){
      holes.sort((a,b)=>a.a-b.a);
      const ys=[...new Set([y0,y1,...holes.flatMap(o=>[o.y,o.t])])].sort((a,b)=>a-b);
      for(let j=1;j<ys.length;j++){
        const y=ys[j-1],t=ys[j];let l=0;
        for(const o of holes)if(o.y<=y&&o.t>=t){
          panel(e,l,o.a,y,t,tone);l=Math.max(o.b,l);
        }
        panel(e,l,w,y,t,tone);
      }
      box(w/2,y1-.055,0,w+.04,.11,.22,stone);
    }
    return {window,band,door,finish};
  }
  function shell(r,y,t,decorate,tone=brick,color=roofColor){
    const shape=ring(r);k.roof(shape,t,color);
    for(let i=0;i<shape.length;i++){
      const e=edge(shape,i),face=wall(e,y,t,tone);
      decorate?.(i,e,face);face.finish();
    }
  }
  function louver(e,a,b,y,t){
    panel(e,a,b,y,t,0x194440,'plain',.042);
    for(let s=y+.11;s<t;s+=.127)panel(e,a,b,s,s+.041,0x426157,'plain',.063);
  }
  function beam(a,b,w,d,col){
    const e=edge(ring([a,b]),0),rise=b[2]-a[2];
    e.box(e.w/2,(a[2]+b[2])/2,0,Math.hypot(e.w,rise),d,w,col,Math.atan2(rise,e.w));
  }
  if(h===poc){
    const [west,join,base,high,plant]=h.top;
    shell(h.west,low,west,(i,e,g)=>{
      if(![0,1,3,4,5,6].includes(i))return;
      const count=Math.max(1,Math.floor(e.w/5.8));
      for(let j=0;j<count;j++){
        const u=e.w*(j+.5)/count,span=e.w/count*.365;
        for(const y of [331.34,335.77,340.07])g.window(u-span,u+span,y,y+1.74,3);
      }
    },buff,0x807775);
    shell(h.link,low,join,(i,e,g)=>{
      if(i===4||i===5)g.band(331.35,333.35);
    });
    shell(h.office,low,base,(i,e,g)=>{
      if(i===0){
        const {box}=e;
        const x=h.portal[0]-5.35;
        g.door(x,h.portal[2],3.4,'PHYSICIAN OFFICE CENTER',1.32);
        for(const y of h.north)for(const [a,b] of [[.64,7.57],[12.61,x-2.1],[x+2.1,50.93],[57.24,e.w-.7]])g.band(y,y+1.72,a,b,1.66);
        for(const [j,p] of h.turrets.entries()){
          const center=p-5.35,w=j?5.87:4.68,d=j?2.58:1.13;
          const top=346.48;
          box(center,(top+low)/2,d/2,w,top-low,d,0xaf8e6c);
          const b=e.sub(center-w/2,d);
          for(let r=0;r<7;r++)for(let m=0;m<3;m++){
            const u=.53+m*(w-1.06)/3,y=338.31+r*1.02;
            panel(b,u,u+(w-1.06)/3-.05,y,y+.982,0xaecccc,'pane',.052);
          }
          const a=e.point(center,top+.71,d*.51);
          const q=[[-w/2,0],[w/2,0],[w/2,d],[-w/2,d]].map(([x,z])=>e.point(center+x,top,z));
          for(let m=0;m<4;m++)k.tri('plain',q[m],q[(m+1)%4],a,0x397570);
        }
      }else if(i===8){
        for(const y of h.south)g.band(y,y+1.7);
      }else if(i!==9)for(const y of h.south.slice(1))g.band(y,y+1.86);
    });
    shell(h.upper,base,high,(i,e)=>{
      if(i===0){
        louver(e,1.8,20.5,350.25,352.51);louver(e,31.6,e.w-2,350.25,352.51);
      }else if(i===1)louver(e,2,14,350.25,352.51);
    });
    // Setbacks, covered arc and glazed end gables on the low south side.
    const shade=ring(h.canopy);
    k.roof(shade,335.62,0x9e9788);k.roof(shade,335.12,0xc9c3ae);
    for(let i=0;i<shade.length;i++){
      const e=edge(shade,i);panel(e,0,e.w,335.12,335.62,stone,'plain');
    }
    for(const [u,v] of h.posts){
      const [x,z]=h.point([u,v]),y=world.heightAt(x,z);
      block(u,v,(335.16+y)*.5,.52,.52,335.16-y,stone);
      const a=xyz(u-2,49.54,335.58),p=xyz(u,51.62,337.5),b=xyz(u+2,49.54,335.58);
      k.tri('plain',a,p,b,0x548885);
    }
    // Elevated paired roof plant strips: lateral ribs visible in the EPT.
    for(const v of [24.94,34.96]){
      for(let i=0;i<2;i++){
        const u=i?46:23;
        block(u,v,351.62,19,6,4.86,0x646a6c);
        for(let j=0;j<6;j++){
          block(u-7.5+j*3,v,354.03,2.9,5.52,.41,0xa8a9a2);
          block(u-7.5+j*3,v,354.30,2.66,4.92,.16,0x949894);
        }
      }
      const stop=v>30?63:72;
      for(let u=6;u<stop;u+=2.7){
        block(u,v,(plant+base)/2,.115,.128,plant-base,iron);
        block(u,v,plant-.09,.122,8.66,.18,0xaeb3b7);
      }
      for(const offset of [-4,4])block((stop+5)/2,v+offset,plant-.33,stop-5,.17,.51,0x91999d);
    }
    for(const [u,v] of [[-35,39],[-8,14],[-8,28]])
      block(u,v,344.7,6.54,6.31,2.16,0x688582);
    return true;
  }
  if(h===rni){
    const [base,high]=h.top;
    shell(h.body,low,base,(i,e,g)=>{
      const {w,box}=e;
      if(i<3){
        const right=i===2?5.28:w-.17;
        const left=i===0?.68:.11;
        for(const [r,y] of h.bands.entries()){
          g.band(y,y+3.57,left,right,1.76,r?0x819dba:glass);
          box((left+right)/2,y+1.48,-.08,right-left,.041,.066,bronze);
          box((left+right)/2,y+2.89,-.08,right-left,.051,.066,bronze);
        }
        panel(e,left,right,343.08,344.04,0x8eaeb0,'plain',.042);
        if(i===2){
          g.window(5.66,10.66,339.51,347.61,3,4,glass);
          g.window(10.98,w-.3,341.63,348.68,5,3,glass);
          const d=h.portal[1];
          g.door(d,338,4.34,'ROCKEFELLER NEUROSCIENCE',4.04);
          for(const [u,v] of h.posts)block(u,v,339.65,.18,.18,3.42,iron);
        }
      }else if(i===13){
        const d=h.west[1];
        g.door(d,336.53,3.11,'RNI',1.54);
        for(const y of [337.3,341.2,345.2]){
          g.band(y,y+2.51,.7,d-2);g.band(y,y+2.51,d+2,w-.76);
        }
      }else if(i<=12){
        for(const y of [335.87,339.97,344.06])g.band(y,y+2.53,.15,w-.15);
        box(w/2,348.94,.24,w+.04,.21,.67,0x555558);
      }else for(const y of h.bands)g.band(y,y+2.6);
    },buff,0x353b40);
    shell(h.upper,base,high,(i,e,g)=>{
      if(i===0||i===1||i===6)g.band(350.54,353.43);
      e.box(e.w/2,high-.13,.51,e.w+.13,.29,1.37,0x272d34);
    },0xbb9576,0x34393d);
    // Deep central lightwell and converging transverse steel frames.
    const [left,right,slope,top,rise]=h.truss;
    const crown=(j,s,lift=0)=>{
      const v=lerp(-51+7.6*s,9+11.1*s,j/11);
      return [lerp(left,right,s)+v*slope,v,top+rise*v+lift];
    };
    const opening=[crown(0,0),crown(0,1),crown(11,1),crown(11,0)];
    shell(opening.map(([x,z])=>[x,z]),base,353.78,(i,e,g)=>{
      if(i!==0)g.band(350.48,353.48);
    },0x978c89,0x424b52);
    for(let j=0;j<=11;j++){
      const a=crown(j,0),b=crown(j,1),m=crown(j,.5,-1.72);
      beam(a,b,.22,.26,iron);beam(a,m,.14,.18,bronze);beam(m,b,.14,.18,bronze);
      for(const s of [0,1]){
        const [x,z,t]=crown(j,s);
        block(x,z,(t+353.78)/2,.155,.155,t-353.78,iron);
        if(j)beam(crown(j-1,s),crown(j,s),.235,.42,iron);
      }
      if(!j)continue;
      beam(crown(j-1,j%2),crown(j,1-j%2),.098,.105,iron);
      if(j>2&&j<10){
        const at=(n,s)=>xyz(...crown(n,s,-1.82));
        k.quad('plain',at(j-1,.26),at(j,.26),at(j,.76),at(j-1,.76),0xb7c9cd);
      }
    }
    return true;
  }
  if(h===depot){
    const [roof,spine,sky,core]=h.top;
    shell(h.cut,low,roof,(i,e,g)=>{
      const {w,box}=e;
      if(i===2){
        // This elevation now adjoins the more recent garage. The public
        // entrance faces the western forecourt, clear of its footprint.
        box(w/2,333.87,-.03,w,.66,.23,stone);
      }else if(i===7){
        for(let j=0;j<8;j++){
          const u=(j+.5)*w/8;
          box(u,325.92,.27,.52,8.56,.93,0xae795e);
          for(const y of [322.1,326.8])g.band(y,y+2.64,u+.38,u+w/8-.43);
        }
        for(const y of [325.92,330.03])box(w/2,y,.07,w,.28,.39,stone);
        box(w/2,332.14,.08,w,.74,.19,0xd8bd8e);
      }else if(i===1){
        const x=h.portal[1];
        for(const [y,t] of [[321.63,327.01],[327.85,331.77]]){
          for(let j=0;j<3;j++)g.window(.22+j*1.67,1.68+j*1.67,y,t,2,3,pale);
        }
        for(const y of [327.38,332.34])box(2.67,y,.061,5.34,.22,.22,stone);
        g.window(x-2.15,x+2.15,324.86,333.52,3,4);
        g.door(x,321.34,3.35,'MOUNTAINEER STATION',1.64);
        box(x,333.83,.51,5.4,.49,2.54,stone);
        for(const u of [x-2.16,x+2.16])box(u,329.14,.13,.21,9.16,.48,stone);
      }
    });
    // Bridge-level circulation spine behind the glass frontage. The
    // connector itself remains within this station's eastern boundary.
    shell(rect(-1.76,-10.41,19.58,-4.84),roof,spine,(i,e,g)=>{
      if(i!==1)g.band(334.61,337.16);
    });
    const [a,b,c,d]=h.tower;
    shell(rect(a,c,b,d),roof,core,(i,e,g)=>{
      if(i===0||i===2)g.band(341.17,344.02);
    });
    shell(rect(b,-10.02,39.07,-5.12),roof,sky,(i,e,g)=>{
      if(i!==3)g.band(340.86,343.68);
    },0xb99580);
    block(22.8,-1.86,347.34,7.08,2.8,1.88,0x9e9387);
    block(-6.17,3.6,h.canopy-.14,6.03,21.68,.28,0xa8a197);
    for(const [u,v] of h.posts){
      const y=world.heightAt(...h.point([u,v]));
      block(u,v,(y+h.canopy)/2,.17,.17,h.canopy-y,iron);
    }
    return true;
  }
  // Station parking wing, with a split-level upper deck. Close all four
  // exterior bands and the vertical expansion joint between the halves.
  const r=b.ring.map(h.local),cut=h.split;
  const at=(i,u)=>{
    const [x,z]=r[i],[a,t]=r[(i+1)%r.length];
    return [u,lerp(z,t,(u-x)/(a-x))];
  };
  const north=at(3,cut),south=at(5,cut);
  k.roof(ring([r[0],r[1],r[2],r[3],north,south]),h.top,0xa7a69f);
  const side=(v,a,z)=>{
    const u=lerp(a[0],z[0],(v-a[1])/(z[1]-a[1]));
    return xyz(u,v,h.ramp(v));
  };
  const southEast=r[5],northEast=r[4];
  const left=[north[1],10,77,south[1]],right=[northEast[1],10,77,southEast[1]];
  for(let i=1;i<left.length;i++){
    const a=left[i-1],b=left[i],A=side(a,north,south),B=side(b,north,south);
    k.quad('plain',A,B,side(right[i],northEast,southEast),side(right[i-1],northEast,southEast),0xb2b1a8);
    if(a<77)k.quad('plain',xyz(cut,a,h.top),A,B,xyz(cut,b,h.top),stone);
  }
  const points=[...r.slice(0,4),north,r[4],
    ...[10,77].map(v=>[lerp(r[4][0],r[5][0],(v-r[4][1])/(r[5][1]-r[4][1])),v]),r[5]];
  const shape=ring(points);
  for(let i=0;i<points.length;i++){
    const e=edge(shape,i),w=e.w,{box}=e;
    const start=i>=4?h.ramp(points[i][1]):h.top,end=i>=4?h.ramp(points[(i+1)%points.length][1]):h.top;
    const p=e.point,slots=Math.max(1,Math.round(w/6.17));
    if(i===8){
      const g=wall(e,low,h.top);g.door(h.portal[1],326.94,3.37,'MOUNTAINEER STATION',1.8);
      for(const [a,b] of [[.53,8.1],[13.2,w-.49]])g.band(327.44,329.49,a,b);
      g.finish();continue;
    }
    k.quad('plain',p(0,low),p(w,low),p(w,end),p(0,start),0x35393b);
    const slope=Math.atan2(end-start,w),len=Math.hypot(end-start,w);
    for(let j=0;j<4;j++){
      const y=(start+end)/2-j*h.pitch;
      box(w/2,y-.21,.11,len,.66,.33,stone,slope);
      box(w/2,y+.61,.066,len,.53,.21,0xa7a295,slope);
      if(i===2||i===6)box(w/2,y+.437,-.05,len,.096,.11,iron,slope);
    }
    for(let j=0;j<slots;j++){
      const x=(j+.5)*w/slots,y=lerp(start,end,x/w);
      if(i===2||i===6)for(const v of [-1,1]){
        const a=x+v*w/slots*.21;
        box(a,y-.8,.14,.096,.11,.19,iron);
      }
      box(j*w/slots,(y+low)/2,.14,.465,y-low+1.94,.51,j%3===0?0xab795c:stone);
    }
    const a=points[i],z=points[(i+1)%points.length];
    beam([...a,start+.97],[...z,end+.97],.11,.093,iron);
  }
  const top=335.41;
  shell(rect(30.88,88.91,39.1,93.53),h.top,top,(i,e,g)=>{if(i===2)g.band(332.69,334.87)});
  // Rooftop guidance, with the two north/south drive lanes clear.
  for(let v=4;v<86;v+=2.74)for(const [a,b] of [[.27,5.5],[13.45,18.56],[20.37,25.46],[33.51,38.68]]){
    block((a+b)/2,v,(a>cut?h.ramp(v):h.top)+.013,b-a,.104,.022,0xe2dec3);
  }
  return true;
}
