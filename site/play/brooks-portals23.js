import {portals23 as spec} from './params/brooks.js';

// The north courtyard's cube was taken on the opposite side of the building.
// Here a low-cost facing and sky response sits over an actual shallow room.
export function entryFinishes(k,paint){
  k.layer('brooksEntryGlass',{transparent:true,depthWrite:false,opacity:.38,
    onBeforeCompile(shader){
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 look=normalize(vViewPosition);
        vec3 worldRay=inverseTransformDirection(reflect(-look,normal),viewMatrix);
        float grazing=pow(clamp(1.-abs(dot(look,normal)),0.,1.),4.);
        float openSky=smoothstep(-.07,.34,worldRay.y);
        vec3 reflection=mix(vec3(.052,.078,.071),vec3(.43,.59,.66),openSky);
        float level=dot(outgoingLight,vec3(.25,.67,.08));
        outgoingLight=outgoingLight*.141+reflection*clamp(level*2.9,0.,1.);
        diffuseColor.a+=.28*grazing+.13*openSky;
        #include <opaque_fragment>`);
    }});
  const lamp=paint(4,4,c=>{c.fillStyle='#fff';c.fillRect(0,0,4,4)});
  k.layer('brooksEntryLight',{emissiveMap:lamp,emissive:0xffe1b6,emissiveIntensity:0});
}

const nickel=0xb9b9b0,metal=0x878681,seal=0x323638,steel=0x858e90,trim=0x606367;
export function portal23(k,f,id,x,y,w){
  const p=f.point,box=f.box,F=spec[id],south=id==='south';
  const H=F.opening,head=y+F.head,end=y+H,bar=y+F.push;
  const [stile,top,kick]=F.trim,h=w/2,leaf=F.pair/2,clear=spec.inset;
  const pos=(a,z,d)=>p(x+a,z,d);
  const beam=(a,b,Y,d,t,thick,col)=>box(x+(a+b)/2,Y,d,b-a,t,thick,col);
  const post=(a,Y,T,d,b,thick,col)=>box(x+a,(Y+T)/2,d,b,T-Y,thick,col);
  const face=(a,b,Y,T,d,color,key='plain',uv)=>k.quad(key,
    pos(a,Y,d),pos(b,Y,d),pos(b,T,d),pos(a,T,d),color,1,1,uv);
  const underside=(m,d,Y,width,span)=>{
    const q=(a,b)=>pos(m+a*width/2,Y,d+b*span/2);
    k.quad('brooksEntryLight',q(-1,-1),q(1,-1),q(1,1),q(-1,1),0xffedc9);
  };
  face(-h,h,y,end,-clear,0x94afb8,'brooksEntryGlass');
  // The exterior jamb wraps the full reveal, with a separate rubber bead.
  beam(-h,h,end,-.087,.092,.24,trim);
  beam(-h-.057,h+.057,end+.06,.032,.058,.146,0x83776a);
  beam(-h,h,y+.012,-.042,.031,.353,metal);
  beam(-h,h,y+.026,.087,.012,.017,seal);
  if(!south){
    beam(-h,h,head,-.113,.084,.183,metal);
    post(0,head,end,-.133,.061,.136,metal);
    beam(-h-.062,h+.062,end+.122,.02,.076,F.ledge,0xb0a48e);
  }
  const [lampX,lampY]=F.light,[W,D,T]=spec.lamp;
  for(const sign of [-1,1]){
    const edge=sign*h;
    post(edge,y,end,-.091,.099,.238,trim);
    post(edge-sign*.048,y,end,-.095,.021,.168,seal);
  }
  for(const axis of south?[-leaf,leaf]:[0])for(const sign of [-1,1]){
    const edge=sign*h,j=axis+sign*leaf;
    if(j!==0||sign===1)post(j,y,end,-.124,.071,.151,metal);
    const a=axis+(sign===1?.009:-leaf+.015),b=axis+(sign===1?leaf-.015:-.009);
    for(const v of [a+stile/2,b-stile/2])post(v,y,head,-.101,stile,.126,nickel);
    const A=a+stile,B=b-stile,g=spec.gasket;
    for(const v of [A,B])post(v,y+kick,head-top,-.15,g,.094,seal);
    for(const Y of [y+kick,head-top])beam(A,B,Y,-.155,g,.084,seal);
    beam(A,B,y+kick/2,-.099,kick,.126,metal);
    beam(A,B,head-top/2,-.099,top,.126,nickel);
    beam(A+.015,B-.015,bar,-.241,.064,.086,0xd2d4d1);
    beam(A+.027,B-.027,bar+.039,-.272,.013,.035,steel);
    for(const delta of [.055,.37,.68,.94]){
      const Y=y+F.head*delta;
      f.post(x+j,Y,-.024,.017,.083,0xcccac1);
      f.post(x+j,Y,-.024,.019,.011,0x787978);
    }
    const [off,diam,len]=spec.grip;
    f.post(x+axis+sign*off,bar,.031,diam/2,len,0xe0e1dc);
    for(const dy of [-1,1])box(x+axis+sign*off,bar+dy*(len/2-.026),-.024,diam,.034,.137,nickel);
    if(!south){
      const u=Math.min(edge,j),v=Math.max(edge,j);
      beam(u,v,y+.102,-.112,.204,.124,trim);
      beam(u,v,bar,-.123,.047,.096,metal);
      beam(u,v,head,-.128,.06,.128,metal);
    }
    if(south)continue;
    // Paired shallow wall lights, dark hoods and frosted lenses.
    const X=x+sign*lampX,Y=y+lampY;
    box(X,Y,.027,W*.73,T,.063,seal);
    box(X,Y,.118,W-.025,T-.041,D-.024,trim);
    box(X,Y+T/2-.022,D*.54,W+.018,.064,D+.045,0x53575a);
    face(sign*lampX-W*.356,sign*lampX+W*.356,Y-.058,Y+.031,D+.002,0xffefd0,'brooksEntryLight');
    underside(sign*lampX,.14,Y-T/2+.017,W-.05,D-.075);
  }
  const Z=F.depth,[matW,matD]=F.mat;
  beam(-h,h,y-.061,-Z/2,.121,Z,0x8e8880);
  beam(-matW/2,matW/2,y+.008,-matD/2-.23,.019,matD,0x373b40);
  beam(-h,h,end+.059,-Z/2,.118,Z,0xbfbcb2);
  for(const s of [-1,1]){
    post(s*(h-.046),y,end,-Z/2,.09,Z,0xb2afa1);
    post(s*(h-.102),y,y+.125,-Z/2,.038,Z,0x626263);
  }
  for(const d of [.83,1.99]){
    beam(-.432,.432,end-.041,-d,.075,.302,trim);
    for(const s of [-1,1])underside(0,-d+s*.065,end-.081,.728,.042);
  }
  // Retain one atlas selection per opening. It now belongs to the inner
  // panel, keeping the rest of the campus random stream unchanged.
  face(-h,h,y,end,-Z,0x757f84,'pane',k.windowUV(4));
  for(const s of [-1,0,1])post(s*leaf*.82,y,end,-Z+.076,.064,.079,trim);
  beam(-h,h,y+1.024,-Z+.078,.056,.081,nickel);
  beam(-h,h,head-.18,-Z+.078,.075,.08,metal);
  beam(-h,h,y+.128,-Z+.062,.256,.086,trim);
}
