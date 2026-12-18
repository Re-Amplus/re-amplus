(() => {
  'use strict';
  const key = 're-amplus:library:v1';
  const story = $('#story');
  const list = $('#shelf-list');
  const savedButtons = document.querySelectorAll('[data-save]');
  const readData = () => {
    try { return JSON.parse(localStorage.getItem(key)) || {}; }
    catch { return {}; }
  };
  let data = readData();
  let view = 'saved';
  let warned = false;
  function writeData() {
    try { localStorage.setItem(key, JSON.stringify(data)); }
    catch {
      if (!warned) announce('浏览器无法保存数据，记录仅在此页有效。');
      warned = true;
    }
  }

  function repaint() {
    for (const button of savedButtons) {
      const saved = !!data[button.dataset.save]?.saved;
      const action = saved ? '取消收藏' : '收藏';
      button.setAttribute('aria-pressed', String(saved));
      button.setAttribute('aria-label', action + '《' + button.dataset.title + '》');
      button.title = action;
      button.querySelector('span').textContent = saved ? '已收藏' : '收藏';
    }
    if (list) renderShelf();
  }
  function reload() {
    if (!warned) data = readData();
    repaint();
  }
  window.addEventListener('storage', e => { if (e.key === key || !e.key) reload(); });
  window.addEventListener('pageshow', reload);
  for (const button of savedButtons) {
    button.onclick = () => {
      const url = button.dataset.save;
      const entry = data[url] ||= {};
      if (entry.saved) {
        delete entry.saved;
        if (!entry.recent) delete data[url];
        announce('已取消收藏');
      } else {
        entry.saved = Date.now();
        announce('已收藏到书架');
      }
      writeData();
      repaint();
    };
  }

  function renderShelf() {
    const rows = [...list.querySelectorAll('.entry')];
    const stamp = row => data[row.dataset.path]?.[view] || 0;
    let count = 0;
    for (const row of rows.sort((a,b) => stamp(b)-stamp(a))) {
      row.hidden = !stamp(row);
      if (row.hidden) continue;
      count++;
      const url = row.dataset.path;
      const entry = data[url];
      const percent = entry.percent || 0;
      const resume = percent > 0 && percent < 100;
      row.querySelector('a').href = url + (resume ? '#resume' : '');
      row.querySelector('.place').textContent = resume ? '继续阅读 · ' + percent + '%' :
        percent === 100 ? '已读完 · 再读一次' : '开始阅读';
      list.append(row);
    }
    list.hidden = !count;
    $('#clear').hidden = view !== 'recent' || !count;
    $('#empty').hidden = !!count;
    $('#empty h2').textContent = view === 'saved' ? '书架上还没有收藏' : '还没有阅读记录';
    $('#empty p').textContent = view === 'saved' ? '点一下文章上的书签，就能把它放在这里。' : '读过的文章会出现在这里，方便下次接着读。';
  }
  if (list) {
    for (const tab of document.querySelectorAll('[data-view]')) {
      tab.onclick = () => {
        view = tab.dataset.view;
        document.querySelectorAll('[data-view]').forEach(el=>el.setAttribute('aria-pressed', String(el === tab)));
        renderShelf();
      };
    }
    $('#clear').onclick = () => {
      if (!confirm('清除本浏览器的阅读记录和进度？收藏会保留。')) return;
      for (const [url, entry] of Object.entries(data)) {
        if (entry.saved) data[url] = { saved:entry.saved };
        else delete data[url];
      }
      writeData();
      renderShelf();
      announce('阅读记录已清除');
    };
  }
  repaint();
  if (!story) return;

  const prose = $('#prose');
  const url = story.dataset.url;
  const preference = 're-amplus:type';
  const font = $('#font-size');
  const leading = $('#leading');
  function typeSettings() {
    root.style.setProperty('--font', font.value + 'px');
    root.style.setProperty('--leading', leading.value);
    $('output[for="font-size"]').textContent = font.value + ' px';
    $('output[for="leading"]').textContent = Number(leading.value).toFixed(1);
    try { localStorage.setItem(preference, JSON.stringify([font.value, leading.value])); } catch {}
  }
  try {
    const values = JSON.parse(localStorage.getItem(preference));
    if (values) [font.value, leading.value] = values;
  } catch {}
  typeSettings();
  font.oninput = leading.oninput = typeSettings;
  $('#type-reset').onclick = () => {font.value = 18; leading.value = 2; typeSettings();};
  $('#settings-open').onclick = () => $('#settings').showModal();
  const headings = [...prose.querySelectorAll('h2,h3')];
  $('#toc-open').hidden = !headings.length;
  headings.forEach((heading, index) => {
    const link = document.createElement('a');
    heading.id ||= 'part-' + index;
    link.href = '#' + encodeURIComponent(heading.id);
    link.textContent = heading.textContent;
    link.className = heading.localName;
    link.onclick = () => $('#toc').close();
    $('#chapters').append(link);
  });
  $('#toc-open').onclick = () => $('#toc').showModal();

  async function copy(text, message) {
    try {
      await navigator.clipboard.writeText(text);
      announce(message);
    } catch { window.prompt('选中并复制以下内容', text); }
  }
  $('#copy-link').onclick = () => copy(location.origin + url,'文章链接已复制');
  for (const pre of prose.querySelectorAll('pre')) {
    const container = document.createElement('div');
    container.className = 'code-box';
    const button = document.createElement('button');
    button.textContent = '复制';
    button.onclick = () => copy(pre.textContent,'代码已复制');
    pre.replaceWith(container);
    container.append(pre,button);
  }
  const duration = document.createElement('span');
  duration.className = 'duration';
  duration.textContent = '约 ' + Math.max(1, Math.ceil(prose.textContent.replace(/\s/g,'').length / 400)) + ' 分钟';
  story.querySelector('.meta').append(duration);

  // Keep a position relative to a paragraph so a different screen size won't lose the spot.
  const bar = $('.progress > div');
  const blocks = [...prose.children];
  const previous = data[url] || {};
  data[url] = {...previous, recent:Date.now()};
  writeData();
  let ready = false;
  let timer;
  function blockPosition(index) {
    const rect = blocks[index]?.getBoundingClientRect();
    if (!rect) return;
    const end = blocks[index+1]?.getBoundingClientRect().top ?? rect.bottom;
    return {top:rect.top, span:Math.max(1,end-rect.top)};
  }
  function remember() {
    if (!ready || !data[url]?.recent) return;
    const rect = prose.getBoundingClientRect();
    const line = Math.min(145, innerHeight * .25);
    if (rect.top > line && rect.bottom > innerHeight) return;
    const finished = rect.bottom <= innerHeight + 5;
    let index = blocks.findLastIndex(el => el.getBoundingClientRect().top <= line);
    index = Math.max(0,index);
    const para = blockPosition(index);
    const part = para ? Math.max(0,Math.min(1,(line-para.top)/para.span)) : 0;
    const percent = finished ? 100 : Math.min(99, Math.max(1,Math.round(100*(line-rect.top)/rect.height)));
    Object.assign(data[url], {percent,index,part});
    writeData();
  }
  function scrollProgress() {
    const rect = prose.getBoundingClientRect();
    const fraction = (innerHeight - rect.top) / Math.max(1,rect.height);
    bar.style.transform = 'scaleX(' + Math.min(1, Math.max(0,fraction)) + ')';
    clearTimeout(timer);
    timer = setTimeout(remember, 180);
  }
  window.addEventListener('scroll', scrollProgress, {passive:true});
  window.addEventListener('resize', scrollProgress);
  window.addEventListener('pagehide',remember);
  document.addEventListener('visibilitychange', () => { if (document.hidden) remember(); });
  window.addEventListener('load', async () => {
    await document.fonts.ready;
    if (location.hash === '#resume') {
      const rect = blockPosition(previous.index);
      if (rect) {
        window.scrollBy(0,rect.top + rect.span * previous.part - Math.min(145,innerHeight*.25));
        announce('已回到上次阅读的位置');
      }
      history.replaceState(null,'',location.pathname + location.search);
    }
    ready = true;
    scrollProgress();
  });
})();
