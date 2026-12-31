import {mineral,coal,law,allen,ag,health,frame19} from './params/evansdale19.js';
const surfaces=new WeakSet();
const bone=0xe2ddcf,alum=0xbfc2c1,bronze=0x373b3d,brick=0xf9e3d7,block=0xc7b6a0;
export function evansdale19(b,world,k,paint){
  const spec=[mineral,coal,law,allen,ag,health].find(s=>s.id===b.id);
  if(!spec)return false;
  const r=b.ring;
  if(!r?.length||[r.length,...r[0],...r.at(-1)].some((a,i)=>Math.abs(a-spec.check[i])>.03))return false;
  const p=frame19(b,spec),ground=world.groundAt||world.heightAt;
  const low=Math.min(b.base,...r.map(q=>ground(...q)))-1.2;
  const rect=([l,h,u,v])=>[p(l,u),p(h,u),p(h,v),p(l,v)];
  // Shared local tile for narrow light masonry. No photos in the texture.
  const mat='ev19Light';
  if(!surfaces.has(k)){
  surfaces.add(k);
  const map=paint(384,384,c=>{
    c.fillStyle='#dbd7d0';c.fillRect(0,0,384,384);
    const rows=14;
    for(let j=0;j<rows;j++)for(let i=-1;i<8;i++){
      c.fillStyle=(i*7+j*2)%5?'#fcfbf9':'#f5f2eb';
      c.fillRect((i+(j%2)/2)*48,j*384/rows,47,384/rows-1);
    }
  });
  map.wrapS=map.wrapT=1000;k.layer(mat,{map});
  }
  function grade(f,x,d=.17){
    const [X,,Z]=f.point(x,0,d);return ground(X,Z);
  }
  function run(f,x,n,w,fn){
    for(let i=0;i<n;i++)fn(x+(i-(n-1)/2)*w,i);
  }
  function door(f,x,w,height,leaves,depth){
    const {box}=f,y=grade(f,x)+.04,step=w/leaves;
    f.open(x,w,y,y+height,leaves,1,0x9dabb1,alum);
    for(const a of [1.01,2.32])box(x,y+a,-.042,w,.103,.15,alum);
    for(let j=0;j<leaves;j++){
      const a=x-w/2+(j+.5)*step;
      box(a,y+.145,-.052,step-.07,.225,.108,alum);
      box(a+step*(j%2?-.38:.38),y+1.03,.056,.035,.53,.084,bone);
    }
    box(x,y-.045,.038,w+.23,.135,.43,0x938776);
    if(depth){
      box(x,y+height+.19,depth*.45,w+1.41,.34,depth*1.1,0xe2ded5);
      box(x,y+height+.32,depth,w+1.54,.14,.13,0x7d8485);
      for(const u of [-.33,0,.33])box(x+u*w,y+height+.008,depth*.51,.21,.063,.76,bone);
    }
    return y;
  }
  // Clip and cut every opening in its own plane, with inset glass and
  // continuous side returns. Horizontal strips change brick to masonry.
  function shell(ring,top,base,tone,fn){
    k.roof(ring,top,0x898b87);
    return ring.map((_,i)=>{
      const f=k.edge(ring,i),a=f.width/2,pt=f.point,box=f.box;
      const holes=[],skins=[[base,tone]];
      function fill(l,h,y,t,d,col,key='plain'){
        if(t-y<.002||h-l<.002)return;
        const m=key==='brick'?1.44:2.07;
        k.quad(key,pt(l,y,d),pt(h,y,d),pt(h,t,d),pt(l,t,d),
          col,(h-l)/m,(t-y)/m,key==='pane'?k.windowUV(4):null);
      }
      f.band=(y,color)=>skins.push([y,color]);
      f.trim=(y,h,col,d=.05)=>box(0,y,d/2,f.width,h,d+.02,col);
      f.open=(x,w,y,t,n=1,m=1,glass=0xc5d2d9,sash=bronze)=>{
        const l=Math.max(-a+.025,x-w/2),h=Math.min(a-.025,x+w/2);
        y=Math.max(y,base+.035);t=Math.min(top-.09,t);
        if(t-y<.3||h-l<.18)return;
        const d=-.174,W=(h-l)/n,H=(t-y)/m;
        holes.push([l,h,y,t]);
        for(let j=0;j<n;j++)for(let q=0;q<m;q++)
          fill(l+j*W,l+(j+1)*W,y+q*H,y+(q+1)*H,d,glass,'pane');
        for(const xx of [l,h])
          k.quad('plain',pt(xx,y),pt(xx,t),pt(xx,t,d),pt(xx,y,d),bronze);
        for(const yy of [y,t])
          k.quad('plain',pt(l,yy),pt(h,yy),pt(h,yy,d),pt(l,yy,d),yy===t?bronze:alum);
        for(let j=0;j<=n;j++)
          fill(l+j*W-.032,l+j*W+.032,y,t,-.115,sash);
        for(let j=0;j<=m;j++)
          fill(l,h,y+j*H-.041,y+j*H+.041,-.107,sash);
      };
      fn?.(f,i,a,box);
      const xs=[...new Set([-a,a,...holes.flatMap(h=>h.slice(0,2))])].sort((x,y)=>x-y);
      const solid=(l,h,u,v)=>{
        for(const [j,[y,c]]of skins.entries())
          fill(l,h,Math.max(y,u),Math.min(skins[j+1]?.[0]??top,v),0,c,c===brick?'brick':mat);
      };
      for(let j=1;j<xs.length;j++){
        const l=xs[j-1],h=xs[j];let y=base;
        for(const [,,u,v]of holes.filter(x=>x[0]<h&&x[1]>l).sort((x,y)=>x[2]-y[2])){
          solid(l,h,y,u);y=Math.max(y,v);
        }
        solid(l,h,y,top);
      }
      box(0,top-.025,.02,f.width+.085,.127,.208,0x797971);
      return f;
    });
  }
  function mechanical(a,bottom,metal=false){
    shell(rect(a),a[4],bottom,metal?0xb4b7b4:0xc6bfb2,f=>{
      if(metal){
        for(let y=bottom+.27;y<a[4]-.19;y+=.23)f.trim(y,.076,0x60686b);
      }else{
        const bays=Math.ceil(f.width/2.5);
        run(f,0,bays,f.width/bays,x=>f.box(x,(a[4]+bottom)/2,.018,.058,a[4]-bottom,.07,0xa9a599));
      }
    });
  }
  const s=spec;
  function entry(f,i,w=2.26,d=1.04,h=2.85){
    const pos=s.doors.find(a=>a[0]===i);
    if(pos)return door(f,pos[1],w,h,2,d);
  }
  function rail(f,top,span=f.width,x=0,d=-.1){
    for(const a of [.47,1.09])f.box(x,top+a,d,span,.062,.075,bronze);
    const n=Math.ceil(span/1.47);
    run(f,x,n+1,span/n,u=>f.box(u,top+.54,d,.05,1.08,.05,bronze));
  }
  if(s===mineral){
    shell(r,s.top,low,0xc2bdb3,(f,i,a,box)=>{
      entry(f,i,2.61,1.8);
      if(i===2){
        f.open(0,1.26,340.39,351.62,1,5,0x818688);
        for(const y of [343.6,348]){
          box(0,y,.02,1.32,1.14,.16,bone);
          run(f,0,9,.123,t=>box(t,y,.11,.052,1.12,.065,alum));
        }
        box(3.13,340.47,.22,.36,.39,.46,bronze);
      }
      if([0,1,11,17,4,16].includes(i)){
        const n=f.width>36?5:1,dx=(f.width-.75)/n;
        run(f,0,n,dx,x=>{
          for(const y of s.rows){
            f.open(x,dx-.41,y,y+2.23,Math.round(dx/1.46),1,0x8d9a9d);
            box(x,y-.09,.06,dx-.25,.16,.18,alum);
          }
        });
        if(i===1||i===4)run(f,0,4,3.07,x=>f.open(x,2.71,339.44,341.29,2));
      }
      if(i===14)f.open(0,2.32,341,352.18,2,6);
      f.trim(352.39,.099,0x827c71);
    });
    shell([r[0],r[1],r[2],r[3],p(9.3,27.6)],s.wing,s.top,0xb6b0a8);
    for(const a of s.plant)mechanical(a,s.top,true);
  }
  if(s===coal){
    const tint=0xe0c9a7;
    const front=shell(r,s.west,low,tint,(f,i,a,box)=>{
      if(i===16){
        const x=s.doors[1][1],y=entry(f,i,3.07,2.17,3.42);
        for(const j of [-1,1]){
          f.open(x+j*2.43,1.68,y+.07,y+3.45,1,1,0xb0c1c7,bone);
          box(x+3.49*j,y+5.94,.19,.32,12.08,.45,bone);
        }
        f.open(x,6.57,y+3.78,s.west-.2,5,4,0x9ca7b1,bone);
        for(const dy of [3.17,3.7,7.33,11.03])
          box(x,y+dy,.43,7.54,.098,1.06,0x973f3e);
        run(f,19.67,5,4.1,x=>{
          for(const y of [343.24,347.83])f.open(x,2.92,y,y+2.58,2,2);
        });
        for(const u of s.piers){
          box(u,345.39,.13,4.7,12.72,.37,tint);
          f.open(u-3.3,1.9,339.53,351.57,2,6,0x96a2ac);
        }
      }else{
        entry(f,i);
        if(i>=8&&i<=15){
          f.open(0,f.width-.57,345.07,350.96,Math.ceil(f.width/1.55),3,0x98afbb);
          f.trim(348.21,.48,alum,.16);
        }
        if([2,3,5].includes(i))run(f,0,Math.floor(a/2),3.9,x=>f.open(x,2.4,345.05,350.78,2,3));
      }
    })[16];
    k.layer('ev19Sign',{map:paint(384,90,c=>{
      c.fillStyle='#ddc7a8';c.fillRect(0,0,384,90);
      c.fillStyle='#433e35';c.font='bold 78px Arial';c.fillText('NRCCE',44,73);
    })});
    const t=front.point;
    k.quad('ev19Sign',t(0,344.87,.33),t(-3,344.87,.33),t(-3,345.57,.33),t(0,345.57,.33),0xffffff);
    for(const x of [-27.9,-21.3,-14.7,-8.1,-1.5,10,16,22,28]){
      for(let j=-3;j<=3;j++){
        const u=x+j*.43,y=grade(front,u,.52);
        front.post(u,y+.31,.5,.34,.78+.16*Math.cos(2*x+j),j%2?0x596832:0x6e773b);
      }
    }
    shell([r[7],...r.slice(8,15),p(68,12.76),p(31,12.76)],s.arc,s.west,tint);
    shell([r[4],r[5],r[6],p(30.6,12.76),p(68,12.76),r[15],r[16],p(16,36.06)],s.top,s.west,tint);
    const local=k.edge([p(-1,0),p(1,0)],0);
    for(const x of s.stacks){
      mechanical([x-1.58,x+1.58,26,30,355.22],s.top,true);
      for(const u of [-.78,-.26,.26,.78]){
        local.post(x+u,357.11,-28,.187,3.82,0x999e9e);
        local.post(x+u,358.91,-28,.227,.24,bronze);
      }
    }
  }
  if(s===law){
    shell([r[0],...r.slice(1,10),p(71.25,42.8)],s.deck,low,bone,(f,i,a)=>{
      if(i<8&&a>6){
        f.open(0,f.width-1.22,363,366.74,Math.ceil(a*1.21),2);
        rail(f,s.deck);
      }
    });
    // The old wings have no seam at deck level. Carry the ground openings
    // through the full facade and start the north block on its terrace.
    const south=[r[0],p(71.25,42.8),...r.slice(10)];
    shell(south,s.wing,low,brick,(f,j,a,box)=>{
      if(!j)return;
      const i=j+8;
      entry(f,i,2.63,.91);
      if(i===26){
        const u=-15.64,y=grade(f,u);
        box(u,y+1.09,.05,1.03,2.23,.13,0xac9083);
        box(u-.39,y+1.09,.145,.11,.11,.13,bronze);
        for(const x of [u-.37,u+.37])box(x,y+2.62,.12,.23,.25,.29,0x624e43);
        run(f,-4.15,5,3.67,x=>{
          box(x,368.83,.04,3.49,3.6,.19,0xc0aa95);
          box(x,368.88,.127,3,3,.08,0x9e8c7e);
        });
      }else if(i!==18&&a>5){
        f.open(0,f.width-1.57,367.33,370.11,Math.ceil(a*1.34),2);
      }
      f.trim(371.12,1.41,0xe9dfcc,1.2);
      f.trim(370.41,.17,0x786457,1.14);
    });
    shell(rect(s.north),s.north[4],s.deck,0x957765,(f,i,a,box)=>{
      f.band(370.14,0x795c4c);
      f.open(0,f.width-1.45,367.27,369.84,Math.ceil(a*1.35),2,0x899ca8);
      f.trim(370.15,.43,bone,.16);
      const n=Math.floor(a*.72);
      run(f,0,n,(f.width-3)/n,(x,j)=>{
        const w=[.81,1.67,1.29,.67,.67][j%5];
        f.open(x,w,371.1,374.9,1,2,0xb0c3cc);
        box(x,374.09,.038,w,.11,.13,bone);
        box(x-1.19,372.79,.022,.033,4.7,.061,0x513d33);
      });
    });
    const link=rect(s.span);
    shell(link,s.span[4],s.soffit,0xbcb1a5,f=>f.open(0,f.width-.37,371.65,373.9,Math.ceil(f.width/1.46)));
    k.roof(link,s.soffit,0xa19991);
  }
  if(s===allen){
    // Four connected wings. The map envelope follows the shared base, not
    // the outline of the tall classroom slab and its split rooftop plant.
    const a=p(31.12,32.64),c=p(36.55,63.76),d=p(21.59,63.76);
    shell([r[6],r[7],r[8],r[9],a,p(21.7,32.72),r[5]],s.west,low,0xe3dfda,(f,i,t,box)=>{
      f.trim(337.58,.73,0x504b42,.13);
      if(i===0)box(-1.6,330.18,.17,.43,.39,.36,bronze);
      if(i===1)run(f,0,6,4.43,x=>f.open(x,3.68,330.74,333.14,3));
      if(i===6)run(f,0,4,4.17,x=>{
        box(x,328.87,.023,3.46,3.68,.11,0x7e8180);
        for(let j=0;j<10;j++)box(x,327.28+j*.35,.09,3.46,.061,.06,0x565a5d);
      });
    });
    shell([r[9],r[10],r[11],a],s.east,low,0xddd6ca,(f,i)=>{
      if(i===0)run(f,0,10,3.21,x=>f.open(x,2.33,334.77,337.28,2));
      if(i===1){
        const y=entry(f,10,2.58,1.38);
        f.open(4.04,14.6,y+.36,y+3.17,10);
      }
      f.trim(338.87,.32,0x7f7564,.15);
    });
    const center=[p(21.7,32.72),a,r[11],r[12],r[13],r[14],c,d,r[4],r[5]];
    shell(center,s.tower,low,0xcbb499,(f,i,t,box)=>{
      if(i===2||i===3){
        const y=entry(f,i+9,2.63,1.49);
        const x=s.doors[i===2?3:0][1];
        for(const b of [-1,1])f.open(x+b*2.25,1.68,y+.06,y+2.81);
        if(i===3){
          box(x,342.16,.13,9.02,.69,.4,bone);
          for(const u of [-4.23,4.23])box(x+u,339.92,.11,.44,4.58,.35,bone);
        }
      }
      if([0,1,2,4,5,6].includes(i)){
        const n=Math.max(2,Math.floor((f.width-1.25)/2.39)),step=(f.width-1.25)/n;
        run(f,0,n,step,(x,j)=>{
          for(const y of s.rows){
            if((i<=1&&y<340)||(i===2&&y<341)||(i===5&&y<342))continue;
            f.open(x,1.35,y,y+1.94,1,1,0xaab5bc);
          }
          if(j&&j%3===0)box(x-step/2,349.65,.016,.032,17.37,.068,0x988572);
        });
        for(const y of s.rows.slice(1))f.trim(y-.12,.14,0xe1cdb0,.1);
      }
      f.trim(357.87,.36,bone,.19);
    });
    shell([r[14],r[15],r[16],r[17],r[0],r[1],c],s.tail,low,0xd6cbb9,(f,i)=>{
      if(i===3)entry(f,17);
      if(i<3||i===4)for(const y of [335.79,338.75]){
        const n=Math.floor(f.width/3.05);
        run(f,0,n,(f.width-1.1)/n,x=>f.open(x,2.28,y,y+1.81,2));
      }
      f.trim(340.94,.55,0x897d6d,.14);
    });
    shell([r[1],r[2],r[3],r[4],d,c],s.low,low,bone,(f,i)=>{
      if(i<2)run(f,0,5,3.25,x=>f.open(x,2.22,329.67,331.65,2));
    });
    mechanical([27,36.61,63.76,80.55,336.38],s.low);
    for(const [i,cap]of s.caps.entries())mechanical(cap,i===2?s.caps[0][4]:s.tower,i===2);
  }
  if(s===ag){
    const l=p(-6.9,11),h=p(23.35,11),t=p(-10.85,56.72),v=p(-10.85,109.55);
    shell([l,...r.slice(4,10),h],s.north,low,block,(f,i)=>{
      if(i===3)f.open(0,14.5,332.52,334.91,10,1,0xa2b3bb);
    });
    const base=[r[0],r[1],r[2],r[3],l,h,...s.east.map(q=>p(...q)),r[11],r[12],r[13],r[14],p(-4,109.55),v,t];
    shell(base,s.top,low,brick,(f,i,a,box)=>{
      if(i!==6){
        f.band(low,0xded2b9);
        f.band(i===3?341.69:338.12,brick);
      }else f.band(low,bone);
      f.trim(353.21,.77,bone,.24);
      f.trim(353.79,.26,0x6b6360,.45);
      if(i<2){
        if(i===0)door(f,s.west,3.15,3.11,2,0);
        f.open(0,f.width-.12,i===0?342.73:339.4,352.63,6,i===0?5:6,0xb5cedd,alum);
        if(i===0)for(const u of [-1.6,4.3])f.open(u,u<0?3.74:1.16,339.46,342.51,u<0?3:1);
      }
      if([3,4,5,6,7,10,13].includes(i)){
        const n=Math.floor(f.width/4.31),step=(f.width-1.16)/n;
        run(f,0,n,step,(x,j)=>{
          if(i===6&&Math.abs(x)<5.85)return;
          for(const y of [334.42,338.94,343.58,348.27]){
            if((i===13&&y<343)||(i===3&&y<338))continue;
            const z=i===13&&y<347?345.01:y;
            f.open(x,2.28,z,y+(y<337?2.02:3.39),2,1,0xb0c6d7);
            box(x,z-.08,.06,2.57,.15,.18,bone);
            if(j%4===1)box(x+1.41,z+1.36,.07,.13,2.94,.26,alum);
          }
        });
        if(i===6){
          const y=door(f,0,3.36,3.4,2,2.04);
          for(const b of [-1,1]){
            f.open(3.08*b,2.63,y+.08,y+3.44,2);
            box(4.78*b,(y+352.79)/2,.27,.53,352.79-y,.74,bone);
          }
          f.open(0,8.95,y+3.87,352.44,6,7);
          box(0,352.72,.35,10.17,.52,.99,bone);
        }
      }
    });
    const port=k.edge([r[0],r[2]],0);
    for(const x of s.columns){
      const y=grade(port,x);
      port.box(x,(y+352.86)/2,.43,.68,352.86-y,.71,bone);
      for(const u of [y+.3,352.45])port.box(x,u,.43,.91,.86,.92,0xd3cbb7);
    }
    port.box(0,353.24,.45,19.36,1.03,1.88,bone);
    port.box(0,353.79,.55,19.69,.16,1.95,bronze);
    const apron=[r[16],r[0],t,v,p(-4,109.55),r[14],r[15]];
    shell(apron,s.tail,low,0xd6c6b2,(f,i)=>{
      if(i===0)entry(f,16,2.35,1.27,2.3);
    });
    const slab=[p(-17.2,109.55),r[0],t,v,p(-4,109.55),p(-3,112.03),p(-11.1,112.03),p(-11.1,109.55)];
    shell(slab,s.deck,s.tail,bone,(f,i)=>{
      if(i===0){
        f.open(0,54.73,341.82,344.28,38);
        rail(f,s.deck);
      }
    });
    const axis=k.edge([p(-1,0),p(1,0)],0);
    for(const cap of s.plant){
      mechanical(cap,s.top,true);
      for(const z of [cap[2]+2,cap[3]-2])for(const x of [2,3.1,4.2,5.3]){
        axis.post(x,cap[4]+.48,-z,.32,1,0x7a7f80);
        axis.post(x,cap[4]+.9,-z,.353,.13,bronze);
      }
    }
  }
  if(s===health){
    shell(r,s.eave,low,0xd5cabe,(f,i,a,box)=>{
      f.band(318.44,brick);
      if(i!==4&&i!==8)f.trim(318.4,.41,bone,.16);
      if(i===4||i===8){
        const entrances=(i===8?s.doors.map(d=>d[1]):s.lobbies.map(v=>55.2-v)).sort((a,b)=>a-b);
        let start=-a;
        for(const end of [...entrances,a+3.1]){
          box((end-3.1+start)/2,318.4,.073,end-3.1-start,.41,.18,bone);
          start=end+3.1;
        }
        for(const x of entrances){
          const y=door(f,x,2.89,3.25,2,1.89);
          f.open(x,3.46,y+3.79,324.72,3,4);
          for(const b of [-1,1]){
            box(x+2.44*b,(325.3+y)/2,.126,1.31,325.3-y,.32,bone);
            box(x+2.99*b,(325.3+y)/2,.176,.19,325.3-y,.45,alum);
          }
          box(x,324.95,.19,6.26,.52,.45,bone);
        }
        run(f,0,34,(f.width-1.8)/34,(x,j)=>{
          if(entrances.some(z=>Math.abs(x-z)<4.44))return;
          for(const y of [319.23,322.42]){
            const w=j%4===1?2.16:1.61;
            f.open(x,w,y,y+1.96,2);
            box(x,y-.08,.063,w+.31,.16,.22,bone);
          }
          if(i===4&&j%3!==1)f.open(x,1.59,314.13,316.36,2);
          if(j%6===0){
            const y=grade(f,x);
            box(x-1.45,(325.31+y)/2,.11,.15,325.31-y,.18,alum);
          }
        });
      }else if(a>8){
        run(f,0,Math.floor(a*.51),3.68,(x,j)=>{
          if(i===5&&x<-8||i===9&&Math.abs(x)<4)return;
          for(const y of [319.23,322.42])f.open(x,j%2?1.58:2.08,y,y+1.96,2);
        });
      }
      f.trim(325.12,.24,bone,.35);
    });
    // Each cross-section is joined to its neighbour by a pitched roof
    // and vertical end closures. Sloped gables share the actual rise.
    const point=(u,v,y)=>{const [x,z]=p(u,v);return [x,y,z]};
    function pitch(a,b,tint=0x8194a7){
      const down=([x,,z])=>[x,s.eave,z];
      const end=(l,h)=>k.quad('brick',down(l),down(h),h,l,brick,8,2.7);
      for(let j=1;j<a.length;j++){
        k.quad('slate',a[j-1],b[j-1],b[j],a[j],tint,14,7);
        end(a[j-1],a[j]);end(b[j],b[j-1]);
      }
      for(const j of [0,a.length-1])end(a[j],b[j]);
    }
    const [u,m,rise,slope]=s.ridge;
    const spine=v=>[-.3,u+m*v,24.42].map(x=>point(x,v,rise-slope*Math.abs(x-u-m*v)));
    pitch(spine(-.22),spine(132.94));
    const [lo,hi,y,a]=s.north;
    const east=x=>[-.33,lo,hi,20].map(v=>point(x,v,y-a*Math.max(0,lo-v,v-hi)));
    pitch(east(17),east(47.76),0xe4e4e4);
    const [v,level,g]=s.south;
    const west=x=>[110.3,v,131].map(z=>point(x,z,level-g*Math.abs(z-v)));
    pitch(west(-22.48),west(5.81),0xe4e4e4);
    for(const t of s.stairs){
      const top=rect(t);
      k.roof(top,s.eave,block);
      shell(top,t[4],s.eave,brick,(f,i)=>{
        f.trim(t[4]-.46,.37,bone,.15);
        if(i===0||i===2)f.open(1.81,1.26,325.42,t[4]-1.17,1,3);
      });
    }
  }
  return true;
}
