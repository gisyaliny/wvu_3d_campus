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
// Olive, gold and green carry the October photographs of the river bank; full
// orange and red are single trees between them.
const mix=[1,2,4,5,6,2,6,4,2,5,0,3,6,2];
// A stable visual variant, not a species classification. Explicit garden colours come first.
export function treeForm(x,z,colour){
  const seed=Math.imul(Math.round(x*100),374761393)^Math.imul(Math.round(z*100),668265263);
  const n=Math.imul(seed^(seed>>>13),1274126177)>>>0;
  const palette=['#d97b24','#da9526','#95a333','#c55d30'];
  return {model:n%3,angle:(n>>>8)*Math.PI/8388608,
    hue:colour?Math.max(0,palette.indexOf(colour)):mix[(n>>>6)%mix.length]};
}
export const leafTints=[
  [[1.42,1.67,1.19],[1.92,1.68,1.19],[1.1,1.34,.95],[1.66,1.67,1.46]],
  [[.89,1.03,.86],[1.36,1.25,.87],[.85,.99,.96],[1.2,1.27,1.01]],
  [[3.1,1.12,.44],[3.35,1.75,.5],[1.75,1.3,.6],[2.75,.62,.42],[.98,.96,.68],[1.2,.93,.62],[2.35,1.5,.5]],
  [[.63,.69,.61]],
];
