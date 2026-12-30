import * as T from './vendor/three.module.min.js';
import {entries,parts,posts,rampPoint} from './params/entrances.js';
import {scienceEntry,glassEntry} from './engineering-entry.js';

const ink=0x183349,slate=0x344750,glass=0x51778b,silver=0xa2a9a9,white=0xe2dfd1,
  warm=0xfff1bf,stone=0xbab6a8,iron=0x273640,brass=0xb79965;
const v=(...p)=>new T.Vector3(...p);

// Local +z points outside the door. Model only the outdoor side of the threshold.
export function buildEntrances(scene,data,world,low=false){
  const chunks=[],cube=new T.BoxGeometry();
  const finish=new T.MeshLambertMaterial(),light=new T.MeshLambertMaterial({emissive:warm});
  const grade=(x,z)=>world.heightAt(x,z);
  const ids=new Set(data.buildings.map(b=>b.id));
  for(const e of entries){
    if(!ids.has('way_'+e.way))continue;
    if(e.id==='engineering'&&!data.shelters?.some(b=>b.id==='way_1349411498'))continue;
    const [x,z]=e.door,c=Math.cos(e.yaw),s=Math.sin(e.yaw);
    const origin=grade(x-s*.51,z+c*.51);
    const at=(u,y,d)=>[x+c*u-s*d,origin+y,z+s*u+c*d];
    const floor=(u,d)=>{
      const [a,,b]=at(u,0,d);
      return grade(a,b)-origin;
    };
    const q=new T.Quaternion().setFromAxisAngle(v(0,1,0),-e.yaw);
    const group=new T.Group(),shell=[],lit=[];
    group.name='Entrance / '+e.id;
    const piece=(p,w,h,d,col,rotation=q)=>{
      const m=new T.Matrix4().compose(v(...p),rotation,v(w,h,d));
      (col===warm?lit:shell).push([m,new T.Color(col)]);
    };
    const box=(u,y,d,w,h,l,col)=>piece(at(u,y,d),w,h,l,col);
    function beam(a,b,w,h,col){
      const along=v(...b).sub(v(...a)),len=along.length();
      const side=v(-along.z,0,along.x).normalize();
      const axis=along.normalize(),up=side.clone().cross(axis);
      const rotation=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(axis,up,side));
      piece(v(...a).lerp(v(...b),.5).toArray(),len,h,w,col,rotation);
    }
    function label(text,u,y,d,w,h){
      if(typeof document==='undefined')return;
      const canvas=document.createElement('canvas');
      canvas.width=512;canvas.height=96;
      const ctx=canvas.getContext('2d');
      ctx.fillStyle='#152e43';ctx.fillRect(0,0,512,96);
      ctx.fillStyle='#e3b549';ctx.fillRect(0,89,512,7);
      ctx.fillStyle='#f7f6eb';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='600 51px Arial';ctx.fillText(text,256,45,474);
      const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
      const board=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
      board.name=text;board.position.set(...at(u,y,d));board.quaternion.copy(q);group.add(board);
    }
    // Brass pull rails, glazing, door pivots, directional panel and soffit.
    function portal(title,w,h){
      box(0,h*.5,.141,w+.38,h+.49,.284,iron);
      for(const side of [-1,1]){
        const u=side*w*.25;
        box(side*(w*.5+.086),h*.5,.282,.161,h+.26,.203,stone);
        box(u,h*.5,.293,w*.5-.04,h,.042,silver);
        box(u,h*.5+.052,.321,w*.5-.144,h-.244,.034,glass);
        box(u,h*.73,.342,w*.5-.144,.028,.022,0x97acaf);
        box(u,.98,.352,w*.5-.095,.072,.041,silver);
        box(u,.119,.35,w*.5-.074,.226,.048,iron);
        box(side*.128,1.042,.422,.038,.573,.043,white);
        for(const dy of [-.248,.248])box(side*.128,1.042+dy,.389,.041,.054,.098,silver);
        box(side*(w*.5+.089),1.2,.395,.096,.145,.038,slate);
      }
      box(0,h+.176,.309,w+.31,.36,.112,ink);
      label(title,0,h+.171,.37,w+.205,.314);
      box(0,h+.033,.413,w-.173,.026,.11,warm);
      box(0,.014,.275,w+.08,.047,.516,stone);
    }
    // Thin stone strips set directly into the walk. Never build a second floor.
    function mat(width,start,count){
      const n=low?4:8;
      for(let j=0;j<count;j++){
        const d=start+.173*j;
        for(let i=0;i<n;i++){
          const a=width*(i/n-.5),b=a+width/n;
          beam(at(a,floor(a,d)+.014,d),at(b,floor(b,d)+.014,d),.161,.025,j%2?slate:iron);
        }
      }
    }

    if(e.id==='engineering'){
      scienceEntry({box,at,origin,beam,well:data.stepSites?.well,low});
      portal('Engineering Sciences',2.263,2.285);
      box(1.21,2.959,.149,5.83,.72,.174,stone);
      for(let j=0;j<6;j++)box(j*.919-1.095,2.968,.244,.849,.504,.049,glass);
      box(1.21,3.375,.384,5.92,.124,.804,silver);
      const pos=(f,w,y)=>{
        const [px,pz]=rampPoint(f,w);
        return [px,grade(px,pz)+y,pz];
      };
      const n=low?5:10;
      for(let j=0;j<n;j++)for(const w of [-.63,0,.63]){
        const p=j/n,l=(j+1)/n;
        beam(pos(p,w,-.02),pos(l,w,-.02),.626,.081,j%2?stone:0xbfbbae);
        if(w)beam(pos(p,w,.03),pos(l,w,.03),.048,.042,white);
      }
      // OSM 1349411501, the parallel underground flight, has its own mesh.
      for(let j=0;j<4;j++){
        const k=j*.244;
        const start=pos(k,.792,0);
        piece([start[0],start[1]+.461,start[2]],.058,.962,.058,slate);
        if(j===3)break;
        for(const y of [.421,.938])beam(pos(k,.792,y),pos(k+.244,.792,y),.057,.057,silver);
      }
    }else if(e.id==='pylons'){
      portal('Health Sciences North',3.41,2.286);
      for(const sign of [-1,1])box(2.074*sign,1.203,.265,.417,2.827,.163,stone);
      // Miter both sheet edges at sidewalk bends. Interpolate height across
      // identical cross sections to avoid gaps or intersecting roof panels.
      const roof=[];
      for(const [index,{x,z,top,dx,dz,l,dh}] of parts.entries()){
        const pos=(d,k,y)=>[x+d*dx-k*dz,top+d*dh/l+y,z+d*dz+k*dx];
        const joint=(end,k,y)=>{
          const p=parts[index+(end?1:-1)]??{dx,dz};
          return pos((end?l:0)+k*(dz*p.dx-dx*p.dz)/(1+dx*p.dx+dz*p.dz),k,y);
        };
        const line=(a,b,y,w,h,color)=>beam(pos(a,0,y),pos(b,0,y),w,h,color);
        const cross=end=>[joint(end,-1.69,0),joint(end,1.69,0),
          joint(end,1.69,-.16),joint(end,-1.69,-.16)];
        const start=cross(false),end=cross(true);
        const quad=(a,b,c,d)=>roof.push(...a,...b,...c,...a,...c,...d);
        if(!index)quad(...start);
        if(index===parts.length-1)quad(...end);
        for(let i=0;i<4;i++){
          const next=(i+1)%4;
          quad(start[i],end[i],end[next],start[next]);
        }
        for(const k of [-1.674,1.674]){
          beam(joint(false,k,-.112),joint(true,k,-.112),.093,.234,slate);
          beam(joint(false,k,-.016),joint(true,k,-.016),.102,.043,silver);
        }
        const n=Math.ceil(l/4.3);
        for(let j=0;j<n;j++){
          const a=l*(j+.5)/n;
          line(a-.81,a+.81,-.176,.13,.047,warm);
          if(!low)line(a-.024,a+.024,.013,3.32,.028,stone);
        }
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(roof,3));
      geo.computeVertexNormals();
      const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({color:white,side:T.DoubleSide}));
      mesh.name='Pylons / roof';mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);
      for(const [a,b,y] of posts){
        const bottom=grade(a,b)-.174;
        piece([a,(bottom+y-.112)/2,b],.159,y-.112-bottom,.159,silver);
        piece([a,bottom+.237,b],.166,.414,.166,slate);
        piece([a,y-.2,b],.252,.161,.252,slate);
      }
    }else if(e.id==='mountainlair'){
      const rise=.106;
      for(const u of [-3.624,0,3.626]){
        box(u,289.435-origin,1.05,2.76,.026,.246,stone);
        box(u,289.444-origin,1.168,2.76,.019,.052,brass);
        box(u,.817,.283,2.127,.062,.103,silver);
        for(const side of [-1,1])box(u+side*1.28,1.771,.29,.057,1.91,.073,brass);
      }
      for(const k of [-1,1])box(k*1.822,1.449,1.203,.142,rise,.04,warm);
      mat(2.671,1.331,4);
    }else if(e.id==='ruby'){
      // Keep the recessed arrival door and the open drop-off lane intact.
      mat(5.19,.583,7);
      for(const k of [-1,1]){
        box(k*2.738,1.063,.447,.093,.208,.052,slate);
        box(k*2.738,1.092,.477,.06,.013,.009,warm);
        box(k*1.42,2.556,.462,.32,.095,.099,iron);
      }
    }else if(e.id==='crossing'){
      glassEntry({box,origin});
      mat(3.532,.551,5);
      box(0,2.943,.283,3.4,.447,.072,ink);
      label('5   /   PRT Skybridge',0,2.942,.326,3.31,.392);
      box(0,2.704,.284,3.166,.03,.08,warm);
    }else{
      // The library paths have no surveyed ramp edges. Stay at the two
      // modeled doorways rather than inferring a connection over the bank.
      const old=e.id==='wise',u=old?2.668:3.118;
      if(old)mat(4.427,.587,5);
      for(const sign of [-1,1]){
        box(sign*u,1.194,.358,.181,.341,.101,ink);
        box(sign*u,1.232,.416,.13,.035,.021,warm);
        box(sign*u,1.118,.415,.077,.046,.032,silver);
      }
      if(!old)box(0,3.04,.731,4.54,.044,.119,warm);
    }

    for(const [items,material] of [[shell,finish],[lit,light]]){
      if(!items.length)continue;
      const mesh=new T.InstancedMesh(cube,material,items.length);
      items.forEach(([m,col],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,col);});
      mesh.castShadow=mesh.receiveShadow=material===finish;
      group.add(mesh);
    }
    scene.add(group);
    chunks.push({group,x,z});
  }
  return (eye,night=0)=>{
    light.emissiveIntensity=.217+night*.993;
    for(const {group,x,z} of chunks)group.visible=(eye.x-x)**2+(eye.z-z)**2<(low?165:260)**2;
  };
}
