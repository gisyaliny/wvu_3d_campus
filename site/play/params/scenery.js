// Distances in world metres. Budgets apply to the entire view, across district seams.
export const treeLevels={
  high:{count:64,close:92,horizon:670},
  auto:{count:40,close:72,horizon:550},
  medium:{count:24,close:62,horizon:470},
  low:{count:10,close:43,horizon:375},
};
export function treeBudget(quality,mobile){
  return treeLevels[quality==='auto'&&mobile?'low':quality]||treeLevels.auto;
}
// A stable visual variant, not a species classification. Explicit garden colours come first.
export function treeForm(x,z,colour){
  const seed=Math.imul(Math.round(x*100),374761393)^Math.imul(Math.round(z*100),668265263);
  const n=Math.imul(seed^(seed>>>13),1274126177)>>>0;
  const palette=['#d97b24','#da9526','#95a333','#c55d30'];
  return {model:n%3,angle:(n>>>8)*Math.PI/8388608,
    hue:colour?Math.max(0,palette.indexOf(colour)):(n>>>6)%7};
}
export const leafTints=[
  [[1.42,1.67,1.19],[1.92,1.68,1.19],[1.1,1.34,.95],[1.66,1.67,1.46]],
  [[.89,1.03,.86],[1.36,1.25,.87],[.85,.99,.96],[1.2,1.27,1.01]],
  [[3.84,1.04,.39],[4.5,1.97,.44],[1.47,1.23,.64],[3.34,.56,.38],[.88,.99,.74],[.95,.82,.64],[2.83,1.7,.47]],
  [[.63,.69,.61]],
];
