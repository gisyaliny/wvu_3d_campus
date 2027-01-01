// Full stands at Milan Puskar Stadium, after the spectators of UCA-3D (football440.ts): every seat is a small
// picture of one of the campus figures, taken from eight sides, sitting and cheering. It shows no real game.
import * as T from './vendor/three.module.min.js';
import {PlayerAnimator} from './people/motion.js';
import {createCast,people,movement} from './people53.js';
import {seats59,toWorld,FIELD} from './stadium59.js';

const W=128,H=224,WIDE=1.32,HIGH=2.31,LEVEL=327.35;
const gold=0xeaaa00,blue=0x002855;
// Daylight hours without rain, storm or snow.
export const gameDay=(hour,weather)=>hour>=8&&hour<19&&![3,4,6].includes(weather);

export function createStands(scene,world,low){
  const figures=low?6:12,cheer={value:.05},time={value:0};
  let mesh=null,target=null,studio,lens,cast,done=0,next=0;
  function build(){
    let r=1;const random=()=>(r=r*16807%2147483647)/2147483647;
    const lift=world.heightAt(...FIELD)-LEVEL,[ox,oz]=toWorld([0,0]),seat=[],sitter=[];
    for(const [x,y,z,dx,dz] of seats59()){
      const chance=random(),who=Math.floor(random()*figures);
      // Some seats stay empty; weak machines draw a thinner crowd.
      if(random()>(low?.4:.86))continue;
      const [a,b]=toWorld([x,z]),[u,v]=toWorld([dx,dz]);
      seat.push(a,y+lift,b,chance);sitter.push(Math.atan2(u-ox,v-oz),who);
    }
    const g=new T.InstancedBufferGeometry(),f=(a,n)=>new T.Float32BufferAttribute(a,n);
    g.setAttribute('position',f([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3));g.setAttribute('uv',f([0,0,1,0,1,1,0,1],2));
    g.setAttribute('normal',f([0,1,0,0,1,0,0,1,0,0,1,0],3));g.setIndex([0,1,2,0,2,3]);
    g.setAttribute('seat',new T.InstancedBufferAttribute(new Float32Array(seat),4));
    g.setAttribute('sitter',new T.InstancedBufferAttribute(new Float32Array(sitter),2));
    g.instanceCount=seat.length/4;
    target=new T.WebGLRenderTarget(W*16,H*figures,{samples:4,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,colorSpace:T.SRGBColorSpace,anisotropy:4});
    const mat=new T.MeshLambertMaterial({map:target.texture,alphaTest:.42,side:T.DoubleSide});
    mat.customProgramCacheKey=()=>'crowd64-'+figures;
    mat.onBeforeCompile=s=>{
      s.uniforms.uCheer=cheer;s.uniforms.uCrowdTime=time;
      s.vertexShader='attribute vec4 seat;attribute vec2 sitter;uniform float uCheer,uCrowdTime;\n'+s.vertexShader
        .replace('#include <uv_vertex>',`#include <uv_vertex>
          float way=atan(cameraPosition.x-seat.x,cameraPosition.z-seat.z);
          float up=step(seat.w,uCheer);
          float side=mod(floor((way-sitter.x)/.785398+.5)+16.,8.);
          vMapUv=vec2((side+uv.x+up*8.)/16.,(sitter.y+.004+.992*uv.y)/${figures}.);`)
        .replace('#include <beginnormal_vertex>','vec3 objectNormal=normalize(vec3(sin(way)*.7,.75,cos(way)*.7));')
        .replace('#include <begin_vertex>',`float hop=up*abs(sin(uCrowdTime*(6.+2.*fract(seat.w*71.))+seat.w*300.))*.13;
          vec3 transformed=seat.xyz+vec3(cos(way)*position.x*${WIDE},position.y*${HIGH}+hop,-sin(way)*position.x*${WIDE});`);
    };
    mesh=new T.Mesh(g,mat);mesh.name='Stadium / spectators';mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh);
    studio=new T.Scene();cast=createCast(studio,1);
    studio.add(new T.HemisphereLight(0xffffff,0xa8a4b0,2.3));
    const key=new T.DirectionalLight(0xffffff,1.1);key.position.set(1,3,2);studio.add(key);
    lens=new T.OrthographicCamera(-WIDE/2,WIDE/2,HIGH,0,.1,12);
  }
  // The sixteen pictures of one more person. Figures that have not arrived yet are passed over.
  function portrait(renderer){
    const list=people(),i=done,at=next++%list.length,person=list[at];
    const animator=new PlayerAnimator(movement(),person.gender),stand={x:0,y:0,z:0,yaw:0,scale:1};
    const place={stand,ground:null,up:[0,1,0],movedQ:new Float32Array([0,0,0,1]),movedT:[0,0,0],aim(w,o){o[0]=w.x;o[1]=w.y;o[2]=w.z;}};
    const run=(seconds,mode)=>{for(let t=0;t<seconds;t+=.05)animator.update(.05,{speed:0,grounded:true,verticalSpeed:0,left:0,turnRate:0,mode},place);};
    // Two of three wear gold or blue, the rest the clothes the figure came in.
    const kit=i%3===2?0:{...person.outfits[0],top:i%3?blue:gold};
    const keep=[renderer.getRenderTarget(),renderer.getClearColor(new T.Color()),renderer.getClearAlpha(),renderer.autoClear,renderer.shadowMap.autoUpdate];
    renderer.shadowMap.autoUpdate=false;
    let drawn=false;
    for(const up of [0,1]){
      if(up){run(.5,'walk');animator.moves.start('cheer');run(.9+i%4*.3,'walk');}else run(2+i*.2,'sit');
      cast.start();
      drawn=cast.draw(at,kit,animator.skeleton,{y:up?0:.47,yaw:0,level:1,pack:false});
      cast.finish();
      if(!drawn)break;
      for(let k=0;k<8;k++){
        const a=k*Math.PI/4;
        lens.position.set(6*Math.sin(a),0,6*Math.cos(a));lens.rotation.set(0,a,0);
        target.viewport.set((k+up*8)*W,i*H,W,H);target.scissor.copy(target.viewport);target.scissorTest=true;
        renderer.setRenderTarget(target);renderer.setClearColor(0x55505c,0);renderer.autoClear=true;
        renderer.render(studio,lens);
      }
    }
    renderer.setRenderTarget(keep[0]);renderer.setClearColor(keep[1],keep[2]);renderer.autoClear=keep[3];renderer.shadowMap.autoUpdate=keep[4];
    if(drawn)done++;
  }
  return {
    near:0,
    get count(){return mesh?.geometry.instanceCount??0;},get ready(){return !!mesh&&done===figures;},get shown(){return !!mesh?.visible;},
    update(renderer,p,dt,hour,weather){
      const d=Math.hypot(p.x-FIELD[0],p.z-FIELD[1]),open=gameDay(hour,weather);
      if(d<330&&open&&movement()&&done<figures){if(!mesh)build();portrait(renderer);}
      if(mesh){mesh.visible=this.ready&&open&&d<520;time.value+=dt;}
      this.near=this.shown?Math.min(1,(70/Math.max(70,d-20))**1.6):0;
    }};
}
