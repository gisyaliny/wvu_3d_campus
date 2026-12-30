// Arnold Hall (#3 only) corrected ring in roof20.js; metres in edge frame.
// Positive local u runs to the left when viewed from outside. For evidence
// and limits of the inferred steps, see docs/game/arnold20.md.
export const arnoldStep={id:'way_154518805',edge:3,u:.68,level:300.95,width:4.8,lip:3.36,end:4.8,side:.48};
export const arnold={
  cap:[304.23,5.9,.38],terrace:[300.79,300.63,300.47,300.31],
  jamb:[2.37,1.115,303.29],posts:[.39,1.34,2.39,3.46,4.52],
  // Historical entrance, way_154518805_1. Underside panel and vent layout estimated.
  soffit28:{ribs:[1.04,2.42,3.69],vents:[-.52,.52],ventDepth:3.78},
  curbs:301.10,datum:305.12,
  band:[2.58,305.96,332.95],wall:[-6.24,6.23],
  // Central continuous glazed strip, blue-green infills. Upper rows
  // clipped in the reference continue at the same nominal pitch.
  rows:9,light:[1.34,1.48,.39],ground:[-5.87,6.45,2.73,302.08,304.04],
  plate:[-5.62,305.84,4.96,.32],units:[4,6,7]
};
