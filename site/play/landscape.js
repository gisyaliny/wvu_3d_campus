import * as T from './vendor/three.module.min.js';
import {bridgeCoordinates,westover} from './params/bridges.js';
import {creekLayer} from './params/creek-bridges.js';
import {east,south} from './params/brooks-walk.js';
import {courtLawn} from './params/brooks-court.js';
import {slope as seatBank} from './params/bench23.js';
import {onJunction} from './params/brooks-plaza24.js';
import {groundFinish} from './finish.js';
import {entranceTrees} from './params/campus.js';
import {paint} from './architecture.js';
import {terrainPatches,regionalSurface,localStreets} from './city.js';

function randomStream(initial) {
  let state=initial;
  return ()=>(state=state*16807%2147483647)/2147483647;
}

const groundMaps=new WeakMap();
export function groundTexture(image) {
  if(groundMaps.has(image))return groundMaps.get(image);
  const texture=new T.Texture(image);
  groundMaps.set(image,texture);
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.anisotropy=4;
  texture.needsUpdate=true;
  return texture;
}

export function landscape(scene,data,world,mosaic,textures,low) {
  const {width,depth,terrain,waterLevel,water}=data;
  const surface=regionalSurface(data);
  const streets=localStreets(data,low);
  const uniforms={
    bounds:{value:new T.Vector4(data.x0,data.z0+depth,width,depth)},
    streetDetail:{value:streets.texture},streetCenter:{value:streets.center},streetSpan:{value:streets.span},
    downtown:{value:mosaic},
    turf:{value:groundTexture(textures.ground_green)},
    paving:{value:groundTexture(textures.ground_sidewalk)},
    road:{value:groundTexture(textures.ground_roadway)},
    pavementHeight:{value:textures.library?.texture('sidewalk',false,true)},
    asphaltHeight:{value:textures.library?.texture('roadway',false,true)},
    snow:{value:0}, wet:{value:0}, meadow:{value:new T.Color('#729449')},
  };
  const mat=new T.MeshLambertMaterial({map:surface});
  // The coarse survey chooses a material. Close up, tile diffuse maps in metric space.
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,uniforms);
    s.fragmentShader=`uniform sampler2D turf,paving,road,downtown,streetDetail;
      uniform vec2 streetCenter;
      uniform float streetSpan;
      uniform vec4 bounds;
      uniform float snow,wet;
      uniform vec3 meadow;
    `+s.fragmentShader.replace('#include <map_fragment>',`
      vec3 land=texture2D(map,vMapUv).rgb;
      vec2 location=bounds.xy+vMapUv*vec2(bounds.z,-bounds.w);
      vec2 tile=(location-streetCenter)*vec2(1.,-1.)/streetSpan;
      vec4 marking=texture2D(streetDetail,tile+.5);
      float border=max(abs(tile.x),abs(tile.y));
      vec2 p=vec2(location.x+450.,350.-location.y);
      vec2 central=p/vec2(900.,700.);
      vec2 edge=min(central,1.-central)*vec2(900.,700.);
      land=mix(land,texture2D(downtown,central).rgb,smoothstep(0.,5.,min(edge.x,edge.y)));
      land=mix(land,marking.rgb,marking.a*(1.-smoothstep(.30,.48,border)));
      float green=smoothstep(.012,.094,land.g-land.r);
      float light=clamp(land.g*1.97,.4,1.);
      float t=texture2D(turf,p*.32).g;
      float t2=texture2D(turf,mat2(.8,.6,-.6,.8)*p*.046).g;
      vec3 lawn=meadow*max(.22,(-.32+t*1.82+t2*.76))*light;
      // Blend dry tips with cooler low patches using the second scan's scale.
      lawn*=mix(vec3(.78,.89,.96),vec3(1.21,1.03,.79),smoothstep(.31,.62,t2));
      vec3 dirt=(land*vec3(.75,.79,.87))*(.43+texture2D(paving,p*.42).rgb*1.06);
      vec3 street=land*(.46+texture2D(road,p*.3).rgb*1.45);
      vec3 albedo=mix(street,dirt,smoothstep(.15,.28,land.r));
      albedo=mix(albedo,lawn,green);
      float stream=smoothstep(.15,.31,land.b-land.r)*smoothstep(.055,.14,land.b-land.g);
      float ripple=sin(p.x*2.2+p.y*5.8+t2*13.);
      albedo=mix(albedo,vec3(.059,.227,.305)+.018*ripple,stream);
      albedo=mix(albedo,vec3(.82,.88,.96)*(.74+.32*t),snow*mix(.33,.94,green));
      diffuseColor.rgb*=albedo*(1.-.3*wet);
    `);
    groundFinish(s,textures.library);
    if(textures.library&&!low){
      // Both scans share the corresponding diffuse UVs. Derive a local slope in
      // metres without displacing the road or introducing bumps on painted edges.
      s.fragmentShader='uniform sampler2D pavementHeight,asphaltHeight;\n'+
        s.fragmentShader.replace('#include <normal_fragment_maps>',`
          #include <normal_fragment_maps>
          float asphalt=texture2D(asphaltHeight,p*.3).r;
          float tileHeight=texture2D(pavementHeight,p*.42).r;
          vec2 dh=mix(.011*vec2(dFdx(asphalt),dFdy(asphalt)),
                      .014*vec2(dFdx(tileHeight),dFdy(tileHeight)),smoothstep(.15,.28,land.r));
          vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
          vec3 du=cross(dy,normal),dv=cross(normal,dx);
          float determinant=dot(dx,du);
          float closeEnough=1.-smoothstep(10.,43.,length(vViewPosition));
          vec3 slope=(dh.x*du+dh.y*dv)*sign(determinant)/max(abs(determinant),1.e-7);
          normal=normalize(normal-slope*closeEnough*(1.-max(green,stream))*(1.-snow));
        `);
    }
  };
  terrainPatches(scene,data,mat,low?56:112);
  for(const ring of water) {
    const shape=new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z)));
    const river=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshPhongMaterial({color:0x46899c,specular:0x82d1e6}));
    river.rotation.x=-Math.PI/2; river.position.y=ring.length>100?waterLevel+.24:world.heightAt(...ring[0])+.07;
    if(data.pondLevels?.has(ring)) river.position.y=data.pondLevels.get(ring);
    scene.add(river);
  }
  const blades=grass(scene,world,mosaic,low,surface,data);
  return (eye,season,snow,wet,quality)=>{
    streets.update(eye);
    uniforms.snow.value=snow;
    uniforms.wet.value=wet;
    const tint=['#67a040','#548337','#708a37','#a29269'][season];
    uniforms.meadow.value.set(tint);
    blades(eye,tint,snow,quality);
  };
}

// Reuse one patch of lawn around the viewer. Sampling the same classified surface
// keeps the tufts out of the pavement, even when the camera leaves the quad.
function grass(scene,world,map,low,surface,area){
  // Read back only the current neighbourhood. A 256 m window spans many
  // patch shifts, and the regional mask is first needed at the Downtown edge.
  function sampler(source,x0,z0,scale,span){
    const size=256*scale;
    const buffer=document.createElement('canvas');
    buffer.width=buffer.height=size;
    const ctx=buffer.getContext('2d',{willReadFrequently:true});
    let data,left,top;
    return (x,z)=>{
      const u=Math.floor((x-x0)*scale), v=Math.floor((z-z0)*scale);
      if(!data||u<left||u>=left+size||v<top||v>=top+size){
        left=u-size/2;top=v-size/2;
        ctx.clearRect(0,0,size,size);
        const ratio=source.width/(span*scale);
        ctx.drawImage(source,left*ratio,top*ratio,size*ratio,size*ratio,0,0,size,size);
        data=ctx.getImageData(0,0,size,size).data;
      }
      const q=((v-top)*size+(u-left))*4;
      return data[q+1]>data[q]+13&&data[q+1]>data[q+2];
    };
  }
  const downtown=sampler(map.image,-450,-350,2,900);
  const regional=sampler(surface.image,area.x0,area.z0,.5,area.width);
  const rng=randomStream(349);
  const pos=[],colors=[],normals=[];
  for(let j=0;j<(low?18:38);j++){
    const x=rng()-.5, z=rng()-.5, a=rng()*Math.PI;
    const w=.012+.012*rng(),dx=w*Math.cos(a),dz=w*Math.sin(a),h=.47+.77*rng();
    const lit=.75+.93*rng();
    pos.push(x-dx,-.55,z-dz,x+dx,-.55,z+dz,x+(rng()-.5)*.13,h-.35,z+.03);
    colors.push(.37,.42,.29, .47,.59,.35, lit*1.5,lit*1.28,lit*.83);
    normals.push(0,1,0,0,1,0,0,1,0);
  }
  const tuft=new T.BufferGeometry();
  tuft.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  tuft.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  tuft.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const count=low?2500:11500;
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',
    '#include <normal_fragment_begin>\n normal=normalize(mat3(viewMatrix)*vec3(0.,1.,0.));');};
  const patch=new T.InstancedMesh(tuft,mat,count);
  patch.receiveShadow=true;patch.frustumCulled=false;
  scene.add(patch);
  const o=new T.Object3D(), color=new T.Color();
  let cx,cz;
  return (eye,tint,snow,quality)=>{
    patch.visible=quality!=='low' && snow<.65;
    if(!patch.visible)return;
    mat.color.set(tint).multiplyScalar(1.09);
    const x0=Math.round(eye.x/4)*4,z0=Math.round(eye.z/4)*4;
    if(x0===cx&&z0===cz)return;
    cx=x0;cz=z0;
    const r=low?10:18;
    let n=0;
    for(let i=cx-r;i<cx+r;i++)for(let j=cz-r;j<cz+r;j++) {
      const random=randomStream((Math.abs(i*73817+j*196613)%213000000)+1);
      for(let k=0;k<(low?6:8);k++){
        const x=i+random(),z=j+random();
        const core=Math.abs(x)<449&&Math.abs(z)<349;
        if(!(core?downtown:regional)(x,z))continue;
        if(!core&&!world.canStand(x,z))continue;
        if(x< -310&&x> -555&&z>395&&z<600){
          const {u,v}=bridgeCoordinates(x,z);
          if(u>=westover.approach[0]&&u<=westover.approach[1]&&v>=-8.4&&v<=10)continue;
        }
        if(creekLayer(area.creekBridges,x,z))continue;
        if(area.courtBank&&courtLawn(area,x,z))continue;
        if(area.brooksWalk&&(x-seatBank.x)**2+(z-seatBank.z)**2<3.44**2)continue;
        if(area.brooksWalk&&x>-98&&x<-42&&z>-75&&z<-26){
          const [u,v]=south.local(x,z),[a,b]=east.local(x,z);
          if(onJunction(a,b)||(u>-7.3&&u<.45&&v>0&&v<10.5))continue;
          if((u>1&&u<25&&v>-.3&&v<6.84)||(a>-2.2&&a<13&&Math.abs(b)<2.45))continue;
        }
        const height=.078+.084*random();
        o.position.set(x,world.heightAt(x,z)+height*.39,z);
        o.rotation.y=random()*Math.PI; o.scale.set(.5+random()*.23,height,.57);
        o.updateMatrix(); patch.setMatrixAt(n,o.matrix);
        patch.setColorAt(n++,color.setRGB(.51+random(),.56+random()*.73,.49+random()*.55));
      }
    }
    patch.count=n;patch.instanceMatrix.needsUpdate=true;
    if(patch.instanceColor)patch.instanceColor.needsUpdate=true;
  };
}

export function leafAtlas() {
  const r=randomStream(19351);
  return paint(512,512,c=>{
    // Layer more than a hundred small leaf sprays. Gaps cast a broken silhouette.
    for(let j=0;j<68;j++){
      const theta=r()*6.283, rad=Math.sqrt(r())*188;
      const x=256+rad*Math.sin(theta),y=256+rad*Math.cos(theta);
      for(let k=0;k<42;k++){
        const a=r()*6.283, radius=64*Math.sqrt(r());
        const lum=Math.min(255,Math.floor(64+114*r()+(512-y)*.17+rad*.13));
        c.fillStyle='rgb('+lum+','+lum+','+Math.round(lum*.91)+')';
        c.beginPath();
        c.ellipse(x+radius*Math.sin(a),y+radius*Math.cos(a),4.1+r()*6.4,2.8+r()*3.7,a+.43,0,6.29);
        c.fill();
      }
    }
  });
}

export function canopy(scene,data,world,low) {
  // Landmark entrances get the same branch detail as the lawn. Reserve
  // separate random streams to keep unrelated trees stable across edits.
  const stream=randomStream(391);
  let rng=stream;
  const atEntrance=entranceTrees(data.buildings);
  const leaf=leafAtlas();
  const branches=[], clumps=[];
  const o=new T.Object3D(), up=new T.Vector3(0,1,0), vec=new T.Vector3();
  function branch(x,y,z,X,Y,Z,r) {
    vec.set(X-x,Y-y,Z-z);
    o.position.set((x+X)/2,(y+Y)/2,(z+Z)/2);
    o.scale.set(r,vec.length(),r);
    o.quaternion.setFromUnitVectors(up,vec.normalize());
    o.updateMatrix(); branches.push(o.matrix.clone());
  }
  function cluster(x,y,z,w,h,kind,value,a,tilt) {
    o.position.set(x,y,z);
    o.rotation.set(tilt,a,(rng()-.5)*1.4,'YXZ');
    o.scale.set(w,h,1);
    o.updateMatrix();clumps.push([o.matrix.clone(),kind,value]);
  }
  for(const [x,z,h,radius,hue] of [...data.trees,...world.garden.map(([x,z,h,c])=>[x,z,h,h*.34,c])]) {
    const y=world.heightAt(x,z);
    const landmark=atEntrance(x,z);
    const detailed=hue || Math.hypot(x-10,z+69)<54;
    const near=detailed || landmark;
    rng=stream;
    const r=Math.max(radius,h*.16);
    const kind=hue?['#d97b24','#da9526','#95a333','#c55d30'].indexOf(hue):Math.floor(rng()*7);
    if(landmark&&!detailed){
      rng=randomStream(1+Math.abs(Math.round(x*100+z*100003)));
      // A distant tree consumes six random samples per leaf cluster.
      for(let i=0;i<36;i++)stream();
    }
    const t=Math.min(.29,.017*h);
    branch(x,y-.19,z,x+.1,y+h*.76,z-.13,t);
    const n=near?(low?16:25):6;
    for(let i=0;i<n;i++){
      const angle=i*2.4+x;
      const level=(landmark?.52:.39)+(landmark?.38:.51)*(i/n)+.035*rng();
      const w=(.46+rng()*.34)*r*(1-Math.pow((level-.61)*2.75,2));
      const u=x+Math.cos(angle)*w,v=z+Math.sin(angle)*w,top=y+h*level;
      const s=y+h*(level-.17-.03*rng());
      if(near||i%2===0) branch(x,s,z,u,top,v,t*(near?.29:.39));
      if(!near) {
        cluster(u,top,v,r*2.2,h*.68,kind,.6+level*.52,angle,(rng()-.54)*1.3);
        continue;
      }
      for(let k=0;k<8;k++){
        const a=angle+k*.785;
        const d=(.16+.13*rng())*r;
        const X=u+Math.cos(a)*d,Y=top+h*(rng()*.12-.03),Z=v+Math.sin(a)*d;
        if(k%2===0){
          branch((x+u*3)/4,top-(top-s)*.25,(z+v*3)/4,X,Y,Z,.024);
          for(const turn of [-.58,.74]){
            branch(X,Y,Z,X+r*.145*Math.cos(a+turn),Y+.039*h,Z+r*.145*Math.sin(a+turn),.011);
          }
        }
        const scale=(.43+rng()*.38)*r;
        cluster(X,Y,Z,scale,scale*(.75+rng()*.46),kind,.44+.55*rng()+(level-.48)*1.31,a,(rng()-.6)*1.9);
      }
    }
  }
  rng=stream;
  const wood=paint(128,512,c=>{
    c.fillStyle='#59483c';c.fillRect(0,0,128,512);
    for(let i=0;i<1800;i++){
      const x=rng()*128,y=rng()*512;
      c.strokeStyle=rng()>.5?'#b0987770':'#2b221d77';
      c.lineWidth=rng()*2.9;c.beginPath();c.moveTo(x,y);
      c.lineTo(x+rng()*4-2,y+6+rng()*48);c.stroke();
    }
  });
  const barkMat=new T.MeshLambertMaterial({map:wood});
  const trunk=new T.CylinderGeometry(.46,1,1,7,1,true);
  const mat=new T.MeshLambertMaterial({map:leaf,side:T.DoubleSide,alphaTest:.44});
  // Curve the sprays and splay their normals, avoiding flat disks in backlight.
  const plane=new T.PlaneGeometry(1,1,3,3);
  const pos=plane.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i);
    pos.setZ(i,.12-(x*x+y*y)*.64);
  }
  plane.computeVertexNormals();
  mat.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',
      'outgoingLight+=diffuseColor.rgb*.145*ambientLightColor;\n#include <opaque_fragment>');
  };
  // Each patch gets its own bounds, including in the shadow pass.
  function batches(items,geo,material){
    const map=new Map();
    for(const item of items){
      const v=item[0].elements;
      const id=Math.floor((v[12]+48)/96)+100*Math.floor((v[14]+48)/96);
      if(!map.has(id))map.set(id,[]);
      map.get(id).push(item);
    }
    return [...map.values()].map(group=>{
      const mesh=new T.InstancedMesh(geo,material,group.length);
      group.forEach(([m],i)=>mesh.setMatrixAt(i,m));
      mesh.castShadow=mesh.receiveShadow=true;
      mesh.computeBoundingSphere();scene.add(mesh);
      return {mesh,group};
    });
  }
  batches(branches.map(m=>[m]),trunk,barkMat);
  const crowns=batches(clumps,plane,mat);
  const hues=[
    ['#7fac39','#91be50','#c5d956','#e5b7b3','#589143','#548539','#99bb58'],
    ['#416025','#477625','#75a339','#539343','#447637','#6e9233','#84ab46'],
    ['#d77621','#eba929','#7f9a29','#b8461f','#536928','#3c6822','#7e9226'],
    ['#594531','#94765c','#5c642d','#613526','#394323','#475034','#747252'],
  ];
  let prior=-1;
  const col=new T.Color();
  return season=>{
    if(season===prior)return;
    prior=season;
    mat.alphaTest=season===3?.57:.44;
    for(const {mesh,group} of crowns){
      let n=0;
      for(let i=0;i<group.length;i++){
        const [m,k,v]=group[i];
        if(season===3&&k!==4&&k!==5&&i%37!==0)continue;
        mesh.setMatrixAt(n,m);
        mesh.setColorAt(n++,col.set(hues[season][k]||hues[season][0]).multiplyScalar(v*1.37));
      }
      mesh.count=n;mesh.instanceMatrix.needsUpdate=true;
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    }
  };
}
