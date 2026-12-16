(() => {
  const form = document.querySelector('#desk');
  const fields = form.elements;
  const find = selector => document.querySelector(selector);
  const output = find('#preview-body');
  const cover = find('#preview-cover');
  const status = find('#save-status');
  const dialog = find('#publish');
  const draftKey = 're-amplus:draft:v1';
  const md = window.markdownit({ html: false });
  let stamp;

  const formats = {
    heading: ['## ', '小标题', ''],
    bold: ['**', '重点', '**'],
    quote: ['> ', '引用', ''],
    link: ['[', '链接文字', '](https://)'],
    code: ['```\n', '代码', '\n```']
  };
  for (const btn of form.querySelectorAll('[data-format]')) {
    btn.onclick = () => {
      const body = fields.body;
      const { selectionStart: start, selectionEnd: end } = body;
      const [before, example, after] = formats[btn.dataset.format];
      const word = body.value.slice(start, end) || example;
      const newline = ['heading', 'quote', 'code'].includes(btn.dataset.format) &&
        start && body.value[start - 1] !== '\n' ? '\n' : '';
      const offset = start + newline.length + before.length;
      body.setRangeText(newline + before + word + after, start, end);
      body.focus();
      body.setSelectionRange(offset, offset + word.length);
      update();
    };
  }

  function preview() {
    const content = fields.body.value;
    find('#preview-title').textContent = fields.title.value || '无标题';
    cover.hidden = !fields.cover.value;
    if (!cover.hidden) cover.src = cover.dataset.root + fields.cover.value + '.webp';
    output.innerHTML = md.render(content);
    find('#count').textContent = content.replace(/\s/g, '').length + ' 字';
  }

  function saveDraft() {
    try {
      const values = Object.fromEntries(new FormData(form));
      localStorage.setItem(draftKey, JSON.stringify({values, stamp}));
      status.textContent = '草稿已保存到本机';
    } catch {
      status.textContent = '无法保存草稿，请下载备份';
    }
  }
  function update() {
    fields.title.setCustomValidity('');
    fields.body.setCustomValidity('');
    saveDraft();
    preview();
  }
  try {
    const draft = JSON.parse(localStorage.getItem(draftKey));
    if (draft) {
      for (const name of ['title','body','topic','cover']) fields[name].value = draft.values[name] || '';
      stamp = draft.stamp;
      status.textContent = '已恢复本机草稿';
    }
  } catch { status.textContent = '暂时无法读取本机草稿'; }
  preview();
  form.oninput = update;
  find('#fresh').onclick = () => {
    if ([...new FormData(form).values()].some(Boolean) && !confirm('新建会清空当前草稿，请先确认已发布或下载备份。继续吗？')) return;
    form.reset();
    stamp = undefined;
    update();
    fields.title.focus();
  };

  function exportPost() {
    // Reuse the same filename on retries. New drafts get their own timestamp.
    if (!stamp) {
      stamp = new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 19).replace('T', ' ');
      saveDraft();
    }
    const filename = stamp.slice(0, 10) + '-' + stamp.slice(11).replaceAll(':', '') + '.md';
    const front = [
      '---', 'title: ' + JSON.stringify(fields.title.value.trim()),
      'date: ' + stamp + ' +0800',
      'topic: ' + JSON.stringify(fields.topic.value.trim() || '随笔')
    ];
    if (fields.cover.value) front.push('cover: /assets/art/' + fields.cover.value + '.webp');
    // Preserve template code in technical notes when Jekyll renders Liquid.
    const text = fields.body.value.trimEnd().replace(/{(?=[{%])/g, '{{ "{" }}');
    const content = [...front, '---', '', text, ''].join('\n');
    return { filename, content };
  }

  find('#publish button').onclick = () => dialog.close();
  form.onsubmit = async event => {
    event.preventDefault();
    for (const field of [fields.title, fields.body]) {
      if (!field.value.trim()) {
        field.setCustomValidity('请填写文章标题和正文。');
        field.reportValidity();
        return;
      }
    }
    const {filename, content} = exportPost();
    if (event.submitter?.value === 'download') {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([content], {type: 'text/markdown;charset=utf-8'}));
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      return;
    }
    const github = find('#to-github');
    const info = find('#copy-status');
    const manual = find('#publish textarea');
    github.href = github.dataset.root + '?filename=' + encodeURIComponent(filename);
    find('#filename').textContent = filename;
    manual.hidden = true;
    info.textContent = '正在复制文章…';
    dialog.showModal();
    try {
      await navigator.clipboard.writeText(content);
      info.textContent = '已复制完整文章，包含标题和日期。';
    } catch {
      manual.value = content;
      manual.hidden = false;
      manual.select();
      info.textContent = '浏览器未允许自动复制，请手动复制下方全部文字。';
    }
  };
})();
