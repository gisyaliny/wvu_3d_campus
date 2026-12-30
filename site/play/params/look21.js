// R21 design inputs. Units in metres. These are rendering controls, not measurements.
// Distances to each individual building's nearest bounds, with a transition margin.
export const detail21={
  desktop:[60,200], touch:[38,126], margin:4,
  hazeLimit:760, apron:15, reveal:.124,
};
// Reference #5784, local model coordinates. Only the exterior environment of
// the courtyard is captured. Keep the view clear of both door leaves and the bin.
export const courtProbe={x:-107.76,y:272.54,z:-89.69,radius:74,resolution:256,
  upperStart:274.21,upperEnd:274.61,skyMix:.72,glassOpacity:.39};
// R22. Sky visibility samples lie beyond the wall and above its ground return.
export const shelter22={step:2,margin:36,reach:[3,10,24],strength:.29,bounce:.052};
export const finish21={
  relief:.48, dryRoughness:.87,
  occlusionRadius:1.42, ambientStrength:.82
};
