const style=`
#campusBridge{padding:10px 15px;border-radius:24px;background:var(--panel);color:#fff;border:1px solid #ffffff75;font-size:14px}
#campusBridge:hover{color:var(--gold)}
#connections:has(#streetAccess:not([hidden])){flex-direction:column;gap:6px}
.crossing-access{display:flex;align-items:stretch;gap:8px}
.crossing-access button{display:flex;align-items:center;justify-content:center;gap:7px;
  font-size:14px;font-weight:650;background:#153e61;border:1px solid #94c1e258;color:#fff;
  flex:1;min-height:42px;padding:8px 11px;border-radius:9px;white-space:nowrap}
.crossing-access svg{color:var(--gold);width:20px;height:20px}
.crossing-access button:hover{background:#23547d}
#streetAccess button{background:#0a2440ef;border-radius:22px;box-shadow:0 3px 14px #02132245}
#streetAccess button:hover{background:#20476a}
#accessRoutes{margin:0 0 10px}
#accessFloors{display:flex;gap:5px;align-items:center;margin:10px 0 0;font-weight:650;font-size:13px}
#accessFloors span{flex:1;text-align:center;padding:3px 0;color:#c7d6e5;background:#ffffff10;border-radius:4px}
#accessFloors span.active{background:#ffcc43;color:#102840}
#accessFloors small{max-width:35%;margin-left:3px;font-weight:500;color:#cbd8e1}
@media(pointer:coarse),(max-width:700px){
 .crossing-access button{font-size:13px;min-height:44px;padding:7px 10px}
 .crossing-access kbd{display:none}
}
@media(max-height:490px){
 #connections:has(#streetAccess:not([hidden])){flex-direction:row}
 #crossWalk:has(#accessFloors:not([hidden])){bottom:6px;padding:8px}
 #crossWalk:has(#accessFloors:not([hidden])) .bridgeTrack{margin:6px 0}
 #crossWalk:has(#accessFloors:not([hidden])) #bridgeHint{display:none}
}`;

const paths={
  lift:'M5 9H19V21H5ZM12 9V21M6 5L9 2L12 5M14 2L17 5L20 2',
  stairs:'M2 19H7V14H12V9H17V4H22M3 10L9 4M3 4H9V10'
};
export function accessControls({panel,button,text,choose,skip}) {
  if(!panel.querySelector)return null;
  const make=(type,parent,id)=>{
    const e=document.createElement(type);
    if(id)e.id=id;
    parent.append(e);
    return e;
  };
  const css=make('style',document.head,'crossingAccessStyle');
  css.textContent=style;
  const actions=panel.querySelector('.trip-actions');
  const street=make('div',button.parentElement,'streetAccess');
  const routes=make('div',panel,'accessRoutes');
  const levels=make('div',panel,'accessFloors');
  for(const node of [street,routes]){
    node.className='crossing-access';node.hidden=true;
    for(const [kind,path] of Object.entries(paths)){
      const lift=kind==='lift';
      const b=make('button',node,(node===street?'street':'bridge')+(lift?'Lift':'Stairs'));
      const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
      svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
      const p=document.createElementNS(ns,'path');p.setAttribute('d',path);
      svg.append(p);b.append(svg);
      const label=make('span',b);
      if(node===routes)make('kbd',b).textContent=lift?'1':'2';
      b.label=label;
      b.onclick=()=>choose(kind);
    }
  }
  levels.hidden=true;
  for(let i=1;i<=5;i++)make('span',levels).textContent=i;
  const note=make('small',levels);
  actions.before(routes);panel.querySelector('.bridgeTrack').before(levels);
  const fast=make('button',actions,'bridgeSkip');
  fast.hidden=true;fast.onclick=skip;
  document.getElementById('bridgeGo').before(fast);
  function choices(node,enabled,up){
    node.hidden=!enabled;
    if(!enabled)return;
    const lift=up?text('Elevator ↑','乘电梯上楼'):text('Elevator ↓','乘电梯下楼');
    const stairs=up?text('Stairs ↑','走楼梯上楼'):text('Stairs ↓','走楼梯下楼');
    for(const [i,copy] of [lift,stairs].entries()){
      const {label}=node.children[i];
      if(label.textContent!==copy)label.textContent=copy;
    }
  }
  let last=0;
  return {
    street(show){choices(street,show,true);},
    routes(show,up){
      choices(routes,show,up);fast.hidden=true;
      levels.hidden=true;last=0;
    },
    inside(kind,floor){
      if(last===floor)return;
      routes.hidden=true;
      fast.hidden=false;fast.textContent=text('Skip','跳过');
      levels.hidden=false;
      note.textContent=text('Estimated interior','室内为估绘');
      for(let i=0;i<5;i++)levels.children[i].classList.toggle('active',i+1===floor);
      last=floor;
    }
  };
}
