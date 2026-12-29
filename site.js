// Язык, живая карточка на главной и ссылки, которые открывают приложение. Ничего не сохраняет и никуда не отправляет.
const all = (q) => document.querySelectorAll(q), path = location.pathname.replace(/^\/+/, ''), q = new URLSearchParams(location.search);
const mine = ['ru', 'de'].find((l) => navigator.language.startsWith(l)) ?? 'en';

// Английские страницы лежат в корне. Если язык телефона другой и человек не выбрал английский сам, показываем его язык.
if (document.body.dataset.go && mine !== 'en' && !q.has('en')) location.replace(`/${mine}/${path}${location.hash}`);

// Страница для ссылок из писем и приглашений
const code = /^join\/([A-Za-z0-9]{6})\/?$/.exec(path)?.[1]?.toUpperCase(), hash = q.get('token_hash');
const to = code ? `join/${code}` : /^(reset|email)$/.test(path) && hash ? `${path}?token_hash=${encodeURIComponent(hash)}` : '';
if (all('[data-lang]').length) {
  document.documentElement.lang = mine;
  all('[data-lang]').forEach((e) => { e.hidden = e.dataset.lang !== mine; });
  all('[data-link]').forEach((e) => { e.hidden = !to && !/^(reset|email|open)$/.test(path); });
  all('[data-lost]').forEach((e) => { e.hidden = !!to || /^(reset|email|open)$/.test(path); });
  all('[data-open]').forEach((e) => { e.href = `dogilogi://${to}`; });
  all('[data-code]').forEach((e) => { e.textContent = code ?? ''; e.hidden = !code; });
}

// Карточка задачи: нажал на морду — отметил, нажал ещё раз — снял. Чужую отметку, как и в приложении, снять нельзя: видно, чья она
const task = document.querySelector('.task');
if (task) {
  const pets = [...all('.pet')], log = task.querySelector('.log'), title = task.querySelector('h2'), seen = document.querySelector('.seen');
  const line = (who, name, time, color) => { const s = document.createElement('span'); s.style.setProperty('--who', color); s.textContent = `${who} · ${name}, ${time}`; return s; };
  const at = new Map([[pets[0], '18:35']]), vera = pets[0];
  const say = (text, who = 'mark') => { seen.querySelector('span').textContent = text; seen.querySelectorAll('[data-by]').forEach((e) => { e.hidden = e.dataset.by !== who; }); };
  const draw = () => {
    const n = at.size, by = (p) => (p === vera ? [task.dataset.vera, 'var(--vera)'] : [task.dataset.you, 'var(--nina)']);
    pets.forEach((p) => { p.setAttribute('aria-pressed', String(at.has(p))); if (at.has(p)) p.style.setProperty('--who', by(p)[1]); });
    task.querySelector('.n').textContent = `${n}/3`;
    title.textContent = n === 3 ? task.dataset.done : task.dataset.title;
    log.replaceChildren(...[...at].map(([p, t]) => line(by(p)[0], p.dataset.name, t, by(p)[1])));
    say(n > 1 ? task.dataset.seen : task.dataset.hint);
  };
  pets.forEach((p) => p.addEventListener('click', () => {
    if (p === vera) { say(task.dataset.busy, 'vera'); return; }
    if (at.has(p)) at.delete(p); else at.set(p, new Date().toLocaleTimeString(document.documentElement.lang, { hour: '2-digit', minute: '2-digit', hour12: false }));
    draw();
  }));
}
