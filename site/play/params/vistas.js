// Public game views, separate from station guides and default arrival points.
// x,z of observer, x,z of subject, angle above horizontal in radians.
export const vistas={
  way_275276055:[
    ['North','北侧'],['Atrium','中庭',-151.994,-1889.889,-196.25,-1969.4,.195,
    'Look for the vaulted glass roof between the two brick patient wings and the open colonnade below.','两座病房楼之间有弧形玻璃顶，下方是开放的落客门廊。'],
    ['SE tower','东南塔楼',-46,-1950,-107,-2015,.158,
    'Look for the long canopy at the inside corner and six bands of windows above.','朝内院转角看，长雨棚上方有六排带窗。'],
    ['Portico','门廊',-178.743,-1937.946,-196.25,-1969.4,.166,
    'Follow the central opening into the covered drop-off. The glass doors mark the limit of the walk.','从门廊中央穿过落客区，可以走到医院外侧的玻璃门前。'],
  ],
  way_1431102988:[
    ['West','西侧'],['South wing','南翼',-283.423,-2046.668,-278.077,-2119.203,.34,
    'Look up at the step between the south tower and the low terrace.','抬头可见南塔退台和低屋面间的高差。'],
  ],
  way_468562625:[
    ['Skybridge','天桥'],['East facade','东立面',-1467,-1376,-1515.09,-1358.03,.156,
    'The glass corner rises five floors. Choose Skybridge to access the walkway to Engineering PRT.','玻璃转角高五层。切换至天桥观察点，可接着走向工程学院 PRT 站。'],
    ['North stair','北梯塔',-1588,-1408,-1562.08,-1387.96,.264,
    'The stair tower projects about three metres beyond the adjacent end wall.','楼梯塔比相邻山墙向外突出约三米。'],
    ['Doors','正门',-1513,-1360.7,-1515.094,-1358.028,.094,
    'Use the skybridge action to transfer to Floor 5 and continue to Engineering PRT.','在正门选择转场上五楼，步行过天桥可到工程学院 PRT 站。'],
  ],
  way_754861226:[
    ['Bennett','贝内特'],['South pair','南双塔',-1098,-1373,-1018,-1418,.13,
    'Bennett and Lyon share the low entrance wing. Compare the setbacks above the ninth row of windows.','贝内特和莱昂共用入口裙楼，九排窗上方是退后的屋顶设备间。'],
    ['North pair','北双塔',-1035,-1525,-966,-1493,.143,
    'Face the covered approach to Braxton and Brooke. The open steelwork rises above the roof.','面向布拉克斯顿与布鲁克入口旁的雨棚，可以看到屋顶露天设备区的钢架。'],
  ],
};

export function vista(place,index){
  if(!index)return place;
  const [en,zh,x,z,a,b,pitch,description,descriptionZh]=vistas[place.id][index];
  return {...place,x,z,yaw:Math.atan2(a-x,z-b),pitch,view:index,
    name:place.name+' · '+en,zh:place.zh+' · '+zh,
    description,descriptionZh};
}
