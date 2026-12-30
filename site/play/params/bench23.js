// Dimensions in metres. Local +Z faces the sitter's feet; +X follows the slats.
// Sections [centre y, centre z, tilt, plank width]. The seat top at z=0 is .49.
export const timber={
  sections:[
    [.451,.229,-.67,.044],[.471,.185,-.15,.048],[.473,.130,.025,.048],
    [.472,.074,.012,.048],[.472,.018,0,.048],[.471,-.038,.025,.048],
    [.470,-.094,.06,.048],[.472,-.149,.20,.048],[.493,-.195,.88,.043],
    [.538,-.211,1.40,.043],[.588,-.216,1.48,.043],[.638,-.222,1.43,.043],
    [.688,-.231,1.36,.043],[.738,-.242,1.34,.043],[.788,-.254,1.32,.043],
    [.838,-.266,1.34,.043],[.898,-.278,1.36,.063]
  ],
  runner:[[.420,.23],[.425,.11],[.416,-.092],[.439,-.214],[.552,-.262],[.724,-.296],[.908,-.331]],
  arm:[[.414,.159],[.525,.203],[.637,.197],[.683,.12],[.687,-.098],[.66,-.223],[.61,-.272]],
  legs:[[[.407,.096],[.319,.091],[.15,.167],[.04,.169],[-.09,.169]],
        [[.413,-.155],[.283,-.125],[.13,-.186],[.028,-.187],[-.09,-.187]]],
  wood:[0xa6714b,0x925d3c,0x9d6d47,0xb38361,0x966544],
  ash:[0x947a63,0x886f58,0x876b52,0x897260,0x947762],
  iron:0x292829,rim:0x404044,bolts:0x9f9b8f
};
// USGS seat-band fit and #350 guard return. East to south positive; lamp estimated.
export const slope={x:-43.85,z:-143.56,r:2.86,a:.275,b:1.323,rail:3.235,
  edge:[-.79,2.58],base:272.182,
  path:[[-33,-159.7],[-46.08,-145.1],[-54.89,-137.15]],inset:1.05};
export function polar(a,r=slope.r){
  return [slope.x+r*Math.cos(a),slope.z+r*Math.sin(a)];
}
export const benchBlocks=[[slope.x,slope.z,.17]];
for(const [a,b,r,t,n] of [[slope.a,slope.b,slope.r,.285,7],[...slope.edge,slope.rail,.083,34]]){
  for(let i=0;i<=n;i++)benchBlocks.push([...polar(a+(b-a)*i/n,r),t]);
}
