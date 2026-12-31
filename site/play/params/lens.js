// Vertical field of view in degrees, boom in metres. Prevent a 72 degree
// vertical lens from opening beyond 104 degrees across a laptop display.
export const followLift=back=>1.61+.115*Math.min(back,5.75);

// How far the camera draws, and how far whole landmarks stay loaded. Touch devices
// keep the short view. Metres.
export const sight={far:5200,touch:960,landmark:3400,minor:1800};

export function explorationLens(aspect){
  const radians=Math.PI/180;
  const maxWide=96;
  const degrees=aspect<1?74:Math.max(36,Math.min(61,2*Math.atan(Math.tan(maxWide*radians/2)/aspect)/radians));
  const tangent=Math.tan(degrees*radians/2);
  return {degrees,boom:Math.max(4.41,3.38/tangent),rise:aspect>=1?Math.min(.226,.118+Math.max(0,aspect-1.86)*.3):.045};
}

// Arrival portrait: a 1.8 m figure takes `tall` of the frame with its feet at
// `feet` (-1 bottom, 1 top) and stands `side` of the half width off centre.
export function arrivalView(aspect,{degrees}){
  const portrait=aspect<.86,tall=portrait?.23:.25,feet=portrait?-.18:-.55,side=portrait?0:.07;
  const tangent=Math.tan(degrees*Math.PI/360),distance=.9/(tall*tangent),shift=portrait?-.22:.2;
  return {distance,shift,height:-(feet+shift)*distance*tangent,aside:side*distance*tangent*aspect,turn:-.32};
}
