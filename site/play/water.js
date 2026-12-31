// River and pond surface. Waves are a tiled slope field, and the banks are
// reflected by marching one low-resolution height map, so the scene is drawn once.
import * as T from './vendor/three.module.min.js';

const CELL=8,REACH=40;                                 // map cell and shore range, metres
// Slopes of a sum of whole-number waves, so the tile repeats without a seam.
export function waveField(size=256,modes=26,seed=97){
  const rand=()=>(seed=seed*16807%2147483647)/2147483647,slope=new Float32Array(size*size*2);
  for(let m=0;m<modes;m++){
    const k=2+17*rand()**1.6,a=(rand()-.5)*2.5,i=Math.round(k*Math.sin(a)),j=Math.round(k*Math.cos(a))||1;
    const phase=rand()*6.283,l=Math.hypot(i,j),power=1/l**.35;
    for(let y=0,n=0;y<size;y++)for(let x=0;x<size;x++,n+=2){
      const s=power*Math.cos(6.283185307*(i*x+j*y)/size+phase);
      slope[n]+=s*i/l;slope[n+1]+=s*j/l;
    }
  }
  let sum=0;for(const v of slope)sum+=v*v;
  const gain=.2/Math.sqrt(sum/slope.length),out=new Uint8Array(size*size*4);
  for(let n=0;n<size*size;n++)for(let k=0;k<2;k++)out[n*4+k]=Math.max(0,Math.min(255,Math.round(127.5+127.5*slope[n*2+k]*gain)));
  return out;
}

// Per cell: height of whatever stands there above the river, tree, building, distance to land.
export function bankMap(data){
  const {terrain:{cols,rows,heights},x0,z0,waterLevel:level}=data,step=CELL/4;
  const w=Math.ceil(cols/step),h=Math.ceil(rows/step),out=new Uint8Array(w*h*4);
  const byte=v=>Math.max(0,Math.min(255,Math.round(v)));
  const far=new Float32Array(w*h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const y=heights[Math.min(rows-1,j*step)*cols+Math.min(cols-1,i*step)]-level,n=j*w+i;
    out[n*4]=byte(y);far[n]=y>.3?0:REACH;
  }
  const raise=(i,j,top,kind)=>{
    if(i<0||j<0||i>=w||j>=h)return;
    const n=(j*w+i)*4,v=byte(top-level);
    if(v>out[n]){out[n]=v;out[n+kind]=255;out[n+3-kind]=0;}
  };
  for(const [x,z,tall] of data.trees){
    const i=Math.round((x-x0)/CELL),j=Math.round((z-z0)/CELL);
    if(i<0||j<0||i>=w||j>=h)continue;
    raise(i,j,heights[Math.min(rows-1,j*step)*cols+Math.min(cols-1,i*step)]+tall,1);
  }
  for(const {ring,base,height} of data.buildings){
    const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
    for(let j=Math.floor((Math.min(...zs)-z0)/CELL);j<=(Math.max(...zs)-z0)/CELL;j++)
      for(let i=Math.floor((Math.min(...xs)-x0)/CELL);i<=(Math.max(...xs)-x0)/CELL;i++){
        const x=x0+i*CELL,z=z0+j*CELL;let inside=false;
        for(let a=0,b=ring.length-1;a<ring.length;b=a++){
          const [px,pz]=ring[a],[qx,qz]=ring[b];
          if(pz>z!==qz>z&&x<(qx-px)*(z-pz)/(qz-pz)+px)inside=!inside;
        }
        if(inside)raise(i,j,base+height,2);
      }
  }
  // Two-pass chamfer distance.
  const relax=(n,m,d)=>{if(far[m]+d<far[n])far[n]=far[m]+d;};
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const n=j*w+i;if(i)relax(n,n-1,CELL);if(j){relax(n,n-w,CELL);if(i)relax(n,n-w-1,CELL*1.414);if(i<w-1)relax(n,n-w+1,CELL*1.414);}
  }
  for(let j=h-1;j>=0;j--)for(let i=w-1;i>=0;i--){
    const n=j*w+i;if(i<w-1)relax(n,n+1,CELL);if(j<h-1){relax(n,n+w,CELL);if(i<w-1)relax(n,n+w+1,CELL*1.414);if(i)relax(n,n+w-1,CELL*1.414);}
    out[n*4+3]=byte(255*far[n]/REACH);
  }
  return {out,w,h};
}

// The mapped outline stops short of the bank in places. Carry the flat surface
// outwards and let the terrain cut the shoreline.
export function shoreRibbon(ring,width,inside=()=>true){
  const p=[],side=Math.sign(ring.reduce((s,[a,b],i)=>{const [c,d]=ring[(i+1)%ring.length];return s+a*d-c*b;},0));
  ring.forEach(([a,b],i)=>{
    const [c,d]=ring[(i+1)%ring.length],l=Math.hypot(c-a,d-b);
    if(!l||!inside(a,b)&&!inside(c,d))return;
    const u=side*(d-b)/l*width,v=-side*(c-a)/l*width;
    for(const [x,z] of [[a+u,b+v],[a,b],[c+u,d+v],[c+u,d+v],[a,b],[c,d]])p.push(x,0,z);
    for(let k=0;k<8;k++)for(const [r,q] of [[0,0],[width,k+1],[width,k]])
      p.push(a+r*Math.cos(q*Math.PI/4),0,b+r*Math.sin(q*Math.PI/4));
  });
  return p;
}

const leaves=['#5c7a3a','#3f5f2c','#8a6430','#6d6054'];
export function buildWater(scene,data,world,low){
  const texture=(bytes,w,h,wrap)=>{
    const t=new T.DataTexture(bytes,w,h);
    t.magFilter=T.LinearFilter;t.minFilter=wrap?T.LinearMipmapLinearFilter:T.LinearFilter;
    if(wrap){t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.anisotropy=low?2:8;}
    t.needsUpdate=true;return t;
  };
  const {out,w,h}=bankMap(data),size=256;
  const sky=scene.userData.weatherSky;
  const uniforms={
    ...sky,waves:{value:texture(waveField(size),size,size,true)},banks:{value:texture(out,w,h)},
    area:{value:new T.Vector4(data.x0-CELL/2,data.z0-CELL/2,1/(w*CELL),1/(h*CELL))},
    level:{value:data.waterLevel},time:{value:0},leaf:{value:new T.Color(leaves[2])},wet:{value:0},
    haze:{value:0},mist:{value:new T.Color()}
  };
  const material=new T.ShaderMaterial({uniforms,side:T.DoubleSide,
    vertexShader:`varying vec3 at;
      void main(){vec4 p=modelMatrix*vec4(position,1.);at=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`
      varying vec3 at;
      uniform sampler2D waves,banks;
      uniform vec4 area;
      uniform vec3 sky,horizon,sunDir,leaf,mist;
      uniform float cloud,day,level,time,haze,wet;
      vec2 slopeAt(vec2 p,float size,vec2 drift){return texture2D(waves,(p-drift*time)/size).rg*2.-1.;}
      vec4 bank(vec2 p){return textureLod(banks,(p-area.xy)*area.zw,0.);}
      vec3 air(vec3 d){
        float y=max(0.,d.y);
        vec3 c=mix(horizon,sky,smoothstep(0.,.63,pow(y,.62)));
        return mix(c,mix(horizon,vec3(1.,.985,.965),day)*.86,cloud*.55*smoothstep(0.,.2,y));
      }
      void main(){
        vec3 view=at-cameraPosition;float range=length(view);view/=range;
        vec2 p=at.xz;
        float shore=bank(p).a;
        // Long swell, wind waves and ripples. The pool drifts north slowly.
        vec2 s=.018*slopeAt(p,61.,vec2(.12,-.5))+.05*slopeAt(p.yx,19.,vec2(-.45,.2))+
          (.1+.1*wet)*slopeAt(p*mat2(.8,.6,-.6,.8),5.3,vec2(.25,-.6));
        // Slicks of calmer water, and shelter below the banks.
        float calm=slopeAt(p,430.,vec2(.1,-.3)).x;
        s*=mix(.45,1.,smoothstep(-.25,.3,calm))*mix(.5,1.,shore);
        vec3 n=normalize(vec3(-s.x,1.,-s.y));
        float facing=max(dot(-view,n),.02),f=.02+.98*pow(1.-facing,5.);
        vec3 r=reflect(view,n);r.y=max(r.y,.012);r=normalize(r);
        vec3 seen=air(r);
        float light=.06+.94*day;
        // Walk along the reflected ray until a bank, a tree or a wall is in the way.
        float t=6.*(1.+.24*slopeAt(p,3.7,vec2(.2,-.4)).x),last=0.,flat2=length(r.xz);
        // Looking down, the mirror is too weak to show a bank.
        if(f>.03)for(int i=0;i<${low?9:20};i++){
          if(r.y*t>150.)break;
          vec2 q=p+r.xz*t;
          vec4 b=bank(q);
          float over=b.r*255.+level-(at.y+r.y*t);
          if(over>0.&&b.r>.006){
            float a=mix(last,t,.5);
            float shade=.62+.38*slopeAt(q,23.,vec2(0.)).x+.25*smoothstep(0.,14.,b.r*255.-over);
            vec3 land=mix(vec3(.10,.12,.06),leaf*.62*shade,max(b.g,smoothstep(.02,.09,b.r)*.75));
            land=mix(land,vec3(.24,.13,.095),b.b*.8)*light;
            float away=a*flat2;
            seen=mix(seen,mix(land,mist,1.-exp(-haze*haze*away*away*2.)),smoothstep(0.,2.5+.045*t,over));
            if(over>2.5+.045*t)break;
          }
          last=t;t*=${low?'1.62':'1.27'};
        }
        // Silty green water, browner where the bed is near.
        vec3 body=mix(vec3(.080,.080,.052),vec3(.028,.046,.034),smoothstep(0.,.3,shore))*light;
        vec3 c=mix(body,seen,f);
        float glint=pow(max(dot(r,sunDir),0.),240.)*(1.-cloud*.85)*day*step(0.,sunDir.y);
        c+=vec3(1.,.86,.62)*glint*1.6;
        c=mix(mist,c,exp(-haze*haze*range*range));
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
  const {x0,z0,width,depth}=data,edge=CELL*2;
  const inside=(x,z)=>x>x0+edge&&z>z0+edge&&x<x0+width-edge&&z<z0+depth-edge;
  for(const ring of data.water){
    const river=ring.length>100||Math.abs(world.heightAt(...ring[0])-data.waterLevel)<1;
    const y=data.pondLevels?.get(ring)??(river?data.waterLevel+.24:world.heightAt(...ring[0])+.07);
    const shape=new T.ShapeGeometry(new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z)))).rotateX(-Math.PI/2);
    const parts=[shape];
    if(river){
      const skirt=new T.BufferGeometry();
      skirt.setAttribute('position',new T.Float32BufferAttribute(shoreRibbon(ring,24,inside),3));
      parts.push(skirt);
    }
    for(const geometry of parts){
      const mesh=new T.Mesh(geometry,material);
      mesh.name=river?'River':'Pond';mesh.position.y=y;scene.add(mesh);
    }
  }
  const still=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  return (season,weather)=>{
    if(!still)uniforms.time.value=performance.now()/1000%7200;
    uniforms.leaf.value.set(leaves[season]);uniforms.wet.value=weather;
    uniforms.haze.value=scene.fog.density;uniforms.mist.value.copy(scene.fog.color);
  };
}
