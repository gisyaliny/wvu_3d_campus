// The player's figure and bicycle. Body, stride, seat, lawn and riding are the
// animator of Emory Virtual Campus (Xiao Huang, with permission); this file
// hands it the state of the game.
import * as T from './vendor/three.module.min.js';
import {PlayerAnimator} from './people/motion.js';
import {createCast,people,movement,refine} from './people53.js';
import {bicycle53} from './vehicles53.js';

const TAU=2*Math.PI,SEAT=.47;
const paints=['#3566b5','#d9a21f','#a8322c','#3f8a6a','#7a55a6','#6d7780'];
const packed=[true,true,false,false,true,false]; // which of the six looks carry a backpack
const gestures={clap:'clap',cheer:'cheer',point:'point'};

export function createRider(style=0){
  const root=new T.Group(),rig=new T.Group();
  root.add(rig);
  const cycle=bicycle53(rig,paints[style%paints.length]),{bike,back,front,crank,pedals,ride}=cycle;
  const cast=createCast(rig,1),{gender}=people()[style];
  const animator=new PlayerAnimator(movement(),gender);
  const riding={crank:1.1,lean:0,steer:0,coasting:true};
  const q0=new T.Quaternion(),q1=new T.Quaternion(),p0=new T.Vector3(),p1=new T.Vector3(),step=new T.Vector3(),up=new T.Vector3(0,1,0);
  const place={stand:{x:0,y:0,z:0,yaw:Math.PI,scale:1},ground:null,up:[0,1,0],movedQ:new Float32Array([0,0,0,1]),movedT:[0,0,0],
    aim(w,o){step.set(w.x,w.y,w.z).sub(p1).applyQuaternion(q0.copy(q1).conjugate());o[0]=step.x;o[1]=step.y;o[2]=step.z;}};
  let steer=0,yaw0=null,air=0,gesture='',waving=false,known=false;

  // `at` is where the figure stands: {x,y,z,yaw,ground(x,z,y)}. Without it, it treads on the spot.
  function update(player,dt,turn=0,at=null){
    const riding_=!!player.bike,speed=player.speed||0,seated=!!player.seated;
    steer+=(turn-steer)*(1-Math.exp(-dt*9));
    const moving=Math.min(1,Math.abs(speed)/1.55);
    bike.visible=riding_;
    rig.rotation.z=riding_?-steer*.155*moving:0;
    if(riding_){
      const roll=speed*dt/cycle.radius;
      back.rotation.x=(back.rotation.x+roll)%TAU;front.rotation.x=back.rotation.x;
      riding.coasting=speed<.3;
      if(speed>0)riding.crank=(riding.crank+speed*dt*1.06)%TAU;
      riding.lean=steer*.155*moving;riding.steer=steer*(.5-.32*moving);
      cycle.turn(-riding.steer);crank.rotation.x=riding.crank;
      for(const p of pedals)p.rotation.x=-riding.crank;
      animator.bike=ride;animator.riding=riding;
    }
    // How the place has changed since the last picture, seen from the body.
    const heading=Math.PI-(at?.yaw??0);
    p1.set(at?.x??0,at?.y??0,at?.z??0);q1.setFromAxisAngle(up,heading);
    if(!known){p0.copy(p1);yaw0=heading;known=true;}
    // Turned about between two pictures (from the arrival screen into the game),
    // the figure stands there already. A far change of place the animator sees itself.
    if(Math.cos(yaw0-heading)<.5){yaw0=heading;animator.feet.reset();}
    step.copy(p0).sub(p1).applyQuaternion(q0.copy(q1).conjugate());
    place.movedT=[step.x,step.y,step.z];
    q0.setFromAxisAngle(up,yaw0-heading);place.movedQ.set([q0.x,q0.y,q0.z,q0.w]);
    const d=Math.atan2(Math.sin(yaw0-heading),Math.cos(yaw0-heading));
    p0.copy(p1);yaw0=heading;
    Object.assign(place.stand,{x:p1.x,y:p1.y,z:p1.z,yaw:heading});
    place.ground=at?.ground??null;

    const height=player.jump||0,vertical=dt>0?(height-air)/dt:0;air=height;
    const wish=player.pose||'';
    const ahead={x:p1.x+Math.sin(heading-.12)*6,y:p1.y+1.5,z:p1.z+Math.cos(heading-.12)*6};
    if(wish!==gesture){gesture=wish;if(gestures[wish])animator.moves.start(gestures[wish],wish==='point'?ahead:null);}
    if((player.wave>0)!==waving){waving=player.wave>0;if(waving)animator.moves.start('wave');}
    // On the arrival screen the figure just stands there, arms down.
    if(player.still)animator.rest=0;
    animator.update(dt,{speed:Math.abs(speed),grounded:height<=0,verticalSpeed:vertical,
      left:height>0?(vertical+Math.sqrt(Math.max(0,vertical*vertical+19.62*height)))/9.81:0,
      turnRate:dt>0?Math.max(-3,Math.min(3,d/dt)):0,
      mode:seated?'sit':player.lawn?'lawn':riding_?'ride':'walk'},place);
    cast.start();
    cast.draw(style,0,animator.skeleton,{y:seated?SEAT:0,yaw:Math.PI,level:0,pack:packed[style]&&!seated&&!player.lawn});
    cast.finish();
  }
  update({bike:true,speed:0},0);
  // The fine mesh and its pictures follow when this look is worn.
  return {root,update,animator,cast,wear:()=>refine(style).catch(()=>{})};
}
