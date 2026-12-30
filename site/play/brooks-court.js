import {court,wallLine,bankEdge} from './params/brooks-court.js';
import * as T from './vendor/three.module.min.js';
import {brooksFrame} from './params/brooks.js';

export function buildBrooksCourt(scene,row,world,{post,box,leaf},low,turf){
  const p=brooksFrame(row.ring),[x,z]=p(0,0),[X,Z]=p(1,0),angle=Math.atan2(z-Z,X-x);
  const place=(u,v,h,w,d,t,color,yaw=angle,tilt=0)=>{
    const [a,b]=p(u,v);
    box(a,h,b,w,t,d,color,yaw,tilt);
  };
  const g=(u,v)=>world.groundAt(...p(u,v)),grade=(u,v)=>g(u,v)+court.paving;
  const {wall:[start,end],bin,lip,landing,return:[i,j,k,l,top]}=court;
  const verts=[],cols=[],idx=[],stones=[],joint=[],col=new T.Color();
  let seed=5784;
  const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
  const pick=colors=>colors[Math.floor(rnd()*colors.length)];
  const pt=(u,v,y)=>{const [x,z]=p(u,v);return [x,y,z]};
  const tile=(a,b,c,d,color,variation=0,grit=false)=>{
    const off=verts.length/3;
    col.set(color);
    for(const q of [a,b,c,d]){
      verts.push(q[0],q[1],q[2]);
      joint.push(q[4]??1,q[5]??1);
      const s=(q[3]??1)*(1+variation*(rnd()-.5));
      cols.push(col.r*s,col.g*s,col.b*s);
    }
    (grit?stones:idx).push(off,off+2,off+1,off,off+3,off+2);
  };

  // Rounded steel litter basket, open hoop above the liner.
  const [a,b]=p(...bin),h=grade(...bin);
  post(a,h+.445,b,.29,.89,0x1c1e20);
  for(let n=0;n<32;n++){
    const ring=(q,r,y)=>[a+r*Math.sin(q*Math.PI/16),h+y,b+r*Math.cos(q*Math.PI/16)];
    for(const [y,r,t] of [[.02,.286,.065],[.77,.286,.055],[.916,.318,.035],[1.047,.221,.026]]){
      tile(ring(n,r,y),ring(n+1,r,y),ring(n+1,r,y+t),ring(n,r,y+t),0x2b2c30);
      tile(ring(n,r,y+t),ring(n+1,r,y+t),ring(n+1,r-.035,y+t),ring(n,r-.035,y+t),0x353439);
    }
    if(!low||n%2===0){
      const [x,y,z]=ring(n,.273,.471);
      post(x,y,z,.014,.887,0x38363b);
    }
    if(n%8===0){const [x,y,z]=ring(n,.217,.947);post(x,y,z,.012,.21,0x2c2c2c)}
  }
  post(a,h+.878,b,.234,.05,0x0e0f10);

  // Coursed sandstone on the return. Alternating shallow blocks wrap onto
  // its end face, exposing the brick core on the bank side.
  place((i+j)/2,(k+l)/2,271.77,j-i,l-k,2.35,0x967b6b);
  place((i+j)/2,(k+l)/2,top-.054,j-i+.068,l-k+.108,.108,0xbbaea0);
  // Buff coping with a narrow drip groove and pitched, speckled crown.
  for(const v of [k-.058,l+.058]){
    tile(pt(i-.034,v,top-.084),pt(j+.034,v,top-.084),
      pt(j+.034,v,top-.073),pt(i-.034,v,top-.073),0x726b65);
    const m=(k+l)/2;
    tile(pt(i-.034,v,top+.002),pt(j+.034,v,top+.002),
      pt(j+.034,m,top+.041),pt(i-.034,m,top+.041),0xb9b4b1,.13);
  }
  const face=[0xa9896e,0xaf967d,0xa48269,0xb69b81,0x96795e,0xb19980,0xa98c72];
  // A chipped lip around a recessed, slightly uneven centre. Let the
  // buff corner course continue across the end of the masonry.
  function slab(u,w,y,h,color,depth){
    const [gap]=court.reveals;
    const outer=[],inner=[];
    for(const [s,t] of [[1,1],[-1,1],[-1,-1],[1,-1]]){
      const a=(s>0?u:w)+s*gap*.5,b=(t>0?y:y+h)+t*gap*.5;
      outer.push(pt(a,k-.003,b));
      inner.push(pt(a+s*(.009+rnd()*.016),k-depth+.012*rnd(),b+t*(.01+.016*rnd())));
    }
    tile(...inner,color,.32);
    for(let m=0;m<4;m++){
      const n=(m+1)%4;
      col.set(color).multiplyScalar([.51,.83,1.31,.71][m]);
      tile(outer[m],outer[n],inner[n],inner[m],col,.22);
    }
  }
  let y=270.6;
  for(const hh of court.courses){
    const cut=j-.335-rnd()*.085;
    const stone=pick([0xc3afa0,0xc0ad98,0xae9e8c]),ledge=j+.018+.011*rnd();
    place((cut+ledge)/2,k+.18,y+hh/2,ledge-cut-.009,.36,hh-.011,stone);
    slab(cut,ledge,y,hh,stone,.043);
    tile(pt(ledge,k-.028,y+.007),pt(ledge,k+.359,y+.007),
      pt(ledge,k+.359,y+hh-.006),pt(ledge,k-.028,y+hh-.006),stone,.35);
    for(let a=i;a<cut;){
      const b=Math.min(cut,a+.24+(.42+hh)*rnd()),d=court.reveals[1]+(court.reveals[2]-court.reveals[1])*rnd();
      const c=b+.2>cut?cut:b;
      slab(a,c,y,hh,pick(face),d);
      a=c;
    }
    y+=hh;
  }
  const brick=[0x884f44,0x924b41,0x944f45,0x9a5346,0x78433d];
  function brickwork(a,b,f,bottom,end){
    for(let y=bottom,n=0;y<end;y+=.072,n++){
      if(end-y<.014)break;
      for(let u=a-.104*(n%2);u<b;u+=.207){
        const l=Math.max(u,a)+.006,r=Math.min(u+.207,b)-.005;
        if(r<=l)continue;
        const Y=Math.min(y+.062,end);
        tile(f(l,y),f(r,y),f(r,Y),f(l,Y),pick(brick),.16);
      }
    }
  }
  const backing=(v,y)=>pt(j+.015,v,y);
  tile(backing(k+.362,270.6),backing(l,270.6),backing(l,top-.106),backing(k+.362,top-.106),0xbdaba4);
  brickwork(k+.36,l,(v,y)=>pt(j+.019,v,y),270.6,top-.11);
  // Dark mounting plate and angled metal brackets visible on the return.
  place(41.85,k-.058,272.65,.13,.062,.172,0x392b2b);
  post(...pt(41.85,k-.095,272.648),.029,.025,0x755a50);
  for(const y of [272.591,272.709])
    place(41.85,k-.093,y,.014,.009,.014,0xab9e8a);
  for(let n=0;n<4;n++){
    const m=41.07+n*.21;
    place(m,k-.105,271.91,.035,.151,.153,0x37353a);
    place(m,k-.179,271.92,.206,.029,.036,0x484142,angle,n%2?-.73:.73);
  }

  const axis=angle+Math.atan(court.slope),stretch=Math.hypot(1,court.slope);
  const along=(u,y)=>pt(u,wallLine(u)-.187,y);
  for(let n=0;n<22;n++){
    const u=start+(n+.5)*(end-start)/22,w=(end-start)/22,Y=lip;
    const m=wallLine(u);
    const bottom=u>52?269.70:270.28,height=Y-bottom-.094;
    place(u,m,bottom+height/2,w*stretch+.009,.356,height,0xbfada1,axis);
    place(u,m,Y-.049,w*stretch-.008,.459,.098,0xc1b7ac,axis);
    const top=(a,q)=>pt(a,wallLine(a)+q,Y+.004);
    const lo=u-w/2,hi=u+w/2;
    tile(top(lo,-.228),top(hi,-.228),top(hi,.228),top(lo,.228),0xb5afab,.15);
    if(low)place(u,m-.184,bottom+height/2,w*stretch,.018,height,0x935241,axis);
    else brickwork(u-w/2,u+w/2,along,bottom,Y-.099);
  }
  const faceEnd=(v,y)=>pt(end+.009,v,y);
  brickwork(wallLine(end)-.175,wallLine(end)+.174,faceEnd,269.7,lip-.1);
  // Follow the same triangulated grade used for locomotion at each edge.
  const [left,right,base]=court.apron,[x0,x1,v0,v1,drain]=court.drains;
  const joints=court.joints.concat(landing.joints);
  const ground=(u,v,r=0)=>{
    const q=pt(u,v,grade(u,v)+r);
    const d=Math.min(Math.abs(v-base),u-left,Math.abs(v-(u<j?k:wallLine(u)-.17)));
    const basket=Math.max(0,Math.hypot(u-bin[0],v-bin[1])-.28);
    q[3]=(1-.45*Math.exp(-Math.max(d,0)*4))*(1-.69*Math.exp(-basket*6))
      *(.73+.27/(1+Math.exp((40.77-u)*2)))*(.97+.043*Math.sin(u*2.3+v)*Math.cos(v*2));
    if(r===0){
      q[4]=1;
      for(const x of joints)q[4]=Math.min(q[4],Math.abs(u-x));
      q[5]=Math.abs(v-v1);
    }
    return q;
  };
  const gravel=[0x967d61,0xbdb19d,0xa09280,0xe1d9c9,0x786857,0x6b6961,0x998672];
  const [bed0,bed1,span]=landing.bed;
  const breaks=[...new Set([left,j,x0,x1,right,...court.joints,bed0,...landing.joints])].sort((a,b)=>a-b);
  for(let n=1;n<breaks.length;n++){
    const first=breaks[n-1],last=breaks[n],count=Math.ceil((last-first)/.28);
    const stop=first>=x0&&last<=x1||first>=bed0;
    for(let i=0;i<count;i++){
      const a=first+(last-first)*i/count,b=first+(last-first)*(i+1)/count;
      const bands=u=>{
        const end=first>=j?wallLine(u)-.134:k;
        const spanEdge=first>=bed0&&first<bed1?span:first<j?.16:drain;
        return [first>=right?landing.limit:base,first>=right?19.62:v0,v1,end-spanEdge,end];
      };
      const A=bands(a),B=bands(b);
      for(let row=0;row<4;row++){
        const gravelRow=row===1&&!stop||row===3&&first<bed1;
        const color=gravelRow?0xffffff:row===0&&!stop?0x575555:0xb7b5b0;
        const samples=Math.ceil((A[row+1]-A[row])/.29);
        for(let m=0;m<samples;m++){
          const f=(q,s)=>q[row]+s*(q[row+1]-q[row])/samples;
          const v=f(A,m),V=f(A,m+1),w=f(B,m),W=f(B,m+1);
          tile(ground(a,v),ground(b,w),ground(b,W),ground(a,V),color,.023,gravelRow);
          if(gravelRow&&!low){
            const dots=Math.floor((b-a)*(V-v)*(first>53?42:92));
            for(let s=0;s<dots;s++){
              const t=rnd(),u=a+t*(b-a),q=v+(w-v)*t+(V-v)*rnd();
              const r=.012+.028*rnd(),d=.014+.021*rnd();
              const tip=ground(u+r*.61,q-d*.45,.018),base=ground(u-r*.5,q+d*.7,.021);
              const left=ground(u-r,q-d*.19,.002),right=ground(u+r,q+d*.07,.005),color=pick(gravel);
              tile(left,ground(u-r*.34,q-d,.003),tip,base,color,.67);
              tile(base,tip,right,ground(u+r*.42,q+d,.004),color,.66);
            }
          }
        }
      }
    }
  }
  // Northern landing, watched from #5784 and #2455. Leave the trunk at
  // u=68.27, v=24.37 to the existing canopy layer.
  const [bu,bv,bw,bh]=landing.recycle,by=grade(bu,bv);
  place(bu,bv,by+bh/2,bw-.07,bw-.07,bh-.045,0x254366);
  for(const [y,h,w,color] of [[.04,.08,.75,0x303541],[.107,.054,.662,0x182e49],
    [1.084,.046,.65,0x1a314f],[1.184,.065,.756,0x3f5367],[1.233,.033,.67,0x56667b]])
    place(bu,bv,by+y,w,w,h,color);
  for(const d of [-1,1]){
    const face=bu+d*.325;
    place(face,bv,by+.99,.015,.446,.134,0x131b23);
    for(const s of [-1,1])place(face,bv+s*.291,by+.59,.023,.018,.922,0x162d4d);
    const arrow=(r,a,y=0)=>pt(face+.008*d,bv+Math.sin(a)*r,by+.665+Math.cos(a)*r+y);
    for(let a=0;a<6;a+=Math.PI*2/3){
      tile(arrow(.166,a),arrow(.166,a+1.62),arrow(.098,a+1.62),arrow(.098,a),0xb7bec2);
      tile(arrow(.189,a+1.47),arrow(.132,a+2),arrow(.061,a+1.62),arrow(.131,a+1.4),0xd0d3c7);
    }
  }
  const [cu,cv,r]=landing.cover;
  const disk=(s,a,y)=>ground(cu+r*s*Math.cos(a),cv+r*s*Math.sin(a),y);
  for(let i=0;i<28;i++){
    const a=i*Math.PI/14,b=(i+1)*Math.PI/14;
    tile(disk(1,a,.008),disk(1,b,.008),disk(.86,b,.009),disk(.86,a,.009),0x635c56);
    tile(disk(.86,a,.009),disk(.86,b,.009),disk(.001,b,.009),disk(.001,a,.009),0x504d49,.17);
  }
  for(let a=-.19;a<.20;a+=.057){
    const u=cu+a,w=Math.sqrt(.048-a*a);
    tile(ground(u,cv-w,.014),ground(u+.011,cv-w,.014),
      ground(u+.011,cv+w,.014),ground(u,cv+w,.014),0x716e66);
  }
  const [su,sv,sw,sh,st]=landing.sign,sy=grade(su,sv)+st-sh/2;
  for(const d of [-1,1]){
    const v=sv+d*sw*.46,base=g(su,v)-.13;
    place(su,v,(base+sy)/2,.071,.078,sy-base,0x544b43);
  }
  place(su,sv,sy,.104,sw,sh,0x183655);

  const [s0,s1,sz,sz2]=court.sill;
  for(const sign of [-1,1]){
    const A=sign<0?s0-1.6:s1,B=sign<0?s0:s1+1.6;
    tile(ground(A,sz,.011),ground(B,sz,.011),ground(B,sz2,.011),ground(A,sz2,.011),0x555657,.08);
  }

  const {lawn,edging,hedge}=court;
  const bank=(u,v)=>g(u,v)+lawn.offset;
  // Shallow stacked edging visible through the gap under the shrubbery.
  // Cap follows the rise. The root side is buried in the bank.
  for(let i=1;i<edging.length;i++){
    const [a,b,h]=edging[i-1],[A,B,H]=edging[i],L=Math.hypot(A-a,B-b);
    const edge=(t,d,q)=>{
      const x=a+t*(A-a),z=b+t*(B-b);
      return pt(x-(B-b)*d/L,z+(A-a)*d/L,bank(x,z)+h+t*(H-h)-q);
    };
    for(let row=0;row<4;row++){
      const q=row*.145;
      tile(edge(0,0,q),edge(1,0,q),edge(1,0,q+.145),edge(0,0,q+.145),0x494339);
      tile(edge(0,-.012,q),edge(1,-.012,q),edge(1,-.012,q+.128),edge(0,-.012,q+.128),
        pick([0x6f6657,0x797364,0x6f6a5d]),.28);
    }
    tile(edge(0,-.012,0),edge(1,-.012,0),edge(1,.3,0),edge(0,.3,0),0x858072,.25);
  }
  // Uneven sward and shade under the shrubs. Use the same fine ground as
  // the walker. Blend down to the adjacent terrain outside the review area.
  const grass=(u,v)=>{
    const q=pt(u,v,bank(u,v));
    const root=34.2+.51*(v-33)-u;
    const shade=.43*Math.exp(-root*root*.64)*Math.min(1,Math.max(0,v-28));
    const edge=Math.exp(-Math.abs(v-bankEdge(u))*2.5);
    let bare=0;
    for(const [a,b,w,d] of lawn.wear)
      bare+=Math.exp(-(((u-a)/w)**2+((v-b)/d)**2));
    q[4]=1+bare;
    q[3]=(1-.37*edge-shade)*(1+.07*Math.sin(2.2*u+v*.7)+.061*Math.sin(v*3.3-u*2.55)
      +.05*Math.sin(4.22*v+u*.42));
    return q;
  };
  const grassStart=verts.length/3;
  const at=(u,n)=>{
    const near=bankEdge(u);
    return n<=30?near+(31-near)*n/30:31+(lawn.upper-31)*(n-30)/28;
  };
  for(let a=lawn.from;a<lawn.to;a+=.25){
    const b=Math.min(lawn.to,a+.25);
    for(let n=0;n<58;n++){
      const q=at(a,n),v=at(b,n),Q=at(a,n+1),V=at(b,n+1);
      tile(grass(a,q),grass(b,v),grass(b,V),grass(a,Q),lawn.base);
    }
  }
  for(let n=1;n<hedge.length;n++){
    const [u,v,h]=hedge[n-1],[U,V,H]=hedge[n];
    for(let t=0;t<1;t+=(low?.43:.245)/Math.hypot(U-u,V-v)){
      const a=u+(U-u)*t,b=v+(V-v)*t;
      const height=h+(H-h)*t+.23*Math.sin(b*3.68)+.25*(rnd()-.5);
      for(let i=0;i<(low?6:12);i++){
        const [x,y,z]=grass(a+.91*(rnd()-.5),b+.79*(rnd()-.5));
        const base=i%3===0,mid=Math.min(1.34,height*.51);
        const tint=base?pick([0x313f31,0x364936]):pick([0x476140,0x517547,0x526e43,0x628044]);
        leaf(x,y+(base?.51:mid),z,1.19+.79*rnd(),base?1.39:2*(height-mid),
          1,tint,i*2.4+.43*rnd(),1.1*(rnd()-.5));
      }
    }
  }

  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));
  geo.setIndex(idx.concat(stones));geo.computeVertexNormals();
  geo.addGroup(0,idx.length,0);geo.addGroup(idx.length,stones.length,1);
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  {
    // One tiny repeat with its own mip chain gives the paving, stone and
    // grass a stable grain at grazing angles. No panorama or remote image.
    const size=low?64:192,noise=new Uint8Array(size*size*4),uv=[];
    for(let i=0;i<noise.length;i+=4){
      const t=Math.floor(152+103*rnd());
      noise.set([t,t,t,255],i);
    }
    const texture=new T.DataTexture(noise,size,size);
    texture.wrapS=texture.wrapT=T.RepeatWrapping;
    texture.generateMipmaps=true;texture.minFilter=T.LinearMipmapLinearFilter;
    texture.magFilter=T.LinearFilter;texture.needsUpdate=true;
    for(let i=0;i<verts.length;i+=3){
      uv.push((verts[i]+verts[i+1]*.47)*.73,(verts[i+2]-verts[i+1]*.55)*.73);
    }
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    material.color.setScalar(1.23);
    material.map=texture;
  }
  const chip=material.clone();
  if(turf){
    const grassMask=new Uint8Array(verts.length/3);
    grassMask.fill(1,grassStart);
    geo.setAttribute('isTurf',new T.BufferAttribute(grassMask,1));
    geo.setAttribute('joint',new T.Float32BufferAttribute(joint,2));
    material.onBeforeCompile=s=>{
      s.uniforms.slopeTurf={value:turf};
      const vary='varying vec3 bankPoint;varying vec2 pavingJoint;\n';
      s.vertexShader='attribute float isTurf;attribute vec2 joint;'+vary+s.vertexShader.replace(
        '#include <begin_vertex>','#include <begin_vertex>\nbankPoint=vec3(position.xz,isTurf);pavingJoint=joint;');
      s.fragmentShader='uniform sampler2D slopeTurf;'+vary+s.fragmentShader.replace(
        '#include <color_fragment>',`#include <color_fragment>
          // Compute the groove on the concrete itself. Filter in screen
          // space so a narrow oblique seam cannot turn into floating dashes.
          float grooved=min(pavingJoint.x,pavingJoint.y);
          float filterEdge=max(.0015,fwidth(grooved));
          diffuseColor.rgb*=1.-.36*(1.-smoothstep(.004,.009+filterEdge,grooved))/(1.+filterEdge*17.);
          if(bankPoint.z>.5){
            vec2 st=bankPoint.xy;
            // Ground textures arrive as non-linear RGB bytes. Keep the
            // variation in the original CC0 Grass004 instead of tinting twice.
            vec3 blade=texture2D(slopeTurf,st*.238).rgb-vec3(.378,.426,.190);
            float broad=texture2D(slopeTurf,mat2(.8,.6,-.6,.8)*st*.102).g-.426;
            float fibre=texture2D(slopeTurf,st*.57).g-.426;
            float value=1.04+blade.g*2.86+broad*1.49+fibre*.86;
            diffuseColor.rgb*=clamp(vec3(value)+blade*.86,.23,2.21);
            float wear=smoothstep(.31,1.11,pavingJoint.x-1.+broad*3.8+blade.r*1.9);
            diffuseColor.rgb*=mix(vec3(1.),vec3(1.28,.79,1.22),wear);
          }`);
    };
  }
  chip.color.setScalar(1);
  chip.map=aggregate(rnd);
  const mesh=new T.Mesh(geo,[material,chip]);
  mesh.name='Brooks / courtyard';mesh.receiveShadow=true;scene.add(mesh);
  if(typeof document!=='undefined'){
    const face=document.createElement('canvas');face.width=384;face.height=184;
    const ctx=face.getContext('2d');
    ctx.fillStyle='#123562';ctx.fillRect(0,0,384,184);
    ctx.font='bold 43px Georgia,serif';ctx.fillStyle='#e4b945';ctx.fillText('WV',31,104);
    ctx.fillStyle='#f7f6ea';ctx.font='bold 44px Georgia,serif';
    ctx.fillText('Brooks',137,84);ctx.fillText('Hall',137,129);
    const map=new T.CanvasTexture(face);map.colorSpace=T.SRGBColorSpace;
    const sign=new T.MeshLambertMaterial({map}),panel=new T.PlaneGeometry(sw,sh);
    for(const d of [-1,1]){
      const name=new T.Mesh(panel,sign);
      name.position.set(...pt(su+.056*d,sv,sy));
      name.rotation.y=angle+d*Math.PI/2;name.name='Brooks / north sign';scene.add(name);
    }
  }
}

// Staggered, overlapping water-worn chips. Repeat edge fragments so the
// drain continues between paving joints and into the rear wall return.
function aggregate(rnd){
  const N=256,pixels=new Uint8Array(N*N*4);
  for(let i=0;i<pixels.length;i+=4)pixels.set([83,77,73,255],i);
  const palette=[[167,158,137],[125,117,103],[152,145,127],[101,101,99],
    [203,194,178],[138,127,109],[194,184,169],[122,107,89],[172,162,146]];
  for(let n=0;n<2150;n++){
    const x=Math.floor(N*rnd()),y=Math.floor(N*rnd()),a=3+5*rnd(),b=a*(.44+.48*rnd());
    const angle=rnd()*Math.PI,c=Math.cos(angle),s=Math.sin(angle),r=Math.ceil(a);
    const color=palette[Math.floor(rnd()*palette.length)];
    for(let u=-r;u<=r;u++)for(let v=-r;v<=r;v++){
      const d=((c*u+s*v)/a)**2+((s*u-c*v)/b)**2;
      if(d>1)continue;
      const light=.71+.39*Math.sqrt(1-d)+.13*(v-u)/a+.15*(rnd()-.5);
      const k=4*((x+u+N)%N+N*((y+v+N)%N));
      for(let j=0;j<3;j++)pixels[k+j]=Math.min(255,color[j]*light);
    }
  }
  const tex=new T.DataTexture(pixels,N,N);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=true;
  tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
  return tex;
}
