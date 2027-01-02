// Milan Puskar Stadium. Plan, seat profile and roof levels are read from the 2018 USGS laser returns;
// the south facility outline and the roof tones follow the 2026 orthophoto, the walls follow street views.
// x runs across the field, z towards the south end, elevations are metres above sea level.
import * as T from './vendor/three.module.min.js';
import {flying} from './flying69.js';
export const FIELD=[-26.485,-1661.957], ANGLE=Math.atan2(53.953,99.179)+.0073;
const LEVEL=327.35, both=[-1,1], rad=Math.PI/180;
// Round columns of the south video board, from the laser survey.
export const BOARD={x:31.95,z:114.9};
const tan='#b9ab8f',pale='#cfc7b4',concrete='#b4b4ae',tread='#979ea2',riser='#7f868a',bench='#bfc8ce',
  navy='#0b2a4c',blue='#1d5b98',glass='#2f414e',metal='#7d8a96',dark='#575a5c',roof='#dfe3e5',brick='#cdb78f',panel='#a99a84',seam='#1f4a78',seamDark='#173759',slate='#40454b',gold='#f0b323';

// Height of the seating at distance r behind the front rail. One profile fits every section to 0.3 m.
export const lower=[[0,328.9],[3,329.8],[17,334.1],[25,336.8],[33,339.8],[41,343]], upper=[[34,345],[62,358.6]],
  northLow=[[0,328.2],[8,329.8]], northHigh=[[8,332],[17,334.9]];
export const seatHeight=(p,r)=>{
  let i=1;
  while(i<p.length-1&&r>p[i][0])i++;
  const [[a,u],[b,v]]=[p[i-1],p[i]];
  return u+(v-u)*(r-a)/(b-a);
};
// Aisles: a start point on the front rail and the direction in which the rows climb.
const ray=(x,z,a,side=1)=>({p:[x,z],d:[side*Math.cos(a),Math.sin(a)]});
const sideRays=side=>Array.from({length:15},(_,i)=>{
  const z=-62+9*i;
  return ray(side*(39.5-.0028*z*z),z,Math.atan(.0056*z),side);
});
const corner=side=>[28,36,44,52,60,70,80,90].map(q=>{
  const a=q*rad;
  return ray(side*(29.5-2*Math.cos(a)),66-2*Math.sin(a),a,side);
});
const west=sideRays(-1),east=sideRays(1);
const end=[...corner(-1),...[-24.5,-14.7,-4.9,4.9,14.7,24.5].map(x=>ray(x,64,Math.PI/2)),...corner(1).reverse()];
const at=(q,r)=>[q.p[0]+q.d[0]*r,q.p[1]+q.d[1]*r];
export const southLoop=[west.at(-1),...end,east.at(-1)], rowPoint=at;
// First row of each strip round the south end: the corners and the end zone are cut back to field level.
const starts=[2.3,2.3,2.3,2.3,2.3,11,11,11,23,23,23,23,23,11,11,11,2.3,2.3,2.3,2.3,2.3];
const suite=[[-48.5,-76],[-42,-82.8],[-34,-86],[-25,-87.5],[25,-87.5],[34,-86],[42,-82.8],[48.5,-76],[62.5,-84],[55,-91],[47,-97],[38,-102],[20,-104],[-20,-104],[-38,-102],[-47,-97],[-55,-91],[-62.5,-84]];
const service=[[99,28],[121,33],[121,83],[90,75]];
const services=both.flatMap(x=>both.map(z=>service.map(([a,b])=>[a*x,b*z])));
const facility=[[-27.5,114],[22.5,114],[28.5,122],[45,122.5],[45,137],[53.5,138],[59.5,157.5],[47.5,163],[-26.5,164],[-32.5,158.5],[-53.5,155],[-44.5,137.5],[-32.5,138],[-32.5,122],[-27.5,120]];
const pavilions=[[-111,-98,20,8],[111,-99,19,8],[-110.5,96.5,20,8],[100,94.5,20,7]];
// West Tower, after the design rendering published by WVU Athletics: work began in November 2026 and it is due to open
// for the 2028 season. Length and levels are read off the rendering against the surveyed stand, so they are estimates.
const tower=[[-103,-27],[-119,-27],[-122.5,-21],[-124.5,-11],[-125,0],[-124.4,10],[-122.6,20],[-120,27.4],[-103,27.4]];
const pier=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]];
const north=[[-24.5,-69.5],[24.5,-69.5],[33,-70.5],[39.5,-78],[38,-85],[25,-88],[-25,-88],[-38,-85],[-39.5,-78],[-33,-70.5]];

// Places on the benches: field x, tread elevation, field z, and the way the sitter looks.
export function seats59(pitch=.62) {
  const out=[],rows=(a,b,from,to,profile,portal)=>{
    const n=Math.max(1,Math.round((to-from)/.82)),run=(to-from)/n,top=[at(a,to),at(b,to)],span=Math.hypot(top[0][0]-top[1][0],top[0][1]-top[1][1]);
    for(let i=0;i<n;i++) {
      const r=from+i*run,e=seatHeight(profile,r+run/2)-.35,p=at(a,r+.45),q=at(b,r+.45),width=Math.hypot(p[0]-q[0],p[1]-q[1]);
      // Aisle steps and portals stay free.
      const gap=Math.max(.95,.95*width/span),seats=Math.floor((width-2*gap)/pitch),open=portal&&r>=portal[0]-.1&&r<portal[1];
      for(let k=0;k<seats;k++) {
        const t=(gap+(k+.5)*(width-2*gap)/seats)/width;
        if(open&&Math.abs(t-.5)*width<1.7)continue;
        out.push([p[0]+(q[0]-p[0])*t,e,p[1]+(q[1]-p[1])*t,-(a.d[0]+b.d[0])/2,-(a.d[1]+b.d[1])/2]);
      }
    }
  };
  for(const rays of [west,east])for(let i=1;i<rays.length;i++) {
    rows(rays[i-1],rays[i],.5,34,lower);rows(rays[i-1],rays[i],34.2,62,upper,(i-1)%2?[35.5,39.5]:null);
  }
  const loop=[west.at(-1),...end,east.at(-1)],first=[0,...starts,0];
  for(let i=1;i<loop.length;i++)rows(loop[i-1],loop[i],first[i-1]||.5,40.6,lower,[4,9,11,13,18].includes(i-1)?[25,31.6]:null);
  return out;
}

export function toWorld([x,z]) {
  const c=Math.cos(ANGLE),s=Math.sin(ANGLE);
  return [FIELD[0]+x*c+z*s,FIELD[1]-x*s+z*c];
}
export const toField=(x,z)=>{
  const c=Math.cos(ANGLE),s=Math.sin(ANGLE),u=x-FIELD[0],v=z-FIELD[1];
  return [u*c-v*s,u*s+v*c];
};
// Two flights lead from the concourse to the field between the north suites and either stand.
// Distances run along the end of the stand from the field; the bank there is too steep to walk.
const stair={from:{[-1]:11.5,1:15},to:32,half:3.15};
const stairPoint=(side,d,o)=>[side*(27.6+.945*d-.33*o),-65.1-.33*d-.945*o];
export const stadiumSteps=ground=>(x,z,y)=>{
  if(Math.abs(x-FIELD[0])>90||Math.abs(z-FIELD[1])>100)return ground(x,z,y);
  const [u,v]=toField(x,z),side=u<0?-1:1,a=side*u-27.6,b=v+65.1;
  const d=.945*a-.33*b,o=-.33*a-.945*b,from=stair.from[side];
  if(d<=from||d>=stair.to||Math.abs(o)>stair.half)return ground(x,z,y);
  const [low,high]=[from,stair.to].map(t=>ground(...toWorld(stairPoint(side,t,o)),y));
  return low+(high-low)*(d-from)/(stair.to-from);
};
export function stadiumBlocks() {
  const stand=rays=>[...rays.map(q=>at(q,0)),...rays.toReversed().map(q=>at(q,50))];
  const bowl=[];
  for(let i=0;i<end.length-1;i++) {
    const [a,b]=[end[i],end[i+1]];
    bowl.push([at(a,starts[i]),at(b,starts[i]),at(b,41),at(a,41)]);
  }
  const joints=[[west.at(-1),end[0]],[end.at(-1),east.at(-1)]].map(([a,b])=>[at(a,0),at(b,0),at(b,41),at(a,41)]);
  return [stand(west),stand(east),...joints,...bowl,north,suite,pier(0,-104.5,39.6,13.4),...services,
    ...pavilions.map(([x,z,w,d])=>pier(x,z,w,d)),pier(-108.7,0,11.6,54),...[-24,.5,25].map(z=>pier(-119.6,z,1.2,1.2)),facility,...both.map(x=>pier(x*BOARD.x,BOARD.z,2.5,2.5)),
    ...both.flatMap(side=>both.map(o=>[[stair.from[side],0],[stair.to,0],[stair.to,.3],[stair.from[side],.3]].map(([d,w])=>stairPoint(side,d,o*(stair.half+w)))))]
    .map((ring,i)=>({id:'stand-'+i,ring:ring.map(toWorld)}));
}

// The 4 m survey terrain runs through the lower rows, so it is cut away beneath them.
export function stadiumHoles() {
  const strips=[];
  for(const rays of [west,east,[west.at(-1),...end,east.at(-1)]])for(let i=1;i<rays.length;i++) {
    const [a,b]=[rays[i-1],rays[i]],side=rays===west||rays===east,to=side?33.8:40.4,
      from=side?.6:([0,...starts,0][i-1]||.5)+.1;
    strips.push([at(a,from),at(b,from),at(b,to),at(a,to)]);
  }
  // Under the turf as well: the survey rises towards the walls.
  for(let i=1;i<west.length;i++)strips.push([at(west[i-1],.7),at(west[i],.7),at(east[i],.7),at(east[i-1],.7)]);
  for(const side of both)strips.push([[-1,-1],[1,-1],[1,1],[-1,1]].map(([d,o])=>stairPoint(side,d<0?stair.from[side]:stair.to,o*stair.half)));
  return strips.concat([pier(0,-77.5,48.8,15),pier(0,70,63,11),pier(0,80,49,14),...both.map(x=>pier(x*29.3,-76.5,9.7,11))]).map(strip=>{
    let ring=strip.map(toWorld);
    const area=ring.reduce((sum,[x,z],i)=>{const [u,v]=ring[(i+1)%4];return sum+x*v-u*z;},0);
    if(area<0)ring=ring.toReversed();
    const x=ring.map(p=>p[0]),z=ring.map(p=>p[1]);
    return {ring,x0:Math.min(...x),x1:Math.max(...x),z0:Math.min(...z),z1:Math.max(...z)};
  });
}
// Concrete round the stands, as in the orthophoto. It also keeps grass blades off the turf.
const paving=[[-120.6,-129],[-101,-129],[-101,-114],[-70,-107],[-62,-90],[-62,-84],[-25,-88],[25,-88],[62,-84],[62,-90],[70,-107],[101,-114],[101,-129],[120.6,-129],[120.6,-31],[122,-29],[122,29],[120.6,31],[120.6,83],[113,92],[116,112],[-118,112],[-118,99],[-121,99],[-121,31],[-122,29],[-122,-29],[-121,-31]].map(toWorld);
const northPlaza=[[-20,-157],[20,-157],[20,-149],[15,-138],[12,-131],[-12,-131],[-17,-137],[-24,-138],[-24,-143],[-20,-146]].map(toWorld);
// Service drives from the yards at the tunnel mouths to the street.
const drives=[[[-57.3,112.4],[-28,112.4],[-28,122],[-45,122],[-45,137],[-53.5,155.5],[-52,166],[-64,166],[-62,150],[-58,135]],
  [[23,112.4],[57.3,112.4],[57.5,121],[59,131],[65,147],[71,148],[62,161],[59.5,158],[53.5,138],[45.2,137],[45.2,122],[29,122]]].map(r=>r.map(toWorld));
const span=(f,k)=>f(...[...paving,...northPlaza,...drives.flat()].map(p=>p[k]));
export const plaza59={bounds:[span(Math.min,0),span(Math.min,1),span(Math.max,0),span(Math.max,1)],lines:[['stadium','pave',paving],['stadium-north','pave',northPlaza],...drives.map(r=>['stadium-drive','road',r])]};

export function stadium(root,{batch,paint},ground) {
  const {quad,box,finish}=batch(root,'Milan Puskar Stadium'),light=batch(root,'Field lights',true);
  const Y=e=>e-LEVEL, pt=(q,r,e)=>{const [x,z]=at(q,r);return [x,Y(e),z];};
  const mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t);
  const slab=(x,z,lo,hi,w,d,color)=>box(x,Y((lo+hi)/2),z,w,hi-lo,d,color);
  // Walls in level bands round an outline, and a flat roof with a kerb.
  function block(ring,bands,cover) {
    const area=ring.reduce((sum,[x,z],i)=>{const [u,v]=ring[(i+1)%ring.length];return sum+x*v-u*z;},0);
    if(area<0)ring=ring.toReversed();
    const top=Y(bands.at(-1)[1]);
    ring.forEach(([x,z],i)=>{
      const [u,v]=ring[(i+1)%ring.length],l=Math.hypot(u-x,v-z);
      for(const [lo,hi,color] of bands)quad([u,Y(lo),v],[x,Y(lo),z],[x,Y(hi),z],[u,Y(hi),v],color);
      for(const [lo,hi,color] of bands)if(color===glass)for(let s=2;s<l;s+=4)
        box(x+(u-x)*s/l,Y((lo+hi)/2),z+(v-z)*s/l,.16,hi-lo,.3,pale,-Math.atan2(v-z,u-x));
      box((x+u)/2,top+.12,(z+v)/2,l+.3,.4,.4,bands.at(-1)[2],-Math.atan2(v-z,u-x));
    });
    for(const f of T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[])) {
      const [a,b,c]=f.map(i=>[ring[i][0],top,ring[i][1]]);
      quad(c,b,a,a,cover);
    }
  }
  // Rows of concrete treads with aluminium benches; the gaps between benches are the aisles.
  function seats(a,b,from,to,profile,portal,color=bench) {
    const n=Math.max(1,Math.round((to-from)/.82)),run=(to-from)/n;
    const width=Math.hypot(...[0,1].map(i=>at(a,to)[i]-at(b,to)[i])),gap=.65/width,half=1.15/width;
    const line=(r,e,t)=>mix(pt(a,r,e),pt(b,r,e),t);
    let old=seatHeight(profile,from)-.8;
    for(let i=0;i<n;i++) {
      const r=from+i*run,e=seatHeight(profile,r+run/2)-.35;
      const open=portal&&r>=portal[0]&&r<portal[1];
      for(const [u,v] of open?[[0,.5-half],[.5+half,1]]:[[0,1]]) {
        quad(line(r,old,u),line(r,old,v),line(r,e,v),line(r,e,u),riser);
        quad(line(r,e,u),line(r,e,v),line(r+run,e,v),line(r+run,e,u),tread);
        const s=u+gap,t=v-gap;
        if(t>s) {
          quad(line(r+.3,e+.42,s),line(r+.3,e+.42,t),line(r+.62,e+.42,t),line(r+.62,e+.42,s),color);
          quad(line(r+.3,e+.3,s),line(r+.3,e+.3,t),line(r+.3,e+.42,t),line(r+.3,e+.42,s),color);
        }
      }
      if(open) {
        const f=portal[2];
        quad(line(r,f,.5-half),line(r,f,.5+half),line(r+run,f,.5+half),line(r+run,f,.5-half),dark);
        for(const t of [.5-half,.5+half])quad(line(r,f,t),line(r+run,f,t),line(r+run,e+.9,t),line(r,e+.9,t),concrete);
        if(r+run>=portal[1])quad(line(r+run,f,.5-half),line(r+run,f,.5+half),line(r+run,e+1.1,.5+half),line(r+run,e+1.1,.5-half),'#2b2d2f');
      }
      old=e;
    }
  }
  const strip=(a,b,r,lo,hi,color)=>quad(pt(a,r,lo),pt(b,r,lo),pt(b,r,hi),pt(a,r,hi),color);
  const rail=(a,b,r,e)=>{for(const h of [.55,1.05])strip(a,b,r,e+h,e+h+.05,'#8b9296');};
  const pairs=rays=>rays.slice(1).map((q,i)=>[rays[i],q]);

  // Field-level turf out to the front walls, then the markings.
  const rim=[...west.map(q=>at(q,.4)),[-30,66],[-32.6,73.6],[-31,75.6],[-25.6,75.6],[-25.6,87.2],[25.6,87.2],[25.6,75.6],[31,75.6],[32.6,73.6],[30,66],...east.toReversed().map(q=>at(q,.4)),[31,-69.6],[-31,-69.6]];
  for(const f of T.ShapeUtils.triangulateShape(rim.map(p=>new T.Vector2(...p)),[])) {
    const [a,b,c]=f.map(i=>[rim[i][0],.07,rim[i][1]]);
    quad(c,b,a,a,'#3a6740');
  }
  paint(root,null,60,119,0,.11,0,0,'#3a6740');

  // Goalposts on the end lines, 18 ft 6 in between uprights; their tops match the laser returns.
  for(const side of both) {
    const z=side*54.864;
    box(0,1.47,z+side*1.3,.23,3,.23,gold);box(0,.94,z+side*1.3,.47,1.87,.47,navy);
    box(0,3.08,z+side*.65,.19,.19,1.54,gold);box(0,3.08,z,5.82,.17,.17,gold);
    for(const d of both)box(d*2.82,7.9,z,.14,9.8,.14,gold);
  }
  for(const [rays,side] of [[west,-1],[east,1]]) {
    pairs(rays).forEach(([a,b],i)=>{
      strip(a,b,.4,325,329.3,navy);strip(a,b,.38,329.1,329.3,gold);rail(a,b,.5,329.1);
      seats(a,b,.5,34,lower);
      // Concourse: rail wall, concession block, then the upper deck above both.
      strip(a,b,34,338,341.5,concrete);rail(a,b,34.1,341.4);
      strip(a,b,49,338,347,dark);
      if(i%2)quad(mix(pt(a,48.9,342.9),pt(b,48.9,342.9),.2),mix(pt(a,48.9,342.9),pt(b,48.9,342.9),.8),
        mix(pt(a,48.9,344.8),pt(b,48.9,344.8),.8),mix(pt(a,48.9,344.8),pt(b,48.9,344.8),.2),'#dcdedd');
      strip(a,b,34,343.6,345.6,slate);rail(a,b,34.1,345.4);
      seats(a,b,34.2,62,upper,i%2?[35.5,39.5,344.9]:null);
      quad(pt(a,34,343.6),pt(b,34,343.6),pt(b,62,356.6),pt(a,62,356.6),pale);
      strip(a,b,62.2,356.4,359.2,tan);
      quad(pt(a,62.2,359.2),pt(b,62.2,359.2),pt(b,61.8,359.2),pt(a,61.8,359.2),tan);rail(a,b,62,359.1);
    });
    for(const q of rays) {
      // Raking bents and their two columns.
      const v=[-q.d[1]*.4,q.d[0]*.4],shift=([x,y,z],k)=>[x+v[0]*k,y,z+v[1]*k];
      const web=[pt(q,35,343.6),pt(q,61.6,356.4),pt(q,60.8,354.6),pt(q,37,342)];
      for(const k of both)quad(...web.map(p=>shift(p,k)),pale);
      quad(shift(web[3],-1),shift(web[3],1),shift(web[2],1),shift(web[2],-1),pale);
      for(const [r,h,w] of [[38,344.2,1],[52,351.2,1.7]]){const [x,z]=at(q,r);slab(x,z,336,h,w,1,tan);}
    }
    for(const q of [rays[0],rays.at(-1)]) {
      quad(pt(q,34,343.6),pt(q,62.2,356.4),pt(q,62.2,359.4),pt(q,34,345.8),tan);
      quad(pt(q,49,338),pt(q,62,338),pt(q,62,343),pt(q,49,343),dark);
    }
    quad(pt(rays[0],.4,325),pt(rays[0],34,325),pt(rays[0],34,341.5),pt(rays[0],.4,329.9),concrete);
    for(const [k,text] of [[4,side<0?'WEST VIRGINIA':'MOUNTAINEERS'],[9,side<0?'MOUNTAINEERS':'WEST VIRGINIA']]) {
      const q=rays[k],[x,z]=at(q,.2);
      paint(root,text,15,1.35,x,Y(328.3),z,Math.atan2(-q.d[0],-q.d[1]),blue);
    }
  }
  // South end: one tier wrapping round both corners, standing on a block-walled concourse.
  const loop=[west.at(-1),...end,east.at(-1)],first=[0,...starts,0];
  pairs(loop).forEach(([a,b],i)=>{
    const from=first[i]||.5,mid=(i===4||i===9||i===11||i===13||i===18);
    // The field tunnels (gates60.js) open below the rows that start 11 m back.
    strip(a,b,from-.1,from===11?331.2:325,seatHeight(lower,from)+.5,from>1?concrete:navy);rail(a,b,from,seatHeight(lower,from)+.2);
    seats(a,b,from,40.6,lower,mid?[25,31.6,337]:null);
    for(const [lo,hi,color] of [[333.25,337,tan],[341.5,343.9,pale]])strip(a,b,41,lo,hi,color);
    quad(pt(a,40.6,343.9),pt(b,40.6,343.9),pt(b,41,343.9),pt(a,41,343.9),pale);
    const next=first[i+1]||.5;
    if(i<loop.length-2&&Math.abs(next-from)>1) {
      const [r,s]=[Math.min(from,next),Math.max(from,next)];
      const sill=s>20?[331.2,333.2]:[325,325];
      quad(pt(b,r-.12,sill[0]),pt(b,s,sill[1]),pt(b,s,seatHeight(lower,s)+.4),pt(b,r-.12,seatHeight(lower,r)+.4),concrete);
    }
  });

  // North end: two short banks of seats, planted corners and the curved suite building.
  const back=[-24.5,-14.7,-4.9,4.9,14.7,24.5].map(x=>ray(x,-69,-Math.PI/2));
  pairs(back).forEach(([a,b])=>{
    strip(a,b,.9,325,329,navy);seats(a,b,1,8,northLow);
    strip(a,b,8,329,332.4,blue);seats(a,b,8.1,16.2,northHigh,null,'#5f93c4');
    quad(pt(a,16.2,334.7),pt(b,16.2,334.7),pt(b,18.6,334.7),pt(a,18.6,334.7),concrete);
  });
  paint(root,'THE PRIDE OF WEST VIRGINIA',48,2.2,0,Y(331),-76.93,0,blue,'#ffffff');
  for(const side of both) {
    const fan=[90,75,60,45,30].map(q=>ray(side*24.5,-69,-q*rad,side));
    pairs(fan).forEach(([a,b],i)=>{
      quad(pt(b,8,331.6),pt(a,8,331.6),pt(a,0,330),pt(b,0,330),'#66793a');
      strip(a,b,8,328,332.2,pale);seats(a,b,8.1,14.7,northHigh);
      strip(a,b,14.8,326,335.4,concrete);
      for(const r of [3,5.4]) {
        const [x,z]=at(a,r+i*.4);
        box(x,Y(331.2),z,1.9,1.3,1.7,r>4?'#a99a3c':'#7f8d3b',i+r);
      }
    });
    for(const [q,flip] of [[fan[0],1],[fan.at(-1),0]])if(!flip)
      quad(pt(q,0,325),pt(q,14.8,325),pt(q,14.8,335.4),pt(q,0,330),concrete);
    quad([side*24.5,Y(325),-69],[side*24.5+side*7,Y(325),-69],[side*24.5+side*7,Y(330.3),-69],[side*24.5,Y(330),-69],concrete);
    // The two flights: treads on the walking surface between low concrete walls.
    const n=Math.round((stair.to-stair.from[side])/.33);
    const tip=(i,o)=>{const p=stairPoint(side,stair.from[side]+(stair.to-stair.from[side])*i/n,o);return [p[0],ground(...p),p[1]];};
    for(let i=0;i<n;i++) {
      const [a,b]=[tip(i,-stair.half),tip(i,stair.half)],[c,d]=[tip(i+1,-stair.half),tip(i+1,stair.half)];
      const up=([x,y,z],h)=>[x,y+h,z];
      quad(up(a,-.1),up(b,-.1),[b[0],d[1]+.02,b[2]],[a[0],c[1]+.02,a[2]],'#8f928f');
      quad([a[0],c[1]+.02,a[2]],[b[0],d[1]+.02,b[2]],up(d,.02),up(c,.02),i%2?concrete:'#c2c2bb');
      for(const o of both) {
        const [u,v]=[i,i+1].map(k=>tip(k,o*(stair.half-.05))),[w,x]=[i,i+1].map(k=>tip(k,o*(stair.half+.3)));
        quad(up(u,0),up(v,0),up(v,1),up(u,1),pale);quad(up(w,-3.5),up(x,-3.5),[x[0],v[1]+1,x[2]],[w[0],u[1]+1,w[2]],pale);
        quad(up(u,1),up(v,1),[x[0],v[1]+1,x[2]],[w[0],u[1]+1,w[2]],concrete);
      }
    }
  }
  block(suite,[[325,338.9,brick],[338.9,339.9,panel],[339.9,342.3,glass],[342.3,345.5,panel]],slate);
  // Louvres in the panel band and mullions of the glazed band on the outer wall.
  pairs(suite.slice(8)).forEach(([p,q],i)=>{
    const l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=[(q[1]-p[1])/l*.06,-(q[0]-p[0])/l*.06],s=-Math.sign(n[1])*Math.sign(1),out=t=>{const m=mix(p,q,t);return [m[0]+n[0]*s,m[1]+n[1]*s];};
    const plate=(t,u,lo,hi,color)=>{const [a,b]=[out(t),out(u)];quad([a[0],Y(lo),a[1]],[b[0],Y(lo),b[1]],[b[0],Y(hi),b[1]],[a[0],Y(hi),a[1]],color);};
    if(l>30)return;
    if(i%2)plate(.2,.8,343.2,344.4,slate);
    for(let k=1;k<l/1.5;k++)plate(k*1.5/l,(k*1.5+.1)/l,339.9,342.3,slate);
  });
  // Entrance hall between two block towers with standing-seam roofs.
  slab(0,-104.4,326,343.1,21.4,8.8,glass);slab(0,-104.4,343.1,345.8,21.4,9.2,panel);
  paint(root,'MILAN PUSKAR STADIUM',18.6,1.5,0,Y(344.4),-109.03,Math.PI,panel,navy);
  for(let x=-9.6;x<=9.7;x+=1.6)slab(x,-108.85,326,343.1,.14,.2,slate);
  for(const e of [337.7,339.9,341.6])slab(0,-108.85,e,e+.12,21.4,.2,slate);
  for(const side of both) {
    const x=side*15.25,wide=9.1;
    slab(x,-105.5,326,347.6,wide,11.2,brick);slab(x,-105.5,337.5,338.3,wide+.08,11.28,'#a08567');slab(x,-105.5,335,336.4,wide+.08,11.28,'#a08567');
    // The roof falls 1 m towards the field; its fascia carries the same seams.
    const [l,r,f,b]=[x-wide/2-.25,x+wide/2+.25,-111.35,-99.65],top=z=>348.75-(z-f)/(b-f);
    quad([l,Y(top(f)),f],[l,Y(top(b)),b],[r,Y(top(b)),b],[r,Y(top(f)),f],seam);
    quad([l,Y(346.25),f],[l,Y(346.25),b],[r,Y(346.25),b],[r,Y(346.25),f],seamDark);
    for(const z of [f,b])quad([l,Y(346.25),z],[r,Y(346.25),z],[r,Y(top(z)),z],[l,Y(top(z)),z],seam);
    for(const e of [l,r])quad([e,Y(346.25),f],[e,Y(346.25),b],[e,Y(top(b)),b],[e,Y(top(f)),f],seam);
    for(let i=0;i<=20;i++) {
      const e=l+(r-l)*i/20,z=f+(b-f)*i/20;
      quad([e-.03,Y(top(f)+.05),f],[e-.03,Y(top(b)+.05),b],[e+.03,Y(top(b)+.05),b],[e+.03,Y(top(f)+.05),f],seamDark);
      for(const k of [f-.03,b+.03])quad([e-.04,Y(346.25),k],[e+.04,Y(346.25),k],[e+.04,Y(top(k)),k],[e-.04,Y(top(k)),k],seamDark);
      for(const k of [l-.03,r+.03])quad([k,Y(346.25),z-.04],[k,Y(346.25),z+.04],[k,Y(top(z)),z+.04],[k,Y(top(z)),z-.04],seamDark);
    }
    flying(quad,(u,v,d)=>[x-u,Y(343.3)+v,-111.1-d],2.9,.12,navy);
    slab(side*12.2,-104.2,347.5,350.6,.9,5,navy);
  }
  // Panelled back of the video board: gold WV between two navy fields with the partners' names as plain text.
  slab(0,-104.3,350.4,363,30.6,3.5,panel);slab(-.5,-103.4,363,363.9,11,1.6,navy);
  for(let i=1;i<9;i++)slab(0,-106.07,350.4+1.4*i,350.43+1.4*i,30.6,.03,'#857662');
  for(const x of [-10.2,-5.1,0,5.1,10.2])slab(x,-106.07,350.4,363,.03,.03,'#857662');
  flying(quad,(u,v,d)=>[-u-.1,Y(356.9)+v,-106.05-d],9.4,.45,'#ffcb3a','#b98a1d');
  for(const [x,w,lines] of [[10.3,8.8,[['Panhandle',5.9,1.3,359.6],['encova',5.6,1.5,354.7]]],[-10.1,9,[['HIGHMARK',6.2,1.3,359.5],['Farmer Cline',5.6,1.1,355.6],['& Campbell',5,1.1,354.2]]]]) {
    slab(x,-106.1,352,361.6,w,.12,navy);
    for(const [text,a,h,e] of lines)paint(root,text,a,h,x,Y(e),-106.2,Math.PI,navy,'#dfe5ea');
  }
  paint(root,'WEST VIRGINIA',29,12,0,Y(356.7),-102.5);

  // White-roofed concession blocks in the four corners, their pavilions and roof units.
  for(const ring of services) {
    block(ring,[[326,342.4,concrete],[342.4,346.2,metal]],roof);
    for(const [t,u] of [[.3,.3],[.35,.7],[.7,.45]]) {
      const [x,z]=mix(mix(ring[0],ring[1],t),mix(ring[3],ring[2],t),u);
      slab(x,z,346,347.1,1.6,2.2,'#aab0b4');
    }
  }
  for(const [x,z,w,d] of pavilions) {
    slab(x,z,328,342.3,w,d,concrete);slab(x,z,349.1,350.1,w,d,roof);
    const s=Math.sign(x);
    slab(x+s*w*.36,z,342.3,349.1,w*.26,d-.4,metal);slab(x+s*w*.36,z,344,347,w*.265,d-.3,glass);
    for(const u of both)slab(x-s*(w/2-.4),z+u*(d/2-.4),342.3,349.1,.5,.5,metal);
  }

  // West Tower over the west stand.
  {
    const bronze='#a08a6c',bronzeDark='#857257',frame='#1b2a44',warm='#c9b184',top=386.5,soffit=355.6;
    const ring=(list,lo,hi,color,cap)=>{list.forEach((p,i)=>{const q=list[(i+1)%list.length];quad([p[0],Y(lo),p[1]],[q[0],Y(lo),q[1]],[q[0],Y(hi),q[1]],[p[0],Y(hi),p[1]],color);});
      if(cap)for(const [u,v,w] of T.ShapeUtils.triangulateShape(list.map(p=>new T.Vector2(...p)),[]))for(const e of [lo,hi])quad(...[u,v,w,w].map(k=>[list[k][0],Y(e),list[k][1]]),e===hi?cap:slate);};
    const push=(list,d)=>list.map(([x,z])=>{const l=Math.hypot(x+108,z);return [x+(x+108)/l*d,z];});
    // Lobby core, open undercroft at the north end and the lifted body above the stand.
    // At street level it keeps to the old press box, so that both west gates stay open below the body.
    slab(-108.7,7,334,soffit,11.4,40,tan);
    for(const z of [-8,0,8,16,23])slab(-114.45,z,338,soffit-1.4,.3,4.4,glass);
    for(const z of [-24,.5,25])slab(-119.6,z,334,soffit,1.1,1.1,concrete);
    for(const x of [-104,-109,-114])for(const z of [-26,-18])slab(x,z,334,soffit,1.1,1.1,concrete);
    slab(-109,-22,344.4,344.9,11.5,9,concrete);slab(-109,-22,349.8,350.3,11.5,9,concrete);
    const body=tower.slice();
    ring(body,soffit,top-3,bronze,roof);
    // Upper storeys step back behind a sloping parapet.
    ring(push(body,-1.4).map(([x,z])=>[x,z*.94]),top-3,top,bronzeDark,roof);
    const face=body.slice(1,8);
    for(let e=soffit+1.25;e<top-3;e+=1.25)pairs(face).forEach(([p,q])=>quad([p[0]-.05,Y(e),p[1]],[q[0]-.05,Y(e),q[1]],[q[0]-.05,Y(e+.05),q[1]],[p[0]-.05,Y(e+.05),p[1]],bronzeDark));
    // Lower wrap with the WV, cut back on a slant towards the glazed middle.
    const along=(t,d)=>{const i=Math.min(5,Math.floor(t)),p=face[i],q=face[i+1],f=t-i,l=Math.hypot(q[0]-p[0],q[1]-p[1]);return [p[0]+(q[0]-p[0])*f-(q[1]-p[1])/l*d*Math.sign(q[1]-p[1]),p[1]+(q[1]-p[1])*f];};
    for(let i=0;i<12;i++){
      const [s,t]=[i*.25,(i+1)*.25],hi=u=>366.6,lo=356;
      const [a,b]=[along(s,1.3),along(t,1.3)],[c,d]=[along(s,0),along(t,0)];
      quad([a[0],Y(lo),a[1]],[b[0],Y(lo),b[1]],[b[0],Y(hi()),b[1]],[a[0],Y(hi()),a[1]],warm);
      for(const e of [lo,hi()])quad([a[0],Y(e),a[1]],[b[0],Y(e),b[1]],[d[0],Y(e),d[1]],[c[0],Y(e),c[1]],bronzeDark);
      if(i===0||i===11){const [m,n]=i?[b,d]:[a,c];quad([m[0],Y(lo),m[1]],[n[0],Y(lo),n[1]],[n[0],Y(hi()),n[1]],[m[0],Y(hi()),m[1]],bronzeDark);}
    }
    {
      const p=along(.75,1.34),q=along(1.3,1.34),l=Math.hypot(q[0]-p[0],q[1]-p[1]),t=[(q[0]-p[0])/l,(q[1]-p[1])/l],m=mix(p,q,.5);
      // The reader stands to the west, so the letters run from north to south.
      const put=(size,dep,color,base)=>flying(quad,(u,v,d)=>[m[0]+t[0]*u-.1-base-d,Y(361.6)+v,m[1]+t[1]*u],size,dep,color);
      put(6.7,.1,gold,0);put(6.1,.16,frame,.08);
    }
    // Glazed middle with louvres, and the glazed field side.
    for(let i=0;i<10;i++){
      const a=along(3.05+i*.2,.12),b=along(3.25+i*.2,.12);
      quad([a[0],Y(358),a[1]],[b[0],Y(358),b[1]],[b[0],Y(381),b[1]],[a[0],Y(381),a[1]],glass);
      for(let e=359;e<381;e+=1.1)quad([a[0]-.12,Y(e),a[1]],[b[0]-.12,Y(e),b[1]],[b[0]-.12,Y(e+.3),b[1]],[a[0]-.12,Y(e+.3),a[1]],warm);
    }
    for(const e of [357.6,362.4,367.2,372,376.8]){
      slab(-102.8,0,e,e+3.5,.3,52,glass);slab(-102.4,0,e-.9,e-.5,1.2,54,pale);
      for(let z=-24;z<=24;z+=4)slab(-102.6,z,e,e+3.5,.2,.18,tan);
    }
    // Open terraces at the north end in a dark frame.
    for(const [i,e] of [356.4,361.2,366,370.8,375.6].entries()){
      slab(-108.4,-27.2,e,e+3.6,9.2,.3,glass);slab(-108.2,-28.6,e-.6,e-.2,10.4,3.2,i<4?pale:frame);
      slab(-108.2,-30.1,e-.2,e+.85,10.4,.08,'#a9b9c2');
      for(const x of [-112,-108.4,-104.8])slab(x,-27.4,e,e+3.6,.16,.2,frame);
    }
    for(const x of [-113.6,-102.9])slab(x,-28.7,soffit-.6,375.2,.7,3.4,frame);
    slab(-108.2,-28.7,374.6,375.5,11.4,3.5,frame);slab(-108.2,-28.7,soffit-.6,355.9,11.4,3.5,frame);
    slab(-116.6,-27.2,368.4,378.8,4.6,.4,bronzeDark);
  }
  paint(root,'HAIL WEST VIRGINIA',9,3.2,-113.5,Y(341),-102.1,Math.PI,blue,gold);

  // Field lights: five masts and the row along the press box roof.
  for(const [x,z,h] of [[-87.5,-88,380.6],[-87,88,381],[112.5,-62.5,379.5],[112.8,-.5,378.2],[114,60.5,380]]) {
    slab(x,z,334,h,.8,.8,'#8e979d');
    const yaw=Math.atan2(-x,-z),c=Math.cos(yaw),s=Math.sin(yaw);
    for(let j=0;j<4;j++) {
      box(x,Y(h-.6-j*1.5),z,6,.18,.3,'#5b656b',yaw);
      for(let k=-3;k<=3;k++)light.box(x+c*k*.85+s*.35,Y(h-.6-j*1.5),z-s*k*.85+c*.35,.6,.7,.35,'#fff8ce',yaw);
    }
  }
  for(let z=-19;z<=19;z+=1.9) {
    slab(-104.5,z,386.5,390,.12,.12,'#5b656b');
    for(const e of [387.8,389.5])light.box(-104.2,Y(e),z,.35,.7,1.2,'#fff8ce');
  }

  // South video board: a box truss between the two columns (concourse66 in yards66.js), the screen with two side
  // panels on its front and a small crown. Outline from the laser survey; what the screen shows is not.
  {
    const [lo,hi,z0,z1,end]=[349,355.5,113.7,117.1,33];
    for(const z of [z0,z1])for(const e of [lo,hi])slab(0,z,e-.18,e+.18,end*2,.36,navy);
    for(let x=-30;x<=30;x+=6) {
      for(const z of [z0,z1])slab(x,z,lo,hi,.24,.24,navy);
      for(const e of [lo,hi])slab(x,(z0+z1)/2,e-.1,e+.1,.2,z1-z0,navy);
      if(x<30)for(const z of [z0,z1])for(const [a,b] of [[lo,hi],[hi,lo]])
        quad([x,Y(a)-.11,z],[x,Y(a)+.11,z],[x+6,Y(b)+.11,z],[x+6,Y(b)-.11,z],navy);
    }
    slab(0,112.9,348.7,358.4,25.7,1,'#10161f');for(const s of both)slab(s*15.4,112.95,349,355.5,5,.9,'#27415f');
    for(const s of both)quad([0,Y(358.4),112.6],[s*6,Y(358.4),112.6],[s*2.9,Y(360.5),112.6],[0,Y(360.5),112.6],navy);
    for(const x of [-6,-2,2,6])quad([x-.12,Y(358),113.4],[x+.12,Y(358),113.4],[x+.12,Y(355.5),z1],[x-.12,Y(355.5),z1],navy);
    paint(root,'MOUNTAINEERS',24.6,8.6,0,Y(353.5),112.36,Math.PI);
  }

  // Puskar Center behind the south end. Wall heights of the newer wings are estimated from the street view.
  block(facility,[[322,331.2,concrete],[331.2,334.4,glass],[334.4,335.4,metal],[335.4,338.8,glass],[338.8,340.4,metal]],roof);
  for(const [x,z,w,d,h] of [[-14,122,13,8,2.4],[8,133,9,6,1.8],[20,146,8,9,2],[-18,148,10,5,1.6],[36,130,6,6,1.5],[-42,146,7,6,1.4]])
    slab(x,z,340.2,340.4+h,w,d,'#bfc5c9');
  const wing=[[45,137],[56.5,137],[63,158.5],[47.5,165.5],[41,163.8]];
  block(wing,[[341,341.9,slate]],slate);
  finish();
  return light.finish();
}
