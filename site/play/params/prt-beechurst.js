// Relative to Beechurst stop, metres. See docs/game/pilot-beechurst.md
// and docs/game/beam-round10.md. u is right of the active route.
// [s, left and right extents] from transverse USGS returns, with tapered
// ends and enough width to carry the unmodified two riding lanes.
export const bee={
  deck:269.96,near:45,gap:3.5,flat:19,sigma:1.5,
  bevel:[-1,-12.1,.78],
  clear:[[-70,-46],[82,111]],
  steel:{
    ribs:[.32,1.65,2.97],slab:-.26,foot:-.91,flange:.2,
    edge:-1.48,rail:.68,post:2.3,
    sections:[
      [[-106,3.22,3.22],[-95,3.22,3.5],[-75.5,3.22,4.62],[-67,3.22,6.1],
       [-60,3.28,8.42],[-54,4.78,8.58],[-45.2,6.93,8.26],[-40,7.4,8],[-30,3.22,3.22]],
      [[52,3.22,3.22],[62,8.3,7.7],[68.5,8.05,7.45],[76,6.96,6.9],
       [82,5.96,6.22],[94,3.88,5.14],[105,3.22,4.51],[118,3.22,4.17],
       [150,3.22,4.4],[163,3.22,3.22]],
    ],
    // s, u of shaft centre, shaft width, depth, wall abutment.
    piers:[[-95,1.3,1.08,1.22],[-75.5,1.25,1.44,1.28],[-33,.26,3.2,1.34,1],
      [67.8,-1.75,7.8,1.54,1],[117.16,1.65,1.44,1.28],[149.26,1.65,1.08,1.22]]
  }
};
