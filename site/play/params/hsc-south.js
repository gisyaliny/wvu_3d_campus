// Southern part of way_1431102988. Local u,v, absolute elevations in metres.
// See docs/game/hsc-refinement.md for edge profiles and withheld strips.
export const hscMass={plinth:347.9,brick:0xd1b999,screen:{base:381.5,top:391.2}};

// The left side of a directed diagonal is the high part of its rectangle.
// Here u-v = -80.6 separates the two continuous terraces.
export const hscChamfers=[
  {a:[83.05,163.65],b:[68.2,148.8],high:386.7,low:381.5},
];

export const hscSouthWings=[
  // North connector and north arm. Keep the two measured deck levels separate.
  [53,90,57.8,148,358.9],[57.8,90,102,109,362.6],
  [57.8,109,60,143.05,369.8],[60,109,65,143.05,376.3],
  [65,109,75,143.05,379.2],[75,109,102,143.05,362.6],
  [88.82,143.05,102,157,362.6],[102,90,111,124,355.3],
  [102,124,120,138,362.6],[102,138,120,157,358.9],

  // West arm and low gallery.
  [-32,145,25,164,360.4],[25,148,57.8,164,376.3],
  [-32,164,57.8,207,359.2],

  // Tower, diagonal split cell and southwest projection.
  [57.8,143.05,88.82,174,381.5],[68.2,143.05,88.82,148.8,386.7],
  [83.05,148.8,88.82,163.65,386.7],[68.2,148.8,83.05,163.65,386.7],
  [57.8,174,63,174.68,381.5],

  // East arm. The wall median at 172.49 m is behind the top edge at 172.55 m.
  [88.82,157,123,172.55,376.3],[90,158,121,168,379.2],
  [123,157,205,172.55,351.1],[88.82,172.55,205,174,348],

  // Rear wing between two low platforms. Do not treat mixed vertical returns as roofs.
  [57.8,174.68,59,207,359.2],[59,174.68,63,207,348],
  [63,174,66.1,207,348],[66.1,174,68.18,207,350.56],
  [68.18,174,83.53,207,376.34],[83.53,174,205,207,348],

  // Low rooftop strips, including the 349.00 m strip near the rear wall.
  [85.1,175.12,86,181.6,349],[86,175.12,92.1,176.1,349],
  [92.1,176.1,93.4,179.45,349.17],[92.57,179.45,102.85,182.27,350.28],

  // Perimeter screen and raised south ledge.
  [57.8,143.05,88.82,143.38,391.2],[57.8,143.38,58.19,173.66,391.2],
  [88.47,143.38,88.82,173.66,391.2],[57.8,173.66,88.82,174,391.2],
  [61.7,172.05,82.6,173.66,384.43],
];
