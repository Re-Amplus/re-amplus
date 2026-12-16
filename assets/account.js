(() => {
  'use strict';
  const endpoint = 'https://phiomgtknhpoiqrlfczb.supabase.co';
  const publicKey = 'sb_publishable_rPyLgCSnv60YwP4pmPkMMA_Dj09Q-FC';
  const markdown = document.currentScript.dataset.markdown;
  const get = id => document.getElementById(id);
  const form = get('credentials');
  const status = message => { get('feedback').textContent = message; };
  get('reconnect').onclick = () => location.reload();
  const roles = ['', '读者', '作者', '管理员', '站长'];
  const email = name => name + '@re-amplus.invalid';
  const storageKey = 're-amplus:account';
  let api, me, registering = false;
  const offline = '暂时无法连接账号服务，请稍后重试。';

  async function task(button, fn) {
    if (button.disabled) return;
    button.disabled = true;
    status('');
    try { await fn(); }
    catch { status(offline); }
    finally { button.disabled = false; }
  }

  function chooseMode(register) {
    registering = register;
    get('welcome').textContent = register ? '创建账号' : '欢迎回来';
    get('repeat').hidden = get('register-hint').hidden = !register;
    form.elements.repeat.required = register;
    form.elements.password.autocomplete = register ? 'new-password' : 'current-password';
    form.elements.password.placeholder = register ? '至少 10 个字符' : '输入密码';
    form.elements.password.value = form.elements.repeat.value = '';
    get('submit').textContent = register ? '注册并登录' : '登录';
    get('switch').textContent = register ? '已有账号？登录' : '还没有账号？注册';
    status('');
  }
  get('switch').onclick = () => chooseMode(!registering);
  function validate(password, repeat) {
    if (password !== repeat) return '两次输入的密码不一致。';
    if (password.length < 10 || new TextEncoder().encode(password).length > 72)
      return '密码至少需要 10 个字符，最多 72 个字节。';
  }

  function hideWorkspace() {
    get('private-content').replaceChildren();
    get('work-area').hidden = true;
    get('account').hidden = false;
  }
  function reset() {
    me = null;
    hideWorkspace();
    form.reset();
    get('password-form').reset();
    get('people').replaceChildren();
    get('directory').hidden = get('profile').hidden = true;
    get('reconnect').hidden = true;
    get('handle').textContent = get('role-label').textContent = '';
    form.hidden = false;
    chooseMode(false);
    updateAccountLabel();
  }
  async function loadProfile(uid) {
    const {data, error} = await api.from('journal_members').select('user_id,username,level').eq('user_id',uid).maybeSingle();
    if (error) {
      get('reconnect').hidden = false;
      return status(offline);
    }
    if (!data) {
      await api.auth.signOut({scope:'local'});
      reset();
      return status('未能加载账号，请重新登录。');
    }
    me = data;
    form.reset();
    form.hidden = true;
    get('reconnect').hidden = true;
    get('profile').hidden = false;
    get('handle').textContent = me.username;
    get('role-label').textContent = roles[me.level];
    get('workspace').hidden = me.level < 2;
    get('members').hidden = me.level < 3;
    updateAccountLabel();
    status('');
  }
  form.onsubmit = event => {
    event.preventDefault();
    task(get('submit'),async () => {
      const username = form.elements.username.value.trim().toLowerCase();
      const password = form.elements.password.value;
      if (registering) {
        const problem = validate(password,form.elements.repeat.value);
        if (problem) return status(problem);
        const response = await fetch(endpoint+'/functions/v1/journal-register',{
          method:'POST', headers:{apikey:publicKey,'Content-Type':'application/json'},
          body:JSON.stringify({username,password})
        });
        if (!response.ok) return status((await response.json()).message || offline);
        chooseMode(false);
        status('注册成功，正在登录…');
      }
      const {data,error} = await api.auth.signInWithPassword({email:email(username),password});
      if (error) return status(error.status===429 ? '尝试次数过多，请稍后再试。' :
        error.status===400 ? '用户名或密码不正确。' : offline);
      await loadProfile(data.user.id);
    });
  };

  get('logout').onclick = () => task(get('logout'),async () => {
    const {error} = await api.auth.signOut({scope:'local'});
    if (error) return status('未能退出，请重试。');
    reset();
    status('已退出登录。');
  });
  get('password-form').onsubmit = event => {
    event.preventDefault();
    const change = event.currentTarget;
    task(change.querySelector('button'),async () => {
      const password = change.elements.next.value;
      const problem = validate(password,change.elements.repeat.value);
      if (problem) return status(problem);
      const {error:check} = await api.auth.signInWithPassword({email:email(me.username),password:change.elements.current.value});
      if (check) return status('当前密码验证失败。');
      const {error} = await api.auth.updateUser({password});
      if (error) return status('无法更新密码，请换一个新密码再试。');
      change.reset();
      change.closest('details').open = false;
      status('密码已更新。');
    });
  };

  function memberRow(member) {
    const row = document.createElement('div');
    const name = document.createElement('strong');
    name.textContent = member.username;
    const select = document.createElement('select');
    select.setAttribute('aria-label',member.username+' 的权限');
    for(let n=1; n<me.level; n++) select.add(new Option(roles[n],n));
    select.value = member.level;
    const save = document.createElement('button');
    save.textContent = '保存';
    save.onclick = () => task(save,async () => {
      const level = Number(select.value);
      if (level===member.level || !confirm('将 '+member.username+' 的权限改为'+roles[level]+'？')) return;
      const {error} = await api.from('journal_members').update({level})
        .eq('user_id',member.user_id).eq('level',member.level).select('level').single();
      if (error) return status('权限更新失败，请刷新后重试。');
      member.level = level;
      status('已更新 '+member.username+' 的权限。');
    });
    row.append(name,select,save);
    return row;
  }
  async function listMembers() {
    const people = get('people');
    const start = people.childElementCount;
    const {data,error} = await api.from('journal_members').select('user_id,username,level')
      .lt('level',me.level).order('username').range(start,start+49);
    if (error) return status('未能读取成员。');
    people.append(...data.map(memberRow));
    if (!people.childElementCount) people.textContent = '还没有其他成员。';
    get('more-members').hidden = data.length < 50;
    get('directory').hidden = false;
    if (!start) get('directory').scrollIntoView({block:'nearest'});
  }
  get('more-members').onclick = () => task(get('more-members'),listMembers);
  get('members').onclick = () => task(get('members'),async () => {
    if (!get('directory').hidden) {get('directory').hidden=true; return;}
    get('people').replaceChildren();
    await listMembers();
  });

  get('return-account').onclick = hideWorkspace;
  get('workspace').onclick = () => task(get('workspace'),async () => {
    const {data,error} = await api.from('journal_desk').select('markup,styles,source').eq('id',1).single();
    if (error || !data || !me) return status('无法进入工作台，请重新登录并确认权限。');
    if (!window.markdownit) await new Promise((resolve,reject) => {
      const script = document.createElement('script');
      script.onload = resolve;
      script.onerror = reject;
      script.src = markdown;
      document.head.append(script);
    });
    // Only the database owner can change this bundle. Check its build digest before mounting it.
    const bytes = new TextEncoder().encode([data.markup,data.styles,data.source].join('\0'));
    const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)), x=>x.toString(16).padStart(2,'0')).join('');
    if (hash !== 'd504b184a5fd6d2b7727a980f9a534bbb59a5d6cf6a04c49161af7525e4f9f93' || !me) return status('工作台版本已变化，请刷新页面。');
    const target = get('private-content');
    target.dataset.member = me.user_id;
    target.dataset.level = me.level;
    const style = document.createElement('style');
    style.textContent = data.styles;
    const script = document.createElement('script');
    script.textContent = data.source;
    target.innerHTML = data.markup;
    target.append(style,script);
    get('account').hidden = true;
    get('work-area').hidden = false;
    window.scrollTo(0,0);
  });

  async function init() {
    api = window.supabase.createClient(endpoint,publicKey,{auth:{
      storage:sessionStorage,storageKey,detectSessionInUrl:false
    }});
    api.auth.onAuthStateChange(event => { if (event==='SIGNED_OUT') reset(); });
    const {data:{session}} = await api.auth.getSession();
    if (session) await loadProfile(session.user.id);
    else reset();
  }
  window.addEventListener('pageshow', event => {
    if (event.persisted) location.reload();
  });
  init().catch(()=>{
    get('reconnect').hidden = false;
    status(offline);
  });
})();
