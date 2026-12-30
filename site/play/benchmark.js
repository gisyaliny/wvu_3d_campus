// Opt-in only. The monitor receives timestamps after game renders, including
// long frames. Exclude menus and background tabs, and never upload results.
export function measureFrames(){
  const blocks=[],totals=[];
  let start,previous,elapsed=0;
  function frame(time,playing){
    if(!playing){previous=undefined;return;}
    start??=time;
    if(previous!==undefined&&time>previous){
      const delta=time-previous,index=Math.floor(elapsed/60000);
      (blocks[index]??=[]).push(delta);
      totals.push(delta);
      elapsed+=delta;
    }
    previous=time;
  }
  function summary(times){
    const sorted=times.slice().sort((a,b)=>a-b);
    const value=f=>+(sorted[Math.floor(times.length*f)]??0).toFixed(2);
    const ms=times.reduce((s,n)=>s+n,0);
    return {frames:times.length,ms:Math.round(ms),fps:ms?+(1000*times.length/ms).toFixed(1):0,
      median:value(.5),p95:value(.95),over33:times.filter(t=>t>33.3334).length};
  }
  return {frame,get elapsed(){return elapsed;},report(){
    return {startMs:Math.round(start??0),active:summary(totals),minutes:blocks.map(summary)};
  }};
}

export function createMeter(canvas,ui){
  if(location.hash!=='#benchmark')return null;
  const stats=measureFrames(),button=document.createElement('button');
  button.id='frameMeter';
  button.style.cssText='position:fixed;z-index:99;top:20%;right:8px;padding:6px 10px;background:#071b31e8;color:#ffdb76;border:1px solid #8798a4;border-radius:7px;font:600 12px/1.45 monospace;white-space:pre';
  document.body.append(button);
  let arrival=0,updated=0;
  button.onclick=()=>{
    const data={arrivalMs:arrival,viewport:[innerWidth,innerHeight],resolution:[canvas.width,canvas.height],
      quality:ui.quality,...stats.report()};
    const file=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
    const link=document.createElement('a');
    link.href=URL.createObjectURL(file);
    link.download='wvu-frames.json';link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),15000);
  };
  document.addEventListener('visibilitychange',()=>stats.frame(0,false));
  return (time,playing)=>{
    if(!arrival)arrival=Math.round(performance.now());
    stats.frame(time,playing&&!document.hidden);
    if(time-updated<1000)return;
    updated=time;
    button.textContent=Math.floor(stats.elapsed/1000)+' s · '+(ui.zh?'保存帧率':'Save timing');
  };
}
