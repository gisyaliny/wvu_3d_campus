import * as T from './vendor/three.module.min.js';

// One vertex-coloured draw call for each bypass. The two side walls separate
// at the switch throat, leaving a clear path for the stopping service.
export function buildTowersGuideway(scene,towers,world,low=false) {
  const group=new T.Group();
  group.name='PRT · Towers bypasses';
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  for(const {line,side} of towers.branches){
    const vertices=[],colors=[],indices=[],palette=new Map();
    function quad(a,b,c,d,hex){
      if(!palette.has(hex))palette.set(hex,new T.Color(hex).toArray().map(v=>Math.round(255*v)));
      const rgb=palette.get(hex),i=vertices.length/3;
      vertices.push(...a,...b,...c,...d);
      colors.push(...rgb,...rgb,...rgb,...rgb);
      indices.push(i,i+1,i+2,i,i+2,i+3);
    }
    const section=p=>(u,v,z=0)=>[
      p.x+Math.cos(p.yaw)*u+Math.sin(p.yaw)*z,
      p.y+v,
      p.z+Math.sin(p.yaw)*u-Math.cos(p.yaw)*z,
    ];
    const step=low?4:2;
    let nextPier=0;
    for(let i=step;i<line.length;i+=step) {
      const a=line[i-step], b=line[i], m=line[i-step/2];
      if(m.gap<.025)continue;
      const prev=section(a),now=section(b);
      const strip=(u,y,v,h,c)=>quad(prev(u,y),now(u,y),now(v,h),prev(v,h),c);
      // Slight vertical separation where the split deck overlaps the main
      // deck prevents coincident faces from flashing at oblique camera angles.
      strip(-1.54,.004,1.54,.004,0xa69f94);
      strip(-1.06,-.86,1.06,-.86,0x596575);
      for(const s of [-1,1]) {
        strip(s*.61,.013,s*.95,.013,0x817c73);
        strip(s*1.57,-.44,s*1.06,-.86,0x878378);
        if(s!==side && m.gap<3.21)continue;
        strip(s*1.57,-.44,s*1.57,.57,0xb8b3a7);
        strip(s*1.57,.57,s*1.36,.57,0xd3cfc1);
        strip(s*1.36,.57,s*1.36,.002,0x3c4651);
        strip(s*1.35,.255,s*1.35,.324,0xa6afae);
        if(!low)for(const y of [.12,.415])strip(s*1.35,y,s*1.35,y+.037,0xc5ac83);
      }
      if(m.gap>3.8 && m.d>=nextPier){
        nextPier=m.d+17.4;
        const origin=section(m);
        function box(w,y0,y1,color){
          const corners=y=>[origin(-w,y,-w),origin(w,y,-w),origin(w,y,w),origin(-w,y,w)];
          const lo=corners(y0),hi=corners(y1);
          for(let k=0;k<4;k++)quad(lo[k],lo[(k+1)%4],hi[(k+1)%4],hi[k],color);
          quad(...hi,color);quad(...lo,color);
        }
        const ground=world.heightAt(m.x,m.z)-m.y;
        box(.42,ground-.45,-1.08,0xa69f94);
        box(.76,-1.28,-.84,0x868279);
        if(!low)box(.62,ground-.38,ground+.29,0x877f73);
      }
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geometry.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    const mesh=new T.Mesh(geometry,material);
    mesh.name=side>0?'Towers bypass · Health Sciences':'Towers bypass · Engineering';
    group.add(mesh);
  }
  scene.add(group);
  const ref=towers.branches[0].line[Math.floor(towers.branches[0].line.length/2)];
  return eye=>{group.visible=Math.hypot(eye.x-ref.x,eye.z-ref.z)<(low?535:755);};
}
