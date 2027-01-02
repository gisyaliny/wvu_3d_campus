// What the street photographs show on the larger campus halls and the
// generated envelopes lack: cladding zones, panel bays, piers, balconies,
// blind walls and doors. Read by eye from one to three panoramas per hall.
// The photographed sides set the treatment and the other sides repeat it, so
// this remains an estimate. Dimensions are approximate, not surveyed.
//
//   skin,tone        wall finish and colour
//   levels,pitch     storeys and window spacing
//   glass,tall       window width share, [sill,head] as shares of a storey
//   blind            no windows (louvres between the piers when true)
//   only             'top' keeps the uppermost window row
//   base,top         [metres above base | storeys below roof, finish, tone]
//   bays             [every,wide,finish,tone] panel strips, in window columns
//   piers            [spacing,width,depth,tone,start] projecting verticals
//   bands            [tone,height] a course at every storey
//   shades           [tone,depth] sun shelves over each window row
//   fascia           [height,tone,depth] roof edge
//   balconies        [every,at,rail tone,depth]
//   shop             [head tone, awning tone] glazed ground floor
//   ptac             dark louvre panels beside the windows
//   pane             glass tint
//   faces            {edge:[finish,tone]} for single walls
//   sides            {edge:{...}} replaces entries for single walls
//   shutters,roof    tones
//   family           replaces a family the photographs contradict
//   porticos         [edge,offset,width,height,depth,columns,tone,'rail'|'gable']
const tan=0xc9b79a,stone=0xd8d0c0,grey=0xb9b8b3,white=0xe9e7e0,concrete=0xcfc8ba;
const park={skin:'tonedBrick',tone:0x96503f,ptac:true,top:[3,'siding',tan],bays:[7,2,'siding',grey],fascia:[.55,0xd9d5cb,.35],bands:null};
const village={skin:'siding',tone:0xe6dcc6,base:[1.5,'tonedBrick',0x99604f],bays:[4,1,'siding',0xd9ab58],
  balconies:[4,2,white,1.35],fascia:[.42,white,.3]};
export const halls47={
  way_545331744:{roof:0xa82f47},
  // Caperton: split-face block between deep piers, small high louvres.
  way_106960810:{skin:'archConcrete',tone:0xe3d6b9,blind:true,piers:[7.2,1.7,.95,0xb9b9b5],fascia:[.4,0xdad9d3,.18]},
  // The gyms: ribbed tan block without windows under a dark brown fascia.
  way_96974719:{skin:'archConcrete',tone:0xcdb898,blind:true,piers:[5.2,.55,.26,0xbfa988],fascia:[1.15,0x514438,.32]},
  way_335698935:{skin:'archConcrete',tone:0xcdb898,blind:true,piers:[5.2,.55,.26,0xbfa988],fascia:[1.0,0x514438,.32]},
  // Basketball practice: block walls with one dark ribbon below the roof.
  way_967423533:{skin:'archConcrete',tone:0xd6c4a8,only:'top',glass:.97,pitch:3.2,tall:[.2,.86],
    fascia:[.42,0x4c4640,.55],pane:0x8b98a2},
  way_335698275:{base:[1.3,'stone',stone],top:[1,'stucco',0xe0d0b0],bands:[stone,.2],fascia:[.45,white,.35]},
  // University Park.
  way_610883813:{...park,top:[5,'siding',tan]},
  way_610883809:{...park,top:[4,'siding',tan]},
  way_395652636:{...park,top:[3,'siding',tan]},
  way_610883812:{...park,top:[1,'siding',tan]},
  way_610883810:{...park,ptac:false,top:[1,'siding',tan],bays:[5,3,'siding',0xa09a8d],balconies:[5,1,0x3f4245,1.3]},
  way_610883811:{...park,ptac:false,top:[1,'siding',tan],bays:[5,3,'siding',0xa09a8d],balconies:[5,1,0x3f4245,1.3],
    shop:[0x474b4e,0x2f5a93]},
  way_335698455:{bands:[stone,.34],tall:[.2,.86],base:[.9,'stone',stone]},
  // Suncrest Center: wide green-tinted groups between pale stone courses.
  way_586735580:{pitch:4.6,glass:.8,bands:[stone,.42],pane:0x9fc4ba,fascia:[.5,stone,.2]},
  way_280940782:{skin:'archConcrete',tone:0xe6e2d8,pitch:2.7,glass:.52,tall:[.32,.74]},
  way_280940783:{skin:'archConcrete',tone:0xe2d2b2,pitch:3.6,glass:.42,tall:[.2,.84],piers:[3.6,.42,.28,0xd8c8a8]},
  // Precast fins above a plain ground floor.
  way_280940785:{skin:'archConcrete',tone:0xcabfa8,pitch:3,glass:.3,piers:[1.5,.2,.34,0xd3c9b4,4]},
  way_280940781:{skin:'archConcrete',tone:0xd3c4aa,base:[1.2,'stone',0xd9cdb6],pitch:3.2,glass:.95,tall:[.3,.8],
    // The south front and the glazed wing are drawn by clinic67.js on plain walls.
    sides:Object.fromEntries([6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23].map(j=>[j,{blind:true,base:null}]))},
  way_1295130379:{skin:'tonedBrick',tone:0x96503f,base:[4.2,'stone',0xe0d9ca],top:[2,'siding',grey],bays:[6,2,'siding',grey],bands:[stone,.2],shop:[0x33383c,0]},
  // Vandalia: brick piers alternate with white panel bays over an arcade.
  way_545331750:{skin:'tonedBrick',tone:0x96503f,bays:[2,1,'siding',white],shop:[0x3c4248,0x9fb5a5],fascia:[.4,white,.5]},
  // South Agricultural Sciences: tall dark glazing, stone base and cornice.
  relation_19775485:{levels:1,pitch:3.1,glass:.74,tall:[.14,.8],base:[1,'stone',stone],fascia:[1,0xd9cdb6,.24],pane:0x8fa6a4},
  relation_6845217:{pitch:5.4,glass:.86,tall:[.16,.66],fascia:[1.25,0xb8674f,.6],bands:null,pane:0x86a7a0},
  way_1349468363:{pitch:3.6,glass:.96,tall:[.26,.76],bands:[0xc9a184,.16],pane:0x9ccabf},
  way_106856494:{skin:'stucco',tone:0xd5dce6,balconies:[1,0,0x7c2e3d,1.5]},
  way_587078594:{skin:'stucco',tone:0xdedace,pitch:5,glass:.8,tall:[.24,.8],piers:[10,.45,.2,0xc9bfa6]},
  way_1067654592:village,way_1067654593:village,way_1067654595:village,way_1067654597:village,
  way_1067654598:village,way_1067654599:village,way_1067654600:village
};
// The smaller halls, each from one rectified view with the footprint overlaid.
const red=0x9d5645,cream=0xe8dcc0,trim=0xf1eee6;
Object.assign(halls47,{
  way_394509180:{skin:'siding',tone:0xeeece4,ptac:true,faces:{1:['tonedBrick',0x8d7363],3:['tonedBrick',0x8d7363]},fascia:[.3,white,.2]},
  way_1583351544:{skin:'tonedBrick',tone:0xba8055,fascia:[.35,0xe5dfd2,.5]},
  // Photographed under construction in July 2026: pink panels, no glazing yet.
  way_1583351545:{skin:'stucco',tone:0xcba48f},
  // A parking deck, not offices.
  way_276915119:{family:'garage',skin:'archConcrete',tone:0xbdb6a8,levels:3,pitch:9,glass:.93},
  way_468563329:{skin:'tonedBrick',tone:red,levels:1,pitch:4.2,glass:.76,tall:[.1,.84],base:[.6,'stone',stone]},
  way_254097489:{skin:'siding',tone:0xf0f0ec,pitch:5.5,glass:.34,levels:1,tall:[.38,.66]},
  way_277607752:{skin:'siding',tone:0xc9b08c,base:[1.1,'tonedBrick',0x9c7560],fascia:[.3,0x6d5645,.6],roof:0x8d7461},
  way_845501440:{skin:'siding',tone:0xc4b592,fascia:[1.1,0x8c3a48,.35],pitch:5.2,glass:.26,tall:[.4,.82]},
  way_845501439:{skin:'stucco',tone:0xb9bb9f,pitch:6,glass:.8,tall:[.2,.86],pane:0x59605e},
  way_586713757:{skin:'tonedBrick',tone:0x7a4436,shop:[0x33383c,0x55534d],fascia:[.4,stone,.2]},
  way_106856470:{skin:'stucco',tone:0xe9dfc4,base:[2.2,'stucco',0xcf9c3c],top:[1,'siding',0xb9444c]},
  way_545320304:{skin:'stucco',tone:0xd6b8a2,base:[1.1,'stone',0xcfc0a8]},
  // Another of the split-block gyms: piers, green eave, no windows.
  way_1473640490:{skin:'archConcrete',tone:0xcbb092,blind:true,base:[.8,'stone',0xc2b8a8],piers:[7,.7,.3,0xbd9c7c],fascia:[.55,0x47604f,.6]},
  way_280940982:{skin:'tonedBrick',tone:red,pitch:4.2,shop:[0x33383c,0],fascia:[.45,trim,.9]},
  way_280940984:{skin:'siding',tone:0xe6e7e0,blind:true,fascia:[.2,0xc9cbc6,.12]},
  way_154927095:{skin:'tonedBrick',tone:red,fascia:[.3,trim,.35]},
  way_106846309:{pitch:4,glass:.38,skin:'stone',tone:0xe6d3b2,balconies:[6,2,0x3b4a42,1.1],fascia:[.3,0x44564c,.25]},
  way_154926986:{skin:'stucco',tone:0xdccaae,fascia:[.35,trim,.25]},
  way_1551086873:{skin:'tonedBrick',tone:red,fascia:[.25,trim,.3]},
  way_586724416:{skin:'stone',tone:0xdfd5c4,top:[1,'stucco',0xb9a692],fascia:[.3,0x7e6d5e,.5]},
  way_1067654591:village,way_1067654594:village,
  way_1067654596:{...village,balconies:null,bays:null,tone:0xe0c68e,porticos:[[3,0,20,3,2.4,6,white]]},
  way_154926963:{skin:'tonedBrick',tone:red,porticos:[[1,0,9,8.4,2.2,4,trim]]},
  way_1381171020:{levels:2,glass:.3,skin:'tonedBrick',tone:0x9a5342,bays:[5,2,'siding',0x9c8562],shop:[0x33383c,0],fascia:[.4,0xdedad0,.5]},
  way_154926974:{skin:'siding',tone:cream,base:[1.6,'stone',0xc7b8a2],porticos:[[3,0,16,5.6,2.4,6,trim,'rail']]},
  way_394498870:{skin:'tonedBrick',tone:0x7a493c,base:[1,'stone',stone],bands:[stone,.18]},
  // St. John's: brick nave behind a stone street front.
  way_117996108:{skin:'tonedBrick',tone:0x9c5442,faces:{1:['stone',0xe2d6bf]}},
  way_545341119:{pitch:4.4,glass:.4,skin:'tonedBrick',tone:0xa8806c,shutters:0x6f979b,balconies:[5,2,0x57483f,1.1]},
  way_545341118:{pitch:4.4,glass:.4,skin:'tonedBrick',tone:0x8a6656,shutters:0x4d7672},
  way_394498872:{skin:'tonedBrick',tone:0x9a7450,roof:0xc26e52,fascia:[.3,0x9c5b44,.5]},
  way_277604008:{skin:'tonedBrick',tone:0x6b463b,top:[1,'siding',0xdccfae],fascia:[.25,trim,.3]},
  way_394498875:{skin:'tonedBrick',tone:red,fascia:[.4,trim,.35]},
  way_556862468:{skin:'tonedBrick',tone:red,shutters:trim,base:[1,'stucco',0xe6e2d8],fascia:[.35,trim,.3],
    porticos:[[2,2.4,4.6,5.6,1.5,4,trim,'gable']]},
  way_1079267104:{skin:'tonedBrick',tone:0xb0664d,fascia:[.55,0x6a6058,.7]},
  way_154927067:{skin:'stucco',tone:0xe9e8e3,only:'top',pitch:4.2,glass:.4,pane:0x7fa8d8},
  way_525757121:{skin:'tonedBrick',tone:red,base:[1.1,'stone',0xcbbda6],fascia:[.4,trim,.4],porticos:[[5,0,4.2,6.6,2.2,4,trim]]},
  way_154926972:{skin:'tonedBrick',tone:red,shutters:trim,porticos:[[1,0,10.8,3,2.6,6,trim,'rail']]},
  way_587078597:{skin:'siding',tone:0xf0eee6,levels:1,pitch:2.8,glass:.3,tall:[.34,.74]},
  way_448351301:{skin:'siding',tone:0xece6cc,shutters:0x33463b,fascia:[.3,0x33463b,.4],porticos:[[17,0,4.2,3,2,3,trim]]},
  way_120257804:{skin:'tonedBrick',tone:0xb5614a,fascia:[.4,trim,.35]},
  way_280274875:{skin:'tonedBrick',tone:0xa34f3f,shop:[0x33383c,0xe5b63a],fascia:[.4,0xd9d9d6,.25]},
  way_120258191:{levels:1,glass:.3,tall:[.4,.72],skin:'stucco',tone:0xe8e3d4,fascia:[.55,0xa05f4e,.5]},
  way_154927076:{skin:'tonedBrick',tone:0xc79c73,porticos:[[1,-5.4,6,2.7,2.4,4,trim,'gable']]},
  way_154926979:{skin:'tonedBrick',tone:0xa85a42,porticos:[[0,0,5.6,7.4,1.8,4,trim]]},
  way_154926984:{skin:'tonedBrick',tone:0x7f4c3f,porticos:[[2,0,6.4,5.4,2.2,5,trim,'rail']]},
  way_1378457261:{skin:'tonedBrick',tone:0xcdb78d,roof:0xc98a66,pane:0x8fb0dc},
  way_967438996:{skin:'stucco',tone:0xb96f5d,blind:true},
  way_1378457263:{skin:'tonedBrick',tone:0x96483b},
  way_277604006:{skin:'tonedBrick',tone:0x9a7a60,fascia:[.3,0x5c4a3c,.95],roof:0x857a70},
  way_1551086879:{skin:'siding',tone:0x5b7087},
  way_1551086878:{skin:'siding',tone:0x6b8595,pitch:3.2,base:[2.3,'siding',0xd6c8a8]},
  way_106960758:{skin:'siding',tone:0xb1cbe2,blind:true},
  way_1380927354:{skin:'siding',tone:0xa3aec1,porticos:[[1,0,11.4,2.7,1.8,5,0x5f656c]]},
  way_545341134:{skin:'tonedBrick',tone:0x886448},
  way_1368855069:{skin:'siding',tone:0xece0b8,levels:1,pitch:4.2,glass:.27,tall:[.42,.76],shutters:0x2f4470,base:[.9,'stone',0x9a9488]},
  way_545341120:{skin:'siding',tone:0x47635a,pitch:4,fascia:[.2,0x8e4038,.25]},
  way_587078596:{skin:'siding',tone:0xf2f1ec,pitch:3.8,glass:.24,tall:[.3,.66],base:[2.3,'stucco',0x5f666d]},
  way_545341131:{skin:'siding',tone:0xf2f1ec,blind:true},
  way_545331748:{skin:'tonedBrick',tone:0x9c5a48,blind:true}
});
// Doors visible in a photograph: [edge, offset from its midpoint, rank 4].
// The camera bearing was cast onto the footprint. Two hall corners in the same
// frame agree within about four degrees, so allow about a metre along the wall.
// Rank 5 is a vehicle door: [edge, offset, 5, width, tone].
// A tone after rank 4 means a single solid door.
export const doors47={
  way_610883813:[[7,0,4]],
  way_586735580:[[1,-4.2,4]],
  way_610883811:[[3,-14,4]],
  way_106856448:[[7,-.4,4]],
  way_280940785:[[3,-.2,4]],
  way_280940783:[[1,-.9,4]],
  way_394509180:[[1,-8.2,4,0xcbb79a]],
  way_845501440:[[9,-2.8,4,0xeceae4]],
  way_280940982:[[3,7.5,4],[3,19.5,4]],
  way_1551086873:[[20,.1,4,0x8a4036]],
  way_586724416:[[2,-3.6,4],[2,5.6,4]],
  way_1067654596:[[3,-.2,4]],
  way_545341118:[[3,-1.5,4]],
  way_556862468:[[2,2.4,4]],
  way_1079267104:[[2,0,4]],
  way_154927067:[[4,-2.3,5,4,0x4f86c4]],
  way_154926972:[[1,4.4,4,0xf1eee6]],
  way_587078597:[[0,-11.9,4,0xd8d6cf]],
  way_448351301:[[17,.4,4]],
  way_154927076:[[1,-5.4,4,0xf1eee6]],
  way_154926979:[[0,0,4,0xf1eee6]],
  way_154926984:[[2,0,4,0xf1eee6]],
  way_1378457261:[[3,1.15,5,2,0xf0eee8],[3,-1.15,5,2,0xf0eee8]],
  way_1378457263:[[3,3.7,4,0xe9e7e0]],
  way_154927009:[[3,.5,4,0xeceae4]],
  way_280274699:[[1,2.6,4]],
  way_545341120:[[3,-4.6,4,0x8f3f37]],
  way_545341131:[[1,0,5,4.6,0xe9e7e0]],
  way_545331748:[[2,0,5,4.4,0xa7a59f]],
  way_1240489003:[[3,4.6,4,0xeceae4]]
};
