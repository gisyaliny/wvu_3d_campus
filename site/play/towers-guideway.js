import * as T from './vendor/three.module.min.js';

// Single lanes past and through Towers station, on the ground except over the
// two footpaths. A side wall is left out wherever another lane crosses it.
export function buildTowersGuideway(scene,towers,world,low=false) {
  const group=new T.Group();
  group.name='PRT · Towers tracks';
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const lanes=[...towers.branches.map(({line,side})=>({line,side,name:side>0?'Towers bypass · Health Sciences':'Towers bypass · Engineering'})),
    ...towers.yard.map(line=>({line,name:'Towers station tracks'}))];
  // Lane axes by 8 m cell, for the wall test.
  const cells=new Map(),key=(x,z)=>Math.floor(x/8)+1024*Math.floor(z/8);
  lanes.forEach(({line},k)=>line.forEach(p=>{
    const c=key(p.x,p.z);
    if(!cells.has(c))cells.set(c,[]);
    cells.get(c).push([p.x,p.z,k]);
  }));
  const crossed=(x,z,k)=>{
    for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)
      for(const [a,b,l] of cells.get(key(x+8*i,z+8*j))??[])if(l!==k&&(a-x)**2+(b-z)**2<1.42**2)return true;
    return false;
  };
  const parts=new Map();
  for(const [k,{line,side,name}] of lanes.entries()){
    if(!parts.has(name))parts.set(name,{vertices:[],colors:[],indices:[]});
    const {vertices,colors,indices}=parts.get(name),palette=new Map();
    function quad(a,b,c,d,hex){
      if(!palette.has(hex))palette.set(hex,new T.Color(hex).toArray().map(v=>Math.round(255*v)));
      const rgb=palette.get(hex),i=vertices.length/3;
      vertices.push(...a,...b,...c,...d);
      colors.push(...rgb,...rgb,...rgb,...rgb);
      indices.push(i,i+1,i+2,i,i+2,i+3);
    }
    // Yard lanes sit a few millimetres apart so that switches do not flicker.
    const lift=side?.004:.006+.002*(k%5);
    const section=p=>(u,v)=>[p.x+Math.cos(p.yaw)*u,p.y+v,p.z+Math.sin(p.yaw)*u];
    const step=low?4:2,last=line.length-1;
    for(let i=0;i<last;i+=step) {
      const a=line[i], b=line[Math.min(last,i+step)], m=line[Math.min(last,i+step/2)];
      if(side&&m.gap<.025&&!towers.apart(m.d))continue;
      const prev=section(a),now=section(b);
      const strip=(u,y,v,h,c)=>quad(prev(u,y),now(u,y),now(v,h),prev(v,h),c);
      strip(-1.54,lift,1.54,lift,0x8f887d);
      strip(-1.06,-.62,1.06,-.62,0x596575);
      for(const s of [-1,1]) {
        strip(s*.61,lift+.009,s*.95,lift+.009,0x6f6a62);
        strip(s*1.57,-.3,s*1.06,-.62,0x878378);
        strip(s*1.57,-.3,s*1.57,lift,0xb8b3a7);
        const [x,,z]=section(m)(s*1.46,0);
        if(crossed(x,z,k))continue;
        strip(s*1.57,0,s*1.57,.42,0xb8b3a7);
        strip(s*1.57,.42,s*1.4,.42,0xd3cfc1);
        strip(s*1.4,.42,s*1.4,.002,0x5a4a42);
        strip(s*1.35,.2,s*1.35,.29,0xa6afae);
        // White heating pipes and a hand rail on the outside of the through lanes.
        if(!side||s!==side||m.gap<3)continue;
        for(const [u,h,r] of [[2.05,.12,.2],[2.55,-.02,.14]]){
          const ring=low?4:6,at=(q,n)=>q(s*(u+r*Math.cos(n*2*Math.PI/ring)),h+r*Math.sin(n*2*Math.PI/ring));
          for(let n=0;n<ring;n++)quad(at(prev,n),at(now,n),at(now,n+1),at(prev,n+1),0xdfe2e2);
        }
        for(const h of [.75,1.15])strip(s*1.72,h,s*1.72,h+.05,0xe4e6e5);
        if(!low&&i%4===0)quad(prev(s*1.7,.3),prev(s*1.76,.3),prev(s*1.76,1.2),prev(s*1.7,1.2),0xe4e6e5);
      }
    }
  }
  for(const [name,{vertices,colors,indices}] of parts){
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geometry.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    const mesh=new T.Mesh(geometry,material);
    mesh.name=name;mesh.receiveShadow=true;
    group.add(mesh);
  }
  scene.add(group);
  const ref=towers.branches[0].line[Math.floor(towers.branches[0].line.length/2)];
  return eye=>{group.visible=Math.hypot(eye.x-ref.x,eye.z-ref.z)<(low?535:755);};
}
