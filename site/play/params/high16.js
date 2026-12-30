import {northGrid,northHigh} from './north-high.js';

// #4404. Boughner Lane runs too close to the north house in the game.
// Retain only the upper part of the second pole, bracketed to the eave.
const side=northGrid(northHigh.way_154926998);
const wesley=(s,d)=>[133.67-.542104*s-.84031*d,255.92+.84031*s-.542104*d];
export const alley={
  lamp:[165.29,307.27],top:295.14,angle:2.49,
  wood:[169.02,285.72],cap:293.91,head:[174.05,288.35],peak:295.63,
  meter:[166.337,306.784],old:[166.75,306.13],right:[165.924,307.438],bin:[166.16,303.6],
  bay:[[157.22,294.03],[161.84,297.38]],
  // Bracket on wall 506 faces the parking lot.
  feed:side(15.66,4.43),riser:side(15.66,18.98),
};
export const high16Drops=[
  [alley.lamp,alley.head,9.48,8.36,.69],[alley.lamp,alley.head,9.31,8.19,.8],
  [alley.head,alley.wood,8.28,7.29,.18],[alley.head,alley.wood,8.08,7.12,.24],
  [alley.wood,alley.riser,7.06,5.74,.3],
];
// #2026. Two meter heads on each stem. Keep 485's existing lamp and tree.
export const south={
  meters:[[95.15,361.72],[84.54,375.9]],bin:[80.97,379.81],lamp:[80.25,380.22],
  angle:2.166,
  shop:[70.8,366.43],front:Math.atan2(-18.01,11.38),security:[.14,3.13],
  basket:2.73,
};
// #6108. Wire at the north corner and small white utility enclosure below.
export const northWall={
  hook:wesley(-3.57,.81),height:6.22,band:wesley(-3.18,.61),
  cleat:side(4,-.081),corner:side(.03,-.086),
};
// #6353. Rear pipes on a short plinth, not an entrance. Depth faces the alley.
export const bank={
  center:wesley(39.12,25.1),angle:2.144,
  lanterns:[wesley(71.26,.68),wesley(71.26,5.5)],
  pipes:[[-.78,1.71],[-.51,1.31],[-.23,2.03],[.054,1.48],[.31,1.81],[.63,2.29],[.88,2.04]],
};
export const high16Blocks=[
  [...alley.lamp,.122],[...alley.wood,.15],[...alley.meter,.24],[...alley.right,.11],[...alley.bin,.29],
  ...alley.bay.map(p=>[...p,.055]),...south.meters.map(p=>[...p,.066]),
  [...south.bin,.29],[...south.lamp,.115],
  ...[38.31,39.12,39.93].map(u=>[...wesley(u,25.76),.33]),
  ...bank.lanterns.map(p=>[...p,.12]),
];
