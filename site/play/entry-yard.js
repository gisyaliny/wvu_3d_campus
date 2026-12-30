import {facades} from './params/crossing.js';
import * as T from './vendor/three.module.min.js';
import {projectConcrete,streetKit} from './scenery-assets.js';
import {frames,north,yard,kerb,fence} from './params/entry-yard.js';

const iron=0x253138,ink=0x192736,steel=0x969fa1,light=0xd1d5cf,bronze=0x795a47;
const navy=0x193652,gold=0xe4aa2d,stone=0xb9afa1,soil=0x564134,both=[-1,1];
const tiles={PRT:0,ESB:1,meter:2,notice:3,stop:4,ped:5,access:6,glass:7};
function atlas(){
 if(typeof document==='undefined')return null;
 const canvas=document.createElement('canvas');
 canvas.width=1024;canvas.height=768;
 const c=canvas.getContext('2d');
 for(const [key,i] of Object.entries(tiles)){
  c.save();c.translate((i%4)*256,Math.floor(i/4)*256);
  const text=(s,y,h,color='#fff')=>{
   c.fillStyle=color;c.textAlign='center';c.font='bold '+h+'px Arial';
   c.fillText(s,128,y,224);
  };
  const red=key==='stop';
  if(red||key==='ped'){
   const n=red?8:4;
   c.beginPath();
   for(let j=0;j<n;j++){
    const a=(j+(red?.5:0))*Math.PI*2/n;
    c.lineTo(128+125*Math.sin(a),128+125*Math.cos(a));
   }
   c.closePath();c.fillStyle=red?'#b8382c':'#ffd43a';c.fill();
   c.lineWidth=6;c.strokeStyle=red?'#fff':'#1a242b';c.stroke();
   if(red)text('STOP',149,64);
   else{
    c.strokeStyle='#242527';c.fillStyle=c.strokeStyle;c.lineWidth=13;
    c.lineCap='round';c.beginPath();c.arc(112,69,12,0,7);c.fill();
    c.beginPath();c.moveTo(172,118);c.lineTo(121,91);c.lineTo(87,118);
    c.moveTo(121,91);c.lineTo(137,137);c.lineTo(99,180);
    c.moveTo(137,137);c.lineTo(173,176);c.stroke();
   }
  }else{
   c.fillStyle='#113052';c.fillRect(0,0,256,256);
   c.fillStyle='#ecc143';c.fillRect(0,195,256,8);
   if(key==='access')text('♿',168,159);
   else if(key==='notice'){
    c.fillStyle='#ede7db';c.fillRect(0,0,256,256);
    text('WVU',77,56,'#13476b');text('CAMPUS',139,40,'#13476b');
    for(let i=0;i<5;i++)c.fillRect(25,164+i*11,206-i*9,4);
   }else if(key==='glass'){
    text('WVU',109,72);text('ENTRANCE',166,40);
   }else if(key==='meter'){
    text('P',157,160);text('PARKING',244,35);
   }else{
    text('WVU',58,42,'#ffcc43');
    text(key,167,111);text(key==='PRT'?'Engineering':'Engineering Sciences',243,33);
   }
  }
  c.restore();
 }
 // Original sunset artwork. No logos, figures or imported photo textures.
 c.save();c.translate(0,512);c.beginPath();c.rect(0,0,1024,256);c.clip();
 c.fillStyle='#e8c7bc';c.fillRect(0,0,1024,256);
 c.save();c.translate(390,167);c.scale(1.3,1);c.fillStyle='#edd8c2';
 for(let j=0;j<19;j++){
  c.beginPath();c.moveTo(0,0);c.arc(0,0,600,Math.PI+j*.173,Math.PI+j*.173+.073);c.fill();
 }
 c.fillStyle='#f4c774';c.beginPath();c.arc(0,0,69,0,7);c.fill();c.restore();
 for(const [i,col] of ['#387e99','#244d75','#162f52'].entries()){
   c.fillStyle=col;c.beginPath();c.moveTo(0,256);
   for(let j=0;j<=15;j++)c.lineTo(j*69,163+i*26+Math.sin(j*1.31+i*3.5)*14+Math.cos(j*.67)*17);
   c.lineTo(1024,256);c.fill();
 }
 c.font='bold 44px Arial';c.fillStyle='#172f51';c.fillText('Let’s go.',362,150);
 c.restore();
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return map;
}

export function buildEntryYard(scene,world,{box,post,leaf},low=false,library){
 const kit=streetKit(scene,library,world.groundAt,low);
 const labels=[],uv=[],bulbs=[],rocks=[],faces=[],tints=[];
 function surface(a,b,c,d,color){
   const tint=new T.Color(color).toArray();
   for(const p of [a,b,c,a,c,d]){faces.push(...p);tints.push(...tint);}
 }
 const grade=(x,z)=>world.groundAt(x,z);
 let seed=2372;
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 const part=(a,b,w,h,color)=>{
   const dx=b[0]-a[0],dz=b[2]-a[2],dy=b[1]-a[1];
   box(a[0]+dx/2,a[1]+dy/2,a[2]+dz/2,Math.hypot(dx,dz,dy)+.009,h,w,color,
     -Math.atan2(dz,dx),Math.atan2(dy,Math.hypot(dx,dz)));
 };
 function cluster(x,z,r,flowers=false,lip=0){
   const n=low?9:lip?16:22;
   for(let j=0;j<n;j++){
    const a=j*2.399,d=Math.sqrt(rnd())*r,u=x+Math.cos(a)*d,v=z+Math.sin(a)*d;
    const y=grade(u,v)+lip,h=r*(1.28-d*.41/r)*(.63+rnd()*.45);
    leaf(u,y+.37*h,v,.94*r,h,1,j%2?0x64853e:0x859242,a,.81-rnd()*1.62);
    if(flowers&&j%3===0){
      box(u,y+h*.51,v,.014,h,.014,0x677736);
      post(u,y+h,v,.069,.036,j%2?gold:0xf3c13e);post(u,y+h+.021,v,.03,.019,0x734526);
    }
   }
 }
 function face({site,u,v}){
   const {pt,a}=frames[site];
   const point=(i,y,k=0)=>{const [x,z]=pt(i+u,k+v);return [x,y,z];};
   const g=(i=0,k=0)=>grade(...pt(i+u,k+v));
   const block=(i,y,k,w,h,d,col,t=0)=>box(...point(i,y,k),w,h,d,col,-a,t);
   const pole=(i,y,k,r,h,col)=>post(...point(i,y,k),r,h,col);
   const beam=(p,q,w,h,col)=>part(point(...p),point(...q),w,h,col);
   function panel(key,i,y,k,w,h,angle=a){
     const p=point(i,y,k),m=key==='art',id=tiles[key];
     const l=m?.001:(id%4+.01)/4,r=l+(m?.998:.245);
     const t=m?.332:1-(Math.floor(id/4)+.014)/3,b=t-.324;
     for(const [x,z] of [[1,-1],[-1,-1],[-1,1],[1,-1],[-1,1],[1,1]]){
       labels.push(p[0]+x*w/2*Math.cos(angle),p[1]+z*h/2,p[2]+x*w/2*Math.sin(angle));
       uv.push(x>0?l:r,z>0?t:b);
     }
   }
   return {point,g,block,pole,beam,panel,a};
 }
 for(const el of yard){
  const {x,z,kind,u,v,k}=el;
  const {point,g,block,pole,beam,panel,a}=face(el),y=g();
  if(kind==='rail'||kind==='grip'){
    const edge=kind==='rail',l=k-u,n=Math.ceil(l/(el.site==='long'&&edge?kerb.postPitch:edge?1.81:1.13));
    const street=edge&&el.site==='long',base=t=>street?kerb.cap:g(t);
    for(let i=0;i<=n;i++){
      const t=l*i/n,q=l*(i+1)/n,H=base(t);
      const height=street?kerb.railHeight:1.066;
      pole(t,H+height*.5,0,.026,height+.023,street?0xe5e5dc:steel);
      pole(t,H+.021,0,street?.046:.07,street?.045:.113,street?steel:iron);
      const heights=street?[.43,kerb.railHeight]:edge?[.25,.67,1.046]:[.57,1.01];
      if(i<n)for(const h of heights)
       beam([t,H+h],[q,base(q)+h],.042,.046,street||h>.8?light:steel);
    }
  }else if(kind==='bench'){
    kit.add('bench',x,y,z,Math.PI-a,1.79,.487,.55);
  }else if(kind==='bin'&&kit.bins){
    kit.add('bin',x,y,z,-a,.635,1.13,.635);
  }else if(kind==='table'){
    pole(0,y+.74,0,.505,.067,steel);pole(0,y+.386,0,.065,.711,iron);
    pole(0,y+.042,0,.245,.123,iron);
    for(const s of both){
      const x=.672*s;
      block(x,y+.442,0,.429,.047,.484,steel);
      for(const t of both){
        block(x+.164*t,y+.174,0,.043,.48,.073,iron);
        block(x+.181*s,y+.62,t*.196,.029,.406,.036,steel);
      }
      for(let j=0;j<3;j++)block(x+.179*s,y+.632+j*.086,0,.052,.064,.472,steel);
    }
    if(k){
      pole(0,y+1.687,0,.033,1.92,light);
      pole(0,y+1.632,0,.169,1.52,navy);
      pole(0,y+1.399,0,.177,.055,bronze);
      for(const s of both){
        beam([s*.17,y+.889],[s*.056,y+2.488],.069,.082,0x193250);
        beam([s*.159,y+2.31],[0,y+2.574],.121,.088,navy);
      }
    }
  }else if(kind==='garden')cluster(x,z,el.r,el.site!=='science');
  else if(kind==='bed'){
    const l=k-u,n=Math.ceil(l/.88);
    for(let j=0;j<n;j++){
      const t=(j+.5)*l/n,h=g(t);
      block(t,h+.09,0,l/n,.477,.76,soil);
      for(const d of [-.387,.387]){
        block(t,h-.015,d,l/n,.711,.113,stone);
        block(t,h+.364,d,l/n,.065,.15,light);
        for(const H of [.097,.242])block(t,h+H,d,l/n,.011,.122,0x837563);
      }
      for(const d of [-.21,.21])cluster(...frames[el.site].pt(u+t+d,v),.424,true,.358);
      for(let i=0;i<(low?6:13);i++){
        const x=t-.31+rnd()*.62,d=.56*rnd()-.28,H=.42+.54*rnd();
        const dx=rnd()*.52-.26;
        beam([x,h+.298,d],[x+dx,h+.298+H,d+.14],.021,.024,i%3?0x879046:0xb7a05d);
        if(i%4===0)beam([x+dx,h+.298+H,d+.14],[x+dx*1.2,h+.429+H,d+.159],.039,.051,0xc9af77);
      }
    }
    for(const t of [.032,l-.032])block(t,g(t)-.012,0,.064,.779,.828,stone);
  }else if(kind==='rock'){
    rocks.push([x,y+.235,z,1+rnd()*.42]);
    cluster(x-.35,z+.62,.492,true);
  }else if(kind==='bin'){
    pole(0,y+.481,0,.324,1.04,iron);pole(0,y+1.087,0,.327,.091,iron);
    for(let j=0;j<12;j++){
      const t=j*Math.PI/6,i=.297*Math.cos(t),d=.297*Math.sin(t);
      block(i,y+.451,d,.034,.78,.041,0x4a5352);
      if(j%3===0)block(i,y+.958,d,.061,.333,.063,iron);
    }
    pole(0,y+.852,0,.345,.062,steel);
  }else if(kind==='hook'||kind==='twin'){
    const hook=kind==='hook',h=hook?5.72:7.44;
    pole(0,y+h/2-.1,0,.081,h+.25,iron);pole(0,y+.394,0,.153,.943,iron);
    pole(0,y+.077,0,.225,.162,stone);
    if(hook){
      const p=t=>[.584*(1-Math.cos(t)),y+h+.584*Math.sin(t)];
      for(let i=0;i<10;i++)beam(p(Math.PI*i/10),p(Math.PI*(i+1)/10),.071,.071,iron);
      pole(1.168,y+h-.155,0,.063,.38,iron);
      for(let j=0;j<4;j++)pole(1.168,y+h-.31-j*.042,0,.129+j*.077,.054,iron);
      bulbs.push(point(1.168,y+h-.494));
    }else for(const s of both){
      beam([0,y+h-.21],[s*.38,y+h],.113,.118,iron);
      block(.542*s,y+h,0,.707,.123,.425,iron);
      block(.548*s,y+h-.071,0,.58,.044,.32,0xffe6af);
    }
  }else if(kind==='bollard'){
    pole(0,y+.491,0,.108,1.08,gold);pole(0,y+.894,0,.115,.099,light);
  }else if(kind==='meter'){
    block(0,y+.744,0,.354,1.524,.299,iron);block(0,y+1.498,0,.453,.75,.337,steel);
    block(0,y+1.364,.172,.353,.367,.024,ink);
    panel('meter',0,y+1.682,.181,.314,.334);
    for(let j=-1;j<=1;j++)block(j*.086,y+1.279,.198,.048,.039,.02,j?gold:light);
  }else if(kind!=='wall'){
    const road=kind==='stop'||kind==='ped',big=kind==='dir';
    const h=road?2.38:big?1.73:1.11,w=road?.742:big?.634:.347;
    pole(0,y+h*.5,0,.044,h+.175,steel);
    if(!road)block(0,y+h,0,w+.034,w+.039,.065,ink);
    panel(big?k:kind,0,y+h,road?.052:.036,w,w);
  }
 }

 const rear=face({site:'service',u:0,v:0});
 for(let i=1;i<fence.length;i++){
   const [a,b]=fence[i-1],[x,z]=fence[i],n=Math.ceil(Math.hypot(x-a,z-b)/2.25);
   const peak=326.33;
   for(let j=0;j<n;j++){
     const at=t=>[a+(x-a)*t/n,b+(z-b)*t/n];
     const [u,v]=at(j),[r,s]=at(j+1),h=rear.g(u,v)-.47;
     rear.pole(u,(peak+h)/2,v,.052,peak-h,steel);
     for(const H of [peak-.21,peak])rear.beam([u,H,v],[r,H,s],.042,.049,steel);
     rear.block((u+r)/2,peak-1.52,(v+s)/2,Math.abs(r-u)+.059,2.44,Math.abs(s-v)+.059,0x2b6854);
     rear.block((u+r)/2,peak-3.19,(v+s)/2,Math.abs(r-u)+.14,.94,Math.abs(s-v)+.14,stone);
   }
 }
 const front=face({site:'long',u:0,v:0});
 {
  const {block,beam,pole,g,panel}=front;
  // From panorama 1170. The sloped survey grid cannot represent the
  // vertical face under the rail. Close the top and both ends at each gap.
  const {edge,back,cap:lip,runs,joint}=kerb;
  for(const [l,r] of runs){
    const pt=front.point,n=Math.ceil((r-l)/joint);
    for(let j=0;j<n;j++){
      const a=l+(r-l)*j/n,b=l+(r-l)*(j+1)/n;
      const tile=(v,y,h,c)=>surface(pt(a,y,v),pt(b,y,v),pt(b,h,v),pt(a,h,v),c);
      tile(edge,lip-3.5,lip,j%2?0xb3ada3:0xbab5aa);
      tile(back,lip-1.1,lip,stone);
      tile(edge+.018,lip-.089,lip+.004,0xccc5b9);
      surface(pt(a,lip,edge),pt(b,lip,edge),pt(b,lip,back),pt(a,lip,back),0x918372);
      block(a,lip-1.4,edge,.017,2.8,.02,0x736e66);
      // Uneven runoff under the coping, kept in the existing concrete batch.
      for(let k=0;k<(low?6:20);k++){
        const x=a+rnd()*(b-a),w=.014+rnd()*.092,h=.09+.71*rnd();
        surface(pt(x,lip-.09,edge+.006),pt(x+w,lip-.09,edge+.006),
          pt(x+w*.61,lip-h,edge+.006),pt(x+w*.36,lip-h,edge+.006),k%2?0x999589:0xa6a194);
      }
      for(let i=0;i<(low?86:420);i++){
        const x=a+(b-a)*rnd(),v=back+.09+rnd()*(edge-back-.18),s=.046+rnd()*.084;
        const q=(u,d,h)=>pt(x+u,lip+h,v+d);
        surface(q(-s,0,.005),q(0,s,.026),q(s,0,.015),q(0,-s,.006),
          [0xd5c8b9,0x887d6e,0xfff7de,0xe6d7bf][i%4]);
      }
    }
    for(const x of [l,r])surface(pt(x,lip-3.5,edge),pt(x,lip,edge),
      pt(x,lip,back),pt(x,lip-3.5,back),0xb4ac9f);
  }
  // North return. The doors face along -u, behind the projecting roof.
  const h=north.portalTop,d=north.doorU;
  block(-2.42,h-.135,d,5.08,.257,4.06,steel);
  block(-2.42,h-.241,d,5.09,.092,4.138,iron);
  for(let i=0;i<8;i++)block(-.496-i*.567,h-.288,d,.549,.049,3.94,bronze);
  for(const v of [-1.23,-2.31,-3.34]){
   pole(-3.81,h-.332,v,.123,.035,light);
   bulbs.push(front.point(-3.81,h-.349,v));
  }
  const base=g(-.2,d);
  block(-.081,base+1.83,d,.15,3.71,3.958,0x344851);
  for(const v of [-1.83,-1.08,0,1.08,1.83])block(-.188,base+1.852,d+v,.127,3.73,.091,steel);
  for(const y of [.08,1.013,2.43,3.67])block(-.202,base+y,d,.13,.108,3.761,light);
  for(const s of both){
    block(-.21,base+.171,d+s*.541,.113,.272,1.04,steel);
    block(-.318,base+1.053,d+s*.114,.039,.598,.037,light);
    panel('glass',-.199,base+1.60,d+s*.549,.32,.26,front.a-Math.PI/2);
  }
  // Shared corners keep the concrete treads closed across a varying crossfall.
  for(const [a,b] of north.stepRanges){
    const n=Math.ceil((b-a)/.32),r=(b-a)/n,m=low?9:15,t=(north.stepSides[1]-north.stepSides[0])/m;
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const u=a+r*i,v=north.stepSides[0]+t*j;
      const p=(s,du,low=false)=>front.point(u+du,g(low?u:u+r,s)+(low&&!i?-.13:.029),s);
      const A=p(v,0),B=p(v+t,0),R=p(v,r),S=p(v+t,r);
      surface(A,B,p(v+t,.035),p(v,.035),0xc6bbb0);
      surface(p(v,.035),p(v+t,.035),S,R,i%2?0xada498:0xb2a89c);
      surface(A,p(v,0,true),p(v+t,0,true),B,0x887f73);
      for(const s of j===0?[v]:j===m-1?[v+t]:[]){
        const h=Math.min(g(u,s),g(u+r,s))-.2;
        surface(p(s,0),p(s,r),front.point(u+r,h,s),front.point(u,h,s),stone);
      }
    }
  }
  // Mural, stone facing, corrugated service screen and coping.
  const wall=yard.find(o=>o.kind==='wall'),w=wall.k-wall.u,u=(wall.u+wall.k)/2;
  const v=wall.v,cap=north.cap;
  const knee=north.muralKnee,end=north.muralEnd,drop=north.muralDrop;
  const mid=(wall.k+knee)/2,span=wall.k-knee;
  block(mid,cap-2.94,v,span,5.884,.293,stone);
  block(mid,cap+.015,v,span+.08,.13,.398,light);
  // Triangular return. Clip the painted ridges at the descending cap.
  beam([end,cap-drop,v],[knee,cap,v],.398,.13,light);
  block((end+knee)/2,cap-drop-1.56,v,knee-end,3.12,.293,stone);
  for(const z of [v+.143,v-.143])
    surface(front.point(end,cap-drop,z),front.point(knee,cap,z),
      front.point(knee,cap-drop,z),front.point(end,cap-drop-.02,z),stone);
  for(const [a,b,h] of [[wall.k,knee,0],[knee,end,drop]]){
    for(const [x,d] of [[a,3.31],[b,3.31],[b,h],[a,3.31],[b,h],[a,0]]){
      labels.push(...front.point(x,cap-d,v+.151));
      uv.push(.001+.998*(wall.k-x)/w,.332-.324*d/3.31);
    }
  }
  for(let j=0;j<5;j++)block(u,cap-3.34-j*.193,v+.115,w-.079,.171,.18,j%2?stone:0x958374);
  const sh=north.screenTop-cap;
  block(mid+1.13,cap+sh*.5,v-.049,span-2.5,sh,.22,steel);
  for(let j=0;j<15;j++)block(mid+1.13,cap+.077+j*.169,v+.085,span-2.5,.065,.121,0x687280);
  block(-4.04,cap-1.74,v-.05,1.73,3.49,.22,stone);
  block(-5.042,cap-.17,v-1.12,.18,4.79,2.18,steel);
  for(let i=0;i<21;i++)block(-5.04,cap-2.48+i*.212,v-.988,.23,.069,1.89,0x697780);
  // Awnings with dark returns over the glazed catering bays.
  for(const j of facades.long.street.awningBays){
    const x=5.43+j*facades.long.pitch;
    const a=x-2.66,b=x+2.66,y=325.62;
    for(const t of both){
      const q=t<0?a:b;
      beam([q,y,.048],[q,y-.42,.918],.068,.072,iron);
      block(q,y-.31,.394,.08,.195,.657,ink);
    }
    beam([x,y,.06],[x,y-.43,.917],b-a,.083,ink);
    for(let i=1;i<7;i++)beam([a+i*.76,y+.034,.06],[a+i*.76,y-.393,.917],.017,.041,navy);
    block(x,y-.508,.924,b-a+.1,.22,.084,navy);
  }
 }
 // Small wayfinding plaques and door hardware stand off the glass.
 for(const site of ['science','court']){
  const sci=site==='science',f=face({site,u:sci?0:4.775,v:0});
  const {block,panel,g}=f,h=sci?g(0,.51):321.259;
  const d=sci?.363:.098;
  for(const side of both){
    const u=side*(sci?.569:.49);
    panel('glass',u,h+1.491,d,.235,.145);
    for(let j=0;j<4;j++)block(u+(j-1.5)*.139,h+1.687,d-.006,.046,.044,.013,0xd7e5e6);
    block(u,h+2.174,d,.334,.062,.049,steel);
    block(u+side*.073,h+2.218,d,.31,.029,.026,iron);
    const t=side*(sci?1.212:2.069);
    block(t,h+1.095,d+.052,.141,.235,.064,iron);
    block(t,h+1.134,d+.092,.098,.071,.028,steel);
    block(t,h+1.184,d+.106,.05,.019,.007,0x7cdfaa);
    panel('access',t,h+1.384,d+.113,.15,.15);
  }
 }
 const root=new T.Group();
 root.name='Engineering / yard';
 scene.add(root);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(labels,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.computeVertexNormals();
 const signs=new T.Mesh(g,new T.MeshBasicMaterial({map:atlas(),side:T.DoubleSide,alphaTest:.35}));
 signs.name='Engineering / signs and mural';root.add(signs);
 const concrete=new T.BufferGeometry();
 concrete.setAttribute('position',new T.Float32BufferAttribute(faces,3));
 concrete.setAttribute('color',new T.Float32BufferAttribute(tints,3));
 concrete.computeVertexNormals();
 kit?.finish();
 if(library)projectConcrete(concrete);
 const stairs=new T.Mesh(concrete,library?.concrete||new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
 stairs.name='Engineering / north stairs';stairs.receiveShadow=true;root.add(stairs);
 const lamp=new T.MeshBasicMaterial({color:0xfff5d6}),temp=new T.Object3D();
 const lamps=new T.InstancedMesh(new T.SphereGeometry(1,10,6),lamp,bulbs.length);
 bulbs.forEach((p,i)=>{
   temp.position.set(...p);
   const r=i>=bulbs.length-3?.094:.224;
   temp.scale.set(r,r*.47,r);temp.updateMatrix();
   lamps.setMatrixAt(i,temp.matrix);
 });
 lamps.name='Engineering / lights';root.add(lamps);
 const rock=new T.DodecahedronGeometry(1,0),p=rock.attributes.position;
 for(let j=0;j<p.count;j++){
   const x=p.getX(j),y=p.getY(j),z=p.getZ(j),h=.91+.103*Math.sin(x*117+y*17+z*3);
   p.setXYZ(j,x*h,y*h,z*h);
 }
 rock.computeVertexNormals();
 const stones=new T.InstancedMesh(rock,new T.MeshLambertMaterial(),rocks.length);
 rocks.forEach(([x,y,z,r],i)=>{
   temp.position.set(x,y,z);temp.scale.set(.643*r,.369*r,.592*r);
   temp.rotation.set(.31*r,2*i,.182*i);temp.updateMatrix();
   stones.setMatrixAt(i,temp.matrix);stones.setColorAt(i,new T.Color([0x958882,0xb7aba2,0x908a7e][i]));
 });
 stones.name='Engineering / boulders';stones.castShadow=stones.receiveShadow=true;root.add(stones);
 return (eye,night=0)=>{
   root.visible=(eye.x+1551)**2+(eye.z+1280)**2<480**2;
   lamp.color.setRGB(1,.918-.146*night,.692-.32*night);
 };
}
