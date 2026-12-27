// Язык, живая карточка на главной и ссылки, которые открывают приложение. Ничего не сохраняет и никуда не отправляет.
const all = (q) => document.querySelectorAll(q), path = location.pathname.replace(/^\/+/, ''), q = new URLSearchParams(location.search);
const mine = ['ru', 'de'].find((l) => navigator.language.startsWith(l)) ?? 'en';

// Английские страницы лежат в корне. Если язык телефона другой и человек не выбрал английский сам, показываем его язык.
if (document.body.dataset.go && mine !== 'en' && !q.has('en')) location.replace(`/${mine}/${path}${location.hash}`);

// Страница для ссылок из писем и приглашений
const code = /^join\/([A-Za-z0-9]{6})\/?$/.exec(path)?.[1]?.toUpperCase(), hash = q.get('token_hash');
const mail = path === 'code' ? /^#(\d{6})$/.exec(location.hash)?.[1] : undefined;
const to = mail ? `code#${mail}` : code ? `join/${code}` : /^(reset|email)$/.test(path) && hash ? `${path}?token_hash=${encodeURIComponent(hash)}` : '';
if (all('[data-lang]').length) {
  document.documentElement.lang = mine;
  all('[data-lang]').forEach((e) => { e.hidden = e.dataset.lang !== mine; });
  all('[data-link]').forEach((e) => { e.hidden = !to && !/^(reset|email|open)$/.test(path); });
  all('[data-lost]').forEach((e) => { e.hidden = !!to || /^(reset|email|open)$/.test(path); });
  all('[data-open]').forEach((e) => { e.href = `dogilogi://${to}`; });
  all('[data-code]').forEach((e) => { e.textContent = mail ?? code ?? ''; e.hidden = !mail && !code; });
  // без нажатия копировать разрешают не все браузеры, поэтому пробуем сразу, а кнопка остаётся
  const copied = () => { all('[data-head]').forEach((e) => { e.textContent = e.dataset.ok; }); all('[data-copy]').forEach((e) => { e.querySelector('span').textContent = e.dataset.ok; }); };
  const byHand = () => { const f = document.createElement('textarea'); f.value = mail; f.readOnly = true; f.style.cssText = 'position:fixed;opacity:0'; document.body.append(f); f.select(); const ok = document.execCommand('copy'); f.remove(); return ok; };
  const copy = () => (navigator.clipboard ? navigator.clipboard.writeText(mail) : Promise.reject()).then(copied);
  if (mail) {
    copy().catch(() => {});
    all('[data-copy]').forEach((e) => e.addEventListener('click', () => copy().catch(() => { if (byHand()) copied(); })));
    addEventListener('hashchange', () => location.reload());
  }
  // приложение живёт на телефоне, на компьютере кнопка «Открыть» ничего не откроет
  all('[data-phone]').forEach((e) => { e.hidden = !/Android|iPhone|iPad/.test(navigator.userAgent); });
}

// Карточка задачи: нажал на морду — отметил, нажал ещё раз — снял
const task = document.querySelector('.task');
if (task) {
  const pets = [...all('.pet')], log = task.querySelector('.log'), title = task.querySelector('h2'), seen = document.querySelector('.seen');
  const line = (who, name, time, color) => { const s = document.createElement('span'); s.style.setProperty('--who', color); s.textContent = `${who} · ${name}, ${time}`; return s; };
  const at = new Map([[pets[0], '18:35']]);
  const draw = () => {
    const n = at.size, by = (p) => (p === pets[0] && at.get(p) === '18:35' ? [task.dataset.vera, 'var(--vera)'] : [task.dataset.you, 'var(--nina)']);
    pets.forEach((p) => { p.setAttribute('aria-pressed', String(at.has(p))); if (at.has(p)) p.style.setProperty('--who', by(p)[1]); });
    task.querySelector('.n').textContent = `${n}/3`;
    title.textContent = n === 3 ? task.dataset.done : task.dataset.title;
    log.replaceChildren(...[...at].map(([p, t]) => line(by(p)[0], p.dataset.name, t, by(p)[1])));
    if (!n) log.textContent = task.dataset.hint;
    seen.querySelector('span').textContent = [...at].some(([p]) => by(p)[0] === task.dataset.you) ? task.dataset.seen : task.dataset.hint;
  };
  pets.forEach((p) => p.addEventListener('click', () => {
    if (at.has(p)) at.delete(p); else at.set(p, new Date().toLocaleTimeString(document.documentElement.lang, { hour: '2-digit', minute: '2-digit', hour12: false }));
    draw();
  }));
}
