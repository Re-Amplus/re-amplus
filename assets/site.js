const $ = selector => document.querySelector(selector);
const root = document.documentElement;
const theme = $('#theme');
const menu = $('#menu');
const nav = $('#nav');
function updateAccountLabel() {
  let active = false;
  try { active = !!sessionStorage.getItem('re-amplus:account'); } catch {}
  $('.account-link span').textContent = active ? '账号' : '登录';
}
window.addEventListener('pageshow', updateAccountLabel);

function syncTheme() {
  theme.setAttribute('aria-pressed', root.dataset.theme === 'dark');
}
syncTheme();
theme.onclick = () => {
  root.classList.add('switching');
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('switching')));
  try { localStorage.setItem('re-amplus:theme', root.dataset.theme); } catch {}
  syncTheme();
};

function setMenu(open) {
  menu.setAttribute('aria-expanded', open);
  nav.classList.toggle('open', open);
}
menu.onclick = () => setMenu(!nav.classList.contains('open'));
document.addEventListener('click', e => {
  if (!e.target.closest('.top')) setMenu(false);
});

const finder = $('#finder');
const query = $('#finder input');
const results = $('#results');
let articles;

function renderResults() {
  if (!articles) return;
  const keywords = query.value.trim().toLowerCase().split(/\s+/);
  results.replaceChildren();
  for (const post of articles) {
    const text = [post.title, post.topic, post.text].join(' ').toLowerCase();
    if (!keywords.every(keyword => text.includes(keyword))) continue;
    const link = document.createElement('a');
    link.href = post.url;
    link.textContent = post.title;
    const info = document.createElement('small');
    info.textContent = post.date + ' · ' + post.topic + (post.sample ? ' · 示例' : '');
    link.append(info);
    results.append(link);
  }
  if (!results.childElementCount) results.textContent = '没有找到文章，换个关键词试试。';
}

async function search() {
  setMenu(false);
  finder.showModal();
  query.value = '';
  query.focus();
  if (!articles) {
    results.textContent = '正在加载文章…';
    try {
      const res = await fetch(finder.dataset.index);
      if (!res.ok) throw Error();
      articles = await res.json();
    } catch {
      results.textContent = '暂时无法加载文章，请稍后重新打开搜索。';
      return;
    }
  }
  renderResults();
}
$('#search').onclick = search;
query.oninput = renderResults;
query.onkeydown = e => {
  if (e.key === 'Enter' && !e.isComposing) results.querySelector('a')?.click();
};
$('#finder button').onclick = () => finder.close();
finder.onclick = e => { if (e.target === finder) finder.close(); };
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') setMenu(false);
  if (e.key !== '/' || e.ctrlKey || e.altKey || e.metaKey || $('dialog[open]') ||
      e.target.closest('input,textarea,select,[contenteditable]')) return;
  e.preventDefault();
  search();
});

$('#filters')?.addEventListener('click', e => {
  const chosen = e.target.closest('button');
  if (!chosen) return;
  const topic = chosen.dataset.topic;
  for (const btn of document.querySelectorAll('#filters button')) {
    btn.setAttribute('aria-pressed', btn === chosen);
  }
  for (const row of document.querySelectorAll('.entry')) {
    row.hidden = !!topic && row.dataset.topic !== topic;
  }
  for (const year of document.querySelectorAll('.year')) {
    year.hidden = !year.querySelector('.entry:not([hidden])');
  }
});

let toastTimer;
function announce(message) {
  const toast = $('#toast');
  clearTimeout(toastTimer);
  toast.textContent = message;
  toastTimer = setTimeout(() => { toast.textContent = ''; }, 2400);
}

for (const dialog of document.querySelectorAll('dialog:not(#finder)')) {
  dialog.addEventListener('click', e => {
    if (e.target === dialog || e.target.closest('[data-dismiss]')) dialog.close();
  });
}
$('#shuffle')?.addEventListener('click', () => {
  const pool = document.querySelectorAll('.entry:not([hidden]) > a');
  if (pool.length) pool[Math.floor(Math.random()*pool.length)].click();
});
