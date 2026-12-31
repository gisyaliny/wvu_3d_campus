import * as T from './vendor/three.module.min.js';
import {paint} from './architecture.js';
import {installCascades,snapLight,leaveOut} from './film55.js';

// Zenith, lower sky, horizon, cloud, share of sunlight, fog. The fair-weather colours are those of the UCA campus.
const skies=[
  ['#2a63b4','#86b4e6','#e1e9ed',0,1,.0034],
  ['#3167b3','#8ab5e2','#dfe8ed',.12,.98,.0039],
  ['#687b8e','#b8c6d3','#d9e1e5',.91,.31,.0053],
  ['#5f7082','#a6b5c3','#b1c2cd',1,.18,.008],
  ['#36445a','#61718a','#78889d',1,.09,.011],
  ['#becad3','#cbd5d8','#d6dcd9',.85,.31,.027],
  ['#7d93ae','#bccada','#e0e6eb',.91,.52,.012],
];
// Haze for the long desktop view: the next campus stays visible in fair weather.
const haze=[.00028,.00034,.0008,.002,.0034,.027,.0042];
const noise=`
float hash(vec2 p){vec3 v=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
float noise(vec2 p){
 vec2 i=floor(p),r=fract(p);r=r*r*(3.-2.*r);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),r.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),r.x),r.y);
}
float fractal(vec2 p){
 float s=.0,f=.51;
 for(int i=0;i<5;i++){s+=f*noise(p);p=mat2(1.65,1.24,-1.24,1.65)*p+2.2;f*=.51;}
 return s;
}`;
const skiesByScene=new WeakMap();
export const skyFunction=noise+`
    uniform vec3 sky,lowSky,horizon,sunDir;
    uniform float cloud,day,shift;
    // The sky of the UCA campus (src/scene.ts): haze that warms towards the sun and
    // cumulus on a shallow shell, so that low clouds do not collapse into bands.
    vec3 skyRadiance(vec3 d){
      float h=max(0.,d.y),k=clamp(dot(sunDir,d),0.,1.),high=day*smoothstep(.12,.58,sunDir.y);
      vec3 c=mix(horizon,lowSky,mix(smoothstep(-.02,.23,h),min(1.,1.52*h/(.23+h)),high));
      c=mix(c,sky,smoothstep(.06,.85,h));
      float scatter=pow(k,7.);
      c+=high*vec3(.28,.20,.105)*scatter*(1.-.57*h);
      vec2 p=vec2(4.9,5.7)*d.xz/(h+sqrt(h*h+.089))+vec2(37.3,76.)-shift*vec2(.86,.32);
      float n=fractal(p),depth=smoothstep(.56,.81,n);
      float cover=smoothstep(.535,.655,n+.096*cloud)*smoothstep(.023,.19,h)*(.03+.97*day);
      c=mix(c,mix(vec3(1.21,1.20,1.17),horizon*vec3(.72,.77,.88),depth*(1.-.44*h)),cover);
      c+=vec3(1.,.85,.65)*(.23*scatter+.76*pow(k,300.)+3.*smoothstep(.99997,.999994,k))*day*(1.-.93*depth);
      float star=step(.9987,hash(floor(d.xz/(h+.5)*420.)))*.63;
      c+=star*(1.-day)*(1.-cover)*smoothstep(.07,.34,h);
      return mix(c,mix(horizon,sky,smoothstep(0.,.7,h))*(.86+.36*n),cloud);
    }
`;

// Bulk windows sample the same sky and horizon as the dome, but avoid
// evaluating the procedural cloud field for every pane on campus.
export function reflectDaylight(scene,material){
  const lighting=skiesByScene.get(scene);
  if(!lighting)return;
  material.onBeforeCompile=shader=>{
    const {sky,horizon,day}=lighting;
    Object.assign(shader.uniforms,{sky,horizon,day});
    Object.assign(shader.uniforms,scene.userData.paneProbe??{
      localPanePoint:{value:new T.Vector3()},localPaneWeight:{value:0},localPaneMap:{value:null}});
    shader.fragmentShader=`uniform vec3 sky,horizon,localPanePoint;
      uniform float day,localPaneWeight;
      uniform samplerCube localPaneMap;
    `+shader.fragmentShader.replace(
      '#include <opaque_fragment>',`
        vec3 eyeDirection=normalize(vViewPosition);
        vec3 skyRay=inverseTransformDirection(reflect(-eyeDirection,normal),viewMatrix);
        float glancing=pow(1.-clamp(dot(eyeDirection,normal),0.,1.),4.);
        float rise=smoothstep(-.08,.37,skyRay.y);
        vec3 daylight=mix(horizon,sky,smoothstep(.0,.76,skyRay.y));
        // Match Emory glass mirror: subtle opposite canopy & ground bounce below the horizon.
        float canopy=smoothstep(.16,-.04,skyRay.y)*smoothstep(-.34,-.08,skyRay.y);
        float dapple=.85+.15*sin(skyRay.x*29.+skyRay.z*31.);
        vec3 opposite=mix(vec3(.24,.21,.18),vec3(.14,.21,.11)*dapple,smoothstep(-.28,-.04,skyRay.y));
        vec3 envRefl=mix(daylight*vec3(.62,.81,.92),opposite,canopy*.55);
        float weight=(.032+.21*rise+.32*glancing)*day;
        outgoingLight=mix(outgoingLight,envRefl,weight);
        if(localPaneWeight>0.){
          vec3 paneW=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
          float access=1.-smoothstep(16.,34.,length(paneW.xz-localPanePoint.xz));
          float reflection=access*localPaneWeight*day;
          vec3 park=textureCube(localPaneMap,skyRay,.66).rgb;
          park=mix(park,daylight*vec3(.54,.71,.79),.72*smoothstep(.05,.52,skyRay.y));
          vec3 tint=vec3(.68,.83,.87);
          outgoingLight=mix(outgoingLight,outgoingLight*.56+tint*park*(.33+.24*glancing),reflection);
        }
        #include <opaque_fragment>`);
  };
}

// Use the same sky, cloud motion and exposure as the scene. Restrict this
// more expensive material to the two measured glass frontages.
export function reflectWeather(scene,material){
  const lighting=skiesByScene.get(scene);
  if(!lighting)return;
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,lighting);
    shader.fragmentShader=skyFunction+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 viewRay=normalize(vViewPosition);
      vec3 reflected=inverseTransformDirection(reflect(-viewRay,normal),viewMatrix);
      float grazing=pow(1.-clamp(dot(viewRay,normal),0.,1.),4.);
      float visibleSky=smoothstep(.018,.21,reflected.y);
      float skyWeight=(.17+.30*grazing)*visibleSky*day;
      #ifdef USE_AOMAP
        skyWeight*=smoothstep(.22,.94,ambientOcclusion);
      #endif
      outgoingLight=mix(outgoingLight,skyRadiance(reflected)*vec3(.79,.91,.99),skyWeight);
      #include <opaque_fragment>
    `);
  };
}
function dome(scene) {
  const material=new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    uniforms:{sky:{value:new T.Color()},lowSky:{value:new T.Color()},horizon:{value:new T.Color()},sunDir:{value:new T.Vector3()},
      cloud:{value:0},day:{value:1},shift:{value:0}},
    vertexShader:`varying vec3 ray;
    void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:skyFunction+`
    varying vec3 ray;
    void main(){
      gl_FragColor=vec4(skyRadiance(normalize(ray)),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  });
  skiesByScene.set(scene,material.uniforms);
  const sky=new T.Mesh(new T.SphereGeometry(880,48,30),material);
  sky.renderOrder=-1; scene.add(sky);
  return sky;
}

function particles(scene,low) {
  const random=(n)=>Math.random()*n;
  const count=low?620:1800;
  const coords=new Float32Array(count*3);
  for(let i=0;i<count;i++)coords.set([random(32)-16,random(21)-9,random(32)-16],i*3);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(coords,3));
  const flakes=paint(32,32,c=>{
    const fade=c.createRadialGradient(16,16,2,16,16,16);
    fade.addColorStop(0,'#fff');fade.addColorStop(1,'#ffffff00');
    c.fillStyle=fade;c.fillRect(0,0,32,32);
  });
  const snow=new T.Points(geo,new T.PointsMaterial({size:.085,map:flakes,transparent:true,depthWrite:false}));
  const drips=new T.BufferGeometry();
  const lines=new Float32Array(count*6);
  drips.setAttribute('position',new T.BufferAttribute(lines,3));
  const rain=new T.LineSegments(drips,new T.LineBasicMaterial({color:'#d6e7ff',opacity:.35,transparent:true,depthWrite:false}));
  rain.frustumCulled=snow.frustumCulled=false;
  scene.add(rain,snow);
  return (dt,weather,eye,time)=>{
    snow.visible=weather===6;rain.visible=weather===3||weather===4;
    if(!(snow.visible||rain.visible))return;
    snow.position.copy(eye);rain.position.copy(eye);
    const fall=(snow.visible?1.25:14)*dt;
    for(let i=0,j=0;i<coords.length;i+=3,j+=6){
      coords[i+1]-=fall;
      if(coords[i+1]<-9)coords[i+1]+=21;
      if(snow.visible)coords[i]+=Math.sin(i+time)*dt*.34;
      else{
        lines[j]=coords[i];lines[j+1]=coords[i+1];lines[j+2]=coords[i+2];
        lines[j+3]=coords[i]+.073;lines[j+4]=coords[i+1]-.61;lines[j+5]=coords[i+2];
      }
    }
    (snow.visible?geo:drips).attributes.position.needsUpdate=true;
  };
}

export function atmosphere(scene,world,low) {
  const sky=dome(scene), u=sky.material.uniforms;
  scene.userData.courtSky=u.sky;
  scene.userData.weatherSky=u;
  scene.userData.courtHorizon=u.horizon;
  const hemi=new T.HemisphereLight('#e1edff','#ffe1c4',1.48);
  const sun=new T.DirectionalLight('#fff0db',2.47);
  scene.add(hemi,sun,sun.target);
  sun.castShadow=true;
  sun.shadow.mapSize.setScalar(low?1024:3072);
  Object.assign(sun.shadow.camera,{left:-48,right:48,bottom:-48,top:48,near:1,far:290});
  sun.shadow.normalBias=.029;
  sun.shadow.bias=-.00016;
  installCascades();
  // Shadows beyond the near map. Drawn again after 38 m or when the sun has moved.
  const wide=low?null:new T.DirectionalLight('#ffffff',.001);
  if(wide){
    wide.castShadow=true;wide.shadow.autoUpdate=false;wide.shadow.mapSize.setScalar(2048);
    Object.assign(wide.shadow.camera,{left:-180,right:180,bottom:-180,top:180,near:1,far:640});
    wide.shadow.bias=-.00017;wide.shadow.normalBias=.08;
    scene.add(wide,wide.target);
  }
  const focus=new T.Vector3(),drawn=new T.Vector3(Infinity,0,0),drawnRay=new T.Vector3();
  let drawnSeason=-1;
  const lights=new T.Group();
  scene.add(lights);
  const glow=paint(64,64,c=>{
    const g=c.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,'#ffffef'); g.addColorStop(.14,'#ffda97cc'); g.addColorStop(.37,'#ffb94735');g.addColorStop(1,'#ffb94700');
    c.fillStyle=g;c.fillRect(0,0,64,64);
  });
  const shine=new T.SpriteMaterial({map:glow,blending:T.AdditiveBlending,depthWrite:false});
  for(const [x,z] of world.poles){
    const lamp=new T.Sprite(shine);
    lamp.position.set(x,world.heightAt(x,z)+5.25,z);lamp.scale.setScalar(4.4);
    lights.add(lamp);
  }
  const pool=new T.PointLight('#ffcc85',0,14,1.75);
  scene.add(pool);
  const precipitation=particles(scene,low);
  const dark=new T.Color('#0a1c39'),navy=new T.Color('#1e3452'),warm=new T.Color('#ff9a55');
  const white=new T.Color('#fff4de'),cloudy=new T.Color('#cadbff');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let time=0;
  return (camera,dt,setting)=>{
    const {hour,weather,season}=setting;
    const [skyTint,lowTint,fogTint,cloud,strength,density]=skies[weather];
    time+=dt;
    const theta=(hour-6)*Math.PI/12;
    const elevation=Math.sin(theta)+[.03,.16,0,-.16][season];
    const day=T.MathUtils.smoothstep(elevation,-.19,.18);
    const dusk=1-T.MathUtils.smoothstep(Math.abs(elevation),.02,.42);
    const flash=weather===4 && !reduce ? Math.pow(Math.max(0,Math.sin(time*1.47)),92)*.8:0;
    sky.position.copy(camera.position);
    sky.scale.setScalar(camera.far*.9/880);
    // +z points south. The midday sun is lower and further south in winter.
    u.sunDir.value.set(Math.cos(theta),elevation,[.59,.36,.68,.97][season]).normalize();
    u.day.value=day;
    u.sky.value.copy(dark).lerp(new T.Color(skyTint),day);
    u.lowSky.value.copy(dark).lerp(navy,.6).lerp(new T.Color(lowTint),day).lerp(warm,dusk*.4*day);
    u.horizon.value.copy(navy).lerp(new T.Color(fogTint),day).lerp(warm,dusk*.6);
    u.cloud.value=cloud; u.shift.value=reduce?0:time*.009;
    scene.fog.color.copy(u.horizon.value);
    scene.fog.density=low?density:haze[weather];
    // High above the ground the shadows are wanted on the campus below.
    focus.copy(camera.position);
    focus.y=Math.min(focus.y,world.heightAt(focus.x,focus.z)+3);
    snapLight(sun,focus,u.sunDir.value,128);
    if(wide&&(focus.distanceToSquared(drawn)>38*38||u.sunDir.value.distanceToSquared(drawnRay)>1e-4||season!==drawnSeason)){
      drawn.copy(focus);drawnRay.copy(u.sunDir.value);drawnSeason=season;
      const still=scene.userData.still;
      if(still)for(const o of scene.children)if(!still.has(o)&&!o.name.startsWith('PRT'))leaveOut(o,wide.shadow.camera);
      snapLight(wide,focus,u.sunDir.value,320);
      wide.shadow.needsUpdate=true;
    }
    sun.color.copy(white).lerp(warm,dusk);
    sun.intensity=(4.05-1.*dusk)*strength*T.MathUtils.smoothstep(elevation,-.04,.42);
    hemi.intensity=1.+day*(.24+(1-strength)*1.05)+flash;
    hemi.color.copy(cloudy).lerp(white,.17*day).lerp(warm,dusk*.22);
    hemi.groundColor.set(day<.4?'#537396':'#cfbba3');
    lights.visible=day<.84;shine.opacity=1-day;
    if(lights.visible){
      let d=Infinity;
      lights.children.forEach(l=>{const m=camera.position.distanceToSquared(l.position);if(m<d){d=m;pool.position.copy(l.position);}});
    }
    pool.intensity=(1-day)*49;
    precipitation(dt,camera.userData.covered?0:weather,camera.position,time);
    return 1-day;
  };
}
