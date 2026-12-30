import * as T from './vendor/three.module.min.js';

// Fictional game exhibit. Each location specifies the sculpture centre and a
// viewing direction in 30-degree steps. Navigation targets the path-side view.
const works = [
  [21,-59,5,'The Third Bell','第三声钟',
    'Three bronze echoes hang above the lawn. Look through the smallest ring toward Martin Hall and imagine the old clock striking.',
    '三圈青铜回声悬在草坪上。透过最小的圆环望向马丁楼，想象旧时的钟声。'],
  [27,-83,5,'Prism Garden','棱镜花园',
    'Five green resin prisms catch the light beside Chitwood Hall. Walk around them and watch the peaks trade places.',
    '奇特伍德楼旁的五根绿树脂棱柱接住日光。绕着它们走一圈，看看哪座尖峰会跳到前面。'],
  [16,-55,11,'First Leaf','初叶',
    'Folded sheets of weathering steel open like a bud near Martin Hall, the oldest hall on the Circle.',
    '马丁楼是环形草坪边最古老的楼。楼旁的耐候钢板像新芽一样层层舒展。'],
  [89,14,1,'Common Table','同桌',
    'Different colors lean on one another in a woven knot outside the Mountainlair. Try tracing one band without losing your place.',
    '学生活动中心旁，彩色的绳结相互支撑。挑一条色带，试着追到它的另一端。'],
  [33,186,5,'Dog-Eared','折角',
    'Outside Wise Library, porcelain pages stop halfway through a turn. A gold edge marks the page someone meant to come back to.',
    '怀斯图书馆外，瓷页停在翻动的一瞬。金色书边标出了有人还想回来读的那一页。'],
  [-147,2,10,'Tidal Ledger','水账',
    'Aluminum fins rise and fall beside Reynolds Hall. From one end they resemble columns of figures, from the other a wave.',
    '雷诺兹楼旁的铝片依次起伏。从一头看是账本上的数字，从另一头看却是一道浪。'],
  [-181,1,8,'River Stitch','河缝',
    'Two ribbons of blue enamel braid past each other near the Caperton Trail. Follow a single bend down toward the river.',
    '卡珀顿步道旁的两道蓝珐琅带交错而过。沿着弯曲的线条，目光滑向河面。'],
  [-92,-34,7,'Contour Study','等高习作',
    'Dark slate layers near Brooks Hall move a little farther uphill with each step. The empty space between them draws a hillside.',
    '布鲁克斯楼旁的深色板岩逐层向坡顶偏移，岩片之间的空隙勾勒出一面山坡。'],
  [88,-111,11,'Wingbeat','振翅',
    'Painted copper wings balance on a fine spindle by Oglebay Hall. Their lower edges almost touch.',
    '奥格尔贝楼旁，两片彩铜翅膀在细轴上保持平衡。低处的翼尖几乎相碰。'],
  [-40,-189,4,'Green Ladder','绿梯',
    'Two green stems twist around a ladder outside Life Sciences. Step sideways to see the rungs disappear behind the stems.',
    '生命科学楼外，两道绿茎绕梯而上。往旁边挪一步，梯级会藏到茎后。'],
  [39,-190,5,'Crosswind','横风',
    'A small weather vane turns on the hill near Field Hall. The red sail and its counterweight make a slow circle.',
    '菲尔德楼旁的坡地上，一座小风标缓缓转动。红色风帆与配重画出一个圆。'],
  [46,78,2,'Door After Door','重门',
    'Three limestone arches frame the walk beside Stewart Hall. Line them up until their openings look like one.',
    '斯图尔特楼旁，三道石灰岩拱门框住步道。试着挪动视角，让三个门洞合成一个。'],
  [-13,136,7,'Aside','旁白',
    'Beside Colson Hall, a pair of cobalt quotation marks leave an opening just wide enough for a thought.',
    '科尔森楼旁，一对钴蓝色引号之间的空隙恰好放得下一个念头。'],
  [46,137,5,'Night Class','夜课',
    'A brass model sky near Clark Hall circles a tiny luminous star. Return after dark to see the star warm up.',
    '克拉克楼旁，黄铜天球环绕着一颗发光的小星。入夜再来，星光会变得温暖。'],
];

const gold=0xe2a347, ivory=0xf3dfb8, steel=0xa6c0ca, blue=0x205f98;
const teal=0x118d82, ink=0x293c4c, rust=0xb64724, flame=0xf4673b;
const TAU=2*Math.PI;
const V=T.Vector3;

// Merge the small parts of one piece into a single vertex-coloured mesh.
// Keep the pieces separate so that distant exhibits can be frustum culled.
function assemble(material,draw) {
  const xyz=[],rgb=[],normals=[],indices=[];
  function add(geo,color,x=0,y=0,z=0) {
    const {position,normal}=geo.attributes, start=xyz.length/3;
    const c=new T.Color(color);
    for(let i=0;i<position.count;i++){
      xyz.push(position.getX(i)+x,position.getY(i)+y,position.getZ(i)+z);
      normals.push(normal.getX(i),normal.getY(i),normal.getZ(i));
      rgb.push(c.r,c.g,c.b);
    }
    if (geo.index) for(const i of geo.index.array)indices.push(start+i);
    else for(let i=0;i<position.count;i++)indices.push(start+i);
    geo.dispose();
  }
  function rod(c,a,b,r) {
    const from=new V(...a), end=new V(...b);
    const tube=new T.CylinderGeometry(r,r,from.distanceTo(end),10);
    tube.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),end.sub(from).normalize()));
    add(tube,c,...from.lerp(new V(...b),.5).toArray());
  }
  function curve(c,points,r) {
    const path=new T.CatmullRomCurve3(points.map(p=>new V(...p)));
    add(new T.TubeGeometry(path,Math.max(24,points.length*2),r,8),c);
  }
  draw({add,rod,curve});
  const geometry=new T.BufferGeometry().setIndex(indices);
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  const mesh=new T.Mesh(geometry,material);
  mesh.castShadow=true;
  mesh.receiveShadow=true;
  return mesh;
}

const designs=[
  ({add,rod})=>{
    for(let i=0;i<3;i++) {
      const r=.85-.243*i;
      add(new T.TorusGeometry(r,.052,10,48).rotateY((i-1)*.64),i===1?teal:gold,0,1.26,0);
    }
    rod(ink,[0,.26,0],[0,.93,0],.042);
    add(new T.IcosahedronGeometry(.124,1),gold,0,1.26,0);
    rod(gold,[0,1.25,0],[0,1.65,0],.017);
  },
  ({add})=>{
    for(let i=-2;i<=2;i++){
      const x=i*.296,h=1.75-.45*Math.abs(i)+.115*i;
      const tint=[0x17645a,0x68b6a4,0x1f8878,0x4abca6,0x256069][i+2];
      add(new T.CylinderGeometry(.153,.15,h,5),tint,x,h*.5+.29,.17*(i%2));
      add(new T.ConeGeometry(.154,.423,5),tint,x,h+.5,.17*(i%2));
    }
  },
  ({add})=>{
    for(let i=0;i<7;i++){
      const h=i%2?.85:1.04;
      add(new T.OctahedronGeometry(1).scale(.28,h,.124).rotateX(.32).translate(0,h+.27,.326)
        .rotateY(TAU*i/7),i%2?rust:0xd2743c);
    }
  },
  ({add,rod})=>{
    add(new T.TorusKnotGeometry(.61,.111,96,10,3,2),0xd95754,0,1.29,0);
    add(new T.TorusGeometry(.93,.044,8,48).rotateX(.57),teal,0,1.29,0);
    rod(gold,[0,.25,0],[0,.87,0],.07);
  },
  ({add,rod})=>{
    for(let i=-3;i<=3;i++) {
      const angle=-i*.343;
      add(new T.BoxGeometry(.052,1.587,.774).translate(0,.78,0).rotateZ(angle),i?ivory:gold,0,.365,0);
      const tip=[1.565*Math.sin(-angle),.365+1.565*Math.cos(angle)];
      rod(gold,[...tip,-.396],[...tip,.396],.023);
    }
  },
  ({add})=>{
    for(let i=0;i<11;i++){
      const h=1.34+.63*Math.cos(i*.76);
      add(new T.BoxGeometry(.103,h,.457).rotateY(.11*i),i%2?steel:0x417e91,(i-5)*.155,.31+h*.5,0);
    }
  },
  ({curve})=>{
    for(const s of [-1,1]) curve(s>0?0x008fb3:blue,[
      [-.28*s,.3,0],[.316*s,.77,.26*s],[-.434*s,1.28,-.26*s],
      [.413*s,1.74,.25*s],[-.147*s,2.24,0]],.087);
  },
  ({add,rod})=>{
    rod(ink,[0,.29,0],[0,1.84,0],.125);
    for(let i=0;i<11;i++){
      const slab=new T.CylinderGeometry(.95-i*.048,.95-i*.048,.087,9);
      add(slab.scale(1,1,.69).rotateY(i*.14),i%3?0x426072:steel,(i-5)*.04,.421+i*.14,0);
    }
  },
  ({add,rod})=>{
    rod(gold,[0,.21,0],[0,1.9,0],.047);
    for(const s of [-1,1]){
      add(new T.IcosahedronGeometry(1,1).scale(.305,.681,.09).rotateZ(-s*.716),teal,s*.472,1.565,0);
      add(new T.IcosahedronGeometry(1,1).scale(.224,.451,.083).rotateZ(s*.964),0xea7937,s*.383,.832,0);
      add(new T.CylinderGeometry(.127,.127,.044,24).rotateX(Math.PI/2),gold,s*.564,1.706,.089);
    }
  },
  ({curve,rod})=>{
    const strand=(t,s)=>[.384*s*Math.cos(t),.263+.26*t,.384*s*Math.sin(t)];
    for(const s of [-1,1])curve(s>0?teal:0x749e43,Array.from({length:33},(_,i)=>strand(i*.25,s)),.06);
    for(let i=0;i<13;i++)rod(steel,strand(i*.66,-1),strand(i*.66,1),.029);
  },
  ({rod,add})=>{
    rod(steel,[0,.3,0],[0,1.86,0],.044);
    add(new T.SphereGeometry(.093,12,8),gold,0,1.866,0);
  },
  ({rod,add})=>{
    for(let i=-1;i<=1;i++){
      const r=.725+i*.109,z=i*.515;
      for(const s of [-1,1])rod(ivory,[s*r,.265,z],[s*r,1.297,z],.093);
      add(new T.TorusGeometry(r,.093,8,34,Math.PI),ivory,0,1.297,z);
    }
  },
  ({curve,add,rod})=>{
    for(const s of [-1,1]){
      curve(blue,[[s*.336,.6,-.105],[s*.63,.963,0],[s*.68,1.406,.088],[s*.46,1.568,.087]],.14);
      add(new T.SphereGeometry(.246,18,12),blue,s*.431,1.51,.116);
      rod(steel,[s*.337,.323,-.105],[s*.337,.688,-.105],.036);
    }
  },
  ({add,rod})=>{
    rod(ink,[0,.24,0],[0,1.348,0],.045);
    for(let i=0;i<4;i++){
      add(new T.TorusGeometry(.877,.026,8,48).rotateX(.176+i*.694).rotateY(.36),gold,0,1.319,0);
    }
  },
];

export function createGallery(scene,world,nav) {
  const material=new T.MeshPhongMaterial({vertexColors:true,shininess:43,specular:0x495665});
  const vane=assemble(material,({rod,add})=>{
    rod(steel,[-.844,0,0],[.868,0,0],.03);
    add(new T.ConeGeometry(.42,.667,3).rotateZ(Math.PI/2),flame,-.587,0,0);
    add(new T.SphereGeometry(.15,14,10),blue,.802,0,0);
  });
  const star=new T.Mesh(new T.IcosahedronGeometry(.272,1),
    new T.MeshPhongMaterial({color:gold,emissive:0xff842c}));
  const art=works.map(([x,z,k,name,zh,text,story],i)=>{
    const yaw=k*Math.PI/6;
    const mesh=assemble(material,kit=>{
      kit.add(new T.CylinderGeometry(.722,.791,.632,12),ink,0,-.041,0);
      kit.add(new T.CylinderGeometry(.741,.755,.068,12),steel,0,.303,0);
      kit.add(new T.BoxGeometry(.337,.112,.054),gold,0,.166,.732);
      designs[i](kit);
    });
    mesh.position.set(x,world.heightAt(x,z),z);
    mesh.rotation.y=-yaw;
    mesh.name='Gallery · '+name;
    if(i===10) {vane.position.y=1.875;mesh.add(vane);}
    if(i===13) {star.position.y=1.319;mesh.add(star);}
    scene.add(mesh);
    return {
      id:'art-'+String(i+1).padStart(2,'0'),name,zh,kind:'art',yaw,radius:3,
      x:x-2.82*Math.sin(yaw),z:z+2.82*Math.cos(yaw),
      description:'Fictional campus exhibit · '+text,descriptionZh:'游戏虚构展品 · '+story,
    };
  });
  return {art,update(dt,night){
    vane.rotation.y+=dt*.346;
    star.material.emissiveIntensity=.18+1.6*Number(night||0);
  }};
}
