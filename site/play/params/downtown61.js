// Stewart Hall and Hodges Hall: roof levels and wall lines from the 2018 USGS laser returns,
// checked against the 2026 county orthophoto. Metres, x east, z south. See docs/game/downtown61.md.
export const stewart={
  id:'way_154926910',
  // Crossing of the two ridges, the direction of the main ridge (away from University Avenue)
  // and of the wings. Local u runs with the main ridge, v with the wings towards the Mountainlair.
  centre:[51.87,94.85],u:[.853,.522],v:[.522,-.853],
  front:-12.9,half:8.5,wing:6,reach:20.7,rear:6.3,
  eaves:299.5,ridge:306.6,wingRidge:305,
  tower:{at:[36.68,98.13],r:3.75,belfry:299.6,eaves:308.7,top:315.9},
  turret:{at:[50.8,83],r:2.25,eaves:299.9,top:302.3},
  annex:{ring:[[61.59,92.09],[75.66,101.11],[68.28,112.79],[53.34,102.69]],eaves:295.6,top:298.2},
  chimney:[52.9,104,307.1],
};
export const local61=(u,v)=>[stewart.centre[0]+u*stewart.u[0]+v*stewart.v[0],stewart.centre[1]+u*stewart.u[1]+v*stewart.v[1]];

const bow=(()=>{ // chord z 92.6 to 80, 1.7 m deep
  const half=6.3,deep=1.7,r=(half*half+deep*deep)/2/deep,a=Math.asin(half/r),n=5;
  return Array.from({length:n+1},(_,i)=>{const t=a-2*a*i/n;return [-107.6-deep+r-r*Math.cos(t),86.3+r*Math.sin(t)];});
})();
export const hodges={
  id:'way_154927093',bow,
  // Clockwise on the map from the corner of Campus Drive and Beechurst Avenue.
  main:{ring:[[-105.3,135.7],[-105.3,92.6],...bow,[-105,80],[-105,74],[-84.5,74],[-84.5,135.7]],top:282.9},
  blocks:[
    {ring:[[-97.2,130],[-97.2,86.4],[-84.7,86.4],[-84.7,130]],low:282,top:286.1},
    {ring:[[-93.6,129.6],[-93.6,111],[-85.2,111],[-85.2,129.6]],low:285,top:289.8},
    {ring:[[-84.5,129.8],[-84.5,111.5],[-70,111.5],[-70,129.8]],top:286.1},
    {ring:[[-70,129.8],[-70,111.5],[-65.5,111.5],[-65.5,129.8]],top:282.6},
    {ring:[[-65.5,130],[-65.5,110.5],[-63.8,108.6],[-53,108.6],[-51.3,110.5],[-51.3,130],[-53.5,132.4],[-63.5,132.4]],top:280.5},
    // Low link towards Colson Hall.
    {ring:[[-63.7,131.9],[-51.3,126.9],[-38,131.7],[-37.5,143.4],[-43.3,157.2],[-59.4,152],[-63.7,149.5]],top:280.2},
    {ring:[[-54.9,137.5],[-39.7,142.4],[-43.6,156.9],[-59.3,151.8]],low:280,top:284.1},
  ],
  // Window centres of the four brick storeys and of the stone base.
  rows:[269.2,273.1,277,280.85],base:265.9,
  // From the south corner: [distance, width]. Pairs become one wide window in the top storey.
  groups:[[3.65,1.33],[6.04,1.33],[10.39,4.56],[14.77,1.33],[17.22,1.33],[21.66,4.62],[26.05,1.33],[28.51,1.33],[32.85,4.6],[37.25,1.33],[39.64,1.33]],
};
// Outer walls for walking and for the map.
export const rings61={
  [stewart.id]:[[-12.9,-8.5],[-12.9,8.5],[-9.4,8.5],[-9.4,10.4],[-6,11.6],[-6,20.7],[6,20.7],[6.3,8.5]].map(p=>local61(...p))
    .concat(stewart.annex.ring.slice(0,3),[[54.2,103.3]],[[6,-20.7],[-6,-20.7],[-6,-14.2],[-9.5,-14.4],[-12.8,-14.2],[-14.9,-12.2],[-14.9,-9.4]].map(p=>local61(...p))),
  [hodges.id]:[...hodges.main.ring.slice(0,-1),[-84.5,111.5],[-65.5,111.5],[-65.5,110.5],[-63.8,108.6],[-53,108.6],[-51.3,110.5],[-51.3,126.9],[-38,131.7],[-37.5,143.4],[-43.3,157.2],[-59.4,152],[-63.7,149.5],[-63.7,131.9],[-65.5,130],[-84.5,129.8],[-84.5,135.7]],
};
