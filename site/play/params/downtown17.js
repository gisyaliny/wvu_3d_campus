// Local metres (u = longitudinal axis, v = clockwise 90°, y = elevation).
// All footprints use the same survey control as the collision layer.
// Roof and entry evidence, and known gaps, are in docs/game/downtown17.md.
export const buildings17={
  way_154927002:{
    hall:'A',origin:[-66.75,60.84],axis:[-.09569693,-.99541052],
    ring:[[0,-.65],[6,-.65],[6,-3.28],[29,-3.28],[31,-4.3],[43,-4.3],
      [45,-3.28],[68,-3.28],[68,-.65],[74.3,-.65],[74.3,17.43],
      [64.35,17.43],[64.35,18.45],[60,18.45],[60,27.35],[47,27.35],
      [47,17.43],[0,17.43]],
    roof:287.31,low:279.95,west:284.12,
    floors:[272.07,275.97,279.86,283.75],
    // West front read off a posed 2022 aerial photograph: docs/game/reynolds49.md.
    // Wall planes [from u, to u, v, kind], window rows [sill, height], window centres.
    front:{
      planes:[[6,16,-3.28,'end'],[16,28,-2.75,'bays'],[28,47,-4.1,'stone'],[47,58.5,-2.75,'bays'],[58.5,68,-3.28,'end']],
      rows:[[273.35,2.1],[277,2.1],[280.55,2.15]],
      bays:[17.35,20.2,23.1,26,48.55,51.45,54.35,57.2],
      slots:[29.95,32.4,35.1,37.85,40.7,43.7],portals:[11.35,62.95],
      attic:[16.1,19.1,22.1,25.1,28.7,31.7,34.7,37.6,40.5,43.4,47.1,50,52.9,55.8],small:[10.9,62.4]
    },
    // Centre on each wall, sill and width, in local metres.
    doors:[[51.42,276.32,2.35],[8.64,271.76,2.52],[62.27,276.6,2.21]],
    caps:[[13.1,26.1,6.33,10.04,290.85],[33.54,39.86,3.67,10.47,290.98],
      [48.8,61.08,6.42,10.04,290.85],[5.2,13.1,6.65,9.75,288.22],
      [61.08,69.2,6.6,9.71,288.25]]
  },
  way_117906331:{
    hall:'O',origin:[85.07,-79.02],axis:[.39933178,-.91680648],
    ring:[[1,3.23],[47.12,3.23],[47.12,-.75],[56.42,-.75],
      [56.42,25.62],[47.12,25.62],[47.12,21.98],[1,21.98]],
    roof:306.23,ridge:309.68,cross:307.6,
    stacks:[[10.4,12.24,11.1,14.29],[23.32,25.11,11.12,14.32],
      [36.21,38.15,11.11,14.29],[43.54,46.92,8.8,11.6],[43.54,46.92,13.78,16.42]],
    floors:[291.41,295.48,299.34,303.75],
    groups:[[3.92,3],[11.62,5],[20.46,5],[29.3,5],[38.14,5],[44.58,2]],
    columns:[8.26,10.52,14.62,16.88],door:[12.57,294.94,2.14]
  },
  way_118536396:{
    hall:'L',origin:[-119.72,-192.38],axis:[.91734836,-.39808539],
    ring:[[6.65,.86],[62.34,.86],[62.34,7.46],[67,7.46],[67,.86],
      [127.4,.86],[127.4,14.87],[131.88,14.87],[131.88,23.64],
      [126.5,24.2],[68.58,24.2],[68.58,27.41],[35.7,27.41],
      [35.7,24.53],[9.2,24.53],[9.2,22.15],[6.65,22.15]],
    roof:301.79,west:291.06,south:294.77,core:309.5,
    floors:[275.93,280.56,285.28,289.79,294.31,298.66],
    doors:[[65.17,274.74,3.75],[30.51,274.31,2.8],[93.3,279.22,2.12],[29.4,274.84,2.08]],
    caps:[[35.15,54.35,7.8,18.32,305.55],[54.35,61.7,7.84,13.01,309.5],
      [61.7,66.96,7.82,18.52,309.5],[66.96,71.73,3.25,18.58,309.5],
      [71.73,106.54,4.86,18.55,305.62],[126.43,127.4,9.1,18.8,307.42]]
  }
};
export function frame17(spec){
  const {axis:[c,s],origin:[x,z]}=spec;
  return (u,v)=>[x+c*u-s*v,z+s*u+c*v];
}
export function downtownRing(b){
  const h=buildings17[b.id];
  if(h){
    const p=frame17(h);
    return h.ring.map(([u,v])=>p(u,v));
  }
}

// Front stair. Two flights over the smoothed game terrain, all distances in m.
const ogle=buildings17.way_117906331;
export function prepareDowntown17(data){
  if(!data.buildings.some(b=>b.id==='way_117906331'))return;
  data.downtown17=true;
}
export function porchHeight(u,g){
  if(u< -8)return g+Math.max(0,(u+13)/5)*(293.72-g);
  return 293.72+1.22*Math.min(1,Math.max(0,(u+4.37)/2));
}
export function downtownLayers(base,ground){
  const [c,s]=ogle.axis;
  function local(x,z){
    const a=x-85.07,b=z+79.02;
    return [a*c+b*s,b*c-a*s];
  }
  return {
    heightAt(x,z,y){
      if(x>84&&x<103&&z>-79&&z<-56){
        const [u,v]=local(x,z);
        if(u>=-13&&u<=1&&Math.abs(v-12.57)<(u< -2.37?3.38:5.63))
          return porchHeight(u,ground(x,z));
      }
      return base.heightAt(x,z,y);
    },
    obstacleAt(x,z,y){
      const hit=base.obstacleAt(x,z,y);
      if(hit||x<=84||x>=103||z<=-79||z>=-56)return hit;
      const [u,v]=local(x,z),d=Math.abs(v-12.57);
      if(u>=-12.22&&u<=1&&Math.abs(d-3.38)<.5)return [-s,c];
      if(u>=-2.86&&u<=1&&d>3.38&&d<6.08)return [c,s];
      if(Math.abs(u+1.48)<.84&&ogle.columns.some(a=>Math.abs(a-v)<.88))return [c,s];
      return null;
    }
  };
}
