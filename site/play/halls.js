import * as T from './vendor/three.module.min.js';
import {wesley,corner} from './params/wesley.js';
import {church,shopCorner} from './wesley.js';

import {woodburn as wood,martin as martinPlan,chitwood as chit,registeredHall} from './params/circle.js';

// Woodburn Circle. Survey-registered outlines and roof datums live in params/circle.js.
// Fenestration, trim and tower proportions are interpretations of exterior photos.
// https://wvculture.org/wp-content/uploads/2021/03/Woodburn-circle.pdf
// https://birthday.wvu.edu/images/1521041301/slider/woodburn-after.jpg
// https://birthday.wvu.edu/images/1521041301/slider/martin-after.jpg

const cream='#f1e6cf', buff='#c3ad91', stone='#d7c8b2', shade='#79675b';
const iron='#242a35', ink='#1b2533', terra='#964f40', red='#81392d';
const pewter='#b5bec2', blue='#b9cede';
const both=[-1,1], pi=Math.PI;
const point2=([x,y])=>new T.Vector2(x,y);

// Frontage indices are tied to the ordered outlines in world/campus.json.
// The profile sketches below use the corresponding site/photos/way_* street
// views for reference only. No street imagery is loaded or applied as a map.
export const historic={
  way_154926910:{name:'Stewart',front:6,faces:[4,6,7,14],pitch:1.92},
  way_154926877:{name:'Purinton',front:1,faces:[1],pitch:1.94},
  way_154524274:{name:'Colson',front:1,faces:[1],pitch:1.56},
  way_154926931:{name:'Moore',front:7,faces:[7],pitch:.21},
};

export function clockHands(hour){
  const minute=Math.floor(hour*60+.00001)%720;
  return [minute*pi/360,(minute%60)*pi/30];
}

function clockArt(c,w,h,hour=9.75) {
  c.save();
  c.translate(w/2,h/2);
  const disk=(r,color)=>{
    c.fillStyle=color; c.beginPath(); c.arc(0,0,r,0,2*pi); c.fill();
  };
  disk(251,'#444f5a'); disk(247,'#d4c8a9'); disk(236,'#1c2938');
  disk(229,'#fffbed'); disk(138,'#27323d'); disk(134,'#f4eacf');
  c.fillStyle='#152434';
  c.font='bold 45px Georgia,serif';
  c.textAlign='center'; c.textBaseline='middle';
  for(const numeral of ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']){
    c.fillText(numeral,0,-174);
    c.fillRect(-3,-228,6,16);
    for(let i=0;i<5;i++){ c.rotate(pi/30); c.fillRect(-1.6,-228,3.2,9); }
  }
  const [short,long]=clockHands(hour);
  for(const [angle,length] of [[short,130],[long,199]]) {
    c.save(); c.rotate(angle);
    c.beginPath(); c.moveTo(-6,32); c.lineTo(-9,-length*.63);
    c.lineTo(-16,-length*.74); c.lineTo(0,-length); c.lineTo(16,-length*.74);
    c.lineTo(9,-length*.63); c.lineTo(6,32); c.fill(); c.restore();
  }
  disk(16,'#1d2834'); disk(7,'#d5b067');
  c.restore();
}

export function buildCircle(buildings,world,kit,paint,scene) {
  if(!buildings.length)return;
  const {tri,quad,edge,roof,windowUV,layer}=kit;
  const dial=paint(512,512,clockArt);
  // The restored winter display follows the arches, cornices and roof.
  // Sample the existing 3D profiles so the bulbs stay on the trim.
  const bulbs=[];
  let decorating=false;
  function strand(f,path,d,closed=false){
    if(!decorating)return;
    for(let i=0;i<path.length-(closed?0:1);i++){
      const [x,y]=path[i],[u,v]=path[(i+1)%path.length];
      const n=Math.ceil(Math.hypot(u-x,v-y)/.14);
      for(let j=0;j<n;j++)bulbs.push(...f.point(x+(u-x)*j/n,y+(v-y)*j/n,d));
    }
  }
  layer('clock',{map:dial,emissiveMap:dial,emissive:0xffde9e,emissiveIntensity:0});
  const blocks=paint(384,384,(c,w,h)=>{
    c.fillStyle='#806e55'; c.fillRect(0,0,w,h);
    for(let j=0;j<6;j++)for(let i=-1;i<3;i++){
      const x=i*128+j%2*64, y=64*j;
      c.fillStyle='#ffebcd'; c.fillRect(x,y,126,62);
      c.fillStyle=['#dac4a5','#d7c6a5','#dbc9af','#d9c7ae'][(i+1+3*j)%4];
      c.fillRect(x+2,y+2,124,60);
    }
  });
  blocks.wrapS=blocks.wrapT=T.RepeatWrapping;
  layer('ashlar',{map:blocks});
  // Diamond grey slate on the long mansard. The clock roof has smaller,
  // scalloped shingles and raised ribs instead.
  const facets=paint(512,512,c=>{
    c.fillStyle='#39414e';c.fillRect(0,0,512,512);
    for(let row=0;row<24;row++)for(let i=-1;i<12;i++){
      const x=(i+(row%2)*.5)*512/12,y=row*512/24;
      const d=Math.abs(x/512+.04167-.5)*2+Math.abs((row+.5)/24-.5)*2;
      const mid=99+((i*13+row*17+200)%11)+(Math.abs(d-.64)<.14||d<.16?32:0);
      c.fillStyle='rgb('+mid+','+(mid+9)+','+(mid+24)+')';c.fillRect(x,y,41.7,20.1);
    }
  });
  facets.wrapS=facets.wrapT=T.RepeatWrapping;
  layer('diamond',{map:facets});

  // Rounded and segmental windows are cut out of each street wall. Recesses
  // have a lining, a glass plane at the back, and projecting masonry at the lip.
  function arch(x,y,w,h,rise,n=10) {
    const r=w/2, path=[[x-r,y],[x+r,y]];
    if(!rise)return path.concat([[x+r,y+h],[x-r,y+h]]);
    for(let i=0;i<=n;i++) {
      const angle=i*pi/n;
      path.push([x+r*Math.cos(angle),y+h-rise+rise*Math.sin(angle)]);
    }
    return path;
  }
  function face(f,path,depth,color) {
    const p=path.map(([x,y])=>f.point(x,y,depth));
    for(let i=1;i<p.length-1;i++)tri('plain',p[0],p[i],p[i+1],color);
  }
  function ring(f,inner,outer,front,color,back=front) {
    const p=(loop,i,d)=>f.point(...loop[i],d);
    for(let i=0;i<inner.length;i++) {
      const j=(i+1)%inner.length;
      if(inner!==outer)quad('plain',p(inner,i,front),p(inner,j,front),p(outer,j,front),p(outer,i,front),color);
      if(back!==front)quad('plain',p(outer,i,front),p(outer,j,front),p(outer,j,back),p(outer,i,back),color);
    }
  }
  function bead(f,x,y,w,h,r,margin,depth,color,back=0) {
    ring(f,arch(x,y,w,h,r),arch(x,y-margin,w+margin*2,h+margin*2,r?r+margin:0),depth,color,back);
  }
  function pane(f,x,y,w,h,rise,depth,style) {
    const path=arch(x,y,w,h,rise), uv=windowUV(style);
    const p=path.map(([a,b])=>f.point(a,b,depth));
    const coords=path.map(([a,b])=>uv((a-x)/w+.5,(b-y)/h));
    for(let i=1;i<path.length-1;i++) {
      tri('pane',p[0],p[i],p[i+1],'#fff',coords[0],coords[i],coords[i+1]);
    }
  }
  function wall(f,width,base,top,tint,masonry='brick') {
    const holes=[];
    function cut(x,y,w,h,r,depth,front=.035) {
      const path=arch(x,y,w,h,r);
      holes.push(path.map(point2));
      ring(f,path,path,front,shade,depth);
    }
    function window(x,y,w,h,r,style=0) {
      const k=r ? .135 : .107;
      if(decorating)strand(f,arch(x,y,w+.14,h+.08,r),.183,true);
      cut(x,y,w,h,r,-.21);
      pane(f,x,y,w,h,r,-.209,style);
      bead(f,x,y,w,h,r,.059,.043,cream);
      f.box(x,y-.11,.085,w+.38,.146,.32,stone);
      if(r) {
        // The segmented brick hood and keystone are set proud of the jambs.
        const archTrim=arch(x,y,w+.14,h+.072,r+.072);
        const outer=arch(x,y,w+.14+2*k,h+.072+k,r+.072+k);
        for(let i=2;i<archTrim.length-1;i++){
          quad('plain',f.point(...archTrim[i],.084),f.point(...archTrim[i+1],.084),
            f.point(...outer[i+1],.084),f.point(...outer[i],.084),
            masonry==='brick'?(i%2?terra:red):(i%2?stone:buff));
        }
        f.box(x,y+h+.096,.09,.206,.256,.158,stone);
      } else f.box(x,y+h+.067,.061,w+.206,.107,.185,stone);
    }
    function finish() {
      const a=width/2;
      const outline=[[-a,base],[a,base],[a,top],[-a,top]].map(point2);
      const tris=T.ShapeUtils.triangulateShape(outline,holes);
      const points=outline.concat(...holes);
      const pos=i=>f.point(points[i].x,points[i].y);
      const size=masonry==='brick'?1.33:2.35;
      const uv=i=>[points[i].x/size,points[i].y/size];
      for(const [i,j,k] of tris)tri(masonry,pos(i),pos(j),pos(k),tint,uv(i),uv(j),uv(k));
    }
    return {cut,window,finish};
  }

  function cornice(f,width,y,dark=false) {
    const light=dark?shade:cream, edge=dark?'#604838':buff;
    for(const [level,h,over,tint] of [
      [-.42,.085,.15,edge],[-.265,.23,.18,light],[-.113,.096,.285,edge],
      [.012,.135,.464,light],[.129,.104,.529,light],[.218,.085,.537,iron],
    ]) f.box(0,y+level,0,width+.19,h,over*2,tint);
    const n=Math.round(width/.9);
    for(let j=0;j<n;j++){
      const x=width*((j+.5)/n-.5);
      f.box(x,y-.216,.232,.139,.313,.324,light);
      f.box(x,y-.132,.352,.181,.136,.194,edge);
    }
  }
  function quoin(f,x,low,high,brick=false) {
    const n=Math.round((high-low)/.39);
    for(let i=0;i<n;i++)f.box(x,low+(i+.5)*(high-low)/n,.05,
      i%2?.41:.64,(high-low)/n-.02,.16,brick?terra:stone);
  }
  function pyramid(f,x,z,y,w,d,h,topW,topD,tint=blue,key='slate',cover=true) {
    const loop=(a,b,level)=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([i,j])=>f.point(x+i*a/2,level,z+j*b/2));
    const low=loop(w,d,y), high=loop(topW,topD,y+h);
    for(let i=0;i<4;i++) {
      const j=(i+1)%4;
      const span=i%2?d:w;
      quad(key,low[i],low[j],high[j],high[i],tint,key==='diamond'?Math.max(1,Math.round(span/3.66)):span/2.08,key==='diamond'?1:h/2);
      if(decorating&&key==='diamond')for(const [a,b] of [[low[i],high[i]],[high[i],high[j]]]){
        const n=Math.ceil(Math.hypot(...a.map((v,k)=>v-b[k]))/.14);
        for(let k=0;k<n;k++)bulbs.push(...a.map((v,r)=>v+(b[r]-v)*k/n+(r===1?.065:0)));
      }
    }
    if(cover)quad('slate',...high,tint,topW/2,topD/2);
  }
  function round(f,x,y,d,r,color,kind='plain') {
    const p=a=>f.point(x+r*Math.cos(a),y+r*Math.sin(a),d);
    const uv=a=>[.5-.5*Math.cos(a),.5+.5*Math.sin(a)];
    for(let j=0;j<40;j++){
      const a=j*pi/20,b=a+pi/20;
      tri(kind,f.point(x,y,d),p(a),p(b),color,[.5,.5],uv(a),uv(b));
    }
  }
  function dormer(f,x,y,width,h,pair=true,arched=false) {
    const cap=arched?width*.48:0, half=width/2;
    const start=y+.38;
    const path=arch(x,start,width,h,cap);
    if(decorating)strand(f,path,.312,true);
    face(f,path,.105,cream);
    ring(f,path,path,.1,stone,-1.8);
    if(arched) {
      bead(f,x,start,width,h,cap,.089,.19,buff,-1.84);
      bead(f,x,start,width+.16,h+.08,cap+.08,.08,.205,cream,-1.86);
    } else {
      f.box(x,start+h+.04,-.78,width+.39,.117,2.145,cream);
      const top=start+h+.095;
      const ridge=[[x-half-.17,top],[x+half+.17,top],[x,top+.404]];
      strand(f,[ridge[0],ridge[2],ridge[1]],.354);
      face(f,ridge,.267,stone);
      ring(f,ridge,ridge,.287,cream,-1.86);
      face(f,[[x-half+.1,top+.04],[x+half-.1,top+.04],[x,top+.298]],.301,shade);
    }
    for(const s of [-1,1]) {
      f.box(x+s*(half-.08),start+(h-cap)/2,.142,.166,h-cap,.238,cream);
      f.box(x+s*(half-.08),start+.21,.268,.218,.089,.106,buff);
    }
    const count=pair?2:1;
    for(let i=0;i<count;i++) {
      const w=(width-.48)/count-.06, u=x+(i-(count-1)/2)*(w+.155);
      if(decorating)strand(f,arch(u,start+.12,w,h-.34,arched?w/2:.139),.204,true);
      pane(f,u,start+.12,w,h-.34,arched?w/2:.139,.122,0);
      bead(f,u,start+.12,w,h-.34,arched?w/2:.139,.047,.172,shade,.119);
    }
    f.box(x,start-.046,.03,width+.32,.14,.55,cream);
  }
  function entrance(f,a,y,w,h,r,deep,kind) {
    if(kind==='wood'){
      strand(f,arch(0,y,w+.49,h+.265,r+.26),.381,true);
      strand(f,[[-1.66,y+h+.26],[0,y+h+1.32],[1.66,y+h+.26]],.436);
    }
    a.cut(0,y,w,h,r,-deep,.32);
    bead(f,0,y,w,h,r,.275,.23,stone,0);
    bead(f,0,y,w+.55,h+.27,r+.27,.093,.31,cream,0);
    if(kind==='martin') {
      for(let j=0;j<13;j++) {
        const arc=(i,rad)=>f.point(Math.cos(i)*rad,y+h-r+Math.sin(i)*rad,.33);
        const ang=j*pi/13, end=ang+pi/13-.012;
        const outer=r+(j%2?.428:.57);
        quad('plain',arc(ang,r),arc(end,r),arc(end,outer),arc(ang,outer),cream);
      }
      for(const s of both) quoin(f,s*(w/2+.218),y,y+h-r);
    }
    f.box(0,y+h+.28,.218,.39,.55,.38,stone);
    const path=arch(0,y,w,h,r);
    face(f,path,-deep,'#484036');
    if(h>3.6) {
      const ph=h-3.226;
      pane(f,0,y+3.124,w*.817,ph,Math.min(r,ph-.062),-deep+.05,1);
      bead(f,0,y+3.124,w*.817,ph,Math.min(r,ph-.062),.046,-deep+.103,buff,-deep+.021);
    }
    for(const s of both) {
      const left=s*w*.208;
      f.box(left,y+1.522,-deep+.014,w*.402,3.044,.115,kind==='wood'? '#694432':buff);
      pane(f,left,y+1.28,w*.305,1.565,.0,-deep+.084,0);
      f.box(left,y+.658,-deep+.083,w*.298,.783,.044,shade);
      f.box(s*.096,y+1.22,-deep+.109,.043,.394,.159,'#cfa559');
      const u=s*(w/2+.747);
      f.box(u,y+2.299,.171,.129,.112,.473,iron);
      f.box(u,y+2.589,.384,.212,.472,.211,'#ffdda1');
      for(const d of [-.236,.236])f.box(u,y+2.589+d,.384,.313,.087,.316,iron);
    }
    f.box(0,y-.069,-deep/2,w,.146,deep,stone);
    const [x,,z]=f.point(0,0,1.27);
    const count=Math.max(2,Math.ceil((y-world.heightAt(x,z))/.18)+1);
    for(let i=0;i<count;i++) {
      const len=(i+1)*.265;
      f.box(0,y-.107-i*.17,len/2,w+.49,.198,len,stone);
    }
    for(const s of both) {
      const u=s*(w*.5+.092);
      const g=f.sub(u,0,-pi/2);
      const l=(count-1)*.265;
      for(const i of [0,count-1]) f.post(u,y+.396-i*.17,i*.265,.031,.857,iron);
      g.box(l/2,y+.793-(count-1)*.085,0,Math.hypot(l,(count-1)*.17)+.11,.059,.055,iron,-Math.atan2(.17,.265));
    }
  }

  function woodTower(root,level) {
    // Open three-arch belfry on a brick drum. Four clock faces stand forward
    // of a faceted, curved slate cap, with a small iron crown above it.
    const {clock}=wood;
    const center=root.sub(clock.u,-clock.depth);
    for(let i=0;i<4;i++) {
      const f=center.sub(0,0,i*pi/2).sub(0,clock.width/2);
      const drum=wall(f,clock.width,level-.29,level+5.25,'#f8e1d5');
      drum.window(0,level+.58,1.109,3.072,.546);
      drum.finish();
      const arches=wall(f,clock.width,level+5.25,level+10.67,'#fff0e5');
      for(const x of [-1.39,0,1.39]) {
        arches.cut(x,level+5.67,.892,3.779,.446,-.56,.071);
        strand(f,arch(x,level+5.67,.964,3.819,.482),.174,true);
        bead(f,x,level+5.67,.892,3.779,.446,.076,.081,buff);
        f.box(x,level+9.605,.072,.294,.456,.189,cream);
      }
      arches.finish();
      const under=f.sub(0,-.56);
      const inside=wall(under,4.41,level+5.25,level+10.67,'#442f2a');
      for(const x of [-1.39,0,1.39])inside.cut(x,level+5.67,.892,3.779,.446,-.005,0);
      inside.finish();
      for(const s of both) {
        f.box(s*2.452,level+5.117,.067,.495,10.129,.135,terra);
        f.box(s*2.453,level+8.619,.148,.476,.194,.222,stone);
        f.post(s*2.809,level+12.646,0,.066,3.441,pewter);
        f.post(s*2.809,level+14.446,0,.139,.21,cream);
        f.post(s*2.809,level+14.747,0,.042,.499,buff);
      }
      for(const dy of [5.179,5.437,10.085]) f.box(0,level+dy,.035,5.763,.161,.303,buff);
      cornice(f,5.655,level+10.61);
      for(let j=-4;j<=4;j++)f.box(j*.416,level+4.467,.092,.191,.224,.188,terra);
      const cy=clock.dialY;
      const surround=arch(0,level+11.081,2.91,3.552,1.458,22);
      ring(f,surround,surround,.206,stone,-1.739);
      face(f,surround,.221,cream);
      face(f,[[-1.12,cy+.957],[1.12,cy+.957],[0,cy+2.707]],.254,cream);
      f.post(0,cy+2.743,.16,.087,.542,cream);
      strand(f,[[-3.05,level+10.71],[3.05,level+10.71]],.588);
      strand(f,Array.from({length:48},(_,i)=>[1.36*Math.cos(i*pi/24),cy+1.36*Math.sin(i*pi/24)]),.349,true);
      for(const s of both){
        strand(f,[[s*2.79,level+10.93],[s*2.29,cy],[s*1.27,level+16.91]],.025);
        strand(f,[[-1.15,level+17.28+s*.35],[1.15,level+17.28+s*.35]],-1.524);
      }
      round(f,0,cy,.352,clock.radius+.15,buff);
      round(f,0,cy,.375,clock.radius+.07,cream);
      round(f,0,cy,.399,clock.radius+.031,iron);
      round(f,0,cy,.421,clock.radius,'#fff','clock');
      f.box(0,level+11.177,.212,3.279,.239,.412,cream);
      f.box(0,level+11.46,.24,2.93,.074,.219,buff);
    }
    for(const [height,w,h,tint] of [[5.316,5.6,.21,shade],[10.808,6.09,.18,cream],[16.982,2.35,.287,cream],[17.34,2.025,.47,buff],[17.632,2.33,.163,pewter]]) {
      center.box(0,level+height,0,w,h,w,tint);
    }
    center.post(0,level+8.097,0,.49,3.971,iron);
    // Cross sections at the measured eave and crown, with a progressively
    // larger chamfer. The seams meet at exactly the same profile vertices.
    const profile=(y,r,i)=>{
      const k=r*(.796-.37*(y-312.30)/5.98);
      return [[-k,r],[k,r],[r,k],[r,-k],[k,-r],[-k,-r],[-r,-k],[-r,k]]
        .map(([x,z])=>center.point(x,y,z))[i%8];
    };
    for(let k=1;k<wood.spire.length;k++){
      const [a,r]=wood.spire[k-1],[b,s]=wood.spire[k];
      for(let j=0;j<8;j++){
        const A=profile(a,r,j),B=profile(a,r,j+1),C=profile(b,s,j+1),D=profile(b,s,j);
        const width=Math.hypot(A[0]-B[0],A[2]-B[2]);
        quad('slate',A,B,C,D,'#65707c',width/1.79,(b-a)/1.72);
        const rib=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t+(i===1?.044:0));
        quad('plain',rib(A,B,-.035),rib(A,B,.035),rib(D,C,.035),rib(D,C,-.035),iron);
      }
    }
    for(let j=0;j<4;j++){
      const f=center.sub(0,0,j*pi/2);
      for(let i=-2;i<=2;i++){
        const height=i%2?.488:.736;
        f.post(i*.459,clock.crownY-.736+height/2,.939,.03,height,iron);
      }
      f.box(0,level+18.112,.94,1.936,.044,.041,iron);
    }
  }

  function cornerTower(f,x,z,cap,w) {
    const c=f.sub(x,z),base=cap-9.2;
    const foot=wood.eave-.05;
    c.box(0,(foot+base+3.39)/2,0,w,base+3.39-foot,w,red);
    c.box(0,base+3.565,0,w+.38,.275,w+.38,cream);
    pyramid(c,0,0,base+3.716,w+.322,w+.322,4.584,w*.429,w*.429);
    c.box(0,base+8.405,0,w*.47,.249,w*.47,buff);
    for(let j=0;j<4;j++){
      const g=c.sub(0,0,j*pi/2).sub(0,w/2);
      round(g,0,base+1.733,.024,.802,cream);
      round(g,0,base+1.733,.05,.547,ink);
      round(g,0,base+5.31,-.233,.773,cream);
      round(g,0,base+5.31,-.204,.512,ink);
      g.box(0,base+5.31,-.184,.084,1.074,.117,pewter);
      g.box(0,base+5.31,-.181,1.065,.084,.119,pewter);
      g.box(0,base+4.531,-.171,1.397,.14,.44,cream);
      g.post(-w*.228,base+8.831,-w*.272,.063,.74,iron);
    }
  }

  function woodburn(b,low) {
    decorating=true;
    const f=edge(b.ring,wood.edge);
    const {eave:e,sillBase:first,facade,portal}=wood;
    for(let i=0;i<b.ring.length;i++) {
      const g=edge(b.ring,i), w=g.width;
      const a=wall(g,w,low,e,'#fff6f1');
      const main=[5,9,27,31].includes(i), wing=[15,43,21,37].includes(i);
      const vest=[1,13,23,35].includes(i);
      strand(g,[[-w/2,e+.14],[w/2,e+.14]],.603);
      if(i===wood.edge) {
        const y=first-.84;
        entrance(g,a,y,portal.width,portal.height,portal.rise,portal.depth,'wood');
        const apex=y+portal.pediment, spring=y+portal.springY;
        face(g,[[-2.15,spring],[2.15,spring],[0,apex]],.375,terra);
        for(let j=-6;j<=6;j++){
          const top=apex-.143-Math.abs(j)*.166;
          if(top>spring)g.box(.264*j,(top+spring)/2,.415,.104,top-spring,.104,red);
        }
        for(const s of both){
          a.window(s*.624,first+5.684,.756,2.835,.372);
          g.box(s*1.08,(spring+apex)/2,.445,2.598,.137,.272,cream,-s*Math.atan2(apex-spring,2.16));
          g.box(s*2.04,y+2.48,.183,.414,4.96,.395,terra);
          g.box(s*2.04,spring+.283,.189,.576,.17,.536,buff);
          pyramid(g,s*2.04,.175,spring+.356,.53,.53,.886,.061,.061,stone);
        }
      } else if(w>2.45) {
        const n=Math.max(1,Math.round(w/2.94));
        const slots=main?facade.mainLights:wing?facade.wingLights:Array.from({length:n},(_,j)=>w*((j+.5)/n-.5));
        for(const u of slots){
          const win=Math.min(facade.windowWidth,w/n-.612);
          a.window(u,first+facade.tallSill,win,vest?2.556:facade.tallHeight,win/2);
          a.window(u,first+facade.upperSill,win,facade.upperHeight,.242);
          if(wing||main)for(const side of both)
            g.box(u+side*(win/2+.103),first+facade.upperSill+facade.upperHeight-.136,.13,.164,.284,.129,buff);
        }
      }
      a.finish();
      cornice(g,w,e);
      if(i!==wood.edge) {
        g.box(0,first-.21,.04,w+.05,.216,.25,stone);
        const p=g.point;
        quad('ashlar',p(-w/2,low,.07),p(w/2,low,.07),p(w/2,first-.229,.07),p(-w/2,first-.229,.07),
          '#fff',w/2.4,(first-.229-low)/2.4);
        if(w>4.9) {
          const n=Math.round(w/3.61);
          for(let j=0;j<n;j++) {
            const u=w*((j+.5)/n-.5);
            pane(g,u,first-1.728,1.024,.879,0,.099,2);
            bead(g,u,first-1.728,1.024,.879,0,.074,.145,shade,.07);
            g.box(u,first-.786,.129,1.339,.121,.20,stone);
          }
        }
      }
      if(w>3.8){
        const bays=Math.floor(w/.68);
        for(let j=0;j<bays;j++){
          g.box(w*((j+.5)/bays-.5),e-.785,.081,.298,.589,.162,terra);
        }
        g.box(0,e-.554,.08,w,.159,.196,red);
      }
      if(main||wing) {
        for(const x of main?[0]:facade.dormers)dormer(g,x,e,2.496,main?3.956:3.468);
      } else if(vest)dormer(g.sub(0,.248),0,e-.39,1.468,2.45,false,true);
      else if([16,20,38,42].includes(i)){
        const n=Math.round(w/5.82);
        for(let j=0;j<n;j++)dormer(g,((j+.5)/n-.5)*w,e,2.37,3.326);
      }
    }
    roof(b.ring,e+.012,iron);
    const [p,q]=wood.plan.slice(wood.edge,wood.edge+2);
    const originU=(p[0]+q[0])/2,originV=p[1];
    const {breakInset,linkInset,crestLength,overhang,lip}=wood.slopes;
    for(const blocks of [wood.roofBlocks,wood.links]){
      const link=blocks===wood.links;
      for(const [l,r,a,c,shoulder,top,narrow,cap] of blocks){
        const w=r-l,d=c-a,x=(l+r)/2-originU,z=originV-(a+c)/2;
        const span=w-narrow,run=d-2*(link?linkInset:breakInset);
        pyramid(f,x,z,e+lip,w+.33,d+2*overhang,shoulder-e-lip,span,run,'#5b6472','diamond',false);
        pyramid(f,x,z,shoulder,span,run,top-shoulder,cap,crestLength,'#5f6975');
        for(const sign of both){
          f.box(x,shoulder,z+sign*run/2,span+.12,.136,.235,iron);
          f.box(x,shoulder+.066,z+sign*run/2,span+.17,.055,.249,pewter);
        }
      }
    }
    for(const [x,v] of wood.sideTowers)cornerTower(f,x,-v,wood.sideCapY,wood.sideWidth);
    const {offsets,depths,top}=wood.stacks;
    for(const s of both)for(const x of offsets)for(const v of depths){
      f.box(s*x,top-1.32,-v,.794,2.62,1.013,terra);
      f.box(s*x,top-.076,-v,.957,.17,1.21,red);
      f.box(s*x,top+.02,-v,.692,.059,.863,iron);
    }
    cornerTower(f,wood.rear.u,-wood.rear.depth,wood.rear.capY,wood.rear.width);
    woodTower(f,e);
    decorating=false;
  }

  function cupola(f,y) {
    const cylinder=(r,h,offset,color)=>{
      for(let i=0;i<8;i++) {
        const g=f.sub(0,0,i*pi/4);
        g.box(0,y+offset,r*.91,r*.837,h,.176,color);
      }
    };
    f.box(0,y+.417,0,2.819,1.123,2.819,cream);
    f.box(0,y+.957,0,3.208,.155,3.208,shade);
    cylinder(1.428,.347,1.167,stone);
    cylinder(1.695,.216,4.321,buff);
    cylinder(1.755,.165,4.492,cream);
    for(let j=0;j<8;j++){
      const a=j*pi/4;
      const g=f.sub(0,0,a);
      g.post(-.523,y+2.644,1.267,.121,2.964,cream);
      g.post(-.523,y+3.829,1.267,.202,.253,stone);
      g.box(0,y+1.826,1.276,1.064,.064,.077,buff);
      for(const u of [-.3,-.15,0,.15,.3])g.post(u,y+1.565,1.287,.029,.475,cream);
      const arc1=arch(0,y+3.284,.789,.8,.396),arc2=arch(0,y+3.284,1.042,.934,.522);
      ring(g.sub(0,1.275),arc1,arc2,.082,cream,-.105);
    }
    const profile=[[4.539,.967],[4.904,1.19],[5.211,1.142],[5.775,.761],[6.126,.308],[6.376,.124]];
    for(let i=1;i<profile.length;i++) {
      const [u,r]=profile[i-1], [v,t]=profile[i];
      const pt=(j,h,d)=>f.point(Math.cos(j*pi/12)*d,y+h,Math.sin(j*pi/12)*d);
      for(let j=0;j<24;j++)quad('plain',pt(j,u,r),pt(j+1,u,r),pt(j+1,v,t),pt(j,v,t),j%3? '#566271':iron);
    }
    f.post(0,y+7.037,0,.065,1.634,iron);
  }

  function martin(b,low) {
    const f=edge(b.ring,martinPlan.edge), {eave:e,first}=martinPlan;
    for(let i=0;i<b.ring.length;i++) {
      const g=edge(b.ring,i),w=g.width;
      const a=wall(g,w,low,e,'#ffede4');
      if(i===0) {
        entrance(g,a,first-.47,2.845,3.952,1.416,1.473,'martin');
        a.window(0,first+4.923,1.113,3.641,.555);
        for(const s of both) {
          a.window(s*1.151,first+5.451,.654,2.747,0);
          quoin(g,s*2.562,first-.655,e-.417);
          for(const centre of martinPlan.bays) {
            const x=s*centre;
            a.window(x,first+.29,1.04,2.929,.183);
            a.window(x,first+5.161,1.043,3.177,.519);
          }
          for(const x of [5.426,10.432])dormer(g,s*x,e,1.79,2.429,false,true);
        }
        dormer(g,0,e,2.76,2.908,true,true);
      } else if(w>2.3){
        const n=Math.max(1,Math.round(w/3.739));
        for(let j=0;j<n;j++) {
          const x=w*((j+.5)/n-.5);
          a.window(x,first+.29,1.026,2.872,.19);
          a.window(x,first+5.161,1.062,3.161,.53);
        }
        if(w>6.4&&[4,6,7,8].includes(i)){
          const count=Math.round(w/4.86);
          for(let j=0;j<count;j++)dormer(g,w*((j+.5)/count-.5),e,1.596,2.338,false,true);
        }
      }
      a.finish();
      cornice(g,w,e,true);
      if(w>2.6)for(const s of both)quoin(g,s*(w/2-.173),first-.71,e-.434);
      if(i!==0)g.box(0,first-.319,.072,w,.168,.225,stone);
      else for(const s of both)g.box(s*(w/4+.97),first-.319,.072,w/2-1.94,.168,.225,stone);
    }
    roof(b.ring,e,iron);
    const bands=[[.152,1.122,.525,'#65707c'],[1.122,1.537,.748,'#a5685a'],[1.537,2.598,1.251,'#65707c'],[2.598,2.895,1.403,'#a5685a'],[2.895,3.559,1.744,'#65707c']];
    for(const [x,z,w,d,top] of martinPlan.roofs) {
      let r=0;
      const scale=(top-e)/bands.at(-1)[1];
      for(const [a,h,k,tint] of bands){
        pyramid(f,x,z,e+a*scale,w-2*r,d-2*r,(h-a)*scale,w-2*k,d-2*k,tint);
        r=k;
      }
    }
    const p=martinPlan.cupola,c=f.sub(p.u,-p.depth);
    c.box(0,(p.podiumY+e)/2,0,4.6,p.podiumY-e,4.6,cream);
    c.box(0,p.podiumY+.71,0,3.716,1.43,3.716,stone);
    cupola(c,p.tipY-7.854);
  }

  function chitwood(b,low) {
    const f=edge(b.ring,chit.edge), e=chit.eave;
    for(let i=0;i<b.ring.length;i++) {
      const g=edge(b.ring,i), w=g.width;
      const a=wall(g,w,low,e,'#f4dfd5');
      const base=chit.first;
      const bottom=u=>a.window(u,base+.248,1.379,1.267,0,2);
      const lower=u=>a.window(u,base+3.895,1.416,2.641,0,1);
      const middle=u=>a.window(u,base+8.016,1.627,3.376,.814,1);
      const top=u=>a.window(u,base+12.102,1.071,1.934,0);
      if(i===0) {
        entrance(g,a,base+.633,chit.portal.width,chit.portal.height,chit.portal.width/2,chit.portal.depth,'chitwood');
        for(const s of both) {
          quoin(g,s*7.342,base-.167,e-1.018,true);
          for(const u of chit.bays) { bottom(u*s); lower(u*s); middle(u*s); }
          middle(s*1.991);
          for(const u of chit.upperBays) top(u*s);
        }
        top(0);
        for(const x of [-3.67,0,3.67]){
          round(g,x,base+11.111,.047,.398,terra);
          round(g,x,base+11.111,.062,.301,'#592622');
        }
        const balcony=base+7.557, rail='#ced5bc';
        g.box(0,balcony,.683,chit.balconyWidth,.196,1.526,stone);
        for(const y of [0,.493,1.095])g.box(0,balcony+y,1.433,chit.balconyWidth,.071,.088,rail);
        for(let j=-18;j<=18;j++){
          g.post(j*.202,balcony+.57,1.433,j%5?.019:.046,1.138,rail);
        }
        for(const s of both) {
          g.box(3.674*s,balcony+1.08,.747,.089,.104,1.468,rail);
          for(let j=0;j<8;j++)g.post(3.674*s,balcony+.57,j*.192,.024,1.08,rail);
          g.box(2.877*s,balcony-.302,.513,.147,.527,.942,shade);
        }
      } else if(w>2.99) {
        const n=Math.round(w/3.513);
        for(let j=0;j<n;j++) {
          const u=w*((j+.5)/n-.5);
          bottom(u); lower(u); middle(u); top(u);
        }
      }
      a.finish();
      for(const y of [3.516,7.691,11.892]){
        if(i!==0||y>7)g.box(0,base+y,.057,w+.086,.123,.244,stone);
        else for(const s of both)g.box(s*(w/4+1.31),base+y,.057,w/2-2.62,.123,.244,stone);
      }
      cornice(g,w,e+.176);
      if(w>3.9)for(const s of both)quoin(g,s*(w/2-.251),base-.857,e-.234,true);
    }
    roof(b.ring,e,iron);
    const r=chit.roof;
    pyramid(f,0,-r.frontDepth,e+.269,r.width,r.run,r.ridgeY-e-.269,r.ridgeWidth,.172,pewter);
    const rear=[3,4,5,6].map(i=>b.ring[i]);
    for(let j=0;j<rear.length;j++){
      const side=edge(rear,j);
      side.box(0,(r.rearY+e)/2,0,side.width+.06,r.rearY-e,.09,terra);
      side.box(0,r.rearY-.04,0,side.width+.09,.13,.18,pewter);
    }
    roof(rear,r.rearY,iron);
    for(const s of both){
      f.box(s*4.143,e+3.147,-3.887,.697,3.901,.796,terra);
      f.box(s*4.143,e+5.145,-3.887,.816,.139,.949,iron);
    }
    f.box(0,e+2.714,-3.877,4.332,1.258,2.016,buff);
    f.box(0,e+2.694,-2.795,3.986,.952,.11,iron);
    for(let j=0;j<6;j++)f.box(0,e+2.301+j*.147,-2.741,4.037,.046,.074,shade);
    pyramid(f,0,-3.845,e+3.297,4.947,2.812,.65,1.34,.15,pewter);
  }

  function porchColumn(f,x,y,d,h,r) {
    const [px,,pz]=f.point(x,y,d);
    const foot=world.heightAt(px,pz)-.38;
    if(y>foot)f.box(x,(foot+y)/2,d,r*3.26,y-foot+.08,r*3.26,buff);
    f.post(x,y+h/2,d,r,h,cream);
    for(const t of [.11,h-.11])f.box(x,y+t,d,r*2.9,.22,r*2.9,stone);
    for(const t of [.31,h-.31])f.post(x,y+t,d,r*1.23,.14,cream);
  }

  function pitchedFront(f,w,e,h,length,tint,ashlar=false,stoneKey='ashlar') {
    // Broad gables on the former library, short pediment over the Colson stairs.
    const p=f.point, faceColor=ashlar?'#e7c9a3':'#d8c8b3';
    tri(ashlar?stoneKey:'plain',p(-w/2,e,.128),p(w/2,e,.128),p(0,e+h,.128),faceColor,[0,0],[w/2,0],[w/4,h/2]);
    tri(ashlar?stoneKey:'plain',p(-w/2,e,-length),p(w/2,e,-length),p(0,e+h,-length),faceColor,[0,0],[w/2,0],[w/4,h/2]);
    for(const s of both) {
      quad('slate',p(w/2*s,e,.195),p(0,e+h,.195),p(0,e+h,-length),p(w/2*s,e,-length),tint,w/4,length/2);
      const tilt=-s*Math.atan2(2*h,w);
      f.box(s*w/4,e+h/2,.197,Math.hypot(w/2,h)+.28,.238,.368,ashlar?shade:cream,tilt);
    }
    f.box(0,e,.164,w+.53,.286,.505,stone);
  }

  function stewart(b,low,e,profile) {
    // Two intersecting ridges run the length of the T-shaped footprint.
    // Keep the cap below them to close off the irregular west bay.
    const main=edge(b.ring,profile.front);
    pyramid(main,-14.976,-6.875,e+.062,43.585,11.675,3.583,37.4,.179,'#b27266');
    pyramid(main,-14.011,-11.319,e+.064,13.998,37.598,3.698,.157,28.13,'#b27266');
    pyramid(main,-20.49,2.46,e+.113,7.365,10.09,2.872,.142,2.46,'#b27266');
    for(const i of profile.faces) {
      const f=edge(b.ring,i),w=f.width,front=i===profile.front;
      const a=wall(f,w,low,e,'#e3c598','ashlar');
      const y=e-10.264;
      if(front)entrance(f,a,y+.481,3.338,4.463,1.669,1.119,'stewart');
      for(const sign of [-1,0,1]) {
        const x=w*sign*.303;
        if(sign||!front) {
          a.window(x,y+.615,1.884,3.439,.875,4);
          bead(f,x,y+.524,2.019,3.655,1.011,.162,.187,buff,.048);
        }
        if(front) {
          for(const s of both)a.window(x+s*.672,y+6.181,.816,2.562,.408,4);
        } else {
          a.window(x,y+5.576,1.7,3.379,.849,4);
          bead(f,x,y+5.526,1.896,3.532,.916,.154,.172,stone,.048);
        }
      }
      a.finish();
      f.box(0,y+5.022,.115,w+.033,.17,.204,buff);
      f.box(0,e-.28,.081,w+.283,.231,.42,shade);
      pitchedFront(f,w,e,front?4.408:3.79,i===7?6.81:7.472,'#b27266',true);
      const n=front?3:1;
      for(let j=0;j<n;j++) {
        const x=(j-(n-1)/2)*1.363;
        pane(f,x,e+.59,1.058,1.441,.508,.16,4);
        bead(f,x,e+.59,1.058,1.441,.508,.148,.277,buff,.148);
      }
      f.box(0,e+.48,.156,front?4.655:1.919,.198,.55,stone);
    }
  }

  function purinton(f,w,low,e) {
    const a=wall(f,w,low,e,'#c2b9a9','ashlar');
    const y=e-7.125;
    entrance(f,a,y+.083,2.081,3.211,.655,.545,'purinton');
    a.window(0,y+4.201,2.193,2.078,.743,1);
    for(const s of both)for(const x of [5.945,9.499]) {
      a.window(s*x,y+.543,1.359,2.42,0,2);
      a.window(s*x,y+4.262,1.408,1.879,0,2);
    }
    a.finish();
    cornice(f,w,e);
    pyramid(f,0,-11.016,e+.189,w+.782,22.889,3.629,w-7.014,14.327,'#fa8664');
    for(const x of [-7.642,0,7.642])dormer(f.sub(0,-.189),x,e,1.797,1.706,false);
    f.box(0,y+3.706,.984,w-.726,.197,2.088,cream);
    f.box(0,y+3.819,.994,w-.698,.083,2.171,iron);
    for(const s of both) {
      for(const x of [4.868,8.171,11.133])porchColumn(f,s*x,y-.22,1.865,3.988,.11);
      porchColumn(f,s*2.275,y-.19,2.149,e-y+.338,.229);
      for(let i=0;i<=16;i++)f.post(s*(3.401+i*.47),y+4.213,1.841,.029,.773,cream);
      f.box(s*7.121,y+4.627,1.841,7.527,.095,.108,cream);
    }
    // Curved balcony over the entry, drawn as one continuous half-disc.
    for(let i=0;i<18;i++) {
      const p=(j,h)=>f.point(3.393*Math.cos(j*pi/18),e+h,3.393*Math.sin(j*pi/18));
      tri('plain',f.point(0,e+.421),p(i,.421),p(i+1,.421),'#868888');
      tri('plain',f.point(0,e-.212),p(i,-.212),p(i+1,-.212),cream);
      quad('plain',p(i,-.212),p(i,.421),p(i+1,.421),p(i+1,-.212),cream);
    }
  }

  function colson(f,w,low,e) {
    const a=wall(f,w,low,e,'#e2cec4'), y=e-11.51;
    entrance(f,a,y+.655,2.541,3.695,.317,1.249,'colson');
    a.window(0,y+5.409,2.501,3.35,1.236,1);
    for(const s of both) {
      for(const u of [6.829,12.666,18.37]){
        for(let i=-1;i<=1;i++) {
          const x=s*u+i*1.38;
          for(const offset of [1.132,5.341]){
            a.window(x,y+offset,1.043,2.853,0,1);
          }
        }
        f.box(s*u,y+1.018,.093,4.583,.184,.294,stone);
        f.box(s*u,y+8.383,.093,4.583,.183,.296,stone);
        dormer(f.sub(0,-.395),s*u,e,1.679,1.312,false);
      }
      f.box(2.947*s,y-.931,1.007,2.918,2.108,2.108,buff);
      for(const x of [2.404,3.57])porchColumn(f,s*x,y+.135,1.493,9.031,.329);
    }
    a.finish();
    for(const level of [y+.791,y+8.715,e-.232])f.box(0,level,0,w+.19,.185,.599,stone);
    for(let j=-12;j<=12;j++) {
      if(Math.abs(j)<3)continue;
      pane(f,j*1.633,y+9.344,1.183,1.68,0,.087,1);
      bead(f,j*1.633,y+9.344,1.183,1.68,0,.1,.157,stone,.024);
    }
    f.box(0,y+9.222,1.021,8.555,.521,2.169,stone);
    pitchedFront(f.sub(0,1.968),8.931,y+9.663,2.914,2.277,'#aea79e');
    round(f,0,y+10.913,2.126,.56,shade);
    round(f,0,y+10.913,2.153,.415,stone);
    pyramid(f,0,-9.019,e+.023,w+.309,18.211,2.434,w-6.220,11.899,pewter);
  }

  function moore(f,w,low,e) {
    const a=wall(f,w,low,e,'#e9d3c2'), y=e-9.229;
    entrance(f,a,y+.373,2.171,3.975,1.071,.758,'moore');
    for(let i=-2;i<=2;i++){
      if(i)a.window(i*3.209,y+.626,1.485,3.092,.711,1);
      a.window(i*3.209,y+5.129,1.503,2.935,.75,1);
      dormer(f.sub(0,-.261),i*3.639,e,1.629,1.952,false);
    }
    a.finish();
    for(let i=0;i<=5;i++)porchColumn(f,(i-2.5)*3.209,y-.093,1.044,8.75,.193);
    f.box(0,e-.519,.679,17.094,.378,1.589,stone);
    f.box(0,e-.164,.025,w+.602,.322,.8,stone);
    for(const s of both)f.box(8.363*s,e+3.42,-4.596,.836,4.845,.906,red);
    pyramid(f,0,-8.963,e+.02,w+.749,18.565,4.817,w-5.359,.293,'#d6d0bc');
  }

  const frontage={wall,quad,tri,edge,layer,paint,arch,ring,face,pyramid,pitchedFront,world};

  for(const source of buildings) {
    const b=source.sourceRing?source:registeredHall(source);
    const low=Math.min(b.base,...b.ring.map(([x,z])=>world.heightAt(x,z)))-2;
    if(b.id===wesley.id){church(b,low,frontage);continue;}
    if(b.id===corner.id){shopCorner(b,low,frontage);continue;}
    const profile=historic[b.id];
    if(profile) {
      const f=edge(b.ring,profile.front), e=b.base+b.height-profile.pitch;
      if(profile.name==='Stewart')stewart(b,low,e,profile);
      if(profile.name==='Purinton')purinton(f,f.width,low,e);
      if(profile.name==='Colson')colson(f,f.width,low,e);
      if(profile.name==='Moore')moore(f,f.width,low,e);
      continue;
    }
    if(b.id==='way_154524440')woodburn(b,low);
    if(b.id==='way_154524516')chitwood(b,low);
    if(b.id==='way_154927088')martin(b,low);
  }
  if(!bulbs.length)return;
  const glow=paint(64,64,c=>{
    const g=c.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,'#fffdea');g.addColorStop(.22,'#ffd768');
    g.addColorStop(.39,'#ffb72d9a');g.addColorStop(1,'#ff941000');
    c.fillStyle=g;c.fillRect(0,0,64,64);
  });
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(bulbs,3));
  const lights=new T.Points(geo,new T.PointsMaterial({
    map:glow,size:.58,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  }));
  lights.name='Woodburn Hall / holiday lights';
  lights.visible=false;scene.add(lights);
  let minute=585;
  return (night,hour,season)=>{
    const now=Math.floor(hour*60+.00001);
    if(minute!==now){
      clockArt(dial.image.getContext('2d'),512,512,hour);
      dial.needsUpdate=true;
      minute=now;
    }
    lights.visible=season===3&&night>.01;
    lights.material.opacity=night*.83;
  };
}
