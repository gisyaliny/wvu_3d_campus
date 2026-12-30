import {sight} from './params/lens.js';
import * as T from './vendor/three.module.min.js';
import {creekPoint,creekElevation} from './params/creek-bridges.js';

// Approach gates are on dry ground. Standing on the upper road because the
// two ways share a map coordinate would make the lower trail hard to find.
export function crossingPlaces(data,world){
  const choices=[
    [854385560,"Kern’s Crossing","克恩步骑桥","Kern's Crossing South Walnut Street",
      "A shared walking and cycling bridge crosses Deckers Creek below South Walnut Street. Follow the railings under the road.",
      "这座步骑共用桥从南核桃街公路桥下穿过，沿护栏可以跨越德克斯溪。"],
    [96906868,"Earl L Core Road Bridge","厄尔·科尔路桥","Deckers Creek Earl Core",
      "Earl L Core Road crosses Deckers Creek here. Look along the two-lane bridge toward the opposite bank.",
      "厄尔·科尔路从这里跨过德克斯溪，沿双车道桥面可望向对岸。"],
    [96855210,"Sabraton Avenue Bridge","萨布拉顿大道桥","Hartman Run Road",
      "Sabraton Avenue spans Hartman Run and the lower road that follows the valley.",
      "萨布拉顿大道架在哈特曼溪谷上方，桥下另有一条沿谷底延伸的道路。"],
  ];
  const out=[];
  for(const [way,name,zh,alias,description,descriptionZh] of choices){
    const b=data.creekBridges?.find(r=>r.way===way);
    if(!b)continue;
    const p=creekPoint(b,-b.ramp,b.trail?0:b.right-1.2),q=creekPoint(b,b.length*.52);
    if(!world.canStand(p.x,p.z))continue;
    out.push({...p,id:'span_'+way,kind:'outdoor',radius:4,city:true,name,zh,alias,
      description,descriptionZh,url:'https://www.openstreetmap.org/way/'+way,
      yaw:Math.atan2(q.x-p.x,p.z-q.z)});
  }
  return out;
}

// The smaller spans share one slab and one structural batch per neighbourhood.
// Both approaches use exactly the same projected coordinates as the walk solver.
export function buildCreeks(scene,data,world,beam,batch){
  const groups=[];
  const zones=new Map();
  for(const b of data.creekBridges||[]){
    const label=b.z>=350&&b.z<1950&&b.x<3000?
      b.x<500?'Downtown':b.x<1600?'Greenmont':'Sabraton':
      'City '+Math.floor(b.x/1800)+'/'+Math.floor(b.z/1800);
    b.zone=label;
    if(!zones.has(label))zones.set(label,[]);
    zones.get(label).push(b);
  }
  for(const [label,spans] of zones){
    if(!spans.length)continue;
    const root=new T.Group(),items=[],xyz=[],rgb=[],indices=[];
    root.name=label+' · creek bridges';
    scene.add(root);
    groups.push({root,spans});
    for(const b of spans){
      const {left,right,length,trail}=b;
      function point(u,v,d=0){
        const {x,z}=creekPoint(b,u,v);
        return new T.Vector3(x,creekElevation(b,u,world.groundAt(x,z),v)+d,z);
      }
      function strip(a,d,l,r,h,color){
        const c=new T.Color(color),i=xyz.length/3;
        for(const p of [point(a,l,h),point(a,r,h),point(d,l,h),point(d,r,h)]){
          xyz.push(p.x,p.y,p.z);rgb.push(c.r,c.g,c.b);
        }
        indices.push(i,i+1,i+2,i+2,i+1,i+3);
      }
      const bar=(a,d,h,w,c)=>beam(a,d,h,w,c,items);
      const concrete=0xbfb8a8,steel=trail?0x764c39:0x4c615d;
      const stations=[...b.axis.map(p=>p[0]),...b.heights.map((_,i)=>length*i/(b.heights.length-1))];
      for(let i=-b.ramp;i<0;i+=.75)stations.push(i);
      for(let i=length;i<length+b.ramp;i+=.75)stations.push(i);
      for(let i=0;i<length;i+=i<5||i>length-5?.8:3.5)stations.push(i);
      stations.push(length+b.ramp,length);
      const segments=b.profile?.sections??(b.profile?[b.profile]:[]);
      for(const p of segments)if(p.at>0&&p.at<length)stations.push(p.at);
      stations.sort((a,d)=>a-d);
      const curb=trail?0:Math.min(b.traffic/2,right-.31,-left-.31);
      const laneL=trail?left:-curb,laneR=trail?right:curb;
      const offsets=[laneL,0,laneR];
      if(curb)offsets.push(left,right,left+1,right-1);
      for(let i=Math.ceil(left);i<right;i+=2)offsets.push(i);
      offsets.sort((a,d)=>a-d);
      for(let i=1;i<stations.length;i++){
        const a=stations[i-1],d=stations[i];
        if(d-a<.0001)continue;
        const cuts=offsets.slice();
        if(Math.min(a,length-d)<1){
          for(const edge of [left,right])for(let j=1;j<Math.abs(edge);j+=1)
            cuts.push(edge-Math.sign(edge)*j);
          cuts.sort((x,y)=>x-y);
        }
        if(a<0||d>length+.001){
          // Widen the earthwork outside the pavement instead of pinching
          // the sidewalk into a steep notch at the ends of the railings.
          for(let n=0;n<5;n++){
            const l=b.skirt*n/5,r=b.skirt*(n+1)/5;
            const stone=n===0?0xb4ad9f:n<3?0x91897a:0x86925d;
            strip(a,d,left-r,left-l,.012,stone);
            strip(a,d,right+l,right+r,.012,stone);
          }
        }
        for(let j=1;j<cuts.length;j++){
          const l=cuts[j-1],r=cuts[j];
          if(r-l<.0001)continue;
          strip(a,d,l,r,.014,trail?0xa28d75:l<laneL||r>laneR?0xc8c2b4:0x77787b);
        }
        if(trail)continue;
        for(const t of [laneL,laneR])strip(a,d,t-.075,t+.075,.032,0xe3dac9);
        const p=segments.findLast(s=>s.at<=Math.max(0,a));
        const n=p?.slots??b.lanes;
        if(!n)continue;
        const split=b.oneway?0:p?.backward??Math.floor(n/2);
        if(!p?.bare)for(let k=1;k<n;k++){
          const v=laneL+(laneR-laneL)*k/n;
          if(!b.oneway&&(k===split||k===split+(p?.middle??0)))
            for(const u of [v-.13,v+.13])strip(a,d,u-.055,u+.055,.038,0xf5bb47);
          else if((a+140)%7<3)strip(a,d,v-.065,v+.065,.04,0xf8f4e8);
        }
      }
      // Fascia, deck girders, and outer handrails. Rail stations include all
      // map vertices to avoid straightening the bend on Pleasant Street.
      const posts=b.axis.map(p=>p[0]);
      const n=Math.ceil(length/2.85);
      for(let i=1;i<n;i++)posts.push(i*length/n);
      posts.sort((a,d)=>a-d);
      for(let i=1;i<posts.length;i++){
        const a=posts[i-1],d=posts[i];
        if(d-a<.01)continue;
        const v=(left+right)/2;
        bar(point(a,v,-.34),point(d,v,-.34),.44,right-left,concrete);
        for(const t of [left+.13,right-.13]){
          const rail=(y,h,w,c)=>bar(point(a,t,y),point(d,t,y),h,w,c);
          rail(-.29,.59,.27,concrete);
          rail(-.82,.53,.24,steel);
          rail(.105,.23,.27,concrete);
          for(const h of [.54,1.12])rail(h,.085,.1,steel);
          bar(point(a,t,.1),point(a,t,1.17),.11,.12,steel);
          if(i%3===1&&!trail)bar(point(a,t,1.02),point(a,t,1.12),.14,.14,0xf1bc51);
        }
      }
      // Close the earthwork at both bridgeheads. Taper each concrete
      // wing down to the surveyed ground instead of leaving floating slabs.
      for(const u of [0,length]){
        const dir=u===0?1:-1;
        const wall=(l,r)=>{
          const a=point(u,l,-.08),d=point(u,r,-.08);
          const floor=p=>new T.Vector3(p.x,world.groundAt(p.x,p.z)-.35,p.z);
          const i=xyz.length/3;
          for(const p of [a,d,floor(a),floor(d)])xyz.push(p.x,p.y,p.z);
          rgb.push(.52,.48,.41,.52,.48,.41,.20,.20,.18,.20,.20,.18);
          indices.push(i,i+1,i+2,i+2,i+1,i+3);
        };
        for(let v=left;v<right;v+=1.5)wall(v,Math.min(right,v+1.5));
        for(const v of [left+.12,right-.12]){
          bar(point(u,v,0),point(u,v,1.16),.19,.19,steel);
          const edge=point(u,v,-.32);
          const h=Math.max(0,edge.y-world.groundAt(edge.x,edge.z));
          if(h<.25)continue;
          const end=point(u-dir*Math.min(4,b.ramp/2),v,-.27);
          bar(edge,end,.46,.32,concrete);
          bar(point(u,v,-.25),point(u,v,-.41-h),.39,.36,0x929080);
        }
      }
      for(const u of [0,...b.supports,length]){
        const isEnd=u===0||u===length;
        bar(point(u,left,-.92),point(u,right,-.92),1,1.1,concrete);
        for(const v of [left+1.3,right-1.3]){
          const top=point(u,v,-1),foot=point(u,v);
          foot.y=Math.min(top.y-.5,world.groundAt(foot.x,foot.z)-.6);
          bar(top,foot,isEnd?2:1.18,1.22,concrete);
        }
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    g.setIndex(indices);g.computeVertexNormals();
    const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
    mesh.name=label+' bridge decks';mesh.castShadow=true;mesh.receiveShadow=true;
    root.add(mesh);
    batch(items,new T.MeshLambertMaterial(),label+' bridge rails',root).castShadow=true;
  }
  return eye=>{
    for(const {root,spans} of groups)root.visible=spans.some(b=>Math.hypot(b.x-eye.x,b.z-eye.z)<sight.minor);
  };
}
