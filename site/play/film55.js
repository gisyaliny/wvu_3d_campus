import * as T from './vendor/three.module.min.js';

// From light to picture, as in the UCA campus: a film-like curve with a soft toe
// and shoulder. The curve is H. Uchimura's (Gran Turismo, CEDEC 2017), written
// here from its published formula. A share of it acts on brightness alone, so
// that strong colours keep their hue instead of drifting to yellow or cyan.
export const EXPOSURE=1.12;
const film=`
vec3 film55(vec3 x){
  const float P=1.,a=1.05,m=.21,l=.32,c=1.24;
  const float l0=(P-m)*l/a,S0=m+l0,S1=m+a*l0,C=a*P/(P-S1);
  vec3 toe=1.-smoothstep(vec3(0.),vec3(m),x),top=step(vec3(S0),x);
  return m*pow(x/m,vec3(c))*toe+(m+a*(x-m))*(1.-toe-top)+(P-(P-S1)*exp(-C*(x-S0)/P))*top;
}
vec3 CustomToneMapping(vec3 color){
  const vec3 w=vec3(.2126,.7152,.0722);
  vec3 x=max(color*toneMappingExposure,vec3(0.));
  float y=max(dot(x,w),1e-5);
  vec3 c=mix(film55(x),x*(film55(vec3(y)).r/y),.3);
  y=dot(c,w);
  return clamp(y+(c-y)*.97,0.,1.);
}`;
/** Sets the curve for all that is drawn straight to the screen. */
export function installFilm(renderer){
  const line='vec3 CustomToneMapping( vec3 color ) { return color; }',chunk=T.ShaderChunk.tonemapping_pars_fragment;
  if(!chunk.includes('film55')){
    if(!chunk.includes(line))throw Error('The tone mapping chunk of three.js has changed');
    T.ShaderChunk.tonemapping_pars_fragment=chunk.replace(line,film);
  }
  renderer.toneMapping=T.CustomToneMapping;
  renderer.toneMappingExposure=EXPOSURE;
}

// Two shadow maps round the viewer, the near one sharp, the far one for trees and
// buildings up to 180 m (UCA campus, src/daylight.ts). Only the first light shines.
export function installCascades(){
  const lights=T.ShaderChunk.lights_fragment_begin;
  if(lights.includes('nearSun'))return;
  const line=lights.split('\n').find(l=>l.includes('getShadow( directionalShadowMap[ i ]'));
  if(!line)throw Error('The light chunk of three.js has changed');
  const tap=i=>`getShadow(directionalShadowMap[${i}],directionalLightShadows[${i}].shadowMapSize,directionalLightShadows[${i}].shadowIntensity,directionalLightShadows[${i}].shadowBias,directionalLightShadows[${i}].shadowRadius,vDirectionalShadowCoord[${i}])`;
  const edge=i=>`max(abs(vDirectionalShadowCoord[${i}].x-.5),abs(vDirectionalShadowCoord[${i}].y-.5))`;
  T.ShaderChunk.lights_fragment_begin=lights.replace(line,`
    #if NUM_DIR_LIGHT_SHADOWS == 2 && NUM_DIR_LIGHTS == 2
      #if UNROLLED_LOOP_INDEX == 0
        if(receiveShadow&&directLight.visible){
          float beyond=smoothstep(.39,.485,${edge(0)}),nearSun=1.,farSun=1.;
          if(beyond<1.)nearSun=${tap(0)};
          if(beyond>0.)farSun=mix(${tap(1)},1.,smoothstep(.42,.495,${edge(1)}));
          directLight.color*=mix(nearSun,farSun,beyond);
        }
      #else
        directLight.color=vec3(0.);
      #endif
    #else
      ${line}
    #endif`);
}

/** Places a light so that its shadow grid moves by whole texels. */
export function snapLight(light,at,ray,distance){
  const {camera:c,mapSize}=light.shadow,step=(c.right-c.left)/mapSize.x;
  const right=new T.Vector3().crossVectors(light.up,ray).normalize(),up=new T.Vector3().crossVectors(ray,right);
  const target=light.target.position.copy(at);
  for(const axis of [right,up]){const a=axis.dot(at);target.addScaledVector(axis,Math.round(a/step)*step-a);}
  light.position.copy(target).addScaledVector(ray,distance);
  light.updateMatrixWorld();light.target.updateMatrixWorld();
}

/** Keeps things that move out of a shadow map that is drawn only now and then. */
export function leaveOut(root,shadowCamera){
  root.traverse(o=>{
    if(!o.isMesh||o.userData.leftOut)return;
    o.userData.leftOut=true;
    let count;
    o.onBeforeShadow=(r,m,c,lens,geometry)=>{if(lens===shadowCamera){count=geometry.drawRange.count;geometry.drawRange.count=0;}};
    o.onAfterShadow=(r,m,c,lens,geometry)=>{if(lens===shadowCamera)geometry.drawRange.count=count;};
  });
}
