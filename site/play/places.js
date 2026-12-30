import {wiseId,wiseParameters} from './params/wise-library.js';
import {visits} from './visits.js';

// Outdoor viewpoints in survey metres, selected on the road / path network.
// Map labels describe this snapshot. Several sites have changed use over time.
const viewpoints = [
  [154524440, -10.8,-77.5, '伍德伯恩楼'],
  [154524516, 22,-81, '奇特伍德楼'],
  [154927088, 10.5,-56, '马丁楼'],
  [154926873, 65,20, '山地人学生活动中心'],
  [118545858, null,null, '怀斯图书馆'],
  [1204559522, -137.7,28.2, '雷诺兹楼'],
  [1098343896, -122.9,23.8, '比彻斯特捷运站', 'Beechurst PRT Station'],
  [154926910, 46,72.2, '斯图尔特楼'],
  [154926877, 11.6,90.5, '普林顿故居'],
  [117906318, -87.4,-31.1, '布鲁克斯楼'],
  [117906331, 92.8,-113.6, '奥格尔贝楼'],
  [118536396, -46.3,-187.1, '生命科学楼'],
  [118537377, 33,-190.2, '菲尔德楼'],
  [118545855, 140.5,192.5, '化学研究楼'],
  [154524274, -9.1,140.5, '科尔森楼'],
  [154926887, 213.3,-17.3, '斯塔尔内克宿舍'],
  [154926916, 194.1,-96, '达迪斯曼宿舍'],
  [154926931, -6.3,11.6, '伊丽莎白·摩尔楼', 'Elizabeth Moore Hall'],
  [154927057, 12.3,267.4, '怀特楼'],
  [154927093, -114.7,119.5, '霍奇斯楼'],
  [276916236, 60.6,143.1, '克拉克楼'],
  [154927002, -77,15.6, '阿姆斯特朗楼'],
  [117996253, -125.9,194.6, '艾斯兰楼', 'Eiesland Hall'],
  [106856454, -149.9,307.3, '纳普楼'],
  [106856477, 189.5,168.9, '博尔曼北宿舍', 'Boreman Hall North'],
  [154926944, 170.2,201.5, '博尔曼南宿舍', 'Boreman Hall South'],
  [154926948, -94.3,-311.5, '荣誉学院宿舍'],
  [545331750, 247.2,-286.3, '范达利亚公寓'],
  [154518805, 394.7,329, '阿诺德旧宿舍与公寓'],
  [154927067, 278,314.6, '《Daily Athenaeum》校报社'],
  [394498870, 274.9,137.5, '摩根楼'],
  [154926978, 159.3,235.2, '高街餐厅'],
  [545331749, 6.4,276.8, '西弗吉尼亚初级学院'],
  [106856483, 204.1,341.6, '三一圣公会教堂'],
  [117906332, 124.6,284.1, '卫斯理联合卫理公会教堂'],
  [117996108, -54.1,235, '圣约翰大学堂区'],
  [117996117, -56.1,238.5, '圣约翰纽曼楼'],
  [106856473, -92,296.2, '圣约翰以马忤斯楼'],
  [117996258, -43.5,165.7, '路德楼'],
  [492459471, 151.5,345, '哈巴德之家'],
  [154926924, 381.5,76.6, 'Phi Kappa Psi 会馆'],
  [154926963, 275,-32.5, 'TKE 会馆'],
  [154926972, 307.9,38.8, 'Sig Chi 会馆'],
  [154926974, 267.9,66.4, 'SAE 会馆'],
  [154926979, 256.6,262.8, 'Sigma Nu 会馆'],
  [154926984, 205.2,340, 'Pi Lambda Phi 会馆'],
  [154926986, 211.8,329.9, 'SK 会馆'],
  [154926998, 144.3,277.6, 'Chi Omega 会馆'],
  [154927005, 275.7,139.3, 'LAMDA 会馆'],
  [154927095, 333.9,-108.2, 'PIKE 会馆'],
  [394498871, 354.7,-79.9, 'AGR 会馆'],
  [394498872, 445.4,-26.4, 'Phi Phi 会馆'],
  [394498874, 266,295.3, 'Kappa Kappa Gamma 会馆'],
  [394498875, 299.3,269, 'Alpha Xi Delta 会馆'],
  [394501988, 284.4,221.2, 'Pi Kappa Phi 会馆'],
  [525757121, -33.9,206.6, 'Pi Beta Phi 会馆'],
  [556862468, 313,325.7, 'Alpha Omicron Pi 会馆'],
  [643864819, 375.4,274, 'Delta Gamma 会馆'],
  [719454361, 371.4,-48.8, 'PKS 会馆'],
  [1551086873, 260.4,78.2, 'D Sig 会馆'],
];

const timeline = 'https://birthday.wvu.edu/history/timeline';
const founding = 'https://psychology.wvu.edu/about/history/creation-of-west-virginia-university';
const history = 'https://history.wvu.edu/about/our-history';
const archive = 'https://news.lib.wvu.edu/2014/07/21/christmas-in-july-ornaments-of-wvu-buildings/';
const transit = 'https://transportation.wvu.edu/information-for-new-students-and-employees';
const physics = 'https://physics.wvu.edu/about/history';
const boreman = 'https://housing.wvu.edu/housing-options/residence-halls/boreman-hall';
const osm = id => 'https://www.openstreetmap.org/way/' + id;

const stories = {
  154524440: [timeline,
    'The clock used to keep time at Martin Hall. It moved here in 1911, the year WVU added the south wing. Step back onto the lawn for a view of both wings.',
    '这座钟最早在马丁楼报时。1911 年，学校为伍德伯恩楼增建南翼，也把钟移到了这里。退回草坪，可以同时看见左右两翼。'],
  154524516: [history,
    'Science Hall stood here by 1893. In 1972 the university named it after historian Oliver Chitwood. Look across the lawn to Martin Hall, the oldest of the three.',
    '这座楼在 1893 年建成时叫科学楼。1972 年，学校以历史学家奥利弗·奇特伍德为它命名。草坪对面是三座楼中最早建成的马丁楼。'],
  154927088: [founding,
    'When this building opened in 1870, students called it University Hall. Its later name honors the first president of WVU, Alexander Martin.',
    '1870 年建成时，这座楼叫大学堂。后来的楼名纪念西弗吉尼亚大学首任校长亚历山大·马丁。'],
  154926873: ['https://www.wvu.edu/faqs/what-is-the-mountainlair/',
    'Students call their Downtown union the Lair. Between classes they can stop for a meal, play a game or head outside to the plaza for basketball.',
    '学生们把市中心校区的学生活动中心简称为 Lair。课间可以来这里吃饭、玩游戏，或到室外广场打篮球。'],
  118545858: [timeline,
    'The first part of Wise Library opened in 1931. Head north to Stewart Hall to find the building WVU had opened as a separate library in 1902.',
    '怀斯图书馆最早的一部分于 1931 年开放。向北走到斯图尔特楼，还能找到学校在 1902 年启用的第一座独立图书馆。'],
  1204559522: ['https://business.wvu.edu/about/reynolds-hall',
    'The business college sits beside the river. Its first floor connects a fitness center to the Rail Trail. Find the north–south trail along the west wall.',
    '商学院坐落在河边。楼内一层的健身中心与铁路改建的步道相连。沿着西侧外墙找找这条南北向的滨河小径。'],
  1098343896: [transit,
    'Beechurst is one of five stations on the electric Personal Rapid Transit system. Follow the slope up toward Armstrong Hall or down toward Reynolds Hall.',
    '比彻斯特是校园电动个人快速交通系统的五座车站之一。往上坡走是阿姆斯特朗楼，往下坡走是雷诺兹楼。'],
  154926910: [timeline,
    'In 1902 WVU opened its first dedicated library here. Compare this small building with the much larger footprint of Wise Library to the south.',
    '1902 年，学校在这里启用了第一座专门的图书馆。打开地图，比较它与南边怀斯图书馆的占地大小。'],
  154926877: [timeline,
    'In 1911 US president William Howard Taft spoke from this porch at the inauguration of WVU president Thomas Hodges. His audience gathered outside.',
    '1911 年，托马斯·霍奇斯就任校长。美国总统威廉·霍华德·塔夫脱来到校园，站在这座住宅的门廊上致辞。'],
  117906318: ['https://www.geo.wvu.edu/about',
    'Geologists and geographers work together here. Trace the steep fall from Woodburn Circle down to the Monongahela on the west side of the building.',
    '地质学家和地理学家在这栋楼里一起工作。从伍德伯恩草坪向西走，体会地势如何一路陡降到莫农加希拉河畔。'],
  117906331: ['https://psychology.wvu.edu/about/history/oglebay-hall-a-new-home-for-psychology',
    'Agriculture students used this hall from 1918. When their school moved to Evansdale, Philosophy and Psychology moved here from Woodburn in 1962.',
    '1918 年起，农学院使用这座楼。农学院迁往埃文斯代尔校区后，哲学与心理学系在 1962 年从伍德伯恩楼搬到这里。'],
  118536396: ['https://biology.wvu.edu/facilities',
    'The biology department studies plants from basement to roof. Dried specimens fill the herbarium below, while living plants grow in the greenhouse above.',
    '生物系的植物研究从地下室一直延伸到顶层。楼下的植物标本馆收藏干燥标本，楼上的温室则栽培活体植物。'],
  118537377: ['https://wvutoday.wvu.edu/files/d/d58ceb9b-8673-41e7-9016-908cf88701d9/bog-april-12-2024-regular-meeting-agenda-booklet.pdf#page=78',
    'This was the Business and Economics Building. Find Reynolds Hall by the river to see how far the business college moved downhill.',
    '菲尔德楼曾是商学与经济学教学楼。试着找到河畔的雷诺兹楼，看看商学院沿着山坡搬了多远。'],
  154524274: [archive,
    'The law school opened this building in 1923. On its real facade, six carved names honor legal scholars. The school renamed the hall for former dean Clyde Colson in 1972.',
    '法学院在 1923 年启用这座楼。实景正立面刻有六位法学家的姓氏。1972 年学校以法学院前院长克莱德·科尔森的名字为楼命名。'],
  154926887: [timeline,
    'The first university residence hall opened here in 1919. Its original name was Woman’s Hall. The hillside drops toward the Mountainlair to the southwest.',
    '1919 年，这里迎来了学校第一座学生宿舍，最初叫女生宿舍。沿西南方向下坡，就能走到学生活动中心。'],
  154926916: [transit,
    'Dadisman is one of the Downtown residence halls served by Beechurst station. The climb between them gives you a taste of Morgantown’s hills.',
    '达迪斯曼是比彻斯特捷运站服务的市中心校区宿舍之一。从车站一路爬到宿舍，就能体验摩根敦的山坡。'],
  154926931: [archive,
    'When Elizabeth Moore Hall opened in 1928, women could take physical education classes and live here. Moore had led the Woodburn Female Seminary.',
    '伊丽莎白·摩尔楼在 1928 年启用，当时女生在这里上体育课，也在这里住宿。摩尔曾担任伍德伯恩女子学校校长。'],
  154927057: ['https://physics.wvu.edu/about',
    'Look up. In the real building, the planetarium and observatory share the roof. Graduate students run the planetarium shows.',
    '抬头看看楼顶。现实中，天象馆与天文台都设在屋顶，天象馆的演示由研究生负责。'],
  154927093: [physics,
    'WVU built this hall for physics in 1950 and named it for the department’s first chair, Thomas Hodges. The department later moved southeast to White Hall.',
    '1950 年，学校为物理系建造了这座楼，以首任系主任托马斯·霍奇斯命名。物理系后来搬到了东南方向的怀特楼。'],
  276916236: [history,
    'For 24 years, history students shared the Chemistry Building. In 1950 their department left Clark Hall for a new home beside the clock at Woodburn.',
    '历史系在这座化学楼里待了 24 年。1950 年，他们离开克拉克楼，搬到了有钟楼的伍德伯恩楼。'],
  117996253: ['https://magazine-archive.wvu.edu/stories/2017/08/08/wvu-at-150',
    'In 1954 the School of Music moved here from Woodburn Hall. Within a decade, students needed extra space at Purinton House and White Hall.',
    '1954 年，音乐学院从伍德伯恩楼迁来。十年之内，学生们已经需要借用普林顿故居和怀特楼的空间。'],
  154518805: ['https://magazine-archive.wvu.edu/stories/2017/08/11/flashback-bye-arnold',
    'This map preserves the former Arnold complex. The hall opened in 1957, apartments followed in 1960, and the residence closed in 2017.',
    '这张地图保留了旧阿诺德宿舍区的轮廓。宿舍楼于 1957 年开放，三年后增建公寓，2017 年停止住宿。'],
  154927067: ['https://studentmedia.wvu.edu/about',
    'WVU students started their newspaper in 1887. Students at the DA report the news, sell the advertising and publish the stories online.',
    '西弗吉尼亚大学的学生于 1887 年创办了这份校报。如今学生们仍亲自采访、承接广告、在网上发布新闻。'],
  154926948: ['https://housing.wvu.edu/conference/accommodations/honors-hall',
    'This residence sits at the north edge of the map. Inside, pairs of single or double bedrooms share a bathroom between them.',
    '这座宿舍位于地图北缘。楼内有单人间和双人间，两间卧室通过共用的卫浴间相连。'],
  106856477: [boreman,
    'Boreman Hall takes its name from Arthur Boreman, the first governor of West Virginia. The north building shares the block with Boreman South.',
    '宿舍以西弗吉尼亚州首任州长阿瑟·博尔曼的名字命名。北楼和南楼坐落在同一个街区。'],
  154926944: [boreman,
    'South is the larger of the two Boreman residences by student capacity. Some rooms here share bathrooms within a suite, others use a common one down the hall.',
    '在博尔曼的两座宿舍楼中，南楼可以容纳更多学生。有些房间在套间内共用卫浴，另一些使用走廊上的公共卫浴。'],
  545331750: ['https://vandaliaapartments.wvu.edu/home',
    'Vandalia sits on Falling Run Road. The apartments have one or two bedrooms, and the student common room has a billiards table.',
    '范达利亚公寓位于福林润路。这里有一居室和两居室，住户还能到公共活动室打台球。'],
  106856454: ['https://news.lib.wvu.edu/2006/05/19/morgantown-architect-helped-to-shape-wvu-campus/',
    'Architect Bennett designed this building as Campanile Dormitory. His work also took him up the hill to renovate the halls around Woodburn Circle.',
    '建筑师贝内特为学校设计了这栋楼，起初名叫坎帕尼莱宿舍。他也曾到山坡上，参与伍德伯恩环形草坪周围几座老楼的改造。'],
  154927002: [transit,
    'Beechurst station sits behind Armstrong. Find the two narrow station footprints to the west, just before Beechurst Avenue.',
    '比彻斯特捷运站就在阿姆斯特朗楼后面。向西看，抵达比彻斯特大道之前，地图上有两条细长的车站轮廓。'],
  118545855: ['https://www.chemistry.wvu.edu/files/d/ea54fbfb-8f3a-4dfa-8d55-26a4d94d3b93/ta-manual-2018.pdf#page=23',
    'Students have learned practical chemistry in two neighboring buildings. A 2018 teaching guide places labs here and on the fourth floor of Clark Hall.',
    '学生们在相邻的两栋楼里做化学实验。2018 年的教学手册同时列出了这里的实验室和克拉克楼四楼的实验室。'],
  394498870: ['https://facilitiesplanning.wvu.edu/files/d/e6b39ce2-34d3-4c34-89a6-9f64b80bf782/morgan-house.pdf#page=1',
    'Find Morgan House at 660 North High Street. Compare its compact outline with the two wings of the Boreman complex to the southwest.',
    '摩根楼坐落在北高街 660 号。打开地图，对比这座小楼与西南方向博尔曼宿舍区两座大楼的占地轮廓。'],
};

const walks = [
  ['Woodburn through time', '伍德伯恩往事', [154927088, 154524440, 154524516, 117906331]],
  ['From books to stars', '从书架到星空', [154926910, 154926877, 154524274, 276916236, 118545858, 154927057]],
  ['River descent', '沿坡到河畔', [117906318, 1098343896, 1204559522, 168683877]],
  ['Hillside dorms', '山坡上的宿舍', [154926873, 154926887, 154926916, 545331750]],
  ['Science walk', '科学漫步', [118537377, 118536396, 394502003, 154524516, 117906331]],
];

function outdoor(id, name, zh, x, z, yaw, description, descriptionZh, url) {
  return { id, name, zh, x, z, yaw, radius: 4, kind: 'outdoor', description, descriptionZh, url };
}

export function createPlaces(data, world) {
  const buildings = new Map(data.buildings.map(b => [b.id, b]));
  const library=buildings.get(wiseId);
  const [downtown,wise]=library?wiseParameters(library).entries:[];
  const places = [
    outdoor('circle', 'Woodburn Circle', '伍德伯恩环形草坪', 13, -69, -1.2,
      'Three buildings frame this lawn. Martin Hall opened in 1870, Woodburn in 1876 and Chitwood in 1893. Turn slowly to take in all three.',
      '三座楼围出这片草坪。马丁楼、伍德伯恩楼和奇特伍德楼分别在 1870、1876 和 1893 年启用。原地转一圈就能看全三座楼。', founding),
    outdoor('way_168683877', 'Caperton Trail', '卡珀顿滨河步道', -193.28, 32.95, -0.18,
      'The trail follows the east bank of the Monongahela. Ride north from Reynolds Hall and watch the trail bend to the northwest with the river.',
      '步道沿莫农加希拉河东岸延伸。从雷诺兹楼旁向北骑，步道会随着河岸转向西北。', osm(168683877)),
    outdoor('way_394502003', 'Life Science Stairs', '生命科学楼台阶', -9.22, -128.3, -0.45,
      'This mapped stairway links the slope north of Woodburn to the Life Sciences area. In the game it follows the smooth hillside.',
      '这条台阶小径从伍德伯恩楼北坡通往生命科学楼一带。游戏里用连续的坡面表示台阶。', osm(394502003)),
  ];
  const icon='https://stories.wvu.edu/icon';
  places.push(
    outdoor('historic-marker','Woodburn Circle historic marker','伍德伯恩环形草坪纪念石',43.3,-58.75,-1.553,
      'Stand by the engraved plaque and frame the clock tower over the stone. Select winter after sunset to see the outline of Woodburn Hall in lights.',
      '站在纪念石前，抬头把钟楼与铭牌一起收入镜头。把季节调到冬季，日落后能看到灯带勾勒出伍德伯恩楼。',icon),
    outdoor('letters','WVU letters','WVU 立体字母',10.1,-61,-1.60,
      'Look for three golden letters near Martin Hall. Walk around the blue bases or switch to photo mode to frame a picture from the path.',
      '马丁楼旁的三枚金色字母各有一座蓝色底座。沿小径绕到正面，按 P 就能拍一张校园纪念照。',icon),
    outdoor('downtown-library','Downtown Campus Library','市中心校区图书馆',...(downtown?.view??[34,168]),downtown?.yaw??2.562,
      'Follow the brick wing to the glass atrium connecting the Downtown and Wise libraries. The curved reading rooms face downhill.',
      '顺着砖墙走向玻璃中庭，新馆和怀斯图书馆在这里相连。弧形阅览室朝向坡下。','https://library.wvu.edu/libraries/downtown'));
  const base = world.heightAt(13, -69);
  for (const [way, viewX, viewZ, zh, title] of viewpoints) {
    const id = 'way_' + way, b = buildings.get(id);
    if (!b) continue;
    const [x,z]=id===wiseId?wise.view:[viewX,viewZ];
    const name = title || b.name.replace(' (WVU)', '');
    const cx = b.ring.reduce((s, p) => s + p[0], 0) / b.ring.length;
    const cz = b.ring.reduce((s, p) => s + p[1], 0) / b.ring.length;
    const yaw = id===wiseId ? wise.yaw : way===154926873 ? 2.041 : Math.atan2(cx - x, z - cz);
    const difference = Math.round(world.heightAt(x, z) - base);
    const distance = Math.round(Math.hypot(x - 13, z + 69));
    const elevation = difference === 0 ? 'level with' : Math.abs(difference) + ' m ' + (difference > 0 ? 'above' : 'below');
    const elevationZh = difference === 0 ? '与草坪等高' : '比草坪' + (difference > 0 ? '高' : '低') + Math.abs(difference) + ' 米';
    const [url, description, descriptionZh] = stories[way] || [osm(way),
      'From here Woodburn Circle is ' + distance + ' m away in a straight line. You stand ' + elevation + ' the lawn. The mapped building rises about ' + Math.round(b.height) + ' m from its lower side.',
      '这里距伍德伯恩环形草坪直线约 ' + distance + ' 米，' + elevationZh + '。从低处一侧算起，模型中的楼高约 ' + Math.round(b.height) + ' 米。'];
    places.push({ id, name, zh, x, z, yaw, radius: 4, kind: 'building', footprintId: id,
      alias: b.name, description, descriptionZh, url, ...visits[id] });
  }
  // A small initial look-up keeps the entrance and skyline in the frame.
  for(const p of places)p.pitch=({'way_118545858':.075,'downtown-library':.077,
    'way_154926873':.035,'historic-marker':.018})[p.id]||0;
  const tours = walks.map(([name, zh, ways]) => ({name, zh, ids: ways.map(way => 'way_' + way)}));
  tours.push({name:'Downtown photo walk',zh:'市中心校区摄影漫步',
    ids:['historic-marker','letters','way_154926873','downtown-library','way_118545858']});
  return { places, tours };
}
