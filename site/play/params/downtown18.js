// Survey axes are clockwise from local u to v. Metres, absolute elevation.
// Photos constrain the repeating groups; see docs/game/downtown18.md.
export const halls18={
  way_154524274:{
    key:'colson',tile:0x8f4d42,axis:[-.35329,.93552],origin:[-9.54,118.19],
    shell:[1.68,46.56,1.53,18.54],eaves:294.18,crest:297.44,
    bays:[5.85,11.04,16.22,31.86,37.05,42.23],
    dormers:[5.58,10.81,16.08,21.1,26.92,32.03,37.3,42.61],
    rows:[[281.32,1.4],[283.94,2.61],[287.56,2.68],[291.73,1.52]],
    stair:{center:24.04,columns:[-3.96,-2.37,2.37,3.96],width:6.63,
      start:-6.91,end:-1.93,sill:283.26,count:12}
  },
  way_276916236:{
    key:'clark',tile:0x8f4d42,deck:0x3b3f45,origin:[9.91,144.94],axis:[.859496,.511142],
    shell:[15.02,93.39,-24.5,-1.43],eaves:305.38,crest:309.66,ridge:[-14.28,-11.26],
    low:[.36,15.02,-24.03,-2.91,292.63],
    portals:[[21.8,286.91],[81.05,289.79]],
    // Different lower-window heights follow the hill along the north wall.
    windows:[17.09,19.57,21.8,24.03,26.62,29.39,32.18,34.97,37.76,40.55,43.34,
      46.13,48.92,51.71,54.5,57.29,60.08,62.87,65.66,68.45,71.24,74.03,76.83,
      78.9,81.05,83.2,85.43,87.78,90.36],
    rows:[[287.84,2.68],[292.15,2.52],[296.47,2.51],[300.81,2.49]],
    equipment:[[15.1,21.6,-20.4,-6.67,309.98],[86.3,93.22,-19.6,-6.12,310.14],
      [27.3,33.68,-21.06,-15.21,312.24],[30.8,33.6,-10.08,-7.08,312.26],
      [42.2,44.6,-14.7,-10.9,312.24],[53.4,55.74,-14.7,-10.9,312.21],
      [64.12,66.54,-14.63,-10.91,312.28],[77.8,80.37,-17.5,-15.1,312.19],
      [77.8,80.27,-10.02,-7.34,312.17]]
  },
  way_154926931:{
    key:'moore',origin:[-30.23,8.79],axis:[.93874,.34462],
    west:[-.2,18.38,.07,26.57],link:[18.38,30,5.9,21.4],
    front:[30,37.7,1.93,25.75],pavilions:[[28.45,44.22,-3.12,1.93],[28.45,44.22,25.75,30.39]],
    eaves:292.9,crest:296.58,roof:295.86,wing:290.21,
    columns:[6.38,9.32,12.25,15.19,18.12,21.06],door:[13.73,286.12],
    dormers:[7.95,10.81,13.58,16.46,19.36],chimneys:[6.26,21.16]
  }
};

export function frame18({origin:[x,z],axis:[c,s]}){
  const point=(u,v)=>[x+c*u-s*v,z+s*u+c*v];
  const local=(a,b)=>[c*(a-x)+s*(b-z),c*(b-z)-s*(a-x)];
  return {point,local};
}
const colson=halls18.way_154524274;
const {start,end,center,width,sill,columns}=colson.stair;
const {point,local}=frame18(colson);
const [c,s]=colson.axis;
// Preserve the porch as a walkable destination, but keep cross-town shortcuts
// from passing through the centre rail or either of the cheek walls.
export const colsonRails=[-width/2,0,width/2].map(du=>[
  point(center+du,start-.16),point(center+du,end+.13)
]);
for(const side of [-1,1]){
  colsonRails.push([point(center+side*4.18,end-.38),point(center+side*4.18,1.55)]);
}
for(const du of columns){
  const foot=point(center+du,-1.01);
  colsonRails.push([foot,foot]);
}
export function stair18(v,ground){
  const t=Math.min(1,Math.max(0,(v-start)/(end-start)));
  return ground+(sill-ground)*t;
}
export function downtown18Layers(base){
  return {
    heightAt(x,z,y){
      if(x>-21&&x<-8&&z>134&&z<149){
        const [u,v]=local(x,z);
        if(v>=start&&v<1.55&&Math.abs(u-center)<(v<end?width/2:4.96)){
          return stair18(v,base.heightAt(...point(u,start),y));
        }
      }
      return base.heightAt(x,z,y);
    },
    obstacleAt(x,z,y){
      const hit=base.obstacleAt(x,z,y);
      if(hit||x<=-21||x>=-8||z<=134||z>=149)return hit;
      const [u,v]=local(x,z),d=u-center;
      if(v>=start-.16&&v<end+.13&&(Math.abs(d)<.44||Math.abs(Math.abs(d)-width/2)<.44))return [c,s];
      if(v>=end-.38&&v<=1.6){
        if(Math.abs(d)>width/2-.4&&Math.abs(d)<5.39)return [-s,c];
        if(Math.abs(v+1.01)<.77&&columns.some(a=>Math.abs(d-a)<.82))return [c,s];
      }
      return null;
    }
  };
}
