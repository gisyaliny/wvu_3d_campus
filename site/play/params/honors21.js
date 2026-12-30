// Honors frame in downtown19.js. West lamp heads and pole cross-arms are
// surveyed, the street sign and hydrant are perspective estimates from #468.
export const yard21={
  lights:[[.83,-2.97,290.26],[.14,-13.84,290.35],[-.28,-25.09,290.46],[-.8,-35.84,290.47]],
  poles:[[-10.25,9.28,295.45],[33,7.9,297.9],[68.7,6.76,294.7]],
  // transverse offset, drop below arm, midspan sag west/east, cable radius
  cables:[[-1.64,0,1.85,1.5,.019],[-.42,0,1.92,1.56,.018],[1.37,0,1.95,1.51,.018],
    [.25,1.97,1.12,.85,.021],[.27,2.63,1.13,1,.023],[.22,3.14,.96,.81,.034],[.23,3.25,.94,.78,.021]],
  sign:[4.22,9.55,288.38],hydrant:[.12,.34],
  curb:[[-4.08,-21],[-3.39,-4],[-3.21,-1.1],[-2.93,.17],[-2.28,1.23],[-1.35,1.73],[-.25,1.86],[34, .73]],
  // u centre, ground threshold, width, door leaf opening, transom level
  // 3101. Cream fascia, scored metal top and recessed lights.
  fascia28:{first:10.55,pitch:2.1,count:10,height:.526,depth:2.68,curve:.15},
  lobby:[27.82,287.18,2.67,1.86,289.54],
  service:[-2.11,287.18,.94,2.43],
  window:[27.3,2.65,2.22],
  shades:[[.39,-6.54,.85],[.29,-8.24,.96],[.25,-9.72,.72],[.52,-11.2,.92],
    [.7,-12.72,.78],[.44,-17.5,.96],[.27,-19,.84],[-.12,-26.55,.96]]
};
export function honorsBlocks(box){
  const {lights,poles,sign,hydrant,shades}=yard21;
  for(const [u,v,r] of [...lights.map(([u,v])=>[u,v,.12]),...poles.map(([u,v])=>[u,v,.16]),
    [sign[0],sign[1],.05],[hydrant[0],hydrant[1],.17],...shades.map(([u,v,r])=>[u,v,r*.51])])
    box(u-r,u+r,v-r,v+r);
}
