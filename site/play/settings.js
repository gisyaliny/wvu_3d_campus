const $=id=>document.getElementById(id);
const modes=['auto','high','medium','low'];
const clockFmt=hour=>[Math.floor(hour)%24,Math.floor(hour*60+.00001)%60].map(n=>String(n).padStart(2,'0')).join(':');
const weatherNames=['Clear','Clouds','Overcast','Rain','Storm','Fog','Snow'];
const weatherZh=['晴天','多云','阴天','雨天','雷雨','雾天','下雪'];
const bindings=[
  ['Move and steer','移动与转向','W A S D / ↑ ← ↓ →'],['Run or sprint','跑步或冲刺','Shift'],
  ['Stroll / auto-run','慢走 / 自动向前','C / W W'],
  ['Jump','跳跃','Space'],['Walk or ride','步行或骑车','B'],['Interact','互动','E'],
  ['End activity','结束活动','G'],['Wave','挥手','Q'],['Show names','显示地名','N'],
  ['Map & walks','地图与路线','M'],['Shuttle','校车','U'],['Time & weather','时间和天气','T'],
  ['PRT stations','PRT 车站','L'],['PRT camera / speed','乘车镜头 / 倍速','V / F'],
  ['Photo mode','自由拍照','P'],['Camera','切换视角','V'],['Return to start','返回起点','R'],
  ['Help / pause','帮助与暂停','H / Esc']
];

export function preferences(){
  let saved={};
  try{saved=JSON.parse(localStorage.getItem('wvu.settings.2'))||{};}catch{}
  const zh=typeof saved.zh==='boolean'?saved.zh:navigator.language.startsWith('zh');
  return {zh,style:[0,1,2,3,4,5].includes(saved.style)?saved.style:0,
    quality:modes.includes(saved.quality)?saved.quality:'auto',
    hour:9.75,clock:0,weather:1,season:2,photo:false,names:false,sound:saved.sound!==false};
}
export function settings(ui,actions) {
  const t=(a,b)=>ui.zh?b:a;
  const labels=[...document.querySelectorAll('[data-zh]')].map(el=>[el,el.innerHTML]);
  function save(){
    try{localStorage.setItem('wvu.settings.2',JSON.stringify({zh:ui.zh,style:ui.style,quality:ui.quality,sound:ui.sound}));}catch{}
  }
  function options(id,items,fn,current){
    $(id).replaceChildren(...items.map((s,i)=>{
      const el=document.createElement('button');el.textContent=s;
      if(current!==undefined)el.setAttribute('aria-pressed',String(current===i));
      el.onclick=()=>fn(i);
      return el;
    }));
  }
  function looks(){
    for(const id of ['looks','swapLook']){
      options(id,['#ffb922','#196874','#ac3a30','#eae3d1','#526846','#7e699d'],i=>{
        ui.style=i;save();looks();actions.dress();
      },ui.style);
      [...$(id).children].forEach((b,i)=>{
        b.style.backgroundColor=b.textContent;b.textContent='';
        if(id==='looks')b.style.backgroundImage='url('+actions.portraits[i]+')';
        b.title=(ui.zh?['金黄','湖蓝','砖红','象牙白','橄榄绿','丁香紫']:['Gold','Teal','Brick','Ivory','Olive','Lilac'])[i];
        b.setAttribute('aria-label',b.title);
      });
    }
  }
  function sky(){
    options('weather',ui.zh?weatherZh:weatherNames,i=>{ui.weather=i;sky();},ui.weather);
    options('seasons',ui.zh?['春季','夏季','秋季','冬季']:['Spring','Summer','Autumn','Winter'],i=>{ui.season=i;sky();},ui.season);
    $('clockMode').replaceChildren(...(ui.zh?['固定时间','跟随当地时间','1 分钟 = 1 小时']:['Fixed time','Morgantown now','1 min = 1 hour']).map((title,i)=>new Option(title,i)));
    $('clockMode').value=String(ui.clock);
    $('hours').value=Math.floor(ui.hour*60);
    $('clockValue').textContent=clockFmt(ui.hour);
  }
  function flags(){
    $('names').setAttribute('aria-pressed',String(ui.names));
    $('sound').setAttribute('aria-pressed',String(ui.sound));
    $('sound').textContent=t('Sound','声音')+' '+(ui.sound?t('on','开'):t('off','关'));
  }
  function translate(){
    document.documentElement.lang=ui.zh?'zh-CN':'en';
    for(const [el,en] of labels)el.innerHTML=ui.zh?el.dataset.zh:en;
    document.querySelectorAll('[data-lang]').forEach(el=>el.textContent=t('中文','EN'));
    $('bindings').replaceChildren();
    for(const [en,zh,keys] of bindings){
      const dt=document.createElement('dt'),dd=document.createElement('dd');
      dt.textContent=t(en,zh);dd.textContent=keys;$('bindings').append(dt,dd);
    }
    $('quality').replaceChildren(...(ui.zh?['自动','高','中','低']:['Auto','High','Medium','Low']).map((s,i)=>new Option(s,modes[i])));
    $('quality').value=ui.quality;
    options('gestures',ui.zh?['挥手','鼓掌','欢呼','指路','坐下']:['Wave','Clap','Cheer','Point','Sit down'],i=>actions.gesture(i));
    for(const [id,en,zh,key] of [['mapBtn','Map','地图','M'],['busBtn','Shuttle','校车','U'],['skyBtn','Time and weather','时间和天气','T'],
      ['viewBtn','Camera','切换视角','V'],['pauseBtn','Pause','暂停','Esc'],['photoBtn','Photo','拍照','P'],
      ['close','Close','关闭','Esc'],['dial','Walk / ride','切换步骑','B'],['radar','Map','地图','M']]){
      $(id).title=t(en,zh)+' ('+key+')';$(id).setAttribute('aria-label',t(en,zh));
    }
    looks();sky();flags();actions.translate();
  }
  document.querySelectorAll('[data-lang]').forEach(el=>el.onclick=()=>{ui.zh=!ui.zh;save();translate();});
  $('clockMode').onchange=e=>ui.clock=Number(e.target.value);
  $('hours').oninput=e=>{ui.hour=Number(e.target.value)/60;ui.clock=0;$('clockMode').value='0';};
  $('quality').onchange=e=>{ui.quality=e.target.value;save();actions.resize();};
  $('names').onclick=()=>{ui.names=!ui.names;flags();actions.close();};
  $('sound').onclick=()=>{ui.sound=!ui.sound;save();actions.audio();flags();};
  translate();
  const formatter=new Intl.DateTimeFormat('en-GB',{timeZone:'America/New_York',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  let prev='';
  return dt=>{
    if(ui.clock===1){
      const [h,m]=formatter.format(new Date()).split(':').map(Number);
      ui.hour=h+m/60;
    }
    if(ui.clock===2)ui.hour=(ui.hour+dt/60)%24;
    const str=clockFmt(ui.hour),text=str+'  ·  '+(ui.zh?weatherZh:weatherNames)[ui.weather];
    if(prev!==text) {
      $('clock').textContent=text;
      $('clockValue').textContent=str;
      $('hours').value=Math.floor(ui.hour*60);
      prev=text;
    }
  };
}

// Wind, rain and movement sounds are generated from noise. The stadium crowd is a recording
// (Gregor Quendel, CC BY 4.0), fetched when the visitor first comes near.
export function ambience(){
  let ctx,level,wind,when=0,stands=null;
  async function murmur(){
    const file=await fetch('./sound/crowd-murmur.mp3');
    if(!file.ok)throw Error('crowd sound '+file.status);
    const source=ctx.createBufferSource(),gain=ctx.createGain();
    source.buffer=await ctx.decodeAudioData(await file.arrayBuffer());
    // Half a second off both ends hides the silence that mp3 puts there.
    source.loop=true;source.loopStart=.5;source.loopEnd=source.buffer.duration-.5;
    gain.gain.value=0;source.connect(gain).connect(ctx.destination);source.start(0,.5);
    stands.gain=gain;
  }
  function enable(on,waking=false){
    if(!ctx&&on&&!waking){
      ctx=new AudioContext();
      const data=ctx.createBuffer(1,3*ctx.sampleRate,ctx.sampleRate);
      const channel=data.getChannelData(0);
      for(let i=0;i<channel.length;i++)channel[i]=Math.random()*2-1;
      const source=ctx.createBufferSource();
      source.buffer=data;source.loop=true;
      level=ctx.createGain();wind=ctx.createBiquadFilter();
      wind.type='lowpass';level.gain.value=0;
      source.connect(wind).connect(level).connect(ctx.destination);source.start();
    }
    if(ctx){if(on)ctx.resume();else ctx.suspend();}
  }
  return {enable,update(p,weather,paused,crowd=0){
    if(!ctx||ctx.currentTime<when)return;
    when=ctx.currentTime+.055;
    if(crowd>.02&&!stands){stands={gain:null};murmur().catch(e=>console.warn('No crowd sound',e));}
    stands?.gain?.gain.setTargetAtTime(paused?0:crowd*.34,ctx.currentTime,.4);
    const rain=weather===3||weather===4,speed=Math.abs(p.speed);
    wind.frequency.setTargetAtTime((rain?3450:430)+speed*80,ctx.currentTime,.05);
    const steps=!p.bike&&speed>.3&&Math.sin(ctx.currentTime*Math.min(30,speed*6.5))>.65;
    level.gain.setTargetAtTime(paused?0:(rain?.069:.021)+Math.min(10,speed)*.004+(steps?.14:0),ctx.currentTime,.036);
  }};
}
