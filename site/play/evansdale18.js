import {library,advanced,research,frame18} from './params/evansdale18.js';

const bone=0xe2ddcf,alum=0xbfc2c1,bronze=0x373b3d,brick=0xf9e3d7,block=0xc7b6a0;
export function evansdale18(b,world,k,paint){
  const spec=[library,advanced,research].find(s=>s.id===b.id);
  if(!spec)return false;
  const r=b.ring;
  if(!r?.length||[r.length,...r[0],...r.at(-1)].some((a,i)=>Math.abs(a-spec.check[i])>.03))return false;
  const p=frame18(b,spec),ground=world.groundAt||world.heightAt;
  const low=Math.min(b.base,...r.map(q=>ground(...q)))-1.2;
  const rect=([l,h,u,v])=>[p(l,u),p(h,u),p(h,v),p(l,v)];
  // Shared local tile for narrow light masonry. No photos in the texture.
  const mat='light'+b.id;
  const map=paint(384,384,c=>{
    c.fillStyle='#dbd7d0';c.fillRect(0,0,384,384);
    const rows=spec===library?24:12;
    for(let j=0;j<rows;j++)for(let i=-1;i<8;i++){
      c.fillStyle=(i*7+j*2)%5?'#fcfbf9':'#f5f2eb';
      c.fillRect((i+(j%2)/2)*48,j*384/rows,47,384/rows-1);
    }
  });
  map.wrapS=map.wrapT=1000;k.layer(mat,{map});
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
  function bin(f,x,d=.37){
    const y=grade(f,x,d);
    f.post(x,y+.42,d,.235,1.04,bronze);
    for(const t of [.12,.87,.99])f.post(x,y+t,d,.265,.04,0x171d20);
    for(let i=0;i<12;i++)f.post(x+.236*Math.sin(i*.524),y+.48,d+.236*Math.cos(i*.524),.012,.79,0x55544e);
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
  if(spec===library){
    const s=library;
    const all=shell(r,s.top,low,0xf1ecdf,(f,i,a,box)=>{
      const count=s.bays[i],pitch=f.width/count;
      const entry=s.doors.find(d=>d[0]===i);
      const x=entry?.[1];
      for(const [y,h,col,d] of [[348.15,.65,bone,.17],[347.83,.069,0x999388,.21]]){
        if(i!==2)f.trim(y,h,col,d);
        else for(const [left,right] of [[-a,x-1.28],[x+1.28,a]])
          box((left+right)/2,y,d/2,right-left,h,d+.02,col);
      }
      box(0,s.parapet-.452,.14,f.width+.57,.87,.63,bone);
      box(0,s.parapet-.048,.14,f.width+.67,.113,.78,0xb1ac9f);
      run(f,0,count,pitch,(u,j)=>{
        for(const sign of [-1,1]){
          const mid=u+sign*(s.pane+s.gap)*.5;
          for(const [y,t] of s.slots){
            if(y<348&&i===2)continue;
            const sill=Math.max(y,grade(f,mid)+.32);
            if(entry&&Math.abs(mid-x)<1.78&&sill<grade(f,x)+3)continue;
            f.open(mid,s.pane,sill,t,1,1,0x94a2a7);
            if(t-sill>3.3){
              for(const yy of t>350?[350.61,353.91]:[346.08])
                if(yy>sill+.64)box(mid,yy,-.11,s.pane,.132,.056,bronze);
              box(mid,t-.68,-.12,s.pane,1.08,.068,0x333c3e);
            }
          }
        }
        const y=grade(f,u);
        if(!entry||Math.abs(u-x)>1.62)box(u,(s.top+y)/2,.13,.25,s.top-y+.35,.41,0xeee8d7);
        if(j)box(u-pitch/2,(s.top+y)/2,.055,.167,s.top-y+.34,.21,bone);
      });
      if(entry){
        const y=door(f,x,2.13,2.92,2,i===2?1.32:.32);
        for(const dir of [-1,1])box(x+dir*1.24,y+1.68,.05,.208,3.53,.32,bone);
        box(x+1.58,y+1.21,.068,.22,.34,.11,0x465569);
      }
      if(i===0){
        const x=s.grille,y=grade(f,x);
        box(x,y+1.16,.04,.91,1.46,.123,bronze);
        for(let j=0;j<11;j++)box(x,y+.52+j*.127,.13,.9,.04,.08,0x545550);
      }
    });
    const [edge,offset,w]=s.planter,f=all[edge];
    for(let i=0;i<14;i++){
      const x=offset+w*((i+.5)/14-.5),y=grade(f,x,.31);
      f.box(x,y+.16,.29,w/14,.54,.54,0xc2b9a2);
      f.box(x,y+.437,.29,w/14,.07,.59,0xd5cdbc);
      if(i%5<3)f.post(x,y+.48,.28,.245,.29+i%3*.08,0x566442);
    }
  }

  if(spec===advanced){
    const s=advanced;
    function cap(f,y){
      f.trim(y-.29,.61,bone,.17);f.trim(y-.058,.11,0xc1beb0,.41);
    }
    shell([...r.slice(0,4),...r.slice(16)],s.west,low,block,(f,i,a,box)=>{
      const band=i===1?343.07:351.12;
      f.band(band,brick);
      cap(f,s.west);
      if(i===2||i===5){
        const [y,t]=s.wingUpper;
        run(f,0,s.wingCount,(f.width-2)/s.wingCount,x=>{
          f.open(x,1.48,y,t,2,1);
          box(x,355.24,-.072,1.51,2.84,.15,0xbbb5aa);
          box(x,355.24,.021,.039,2.86,.045,alum);
        });
        if(i===2)run(f,0,5,(f.width-1.7)/5,x=>f.open(x,5.11,...s.wingLower,4));
        f.trim(band,.24,0xd8cdb9,.15);
      }else if(i===6){
        run(f,1.1,5,1.97,x=>{
          for(const y of [351.82,356.01])f.open(x,1.02,y,y+2.44);
        });
        const [,x]=s.doors[0],y=door(f,x,2.14,3.49,2,1.67);
        for(const t of [348.43,350.28])for(const [left,right] of [[-a,x-5.05],[x+1.12,a]])
          if(right>left)box((left+right)/2,t,.025,right-left,.044,.07,0x9d907e);
        // Glazed vestibule. Keep the approach level with the local walkway.
        f.open(x-3.12,3.85,y+.16,y+3.49,4);
        box(x-1.89,y+3.78,.75,7.72,.41,1.94,bone);
        for(const offset of [-.43,.43])box(x+offset,y+2.71,-.067,.8,.09,.08,alum);
        const [off,length,height]=s.railing;
        for(const side of [-1,1]){
          const xx=x+side*off;
          for(const d of [.1,length])f.post(xx,y+height/2,d,.034,height,alum);
          box(xx,y+height,(length+.1)/2,.052,.052,length,alum);
        }
        // Five conical foundation plants on the brick hall's blind end.
        for(let j=0;j<5;j++){
          const u=-a+.63+j*1.17,t=grade(f,u,.29);
          for(let m=0;m<3;m++)f.post(u,t+.16+.28*m,.29,.27-.057*m,.39,0x485b31);
        }
      }
    });
    const h=s.lab;
    shell(r.slice(6,14),s.east,low,block,(f,i,a,box)=>{
      f.band(343.02,brick);cap(f,s.east);
      if(i===0||i===6||i===7||i===3){
        const north=i===0,count=north?1:i===6?3:i===3?7:6;
        const first=north?2:0;
        run(f,first,count,(f.width-2)/count,(x,j)=>{
          if(i===7&&j<2)return;
          const w=north?4.08:Math.min(4.17,(f.width-2)/count-1.05);
          f.open(x,w,h[0],h[1],3,1);
          for(const y of [345.16,349.59,354.26]){
            box(x,y,-.079,w,2.67,.14,0xbab7b1);
            box(x,y,.012,.074,2.67,.041,alum);
          }
          for(let c=-1;c<=1;c++)box(x+c*w/3,359.67,.04,.51,.44,.145,0xc7ad98);
        });
        if(north)f.open(-5.31,1.02,342.97,359.73,1,7);
      }
    });
    shell([r[4],r[5],p(1,22),p(-11.4,22)],s.service,low,block,(f,i)=>{
      if(i===0){
        for(let t=341.14;t<346.4;t+=1.31)f.trim(t,.063,0xa09583);
        for(const side of [-1,1])f.post(side*4.46,343.19,.11,.075,7.45,alum);
      }
    });
    const [l,right,v]=s.screen;
    shell([p(l,v),p(right,v),r[14],r[15],r[16]],s.link,low,bone,(f,i,a,box)=>{
      if(!i){
        f.open(.1,9.52,346.91,351.93,7,2);return;
      }
      if(i===2){
        // The narrow vertical reveal continues beside the stone surround.
        f.open(1.56,.26,347.26,349.95,1,1,0x647079,alum);
        return;
      }
      if(i!==3)return;
      const [,x]=s.doors[1],y=grade(f,x)+.04;
      const {width:w,head,transom,side,canopy,depth,top,binOffset,binDepth,upper}=s.south27;
      const leaf=w/4,frame=0xe6e9e7;
      f.open(x,w,y,y+transom,4,1,0xb7cbd5,alum);
      box(x,y-.032,.07,w+.23,.094,.42,0x96938a);
      // Two pairs with aluminium kick panels, pulls and a separate header.
      for(let j=0;j<4;j++){
        const u=x+(j-1.5)*leaf;
        for(const sign of [-1,1])box(u+sign*(leaf/2-.033),y+head/2,-.044,.062,head,.122,frame);
        for(const [v,h] of [[.16,.32],[.82,.126],[head-.085,.17]])
          box(u,y+v,-.049,leaf-.054,h,.119,frame);
        const grip=u+(j%2?-1:1)*(leaf/2-.115);
        box(grip,y+1.11,.092,.03,.366,.044,bronze);
        for(const t of [.94,1.28])box(grip,y+t,.045,.04,.029,.1,alum);
      }
      for(const sign of [-1,1]){
        const u=x+sign*(w+side)/2;
        f.open(u,side,y+.29,y+transom,1,1,0xa7bbc8,alum);
        box(u,y+.165,.082,side,.31,.31,0xb8b3a6);
        box(u,y+.342,.1,side+.045,.074,.35,bone);
        box(x+sign*w/2,y+transom/2,.007,.114,transom,.143,frame);
        bin(f,x+sign*binOffset,binDepth);
      }
      box(x,y+head+.015,-.023,w,.071,.12,frame);
      box(x,y+transom+.085,depth/2,canopy,.17,depth,0xebe9e3);
      box(x,y+top-.108,depth/2,canopy-.042,.213,depth-.04,0xbcc4c3);
      box(x,y+top-.08,depth,canopy,.158,.082,frame);
      for(const offset of [-1.96,0,1.96]){
        box(x+offset,y+transom-.018,depth*.5,.104,.042,depth-.11,alum);
        box(x+offset,y+transom-.046,depth*.5,.061,.022,depth-.26,0xfff4d9);
      }
      f.open(x,upper,y+top+.03,s.link-.13,4,2,0xb7cbd8,alum);
      for(const sign of [-1,1])f.open(x+sign*1.72,.188,y+top+.03,s.link-.13,1,2);
    });
    mechanical(s.penthouse,s.east);
    mechanical(s.fan,s.penthouse[4],true);
    mechanical(s.bridge,s.link-.1);
    const [edge,u,w]=s.bench,seat=k.edge(r,edge),y=grade(seat,u,.34);
    k.bench(seat,u,y,.31,w,1,ground);
  }
  if(spec===research){
    const s=research,[lo,mid,high]=s.setbacks;
    // Entry to the low laboratory has a dark horizontal ribbon at parapet level.
    const main=[...r.slice(7),r[0],...r.slice(3,7)];
    shell(main,s.lower,low,block,(f,i,a,box)=>{
      if(i===0){
        const [,x]=s.doors[0],y=door(f,x,2.32,2.68,2,.9);
        f.open(x-4.75,5.98,y+.33,y+2.76,5);
        f.open(x+5.48,6.41,y+.33,y+2.76,5);
        f.open(0,f.width-.33,348.1,349.31,15,1,0x879698);
      }
      if(i===1||i===6)for(let j=0;j<6;j++)
        f.open((i===1?1:-1)*(-a+2+j*2),.72,346.26,347.62);
      if(i===2){
        box(0,342.41,.02,3.23,4.76,.144,0x827f75);
        for(let j=0;j<16;j++)box(0,340.36+j*.275,.104,3.17,.05,.065,alum);
        box(-2.13,342.78,.18,.38,.27,.39,0x575856);
      }
      if(i===3)f.open(0,f.width,s.curtain[0],s.lower-.08,10,2,0x8398ad);
      f.trim(348.04,.075,0x995044);
    });
    const back=[r[9],r[0],r[3],r[4],r[5],r[6]];
    for(const [j,level]of [s.mid,s.upper].entries()){
      const base=j?s.mid:s.lower;
      const front=j?[p(-.3,high),p(3.4,high),p(3.4,mid),p(25.42,mid),p(25.42,high),p(29.71,high)]:
        [p(-.14,lo),p(29.64,lo)];
      shell([...front,...back],level,base,block,(f,i,a)=>{
        const edge=i-front.length;
        if(edge===0||edge===1||edge===2){
          const w=edge===1?f.width:(s.glassWidth-k.edge([r[0],r[3]],0).width)/2;
          const start=edge===1?0:(edge===0?1:-1)*(a-w*.5);
          f.open(start,w,base+.07,level-.041,Math.ceil(w/1.72),2,0x8398ad);
        }else if(i===front.length-1||i===front.length+5){
          const n=Math.max(1,Math.floor(f.width/3.78));
          run(f,0,n,(f.width-1.84)/n,x=>f.open(x,.99,base+1.33,base+2.71));
        }else if(f.width>9)f.open(0,f.width-.77,base+.18,level-.29,Math.ceil(f.width/1.69),2);
        f.trim(base+.27,.067,0x945349,.085);
      });
    }
    // Deep glazing across the south end continues down from the third step.
    const rearWall=k.edge([r[0],r[3]],0);
    for(const y of s.curtain){
      rearWall.box(0,y,.11,s.glassWidth,.097,.22,alum);
    }
    mechanical(s.service,s.upper);
    const rear=shell([r[0],r[1],r[2],r[3]],s.annex,low,block,(f,i,a,box)=>{
      const [,x]=s.doors[1];
      if(i===1){
        const q=s.annex27,y=grade(f,x)+.04,start=y+q.head;
        f.open(x,s.inlet,y,start,1,1,0x8099a5,bronze);
        const half=q.leafWidth/2;
        for(const u of [-half,0,half]){
          box(x+u,y+q.transom/2,-.042,.065,q.transom,.13,bone);
          box(x+u,y+q.transom+.26,-.079,.043,.5,.074,alum);
        }
        for(const h of [.106,1.01,q.transom])box(x,y+h,-.042,q.leafWidth,h<.2?.21:.074,.141,bone);
        for(const sign of [-1,1]){
          const u=x+sign*q.column;
          f.post(u,y+q.head/2,q.projection,q.radius,q.head,0xe7e7e4);
          f.post(u,y+.044,q.projection,q.radius+.02,.09,alum);
          box(x+sign*.093,y+1.09,.084,.026,.381,.07,alum);
        }
        box(x,(start+s.annex)/2,.083,s.inlet+.67,s.annex-start,.34,0x27333f);
        for(let j=0;j<s.slats;j++){
          const v=start+(j+.5)*(s.annex-start)/s.slats;
          box(x,v,.31,s.inlet+.68,q.blade,.24,0xd4dbe0);
          box(x,v+.038,.443,s.inlet+.69,.019,.044,bone);
        }
        for(const u of [-5.86,5.75]){
          const t=grade(f,u);
          box(u,t+.25,.56,4.57,.66,q.hedgeDepth,0x536036);
          for(let j=-3;j<=3;j++)f.post(u+j*.63,t+.52,.63,.321,.26+.032*(j%2),0x63734a);
        }
      }
      for(const t of s.belts){
        if(i===1){
          for(const sign of [-1,1])box(sign*(a+2.27)/2,t,.034,a-2.27,.075,.103,0x8d4141);
        }else f.trim(t,.075,0x8d4141,.08);
      }
    });
    const sign=rear[1],x=s.sign,y=grade(sign,x);
    for(const t of [-.52,.52])sign.post(x+t,y+.96,.45,.034,1.93,alum);
    sign.box(x,y+1.4,.466,1.27,.71,.09,0x1e497d);
    for(let j=0;j<3;j++)sign.box(x,y+1.61-j*.116,.518,j===0?.84:.61,.032,.022,0xe2e1d2);
  }
  return true;
}
