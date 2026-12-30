import * as T from './vendor/three.module.min.js';
import {shelter22 as settings} from './params/look21.js';

// One reusable top elevation per occupied cell; no dependence on the
// current drawing tier. Scan pairs, not bounding boxes, to keep courts open.
export function roofField(buildings){
  const {margin,step}=settings;
  const valid=buildings.filter(b=>Number.isFinite(b.base+b.height)&&b.ring?.length>=3);
  if(!valid.length)return null;
  const bounds=new T.Box2(),pt=new T.Vector2();
  for(const b of valid)for(const [x,z] of b.ring)bounds.expandByPoint(pt.set(x,z));
  bounds.expandByScalar(margin);
  const {x:x0,y:z0}=bounds.min;
  const pitch=Math.max(step,Math.ceil(Math.max(bounds.max.x-x0,bounds.max.y-z0)/2048));
  const nx=Math.ceil((bounds.max.x-x0)/pitch),nz=Math.ceil((bounds.max.y-z0)/pitch);
  const heights=new Float32Array(nx*nz).fill(-1000);
  const crossings=[];
  for(const {base,height,ring} of valid){
    let lo=Infinity,hi=-Infinity;
    for(const [,z] of ring){lo=Math.min(lo,z);hi=Math.max(hi,z)}
    for(let j=Math.ceil((lo-z0)/pitch-.5);j<(hi-z0)/pitch-.5;j++){
      const z=z0+(j+.5)*pitch;crossings.length=0;
      for(let i=0;i<ring.length;i++){
        const [a,b]=ring[i],[c,d]=ring[(i+1)%ring.length];
        if((b<=z)!==(d<=z))crossings.push((a+(z-b)*(c-a)/(d-b)-x0)/pitch-.5);
      }
      crossings.sort((a,b)=>a-b);
      for(let k=0;k+1<crossings.length;k+=2)
        for(let i=Math.ceil(crossings[k]);i<crossings[k+1];i++)
          heights[j*nx+i]=Math.max(heights[j*nx+i],base+height);
    }
  }
  const map=new T.DataTexture(heights,nx,nz,T.RedFormat,T.FloatType);
  map.minFilter=map.magFilter=T.NearestFilter;map.generateMipmaps=false;map.needsUpdate=true;
  return {map,bounds:new T.Vector4(x0,z0,1/(nx*pitch),1/(nz*pitch)),pitch};
}

export function skyAccess(program,field){
  if(!field)return;
  const [a,b,c]=settings.reach;
  program.uniforms.campusHeights={value:field.map};
  program.uniforms.campusGrid={value:field.bounds};
  program.fragmentShader=`
    uniform sampler2D campusHeights;
    uniform vec4 campusGrid;
    float horizon22(vec3 p,vec2 dir,float dist){
      vec2 uv=(p.xz+dir*dist-campusGrid.xy)*campusGrid.zw;
      float rise=max(0.,texture2D(campusHeights,uv).r-p.y);
      return rise*inversesqrt(rise*rise+dist*dist);
    }
  `+program.fragmentShader.replace('#include <aomap_fragment>',`
    #include <aomap_fragment>
    vec3 n22=inverseTransformDirection(normal,viewMatrix);
    float range22=1.-smoothstep(55.,175.,length(vViewPosition));
    if(range22>0. && abs(n22.y)<.64){
      vec2 axis22=normalize(n22.xz);
      vec2 side22=vec2(-axis22.y,axis22.x);
      float nearby=horizon22(surveyXYZ,axis22,${a.toFixed(1)});
      float opposite=max(horizon22(surveyXYZ,axis22,${b.toFixed(1)}),
                         horizon22(surveyXYZ,axis22,${c.toFixed(1)}));
      float flank=horizon22(surveyXYZ,.7*(axis22+side22),${b.toFixed(1)})+
                  horizon22(surveyXYZ,.7*(axis22-side22),${b.toFixed(1)});
      float blocked=range22*(.54*max(nearby,opposite)+.23*flank);
      reflectedLight.indirectDiffuse*=vec3(1.-blocked*${settings.strength})+
                   blocked*${settings.bounce}*vec3(1.,.71,.42);
    }
  `);
}
