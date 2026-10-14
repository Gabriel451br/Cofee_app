/* Café Especial — app de receitas, moagem (Timemore C3) e registros. */

const $app = document.getElementById('app');

/* ---------- Armazenamento local ---------- */
const store = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v ? JSON.parse(v) : fallback;
    } catch (e) {
      return fallback;
    }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { toast('Não foi possível salvar no aparelho.'); }
  },
};
const getLogs = () => store.get('cafe.logs', []);
const saveLogs = (logs) => store.set('cafe.logs', logs);
const getSettings = () => store.get('cafe.settings', { clicks: {} });
const saveSettings = (s) => store.set('cafe.settings', s);

/* ---------- Utilidades ---------- */
function h(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
const methodById = (id) => METHODS.find((m) => m.id === id);
const recipeById = (id) => RECIPES.find((r) => r.id === id);
const num = (n, d = 1) => {
  const f = Math.pow(10, d);
  return (Math.round(Number(n) * f) / f).toString().replace('.', ',');
};
const range = ([a, b], unit = '') => (a === b ? `${a}${unit}` : `${a}–${b}${unit}`);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const fmtDate = (iso) => {
  const d = new Date(iso);
  if (isNaN(d)) return '';
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }) + ' · ' +
    d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
};
const nowLocalInput = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('show'), 2400);
}

function lastLogFor(filter) {
  return getLogs()
    .filter(filter)
    .sort((a, b) => new Date(b.date) - new Date(a.date))[0];
}

/* Cliques recomendados: sugestão do último registro > ajuste salvo > receita. */
function recommendedClicks(recipe) {
  const last = lastLogFor((l) => l.recipeId === recipe.id);
  if (last && last.suggestion && last.suggestion.next && last.suggestion.next.clicks) {
    return { value: last.suggestion.next.clicks, source: 'Sugestão do último registro', log: last };
  }
  const saved = getSettings().clicks[recipe.method];
  if (saved) return { value: saved, source: 'Seu ajuste salvo para o método' };
  return { value: Math.round((recipe.clicks[0] + recipe.clicks[1]) / 2), source: 'Ponto médio da receita' };
}

/* ---------- Mostrador do moedor (SVG) ---------- */
function dialSVG(value, highlight) {
  const max = GRINDER.maxClicks;
  const cx = 100, cy = 100, r = 78;
  const ang = (n) => (n / max) * 2 * Math.PI - Math.PI / 2;
  let ticks = '';
  for (let i = 0; i < max; i++) {
    const a = ang(i);
    const big = i % 6 === 0;
    const inHi = highlight && i >= highlight[0] && i <= highlight[1];
    const r1 = big ? r - 12 : r - 7;
    ticks += `<line x1="${cx + r1 * Math.cos(a)}" y1="${cy + r1 * Math.sin(a)}" x2="${cx + r * Math.cos(a)}" y2="${cy + r * Math.sin(a)}"
      class="tick ${big ? 'big' : ''} ${inHi ? 'hi' : ''}" />`;
    if (big) {
      ticks += `<text x="${cx + (r - 22) * Math.cos(a)}" y="${cy + (r - 22) * Math.sin(a) + 4}" class="tick-label">${i}</text>`;
    }
  }
  let pointer = '';
  if (value != null) {
    const a = ang(value);
    pointer = `<line x1="${cx}" y1="${cy}" x2="${cx + (r - 4) * Math.cos(a)}" y2="${cy + (r - 4) * Math.sin(a)}" class="pointer" />
      <circle cx="${cx + (r + 9) * Math.cos(a)}" cy="${cy + (r + 9) * Math.sin(a)}" r="5" class="pointer-dot" />`;
  }
  return `<svg viewBox="0 0 200 200" class="dial" role="img" aria-label="Mostrador do moedor em ${value ?? '-'} cliques">
    <circle cx="${cx}" cy="${cy}" r="${r + 16}" class="dial-ring" />
    <circle cx="${cx}" cy="${cy}" r="${r}" class="dial-face" />
    ${ticks}
    ${pointer}
    <circle cx="${cx}" cy="${cy}" r="30" class="dial-hub" />
    <text x="${cx}" y="${cy + 4}" class="dial-value">${value ?? '–'}</text>
    <text x="${cx}" y="${cy + 18}" class="dial-unit">cliques</text>
  </svg>`;
}

function clickBar(rangeArr, mark) {
  const max = GRINDER.maxClicks;
  const left = (rangeArr[0] / max) * 100;
  const width = ((rangeArr[1] - rangeArr[0]) / max) * 100;
  const m = mark != null ? `<span class="bar-mark" style="left:${(mark / max) * 100}%"></span>` : '';
  return `<div class="bar"><span class="bar-range" style="left:${left}%;width:${Math.max(width, 2)}%"></span>${m}</div>`;
}

/* ---------- Views ---------- */

function viewHome() {
  const logs = getLogs();
  const groups = {};
  METHODS.forEach((m) => { (groups[m.type] = groups[m.type] || []).push(m); });
  return `
    <section class="hero">
      <h1>Receitas</h1>
      <p class="muted">Escolha o método. Cliques de referência para o ${GRINDER.name} contados a partir do zero (mós fechadas).</p>
    </section>
    <div class="grid">
      ${METHODS.map((m) => {
        const saved = getSettings().clicks[m.id];
        const count = logs.filter((l) => l.method === m.id).length;
        return `<a class="card method-card" href="#/metodo/${m.id}">
          <span class="emoji">${m.emoji}</span>
          <strong>${h(m.name)}</strong>
          <span class="muted small">${h(m.type)}</span>
          <span class="pill">${saved ? `Seu ajuste: ${saved}` : `${range(m.clicks)} cliques`}</span>
          ${count ? `<span class="muted small">${count} registro${count > 1 ? 's' : ''}</span>` : ''}
        </a>`;
      }).join('')}
    </div>`;
}

function viewMethod(id) {
  const m = methodById(id);
  if (!m) return notFound();
  const recipes = RECIPES.filter((r) => r.method === id);
  const saved = getSettings().clicks[id];
  const logs = getLogs().filter((l) => l.method === id).sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
  return `
    <a href="#/" class="back">← Métodos</a>
    <section class="hero">
      <h1>${m.emoji} ${h(m.name)}</h1>
      <p class="muted">${h(m.type)}</p>
    </section>
    <div class="card row-card">
      ${dialSVG(saved ?? Math.round((m.clicks[0] + m.clicks[1]) / 2), m.clicks)}
      <div>
        <div class="stat"><span class="muted small">Faixa de referência</span><strong>${range(m.clicks)} cliques</strong></div>
        <div class="stat"><span class="muted small">Seu ajuste</span><strong>${saved ? `${saved} cliques` : 'não definido'}</strong></div>
        <a class="btn ghost small" href="#/moedor">Ajustar no moedor</a>
      </div>
    </div>
    <h2>Receitas</h2>
    ${recipes.map((r) => `
      <a class="card list-item" href="#/receita/${r.id}">
        <div>
          <strong>${h(r.name)}</strong>
          <div class="muted small">${num(r.coffee)} g café · ${num(r.water, 0)} g água · 1:${num(r.water / r.coffee)} · ${range(r.clicks)} cliques</div>
        </div>
        <span class="chev">›</span>
      </a>`).join('')}
    ${logs.length ? `<h2>Últimos registros</h2>${logs.map(logItem).join('')}` : ''}`;
}

function viewRecipe(id, params) {
  const r = recipeById(id);
  if (!r) return notFound();
  const m = methodById(r.method);
  const rec = recommendedClicks(r);
  const coffee = Number(params.get('coffee')) || r.coffee;
  const water = Number(params.get('water')) || r.water;

  setTimeout(() => bindRecipe(r, coffee, water), 0);

  return `
    <a href="#/metodo/${m.id}" class="back">← ${h(m.name)}</a>
    <section class="hero">
      <h1>${h(r.name)}</h1>
    </section>

    <div class="card">
      <h3>Quantidades</h3>
      ${r.sizes ? `<div class="chips" id="sizes">${r.sizes.map((s, i) => `<button class="chip" data-size="${i}">${h(s.label)}</button>`).join('')}</div>` : ''}
      <div class="scale-grid">
        <label>Café (g)
          <div class="stepper">
            <button type="button" data-step="coffee" data-d="-1">−</button>
            <input type="number" inputmode="decimal" step="0.1" id="in-coffee">
            <button type="button" data-step="coffee" data-d="1">+</button>
          </div>
        </label>
        <label>Água (g)
          <div class="stepper">
            <button type="button" data-step="water" data-d="-10">−</button>
            <input type="number" inputmode="numeric" step="1" id="in-water">
            <button type="button" data-step="water" data-d="10">+</button>
          </div>
        </label>
        <label>Proporção 1:
          <div class="stepper">
            <button type="button" data-step="ratio" data-d="-0.5">−</button>
            <input type="number" inputmode="decimal" step="0.1" id="in-ratio">
            <button type="button" data-step="ratio" data-d="0.5">+</button>
          </div>
        </label>
      </div>
      <label class="check"><input type="checkbox" id="lock-ratio" checked> Manter proporção ao mudar café ou água</label>
      ${r.fixedSizes ? '<p class="muted small">Na moka a dose é definida pelo tamanho do cesto — use os tamanhos acima.</p>' : ''}
      <button class="btn ghost small" id="reset-recipe" type="button">Restaurar receita original</button>
    </div>

    <div class="stats">
      <div class="card stat-card">
        <span class="muted small">Moagem</span>
        <strong class="big">${rec.value}</strong>
        <span class="small">cliques</span>
        <span class="muted tiny">${h(rec.source)}<br>Receita: ${range(r.clicks)}</span>
      </div>
      <div class="card stat-card">
        <span class="muted small">Temperatura</span>
        <strong class="big">${range(r.temp)}</strong>
        <span class="small">°C</span>
        ${r.tempNote ? `<span class="muted tiny">${h(r.tempNote)}</span>` : ''}
      </div>
      <div class="card stat-card">
        <span class="muted small">Tempo total</span>
        <strong class="big">${fmtTime(r.time[0])}</strong>
        <span class="small">a ${fmtTime(r.time[1])}</span>
      </div>
      <div class="card stat-card">
        <span class="muted small">Despejos</span>
        <strong class="big">${r.pours.length || '—'}</strong>
        <span class="muted tiny" id="ice-info"></span>
      </div>
    </div>

    ${rec.log ? `<div class="card note">💡 No último registro desta receita (${fmtDate(rec.log.date)}, nota ${num(rec.log.score)}): <strong>${h(rec.log.suggestion.diagnosis)}</strong>.
      <a href="#/registro/${rec.log.id}">Ver sugestões</a></div>` : ''}

    <div class="card">
      <h3>Filtro</h3>
      <p>${h(r.filter)}</p>
    </div>

    ${r.pours.length ? `
    <div class="card">
      <h3>Despejos <span class="muted small">(valores acumulados na balança)</span></h3>
      <table class="pours">
        <thead><tr><th>Tempo</th><th>Balança</th><th>Despejo</th><th></th></tr></thead>
        <tbody id="pours-body"></tbody>
      </table>
    </div>` : ''}

    <div class="card">
      <h3>Passo a passo</h3>
      <ol class="steps">${r.steps.map((s) => `<li>${h(s)}</li>`).join('')}</ol>
      ${r.tips.length ? `<h3>Dicas</h3><ul class="tips">${r.tips.map((s) => `<li>${h(s)}</li>`).join('')}</ul>` : ''}
    </div>

    <a class="btn primary block" id="log-this" href="#">📝 Registrar esta extração</a>`;
}

function bindRecipe(r, coffee0, water0) {
  const inC = document.getElementById('in-coffee');
  const inW = document.getElementById('in-water');
  const inR = document.getElementById('in-ratio');
  const lock = document.getElementById('lock-ratio');
  if (!inC) return;
  let state = { coffee: coffee0, water: water0 };

  function render(skip) {
    const ratio = state.water / state.coffee;
    if (skip !== 'coffee') inC.value = Math.round(state.coffee * 10) / 10;
    if (skip !== 'water') inW.value = Math.round(state.water);
    if (skip !== 'ratio') inR.value = Math.round(ratio * 10) / 10;

    const hot = r.iceFrac ? state.water * (1 - r.iceFrac) : state.water;
    const ice = r.iceFrac ? state.water * r.iceFrac : 0;
    const iceInfo = document.getElementById('ice-info');
    if (iceInfo) iceInfo.textContent = ice ? `${Math.round(hot)} g água quente + ${Math.round(ice)} g gelo` : '';

    const body = document.getElementById('pours-body');
    if (body) {
      let prev = 0;
      body.innerHTML = r.pours.map((p) => {
        const target = Math.round(hot * p.frac);
        const add = target - prev;
        prev = target;
        return `<tr><td class="mono">${fmtTime(p.at)}</td><td><strong>${target} g</strong></td><td class="mono">+${add} g</td><td class="small">${h(p.label)}</td></tr>`;
      }).join('');
    }

    const link = document.getElementById('log-this');
    const rec = recommendedClicks(r);
    const q = new URLSearchParams({
      recipe: r.id,
      coffee: Math.round(state.coffee * 10) / 10,
      water: Math.round(state.water),
      clicks: rec.value,
      temp: r.temp[1] > 50 ? Math.round((r.temp[0] + r.temp[1]) / 2) : '',
      pours: r.pours.length || '',
    });
    link.href = `#/registro/novo?${q}`;
  }

  function setCoffee(v) {
    if (!(v > 0)) return;
    if (lock.checked) state.water = v * (state.water / state.coffee);
    state.coffee = v;
  }
  function setWater(v) {
    if (!(v > 0)) return;
    if (lock.checked) state.coffee = v / (state.water / state.coffee);
    state.water = v;
  }
  function setRatio(v) {
    if (!(v > 0)) return;
    state.water = state.coffee * v;
  }

  inC.addEventListener('input', () => { setCoffee(Number(inC.value)); render('coffee'); });
  inW.addEventListener('input', () => { setWater(Number(inW.value)); render('water'); });
  inR.addEventListener('input', () => { setRatio(Number(inR.value)); render('ratio'); });
  [inC, inW, inR].forEach((el) => el.addEventListener('blur', () => render()));

  document.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => {
    const d = Number(b.dataset.d);
    if (b.dataset.step === 'coffee') setCoffee(Math.round((state.coffee + d) * 10) / 10);
    if (b.dataset.step === 'water') setWater(Math.round(state.water + d));
    if (b.dataset.step === 'ratio') setRatio(Math.round((state.water / state.coffee + d) * 10) / 10);
    render();
  }));

  document.querySelectorAll('[data-size]').forEach((b) => b.addEventListener('click', () => {
    const s = r.sizes[Number(b.dataset.size)];
    state = { coffee: s.coffee, water: s.water };
    document.querySelectorAll('[data-size]').forEach((x) => x.classList.toggle('active', x === b));
    render();
  }));

  document.getElementById('reset-recipe').addEventListener('click', () => {
    state = { coffee: r.coffee, water: r.water };
    document.querySelectorAll('[data-size]').forEach((x) => x.classList.remove('active'));
    render();
  });

  render();
}

function viewGrinder() {
  const settings = getSettings();
  setTimeout(bindGrinder, 0);
  return `
    <section class="hero">
      <h1>Moedor</h1>
      <p class="muted">${GRINDER.name}: conte os cliques a partir do zero — feche as mós totalmente (sentido horário) e gire no anti-horário contando cada clique.</p>
    </section>
    <div class="card center">
      <div id="dial-wrap">${dialSVG(15)}</div>
      <input type="range" min="0" max="${GRINDER.maxClicks}" value="15" id="dial-range" class="range" aria-label="Simular cliques">
      <p id="zone-info" class="small"></p>
    </div>

    <h2>Seus ajustes por método</h2>
    <p class="muted small">Salve o clique que funciona melhor para você em cada método. Ele passa a aparecer nas receitas.</p>
    ${METHODS.map((m) => {
      const saved = settings.clicks[m.id];
      return `<div class="card grinder-row">
        <div class="grinder-head">
          <span>${m.emoji} <strong>${h(m.name)}</strong></span>
          <span class="muted small">ref. ${range(m.clicks)}</span>
        </div>
        ${clickBar(m.clicks, saved)}
        <div class="stepper inline">
          <button type="button" data-g="${m.id}" data-d="-1">−</button>
          <input type="number" inputmode="numeric" min="0" max="${GRINDER.maxClicks}" data-gin="${m.id}" value="${saved ?? ''}" placeholder="—">
          <button type="button" data-g="${m.id}" data-d="1">+</button>
          <button type="button" class="btn ghost small" data-gclear="${m.id}">Limpar</button>
        </div>
      </div>`;
    }).join('')}

    <div class="card">
      <h3>Zonas de moagem</h3>
      <table class="zones">
        ${GRINDER.zones.map((z) => `<tr><td class="mono">${z.from}–${z.to}</td><td><strong>${h(z.label)}</strong><br><span class="muted small">${h(z.note)}</span></td></tr>`).join('')}
      </table>
      <p class="muted small">Referências aproximadas para o C3/C3S. Versões com mós diferentes (C3 ESP, C3 Pro, C3 MAX) podem variar alguns cliques — calibre pelo sabor e pelo tempo de drenagem.</p>
    </div>`;
}

function bindGrinder() {
  const rangeEl = document.getElementById('dial-range');
  const wrap = document.getElementById('dial-wrap');
  const info = document.getElementById('zone-info');
  const update = () => {
    const v = Number(rangeEl.value);
    wrap.innerHTML = dialSVG(v);
    const zones = GRINDER.zones.filter((z) => v >= z.from && v <= z.to);
    const methods = METHODS.filter((m) => v >= m.clicks[0] && v <= m.clicks[1]).map((m) => m.name);
    info.innerHTML = `${zones.map((z) => `<strong>${h(z.label)}</strong>`).join(' / ') || '—'}${methods.length ? `<br><span class="muted">${h(methods.join(', '))}</span>` : ''}`;
  };
  rangeEl.addEventListener('input', update);
  update();

  const saveVal = (id, v) => {
    const s = getSettings();
    if (v == null || isNaN(v)) delete s.clicks[id];
    else s.clicks[id] = Math.max(0, Math.min(GRINDER.maxClicks, v));
    saveSettings(s);
  };
  const refreshRow = (id) => {
    const input = document.querySelector(`[data-gin="${id}"]`);
    const m = methodById(id);
    const v = getSettings().clicks[id];
    input.value = v ?? '';
    input.closest('.grinder-row').querySelector('.bar').outerHTML = clickBar(m.clicks, v);
  };
  document.querySelectorAll('[data-g]').forEach((b) => b.addEventListener('click', () => {
    const id = b.dataset.g;
    const m = methodById(id);
    const cur = getSettings().clicks[id] ?? Math.round((m.clicks[0] + m.clicks[1]) / 2);
    saveVal(id, cur + Number(b.dataset.d));
    refreshRow(id);
  }));
  document.querySelectorAll('[data-gin]').forEach((i) => i.addEventListener('change', () => {
    saveVal(i.dataset.gin, i.value === '' ? null : Number(i.value));
    refreshRow(i.dataset.gin);
    toast('Ajuste salvo');
  }));
  document.querySelectorAll('[data-gclear]').forEach((b) => b.addEventListener('click', () => {
    saveVal(b.dataset.gclear, null);
    refreshRow(b.dataset.gclear);
  }));
}

/* ---------- Registros ---------- */

function scoreClass(s) {
  s = Number(s);
  if (s >= 8) return 'good';
  if (s >= 6) return 'ok';
  return 'bad';
}

function logItem(l) {
  const m = methodById(l.method);
  const lvl = l.suggestion ? l.suggestion.level : '';
  return `<a class="card list-item log-item" href="#/registro/${l.id}">
    <div class="score ${scoreClass(l.score)}">${num(l.score)}</div>
    <div class="grow">
      <strong>${h(l.bean?.name || 'Grão sem nome')}</strong>
      <div class="muted small">${m ? m.emoji + ' ' + h(m.name) : ''} · ${num(l.coffee)} g / ${num(l.water, 0)} g · ${l.clicks ?? '–'} cliques</div>
      <div class="muted tiny">${fmtDate(l.date)}</div>
    </div>
    ${lvl ? `<span class="badge ${lvl}">${h(l.suggestion.diagnosis)}</span>` : ''}
  </a>`;
}

function viewLogs(params) {
  const all = getLogs().sort((a, b) => new Date(b.date) - new Date(a.date));
  const fm = params.get('m') || '';
  const fb = params.get('b') || '';
  const logs = all.filter((l) => (!fm || l.method === fm) && (!fb || (l.bean?.name || '') === fb));
  const beans = [...new Set(all.map((l) => l.bean?.name).filter(Boolean))].sort();
  const avg = logs.length ? logs.reduce((s, l) => s + Number(l.score || 0), 0) / logs.length : 0;
  const best = logs.slice().sort((a, b) => b.score - a.score)[0];

  setTimeout(bindLogs, 0);
  return `
    <section class="hero">
      <h1>Registros</h1>
      <p class="muted">Cada café que você preparou, com notas e sugestões para a próxima extração.</p>
    </section>
    <a class="btn primary block" href="#/registro/novo">＋ Novo registro</a>

    ${all.length ? `
    <div class="filters">
      <select id="f-method"><option value="">Todos os métodos</option>${METHODS.map((m) => `<option value="${m.id}" ${fm === m.id ? 'selected' : ''}>${h(m.name)}</option>`).join('')}</select>
      <select id="f-bean"><option value="">Todos os grãos</option>${beans.map((b) => `<option ${fb === b ? 'selected' : ''}>${h(b)}</option>`).join('')}</select>
    </div>
    <div class="stats three">
      <div class="card stat-card"><span class="muted small">Registros</span><strong class="big">${logs.length}</strong></div>
      <div class="card stat-card"><span class="muted small">Nota média</span><strong class="big">${logs.length ? num(avg) : '–'}</strong></div>
      <div class="card stat-card"><span class="muted small">Melhor</span><strong class="big">${best ? num(best.score) : '–'}</strong>${best ? `<span class="muted tiny">${h(best.bean?.name || '')}</span>` : ''}</div>
    </div>
    ${logs.map(logItem).join('') || '<p class="muted center">Nenhum registro com esses filtros.</p>'}
    ` : `<div class="card empty"><p>☕</p><p>Nenhum registro ainda.</p><p class="muted small">Prepare um café a partir de uma receita e toque em “Registrar esta extração”.</p></div>`}

    <div class="card">
      <h3>Backup</h3>
      <p class="muted small">Os registros ficam salvos neste aparelho/navegador. Exporte para guardar ou passar para outro aparelho.</p>
      <div class="btn-row">
        <button class="btn ghost small" id="export">⬇️ Exportar</button>
        <label class="btn ghost small">⬆️ Importar<input type="file" id="import" accept="application/json,.json" hidden></label>
      </div>
    </div>`;
}

function bindLogs() {
  const fm = document.getElementById('f-method');
  const fb = document.getElementById('f-bean');
  const apply = () => {
    const q = new URLSearchParams();
    if (fm.value) q.set('m', fm.value);
    if (fb.value) q.set('b', fb.value);
    location.hash = `#/registros${q.toString() ? '?' + q : ''}`;
  };
  if (fm) { fm.addEventListener('change', apply); fb.addEventListener('change', apply); }

  document.getElementById('export').addEventListener('click', () => {
    const data = { app: 'cafe-especial', version: 1, exportedAt: new Date().toISOString(), logs: getLogs(), settings: getSettings() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `cafe-registros-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  document.getElementById('import').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      const incoming = Array.isArray(data) ? data : data.logs || [];
      const logs = getLogs();
      const ids = new Set(logs.map((l) => l.id));
      let added = 0;
      incoming.forEach((l) => { if (l && l.id && !ids.has(l.id)) { logs.push(l); added++; } });
      saveLogs(logs);
      if (data.settings && data.settings.clicks) {
        const s = getSettings();
        s.clicks = { ...data.settings.clicks, ...s.clicks };
        saveSettings(s);
      }
      toast(`${added} registro(s) importado(s)`);
      route();
    } catch (err) {
      toast('Arquivo inválido');
    }
  });
}

function viewLogForm(id, params) {
  const editing = id ? getLogs().find((l) => l.id === id) : null;
  if (id && !editing) return notFound();

  // Pré-preenchimento: edição, “repetir com sugestões” ou vindo de uma receita.
  let d = editing ? JSON.parse(JSON.stringify(editing)) : {
    date: null, method: '', recipeId: '', bean: {}, ratings: {}, score: 7,
  };
  if (!editing) {
    const from = params.get('from') && getLogs().find((l) => l.id === params.get('from'));
    if (from) {
      d.method = from.method;
      d.recipeId = from.recipeId;
      d.bean = { ...from.bean };
      d.coffee = from.coffee; d.water = from.water; d.clicks = from.clicks; d.temp = from.temp; d.pours = from.pours;
      if (params.get('apply') && from.suggestion) {
        const n = from.suggestion.next;
        if (n.clicks) d.clicks = n.clicks;
        if (n.temp) d.temp = n.temp;
        if (n.coffee) d.coffee = n.coffee;
        if (n.water) d.water = n.water;
      }
    }
    const rid = params.get('recipe');
    if (rid && recipeById(rid)) {
      const r = recipeById(rid);
      d.recipeId = rid; d.method = r.method;
      d.coffee = Number(params.get('coffee')) || r.coffee;
      d.water = Number(params.get('water')) || r.water;
      d.clicks = Number(params.get('clicks')) || '';
      d.temp = Number(params.get('temp')) || '';
      d.pours = Number(params.get('pours')) || '';
      // Último grão usado neste método, por conveniência.
      const last = lastLogFor((l) => l.method === r.method);
      if (last && last.bean) d.bean = { ...last.bean };
    }
  }

  const beans = {};
  getLogs().forEach((l) => { if (l.bean?.name) beans[l.bean.name] = l.bean; });
  const dateVal = d.date ? (() => { const x = new Date(d.date); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 16); })() : nowLocalInput();

  setTimeout(() => bindLogForm(editing, beans), 0);

  const ratingRow = (a) => {
    const val = d.ratings?.[a.id] ?? 3;
    return `<div class="rating">
      <div class="rating-head"><strong>${h(a.name)}</strong><output id="out-${a.id}">${val}</output></div>
      <input type="range" min="1" max="5" step="1" name="r-${a.id}" value="${val}" class="range" data-out="out-${a.id}">
      <div class="rating-scale"><span>${h(a.min)}</span><span>${h(a.mid)}</span><span>${h(a.max)}</span></div>
    </div>`;
  };

  return `
    <a href="${editing ? `#/registro/${editing.id}` : '#/registros'}" class="back">← Voltar</a>
    <section class="hero"><h1>${editing ? 'Editar registro' : 'Novo registro'}</h1></section>
    <form id="log-form" class="form" autocomplete="off">
      <div class="card">
        <h3>Preparo</h3>
        <label>Data e hora<input type="datetime-local" name="date" value="${dateVal}" required></label>
        <div class="two">
          <label>Método
            <select name="method" required>
              <option value="">Escolha…</option>
              ${METHODS.map((m) => `<option value="${m.id}" ${d.method === m.id ? 'selected' : ''}>${h(m.name)}</option>`).join('')}
            </select>
          </label>
          <label>Receita
            <select name="recipeId" data-selected="${h(d.recipeId || '')}"></select>
          </label>
        </div>
        <div class="two">
          <label>Café (g)<input type="number" inputmode="decimal" step="0.1" name="coffee" value="${d.coffee ?? ''}" required></label>
          <label>Água (g)<input type="number" inputmode="decimal" step="1" name="water" value="${d.water ?? ''}" required></label>
        </div>
        <p class="muted small" id="ratio-out"></p>
        <div class="two">
          <label>Cliques no C3<input type="number" inputmode="numeric" name="clicks" value="${d.clicks ?? ''}" required></label>
          <label>Temperatura (°C)<input type="number" inputmode="numeric" name="temp" value="${d.temp ?? ''}"></label>
        </div>
        <div class="two">
          <label>Tempo total (m:ss)<input type="text" inputmode="numeric" name="time" placeholder="3:00" value="${d.timeSec ? fmtTime(d.timeSec) : ''}" pattern="\\d+(:\\d{1,2})?"></label>
          <label>Nº de despejos<input type="number" inputmode="numeric" name="pours" value="${d.pours ?? ''}"></label>
        </div>
        <p class="muted small" id="ref-out"></p>
      </div>

      <div class="card">
        <h3>Grão</h3>
        <label>Nome do café<input name="bean.name" list="beans-list" value="${h(d.bean?.name || '')}" placeholder="Ex.: Fazenda Santa Inês — Catuaí Amarelo" required></label>
        <datalist id="beans-list">${Object.keys(beans).map((b) => `<option value="${h(b)}">`).join('')}</datalist>
        <div class="two">
          <label>Torrefação<input name="bean.roaster" value="${h(d.bean?.roaster || '')}"></label>
          <label>Origem / região<input name="bean.origin" value="${h(d.bean?.origin || '')}" placeholder="Ex.: Sul de Minas"></label>
        </div>
        <div class="two">
          <label>Processo
            <select name="bean.process"><option value="">—</option>${PROCESSES.map((p) => `<option ${d.bean?.process === p ? 'selected' : ''}>${h(p)}</option>`).join('')}</select>
          </label>
          <label>Torra
            <select name="bean.roast"><option value="">—</option>${ROASTS.map((p) => `<option ${d.bean?.roast === p ? 'selected' : ''}>${h(p)}</option>`).join('')}</select>
          </label>
        </div>
        <div class="two">
          <label>Data de torra<input type="date" name="bean.roastDate" value="${h(d.bean?.roastDate || '')}"></label>
          <label>Variedade<input name="bean.variety" value="${h(d.bean?.variety || '')}" placeholder="Ex.: Bourbon"></label>
        </div>
      </div>

      <div class="card">
        <h3>Avaliação</h3>
        <p class="muted small">Ideal: acidez e corpo no meio, doçura e retrogosto altos, amargor e adstringência baixos.</p>
        ${ATTRIBUTES.map(ratingRow).join('')}
        <div class="rating total">
          <div class="rating-head"><strong>Nota geral</strong><output id="out-score">${d.score ?? 7}</output></div>
          <input type="range" min="0" max="10" step="0.5" name="score" value="${d.score ?? 7}" class="range" data-out="out-score">
        </div>
        <label>Notas sensoriais<input name="tasting" value="${h(d.tasting || '')}" placeholder="Ex.: chocolate, caramelo, laranja"></label>
        <label>Observações<textarea name="notes" rows="3" placeholder="Como foi o preparo, o que mudou…">${h(d.notes || '')}</textarea></label>
      </div>

      <button class="btn primary block" type="submit">${editing ? 'Salvar alterações' : 'Salvar e ver sugestões'}</button>
    </form>`;
}

function bindLogForm(editing, beans) {
  const form = document.getElementById('log-form');
  if (!form) return;
  const f = (n) => form.elements[n];

  const fillRecipes = () => {
    const sel = f('recipeId');
    const m = f('method').value;
    const want = sel.dataset.selected || sel.value;
    sel.innerHTML = '<option value="">Personalizada</option>' +
      RECIPES.filter((r) => r.method === m).map((r) => `<option value="${r.id}" ${want === r.id ? 'selected' : ''}>${h(r.name)}</option>`).join('');
    sel.dataset.selected = '';
    updateRef();
  };
  const updateRatio = () => {
    const c = Number(f('coffee').value), w = Number(f('water').value);
    document.getElementById('ratio-out').textContent = c > 0 && w > 0 ? `Proporção 1:${num(w / c)}` : '';
  };
  const updateRef = () => {
    const r = recipeById(f('recipeId').value);
    const m = methodById(f('method').value);
    const el = document.getElementById('ref-out');
    if (r) el.textContent = `Referência: ${range(r.clicks)} cliques · ${range(r.temp)} °C · ${fmtTime(r.time[0])}–${fmtTime(r.time[1])}`;
    else if (m) el.textContent = `Referência do método: ${range(m.clicks)} cliques`;
    else el.textContent = '';
  };

  f('method').addEventListener('change', fillRecipes);
  f('recipeId').addEventListener('change', updateRef);
  f('coffee').addEventListener('input', updateRatio);
  f('water').addEventListener('input', updateRatio);
  fillRecipes();
  updateRatio();

  f('bean.name').addEventListener('change', () => {
    const b = beans[f('bean.name').value];
    if (!b) return;
    ['roaster', 'origin', 'process', 'roast', 'roastDate', 'variety'].forEach((k) => {
      if (!f('bean.' + k).value && b[k]) f('bean.' + k).value = b[k];
    });
  });

  form.querySelectorAll('input[type=range][data-out]').forEach((el) => el.addEventListener('input', () => {
    document.getElementById(el.dataset.out).textContent = el.value;
  }));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const timeStr = f('time').value;
    const timeSec = parseTime(timeStr);
    if (timeStr && timeSec == null) { toast('Tempo inválido — use m:ss, ex.: 3:10'); return; }

    const log = {
      id: editing ? editing.id : uid(),
      createdAt: editing ? editing.createdAt : new Date().toISOString(),
      date: new Date(f('date').value).toISOString(),
      method: f('method').value,
      recipeId: f('recipeId').value,
      coffee: Number(f('coffee').value),
      water: Number(f('water').value),
      clicks: Number(f('clicks').value),
      temp: f('temp').value ? Number(f('temp').value) : null,
      timeSec,
      pours: f('pours').value ? Number(f('pours').value) : null,
      bean: {
        name: f('bean.name').value.trim(),
        roaster: f('bean.roaster').value.trim(),
        origin: f('bean.origin').value.trim(),
        process: f('bean.process').value,
        roast: f('bean.roast').value,
        roastDate: f('bean.roastDate').value,
        variety: f('bean.variety').value.trim(),
      },
      ratings: Object.fromEntries(ATTRIBUTES.map((a) => [a.id, Number(f('r-' + a.id).value)])),
      score: Number(f('score').value),
      tasting: f('tasting').value.trim(),
      notes: f('notes').value.trim(),
    };
    log.suggestion = diagnose(log);

    const logs = getLogs().filter((l) => l.id !== log.id);
    logs.push(log);
    saveLogs(logs);
    toast('Registro salvo');
    location.hash = `#/registro/${log.id}`;
  });
}

function viewLogDetail(id) {
  const l = getLogs().find((x) => x.id === id);
  if (!l) return notFound();
  const m = methodById(l.method);
  const r = recipeById(l.recipeId);
  const s = l.suggestion || diagnose(l);
  const history = getLogs()
    .filter((x) => x.bean?.name && x.bean.name === l.bean?.name && x.method === l.method)
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  setTimeout(() => {
    const del = document.getElementById('del');
    if (del) del.addEventListener('click', () => {
      if (!confirm('Excluir este registro?')) return;
      saveLogs(getLogs().filter((x) => x.id !== id));
      toast('Registro excluído');
      location.hash = '#/registros';
    });
  }, 0);

  const bean = l.bean || {};
  const beanMeta = [bean.roaster, bean.origin, bean.variety, bean.process, bean.roast && `torra ${bean.roast.toLowerCase()}`]
    .filter(Boolean).map(h).join(' · ');
  let restDays = '';
  if (bean.roastDate) {
    const days = Math.floor((new Date(l.date) - new Date(bean.roastDate + 'T00:00')) / 86400000);
    if (days >= 0) restDays = `${days} dia${days === 1 ? '' : 's'} após a torra`;
  }

  return `
    <a href="#/registros" class="back">← Registros</a>
    <section class="hero detail-hero">
      <div class="score big-score ${scoreClass(l.score)}">${num(l.score)}</div>
      <div>
        <h1>${h(bean.name || 'Grão sem nome')}</h1>
        <p class="muted small">${beanMeta}</p>
        <p class="muted small">${fmtDate(l.date)}${restDays ? ' · ' + restDays : ''}</p>
      </div>
    </section>

    <div class="card suggestion ${s.level}">
      <h3>${s.level === 'good' ? '✅' : s.level === 'uneven' ? '⚠️' : '🔧'} ${h(s.diagnosis)}</h3>
      ${s.reasons.length ? `<p class="muted small">Percebido: ${h(s.reasons.join(', '))}</p>` : ''}
      <ul>${s.actions.map((a) => `<li>${h(a)}</li>`).join('')}</ul>
      ${s.level !== 'good' || s.next.coffee !== l.coffee ? `
      <div class="next">
        <span class="muted small">Próxima extração</span>
        <div class="next-grid">
          <span><strong>${s.next.clicks ?? '–'}</strong> cliques</span>
          <span><strong>${num(s.next.coffee ?? 0)}</strong> g café</span>
          <span><strong>${num(s.next.water ?? 0, 0)}</strong> g água</span>
          ${s.next.temp ? `<span><strong>${s.next.temp}</strong> °C</span>` : ''}
        </div>
      </div>` : ''}
      <a class="btn primary block" href="#/registro/novo?from=${l.id}&apply=1">🔁 Preparar de novo com as sugestões</a>
    </div>

    <div class="card">
      <h3>Preparo</h3>
      <dl class="kv">
        <dt>Método</dt><dd>${m ? m.emoji + ' ' + h(m.name) : '–'}</dd>
        <dt>Receita</dt><dd>${r ? `<a href="#/receita/${r.id}?coffee=${l.coffee}&water=${l.water}">${h(r.name)}</a>` : 'Personalizada'}</dd>
        <dt>Café / água</dt><dd>${num(l.coffee)} g / ${num(l.water, 0)} g (1:${num(l.water / l.coffee)})</dd>
        <dt>Moagem</dt><dd>${l.clicks} cliques${r ? ` <span class="muted small">(ref. ${range(r.clicks)})</span>` : ''}</dd>
        <dt>Temperatura</dt><dd>${l.temp ? l.temp + ' °C' : '–'}</dd>
        <dt>Tempo total</dt><dd>${l.timeSec ? fmtTime(l.timeSec) : '–'}${r ? ` <span class="muted small">(ref. ${fmtTime(r.time[0])}–${fmtTime(r.time[1])})</span>` : ''}</dd>
        <dt>Despejos</dt><dd>${l.pours ?? '–'}</dd>
      </dl>
    </div>

    <div class="card">
      <h3>Avaliação</h3>
      ${ATTRIBUTES.map((a) => {
        const v = l.ratings?.[a.id] ?? 3;
        const off = Math.abs(v - a.ideal) >= 2;
        return `<div class="meter-row">
          <span>${h(a.name)}</span>
          <div class="meter"><span style="width:${(v / 5) * 100}%" class="${off ? 'off' : ''}"></span></div>
          <span class="mono small">${v}/5</span>
        </div>`;
      }).join('')}
      ${l.tasting ? `<p><strong>Notas:</strong> ${h(l.tasting)}</p>` : ''}
      ${l.notes ? `<p class="pre">${h(l.notes)}</p>` : ''}
    </div>

    ${history.length > 1 ? `
    <div class="card">
      <h3>Evolução deste grão no ${h(m?.name || '')}</h3>
      <table class="history">
        <thead><tr><th>Data</th><th>Cliques</th><th>Proporção</th><th>Nota</th></tr></thead>
        <tbody>${history.map((x) => `<tr class="${x.id === l.id ? 'current' : ''}">
          <td><a href="#/registro/${x.id}">${new Date(x.date).toLocaleDateString('pt-BR')}</a></td>
          <td>${x.clicks}</td><td>1:${num(x.water / x.coffee)}</td>
          <td><span class="score small-score ${scoreClass(x.score)}">${num(x.score)}</span></td></tr>`).join('')}
        </tbody>
      </table>
    </div>` : ''}

    <div class="btn-row">
      <a class="btn ghost" href="#/registro/${l.id}/editar">✏️ Editar</a>
      <a class="btn ghost" href="#/registro/novo?from=${l.id}">📋 Duplicar</a>
      <button class="btn danger" id="del">🗑️ Excluir</button>
    </div>`;
}

function notFound() {
  return `<div class="card empty"><p>Página não encontrada.</p><a class="btn ghost" href="#/">Voltar ao início</a></div>`;
}

/* ---------- Roteador ---------- */
function route() {
  const hash = location.hash.slice(1) || '/';
  const [path, qs] = hash.split('?');
  const params = new URLSearchParams(qs || '');
  const parts = path.split('/').filter(Boolean);
  let html;
  let tab = 'receitas';

  if (parts.length === 0) html = viewHome();
  else if (parts[0] === 'metodo') html = viewMethod(parts[1]);
  else if (parts[0] === 'receita') html = viewRecipe(parts[1], params);
  else if (parts[0] === 'moedor') { html = viewGrinder(); tab = 'moedor'; }
  else if (parts[0] === 'registros') { html = viewLogs(params); tab = 'registros'; }
  else if (parts[0] === 'registro' && parts[1] === 'novo') { html = viewLogForm(null, params); tab = 'novo'; }
  else if (parts[0] === 'registro' && parts[2] === 'editar') { html = viewLogForm(parts[1], params); tab = 'registros'; }
  else if (parts[0] === 'registro') { html = viewLogDetail(parts[1]); tab = 'registros'; }
  else html = notFound();

  $app.innerHTML = html;
  document.querySelectorAll('.tabbar a').forEach((a) => a.classList.toggle('active', a.dataset.tab === tab));
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
