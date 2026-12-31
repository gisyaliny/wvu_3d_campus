import * as T from './vendor/three.module.min.js';
import {finish21} from './params/look21.js';
import {installFilm} from './film55.js';

// A depth neighbourhood is evaluated in camera metres, including when the
// chase camera shifts the projection. Empty sky, distant pixels and glass
// with no nearby opaque receiver do not acquire arbitrary contact shadows.
export function campusExposure(renderer,low){
  installFilm(renderer);
  const size=new T.Vector2(),proj=new T.Vector4();
  const target=new T.WebGLRenderTarget(1,1,{
    depthBuffer:true,stencilBuffer:false,
    type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,
    minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true,samples:low?0:4
  });
  target.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);
  const scene=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const settings={
    colour:{value:target.texture},depthField:{value:target.depthTexture},
    proj:{value:proj},pixel:{value:new T.Vector2()},clip:{value:new T.Vector2()},
    reach:{value:finish21.occlusionRadius},strength:{value:finish21.ambientStrength}
  };
  const material=new T.ShaderMaterial({
    uniforms:settings,depthWrite:false,depthTest:false,
    vertexShader:`varying vec2 sampleUV;
      void main(){sampleUV=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      varying vec2 sampleUV;
      uniform sampler2D colour,depthField;
      uniform vec4 proj;
      uniform vec2 pixel,clip;
      uniform float reach,strength;
      vec3 positionAt(vec2 uv){
        float z=texture2D(depthField,uv).r;
        float dist=clip.x*clip.y/(clip.x+(1.-z)*(clip.y-clip.x));
        return vec3((uv*2.-1.+proj.zw)*proj.xy,-1.)*dist;
      }
      float luma(vec3 rgb){return dot(rgb,vec3(.2126,.7152,.0722));}
      float occlusion(vec3 p){
        if(p.z< -82.)return 0.;
        vec2 dx=vec2(pixel.x,0.),dy=vec2(0.,pixel.y);
        vec3 l=p-positionAt(sampleUV-dx),r=positionAt(sampleUV+dx)-p;
        vec3 d=p-positionAt(sampleUV-dy),u=positionAt(sampleUV+dy)-p;
        vec3 N=cross(abs(l.z)<abs(r.z)?l:r,abs(d.z)<abs(u.z)?d:u);
        N*=inversesqrt(max(1.e-20,dot(N,N)));
        float a=0.;
        vec2 disk=min(vec2(.086),.5*reach/(-p.z*proj.xy));
        float phi=6.283185*fract(52.982*fract(dot(floor(gl_FragCoord.xy*.5),vec2(.06711,.005837))));
        vec2 dir=vec2(cos(phi),sin(phi));
        const int samples=${low?6:14};
        for(int j=0;j<samples;j++){
          float stepSize=(float(j)+.68)/float(samples);
          vec2 uv=sampleUV+disk*dir*(stepSize*stepSize+.023);
          vec3 q=positionAt(uv)-p;
          float dist=max(.001,length(q));
          float atten=1.-smoothstep(.12,reach,dist);
          a+=atten*max(0.,dot(q,N)/dist-.081)*smoothstep(.001,.012,dist);
          dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
        }
        return min(.53,a*(strength*3.4/float(samples)))*(1.-smoothstep(40.,82.,-p.z));
      }
      void main(){
        vec2 t=sampleUV;
        vec3 p=positionAt(t),c=textureLod(colour,t,0.).rgb;
        vec2 x=vec2(pixel.x,0.),y=vec2(0.,pixel.y);
        vec3 l=textureLod(colour,t-x,0.).rgb,r=textureLod(colour,t+x,0.).rgb;
        vec3 a=textureLod(colour,t+y,0.).rgb,b=textureLod(colour,t-y,0.).rgb;
        ${low?`// An edge-directed blend leaves mortar and surface grain intact.
        vec2 grad=vec2(luma(a)-luma(b),luma(l)-luma(r));
        float edge=length(grad);
        vec2 duv=.6*pixel*grad/max(.001,edge);
        vec3 blend=.5*(texture2D(colour,t+duv).rgb+texture2D(colour,t-duv).rgb);
        c=mix(c,blend,smoothstep(.06,.24,edge)*.74);`:
        `// A light unsharp mask that never leaves the range of the neighbours.
        c=clamp(c+.14*(4.*c-l-r-a-b),min(c,min(min(l,r),min(a,b))),max(c,max(max(l,r),max(a,b))));`}
        c*=1.-occlusion(p);
        // Bright things spread a little, as they do in a lens.
        vec3 veil=vec3(0.);
        for(int i=0;i<6;i++){
          float turn=1.0472*float(i)+.3;
          veil+=min(textureLod(colour,t+pixel*(i%2==0?18.:40.)*vec2(cos(turn),sin(turn)),4.5).rgb,vec3(6.));
        }
        gl_FragColor=vec4(mix(c,veil/6.,.03),1.);
        #include <tonemapping_fragment>
        vec2 off=t-.5;
        gl_FragColor.rgb*=1.-.13*smoothstep(.12,.75,1.6*dot(off,off));
        #include <colorspace_fragment>
      }`
  });
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),material);
  quad.frustumCulled=false;scene.add(quad);
  function fit(){
    renderer.getDrawingBufferSize(size);
    if(target.width!==size.x||target.height!==size.y){
      target.setSize(size.x,size.y);
      settings.pixel.value.set(1/size.x,1/size.y);
    }
  }
  // Programs depend on where they draw to. Prepare them for the target in use;
  // otherwise each one is built twice.
  present.prepare=(world,camera,quality)=>{
    if(quality==='low'){renderer.compile(world,camera);return;}
    fit();
    renderer.setRenderTarget(target);
    try{renderer.compile(world,camera);}
    finally{renderer.setRenderTarget(null);}
    renderer.compile(scene,lens);
  };
  return present;
  function present(world,camera,quality){
    if(quality==='low'){renderer.render(world,camera);return;}
    fit();
    const m=camera.projectionMatrix.elements;
    proj.set(1/m[0],1/m[5],m[8],m[9]);
    settings.clip.value.set(camera.near,camera.far);
    const previous=renderer.getRenderTarget();
    renderer.setRenderTarget(target);
    if(!renderer.autoClear)renderer.clear();
    try{renderer.render(world,camera);}
    finally{renderer.setRenderTarget(previous);}
    renderer.render(scene,lens);
  }
}
