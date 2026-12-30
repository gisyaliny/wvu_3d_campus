import * as T from './vendor/three.module.min.js';
import {slope,polar,timber} from './params/bench23.js';
import {makeBenches,benchParts} from './bench23.js';

// Seeded fine aggregate and patches of dark weathering on the landing.
function paving(g){
  const p=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/2.7,p.getZ(i)/2.7);
  const n=256,grain=new Uint8Array(n*n*4);
  let seed=350;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const noise=Float32Array.from({length:1024},()=>rand()-.5);
  for(let i=0;i<n*n;i++){
    let v=.96+(rand()-.5)*.35;
    for(const scale of [8,32]){
      const x=(i%n)*scale/n,z=Math.floor(i/n)*scale/n,u=x%1,w=z%1;
      const at=(a,b)=>noise[(((x|0)+a)%scale)+32*(((z|0)+b)%scale)];
      v+=.24*((at(0,0)*(1-u)+at(1,0)*u)*(1-w)+(at(0,1)*(1-u)+at(1,1)*u)*w);
    }
    const l=Math.min(255,v*238);
    grain.set([l,l,l,255],i*4);
  }
  const texture=new T.DataTexture(grain,n,n);
  texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.generateMipmaps=true;
  texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter;
  texture.anisotropy=4;texture.needsUpdate=true;return texture;
}

// #350. The landing follows the grade. Only the bench itself stays level.
// The railing stands clear of the back, with both wooden ends fully visible.
export function buildSlopeBench(scene,ground,low){
  const {x,z,a,b,r,edge,rail,base}=slope,t=(a+b)/2;
  const [X,Z]=polar(t),A=Math.atan2(-Math.cos(t),-Math.sin(t));
  const top=(x,z)=>ground(x,z)+.032;
  makeBenches(scene,[[X,base,Z,A,(b-a)*r,.49,.54]],top,low,'ash');
  const {quad,rod,tube,geometry}=benchParts(),{iron,rim}=timber;
  const n=low?32:64,step=(edge[1]-edge[0])/n;
  const point=(theta,d,h=0,level=false)=>{
    const [u,v]=polar(theta,d);
    return [u,h+(level?base:top(u,v)),v];
  };
  const course=[[0,0],[.78,0],[1.59,0],[2.41,0],[3.137,0],
    [3.137,.074],[3.157,.089],[3.309,.089],[3.33,.07],[3.33,-.31]];
  for(let i=0;i<n;i++){
    const l=edge[0]+i*step,h=l+step;
    for(let j=1;j<course.length;j++){
      const p=course[j-1],q=course[j];
      quad(point(l,...p),point(h,...p),point(h,...q),point(l,...q),
        j<5?0x817975:j===5?0x5e5750:j===7?0xaea498:0x91877d);
    }
  }
  // Close both radial edges up to the 2.5 m walk, preserving the bend in its axis.
  function seam(p){
    const closest=slope.path.slice(1).map(([a,b],i)=>{
      const [u,v]=slope.path[i],dx=a-u,dz=b-v;
      const t=T.MathUtils.clamp(((p[0]-u)*dx+(p[2]-v)*dz)/(dx*dx+dz*dz),0,1);
      const X=u+t*dx,Z=v+t*dz;return [X,Z,Math.hypot(p[0]-X,p[2]-Z)];
    }).sort((a,b)=>a[2]-b[2])[0];
    const [u,v,d]=closest,X=u+(p[0]-u)*slope.inset/d,Z=v+(p[2]-v)*slope.inset/d;
    return [X,top(X,Z),Z];
  }
  for(const k of edge)for(let i=0;i<4;i++){
    const l=point(k,course[i][0]),h=point(k,course[i+1][0]);
    if(k===edge[0])quad(l,seam(l),seam(h),h,0x817975);
    else quad(h,seam(h),seam(l),l,0x817975);
  }
  for(const height of [.43,.81]){
    const path=Array.from({length:25},(_,i)=>point(edge[0]+(edge[1]-edge[0])*i/24,rail,height,true));
    tube(path,height>.6?.023:.017,iron,n,low?5:8);
  }
  for(let i=0;i<=10;i++){
    const k=edge[0]+(edge[1]-edge[0])*i/10;
    rod(point(k,rail,.063),point(k,rail,.807,true),.022,iron);
    rod(point(k,rail,.076),point(k,rail,.119),.043,rim);
  }
  // The unflagged flanged lamp and flat cap are visible in the uncropped panorama.
  const H=top(x,z),at=(y,r=0,q=0)=>[x+r*Math.sin(q),H+y,z+r*Math.cos(q)];
  function shaft(h,k,d,e=d,color=iron){rod(at(h),at(k),d,color,e,low?10:16);}
  shaft(-.03,.066,.163,.155);shaft(.066,.094,.155,.086,rim);
  shaft(.09,3.42,.068,.053);shaft(2.51,2.59,.082,.072,rim);
  shaft(3.36,3.46,.11,.084,rim);shaft(3.46,3.54,.09,.145);
  for(let i=0;i<6;i++){
    const q=i*Math.PI/3;
    rod(at(.061,.122,q),at(.083,.122,q),.012,rim,.011,6);
    rod(at(3.51,.109,q),at(3.96,.286,q),.019,iron);
  }
  shaft(3.916,3.962,.257,.287,0xf2ead6);
  shaft(3.962,4.026,.362,.361);
  shaft(4.026,4.063,.367,.172,rim);
  const g=geometry(),map=paving(g);
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({
    map,bumpMap:low?null:map,bumpScale:.004,vertexColors:true,roughness:.88,side:T.DoubleSide}));
  mesh.name='Street / north landing';mesh.castShadow=mesh.receiveShadow=true;
  scene.add(mesh);
}
