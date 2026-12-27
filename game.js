{
const app = document.getElementById('app'), zoom = document.getElementById('zoom');
const KEY = 'medplants-v1', byId = id => ITEMS.find(i => i.id === id);
const MAIN = ITEMS.filter(i => i.s !== 'starch');
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
// S is everything worth keeping: settings, best marks, and the round being played.
let S = { view: 'home', how: 'write', when: 'end', best: {}, run: null };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

/* ---------- a round ---------- */
const parts = it => it.where ? ['name', 'where'] : it.desc ? ['name', 'desc'] : ['name'];
const LABEL = { name: 'This is:', where: 'Present in:', desc: 'Description:' };
const truth = (it, f) => f === 'desc' ? it.desc.join('\n') : it[f];
function options(it, f) {
  const right = truth(it, f), same = (a, b) => f === 'where'
    ? byRule(it.p, read(b).known).m > 0 : f === 'name' ? gradeName(it, b).m > 0 || (it.id === 'catgut' && /sclereids/.test(b)) : a === b;
  const pool = l => [...new Set(shuffle(l).filter(o => o[f]).map(o => truth(o, f)))].filter(t => t !== right && !same(right, t));
  const near = pool(ITEMS.filter(o => o.s === it.s)), far = pool(MAIN);
  return shuffle([right, ...new Set([...near.slice(0, 3), ...far])].slice(0, f === 'desc' ? 3 : 4));
}
function start(ids, title, stage) {
  const run = { ids: shuffle(ids), title, stage, how: S.how, when: S.when, i: 0, ans: {}, opt: {}, shown: {}, forced: {} };
  if (run.how === 'choose') for (const id of run.ids) { const it = byId(id); run.opt[id] = Object.fromEntries(parts(it).map(f => [f, options(it, f)])); }
  S.run = run; go('play');
}
function mark(it, f) {
  const R = S.run, a = (R.ans[it.id] || {})[f] || '';
  if (R.forced[it.id + f]) return { m: 1, miss: [] };
  if (R.how === 'choose') return { m: a === truth(it, f) ? 1 : 0, miss: [] };
  return f === 'name' ? gradeName(it, a) : f === 'where' ? gradeWhere(it, a) : gradeDesc(it, a);
}
const markItem = it => parts(it).reduce((s, f) => s + mark(it, f).m, 0) / parts(it).length;
const pct = its => its.length ? Math.round(its.reduce((s, it) => s + markItem(it), 0) / its.length * 100) : 0;
function finish() {
  const R = S.run, p = pct(R.ids.map(byId));
  if (R.stage) S.best[R.stage] = Math.max(S.best[R.stage] || 0, p);
  go('result');
}

/* ---------- pieces ---------- */
const shots = it => `<div class="shots" dir="ltr">${it.img.map((n, i) => `<button type="button" data-zoom="${n}" aria-label="كبّر صورة ${i + 1}"><img src="img/${n}.jpg" alt="صورة ${i + 1} من ${it.img.length}"></button>`).join('')}</div>`;
// Give the pictures of one slide equal room, whatever their shapes.
function fit() {
  for (const box of app.querySelectorAll('.play .shots')) {
    const im = [...box.querySelectorAll('img')], W = box.clientWidth - 20, H = box.clientHeight - 20;
    if (!im.every(x => x.naturalWidth)) { im.forEach(x => x.onload = fit); continue; }
    let best = 0, use = null;
    for (let cols = 1; cols <= im.length; cols++) {
      const rows = Math.ceil(im.length / cols), w = (W - 8 * (cols - 1)) / cols, h = (H - 8 * (rows - 1)) / rows;
      const sizes = im.map(x => { const k = Math.min(w / x.naturalWidth, h / x.naturalHeight, 1.9); return [x.naturalWidth * k, x.naturalHeight * k]; });
      const area = sizes.reduce((s, [a, b]) => s + a * b, 0);
      if (area > best) { best = area; use = { sizes, w }; }
    }
    im.forEach((x, i) => { x.style.width = Math.floor(use.sizes[i][0]) + 'px'; x.style.height = Math.floor(use.sizes[i][1]) + 'px'; });
  }
}
function feedback(it, f, showLabel) {
  const R = S.run, a = (R.ans[it.id] || {})[f] || '', g = mark(it, f), w = R.how === 'write';
  const head = g.m === 1 ? 'صح' : g.m ? 'ناقصة، نص الدرجة' : a ? 'غلط' : 'سبتها فاضية';
  return `<div class="fb ${g.m === 1 ? 'm1' : g.m ? 'm5' : 'm0'}">${showLabel ? `<span class="en"><strong>${LABEL[f]}</strong></span>` : ''}<b>${head}</b>
    ${showLabel && a ? `<div>كتبت: <span class="en" style="display:inline-block">${esc(a).replace(/\n/g, ' · ')}</span></div>` : ''}
    ${g.m === .5 ? `<div>ناقصها: <span class="en" style="display:inline-block">${esc(g.miss.join(', '))}</span></div>` : ''}
    ${g.typo ? '<div>راجع السبلنج بتاعها:</div>' : ''}
    ${g.m < 1 || g.typo || w || showLabel ? `<span class="en"><strong>${esc(truth(it, f)).replace(/\n/g, '<br>')}</strong></span>` : ''}
    ${w && a && g.m < 1 ? `<button type="button" class="fix" data-force="${it.id}|${f}">إجابتي صح، احسبها</button>` : ''}</div>`;
}
const extra = it => (it.note ? `<p class="note">${it.note}</p>` : '') + (it.info ? `<p class="note en">${it.info}</p>` : '');

/* ---------- screens ---------- */
const seg = (key, label, list) => `<div class="seg"><span>${label}</span><div>${list.map(([v, t]) => `<button type="button" data-set="${key}|${v}" aria-pressed="${S[key] === v}">${t}</button>`).join('')}</div></div>`;
const VIEWS = {
  home() {
    const R = S.run, live = R && !R.done && Object.keys(R.ans).length;
    return `<section class="hero"><div><h1>لعبة عملي النباتات الطبية</h1>
      <p>تطلع لك الصورة عشوائي، تقول This is إيه و Present in إيه، وفي الآخر تاخد درجتك وتشوف غلطاتك.</p>
      <div class="sets">${seg('how', 'الإجابة', [['write', 'أكتبها'], ['choose', 'أختار']])}${seg('when', 'التصحيح', [['end', 'في الآخر'], ['now', 'بعد كل صورة']])}</div>
      <div class="row"><button type="button" class="go" data-act="full">ابدأ الامتحان الكامل، ${MAIN.length} صورة</button>
      ${live ? `<button type="button" class="line" data-act="resume">كمّل اللي كنت فيه (${R.i + 1} من ${R.ids.length})</button>` : ''}
      <button type="button" class="line" data-act="study">ذاكر الصور الأول</button></div></div><div class="scope" aria-hidden="true"></div></section>
      <h2>أو العبها مراحل</h2><div class="stages">${STAGES.map(s => {
        const its = ITEMS.filter(i => i.s === s.id), b = S.best[s.id];
        return `<button type="button" class="glass" data-stage="${s.id}"><span class="tag">${b == null ? `${its.length}<small>${its.length > 10 ? 'صورة' : 'صور'}</small>` : `${b}%<small>أحسن درجة</small>`}</span><span class="txt"><h3 class="en">${s.name}</h3><small>${s.ar}</small></span><span class="pic" style="background-image:url(img/${its[its.length > 2 ? 2 : 0].img[0]}.jpg)"></span></button>`;
      }).join('')}</div>`;
  },
  play() {
    const R = S.run, it = byId(R.ids[R.i]), a = R.ans[it.id] || {}, shown = R.shown[it.id], last = R.i === R.ids.length - 1;
    const field = f => {
      const id = `f-${it.id}-${f}`;
      if (R.how === 'choose') return `<div><div class="lab">${LABEL[f]}</div><div class="opts">${R.opt[it.id][f].map((o, n) => `<button type="button" id="${id}-${n}" data-pick="${f}|${n}" aria-pressed="${a[f] === o}" ${shown ? 'disabled' : ''} class="${shown ? (o === truth(it, f) ? 'right' : a[f] === o ? 'wrong' : '') : ''}">${esc(o).replace(/\n/g, '<br>')}</button>`).join('')}</div>${shown ? feedback(it, f) : ''}</div>`;
      const at = `id="${id}" data-f="${f}" autocomplete="off" autocapitalize="off" spellcheck="false" ${shown ? 'readonly' : ''}`;
      return `<div><label for="${id}">${LABEL[f]}</label>${f === 'desc' ? `<textarea ${at}>${esc(a[f] || '')}</textarea>` : `<input type="text" enterkeyhint="next" ${at} value="${esc(a[f] || '')}">`}${shown ? feedback(it, f) : ''}</div>`;
    };
    const now = R.when === 'now' && !shown;
    return `<div class="top"><b>${esc(R.title)}</b><button type="button" class="line" data-act="home">الرئيسية</button></div>
      <div class="bar"><i style="width:${(R.i + 1) / R.ids.length * 100}%"></i></div>
      <div class="glass play"><div class="tag">${R.i + 1}<small>من ${R.ids.length}</small></div>${shots(it)}</div>
      <form class="ask" id="ask"><div class="${parts(it).length > 1 ? 'two' : ''}">${parts(it).map(field).join('')}</div>${shown ? extra(it) : ''}</form>
      <div class="nav"><button type="button" class="line" data-act="prev" ${R.i ? '' : 'hidden'}>اللي قبلها</button>
      <button type="button" class="go" id="next" data-act="${now ? 'check' : 'next'}" style="margin-inline-start:auto">${now ? 'صحّح' : last ? 'خلّصت، ورّيني درجتي' : 'اللي بعدها'}</button></div>`;
  },
  result() {
    const R = S.run, its = R.ids.map(byId), p = pct(its), bad = its.filter(i => markItem(i) < 1), good = its.filter(i => markItem(i) === 1);
    const groups = STAGES.filter(s => its.some(i => i.s === s.id)), sum = its.reduce((s, i) => s + parts(i).reduce((t, f) => t + mark(i, f).m, 0), 0), of = its.reduce((s, i) => s + parts(i).length, 0);
    const say = p === 100 ? 'قفّلتها! كده إنت جاهز.' : p >= 85 ? 'ممتاز، فاضل لك تفاصيل صغيرة.' : p >= 65 ? 'كويس، راجع الغلط والعبه تاني.' : p >= 40 ? 'لسه محتاجة لفة كمان، ابدأ بالمراحل.' : 'ذاكر الصور الأول وارجع جرّب بالاختيار.';
    const card = i => `<article class="item">${shots(i)}<div class="body">${parts(i).map(f => feedback(i, f, true)).join('')}${extra(i)}</div></article>`;
    return `<div class="top"><b>${esc(R.title)}</b><button type="button" class="line" data-act="home">الرئيسية</button></div>
      <section class="score"><div><div class="big">${p}%</div><p><strong>${sum} من ${of} درجة</strong><br>${good.length} صورة صح بالكامل من ${its.length}</p></div>
      <div><h1 style="font-size:clamp(26px,4vw,36px)">${say}</h1>${groups.length > 1 ? `<div class="bars">${groups.map(s => { const q = pct(its.filter(i => i.s === s.id)); return `<div><span class="en">${s.name}</span><span>${q}%</span><span class="bar"><i style="width:${q}%"></i></span></div>`; }).join('')}</div>` : ''}</div></section>
      <div class="row" style="margin-top:18px">${bad.length ? `<button type="button" class="go" data-act="retry">العب الغلط بس (${bad.length})</button>` : ''}<button type="button" class="line" data-act="again">من الأول بترتيب جديد</button></div>
      ${bad.length ? `<h2>اللي محتاج مراجعة</h2><div class="res">${bad.map(card).join('')}</div>` : ''}
      ${good.length ? `<details style="margin-top:20px"><summary>الصور اللي جاوبتها صح (${good.length})</summary><div class="res">${good.map(card).join('')}</div></details>` : ''}`;
  },
  study() {
    return `<div class="top"><b>مذاكرة الصور بإجاباتها</b><button type="button" class="line" data-act="home">الرئيسية</button></div>
      <div class="jump" dir="ltr">${STAGES.map(s => `<button type="button" data-jump="${s.id}">${s.name}</button>`).join('')}</div>
      ${STAGES.map(s => `<h2 class="en" id="st-${s.id}" tabindex="-1">${s.name}</h2><div class="res g">${ITEMS.filter(i => i.s === s.id).map(i => `<article class="item">${shots(i)}<div class="body">${parts(i).map(f => `<div><div class="lab">${LABEL[f]}</div>${f === 'desc' ? `<ul>${i.desc.map(d => `<li>${d}</li>`).join('')}</ul>` : `<div class="en"><strong>${esc(i[f])}</strong></div>`}</div>`).join('')}${extra(i)}</div></article>`).join('')}</div>`).join('')}`;
  },
};
function draw() { app.innerHTML = VIEWS[S.view](); fit(); save(); }
function go(v) { S.view = v; draw(); scrollTo(0, 0); if (v === 'play') focusFirst(); }
function focusFirst() { const R = S.run; if (R.how === 'write' && matchMedia('(hover:hover)').matches) app.querySelector('#ask [data-f]:not([readonly])')?.focus({ preventScroll: true }); }

const ACT = {
  home: () => go('home'), study: () => go('study'), resume: () => go('play'),
  full: () => start(MAIN.map(i => i.id), 'الامتحان الكامل'),
  prev() { S.run.i--; go('play'); },
  next() { const R = S.run; if (R.i === R.ids.length - 1) { R.done = true; finish(); } else { R.i++; go('play'); } },
  check() { const R = S.run; R.shown[R.ids[R.i]] = 1; draw(); document.getElementById('next').focus({ preventScroll: true }); app.querySelector('.fb')?.scrollIntoView({ block: 'nearest' }); },
  retry() { const R = S.run; start(R.ids.filter(id => markItem(byId(id)) < 1), 'إعادة الغلط'); },
  again() { const R = S.run; start(R.ids, R.title, R.stage); },
};
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (b.id === 'zoomx') return zoom.close();
  if (d.zoom) { document.getElementById('zoomi').src = `img/${d.zoom}.jpg`; return zoom.showModal(); }
  if (d.act) return ACT[d.act]();
  if (d.set) { const [k, v] = d.set.split('|'); S[k] = v; draw(); return app.querySelector(`[data-set="${d.set}"]`).focus(); }
  if (d.stage) { const s = STAGES.find(x => x.id === d.stage); return start(ITEMS.filter(i => i.s === s.id).map(i => i.id), s.name, s.id); }
  if (d.pick) { const [f, n] = d.pick.split('|'), R = S.run, id = R.ids[R.i]; (R.ans[id] ||= {})[f] = R.opt[id][f][n]; draw(); return document.getElementById(b.id).focus({ preventScroll: true }); }
  if (d.force) { const [id, f] = d.force.split('|'), R = S.run, y = scrollY, open = app.querySelector('details')?.open; R.forced[id + f] = 1; if (S.view === 'result' && R.stage) S.best[R.stage] = Math.max(S.best[R.stage] || 0, pct(R.ids.map(byId))); draw(); if (open) app.querySelector('details').open = true; return scrollTo(0, y); }
  if (d.jump) document.getElementById('st-' + d.jump).scrollIntoView();
});
zoom.addEventListener('click', e => { if (e.target === zoom) zoom.close(); });
app.addEventListener('input', e => { const f = e.target.dataset.f; if (!f) return; const R = S.run; (R.ans[R.ids[R.i]] ||= {})[f] = e.target.value; save(); });
app.addEventListener('submit', e => e.preventDefault());
// Enter moves to the next box, then on to the button.
app.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.isComposing || !e.target.matches('input[data-f]')) return;
  e.preventDefault(); const all = [...app.querySelectorAll('#ask [data-f]')], n = all[all.indexOf(e.target) + 1];
  if (n) n.focus(); else document.getElementById('next').click();
});
const box = new ResizeObserver(fit); box.observe(app);

function boot(d) {
  let old = d && d.view ? d : null;
  if (!old) try { old = JSON.parse(localStorage.getItem(KEY)); } catch {}
  if (old && VIEWS[old.view]) { if (old.run && !old.run.ids.every(byId)) { old.run = null; old.view = 'home'; } S = { ...S, ...old }; }
  if (!S.run && (S.view === 'play' || S.view === 'result')) S.view = 'home';
  draw();
}
const hot = window.claude?.hot;
hot?.snapshot(() => S);
hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
