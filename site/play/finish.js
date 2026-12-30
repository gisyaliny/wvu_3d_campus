import * as T from './vendor/three.module.min.js';
// Check the actual receiver positions before applying secondary lightmap UVs.
// A later geometry edit must never transfer an old shadow to another window.
export function geometryKey(g){
  let hash=2166136261;
  for(const v of g.attributes.position.array)hash=Math.imul(hash^Math.round(v*1000),16777619);
  return hash>>>0;
}


export function applyBake(library,key,g,material){
  const row=library?.finish?.receivers[key];
  if(!row)return;
  if(geometryKey(g)!==row.hash){
    console.warn('Stale lightmap for '+key+'; rebuild the finish packet');
    return;
  }
  const uv=new Uint16Array(Uint8Array.from(atob(row.uv),c=>c.charCodeAt(0)).buffer);
  if(uv.length!==2*g.attributes.position.count)throw Error('Missing secondary UVs for '+key);
  g.setAttribute('uv1',new T.BufferAttribute(uv,2,true));
  const map=library.texture(row.site);
  // UCA's second UV channel is unrelated to the first material's repeats.
  // Avoid pulling black texels from other islands in the low mip levels.
  map.channel=1;map.generateMipmaps=false;map.minFilter=T.LinearFilter;
  map.wrapS=map.wrapT=T.ClampToEdgeWrapping;
  material.aoMap=map;material.aoMapIntensity=.84;
}

const shadeGLSL=`
  uniform sampler2D beamAO;
  float tileWeight(vec2 uv){
    vec2 edge=min(uv,1.-uv);
    return smoothstep(.0,.032,min(edge.x,edge.y));
  }
  float guidewayShade(vec2 location){
    vec2 uv=(location-vec2(-132.,0.))/vec2(128.,320.)+.5;
    return .86*tileWeight(uv)*(1.-texture2D(beamAO,uv,1.7).r);
  }
`;

// The verge mesh sits just above the terrain. Project the identical field
// from both surfaces so the shadow doesn't end at the road edge.
export function shadeVerge(mat,library){
  if(!library?.finish)return;
  mat.onBeforeCompile=s=>{
    s.uniforms.beamAO={value:library.texture('bridgeShade')};
    const coords='varying vec2 vVergeLocation;\n';
    s.vertexShader=coords+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vVergeLocation=position.xz;');
    s.fragmentShader=coords+shadeGLSL+s.fragmentShader.replace('#include <aomap_fragment>',`
      #include <aomap_fragment>
      reflectedLight.indirectDiffuse*=1.-guidewayShade(vVergeLocation);
    `);
  };
}

export function groundFinish(s,library){
  if(!library?.finish)return;
  const {tiles}=library.finish;
  const tile=id=>new T.Vector2(...tiles.find(t=>t.id===id).origin);
  Object.assign(s.uniforms,{
    contactA:{value:library.texture('downtown')},contactB:{value:library.texture('evansdale')},
    originA:{value:tile('downtown')},originB:{value:tile('evansdale')},
    beamAO:{value:library.texture('bridgeShade')},grassBlade:{value:library.texture('blades')},
  });
  s.fragmentShader=shadeGLSL+`
    uniform sampler2D contactA,contactB,grassBlade;
    uniform vec2 originA,originB;
  `+s.fragmentShader.replace('#include <normal_fragment_begin>',`
    // North-up contact maps. R/B are near and broad building occlusion,
    // G is the paving field. Restrict wear to the lawn side of the joint.
    vec2 ca=(location-originA)/vec2(384.,576.),cb=(location-originB)/vec2(384.,576.);
    vec3 contact=texture2D(contactA,ca).rgb*tileWeight(ca)+texture2D(contactB,cb).rgb*tileWeight(cb);
    float covered=guidewayShade(location);
    float tufts=texture2D(grassBlade,location/2.56).r;
    float edgeWear=smoothstep(.025,.61,contact.g)*green;
    diffuseColor.rgb*=1.+(tufts-.49)*.79*green*(1.-snow);
    diffuseColor.rgb*=mix(vec3(1.),vec3(1.19,.89,.7),edgeWear*(1.-snow));
    #include <normal_fragment_begin>
  `).replace('#include <aomap_fragment>',`
    #include <aomap_fragment>
    float shelter=clamp(1.-covered-.41*contact.r-.38*contact.b,.20,1.);
    reflectedLight.indirectDiffuse*=shelter;
  `);
}
