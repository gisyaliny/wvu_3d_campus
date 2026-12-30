import * as T from './vendor/three.module.min.js';
import {courtProbe} from './params/look21.js';
import {skyFunction} from './atmosphere.js';
import {skyAccess} from './shelter22.js';

// Stable macro variation in world metres, independent of building texture seams.
// Use the original UCA scans for fine relief. No Street View imagery is sampled.
export function surfaceWeather(scene,material,kind,wet){
  const brick=kind==='brick';
  const prev=material.onBeforeCompile;
  material.customProgramCacheKey=()=> 'wvu22-'+kind+'-'+!!scene.userData.facadeField;
  material.onBeforeCompile=(s,renderer)=>{
    prev.call(material,s,renderer);
    s.uniforms.rainFilm=wet;
    s.vertexShader='varying vec3 surveyXYZ;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nsurveyXYZ=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader=`
      varying vec3 surveyXYZ;
      uniform float rainFilm;
      float pattern21(vec2 p){
        vec3 q=fract(vec3(p.xyx)*vec3(.1041,.1272,.0979));
        q+=dot(q,q.zxy+31.7);
        return fract(q.x*(q.y+q.z));
      }
      float cloud21(vec2 p){
        vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(pattern21(a),pattern21(a+vec2(1.,0.)),f.x),
                   mix(pattern21(a+vec2(0.,1.)),pattern21(a+1.),f.x),f.y);
      }
    `+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 surface=vec2(surveyXYZ.x+surveyXYZ.z*.713,surveyXYZ.y+surveyXYZ.z*.049);
      float mottled=cloud21(surface*.36)-.5;
      float stain=cloud21(surface*vec2(2.1,.29));
      float patina=(cloud21(surface*vec2(7.7,1.3))-.5)*stain;
      float pores=cloud21(surface*37.)-.5;
      float fade21=1.-smoothstep(17.,92.,length(vViewPosition));
      diffuseColor.rgb*=1.+.14*mottled+fade21*(.135*patina+pores*.076);
      ${brick?`
        float mortar=smoothstep(.12,.33,min(diffuseColor.g,diffuseColor.b)*1.4);
        diffuseColor.rgb=mix(diffuseColor.rgb*vec3(1.015,1.07,1.14),
            diffuseColor.rgb*vec3(1.,1.05,1.12)+vec3(.09,.092,.095),mortar*fade21);
      `:''}
      diffuseColor.rgb*=1.-rainFilm*(.12+.09*stain);
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(roughnessFactor+mottled*.056+patina*.14,.64,.97)-.17*rainFilm;
    `);
    skyAccess(s,scene.userData.facadeField);
  };
}

// One local radiance sample, shared by every Brooks vestibule pane. Capture the
// actual rendered buildings, trees and bank, never the UI or private photos.
export function courtReflection(scene,renderer,low){
  const panes=scene.getObjectByName('Architecture / brooksGlass');
  if(!panes)return ()=>{};
  const m=panes.material;
  const anchor=new T.Vector3(courtProbe.x,courtProbe.y,courtProbe.z);
  const map=new T.WebGLCubeRenderTarget(low?96:courtProbe.resolution,{
    generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter
  });
  const cube=new T.CubeCamera(1.35,440,map);
  cube.position.copy(anchor);
  const uniform={value:map.texture},active={value:0};
  const other={value:null};
  scene.userData.paneProbe={localPaneMap:other,localPaneWeight:{value:0},localPanePoint:{value:anchor}};
  let previous='';
  m.customProgramCacheKey=()=> 'Brooks-court22';
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,scene.userData.weatherSky);
    s.uniforms.courtLight=uniform;s.uniforms.hasCourt=active;
    s.vertexShader='varying float panelY;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\npanelY=position.y;');
    s.fragmentShader=skyFunction+'varying float panelY;uniform samplerCube courtLight;uniform float hasCourt;\n'+s.fragmentShader.replace(
      '#include <opaque_fragment>',`
        vec3 v=normalize(vViewPosition);
        vec3 ray=inverseTransformDirection(reflect(-v,normal),viewMatrix);
        float f=pow(1.-abs(dot(v,normal)),4.);
        vec3 sampleSky=textureCube(courtLight,ray,.44).rgb;
        // The upper tower sees daylight above the entrance canopy, while
        // the lower probe sees the soffit. Blend into the actual sky colours.
        // The tower clears the entrance roof. Sample the moving cloud field
        // directly, leaving the real courtyard visible below the horizon.
        float upper=smoothstep(${courtProbe.upperStart},${courtProbe.upperEnd},panelY);
        float openRay=smoothstep(.015,.31,ray.y);
        vec3 clouds=skyRadiance(ray);
        sampleSky=mix(sampleSky,clouds,openRay*mix(.13,${courtProbe.skyMix},upper));
        float transparency=${courtProbe.glassOpacity}+.25*f;
        vec3 glassTint=mix(vec3(.68,.85,.89),vec3(.49,.66,.73),upper);
        vec3 fallback=mix(outgoingLight*.32,clouds*glassTint,.43*openRay+.14);
        outgoingLight=mix(fallback,sampleSky*glassTint,(.85+.13*f)*hasCourt);
        diffuseColor.a=mix(.34,transparency+.15*openRay+.05*upper,hasCourt);
        #include <opaque_fragment>
      `);
  };
  return (eye,setting)=>{
    const enabled=setting.quality!=='low'&&eye.distanceToSquared(anchor)<courtProbe.radius**2;
    active.value=enabled?1:0;
    const weight=scene.userData.paneProbe.localPaneWeight;
    weight.value=enabled?1-T.MathUtils.smoothstep(eye.distanceTo(anchor),55,courtProbe.radius):0;
    if(!enabled)return;
    const key=[Math.floor(setting.hour*2),setting.weather,setting.season].join('/');
    if(previous===key)return;
    const shadow=renderer.shadowMap,auto=shadow.autoUpdate,clear=renderer.autoClear;
    const visible=panes.visible;
    panes.visible=false;shadow.autoUpdate=false;renderer.autoClear=true;
    // A render target may never be sampled while it is attached to the FBO.
    const gain=weight.value;other.value=null;weight.value=0;
    try{
      cube.update(renderer,scene);
      previous=key;
    }finally{
      other.value=map.texture;weight.value=gain;
      panes.visible=visible;shadow.autoUpdate=auto;renderer.autoClear=clear;
    }
  };
}
