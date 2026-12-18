(() => {
  'use strict';
  const radio = $('#radio');
  const volume = $('#volume');
  const timer = $('#timer');
  const buttons = document.querySelectorAll('.radio-toggle');
  const stations = document.querySelectorAll('[data-sound]');
  const names = {ocean:'海浪',rain:'细雨',chime:'风铃'};
  let ctx, master, pulses, until, countdown;
  let station = 'ocean';
  try {
    const saved = localStorage.getItem('re-amplus:radio');
    if (saved) {
      const prefs = JSON.parse(saved);
      if (Object.hasOwn(names,prefs.station)) station = prefs.station;
      volume.value = prefs.volume;
    }
  } catch {}

  function sync() {
    root.classList.toggle('playing', Boolean(ctx));
    for (const b of stations) b.setAttribute('aria-pressed', String(station===b.dataset.sound));
    for (const b of buttons) {
      b.title = (ctx ? '暂停' : '播放') + names[station];
      b.setAttribute('aria-label',b.title);
    }
    $('output[for="volume"]').textContent = volume.value + '%';
    try {localStorage.setItem('re-amplus:radio', JSON.stringify({station,volume:volume.value}));} catch {}
  }
  function setVolume() {
    if (ctx) master.gain.setTargetAtTime((volume.value / 100) ** 1.5,ctx.currentTime,.06);
    sync();
  }
  function showTime() {
    const left = Math.ceil((until-Date.now()) / 1000);
    if (until && left <= 0) {
      stop();
      announce('电台已定时停止');
      return;
    }
    $('output[for="timer"]').textContent = until ?
      Math.floor(left / 60) + ':' + String(left % 60).padStart(2,'0') : '';
  }
  function setTimer() {
    clearInterval(countdown);
    until = ctx && +timer.value ? Date.now() + 60000 * +timer.value : 0;
    if (until) countdown = setInterval(showTime, 1000);
    showTime();
  }

  // Two independent noise channels with slowly moving filters and swells.
  function noise(hz, level, speed, depth) {
    const source = ctx.createBufferSource();
    const buffer = ctx.createBuffer(2, ctx.sampleRate * 6, ctx.sampleRate);
    for (let ch=0;ch<2;ch++) {
      const channel = buffer.getChannelData(ch);
      for (let i=0;i<channel.length;i++) channel[i] = Math.random()*2-1;
    }
    source.buffer = buffer;
    source.loop = true;
    const low = ctx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = hz;
    low.Q.value = -.7;
    const amp = ctx.createGain();
    amp.gain.value = level;
    const swell = ctx.createOscillator();
    swell.frequency.value = speed;
    const gainDepth = ctx.createGain();
    const toneDepth = ctx.createGain();
    gainDepth.gain.value = level*depth;
    toneDepth.gain.value = hz*depth*.65;
    swell.connect(gainDepth).connect(amp.gain);
    swell.connect(toneDepth).connect(low.frequency);
    source.connect(low).connect(amp).connect(master);
    swell.start();
    source.start();
  }

  function accents() {
    if (!ctx || station==='ocean') return;
    const rain = station==='rain';
    const pitch = rain ? 480+Math.random()*900 : [523,587,659,784,880,1046][Math.floor(Math.random()*6)];
    const pan = ctx.createStereoPanner();
    pan.pan.value = Math.random()*1.5-.75;
    pan.connect(master);
    const t = ctx.currentTime;
    const duration = rain ? .085 : 4.3;
    for (const ratio of rain ? [1] : [1,2.01,3.04]) {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.frequency.value = pitch*ratio;
      if (rain) osc.frequency.exponentialRampToValueAtTime(pitch*.65,t+duration);
      env.gain.setValueAtTime(0,t);
      env.gain.linearRampToValueAtTime((rain ? .027 : .126)/(ratio*ratio),t+(rain ? .003 : .022));
      env.gain.exponentialRampToValueAtTime(.00001,t+duration);
      osc.connect(env).connect(pan);
      osc.start(t);
      osc.stop(t+duration);
    }
    pulses = setTimeout(accents,rain ? 40+Math.random()*170 : 500+Math.random()*3100);
  }
  function stop() {
    if (!ctx) return;
    const last = ctx;
    master.gain.setTargetAtTime(0,ctx.currentTime,.03);
    setTimeout(()=>last.close().catch(()=>{}),200);
    clearTimeout(pulses);
    ctx = null;
    setTimer();
    sync();
  }
  async function start() {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const live = ctx;
      master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);
      const ready = ctx.resume();
      if (station==='ocean') {
        noise(370,1.12,.103,.63);
        noise(1550,.32,.147,.87);
      } else if (station==='rain') {
        noise(4300,.31,.09,.12);
        noise(860,.54,.153,.13);
      } else noise(490,.26,.08,.5);
      setVolume();
      accents();
      setTimer();
      await ready;
      if (ctx===live) sync();
    } catch {
      if (master && ctx) stop();
      ctx = null;
      sync();
      $('#radio-note').textContent='此浏览器暂时无法播放环境音。';
      announce('此浏览器暂时无法播放环境音。');
    }
  }
  for (const b of buttons) b.onclick = () => ctx ? stop() : start();
  for (const b of stations) b.onclick = () => {
    if (station===b.dataset.sound && ctx) return;
    const deadline = until;
    stop();
    station = b.dataset.sound;
    start();
    if (deadline && ctx) { until=deadline; showTime(); }
  };
  for (const b of document.querySelectorAll('.radio-open')) {
    b.onclick = () => { setMenu(false); radio.showModal(); };
  }
  volume.oninput = setVolume;
  timer.onchange = setTimer;
  window.addEventListener('pagehide',stop);
  document.addEventListener('visibilitychange', showTime);
  sync();
})();
