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
const tan=0xc9b79a,stone=0xd8d0c0,grey=0xb9b8b3,white=0xe9e7e0,concrete=0xcfc8ba;
const park={skin:'brick',tone:0xc08a78,ptac:true,top:[3,'siding',tan],bays:[7,2,'siding',grey],fascia:[.55,0xd9d5cb,.35],bands:null};
const village={skin:'siding',tone:0xe6dcc6,base:[1.5,'brick',0xe6c4b4],bays:[4,1,'siding',0xd9ab58],
  balconies:[4,2,white,1.35],fascia:[.42,white,.3]};
export const halls47={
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
  way_280940781:{skin:'archConcrete',tone:0xd3c4aa,base:[1.2,'stone',0xd9cdb6],pitch:3.2,glass:.95,tall:[.14,.9],shades:[0xc9cccd,.75]},
  way_1295130379:{skin:'brick',tone:0xc08a78,base:[4.2,'stone',0xe0d9ca],top:[2,'siding',grey],bays:[6,2,'siding',grey],bands:[stone,.2],shop:[0x33383c,0]},
  // Vandalia: brick piers alternate with white panel bays over an arcade.
  way_545331750:{skin:'brick',tone:0xc08a78,bays:[2,1,'siding',white],shop:[0x3c4248,0x9fb5a5],fascia:[.4,white,.5]},
  // South Agricultural Sciences: tall dark glazing, stone base and cornice.
  relation_19775485:{levels:1,pitch:3.1,glass:.74,tall:[.14,.8],base:[1,'stone',stone],fascia:[1,0xd9cdb6,.24],pane:0x8fa6a4},
  relation_6845217:{pitch:5.4,glass:.86,tall:[.16,.66],fascia:[1.25,0xb8674f,.6],bands:null,pane:0x86a7a0},
  way_1349468363:{pitch:3.6,glass:.96,tall:[.26,.76],bands:[0xc9a184,.16],pane:0x9ccabf},
  way_106856494:{skin:'stucco',tone:0xd5dce6,balconies:[1,0,0x7c2e3d,1.5]},
  way_587078594:{skin:'stucco',tone:0xdedace,pitch:5,glass:.8,tall:[.24,.8],piers:[10,.45,.2,0xc9bfa6]},
  way_1067654592:village,way_1067654593:village,way_1067654595:village,way_1067654597:village,
  way_1067654598:village,way_1067654599:village,way_1067654600:village
};
// Doors visible in a photograph: [edge, offset from its midpoint, rank 4].
// The camera bearing was cast onto the footprint. Two hall corners in the same
// frame agree within about four degrees, so allow about a metre along the wall.
export const doors47={
  way_610883813:[[7,0,4]],
  way_586735580:[[1,-4.2,4]],
  way_610883811:[[3,-14,4]],
  way_106856448:[[7,-.4,4]],
  way_280940785:[[3,-.2,4]],
  way_280940783:[[1,-.9,4]]
};
