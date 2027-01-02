// The loading screen. A plain script, so that it works before the modules arrive.
(()=>{
  const $=id=>document.getElementById(id),list=window.rideDownloads??{groups:[],later:0};
  let saved=null;
  try{saved=JSON.parse(localStorage.getItem('wvu.settings.2'));}catch{/* storage is optional */}
  const zh=typeof saved?.zh==='boolean'?saved.zh:navigator.language.startsWith('zh');
  const t=(en,cn)=>zh?cn:en,mb=n=>(n/1e6).toFixed(1);
  const files=new Map(),got=new Map();
  const groups=list.groups.map(g=>{
    const group={name:t(g.en,g.zh),total:0,done:0};
    for(const [path,size] of Object.entries(g.files)){files.set(new URL(path,document.baseURI).href,{size,group});group.total+=size;}
    return group;
  });
  const total=groups.reduce((sum,g)=>sum+g.total,0),DOWNLOAD=55; // the share of the bar for the download
  let percent=0,built=false,changed=performance.now();
  document.documentElement.lang=zh?'zh-CN':'en';
  $('loadWhere').textContent=t('Morgantown, West Virginia','西弗吉尼亚州 · 摩根敦');
  $('loadTitle').textContent=t('Explore WVU','探索 WVU');
  $('loadTip').textContent=matchMedia('(pointer:coarse)').matches?t('Drag to look around. Use the joystick to move.','拖动画面环顾，用摇杆移动'):
    t('M for the map · L for the PRT · U for the shuttle','M 打开地图 · L 乘坐 PRT · U 查看校车');
  $('loadRights').textContent=t('Independent project. Not an official West Virginia University website.','独立项目，并非西弗吉尼亚大学官方网站。');
  $('loadRetry').textContent=t('Reload','重新加载');$('loadRetry').onclick=()=>location.reload();
  const rows=groups.map(g=>{
    const row=document.createElement('li'),name=document.createElement('span'),size=document.createElement('span');
    name.textContent=g.name;size.textContent=mb(g.total)+' MB';row.append(name,size);$('loadFiles').append(row);return row;
  });
  const text=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value;};
  function bar(value,label){
    percent=Math.max(percent,Math.min(100,Math.round(value)));
    $('loadMeter').value=percent;text('loadFigure',percent+'%');text('status',label);
    changed=performance.now();$('loadRetry').hidden=true;
  }
  function show(){
    const sum=groups.reduce((n,g)=>n+g.done,0),now=groups.find(g=>g.done<g.total);
    groups.forEach((g,i)=>{rows[i].className=g.done>=g.total?'done':g===now?'now':'';});
    text('loadAmount',t(`${mb(sum)} of ${mb(total)} MB loaded`,`已载入 ${mb(sum)} / ${mb(total)} MB`)
      +(list.later?t(` · ${mb(list.later)} MB of people follow while you explore`,` · 进入后再载入 ${mb(list.later)} MB 人物`):''));
    if(!built)bar(DOWNLOAD*sum/total,now?t('Downloading: ','正在下载：')+now.name:t('Download complete','下载完成'));
  }
  function part(url,share){
    const href=new URL(url,document.baseURI).href.split(/[?#]/)[0],file=files.get(href);
    if(!file)return;
    const bytes=file.size*Math.min(1,share),before=got.get(href)??0;
    if(bytes<=before)return;
    got.set(href,bytes);file.group.done+=bytes-before;
    if(share>=1&&file.group.total-file.group.done<1)file.group.done=file.group.total;
    show();
  }
  if(total){
    show();
    // Every finished file, also those from the browser's cache. Large ones report on the way.
    try{new PerformanceObserver(entries=>{for(const e of entries.getEntries())part(e.name,1);}).observe({type:'resource',buffered:true});}catch{/* the bar then moves with the stages only */}
  }else bar(1,t('Opening campus…','正在打开校园…'));
  const watch=setInterval(()=>{
    if($('load').hidden||$('load').classList.contains('gallery')){clearInterval(watch);return;}
    if(performance.now()-changed<20000)return;
    text('status',t('This is taking longer than usual','加载时间较长，请再等一会儿'));$('loadRetry').hidden=false;
  },2000);
  // The host now and then answers one of the many small requests with 503, and a single missing script stops the game.
  // So data requests try again, and scripts are fetched into the browser's cache, a few at a time, before they are imported.
  const ask=window.fetch.bind(window),pause=ms=>new Promise(done=>setTimeout(done,ms));
  window.fetch=async(input,options)=>{
    const plain=(!options?.method||options.method==='GET')&&!(input instanceof Request)&&new URL(input,document.baseURI).origin===location.origin;
    for(let i=0;;i++){
      try{
        const res=await ask(input,i?{...options,cache:'reload'}:options);   // never a stored refusal
        if(!plain||i>=6||res.status<500&&res.status!==429)return res;
      }catch(e){if(!plain||i>=6||options?.signal?.aborted)throw e;}
      await pause(250*2**i*(.7+.6*Math.random()));
    }
  };
  function ready(){
    if(!location.protocol.startsWith('http'))return Promise.resolve();
    const urls=[...files.keys()],scripts=urls.filter(u=>u.endsWith('.js')),queue=[...scripts,...urls.filter(u=>/\.(jpg|png|webp)$/.test(u))];
    let left=scripts.length;
    return new Promise(done=>{
      if(!left)done();
      const work=async()=>{
        for(let url;url=queue.shift();){
          try{await (await fetch(url)).arrayBuffer();}catch{/* the import itself reports what is missing */}
          if(url.endsWith('.js')&&!--left)done();
        }
      };
      for(let i=0;i<10;i++)work();
    });
  }
  window.rideLoad={
    ready,
    part,
    /** After the download: share 0–1 of the work on this device. */
    stage(share,en,cn){
      if(!built){built=true;for(const [url] of files)part(url,1);}
      bar(DOWNLOAD+(100-DOWNLOAD)*share,t(en,cn));
    },
    /** Covers the picture with a message, before the page starts again. */
    cover(en,cn,retry=false){
      $('load').hidden=false;$('load').classList.add('cover');text('status',t(en,cn));$('loadRetry').hidden=!retry;
    }
  };
})();
