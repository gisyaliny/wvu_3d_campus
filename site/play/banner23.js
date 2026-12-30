// Flying WV, WVU trademark. Vector provenance and use limits: docs/game/round23.md.
import * as T from './vendor/three.module.min.js';

export const flyingWV='m1.1582 1.1582v39.008h24.119c5.0453 0 7.3825 0.24587 10.951 4.4297l1.4766 2.0938 48.73 76.293s1.5994 2.4609 4.3066 2.4609c2.9532 0 4.5527-2.4609 4.5527-2.4609l28.426-42.578 29.531 42.455s1.7241 2.461 4.1856 2.584c2.7072 0.12314 4.1836-2.4609 4.1836-2.4609l47.99-76.293 1.4766-2.0938c2.4615-3.9377 5.6599-4.3066 10.705-4.3066l24.365-0.12305v-39.008h-0.24609-40.977-2.4609c-7.5052-0.12305-10.336 2.7068-12.551 6.1523l-32.24 47.746-30.764-46.762-0.98437-1.4766s-0.8609-1.3535-2.3379-1.3535c-1.4766 0-2.3379 1.3535-2.3379 1.3535l-0.98438 1.4766-29.779 46.762-33.225-47.746c-2.2149-3.4455-5.0464-6.2754-12.553-6.1523h-2.4609-41.1zm122.93 101.64-26.088 38.271 54.881 86.135c1.8464 3.2 3.447 3.6934 4.1856 3.6934 1.5994 0.12354 2.5833-0.86151 4.4297-3.8144l43.068-78.631c3.815-6.768 10.213-6.7695 10.213-6.7695h31.133v-38.762h-48.482c-8.8588 0-13.289 7.3828-13.289 7.3828l-26.213 41.592-33.838-49.098z';
const width=.82, height=1.76;
function print(){
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=1100;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#002855';ctx.fillRect(0,0,512,1100);
  ctx.fillStyle='#eaaa00';
  ctx.fillRect(0,999,512,71);
  ctx.fillRect(0,973,512,7);
  ctx.save();
  const k=352/247;
  ctx.translate(80,402-231.75*k/2);
  ctx.scale(k,k);
  if(typeof Path2D!=='undefined')ctx.fill(new Path2D(flyingWV));
  ctx.restore();
  for(let i=0;i<1100;i+=3){
    ctx.fillStyle=i%2?'#ffffff09':'#0000000b';
    ctx.fillRect(0,i,512,1);
  }
  for(const inset of [6,10]){
    ctx.strokeStyle='#c3c4b657';
    ctx.setLineDash([4,3]);ctx.strokeRect(inset,inset,512-inset*2,1100-inset*2);
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return map;
}
// One draw for the lawn. Reverse back-face U so the mark reads from either path.
export function lawnFlags(scene,world){
  if(!world.poles.length)return;
  const cloth=new T.PlaneGeometry(width,height,16,12);
  const pos=cloth.attributes.position;
  for(let i=0;i<pos.count;i++){
    const u=cloth.attributes.uv.getX(i),v=cloth.attributes.uv.getY(i);
    pos.setZ(i,Math.sin(Math.PI*v)*(.034+.012*Math.sin(15*u+2*v)+.006*Math.cos(24*u)));
  }
  cloth.computeVertexNormals();
  const mat=new T.MeshLambertMaterial({side:T.DoubleSide,map:print()});
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
      '#define vMapUv (gl_FrontFacing ? vMapUv : vec2(1.0-vMapUv.x,vMapUv.y))\n#include <map_fragment>\n#undef vMapUv');
  };
  const flags=new T.InstancedMesh(cloth,mat,world.poles.length);
  flags.name='Flying WV';
  flags.receiveShadow=true;
  world.poles.forEach(([x,z],i)=>{
    flags.setMatrixAt(i,new T.Matrix4().makeRotationY(Math.PI/2)
      .setPosition(x,world.heightAt(x,z)+3.63,z+(z < -72 ? -.56 : .56)));
  });
  scene.add(flags);
}
