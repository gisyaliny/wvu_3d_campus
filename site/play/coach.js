// A first-visit hint strip. Only game actions advance it, in any order.
const key = 'wvu.coach.1';
const actions = [['move'],['look'],['jump','bike','interact'],['map','weather','photo']];

const style = `
#hud.coaching #keys{display:none}
#coach{
  position:absolute;left:50%;bottom:max(var(--edge),env(safe-area-inset-bottom));
  transform:translateX(-50%);display:flex;align-items:center;gap:12px;
  width:max-content;max-width:min(444px,100vw - 720px);
  padding:6px 7px 6px 15px;border:1px solid #ffffff36;border-radius:14px;
  box-shadow:0 3px 10px #03162b30;background:var(--panel);
  font-size:14px;font-weight:600;line-height:1.32
}
#coach .progress{display:grid;gap:3px;min-width:30px;font-variant-numeric:tabular-nums;
  color:var(--gold);font-weight:750;font-size:12px;text-align:center;white-space:nowrap}
#coach .progress i{display:block;height:3px;border-radius:2px;background:
  linear-gradient(to right,var(--gold) var(--step),#ffffff40 var(--step))}
#coach .prompt{display:flex;gap:8px;align-items:center}
#coach .prompt b{display:flex;align-items:center;gap:5px}
#coach .prompt b:empty{display:none}
#coach .prompt svg{width:18px;height:18px;color:var(--gold)}
#coach button{font-size:13px;min-height:38px;padding:0 10px;border-radius:9px;
  color:#e4ecf4;background:#ffffff14;flex-shrink:0}
#coach button:hover,#coach button:focus-visible{color:var(--gold);background:#ffffff21}
#hud.coaching [data-coach-cue]{outline:2px solid var(--gold);outline-offset:3px}
@media (max-width:1120px) and (min-width:761px) and (pointer:fine) {
  #coach{left:calc(50% + 95px);max-width:min(405px,100vw - 530px);font-size:13px;gap:9px}
}
@media (pointer:coarse),(max-width:760px) {
  #coach{left:calc(50% - 14px);max-width:min(360px,100vw - 345px);
    gap:9px;font-size:13px;padding:4px 5px 4px 12px}
  #coach button{min-width:44px;min-height:42px}
}
@media (max-width:610px) {
  #coach{left:50%;max-width:calc(100vw - 24px);
    bottom:calc(146px + max(var(--edge),env(safe-area-inset-bottom)))}
  #interact:not([hidden])~#coach{display:none}
}
@media (max-height:545px) {
  #interact:not([hidden])~#coach{display:none}
}
`;

export function createCoach(ui) {
  const hud = document.getElementById('hud');
  const touch = matchMedia('(pointer:coarse), (max-width:760px)');
  const done = new Set();
  let shown = false, strip, cue, previousBike, lastText = '';

  function dismiss() {
    if (!strip) return;
    cue?.removeAttribute('data-coach-cue');
    strip.remove();
    strip = null;
    hud.classList.remove('coaching');
  }

  function onAction(code) {
    if (!strip) return;
    const group = actions.findIndex(items => items.includes(code));
    if (group < 0 || done.has(group)) return;
    done.add(group);
    if (done.size === actions.length) dismiss();
    else render();
  }

  function render() {
    const step = actions.findIndex((_,i) => !done.has(i));
    const mobile = touch.matches;
    const zh = ui.zh;
    const bike = previousBike !== false;
    const token = [step,done.size,zh,bike,mobile].join('/');
    if (lastText === token) return;
    lastText = token;
    const t = (en,cn) => zh ? cn : en;
    const hints = mobile ? [
      ['stick', '', t('Drag the stick to move', '拖动左下摇杆移动')],
      [null, '', t('Swipe the scene to look around', '滑动场景环顾四周')],
      ['jump', '↑', t('Tap to jump or tap the dial to switch', '点箭头跳跃，或点速度表切换步行与骑行')],
      ['mapBtn', '#map', t('Tap the map to find a walk', '点地图选择校园导览')],
    ] : [
      [null, 'WASD', bike ? t('Ride across the lawn','骑车穿过草坪') : t('Walk across the lawn','步行穿过草坪')],
      [null, '', t('Drag the scene to look around','拖动画面环顾四周')],
      [null, 'Space', bike ? t('Hop or press B to walk','跳起，或按 B 下车') : t('Jump or press B to ride','跳起，或按 B 骑车')],
      ['mapBtn', 'M', t('Open the map to find a walk','打开地图选择校园导览')],
    ];
    const [id,control,message] = hints[step];
    cue?.removeAttribute('data-coach-cue');
    cue = id && document.getElementById(id);
    cue?.setAttribute('data-coach-cue','');
    strip.querySelector('.progress span').textContent = (done.size + 1) + ' / ' + actions.length;
    strip.style.setProperty('--step', ((done.size + 1) * 100 / actions.length) + '%');
    const prompt = strip.querySelector('.prompt');
    prompt.querySelector('b').innerHTML = control === '#map'
      ? '<svg aria-hidden="true"><use href="#map"/></svg>'
      : control ? '<kbd>' + control + '</kbd>' : '';
    prompt.querySelector('span').textContent = message;
    const skip = strip.querySelector('button');
    skip.textContent = t('Skip','跳过');
    skip.setAttribute('aria-label', t('Skip all tips','跳过全部引导'));
  }

  function start() {
    if (shown) return;
    shown = true;
    try {
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key,'seen');
    } catch { /* Private browsing can disable storage. Show once per page. */ }
    strip = document.createElement('div');
    strip.id = 'coach';
    strip.innerHTML = '<style>' + style + '</style>' +
      '<div class="progress" aria-hidden="true"><span></span><i></i></div>' +
      '<div class="prompt" role="status" aria-live="polite" aria-atomic="true"><b></b><span></span></div>' +
      '<button type="button"></button>';
    strip.querySelector('button').onclick = dismiss;
    hud.classList.add('coaching');
    hud.append(strip);
    render();
  }

  function update(player,life) {
    if (!strip) return;
    if (life.mode !== 'free' || player.lawn) onAction('interact');
    if (previousBike !== undefined && previousBike !== player.bike) onAction('bike');
    previousBike = player.bike;
    if (player.jump > .1) onAction('jump');
    if (life.mode === 'free' && Math.abs(player.speed) > .5) onAction('move');
    if (strip) render();
  }

  return {start,update,onAction,dismiss};
}
