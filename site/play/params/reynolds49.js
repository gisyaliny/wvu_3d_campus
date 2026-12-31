// Reynolds Hall from four posed photographs (2022 to 2025) and one 2026 street view.
// Metres. x east, z south, y elevation. s runs left to right for a viewer who faces
// the wall. Method, residuals and the list of guesses: docs/game/reynolds49.md.
export const block={
  ne:[-154.10,2.21],nw:[-185.59,5.68],sw:[-178.83,95.15],inner:[-155.20,92.70],step:[-156.30,82.20],se:[-145.49,81.03],
  skirt:270.40,top:284.70,coping:285.10,
  rows:[[271.60,275.45],[276.00,279.85],[280.40,284.10]],
  bands:[[270.75,271.60],[275.45,276.00],[279.85,280.40],[284.10,284.70]]
};
const cells=(first,pitch,n,width)=>Array.from({length:n},(_,k)=>[first+k*pitch,first+k*pitch+width]);
// kind: w full glass, l glass on the left of a recessed brick panel, r glass on the
// right, c corner glass, v open or built elsewhere.
const mark=(list,wide,narrow)=>list.map(([a,b],k)=>[a,b,wide.includes(k)?'w':narrow]);
const north=cells(8,3.52,6,2.45).map(c=>[...c,'l']);
const west=cells(25.30,3.066,21,2.30);
const westRow=(wide,...tall)=>[...mark(west,wide,'r').filter((_,k)=>!tall.flat().includes(k)),
  ...tall.map(([a,b])=>[west[a][0],west[b][1],'v'])].sort((a,b)=>a[0]-b[0]);
const nearWest=cells(3.95,3.03,4,2.25);
const east=cells(4,2.98,24,2.28);
const southWest=cells(4,3.35,4,2.35).map(c=>[...c,'l']);
export const faces={
  north:{from:'ne',to:'nw',rows:[[...north,[29.2,31.68,'c']],[...north,[29.2,31.68,'c']],[...north.slice(0,3),[18.4,31.68,'v']]]},
  west:{from:'nw',to:'sw',rows:[
    [[0,3.05,'c'],...mark(nearWest,[],'r'),[16.6,24.6,'v'],...westRow([6,7,8,9,10,11,12],[4,5])],
    [[0,3.05,'c'],...mark(nearWest,[0,1,2,3],'r'),[16.6,24.6,'v'],...westRow([0,1,2,3,17,18,19,20],[4,5],[15,16])],
    [[0,24.6,'v'],...westRow([9,10,11,12,13,14],[15,16])]]},
  // Seen from Beechurst the wall runs from the south corner to the north corner.
  east:{from:'se',to:'ne',flip:true,rows:[mark(east,[4,5,6,7,8,9,16,17,18],'l'),mark(east,[4,5,7,8,18,19,20],'l'),mark(east,[4,5,6,7,8,16,17,18],'l')]},
  south:{from:'sw',to:'inner',rows:[0,1,2].map(()=>[[0,1.7,'c'],...southWest])},
  return:{from:'inner',to:'step',rows:[[],[],[]]},
  southEast:{from:'step',to:'se',rows:[0,1,2].map(()=>[[2.2,3.7,'w']])}
};
// Two-storey glass on the west wall: left, right, lower and upper row.
export const tall={west:[[4,5,0,1],[15,16,1,2]].map(([a,b,low,high])=>[west[a][0],west[b][1],low,high])};
export const bay={west:[[16.6,24.6,0],[16.6,24.6,1],[15.5,24.6,2]],deep:2.5,shallow:.25};
export const loggia={north:18.4,west:15.5,depth:[4.6,5.6],rail:281.35,columns:[3.1,14.9]};
export const lobby={floor:261.62,northInset:3.0,westInset:2.35,end:25.2,
  columns:[3.3,14.9],seats:[8.5,24.4,267.5]};
// Limestone on the river side: outline of its top edge, then eighteen tall openings.
export const base={top:268.0,foot:254.4,edge:[[10.4,261.9],[11.2,262.4],[15.8,264.4],[18.2,264.7],[25,268.0]],
  openings:cells(26,3.16,18,2.1),sill:256.4,head:265.0,spandrel:[260.7,261.9],
  columns:Array.from({length:8},(_,k)=>24.55+k*9.1),clerestory:.95};
export const podium={terrace:267.55,piers:31,columns:[4.6,14.8,23.8],inset:2.3};
export const screen={ring:[[-177.6,25.6],[-157.3,23.4],[-151.6,71.7],[-173.9,73.6]],top:288.6,roof:287.2};
// Zinc pavilion: eave corners clockwise from the river side, and the hip.
export const pavilion={
  nw:[-173.96,268.65,-14.37],n:[-166.52,268.55,-18.64],ne:[-153.94,268.70,-16.62],se:[-152.15,268.55,3.70],sw:[-171.25,268.10,7.40],
  hip:[-167.72,269.55,-10.37],soffit:[265.95,265.40],foot:261.9
};
export const vestibule={a:[-172.58,4.47],b:[-177.11,4.91],depth:3.8,top:265.52,foot:261.45};
export const louvre={ring:[[-154.7,93.4],[-155.6,83.3],[-141.35,82.75],[-140.9,92.9]],top:267.1,foot:260.6};
// Outside stair between the terrace and the street, beside the pavilion.
export const stair={top:[-150.55,2.4,267.58],bottom:[-151.35,-12.2,261.75],width:2.7,steps:36};
// Ground a walker cannot enter: glass line, stone base, podium and pavilion.
export const footprint=[[-178.83,95.15],[-184.55,19.3],[-183.0,19.3],[-183.35,8.75],[-177.0,8.6],[-177.11,4.91],[-172.58,4.47],
  [-173.96,-14.37],[-166.52,-18.64],[-153.94,-16.62],[-152.95,-10.2],[-149.7,-10.0],[-148.6,4.33],[-145.79,27.53],[-141.49,80.68],[-140.9,92.9]];

// Ground built after the 2018 survey. tools/grade48.py writes these levels into
// the 1 m ground: ring, level at its north end, level at its south end.
export const pads=[
  {ring:[[-189,20.4],[-189,-7.6],[-186.6,-9.4],[-187.8,-27.6],[-176.6,-30],[-176.4,-50],[-151.6,-50],[-151.5,3],[-155,20.4]],levels:[261.4,261.4],east:261.8},
  // Bank cut back to the foot of the block wall and its cast corner.
  {ring:[[-193.4,-27.4],[-188.4,-27.4],[-187.4,-9.7],[-189.8,-7.4],[-189.8,2],[-193.4,-4]],levels:[256,256]},
  {ring:[[-189,20.4],[-184,20.4],[-184,29],[-189,29]],levels:[261.4,256.6]},
  {ring:[[-189,29],[-182.2,29],[-179.6,62],[-189,62]],levels:[256.6,255.6]}
];
// Walls that hold these levels up: outer face line, top at both ends, stone type.
// Each covers the metre that the ground takes to climb behind its face.
export const retaining=[
  {line:[[-190.05,20.6],[-190.05,-7]],tops:[261.55,261.55],kind:'smooth'},
  // The block wall stands 2.4 m behind the cast wall, with this face between them.
  {line:[[-190.05,-7],[-187.5,-9.3]],tops:[261.55,261.55],kind:'cast'},
  {line:[[-187.5,-9.3],[-188.7,-28.5]],tops:[261.55,261.55],kind:'block'},
  {line:[[-188.7,-28.5],[-177.3,-31]],tops:[261.55,261.55],kind:'block'},
  {line:[[-177.3,-31],[-177.1,-45]],tops:[261.55,260.4],kind:'block'},
  {line:[[-190.05,29],[-190.05,20.6]],tops:[256.75,261.55],kind:'smooth'},
  {line:[[-190.05,54],[-190.05,29]],tops:[255.95,256.75],kind:'smooth'},
  {line:[[-190.05,62],[-190.05,54]],tops:[254.4,255.95],kind:'smooth'},
  // South of the building: block wall below the drop-off, then a short cast return.
  {line:[[-177.9,113.6],[-179.4,95]],tops:[261.65,261.65],kind:'block',cap:3},
  {line:[[-181.8,114.8],[-177.9,113.6]],tops:[261.5,261.65],kind:'cast',cap:.35}
];
export const louvrePanel=[[-190.05,18.6],[-190.05,11.9],257,259.9];
export const steps49={from:[-187.2,20.4,261.4],to:[-187.2,29,256.6],width:3.1,count:30};
export const lawns=[
  [[-186.2,-23.6],[-179.2,-26.6],[-178.1,-14.6],[-185.6,-10.2]],
  [[-186.4,-5.8],[-177.6,-10.4],[-176.8,3],[-186.2,3.3]]
];
export const beds49=[
  [[-172.4,-19.6],[-164.5,-20.2],[-168.5,-17.2]],[[-174.6,-12.6],[-173.9,-12.8],[-173.5,-9.6],[-174.4,-9.6]],
  [[-174.2,-7.4],[-173.2,-7.4],[-172.8,-1],[-173.8,-1]],[[-151.9,-20.6],[-161,-21.3],[-161,-20.6],[-152,-19.9]]
];
export const plaza49=[[-189,20.4],[-189,-7.6],[-186.6,-9.4],[-187.8,-27.6],[-177.6,-30],[-172.2,-26],[-172,-19.5],[-151.5,-19.4],[-151.5,3],[-166,20.4]];
// Light posts on the lawns and walks, the lamp at the court, and three young trees.
export const bollards49=[[-186.4,-21.5],[-186.1,-16],[-186.2,-6.4],[-186.7,-1],[-186.6,5.5],[-178.4,-22.6],[-177.4,-15],[-173.2,-11],[-172.7,-5],[-172.4,.8],[-169.5,-18.6],[-163.6,-20.1]];
export const lamps49=[[-179.3,-28.6],[-186.2,42]];
export const trees49=[[-179.8,-21.5,3.6,1.2,'#c55d30'],[-180.4,1.6,4.2,1.4,'#c55d30'],[-170.2,-18.6,3.4,1.3,'#da9526']];

// Paths as built. The map draws them on the slope that was there before.
const paths={
  1500281811:[[-187,-6.6],[-178.6,-13.6],[-174.5,-17.2],[-166.8,-20.5],[-154.1,-19.9],[-147,-17.5]],
  1500281810:[[-187.2,20.4],[-187,-6.6]],
  1500281809:[[-191.7,86],[-188.6,86.1],[-188.3,56],[-187.2,52.5],[-187.2,20.4]],
  1500281812:[[-187,-6.6],[-185.6,-10.4],[-186.5,-25.4],[-179.65,-29.4],[-175.2,-33.8],[-172.1,-40.5],[-171.7,-45.9],[-175.3,-55.9],[-166.1,-58.5],[-167.2,-65.2],[-164.4,-67.9],[-157.7,-67.8]],
  1500281817:[[-179.65,-29.4],[-178.6,-21],[-176.45,-14.9],[-175,3.2]],
  1500281818:[[-151.3,-14.5],[-154.4,-21.8]]
};
export const path49=road=>paths[road.way]?{...road,kind:'footway',points:paths[road.way]}:road;
// The walls and tall windows are in plain view from the river in the 2022 photograph.
const near=([x,z])=>x<-149&&(x>-191.5&&z>-31&&z<56||x>-206&&z>-31&&z<22||x>-203&&z>=22&&z<60);
export const clear49=tree=>!near(tree);
// Trees that close the river bank in the photographs. Places are filled in at random,
// clear of the Caperton Trail: x, z, height, crown radius.
export const bank49=[
  [-213,-32.9,13,3.3],[-209.5,-33.5,9,3.1],[-214.8,-28.4,8.5,2.9],[-210.9,-29.1,14.9,3.3],[-208.6,-26.1,14.1,2.7],[-217.2,-20.6,9.8,3.8],[-206.2,-21.7,10.6,3.8],[-212.6,-16.7,7.7,2.7],
  [-209.2,-17.1,11.2,3.4],[-212.8,-15,13.9,2.8],[-209.1,-15.3,13.1,3.7],[-214.6,-10.8,10.8,3.2],[-206.2,-10.3,7.5,3.3],[-213.5,-7.3,11.4,3],[-209.8,-6.8,11.3,2.5],[-213.7,-4.2,11.8,3.4],
  [-209.3,0.6,9.2,3.2],[-213.2,5.5,14,2.9],[-209.6,4.1,7.8,3],[-210.5,8.9,8.2,3.7],[-210.3,10.6,12.1,2.7],[-209.6,26.9,14.3,2.6],[-207,26.2,12.2,3.4],[-209.2,31.4,12.3,3.6],
  [-206.4,29,12,3.4],[-205.5,45.5,12.6,2.5],[-205.4,48.6,9.7,3.8],[-203,51.2,8.2,3.5],[-203,63.7,9.6,3.7],[-204.8,66.9,12.1,2.4],[-202.6,66.1,13.6,2.6],[-202.4,70.2,8.7,3],
  [-199.2,70.8,7.8,3.6],[-195.5,70.9,7.4,3.4],[-205.2,75,14.6,3.8],[-202.6,74.3,14.6,2.9],[-198.8,79.4,14.7,3.7],[-201.9,82.2,10.7,3.2],[-197,88.5,9.1,2.2],[-203.1,101,12.9,3],
  [-198.8,100.8,14.3,3.2]
];
// Grass and low growth between the walls and the water.
export const slope49=[[-216,-45],[-191,-45],[-189,-28.8],[-187.8,-9.4],[-190.2,-7.2],[-190,60],[-184,64],[-179,98],[-216,98]];
// Stops for walkers along the walls, and round posts on the terrace.
export const blocks49=[
  ...retaining.flatMap(({line:[[a,b],[c,d]],cap=1.15})=>{
    const l=Math.hypot(c-a,d-b),n=Math.ceil(l/.7);
    return Array.from({length:n+1},(_,i)=>[a+(c-a)*i/n+(cap>2?2:.45),b+(d-b)*i/n,.4]);
  }),
  ...bollards49.map(p=>[...p,.12]),...lamps49.map(p=>[...p,.16]),...trees49.map(([x,z])=>[x,z,.18])
];
